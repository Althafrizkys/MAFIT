# Daftar makanan bawaan (USDA)

**Status:** DITINJAU pemilik app (2026-11-29, docs/phase-6-plan.md, G2); dikoreksi 2026-11-30 dengan persetujuan pemilik app. Dihasilkan dari `src/data/builtInFoods.ts`.

Koreksi 2026-11-30: tahu putih memakai tahu biasa (bukan firm), daun bawang memakai spring onion (bukan leek), kecap asin memakai shoyu (bukan tamari), telur bebek per butir, dan whey protein isolate dihapus karena datanya tidak wajar untuk isolate.

Nilai per takaran. Takaran 100 g kecuali tertulis per buah/lembar/butir (berat satu buah dari USDA). Untuk mengubah nama atau takaran, edit `scripts/usda/foods.json` lalu jalankan ulang `scripts/usda/extract.mjs`.

## Nasi, umbi, roti, mi (14)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Nasi putih | White rice, cooked | 100 g | 130 | 2.7 | 28.2 | 0.3 | 168878 |
| Nasi merah | Brown rice, cooked | 100 g | 123 | 2.7 | 25.6 | 1 | 169704 |
| Ketan, matang | Glutinous rice, cooked | 100 g | 97 | 2 | 21.1 | 0.2 | 169711 |
| Kentang rebus | Potato, boiled | 100 g | 86 | 1.7 | 20 | 0.1 | 170440 |
| Ubi jalar rebus | Sweet potato, boiled | 100 g | 76 | 1.4 | 17.7 | 0.1 | 168484 |
| Singkong, mentah | Cassava, raw | 100 g | 160 | 1.4 | 38.1 | 0.3 | 169985 |
| Jagung manis rebus | Sweet corn, boiled | 100 g | 96 | 3.4 | 21 | 1.5 | 169999 |
| Roti tawar putih | White bread | 1 lembar (29 g) | 77 | 2.6 | 14.3 | 1 | 174924 |
| Roti gandum | Whole-wheat bread | 1 lembar (32 g) | 81 | 4 | 13.7 | 1.1 | 172688 |
| Mi telur, matang | Egg noodles, cooked | 100 g | 138 | 4.5 | 25.2 | 2.1 | 168919 |
| Bihun / kwetiau, matang | Rice noodles, cooked | 100 g | 108 | 1.8 | 24 | 0.2 | 168914 |
| Pasta, matang | Pasta, cooked | 100 g | 158 | 5.8 | 30.9 | 0.9 | 169737 |
| Oat, kering | Rolled oats, dry | 100 g | 379 | 13.2 | 67.7 | 6.5 | 173904 |
| Bubur oat (dimasak dengan air) | Oatmeal, cooked with water | 100 g | 71 | 2.5 | 12 | 1.5 | 173905 |

## Telur (5)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Telur rebus | Egg, hard-boiled | 1 butir (50 g) | 78 | 6.3 | 0.6 | 5.3 | 173424 |
| Telur ceplok | Egg, fried | 1 butir (46 g) | 90 | 6.3 | 0.4 | 6.8 | 173423 |
| Telur ayam, mentah | Egg, whole, raw | 1 butir (50 g) | 72 | 6.3 | 0.4 | 4.8 | 171287 |
| Putih telur, mentah | Egg white, raw | 100 g | 52 | 10.9 | 0.7 | 0.2 | 172183 |
| Telur bebek, mentah | Duck egg, raw | 1 butir (70 g) | 130 | 9 | 1 | 9.6 | 172189 |

## Daging dan ayam (9)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Dada ayam tanpa kulit, matang | Chicken breast, skinless, roasted | 100 g | 165 | 31 | 0 | 3.6 | 171477 |
| Paha atas ayam tanpa kulit, matang | Chicken thigh, skinless, roasted | 100 g | 179 | 24.8 | 0 | 8.2 | 172388 |
| Paha bawah ayam dengan kulit, matang | Chicken drumstick, with skin, roasted | 100 g | 191 | 23.4 | 0 | 10.2 | 173612 |
| Sayap ayam dengan kulit, matang | Chicken wing, with skin, roasted | 100 g | 254 | 23.8 | 0 | 16.9 | 173630 |
| Hati ayam, matang | Chicken liver, cooked | 100 g | 167 | 24.5 | 0.9 | 6.5 | 171061 |
| Daging sapi tanpa lemak, matang | Beef, lean, cooked | 100 g | 162 | 30.1 | 0 | 3.8 | 168649 |
| Daging sapi giling 85%, matang | Ground beef 85% lean, cooked | 100 g | 256 | 27.7 | 0 | 15.3 | 174034 |
| Hati sapi, matang | Beef liver, cooked | 100 g | 191 | 29.1 | 5.1 | 5.3 | 168626 |
| Daging kambing, matang | Goat meat, roasted | 100 g | 143 | 27.1 | 0 | 3 | 175304 |

## Ikan dan seafood (12)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Ikan nila, matang | Tilapia, cooked | 100 g | 128 | 26.2 | 0 | 2.7 | 175177 |
| Ikan lele, matang | Catfish, farmed, cooked | 100 g | 144 | 18.4 | 0 | 7.2 | 175166 |
| Ikan bandeng, matang | Milkfish, cooked | 100 g | 190 | 26.3 | 0 | 8.6 | 171995 |
| Ikan makarel, matang | Mackerel, cooked | 100 g | 262 | 23.9 | 0 | 17.8 | 175120 |
| Salmon, matang | Salmon, farmed, cooked | 100 g | 206 | 22.1 | 0 | 12.4 | 175168 |
| Ikan cakalang, mentah | Skipjack tuna, raw | 100 g | 103 | 22 | 0 | 1 | 175156 |
| Tuna kaleng dalam air, tiris | Tuna, canned in water, drained | 100 g | 116 | 25.5 | 0 | 0.8 | 171986 |
| Sarden kaleng dalam minyak, tiris | Sardines, canned in oil, drained | 100 g | 208 | 24.6 | 0 | 11.5 | 175139 |
| Ikan teri segar, mentah | Anchovy, raw | 100 g | 131 | 20.4 | 0 | 4.8 | 174182 |
| Udang, matang | Shrimp, cooked | 100 g | 99 | 24 | 0.2 | 0.3 | 175180 |
| Cumi-cumi, mentah | Squid, raw | 100 g | 92 | 15.6 | 3.1 | 1.4 | 174223 |
| Kepiting, matang | Crab, cooked | 100 g | 83 | 17.9 | 0 | 0.7 | 174205 |

## Kedelai, kacang, biji (13)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Tempe, mentah | Tempeh, uncooked | 100 g | 192 | 20.3 | 7.6 | 10.8 | 174272 |
| Tempe, matang (tanpa minyak) | Tempeh, cooked | 100 g | 195 | 19.9 | 7.6 | 11.4 | 172467 |
| Tahu putih | Tofu, regular | 100 g | 76 | 8.1 | 1.9 | 4.8 | 172476 |
| Tahu goreng | Tofu, fried | 100 g | 270 | 18.8 | 8.9 | 20.2 | 172451 |
| Susu kedelai | Soy milk, unfortified | 100 g | 54 | 3.3 | 6.3 | 1.8 | 172446 |
| Edamame, matang | Edamame, prepared | 100 g | 121 | 11.9 | 8.9 | 5.2 | 168411 |
| Kacang tanah sangrai | Peanuts, dry-roasted | 100 g | 587 | 24.4 | 21.3 | 49.7 | 173806 |
| Selai kacang | Peanut butter, smooth | 100 g | 598 | 22.2 | 22.3 | 51.4 | 172470 |
| Kacang hijau rebus | Mung beans, cooked | 100 g | 105 | 7 | 19.2 | 0.4 | 174257 |
| Kacang merah rebus | Kidney beans, cooked | 100 g | 127 | 8.7 | 22.8 | 0.5 | 173740 |
| Almond | Almonds | 100 g | 579 | 21.2 | 21.6 | 49.9 | 170567 |
| Kacang mete sangrai | Cashews, dry-roasted | 100 g | 574 | 15.3 | 32.7 | 46.4 | 170571 |
| Biji chia | Chia seeds | 100 g | 486 | 16.5 | 42.1 | 30.7 | 170554 |

## Sayur (22)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Bayam rebus | Spinach, boiled | 100 g | 23 | 3 | 3.8 | 0.3 | 168463 |
| Kangkung rebus | Water spinach, boiled | 100 g | 20 | 2.1 | 3.7 | 0.2 | 169302 |
| Pakcoy rebus | Bok choy, boiled | 100 g | 12 | 1.6 | 1.8 | 0.2 | 170391 |
| Kubis / kol, mentah | Cabbage, raw | 100 g | 25 | 1.3 | 5.8 | 0.1 | 169975 |
| Brokoli rebus | Broccoli, boiled | 100 g | 35 | 2.4 | 7.2 | 0.4 | 169967 |
| Kembang kol rebus | Cauliflower, boiled | 100 g | 23 | 1.8 | 4.1 | 0.5 | 170397 |
| Wortel, mentah | Carrot, raw | 100 g | 41 | 0.9 | 9.6 | 0.2 | 170393 |
| Buncis, mentah | Green beans, raw | 100 g | 31 | 1.8 | 7 | 0.2 | 169961 |
| Tauge, mentah | Mung bean sprouts, raw | 100 g | 30 | 3 | 5.9 | 0.2 | 169957 |
| Kacang polong rebus | Green peas, boiled | 100 g | 84 | 5.4 | 15.6 | 0.2 | 170420 |
| Terong rebus | Eggplant, boiled | 100 g | 35 | 0.8 | 8.7 | 0.2 | 169229 |
| Labu siam rebus | Chayote, boiled | 100 g | 24 | 0.6 | 5.1 | 0.5 | 170403 |
| Labu kuning rebus | Pumpkin, boiled | 100 g | 20 | 0.7 | 4.9 | 0.1 | 168449 |
| Tomat, mentah | Tomato, raw | 100 g | 18 | 0.9 | 3.9 | 0.2 | 170457 |
| Mentimun, mentah | Cucumber, raw | 100 g | 15 | 0.7 | 3.6 | 0.1 | 168409 |
| Selada, mentah | Lettuce, raw | 100 g | 15 | 1.4 | 2.9 | 0.2 | 169249 |
| Jamur kancing, mentah | White mushrooms, raw | 100 g | 22 | 3.1 | 3.3 | 0.3 | 169251 |
| Jamur tiram, mentah | Oyster mushrooms, raw | 100 g | 33 | 3.3 | 6.1 | 0.4 | 168580 |
| Bawang bombai, mentah | Onion, raw | 100 g | 40 | 1.1 | 9.3 | 0.1 | 170000 |
| Bawang putih, mentah | Garlic, raw | 100 g | 149 | 6.4 | 33.1 | 0.5 | 169230 |
| Daun bawang, mentah | Spring onion, raw | 100 g | 32 | 1.8 | 7.3 | 0.2 | 170005 |
| Cabai merah, mentah | Red chili, raw | 100 g | 40 | 1.9 | 8.8 | 0.4 | 170106 |

## Buah (17)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Pisang | Banana | 1 buah (118 g) | 105 | 1.3 | 27 | 0.4 | 173944 |
| Apel dengan kulit | Apple, with skin | 1 buah (182 g) | 95 | 0.5 | 25.1 | 0.3 | 171688 |
| Jeruk | Orange | 1 buah (131 g) | 62 | 1.2 | 15.4 | 0.2 | 169097 |
| Pepaya | Papaya | 100 g | 43 | 0.5 | 10.8 | 0.3 | 169926 |
| Mangga | Mango | 100 g | 60 | 0.8 | 15 | 0.4 | 169910 |
| Nanas | Pineapple | 100 g | 50 | 0.5 | 13.1 | 0.1 | 169124 |
| Semangka | Watermelon | 100 g | 30 | 0.6 | 7.6 | 0.2 | 167765 |
| Melon | Cantaloupe melon | 100 g | 34 | 0.8 | 8.2 | 0.2 | 169092 |
| Jambu biji | Guava | 100 g | 68 | 2.6 | 14.3 | 1 | 173044 |
| Alpukat | Avocado | 100 g | 160 | 2 | 8.5 | 14.7 | 171705 |
| Anggur | Grapes | 100 g | 69 | 0.7 | 18.1 | 0.2 | 174683 |
| Stroberi | Strawberries | 100 g | 32 | 0.7 | 7.7 | 0.3 | 167762 |
| Pir | Pear | 100 g | 57 | 0.4 | 15.2 | 0.1 | 169118 |
| Durian | Durian | 100 g | 147 | 1.5 | 27.1 | 5.3 | 168192 |
| Nangka matang | Jackfruit, ripe | 100 g | 95 | 1.7 | 23.3 | 0.6 | 174687 |
| Kurma (medjool) | Dates (medjool) | 1 butir (24 g) | 66 | 0.4 | 18 | 0 | 168191 |
| Daging kelapa, mentah | Coconut meat, raw | 100 g | 354 | 3.3 | 15.2 | 33.5 | 170169 |

## Susu dan olahannya (8)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Susu full cream | Milk, whole | 100 g | 61 | 3.2 | 4.8 | 3.3 | 171265 |
| Susu rendah lemak (1%) | Milk, low-fat (1%) | 100 g | 42 | 3.4 | 5 | 1 | 170872 |
| Susu skim | Milk, skim | 100 g | 34 | 3.4 | 5 | 0.1 | 171269 |
| Susu kental manis | Sweetened condensed milk | 100 g | 321 | 7.9 | 54.4 | 8.7 | 171275 |
| Yogurt plain | Yogurt, plain, whole milk | 100 g | 61 | 3.5 | 4.7 | 3.3 | 171284 |
| Greek yogurt plain tanpa lemak | Greek yogurt, plain, nonfat | 100 g | 59 | 10.2 | 3.6 | 0.4 | 170894 |
| Keju cheddar | Cheddar cheese | 100 g | 403 | 22.9 | 3.4 | 33.3 | 173414 |
| Keju mozzarella | Mozzarella cheese | 100 g | 299 | 22.2 | 2.4 | 22.1 | 170845 |

## Minyak, gula, bumbu (13)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Minyak sawit | Palm oil | 100 g | 884 | 0 | 0 | 100 | 171015 |
| Minyak kelapa | Coconut oil | 100 g | 892 | 0 | 0 | 99.1 | 171412 |
| Minyak zaitun | Olive oil | 100 g | 884 | 0 | 0 | 100 | 171413 |
| Mentega | Butter, salted | 100 g | 717 | 0.9 | 0.1 | 81.1 | 173410 |
| Margarin | Margarine | 100 g | 713 | 0.2 | 0.8 | 80.2 | 172347 |
| Santan | Coconut milk | 100 g | 230 | 2.3 | 5.5 | 23.8 | 170172 |
| Mayones | Mayonnaise | 100 g | 680 | 1 | 0.6 | 74.9 | 171009 |
| Gula pasir | Sugar, granulated | 100 g | 387 | 0 | 100 | 0 | 169655 |
| Gula cokelat (brown sugar) | Brown sugar | 100 g | 380 | 0.1 | 98.1 | 0 | 168833 |
| Madu | Honey | 100 g | 304 | 0.3 | 82.4 | 0 | 169640 |
| Kecap asin | Soy sauce | 100 g | 53 | 8.1 | 4.9 | 0.6 | 174277 |
| Saus tiram | Oyster sauce | 100 g | 51 | 1.4 | 10.9 | 0.3 | 174529 |
| Saus tomat | Ketchup | 100 g | 101 | 1 | 27.4 | 0.1 | 168556 |

## Minuman dan camilan (11)

| Nama (ID) | Nama (EN) | Takaran | kcal | P | K | L | USDA |
|---|---|---|---|---|---|---|---|
| Air kelapa | Coconut water | 100 g | 19 | 0.7 | 3.7 | 0.2 | 170174 |
| Kopi hitam tanpa gula | Coffee, black | 100 g | 1 | 0.1 | 0 | 0 | 171890 |
| Teh tawar | Tea, unsweetened | 100 g | 1 | 0 | 0.3 | 0 | 173227 |
| Minuman cola | Cola | 100 g | 42 | 0 | 10.4 | 0.3 | 174852 |
| Keripik kentang | Potato chips | 100 g | 532 | 6.4 | 53.8 | 34 | 169677 |
| Biskuit krekers asin | Saltine crackers | 100 g | 418 | 9.5 | 74.1 | 8.6 | 172746 |
| Biskuit cokelat isi krim | Chocolate sandwich cookies | 100 g | 464 | 5.2 | 71 | 19.1 | 172718 |
| Cokelat susu | Milk chocolate | 100 g | 535 | 7.7 | 59.4 | 29.7 | 167587 |
| Cokelat hitam 70-85% | Dark chocolate 70-85% | 100 g | 598 | 7.8 | 45.9 | 42.6 | 170273 |
| Es krim vanila | Vanilla ice cream | 100 g | 207 | 3.5 | 23.6 | 11 | 167575 |
| Granola | Granola | 100 g | 489 | 13.7 | 53.9 | 24.3 | 171646 |

Total: 124 makanan. P = protein, K = karbohidrat, L = lemak (gram).
