-- A executer UNE SEULE FOIS dans pgAdmin, sur la base rideshare_sos (PostgreSQL 15),
-- AVANT de relancer sos-service. Ta base contient l'ancien schema (nom, telephone, id_compte en 24).
BEGIN;
UPDATE mecanicien SET id_compte = 'legacy-' || id WHERE id_compte IS NULL OR id_compte = '';
ALTER TABLE mecanicien ALTER COLUMN id_compte TYPE VARCHAR(36);
ALTER TABLE mecanicien ALTER COLUMN id_compte SET NOT NULL;
ALTER TABLE mecanicien ADD CONSTRAINT uk_mecanicien_id_compte UNIQUE (id_compte);
ALTER TABLE mecanicien DROP COLUMN nom;
ALTER TABLE mecanicien DROP COLUMN telephone;
ALTER TABLE demande_sos ALTER COLUMN id_chauffeur  TYPE VARCHAR(36);
ALTER TABLE demande_sos ALTER COLUMN id_course_ref TYPE VARCHAR(36);
COMMIT;
