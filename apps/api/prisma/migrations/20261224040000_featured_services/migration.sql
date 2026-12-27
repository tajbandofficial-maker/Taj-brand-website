-- "Our services" on the home and About pages shows the first 12 services in admin order.
-- 1. "Dhol Players" is now "Professional Dhol Players" (unless an admin renamed it already).
UPDATE `Service` SET `title` = 'Professional Dhol Players'
WHERE `slug` = 'dhol-players' AND `title` = 'Dhol Players';

-- 2. New service page: /services/bride-groom-banner (photo: the baraat banner, if present).
INSERT INTO `Service`
    (`id`, `slug`, `title`, `h1`, `shortDescription`, `intro`, `sections`, `inclusions`,
     `heroImageId`, `seoTitle`, `seoDescription`, `order`, `published`, `createdAt`, `updatedAt`)
SELECT
    'svc_bride_groom_banner',
    'bride-groom-banner',
    'Customized Bride & Groom Banner',
    'Customized bride & groom banner for your baraat in Delhi',
    'A personalised banner with the couple''s names to lead the baraat.',
    'A banner made just for your wedding — the bride and groom''s names leading the procession, so everyone knows whose baraat is on its way.',
    JSON_ARRAY(JSON_OBJECT(
        'heading', 'What''s included',
        'body', 'Tell us the names, the wedding date and any message you''d like, and we''ll prepare a customized banner that leads the baraat with the band. Ask us on WhatsApp about designs and sizes.'
    )),
    JSON_ARRAY(
        'Bride & groom names',
        'Wedding date or your own message',
        'Leads the baraat procession',
        'Made for photos & videos',
        'Designed with you on WhatsApp',
        'Add to any package'
    ),
    (SELECT `id` FROM `Media` WHERE `key` = 'site/dream-baraat-banner.jpg' LIMIT 1),
    'Customized Bride & Groom Banner for Baraat in Delhi',
    'Customized bride and groom banners for the baraat in Delhi NCR with Taj Band — the couple''s names and your message, leading the procession with the band.',
    11,
    true,
    CURRENT_TIMESTAMP(3),
    CURRENT_TIMESTAMP(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `Service` WHERE `slug` = 'bride-groom-banner');

INSERT INTO `Faq` (`id`, `question`, `answer`, `serviceId`, `order`, `published`, `createdAt`, `updatedAt`)
SELECT v.`id`, v.`question`, v.`answer`, 'svc_bride_groom_banner', v.`ord`, true, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM (
    SELECT 'faq_banner_1' AS `id`, 'What can the banner say?' AS `question`,
        'The bride and groom''s names, the wedding date or a short message of your choice — tell us what you''d like.' AS `answer`, 0 AS `ord`
    UNION ALL SELECT 'faq_banner_2', 'Can I add it to a package?', 'Yes — the banner can be added to any package.', 1
    UNION ALL SELECT 'faq_banner_3', 'How do I order one?', 'Send your date and venue on WhatsApp and we''ll confirm availability.', 2
) v
WHERE EXISTS (SELECT 1 FROM `Service` WHERE `id` = 'svc_bride_groom_banner')
  AND NOT EXISTS (SELECT 1 FROM `Faq` WHERE `serviceId` = 'svc_bride_groom_banner');

-- 3. These 12 come first, in this order; the rest follow in their current order.
UPDATE `Service` SET `order` = `order` + 100
WHERE `slug` NOT IN ('brass-band-baraat', 'dj-on-wheels', 'baggi', 'vintage-cars', 'wedding-lighting',
    'baraat-anchors', 'luxury-cars', 'custom-baraat', 'sfx-effects', 'dhol-players', 'bar-on-wheels',
    'bride-groom-banner');

UPDATE `Service` SET `order` = CASE `slug`
    WHEN 'brass-band-baraat' THEN 0
    WHEN 'dj-on-wheels' THEN 1
    WHEN 'baggi' THEN 2
    WHEN 'vintage-cars' THEN 3
    WHEN 'wedding-lighting' THEN 4
    WHEN 'baraat-anchors' THEN 5
    WHEN 'luxury-cars' THEN 6
    WHEN 'custom-baraat' THEN 7
    WHEN 'sfx-effects' THEN 8
    WHEN 'dhol-players' THEN 9
    WHEN 'bar-on-wheels' THEN 10
    WHEN 'bride-groom-banner' THEN 11
END
WHERE `slug` IN ('brass-band-baraat', 'dj-on-wheels', 'baggi', 'vintage-cars', 'wedding-lighting',
    'baraat-anchors', 'luxury-cars', 'custom-baraat', 'sfx-effects', 'dhol-players', 'bar-on-wheels',
    'bride-groom-banner');
