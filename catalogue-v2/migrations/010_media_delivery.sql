SET search_path TO catalogue_v2, public;
CREATE TABLE media_file (
 asset_id text PRIMARY KEY REFERENCES media_asset(id),
 public_path text NOT NULL UNIQUE CHECK(public_path ~ '^/art/catalogue-v2/[a-f0-9]+\.(jpg|png|webp)$'),
 sha256 text NOT NULL CHECK(sha256 ~ '^[a-f0-9]{64}$'),
 byte_size integer NOT NULL CHECK(byte_size>100),
 content_type text NOT NULL CHECK(content_type IN ('image/jpeg','image/png','image/webp')),
 fetched_on date NOT NULL
);
