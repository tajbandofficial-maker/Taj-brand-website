-- Taj Band YouTube channel (youtube.com/@Tajinfotainment), as of Dec 2026:
-- 72 full videos (64 uploads + 8 past live streams, newest first) and 61 Shorts.
-- They appear on the Videos page (/videos) under "Full videos" and "Shorts", after any videos
-- already on the site. Titles are the channel's own; edit them in Admin -> Gallery.
--
-- 1. Deploy the API first: its migration adds the GalleryItem.videoFormat column used here.
-- 2. Import once in hPanel -> phpMyAdmin -> (your database) -> Import. Safe to run again:
--    videos that are already on the site (same YouTube id) are skipped.
-- 3. Redeploy the website (or save any gallery item in the admin) to refresh its cached pages.

SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO `GalleryItem` (`id`, `type`, `category`, `youtubeId`, `videoFormat`, `caption`, `order`, `published`, `updatedAt`)
SELECT v.`id`, 'VIDEO', 'VIDEO', v.`youtubeId`, v.`videoFormat`, v.`caption`, v.`ord`, 1, NOW(3)
FROM (
  SELECT 'yt_7jFUapriBrw' AS `id`, '7jFUapriBrw' AS `youtubeId`, 'FULL' AS `videoFormat`, 'Rajasthan ka mashoor Taj band' AS `caption`, 1000 AS `ord`
  UNION ALL SELECT 'yt_a61mite7bHU', 'a61mite7bHU', 'FULL', 'Taj band Badi dur se aaye h song', 1001
  UNION ALL SELECT 'yt_7jYFW3vRcFg', '7jYFW3vRcFg', 'FULL', 'Aaja tujhko pukare song by Taj band hindaun city', 1002
  UNION ALL SELECT 'yt_3Uq7CSA8f_0', '3Uq7CSA8f_0', 'FULL', 'Taj band master ji ka samman karuli ratan se nawaza . thankyou', 1003
  UNION ALL SELECT 'yt_8Q3s95j0PSg', '8Q3s95j0PSg', 'FULL', 'Taj band hindaun city', 1004
  UNION ALL SELECT 'yt_2gzs804zvpI', '2gzs804zvpI', 'FULL', 'pankh hote to ud aati re taj band song', 1005
  UNION ALL SELECT 'yt_v90f_Qt5OzU', 'v90f_Qt5OzU', 'FULL', 'khuda bhi aasman se jb jameen pe song#hindisong', 1006
  UNION ALL SELECT 'yt_45YOQQq3XaA', '45YOQQq3XaA', 'FULL', 'Mahabharat song', 1007
  UNION ALL SELECT 'yt_DF1sQpxOILA', 'DF1sQpxOILA', 'FULL', 'Taj band new song all time Hits video', 1008
  UNION ALL SELECT 'yt_hkHidO767U8', 'hkHidO767U8', 'FULL', 'Taj band hindaun city', 1009
  UNION ALL SELECT 'yt_vnT8i0DnO8Y', 'vnT8i0DnO8Y', 'FULL', 'ताज बैंड हिंडौन सिटी #आ मेरी रानी लेजा गाना', 1010
  UNION ALL SELECT 'yt_aHB9dqU53Ls', 'aHB9dqU53Ls', 'FULL', 'BO DEKHO MUJHSE RUTH KR...tajband', 1011
  UNION ALL SELECT 'yt_Zz8u_zWZD3c', 'Zz8u_zWZD3c', 'FULL', 'dil m tujhe bitha k...TAJBAND WEDDING', 1012
  UNION ALL SELECT 'yt_gEtwOcbMFHA', 'gEtwOcbMFHA', 'FULL', 'Tajband wedding', 1013
  UNION ALL SELECT 'yt__otyzXnM1Fs', '_otyzXnM1Fs', 'FULL', 'Taj band rajsthan song# Khushi ki Bo rat aa gayi', 1014
  UNION ALL SELECT 'yt_rNpFHiavIbo', 'rNpFHiavIbo', 'FULL', 'wedding band rajsthan taj band', 1015
  UNION ALL SELECT 'yt_IVA5KsIRta0', 'IVA5KsIRta0', 'FULL', 'Taj band hindaun city', 1016
  UNION ALL SELECT 'yt_a0-6BLkRlTo', 'a0-6BLkRlTo', 'FULL', '23 April 2024', 1017
  UNION ALL SELECT 'yt_n7GiaUkAtDY', 'n7GiaUkAtDY', 'FULL', 'Dil Diya song # Taj band', 1018
  UNION ALL SELECT 'yt_Ykvn_HpFI7E', 'Ykvn_HpFI7E', 'FULL', 'Bhajan song Tajband', 1019
  UNION ALL SELECT 'yt_-cwaboDO3Rk', '-cwaboDO3Rk', 'FULL', 'Taj band song hindaun city', 1020
  UNION ALL SELECT 'yt_UWk2XiUDneE', 'UWk2XiUDneE', 'FULL', 'TAJ BAND RAJSTHAN', 1021
  UNION ALL SELECT 'yt_4yeagivI8QE', '4yeagivI8QE', 'FULL', 'taj band Hindaun city rajsthan', 1022
  UNION ALL SELECT 'yt_f6hSgnXUSM4', 'f6hSgnXUSM4', 'FULL', 'TAJ BAND HINDAUN CITY', 1023
  UNION ALL SELECT 'yt_QndwtnH1BkQ', 'QndwtnH1BkQ', 'FULL', '#song Dil m 💝tujhe bitha k......', 1024
  UNION ALL SELECT 'yt_Uv6OknpjSzk', 'Uv6OknpjSzk', 'FULL', 'Taj band song dil me tujhe bitha ke.......', 1025
  UNION ALL SELECT 'yt_qvfE3WqN11o', 'qvfE3WqN11o', 'FULL', 'sawan ka mahina || Taj band ||💐💐💐', 1026
  UNION ALL SELECT 'yt_Zb3twcKBfT4', 'Zb3twcKBfT4', 'FULL', 'ए मेरी ज़ोहरा जबीं तुझे मालूम नहीं..', 1027
  UNION ALL SELECT 'yt_2V6Tuqoj14I', '2V6Tuqoj14I', 'FULL', 'radhe barsane se', 1028
  UNION ALL SELECT 'yt_z_c-wZFdKqY', 'z_c-wZFdKqY', 'FULL', 'TAJ BAND HINDAUN CITY RAJ......', 1029
  UNION ALL SELECT 'yt_HefPHvkh6DU', 'HefPHvkh6DU', 'FULL', 'TAJ BAND SONG', 1030
  UNION ALL SELECT 'yt_YAisy6LI_ow', 'YAisy6LI_ow', 'FULL', 'जिया ना लगे 💗💐||ताज बैंड हिंडौन सिटी 💐', 1031
  UNION ALL SELECT 'yt_qI4EWl-42Kw', 'qI4EWl-42Kw', 'FULL', 'ताज बैंड श्याम तेरी बंसी पुकारे...', 1032
  UNION ALL SELECT 'yt_OlwHs-ooFww', 'OlwHs-ooFww', 'FULL', 'Ghoomar reythm #song', 1033
  UNION ALL SELECT 'yt_aRTO0U-RL_M', 'aRTO0U-RL_M', 'FULL', 'दुनिया बनाने बाले क्या तेरे मन..गाना ताज बैंड की प्रस्तुति हिंडौन सिटी', 1034
  UNION ALL SELECT 'yt_bPzunpRMm4w', 'bPzunpRMm4w', 'FULL', 'मेरे सरकार आए हैं...ताज बैंड हिंडौन सिटी', 1035
  UNION ALL SELECT 'yt_cjeeeVHeNCw', 'cjeeeVHeNCw', 'FULL', '#song सत्यम शिवम सुंदरम... ताज बैंड', 1036
  UNION ALL SELECT 'yt_IZMhrWSHWyo', 'IZMhrWSHWyo', 'FULL', 'महाभारत गाना ताज बैंड हिंडौन राजस्थान', 1037
  UNION ALL SELECT 'yt_Bsh3pS1zYbw', 'Bsh3pS1zYbw', 'FULL', 'ताज बैंड की शानदार प्रस्तुति आप सभी के आशीर्वाद से..', 1038
  UNION ALL SELECT 'yt_d0FtKvRb6_8', 'd0FtKvRb6_8', 'FULL', 'ताज बैंड हिंडौन सिटी राजस्थान', 1039
  UNION ALL SELECT 'yt_JeAipc0tXuE', 'JeAipc0tXuE', 'FULL', 'यूंही तुम मुझसे बात करती हो... ताज बैंड हिंडौन सिटी 🥰🥰🥰🥰', 1040
  UNION ALL SELECT 'yt_XwuN1iGtKHU', 'XwuN1iGtKHU', 'FULL', 'पंख होते तो उड़ आती रे || ताज बैंड हिंडौन सिटी', 1041
  UNION ALL SELECT 'yt_hskAzXBLKDU', 'hskAzXBLKDU', 'FULL', 'दिल दिया है जान भी देंगे #ताज बैंड हिंडौन सिटी का सुपरहिट गाना', 1042
  UNION ALL SELECT 'yt_gJ0ddY2wsjU', 'gJ0ddY2wsjU', 'FULL', 'TAJBAND NEW SONG #viral', 1043
  UNION ALL SELECT 'yt_iDyQ-WMCqpk', 'iDyQ-WMCqpk', 'FULL', 'आजा तुझको पुकारे मेरे गीत रे#viral ताज बैंड सॉन्ग', 1044
  UNION ALL SELECT 'yt_OiWe6xaAF8Y', 'OiWe6xaAF8Y', 'FULL', 'मेरा दिल ये पुकारे आजा गाना सुपरहिट', 1045
  UNION ALL SELECT 'yt_Rn1Ibe1MxrE', 'Rn1Ibe1MxrE', 'FULL', 'मेरा दिल ये पुकारे आजा ||Lata Mangeshkar song||', 1046
  UNION ALL SELECT 'yt_ACFmRQDoBEc', 'ACFmRQDoBEc', 'FULL', 'आया रे खिलौने बाला खेल || ताज बैंड की मधुर आवाज || #मोहम्मद रफ़ी का गाना ##🚗🚗🚗🌹🎈🎈🧸🪆🪆🪆', 1047
  UNION ALL SELECT 'yt_vRJOYgliFgI', 'vRJOYgliFgI', 'FULL', 'satyam shivam sundaram bhajan', 1048
  UNION ALL SELECT 'yt_YWMkl1yF3g8', 'YWMkl1yF3g8', 'FULL', '@TAJBAND ||ORE SAKHI MANGAL GAO RI ||#', 1049
  UNION ALL SELECT 'yt_19_Ge694WbM', '19_Ge694WbM', 'FULL', 'Tajband@hoti to udaati re##', 1050
  UNION ALL SELECT 'yt_aAcuYOH2Sqw', 'aAcuYOH2Sqw', 'FULL', 'aarti@Bhajan#tajband', 1051
  UNION ALL SELECT 'yt_4qacr-ohg_c', '4qacr-ohg_c', 'FULL', 'tajband@hindauncity#bhajan', 1052
  UNION ALL SELECT 'yt_LHTCOIxT54c', 'LHTCOIxT54c', 'FULL', 'tajband#sexofone#tora man darpan bhajan !!#', 1053
  UNION ALL SELECT 'yt_JlLUU7YtghY', 'JlLUU7YtghY', 'FULL', '@live program tajband', 1054
  UNION ALL SELECT 'yt_LtCzumf8f6A', 'LtCzumf8f6A', 'FULL', 'खुशी की बो रात आ गई||ताज बैंड', 1055
  UNION ALL SELECT 'yt_jpjDBKpdXOQ', 'jpjDBKpdXOQ', 'FULL', 'Pathaan song tajband', 1056
  UNION ALL SELECT 'yt_-poPID6qu1E', '-poPID6qu1E', 'FULL', 'brass band pankh hote to ud aati re', 1057
  UNION ALL SELECT 'yt_BI99_hPXadc', 'BI99_hPXadc', 'FULL', 'brass band# master Yusuf aazad', 1058
  UNION ALL SELECT 'yt_yM76smfkMEU', 'yM76smfkMEU', 'FULL', 'taj band hindaun', 1059
  UNION ALL SELECT 'yt_I7aC-r1_b4E', 'I7aC-r1_b4E', 'FULL', 'taj band virdaban', 1060
  UNION ALL SELECT 'yt_vJ_xqC2NiIY', 'vJ_xqC2NiIY', 'FULL', 'Taj band Hindaun city', 1061
  UNION ALL SELECT 'yt_KalH4Y9LiSg', 'KalH4Y9LiSg', 'FULL', 'taj band', 1062
  UNION ALL SELECT 'yt_rH8o2xav9Iw', 'rH8o2xav9Iw', 'FULL', 'Taj band hindaun city', 1063
  UNION ALL SELECT 'yt_f8o7wbq87dY', 'f8o7wbq87dY', 'FULL', 'TAJ BAND is live', 1064
  UNION ALL SELECT 'yt_5ywOKXF6z1I', '5ywOKXF6z1I', 'FULL', 'TAJ BAND is live', 1065
  UNION ALL SELECT 'yt_tlhqdwt2PwQ', 'tlhqdwt2PwQ', 'FULL', 'TAJ BAND is live', 1066
  UNION ALL SELECT 'yt_SdGSL2_DoWg', 'SdGSL2_DoWg', 'FULL', 'Taj Band Live Keladevi', 1067
  UNION ALL SELECT 'yt_NmPkc5QIKPg', 'NmPkc5QIKPg', 'FULL', 'Taj films Live Stream', 1068
  UNION ALL SELECT 'yt_Iokm5UdFrpc', 'Iokm5UdFrpc', 'FULL', 'Taj films Live Stream', 1069
  UNION ALL SELECT 'yt_NZTYS3b9kDU', 'NZTYS3b9kDU', 'FULL', 'Taj films Live Stream', 1070
  UNION ALL SELECT 'yt_lq_P55YqhQw', 'lq_P55YqhQw', 'FULL', 'Harmonium Played By Ashif !! Taj Band Live !!', 1071
  UNION ALL SELECT 'yt_5HvCeTPiXa4', '5HvCeTPiXa4', 'SHORT', 'Taj band', 2000
  UNION ALL SELECT 'yt_eZFjS41pYCE', 'eZFjS41pYCE', 'SHORT', 'taj band ram teri Ganga song', 2001
  UNION ALL SELECT 'yt_rTHl2ypVdU4', 'rTHl2ypVdU4', 'SHORT', 'Rajsthan ka taj band', 2002
  UNION ALL SELECT 'yt_UVD9k-TSvHk', 'UVD9k-TSvHk', 'SHORT', 'Band Taj rajsthan ki supr hit song aya re khilone bala khel kilone leke', 2003
  UNION ALL SELECT 'yt_9yMNnEH4LkE', '9yMNnEH4LkE', 'SHORT', 'karuli k mla k padhare saadi k moke p best dhun bajai Taj band ..', 2004
  UNION ALL SELECT 'yt_a06JhAu0QdE', 'a06JhAu0QdE', 'SHORT', 'pankh hote to ud aati re taj band song', 2005
  UNION ALL SELECT 'yt_8RhuPU8f51E', '8RhuPU8f51E', 'SHORT', 'Jai Ganesh aarti', 2006
  UNION ALL SELECT 'yt_Fwe_RJAn3-Q', 'Fwe_RJAn3-Q', 'SHORT', 'राम जी से कह देना मेरा जय सिया राम', 2007
  UNION ALL SELECT 'yt_w6b4kU-CTNA', 'w6b4kU-CTNA', 'SHORT', 'Happy diwali crekars', 2008
  UNION ALL SELECT 'yt__H8SxSTfiIo', '_H8SxSTfiIo', 'SHORT', 'Taj band hindaun city rajasthan', 2009
  UNION ALL SELECT 'yt_XZmuckchcJU', 'XZmuckchcJU', 'SHORT', 'Taj band hindaun', 2010
  UNION ALL SELECT 'yt_ag8vZStQvDs', 'ag8vZStQvDs', 'SHORT', 'Taj band', 2011
  UNION ALL SELECT 'yt_6XG8Hvmr4w0', '6XG8Hvmr4w0', 'SHORT', '#taj', 2012
  UNION ALL SELECT 'yt_CuHlmDLD3BU', 'CuHlmDLD3BU', 'SHORT', 'rajsthan ka taj band', 2013
  UNION ALL SELECT 'yt_s_wmcqVFi5w', 's_wmcqVFi5w', 'SHORT', 'Saadi band #taj', 2014
  UNION ALL SELECT 'yt_SgVjM9o2sfg', 'SgVjM9o2sfg', 'SHORT', 'taj band classical #taj', 2015
  UNION ALL SELECT 'yt_HeE-gXfD-WY', 'HeE-gXfD-WY', 'SHORT', 'a meri johara jabi #taj band hindaun city rajsthan #music #hindisong', 2016
  UNION ALL SELECT 'yt_EmcOMlIIxg0', 'EmcOMlIIxg0', 'SHORT', 'aya re khilone bala', 2017
  UNION ALL SELECT 'yt_cLJ39IRLQro', 'cLJ39IRLQro', 'SHORT', 'hero flute 🪈 kilarnet #taj #music #viral', 2018
  UNION ALL SELECT 'yt_iJMucF_bmIw', 'iJMucF_bmIw', 'SHORT', 'har karam apna karenge.. #taj band', 2019
  UNION ALL SELECT 'yt__MdYV6FPGKc', '_MdYV6FPGKc', 'SHORT', '#song', 2020
  UNION ALL SELECT 'yt_4hhIqIvJLMc', '4hhIqIvJLMc', 'SHORT', 'Taj band #clasicalmusic', 2021
  UNION ALL SELECT 'yt_f4HmM_-GvLk', 'f4HmM_-GvLk', 'SHORT', 'tajband #viral', 2022
  UNION ALL SELECT 'yt_-W6AfErLjCA', '-W6AfErLjCA', 'SHORT', 'madhur dhun taj band', 2023
  UNION ALL SELECT 'yt_fzLXaGSFgRs', 'fzLXaGSFgRs', 'SHORT', 'Goomar #religion', 2024
  UNION ALL SELECT 'yt_lD666ICT7oE', 'lD666ICT7oE', 'SHORT', 'दुनिया बनाने बाले क्या तेरे मन', 2025
  UNION ALL SELECT 'yt_A-p7BRv1nKU', 'A-p7BRv1nKU', 'SHORT', 'taj band #song #hindaun city', 2026
  UNION ALL SELECT 'yt_xD_XhsQ5jlU', 'xD_XhsQ5jlU', 'SHORT', '#shorts shree mahaveer ji live', 2027
  UNION ALL SELECT 'yt_3qxO9l88v-c', '3qxO9l88v-c', 'SHORT', 'aane se uske aaye bahar #viral #tajband', 2028
  UNION ALL SELECT 'yt_Z0s03IffAWw', 'Z0s03IffAWw', 'SHORT', 'गंगोर उत्सव पर ताज बैंड की मधुर धुन #religion #songviral', 2029
  UNION ALL SELECT 'yt_E0lmoqvVzfs', 'E0lmoqvVzfs', 'SHORT', 'new song', 2030
  UNION ALL SELECT 'yt_dvl-k7hj8gY', 'dvl-k7hj8gY', 'SHORT', 'समधन तेरी घोड़ी चने के खेत में गाना', 2031
  UNION ALL SELECT 'yt_gsxTlunFQOM', 'gsxTlunFQOM', 'SHORT', 'aane se uske #tajband', 2032
  UNION ALL SELECT 'yt_4qJQGu4lGXg', '4qJQGu4lGXg', 'SHORT', 'jhumka gira re', 2033
  UNION ALL SELECT 'yt_sK39It_BDJI', 'sK39It_BDJI', 'SHORT', 'Teri mehrbaniya', 2034
  UNION ALL SELECT 'yt_YvAWeZIF6qQ', 'YvAWeZIF6qQ', 'SHORT', 'aaja tujhko pukare mere geet re', 2035
  UNION ALL SELECT 'yt_YZuxIbu7R0A', 'YZuxIbu7R0A', 'SHORT', 'Tajband', 2036
  UNION ALL SELECT 'yt_AfUM5ajcinU', 'AfUM5ajcinU', 'SHORT', '#tajband', 2037
  UNION ALL SELECT 'yt_b3fQPTumhe8', 'b3fQPTumhe8', 'SHORT', 'tajband', 2038
  UNION ALL SELECT 'yt_lRvaFMcw7Sc', 'lRvaFMcw7Sc', 'SHORT', '#ore taal mile bhajan@', 2039
  UNION ALL SELECT 'yt_wOpv2JNN01I', 'wOpv2JNN01I', 'SHORT', '@aartitajband', 2040
  UNION ALL SELECT 'yt_zjMicJWp67I', 'zjMicJWp67I', 'SHORT', '#sexofone#', 2041
  UNION ALL SELECT 'yt_0rmrzyukPCA', '0rmrzyukPCA', 'SHORT', '#Pathaan# song', 2042
  UNION ALL SELECT 'yt_rpFCUUye8TA', 'rpFCUUye8TA', 'SHORT', '#tajband', 2043
  UNION ALL SELECT 'yt_kRWS_PO13bo', 'kRWS_PO13bo', 'SHORT', '#tajband #hindauncity #shorts', 2044
  UNION ALL SELECT 'yt_Ztc3qyj2fO8', 'Ztc3qyj2fO8', 'SHORT', 'band baja barat', 2045
  UNION ALL SELECT 'yt_CYh3M4LbQL0', 'CYh3M4LbQL0', 'SHORT', 'wedding party', 2046
  UNION ALL SELECT 'yt_f1qdAgsZgfI', 'f1qdAgsZgfI', 'SHORT', '16 December 2022', 2047
  UNION ALL SELECT 'yt_iZyos5QdfkI', 'iZyos5QdfkI', 'SHORT', 'decoration shoot', 2048
  UNION ALL SELECT 'yt_WamwvRc5YSE', 'WamwvRc5YSE', 'SHORT', 'horor child', 2049
  UNION ALL SELECT 'yt_reaNMLL1v38', 'reaNMLL1v38', 'SHORT', 'Ash karo', 2050
  UNION ALL SELECT 'yt_anjLhmdnYCM', 'anjLhmdnYCM', 'SHORT', 'mera dil y pukare aja', 2051
  UNION ALL SELECT 'yt_7qO3mVAJdsU', '7qO3mVAJdsU', 'SHORT', 'hulilu', 2052
  UNION ALL SELECT 'yt_AR8eQSJcI7M', 'AR8eQSJcI7M', 'SHORT', 'chulbuli', 2053
  UNION ALL SELECT 'yt_4lQwpB1jV9U', '4lQwpB1jV9U', 'SHORT', 'hu lulu', 2054
  UNION ALL SELECT 'yt_hC41SXrmOls', 'hC41SXrmOls', 'SHORT', 'beby aaylu', 2055
  UNION ALL SELECT 'yt_BvvgiR1s6yQ', 'BvvgiR1s6yQ', 'SHORT', 'mohsin Khan hu lu lu lu lu !!', 2056
  UNION ALL SELECT 'yt_SH-UCwE_wv8', 'SH-UCwE_wv8', 'SHORT', 'instrumental song new', 2057
  UNION ALL SELECT 'yt_6q0lJmgQBfE', '6q0lJmgQBfE', 'SHORT', 'selfie point', 2058
  UNION ALL SELECT 'yt_gVt4__4qa-o', 'gVt4__4qa-o', 'SHORT', 'Taj films shooting', 2059
  UNION ALL SELECT 'yt_OGSt16XekEE', 'OGSt16XekEE', 'SHORT', 'reels pre wedding', 2060
) v
WHERE NOT EXISTS (SELECT 1 FROM `GalleryItem` g WHERE g.`youtubeId` = v.`youtubeId`);

COMMIT;
