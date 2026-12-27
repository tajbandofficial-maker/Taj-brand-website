-- AlterTable: gallery videos are either regular (landscape) videos or vertical YouTube Shorts.
ALTER TABLE `GalleryItem` ADD COLUMN `videoFormat` ENUM('FULL', 'SHORT') NOT NULL DEFAULT 'FULL';
