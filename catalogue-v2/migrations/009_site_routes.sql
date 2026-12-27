SET search_path TO catalogue_v2, public;
CREATE TABLE site_redirect (
 source_path text PRIMARY KEY CHECK(source_path ~ '^/(works|characters|places|adaptations)/[a-z0-9-]+$'),
 destination text NOT NULL CHECK(destination LIKE '/%'),
 match_basis text NOT NULL
);
