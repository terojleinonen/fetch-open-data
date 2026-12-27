SET search_path TO catalogue_v2, public;
-- Assets keep their own provenance; an inherited cover never verifies edition metadata.
CREATE TABLE media_asset (
 id text PRIMARY KEY,
 entity_id text NOT NULL REFERENCES entity(id),
 asset_kind text NOT NULL CHECK (asset_kind IN ('cover','poster','backdrop')),
 provider text NOT NULL,
 image_url text NOT NULL CHECK (image_url ~ '^https://'),
 record_url text NOT NULL CHECK (record_url ~ '^https://'),
 attribution text NOT NULL,
 isbn text,
 legacy_record_id text NOT NULL,
 match_basis text NOT NULL,
 imported_on date NOT NULL,
 source_retrieved_on date,
 UNIQUE(entity_id,asset_kind,image_url)
);
CREATE TABLE screen_metadata (
 production_id text PRIMARY KEY REFERENCES production(id),
 tmdb_id integer NOT NULL,
 media_type text NOT NULL CHECK(media_type IN ('movie','tv')),
 release_date date,
 payload jsonb NOT NULL,
 source_url text NOT NULL,
 source_retrieved_on date NOT NULL,
 UNIQUE(media_type,tmdb_id)
);
CREATE TABLE media_entity_mapping (
 legacy_kind text NOT NULL CHECK(legacy_kind IN ('work','production')),
 legacy_id text NOT NULL,
 entity_id text NOT NULL REFERENCES entity(id),
 match_basis text NOT NULL,
 source_url text NOT NULL,
 PRIMARY KEY(legacy_kind,legacy_id)
);
