-- New photo for the "Male & Female Anchors" service: an Indian male and female anchor
-- (kurta and saree) hosting on stage. Replaces the stock sample photo, unless an admin has
-- already changed it. Runs only on a site that already has the service; a fresh database gets
-- the same photo from the seed.

INSERT INTO `Media` (`id`, `key`, `url`, `mimeType`, `width`, `height`, `alt`, `createdAt`)
SELECT 'media_tb_anchors_male_female_stage', 'site/anchors-male-female-stage.jpg',
       '/photos/anchors-male-female-stage.jpg', 'image/jpeg', 1600, 1200,
       'Male and female anchors in a kurta and a saree hosting on stage with microphones',
       CURRENT_TIMESTAMP(3)
FROM DUAL
WHERE EXISTS (SELECT 1 FROM `Service` WHERE `slug` = 'baraat-anchors')
  AND NOT EXISTS (SELECT 1 FROM `Media` WHERE `key` = 'site/anchors-male-female-stage.jpg');

UPDATE `Service`
SET `heroImageId` = (SELECT `id` FROM `Media` WHERE `key` = 'site/anchors-male-female-stage.jpg')
WHERE `slug` = 'baraat-anchors'
  AND EXISTS (SELECT 1 FROM `Media` WHERE `key` = 'site/anchors-male-female-stage.jpg')
  AND `heroImageId` IN (SELECT `id` FROM `Media` WHERE `key` LIKE 'sample/%');
