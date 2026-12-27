import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

import { linkOne } from "../../common/prisma-relations.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CacheInvalidationService } from "../cache-invalidation/cache-invalidation.service.js";
import { resolveYoutubeChannel } from "../gallery/youtube-feed.js";
import { YOUTUBE_CURSOR } from "../gallery/youtube-sync.service.js";
import { placeIdFrom } from "../reviews/google-reviews.js";
import { GOOGLE_REVIEWS_CURSOR } from "../reviews/google-reviews-sync.service.js";
import type { UpdateSettingsDto } from "./settings.dto.js";

const include = { ogImage: true } as const;

/** SiteSettings is a singleton row (id = 1), created by the seed script. */
@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheInvalidationService,
  ) {}

  async get() {
    const s = await this.prisma.siteSettings.findUnique({ where: { id: 1 }, include });
    if (!s) throw new NotFoundException("Site settings missing — run the seed script.");
    return s;
  }

  async update({
    hours,
    socials,
    ogImageId,
    videosChannelUrl,
    googlePlaceId,
    ...data
  }: UpdateSettingsDto) {
    const channel = await this.channelUpdate(videosChannelUrl);
    const place = await this.placeUpdate(googlePlaceId);
    const s = await this.prisma.siteSettings.update({
      where: { id: 1 },
      data: {
        ...data,
        ...channel,
        ...place,
        hours: hours?.map(({ days, opens, closes }) => ({ days, opens, closes })),
        socials: socials ? { ...socials } : undefined,
        ogImage: linkOne(ogImageId, "update"),
      },
      include,
    });
    this.cache.invalidate({ entity: "settings" });
    return s;
  }

  /**
   * A new videos channel link is resolved to its UC… id (rejected if it is not a channel).
   * Switching channels restarts the YouTube check, so the next one adds that channel's
   * latest uploads.
   */
  private async channelUpdate(link: string | null | undefined) {
    if (link === undefined) return {};
    if (link === null || !link.trim()) return { videosChannelUrl: null, youtubeChannelId: null };
    const before = await this.get();
    if (link === before.videosChannelUrl && before.youtubeChannelId) return {};

    const id = await resolveYoutubeChannel(link).catch(() => null);
    if (!id) {
      throw new BadRequestException([
        "videosChannelUrl No YouTube channel found at this link. Copy it from the channel's page, e.g. https://www.youtube.com/@yourchannel",
      ]);
    }
    if (id !== before.youtubeChannelId) {
      await this.prisma.syncCursor.deleteMany({ where: { key: YOUTUBE_CURSOR } });
    }
    return { videosChannelUrl: link.trim(), youtubeChannelId: id };
  }

  /**
   * A Google Place ID, or a Google Maps link that names one, is stored as the id. Switching
   * businesses restarts the Google reviews check, so the next one adds that place's reviews.
   */
  private async placeUpdate(input: string | null | undefined) {
    if (input === undefined) return {};
    if (input === null || !input.trim()) return { googlePlaceId: null };
    const id = placeIdFrom(input);
    if (!id) {
      throw new BadRequestException([
        "googlePlaceId This is not a Google Place ID. It looks like ChIJ… — find yours with Google's Place ID Finder.",
      ]);
    }
    const before = await this.get();
    if (id !== before.googlePlaceId) {
      await this.prisma.syncCursor.deleteMany({ where: { key: GOOGLE_REVIEWS_CURSOR } });
    }
    return { googlePlaceId: id };
  }
}
