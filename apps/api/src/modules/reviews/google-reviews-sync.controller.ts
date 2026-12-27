import { Controller, Get, HttpCode, Post } from "@nestjs/common";
import type { AdminGoogleReviewsSync } from "@taj/types";

import { AdminApi } from "../../common/admin.decorator.js";
import { GoogleReviewsSyncService } from "./google-reviews-sync.service.js";

/** Admin → Reviews → Google reviews: status of the automatic check, and "Check now". */
@AdminApi("reviews")
@Controller("admin/google-reviews-sync")
export class GoogleReviewsSyncController {
  constructor(private readonly google: GoogleReviewsSyncService) {}

  @Get() status(): Promise<AdminGoogleReviewsSync> {
    return this.google.status();
  }

  /** Runs a check now (even with automatic import off); failures are reported in the status. */
  @Post()
  @HttpCode(200)
  async check(): Promise<AdminGoogleReviewsSync & { added: number }> {
    const added = await this.google.sync({ manual: true }).catch(() => 0);
    return { ...(await this.google.status()), added };
  }
}
