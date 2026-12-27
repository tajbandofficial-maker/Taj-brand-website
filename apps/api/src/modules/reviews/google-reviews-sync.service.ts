import {
  ConflictException,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AdminGoogleReviewsSync } from "@taj/types";

import type { Env } from "../../config/env.schema.js";
import { ReviewSource } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CacheInvalidationService } from "../cache-invalidation/cache-invalidation.service.js";
import {
  type GooglePlace,
  type GoogleReview,
  parsePlace,
  PLACE_FIELDS,
  placeDetailsUrl,
  placesError,
  planReviewImport,
  sameAuthor,
} from "./google-reviews.js";

export const GOOGLE_REVIEWS_CURSOR = "google-reviews";
const FIRST_RUN_DELAY_MS = 60_000;
/** Every 6 hours: ~120 calls a month, inside Google's free monthly allowance. */
const INTERVAL_MS = 6 * 60 * 60_000;

type Outcome = { added: number; changed: boolean };

/**
 * New Google reviews for the Reviews page: 1 min after boot, then every 6 hours, while
 * "Add new Google reviews automatically" is on (Admin → Reviews → Google reviews, which can
 * also run a check now) and GOOGLE_PLACES_API_KEY is set.
 *
 * Each check also updates the Google rating and review count shown on the site, and refreshes
 * the wording and stars of reviews already imported. New reviews go to the top of the list,
 * hidden when they have fewer stars than the admin's minimum. Only reviews newer than the
 * last one seen are added, so reviews an admin deletes stay deleted.
 */
@Injectable()
export class GoogleReviewsSyncService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(GoogleReviewsSyncService.name);
  private timers: NodeJS.Timeout[] = [];
  private running = false;

  constructor(
    private readonly config: ConfigService<Env, true>,
    private readonly prisma: PrismaService,
    private readonly cache: CacheInvalidationService,
  ) {}

  private get apiKey(): string | undefined {
    return this.config.get("GOOGLE_PLACES_API_KEY", { infer: true });
  }

  onApplicationBootstrap(): void {
    if (this.config.get("NODE_ENV", { infer: true }) === "test") return;
    const tick = () =>
      void this.sync({ manual: false }).catch((err: unknown) =>
        this.logger.warn({ err }, "Google reviews check failed"),
      );
    this.timers.push(setTimeout(tick, FIRST_RUN_DELAY_MS).unref());
    this.timers.push(setInterval(tick, INTERVAL_MS).unref());
  }

  onModuleDestroy(): void {
    this.timers.forEach(clearTimeout);
  }

  private settings() {
    return this.prisma.siteSettings.findUnique({
      where: { id: 1 },
      select: {
        googlePlaceId: true,
        googleReviewsAutoImport: true,
        googleReviewsMinRating: true,
        googleRating: true,
        googleReviewCount: true,
      },
    });
  }

  /** Settings and the outcome of the last check, for Admin → Reviews → Google reviews. */
  async status(): Promise<AdminGoogleReviewsSync> {
    const [settings, cursor] = await Promise.all([
      this.settings(),
      this.prisma.syncCursor.findUnique({ where: { key: GOOGLE_REVIEWS_CURSOR } }),
    ]);
    return {
      apiKeySet: Boolean(this.apiKey),
      placeId: settings?.googlePlaceId ?? null,
      autoImport: settings?.googleReviewsAutoImport ?? false,
      running: this.running,
      checkedAt: cursor?.checkedAt?.toISOString() ?? null,
      newestReviewAt: cursor?.until?.toISOString() ?? null,
      lastAdded: cursor?.lastAdded ?? 0,
      lastError: cursor?.lastError ?? null,
    };
  }

  /**
   * One check; returns how many reviews were added. Scheduled runs skip when automatic import
   * is off; a manual run (Check now) works whenever a key and a Place ID are set.
   */
  async sync({ manual }: { manual: boolean }): Promise<number> {
    const settings = await this.settings();
    const key = this.apiKey;
    const placeId = settings?.googlePlaceId;
    if (!key || !placeId || (!manual && !settings.googleReviewsAutoImport)) return 0;
    if (this.running) {
      if (manual) throw new ConflictException("A Google reviews check is already running.");
      return 0;
    }

    this.running = true;
    try {
      const place = await this.fetchPlace(key, placeId);
      const ratingChanged = await this.saveRating(place, settings);
      const { added, changed } = await this.importReviews(place.reviews, {
        minRating: settings.googleReviewsMinRating,
      });
      if (ratingChanged) this.cache.invalidate({ entity: "settings" });
      if (changed) this.cache.invalidate({ entity: "review" });
      return added;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await this.saveCursor({ checkedAt: new Date(), lastError: message });
      throw err;
    } finally {
      this.running = false;
    }
  }

  private async fetchPlace(key: string, placeId: string): Promise<GooglePlace> {
    const res = await fetch(placeDetailsUrl(placeId), {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": PLACE_FIELDS },
      signal: AbortSignal.timeout(15_000),
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) throw new Error(placesError(res.status, body));
    return parsePlace(body);
  }

  /** The rating and review count on the site follow Google's; true when either changed. */
  private async saveRating(
    place: GooglePlace,
    before: { googleRating: number | null; googleReviewCount: number | null },
  ): Promise<boolean> {
    const data = {
      ...(place.rating !== null && place.rating !== before.googleRating
        ? { googleRating: place.rating }
        : {}),
      ...(place.reviewCount !== null && place.reviewCount !== before.googleReviewCount
        ? { googleReviewCount: place.reviewCount }
        : {}),
    };
    if (Object.keys(data).length === 0) return false;
    await this.prisma.siteSettings.update({ where: { id: 1 }, data });
    return true;
  }

  private async importReviews(
    reviews: GoogleReview[],
    { minRating }: { minRating: number },
  ): Promise<Outcome> {
    let changed = false;
    const ids = reviews.map((r) => r.googleId);
    const linked = await this.prisma.review.findMany({
      where: { googleId: { in: ids } },
      select: { id: true, googleId: true, author: true, authorUrl: true, rating: true, text: true },
    });

    // Refresh reviews we already have: Google's copy is the one to show.
    for (const row of linked) {
      const g = reviews.find((r) => r.googleId === row.googleId);
      if (!g) continue;
      const same =
        row.author === g.author &&
        row.authorUrl === g.authorUrl &&
        row.rating === g.rating &&
        row.text === g.text;
      if (same) continue;
      await this.prisma.review.update({
        where: { id: row.id },
        data: { author: g.author, authorUrl: g.authorUrl, rating: g.rating, text: g.text },
      });
      changed = true;
    }

    // Google reviews typed in by hand before the import: link them instead of adding twice.
    const linkedIds = new Set(linked.flatMap((r) => (r.googleId ? [r.googleId] : [])));
    const typed = await this.prisma.review.findMany({
      where: { source: ReviewSource.GOOGLE, googleId: null },
      select: { id: true, author: true, postedAt: true },
    });
    for (const g of reviews) {
      if (linkedIds.has(g.googleId)) continue;
      const copy = typed.find((t) => sameAuthor(t.author, g.author));
      if (!copy) continue;
      typed.splice(typed.indexOf(copy), 1);
      await this.prisma.review.update({
        where: { id: copy.id },
        data: {
          googleId: g.googleId,
          authorUrl: g.authorUrl,
          postedAt: copy.postedAt ?? g.postedAt,
        },
      });
      linkedIds.add(g.googleId);
      changed = true;
    }

    const cursor = await this.prisma.syncCursor.findUnique({
      where: { key: GOOGLE_REVIEWS_CURSOR },
    });
    const { add, until } = planReviewImport(reviews, linkedIds, cursor?.until ?? null);
    for (const g of add) await this.addToTop(g, g.rating >= minRating);
    await this.saveCursor({ until, checkedAt: new Date(), lastAdded: add.length, lastError: null });
    if (add.length > 0) {
      this.logger.log({ added: add.map((g) => g.googleId) }, "New Google reviews added");
    }
    return { added: add.length, changed: changed || add.length > 0 };
  }

  private async saveCursor(data: {
    until?: Date | null;
    checkedAt: Date;
    lastAdded?: number;
    lastError: string | null;
  }): Promise<void> {
    await this.prisma.syncCursor.upsert({
      where: { key: GOOGLE_REVIEWS_CURSOR },
      create: { key: GOOGLE_REVIEWS_CURSOR, ...data },
      update: data,
    });
  }

  /** Inserts above every other review. */
  private async addToTop(g: GoogleReview, published: boolean): Promise<void> {
    const top = await this.prisma.review.aggregate({ _min: { order: true } });
    await this.prisma.review.create({
      data: {
        source: ReviewSource.GOOGLE,
        googleId: g.googleId,
        author: g.author,
        authorUrl: g.authorUrl,
        rating: g.rating,
        text: g.text,
        postedAt: g.postedAt,
        published,
        order: (top._min.order ?? 0) - 1,
      },
    });
  }
}
