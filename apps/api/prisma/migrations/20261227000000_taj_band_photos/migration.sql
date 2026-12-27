-- 52 new Taj Band photos (apps/web/public/photos) for the gallery. They go ahead of the older
-- photos, so they also lead the six photos on each linked service page. Runs only on a site that
-- already has gallery photos; a fresh database gets the same photos from the seed.

-- 1. The photos, in the image library.
INSERT INTO `Media` (`id`, `key`, `url`, `mimeType`, `width`, `height`, `alt`, `createdAt`)
SELECT v.`id`, v.`key`, v.`url`, 'image/jpeg', v.`width`, v.`height`, v.`alt`, CURRENT_TIMESTAMP(3)
FROM (
    SELECT 'media_tb_band_red_guards_name_signs' AS `id`, 'site/band-red-guards-name-signs.jpg' AS `key`, '/photos/band-red-guards-name-signs.jpg' AS `url`, 1200 AS `width`, 1600 AS `height`, 'Taj Band in red guard uniforms with red umbrellas and ''Guddu ki Baraat'' name signs' AS `alt`
    UNION ALL SELECT 'media_tb_flower_baggi_garlands_day', 'site/flower-baggi-garlands-day.jpg', '/photos/flower-baggi-garlands-day.jpg', 1600, 1200, 'Flower baggi decorated with garlands, orchids and roses'
    UNION ALL SELECT 'media_tb_red_vintage_car_groom_family', 'site/red-vintage-car-groom-family.jpg', '/photos/red-vintage-car-groom-family.jpg', 941, 1157, 'Groom and family beside a red vintage car decorated with flowers'
    UNION ALL SELECT 'media_tb_taj_band_drummer_uniform', 'site/taj-band-drummer-uniform.jpg', '/photos/taj-band-drummer-uniform.jpg', 1200, 1600, 'Taj Band musician in uniform with a TAJ drum'
    UNION ALL SELECT 'media_tb_red_audi_convertible_flowers', 'site/red-audi-convertible-flowers.jpg', '/photos/red-audi-convertible-flowers.jpg', 1052, 780, 'Red Audi convertible decorated with flowers for the groom'
    UNION ALL SELECT 'media_tb_groom_baggi_cold_pyro_arch', 'site/groom-baggi-cold-pyro-arch.jpg', '/photos/groom-baggi-cold-pyro-arch.jpg', 1023, 1371, 'Groom on a flower baggi under a floral arch with cold pyros'
    UNION ALL SELECT 'media_tb_royal_standard_bearers_night', 'site/royal-standard-bearers-night.jpg', '/photos/royal-standard-bearers-night.jpg', 864, 1152, 'Standard bearers in red with gold royal banners at a night wedding'
    UNION ALL SELECT 'media_tb_groom_flower_baggi_name_sign', 'site/groom-flower-baggi-name-sign.jpg', '/photos/groom-flower-baggi-name-sign.jpg', 1200, 1600, 'Groom on a flower baggi with a ''Guddu ki Baraat'' name sign'
    UNION ALL SELECT 'media_tb_escort_riders_white_horses', 'site/escort-riders-white-horses.jpg', '/photos/escort-riders-white-horses.jpg', 1050, 1051, 'Escort riders in red uniforms on decorated white horses'
    UNION ALL SELECT 'media_tb_decorated_camel_closeup', 'site/decorated-camel-closeup.jpg', '/photos/decorated-camel-closeup.jpg', 640, 640, 'Camel dressed in bright woollen tassels and decorations'
    UNION ALL SELECT 'media_tb_red_vintage_car_flower_garland', 'site/red-vintage-car-flower-garland.jpg', '/photos/red-vintage-car-flower-garland.jpg', 752, 720, 'Red vintage car with a garland of roses and carnations across the front'
    UNION ALL SELECT 'media_tb_bar_on_wheels_vintage_car', 'site/bar-on-wheels-vintage-car.jpg', '/photos/bar-on-wheels-vintage-car.jpg', 1024, 768, 'White vintage-style Bar on Wheels at a wedding venue'
    UNION ALL SELECT 'media_tb_trumpet_player_green', 'site/trumpet-player-green.jpg', '/photos/trumpet-player-green.jpg', 1600, 1200, 'Taj Band trumpet player in a green uniform'
    UNION ALL SELECT 'media_tb_decorated_white_ghodi', 'site/decorated-white-ghodi.jpg', '/photos/decorated-white-ghodi.jpg', 1280, 960, 'White ghodi in an embroidered saddle cloth with a pink plume'
    UNION ALL SELECT 'media_tb_royal_flower_baggi_chattars', 'site/royal-flower-baggi-chattars.jpg', '/photos/royal-flower-baggi-chattars.jpg', 1051, 997, 'Royal flower baggi with decorated chattars at a night baraat'
    UNION ALL SELECT 'media_tb_white_vintage_car_baraat_family', 'site/white-vintage-car-baraat-family.jpg', '/photos/white-vintage-car-baraat-family.jpg', 1023, 1057, 'Family celebrating in a white vintage car decorated with roses'
    UNION ALL SELECT 'media_tb_vintage_car_flower_chattars', 'site/vintage-car-flower-chattars.jpg', '/photos/vintage-car-flower-chattars.jpg', 1080, 810, 'Red vintage car with flower chattars carried by the team in pink'
    UNION ALL SELECT 'media_tb_white_jaguar_flowers', 'site/white-jaguar-flowers.jpg', '/photos/white-jaguar-flowers.jpg', 780, 956, 'White Jaguar decorated with flowers for the groom'
    UNION ALL SELECT 'media_tb_pagdi_red_yellow_stripes', 'site/pagdi-red-yellow-stripes.jpg', '/photos/pagdi-red-yellow-stripes.jpg', 960, 1280, 'Red and yellow striped wedding pagdi'
    UNION ALL SELECT 'media_tb_trumpet_player_royal_blue', 'site/trumpet-player-royal-blue.jpg', '/photos/trumpet-player-royal-blue.jpg', 1600, 1200, 'Taj Band trumpet player in a royal blue uniform'
    UNION ALL SELECT 'media_tb_flower_baggi_orchid_garlands', 'site/flower-baggi-orchid-garlands.jpg', '/photos/flower-baggi-orchid-garlands.jpg', 1080, 1331, 'Baggi covered in white garlands and orchids at night'
    UNION ALL SELECT 'media_tb_red_vintage_car_flowers_night', 'site/red-vintage-car-flowers-night.jpg', '/photos/red-vintage-car-flowers-night.jpg', 1200, 1599, 'Red vintage car decorated with pink and white flowers at night'
    UNION ALL SELECT 'media_tb_flag_bearers_red_uniforms', 'site/flag-bearers-red-uniforms.jpg', '/photos/flag-bearers-red-uniforms.jpg', 540, 900, 'Two flag bearers in red with gold royal standards'
    UNION ALL SELECT 'media_tb_bar_on_wheels_counter', 'site/bar-on-wheels-counter.jpg', '/photos/bar-on-wheels-counter.jpg', 1024, 768, 'Bar on Wheels counter stocked with drinks'
    UNION ALL SELECT 'media_tb_ghodi_handler_saddle_cloth', 'site/ghodi-handler-saddle-cloth.jpg', '/photos/ghodi-handler-saddle-cloth.jpg', 1040, 588, 'Decorated ghodi in a red and gold saddle cloth with its handler'
    UNION ALL SELECT 'media_tb_white_jaguar_flower_decor', 'site/white-jaguar-flower-decor.jpg', '/photos/white-jaguar-flower-decor.jpg', 750, 1000, 'White Jaguar with red, white and yellow flower decoration'
    UNION ALL SELECT 'media_tb_decorated_camel', 'site/decorated-camel.jpg', '/photos/decorated-camel.jpg', 457, 811, 'Decorated camel in colourful tassels for a baraat'
    UNION ALL SELECT 'media_tb_trumpet_player_maroon', 'site/trumpet-player-maroon.jpg', '/photos/trumpet-player-maroon.jpg', 1600, 1200, 'Taj Band trumpet player in a maroon brocade uniform'
    UNION ALL SELECT 'media_tb_flower_baggi_venue', 'site/flower-baggi-venue.jpg', '/photos/flower-baggi-venue.jpg', 1059, 796, 'Flower baggi decorated with garlands outside a wedding venue'
    UNION ALL SELECT 'media_tb_white_vintage_car_venue', 'site/white-vintage-car-venue.jpg', '/photos/white-vintage-car-venue.jpg', 1074, 1070, 'White vintage car decorated with flowers at a wedding venue'
    UNION ALL SELECT 'media_tb_pagdi_pink_mirror_work', 'site/pagdi-pink-mirror-work.jpg', '/photos/pagdi-pink-mirror-work.jpg', 960, 1280, 'Pink wedding pagdi with mirror work'
    UNION ALL SELECT 'media_tb_red_audi_convertible', 'site/red-audi-convertible.jpg', '/photos/red-audi-convertible.jpg', 1280, 960, 'Red Audi convertible for the groom''s entry'
    UNION ALL SELECT 'media_tb_guards_black_gold_banners', 'site/guards-black-gold-banners.jpg', '/photos/guards-black-gold-banners.jpg', 540, 405, 'Guards carrying black and gold banners at a wedding'
    UNION ALL SELECT 'media_tb_flower_baggi_gurgaon_venue', 'site/flower-baggi-gurgaon-venue.jpg', '/photos/flower-baggi-gurgaon-venue.jpg', 1080, 948, 'Colourful flower baggi at a wedding venue in Gurgaon'
    UNION ALL SELECT 'media_tb_red_vintage_car_night_venue', 'site/red-vintage-car-night-venue.jpg', '/photos/red-vintage-car-night-venue.jpg', 1280, 853, 'Red vintage car with flowers outside a wedding venue at night'
    UNION ALL SELECT 'media_tb_bar_on_wheels_canopy', 'site/bar-on-wheels-canopy.jpg', '/photos/bar-on-wheels-canopy.jpg', 1024, 768, 'Bar on Wheels car with its gold canopy'
    UNION ALL SELECT 'media_tb_band_uniform_royal_blue', 'site/band-uniform-royal-blue.jpg', '/photos/band-uniform-royal-blue.jpg', 1600, 1200, 'Taj Band uniform in royal blue with a gold turban'
    UNION ALL SELECT 'media_tb_red_mercedes_coupe', 'site/red-mercedes-coupe.jpg', '/photos/red-mercedes-coupe.jpg', 1600, 1200, 'Red Mercedes coupe for the groom''s entry'
    UNION ALL SELECT 'media_tb_baggi_procession_night', 'site/baggi-procession-night.jpg', '/photos/baggi-procession-night.jpg', 720, 540, 'Decorated baggi lit up at a night baraat'
    UNION ALL SELECT 'media_tb_golden_vintage_car', 'site/golden-vintage-car.jpg', '/photos/golden-vintage-car.jpg', 1200, 1599, 'Golden vintage convertible ready for a baraat'
    UNION ALL SELECT 'media_tb_decorated_camel_venue', 'site/decorated-camel-venue.jpg', '/photos/decorated-camel-venue.jpg', 457, 812, 'Decorated camel outside a wedding venue'
    UNION ALL SELECT 'media_tb_pagdi_pink_leheriya', 'site/pagdi-pink-leheriya.jpg', '/photos/pagdi-pink-leheriya.jpg', 960, 1280, 'Pink and yellow leheriya wedding pagdi'
    UNION ALL SELECT 'media_tb_band_uniform_maroon', 'site/band-uniform-maroon.jpg', '/photos/band-uniform-maroon.jpg', 1600, 1200, 'Taj Band uniform in maroon and gold with a red turban'
    UNION ALL SELECT 'media_tb_flower_baggi_night_lights', 'site/flower-baggi-night-lights.jpg', '/photos/flower-baggi-night-lights.jpg', 720, 536, 'Flower baggi with lights at a night baraat'
    UNION ALL SELECT 'media_tb_red_vintage_convertible', 'site/red-vintage-convertible.jpg', '/photos/red-vintage-convertible.jpg', 1024, 768, 'Red vintage convertible with a white spare wheel'
    UNION ALL SELECT 'media_tb_white_horse', 'site/white-horse.jpg', '/photos/white-horse.jpg', 896, 1591, 'White horse for the groom''s procession'
    UNION ALL SELECT 'media_tb_band_uniform_green', 'site/band-uniform-green.jpg', '/photos/band-uniform-green.jpg', 1600, 1200, 'Taj Band uniform in bottle green with a gold turban'
    UNION ALL SELECT 'media_tb_white_vintage_tourer_petals', 'site/white-vintage-tourer-petals.jpg', '/photos/white-vintage-tourer-petals.jpg', 1024, 768, 'White vintage tourer with rose petals on the bonnet'
    UNION ALL SELECT 'media_tb_pagdi_red_bandhani', 'site/pagdi-red-bandhani.jpg', '/photos/pagdi-red-bandhani.jpg', 960, 1280, 'Red bandhani wedding pagdi'
    UNION ALL SELECT 'media_tb_band_uniform_red', 'site/band-uniform-red.jpg', '/photos/band-uniform-red.jpg', 1600, 1200, 'Taj Band uniform in red with a gold turban'
    UNION ALL SELECT 'media_tb_white_vintage_tourer', 'site/white-vintage-tourer.jpg', '/photos/white-vintage-tourer.jpg', 1024, 768, 'White vintage tourer with tan leather seats'
    UNION ALL SELECT 'media_tb_band_uniform_navy_cap', 'site/band-uniform-navy-cap.jpg', '/photos/band-uniform-navy-cap.jpg', 1600, 1200, 'Taj Band uniform in navy with a gold band cap'
) v
WHERE EXISTS (SELECT 1 FROM `GalleryItem` WHERE `type` = 'IMAGE')
  AND NOT EXISTS (SELECT 1 FROM `Media` m WHERE m.`key` = v.`key`);

-- 2. Gallery entries, linked to their service pages.
INSERT INTO `GalleryItem`
    (`id`, `type`, `category`, `mediaId`, `serviceId`, `order`, `published`, `createdAt`, `updatedAt`, `videoFormat`)
SELECT v.`id`, 'IMAGE', v.`category`, m.`id`,
    (SELECT s.`id` FROM `Service` s WHERE s.`slug` = v.`service` LIMIT 1),
    v.`ord`, true, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3), 'FULL'
FROM (
    SELECT 'gal_tb_band_red_guards_name_signs' AS `id`, 'site/band-red-guards-name-signs.jpg' AS `key`, 'BAND' AS `category`, 'bride-groom-banner' AS `service`, -300 AS `ord`
    UNION ALL SELECT 'gal_tb_flower_baggi_garlands_day', 'site/flower-baggi-garlands-day.jpg', 'CARS_CHATTAR', 'baggi', -299
    UNION ALL SELECT 'gal_tb_red_vintage_car_groom_family', 'site/red-vintage-car-groom-family.jpg', 'CARS_CHATTAR', 'vintage-cars', -298
    UNION ALL SELECT 'gal_tb_taj_band_drummer_uniform', 'site/taj-band-drummer-uniform.jpg', 'BAND', 'brass-band-baraat', -297
    UNION ALL SELECT 'gal_tb_red_audi_convertible_flowers', 'site/red-audi-convertible-flowers.jpg', 'CARS_CHATTAR', 'luxury-cars', -296
    UNION ALL SELECT 'gal_tb_groom_baggi_cold_pyro_arch', 'site/groom-baggi-cold-pyro-arch.jpg', 'LIGHTING', 'sfx-effects', -295
    UNION ALL SELECT 'gal_tb_royal_standard_bearers_night', 'site/royal-standard-bearers-night.jpg', 'BAND', 'custom-baraat', -294
    UNION ALL SELECT 'gal_tb_groom_flower_baggi_name_sign', 'site/groom-flower-baggi-name-sign.jpg', 'CARS_CHATTAR', 'baggi', -293
    UNION ALL SELECT 'gal_tb_escort_riders_white_horses', 'site/escort-riders-white-horses.jpg', 'CARS_CHATTAR', 'horse-rental', -292
    UNION ALL SELECT 'gal_tb_decorated_camel_closeup', 'site/decorated-camel-closeup.jpg', 'BARAAT', 'custom-baraat', -291
    UNION ALL SELECT 'gal_tb_red_vintage_car_flower_garland', 'site/red-vintage-car-flower-garland.jpg', 'CARS_CHATTAR', 'vintage-cars', -290
    UNION ALL SELECT 'gal_tb_bar_on_wheels_vintage_car', 'site/bar-on-wheels-vintage-car.jpg', 'BARAAT', 'bar-on-wheels', -289
    UNION ALL SELECT 'gal_tb_trumpet_player_green', 'site/trumpet-player-green.jpg', 'BAND', 'brass-band-baraat', -288
    UNION ALL SELECT 'gal_tb_decorated_white_ghodi', 'site/decorated-white-ghodi.jpg', 'CARS_CHATTAR', 'ghodi', -287
    UNION ALL SELECT 'gal_tb_royal_flower_baggi_chattars', 'site/royal-flower-baggi-chattars.jpg', 'CARS_CHATTAR', 'baggi', -286
    UNION ALL SELECT 'gal_tb_white_vintage_car_baraat_family', 'site/white-vintage-car-baraat-family.jpg', 'CARS_CHATTAR', 'vintage-cars', -285
    UNION ALL SELECT 'gal_tb_vintage_car_flower_chattars', 'site/vintage-car-flower-chattars.jpg', 'CARS_CHATTAR', 'flower-chattar', -284
    UNION ALL SELECT 'gal_tb_white_jaguar_flowers', 'site/white-jaguar-flowers.jpg', 'CARS_CHATTAR', 'luxury-cars', -283
    UNION ALL SELECT 'gal_tb_pagdi_red_yellow_stripes', 'site/pagdi-red-yellow-stripes.jpg', 'BARAAT', 'pagdi', -282
    UNION ALL SELECT 'gal_tb_trumpet_player_royal_blue', 'site/trumpet-player-royal-blue.jpg', 'BAND', 'brass-band-baraat', -281
    UNION ALL SELECT 'gal_tb_flower_baggi_orchid_garlands', 'site/flower-baggi-orchid-garlands.jpg', 'CARS_CHATTAR', 'baggi', -280
    UNION ALL SELECT 'gal_tb_red_vintage_car_flowers_night', 'site/red-vintage-car-flowers-night.jpg', 'CARS_CHATTAR', 'vintage-cars', -279
    UNION ALL SELECT 'gal_tb_flag_bearers_red_uniforms', 'site/flag-bearers-red-uniforms.jpg', 'BAND', 'custom-baraat', -278
    UNION ALL SELECT 'gal_tb_bar_on_wheels_counter', 'site/bar-on-wheels-counter.jpg', 'BARAAT', 'bar-on-wheels', -277
    UNION ALL SELECT 'gal_tb_ghodi_handler_saddle_cloth', 'site/ghodi-handler-saddle-cloth.jpg', 'CARS_CHATTAR', 'ghodi', -276
    UNION ALL SELECT 'gal_tb_white_jaguar_flower_decor', 'site/white-jaguar-flower-decor.jpg', 'CARS_CHATTAR', 'luxury-cars', -275
    UNION ALL SELECT 'gal_tb_decorated_camel', 'site/decorated-camel.jpg', 'BARAAT', 'custom-baraat', -274
    UNION ALL SELECT 'gal_tb_trumpet_player_maroon', 'site/trumpet-player-maroon.jpg', 'BAND', 'brass-band-baraat', -273
    UNION ALL SELECT 'gal_tb_flower_baggi_venue', 'site/flower-baggi-venue.jpg', 'CARS_CHATTAR', 'baggi', -272
    UNION ALL SELECT 'gal_tb_white_vintage_car_venue', 'site/white-vintage-car-venue.jpg', 'CARS_CHATTAR', 'vintage-cars', -271
    UNION ALL SELECT 'gal_tb_pagdi_pink_mirror_work', 'site/pagdi-pink-mirror-work.jpg', 'BARAAT', 'pagdi', -270
    UNION ALL SELECT 'gal_tb_red_audi_convertible', 'site/red-audi-convertible.jpg', 'CARS_CHATTAR', 'luxury-cars', -269
    UNION ALL SELECT 'gal_tb_guards_black_gold_banners', 'site/guards-black-gold-banners.jpg', 'BAND', 'custom-baraat', -268
    UNION ALL SELECT 'gal_tb_flower_baggi_gurgaon_venue', 'site/flower-baggi-gurgaon-venue.jpg', 'CARS_CHATTAR', 'baggi', -267
    UNION ALL SELECT 'gal_tb_red_vintage_car_night_venue', 'site/red-vintage-car-night-venue.jpg', 'CARS_CHATTAR', 'vintage-cars', -266
    UNION ALL SELECT 'gal_tb_bar_on_wheels_canopy', 'site/bar-on-wheels-canopy.jpg', 'BARAAT', 'bar-on-wheels', -265
    UNION ALL SELECT 'gal_tb_band_uniform_royal_blue', 'site/band-uniform-royal-blue.jpg', 'BAND', NULL, -264
    UNION ALL SELECT 'gal_tb_red_mercedes_coupe', 'site/red-mercedes-coupe.jpg', 'CARS_CHATTAR', 'luxury-cars', -263
    UNION ALL SELECT 'gal_tb_baggi_procession_night', 'site/baggi-procession-night.jpg', 'CARS_CHATTAR', 'baggi', -262
    UNION ALL SELECT 'gal_tb_golden_vintage_car', 'site/golden-vintage-car.jpg', 'CARS_CHATTAR', 'vintage-cars', -261
    UNION ALL SELECT 'gal_tb_decorated_camel_venue', 'site/decorated-camel-venue.jpg', 'BARAAT', 'custom-baraat', -260
    UNION ALL SELECT 'gal_tb_pagdi_pink_leheriya', 'site/pagdi-pink-leheriya.jpg', 'BARAAT', 'pagdi', -259
    UNION ALL SELECT 'gal_tb_band_uniform_maroon', 'site/band-uniform-maroon.jpg', 'BAND', NULL, -258
    UNION ALL SELECT 'gal_tb_flower_baggi_night_lights', 'site/flower-baggi-night-lights.jpg', 'CARS_CHATTAR', 'baggi', -257
    UNION ALL SELECT 'gal_tb_red_vintage_convertible', 'site/red-vintage-convertible.jpg', 'CARS_CHATTAR', 'vintage-cars', -256
    UNION ALL SELECT 'gal_tb_white_horse', 'site/white-horse.jpg', 'CARS_CHATTAR', 'horse-rental', -255
    UNION ALL SELECT 'gal_tb_band_uniform_green', 'site/band-uniform-green.jpg', 'BAND', NULL, -254
    UNION ALL SELECT 'gal_tb_white_vintage_tourer_petals', 'site/white-vintage-tourer-petals.jpg', 'CARS_CHATTAR', 'vintage-cars', -253
    UNION ALL SELECT 'gal_tb_pagdi_red_bandhani', 'site/pagdi-red-bandhani.jpg', 'BARAAT', 'pagdi', -252
    UNION ALL SELECT 'gal_tb_band_uniform_red', 'site/band-uniform-red.jpg', 'BAND', NULL, -251
    UNION ALL SELECT 'gal_tb_white_vintage_tourer', 'site/white-vintage-tourer.jpg', 'CARS_CHATTAR', 'vintage-cars', -250
    UNION ALL SELECT 'gal_tb_band_uniform_navy_cap', 'site/band-uniform-navy-cap.jpg', 'BAND', NULL, -249
) v
JOIN `Media` m ON m.`key` = v.`key`
WHERE EXISTS (SELECT 1 FROM `GalleryItem` WHERE `type` = 'IMAGE' AND `id` NOT LIKE 'gal\_tb\_%')
  AND NOT EXISTS (SELECT 1 FROM `GalleryItem` g WHERE g.`mediaId` = m.`id`);

-- 3. Service photos: Luxury Cars gets a real car instead of the stock photo, and Horse Rental the
--    escort riders, unless an admin has already changed them.
UPDATE `Service`
SET `heroImageId` = (SELECT `id` FROM `Media` WHERE `key` = 'site/red-audi-convertible-flowers.jpg')
WHERE `slug` = 'luxury-cars'
  AND EXISTS (SELECT 1 FROM `Media` WHERE `key` = 'site/red-audi-convertible-flowers.jpg')
  AND `heroImageId` IN (SELECT `id` FROM `Media` WHERE `key` LIKE 'sample/%');

UPDATE `Service`
SET `heroImageId` = (SELECT `id` FROM `Media` WHERE `key` = 'site/escort-riders-white-horses.jpg')
WHERE `slug` = 'horse-rental'
  AND EXISTS (SELECT 1 FROM `Media` WHERE `key` = 'site/escort-riders-white-horses.jpg')
  AND `heroImageId` IN (SELECT `id` FROM `Media` WHERE `key` = 'site/baggi-two-horses.jpg');
