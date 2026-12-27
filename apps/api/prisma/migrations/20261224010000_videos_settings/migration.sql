-- Videos page settings (Admin -> Videos).
ALTER TABLE `SiteSettings`
    ADD COLUMN `videosFullLimit` INTEGER NOT NULL DEFAULT 10,
    ADD COLUMN `videosShortsLimit` INTEGER NOT NULL DEFAULT 20,
    ADD COLUMN `galleryVideosLimit` INTEGER NOT NULL DEFAULT 6,
    ADD COLUMN `videosChannelUrl` TEXT NULL,
    ADD COLUMN `youtubeChannelId` VARCHAR(64) NULL,
    ADD COLUMN `youtubeAutoImport` BOOLEAN NOT NULL DEFAULT true;

-- The band's video channel, youtube.com/@Tajinfotainment (changeable in Admin -> Videos).
UPDATE `SiteSettings`
SET `videosChannelUrl` = 'https://www.youtube.com/@Tajinfotainment',
    `youtubeChannelId` = 'UCvtcGvtCK2xPoyhx5Nmev6g'
WHERE `id` = 1;

-- CreateTable: progress of automatic imports (the hourly YouTube check).
CREATE TABLE `SyncCursor` (
    `key` VARCHAR(191) NOT NULL,
    `until` DATETIME(3) NULL,
    `checkedAt` DATETIME(3) NULL,
    `lastAdded` INTEGER NOT NULL DEFAULT 0,
    `lastError` TEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
