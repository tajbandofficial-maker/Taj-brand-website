import {
  ConflictException,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AdminYoutubeSync } from "@taj/types";

import type { Env } from "../../config/env.schema.js";
import { GalleryCategory, GalleryType, VideoFormat } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CacheInvalidationService } from "../cache-invalidation/cache-invalidation.service.js";
import { type FeedEntry, type FeedFormat, feedUrl, parseFeed, planImport } from "./youtube-feed.js";

export const YOUTUBE_CURSOR = "youtube";
const FIRST_RUN_DELAY_MS = 30_000;
const INTERVAL_MS = 60 * 60_000;
const formats: FeedFormat[] = ["FULL", "SHORT"];

/**
 * Adds the channel's new YouTube uploads to the gallery: 30 s after boot, then hourly, while
 * "Add new uploads automatically" is on (Admin → Videos, which can also run a check now).
 * New videos go to the top of their section (full videos or Shorts), published, with the
 * YouTube title as caption — admins can edit, reorder or hide them like any other item.
 * Only uploads newer than the last one seen are added, so deleted items stay deleted.
 */
@Injectable()
export class YoutubeSyncService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(YoutubeSyncService.name);
  private timers: NodeJS.Timeout[] = [];
  private running = false;

  constructor(
    private readonly config: ConfigService<Env, true>,
    private readonly prisma: PrismaService,
    private readonly cache: CacheInvalidationService,
  ) {}

  onApplicationBootstrap(): void {
    if (this.config.get("NODE_ENV", { infer: true }) === "test") return;
    const tick = () =>
      void this.sync({ manual: false }).catch((err: unknown) =>
        this.logger.warn({ err }, "YouTube check failed"),
      );
    this.timers.push(setTimeout(tick, FIRST_RUN_DELAY_MS).unref());
    this.timers.push(setInterval(tick, INTERVAL_MS).unref());
  }

  onModuleDestroy(): void {
    this.timers.forEach(clearTimeout);
  }

  /** Settings and the outcome of the last check, for Admin → Videos. */
  async status(): Promise<AdminYoutubeSync> {
    const [settings, cursor] = await Promise.all([
      this.prisma.siteSettings.findUnique({
        where: { id: 1 },
        select: { youtubeChannelId: true, youtubeAutoImport: true },
      }),
      this.prisma.syncCursor.findUnique({ where: { key: YOUTUBE_CURSOR } }),
    ]);
    return {
      channelId: settings?.youtubeChannelId ?? null,
      autoImport: settings?.youtubeAutoImport ?? false,
      running: this.running,
      checkedAt: cursor?.checkedAt?.toISOString() ?? null,
      newestUploadAt: cursor?.until?.toISOString() ?? null,
      lastAdded: cursor?.lastAdded ?? 0,
      lastError: cursor?.lastError ?? null,
    };
  }

  /**
   * One check of the channel; returns how many videos were added. Scheduled runs skip when
   * automatic import is off; a manual run (Check now) works whenever a channel is set.
   */
  async sync({ manual }: { manual: boolean }): Promise<number> {
    const settings = await this.prisma.siteSettings.findUnique({
      where: { id: 1 },
      select: { youtubeChannelId: true, youtubeAutoImport: true },
    });
    const channel = settings?.youtubeChannelId;
    if (!channel || (!manual && !settings.youtubeAutoImport)) return 0;
    if (this.running) {
      if (manual) throw new ConflictException("A YouTube check is already running.");
      return 0;
    }

    this.running = true;
    try {
      const added = await this.importNew(channel);
      if (added > 0) this.cache.invalidate({ entity: "gallery" });
      return added;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await this.saveCursor({ checkedAt: new Date(), lastError: message });
      throw err;
    } finally {
      this.running = false;
    }
  }

  private async importNew(channel: string): Promise<number> {
    // Any failed feed aborts the run, so the cursor never skips uploads we did not see.
    // A missing feed (404) just means none of that kind, e.g. a channel without Shorts.
    const feeds = await Promise.all(formats.map((f) => this.fetchFeed(channel, f)));
    if (feeds.every((f) => f === null)) {
      throw new Error("YouTube has no public uploads for this channel.");
    }
    const entries = feeds.flatMap((f) => f ?? []);
    const cursor = await this.prisma.syncCursor.findUnique({ where: { key: YOUTUBE_CURSOR } });
    const existing = await this.prisma.galleryItem.findMany({
      where: { youtubeId: { in: entries.map((e) => e.youtubeId) } },
      select: { youtubeId: true },
    });
    const { add, until } = planImport(
      entries,
      new Set(existing.flatMap((g) => (g.youtubeId ? [g.youtubeId] : []))),
      cursor?.until ?? null,
    );

    for (const e of add) await this.addToTop(e);
    await this.saveCursor({ until, checkedAt: new Date(), lastAdded: add.length, lastError: null });
    if (add.length > 0) {
      this.logger.log({ added: add.map((e) => e.youtubeId) }, "New YouTube videos added");
    }
    return add.length;
  }

  private async saveCursor(data: {
    until?: Date | null;
    checkedAt: Date;
    lastAdded?: number;
    lastError: string | null;
  }): Promise<void> {
    await this.prisma.syncCursor.upsert({
      where: { key: YOUTUBE_CURSOR },
      create: { key: YOUTUBE_CURSOR, ...data },
      update: data,
    });
  }

  /** null when the channel has no uploads of this kind. */
  private async fetchFeed(channel: string, format: FeedFormat): Promise<FeedEntry[] | null> {
    const res = await fetch(feedUrl(channel, format), { signal: AbortSignal.timeout(15_000) });
    if (res.status === 404) return null;
    if (!res.ok) {
      const kind = format === "SHORT" ? "Shorts" : "videos";
      throw new Error(`YouTube's ${kind} feed answered ${res.status}; the next check retries.`);
    }
    return parseFeed(await res.text(), format);
  }

  /** Inserts above every other video of the same format. */
  private async addToTop(e: FeedEntry): Promise<void> {
    const videoFormat = e.format === "SHORT" ? VideoFormat.SHORT : VideoFormat.FULL;
    const top = await this.prisma.galleryItem.aggregate({
      where: { type: GalleryType.VIDEO, videoFormat },
      _min: { order: true },
    });
    await this.prisma.galleryItem.create({
      data: {
        type: GalleryType.VIDEO,
        category: GalleryCategory.VIDEO,
        youtubeId: e.youtubeId,
        videoFormat,
        caption: e.title,
        order: (top._min.order ?? 0) - 1,
      },
    });
  }
}
