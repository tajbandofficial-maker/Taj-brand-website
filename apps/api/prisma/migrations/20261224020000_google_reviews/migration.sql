-- Review dates, and reviews imported from Google (Admin -> Reviews -> Google reviews).
ALTER TABLE `Review`
    ADD COLUMN `postedAt` DATETIME(3) NULL,
    ADD COLUMN `googleId` VARCHAR(255) NULL,
    ADD COLUMN `authorUrl` TEXT NULL,
    ADD UNIQUE INDEX `Review_googleId_key`(`googleId`);

ALTER TABLE `SiteSettings`
    ADD COLUMN `googlePlaceId` VARCHAR(255) NULL,
    ADD COLUMN `googleReviewsAutoImport` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `googleReviewsMinRating` INTEGER NOT NULL DEFAULT 4;

-- The business on Google: taken from the "Google reviews link" when it names a place id
-- (https://www.google.com/maps/place/?q=place_id:ChIJ...). Changeable in the admin.
UPDATE `SiteSettings`
SET `googlePlaceId` = SUBSTRING_INDEX(SUBSTRING_INDEX(`googleProfileUrl`, 'place_id:', -1), '&', 1)
WHERE `id` = 1 AND `googleProfileUrl` LIKE '%place_id:%';
