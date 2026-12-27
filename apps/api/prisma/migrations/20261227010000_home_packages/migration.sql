-- The home page "Packages" section lists the packages marked "Show on home page" (Admin → Packages).
ALTER TABLE `Package` ADD COLUMN `showOnHome` BOOLEAN NOT NULL DEFAULT false;

-- New package, last on /packages: "Customized Baraat" (only on a site that already has packages;
-- a fresh database gets it from the seed).
INSERT INTO `Package`
    (`id`, `slug`, `name`, `tagline`, `startingPrice`, `priceNote`, `inclusions`, `highlighted`,
     `showOnHome`, `order`, `published`, `createdAt`, `updatedAt`)
SELECT
    'pkg_customized_baraat',
    'customized-baraat',
    'Customized Baraat',
    'Your baraat, your way — pick every element',
    NULL,
    NULL,
    JSON_ARRAY(
        'Brass band of 11, 15, 21 or 31 musicians',
        'DJ on wheels on a small loader or a 22 ft truck',
        'Professional dhol, Nashik dhol or a tasha party',
        'Ghodi, flower baggi, vintage or luxury car',
        'Umbrella lights, flower chattar & SFX effects',
        'Anchors, bar on wheels, pagdis & a name banner'
    ),
    false,
    false,
    t.`next`,
    true,
    CURRENT_TIMESTAMP(3),
    CURRENT_TIMESTAMP(3)
FROM (SELECT COALESCE(MAX(`order`), -1) + 1 AS `next`, COUNT(*) AS `total` FROM `Package`) t
WHERE t.`total` > 0
  AND NOT EXISTS (SELECT 1 FROM `Package` WHERE `slug` = 'customized-baraat');

-- Its column in the comparison table (values follow the published packages' order, so it goes last).
UPDATE `PackageComparisonRow`
SET `values` = JSON_ARRAY_APPEND(`values`, '$', CASE `label`
        WHEN 'Traditional brass band' THEN '11–31 men, your choice'
        WHEN 'DJ on wheels' THEN 'Loader or truck, if you like'
        WHEN 'Dhol players' THEN 'Dhol, tasa or Nashik — your pick'
        WHEN 'Double-floor umbrella lights' THEN 'As many as you need'
        WHEN 'Vintage car / baggi' THEN 'Ghodi, baggi, vintage or luxury car'
        WHEN 'CO2 & confetti' THEN 'Optional, plus any SFX'
        WHEN 'Extras' THEN 'Anchors, bar on wheels, banner & more'
        ELSE 'Optional'
    END),
    `updatedAt` = CURRENT_TIMESTAMP(3)
WHERE EXISTS (SELECT 1 FROM `Package` WHERE `id` = 'pkg_customized_baraat')
  AND JSON_LENGTH(`values`) =
      (SELECT COUNT(*) FROM `Package` WHERE `published` = true AND `slug` <> 'customized-baraat');

-- On the home page: King's, Royal's and Customized Baraat.
UPDATE `Package` SET `showOnHome` = true WHERE `slug` IN ('kings', 'royals', 'customized-baraat');
