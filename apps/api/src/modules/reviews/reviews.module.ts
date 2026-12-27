import { Module } from "@nestjs/common";

import { GoogleReviewsSyncController } from "./google-reviews-sync.controller.js";
import { GoogleReviewsSyncService } from "./google-reviews-sync.service.js";
import { ReviewsController } from "./reviews.controller.js";
import { ReviewsService } from "./reviews.service.js";

@Module({
  controllers: [ReviewsController, GoogleReviewsSyncController],
  providers: [ReviewsService, GoogleReviewsSyncService],
})
export class ReviewsModule {}
