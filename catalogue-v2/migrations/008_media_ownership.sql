SET search_path TO catalogue_v2, public;
ALTER TABLE media_asset ADD COLUMN entity_kind text;
UPDATE media_asset SET entity_kind=CASE WHEN asset_kind='cover' THEN 'work' ELSE 'production' END;
ALTER TABLE media_asset ALTER COLUMN entity_kind SET NOT NULL;
ALTER TABLE media_asset ADD CONSTRAINT media_asset_target_kind CHECK (
 (asset_kind='cover' AND entity_kind='work') OR
 (asset_kind IN ('poster','backdrop') AND entity_kind='production')
);
ALTER TABLE media_asset ADD CONSTRAINT media_asset_target_identity FOREIGN KEY(entity_id,entity_kind) REFERENCES entity(id,kind);
-- Populate the derived discriminator for repeatable imports without trusting JSON.
CREATE FUNCTION media_asset_kind() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 NEW.entity_kind := CASE WHEN NEW.asset_kind='cover' THEN 'work' ELSE 'production' END;
 RETURN NEW;
END;
$$;
CREATE TRIGGER media_asset_kind_before BEFORE INSERT OR UPDATE ON media_asset FOR EACH ROW EXECUTE FUNCTION media_asset_kind();
