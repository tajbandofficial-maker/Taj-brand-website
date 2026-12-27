import { Controller, Get, HttpCode, Post } from "@nestjs/common";
import type { AdminYoutubeSync } from "@taj/types";

import { AdminApi } from "../../common/admin.decorator.js";
import { YoutubeSyncService } from "./youtube-sync.service.js";

/** Admin → Videos: status of the automatic YouTube check, and "Check now". */
@AdminApi("videos")
@Controller("admin/youtube-sync")
export class YoutubeSyncController {
  constructor(private readonly youtube: YoutubeSyncService) {}

  @Get() status(): Promise<AdminYoutubeSync> {
    return this.youtube.status();
  }

  /** Runs a check now (even with automatic import off); failures are reported in the status. */
  @Post()
  @HttpCode(200)
  async check(): Promise<AdminYoutubeSync & { added: number }> {
    const added = await this.youtube.sync({ manual: true }).catch(() => 0);
    return { ...(await this.youtube.status()), added };
  }
}
