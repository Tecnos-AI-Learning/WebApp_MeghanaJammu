-- Tokyo Travel Guide: photos for neighborhoods and spots
-- Run after seed.sql: mysql -u root -p -e "source server/db/images.sql"
--
-- Only sets image_url, so it is safe to run again and keeps users and saved spots.
-- The files are in client/public/images. Authors and licenses: client/src/photoCredits.js.
-- No suitable photo yet, so image_url stays NULL: Isetan Shinjuku, Hoppy Street, Gonpachi Nishi-Azabu.

SET NAMES utf8mb4;
USE tokyo_guide;

-- Neighborhoods
UPDATE neighborhoods SET image_url = '/images/ginza.jpg' WHERE slug = 'ginza';
UPDATE neighborhoods SET image_url = '/images/shibuya.jpg' WHERE slug = 'shibuya';
UPDATE neighborhoods SET image_url = '/images/shinjuku.jpg' WHERE slug = 'shinjuku';
UPDATE neighborhoods SET image_url = '/images/harajuku.jpg' WHERE slug = 'harajuku';
UPDATE neighborhoods SET image_url = '/images/akihabara.jpg' WHERE slug = 'akihabara';
UPDATE neighborhoods SET image_url = '/images/asakusa.jpg' WHERE slug = 'asakusa';
UPDATE neighborhoods SET image_url = '/images/ueno.jpg' WHERE slug = 'ueno';
UPDATE neighborhoods SET image_url = '/images/roppongi.jpg' WHERE slug = 'roppongi';

-- Spots: Ginza
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/ginza-six.jpg' WHERE n.slug = 'ginza' AND s.name = 'GINZA SIX';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/ginza-itoya.jpg' WHERE n.slug = 'ginza' AND s.name = 'Ginza Itoya';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/kabuki-za.jpg' WHERE n.slug = 'ginza' AND s.name = 'Kabuki-za Theatre';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/hama-rikyu.jpg' WHERE n.slug = 'ginza' AND s.name = 'Hama-rikyu Gardens';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/tsukiji-outer-market.jpg' WHERE n.slug = 'ginza' AND s.name = 'Tsukiji Outer Market';

-- Spots: Shibuya
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/nintendo-tokyo.jpg' WHERE n.slug = 'shibuya' AND s.name = 'Nintendo TOKYO';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/shibuya109.jpg' WHERE n.slug = 'shibuya' AND s.name = 'SHIBUYA109';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/nonbei-yokocho.jpg' WHERE n.slug = 'shibuya' AND s.name = 'Nonbei Yokocho';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/konno-hachimangu.jpg' WHERE n.slug = 'shibuya' AND s.name = 'Konno Hachimangu Shrine';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/miyashita-park.jpg' WHERE n.slug = 'shibuya' AND s.name = 'MIYASHITA PARK';

-- Spots: Shinjuku
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/shinjuku-gyoen.jpg' WHERE n.slug = 'shinjuku' AND s.name = 'Shinjuku Gyoen National Garden';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/omoide-yokocho.jpg' WHERE n.slug = 'shinjuku' AND s.name = 'Omoide Yokocho';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/golden-gai.jpg' WHERE n.slug = 'shinjuku' AND s.name = 'Shinjuku Golden Gai';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/hanazono-shrine.jpg' WHERE n.slug = 'shinjuku' AND s.name = 'Hanazono Shrine';

-- Spots: Harajuku
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/meiji-jingu.jpg' WHERE n.slug = 'harajuku' AND s.name = 'Meiji Jingu';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/yoyogi-park.jpg' WHERE n.slug = 'harajuku' AND s.name = 'Yoyogi Park';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/takeshita-street.jpg' WHERE n.slug = 'harajuku' AND s.name = 'Takeshita Street';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/omotesando-hills.jpg' WHERE n.slug = 'harajuku' AND s.name = 'Omotesando Hills';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/kiddy-land.jpg' WHERE n.slug = 'harajuku' AND s.name = 'Kiddy Land Harajuku';

-- Spots: Akihabara
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/radio-kaikan.jpg' WHERE n.slug = 'akihabara' AND s.name = 'Akihabara Radio Kaikan';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/super-potato.jpg' WHERE n.slug = 'akihabara' AND s.name = 'Super Potato';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/yodobashi-akiba.jpg' WHERE n.slug = 'akihabara' AND s.name = 'Yodobashi Akiba';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/kanda-myojin.jpg' WHERE n.slug = 'akihabara' AND s.name = 'Kanda Myojin';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/home-cafe.jpg' WHERE n.slug = 'akihabara' AND s.name = '@home cafe';

-- Spots: Asakusa
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/senso-ji.jpg' WHERE n.slug = 'asakusa' AND s.name = 'Senso-ji';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/nakamise-dori.jpg' WHERE n.slug = 'asakusa' AND s.name = 'Nakamise-dori';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/kappabashi.jpg' WHERE n.slug = 'asakusa' AND s.name = 'Kappabashi Dougu Street';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/sumida-park.jpg' WHERE n.slug = 'asakusa' AND s.name = 'Sumida Park';

-- Spots: Ueno
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/ueno-park.jpg' WHERE n.slug = 'ueno' AND s.name = 'Ueno Park';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/ueno-zoo.jpg' WHERE n.slug = 'ueno' AND s.name = 'Ueno Zoo';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/tokyo-national-museum.jpg' WHERE n.slug = 'ueno' AND s.name = 'Tokyo National Museum';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/ueno-toshogu.jpg' WHERE n.slug = 'ueno' AND s.name = 'Ueno Toshogu Shrine';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/ameyoko.jpg' WHERE n.slug = 'ueno' AND s.name = 'Ameyoko';

-- Spots: Roppongi
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/roppongi-hills.jpg' WHERE n.slug = 'roppongi' AND s.name = 'Roppongi Hills';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/tokyo-midtown.jpg' WHERE n.slug = 'roppongi' AND s.name = 'Tokyo Midtown';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/suntory-museum.jpg' WHERE n.slug = 'roppongi' AND s.name = 'Suntory Museum of Art';
UPDATE spots s JOIN neighborhoods n ON n.id = s.neighborhood_id
  SET s.image_url = '/images/hinokicho-park.jpg' WHERE n.slug = 'roppongi' AND s.name = 'Hinokicho Park';

-- Check: should show 8 neighborhoods and 37 spots
SELECT
  (SELECT COUNT(*) FROM neighborhoods WHERE image_url IS NOT NULL) AS neighborhoods_with_photo,
  (SELECT COUNT(*) FROM spots WHERE image_url IS NOT NULL) AS spots_with_photo;
