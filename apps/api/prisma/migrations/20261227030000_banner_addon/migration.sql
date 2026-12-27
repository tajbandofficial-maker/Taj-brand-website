-- Packages page add-ons: "Sheesha on Wheels" becomes "Customized Bride & Groom Banner", linked to
-- its service page. Same place in the list. Only changes the add-on if an admin hasn't renamed it.
UPDATE `AddOn`
SET `name` = 'Customized Bride & Groom Banner',
    `description` = 'A personalised banner with the couple''s names to lead the baraat.',
    `serviceId` = (SELECT `id` FROM `Service` WHERE `slug` = 'bride-groom-banner'),
    `updatedAt` = CURRENT_TIMESTAMP(3)
WHERE `name` = 'Sheesha on Wheels';
