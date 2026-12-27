-- Rename the "Tasha Players" service to "Tasha Party". The page address stays
-- /services/tasha-players so existing links and search results keep working.
-- Only the original wording is replaced: text an admin has rewritten is left alone.
UPDATE `Service`
SET `title` = REPLACE(`title`, 'Tasha Players', 'Tasha Party'),
    `h1` = REPLACE(`h1`, 'Tasha players', 'Tasha party'),
    `seoTitle` = REPLACE(`seoTitle`, 'Tasha Players', 'Tasha Party'),
    `seoDescription` = REPLACE(`seoDescription`, 'Hire tasha players', 'Hire a tasha party')
WHERE `slug` = 'tasha-players';

UPDATE `Faq` f
JOIN `Service` s ON s.`id` = f.`serviceId`
SET f.`question` = 'How do I book a tasha party?'
WHERE s.`slug` = 'tasha-players' AND f.`question` = 'How do I book tasha players?';
