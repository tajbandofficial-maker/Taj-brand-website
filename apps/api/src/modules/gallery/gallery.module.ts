import { Module } from "@nestjs/common";

import { GalleryController } from "./gallery.controller.js";
import { GalleryService } from "./gallery.service.js";
import { YoutubeSyncController } from "./youtube-sync.controller.js";
import { YoutubeSyncService } from "./youtube-sync.service.js";

@Module({
  controllers: [GalleryController, YoutubeSyncController],
  providers: [GalleryService, YoutubeSyncService],
})
export class GalleryModule {}
