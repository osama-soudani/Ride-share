-- =====================================================================
-- Seed dummy data — sos-service (PostgreSQL + PostGIS, database "rideshare_sos",
-- tables "mecanicien", "mecanicien_specialites", "demande_sos",
-- "intervention", "intervention_pieces").
-- Prerequisite: start sos-service once so Hibernate creates the schema,
-- then run:
--   psql -h localhost -U postgres -d rideshare_sos -f BackEnd/seed/04-sos.postgres.sql
-- Idempotent: fixed ids + ON CONFLICT DO NOTHING; child rows are cleaned
-- for the demo ids first. Positions are PostGIS Points (x=longitude, y=latitude).
-- =====================================================================

BEGIN;

-- ------------------------------------------------------------------
-- Mécaniciens (ids 1..5). id_compte reuses the canonical ObjectIds.
-- ------------------------------------------------------------------
INSERT INTO mecanicien (id, id_compte, nom, telephone, position, rayon_intervention_km, disponible, statut, note_moyenne, date_creation) VALUES
  (1, '665f1c2e8b3a4d0012ab34c6', 'Karim Mansour',   '+21620111222', ST_SetSRID(ST_MakePoint(10.1815, 36.8065), 4326), 25, true,  'ACTIF',    4.8, '2025-10-02T09:00:00Z'),
  (2, '665f1c2e8b3a4d0012ab34c7', 'Slim Ben Ammar',  '+21620333444', ST_SetSRID(ST_MakePoint(10.1956, 36.8625), 4326), 20, true,  'ACTIF',    4.5, '2025-10-15T09:00:00Z'),
  (3, NULL,                       'Mehdi Ayadi',     '+21620555666', ST_SetSRID(ST_MakePoint(10.2272, 36.7538), 4326), 30, true,  'ACTIF',    4.2, '2025-11-03T09:00:00Z'),
  (4, NULL,                       'Houssem Trabelsi','+21620777888', ST_SetSRID(ST_MakePoint(10.1650, 36.7970), 4326), 15, false, 'SUSPENDU', 3.9, '2025-09-20T09:00:00Z'),
  (5, NULL,                       'Wassim Jabeur',   '+21620999000', ST_SetSRID(ST_MakePoint(10.1900, 36.8200), 4326), 25, true,  'ACTIF',    4.9, '2025-11-20T09:00:00Z')
ON CONFLICT DO NOTHING;

DELETE FROM mecanicien_specialites WHERE mecanicien_id IN (1, 2, 3, 4, 5);
INSERT INTO mecanicien_specialites (mecanicien_id, specialite) VALUES
  (1, 'MOTEUR'), (1, 'ELECTRICITE'),
  (2, 'BATTERIE'), (2, 'PNEUS'),
  (3, 'GENERALISTE'), (3, 'MOTEUR'),
  (4, 'CARROSSERIE'), (4, 'PNEUS'),
  (5, 'ELECTRICITE'), (5, 'BATTERIE');

-- ------------------------------------------------------------------
-- Demandes SOS (ids 1..7). id_chauffeur / id_course_ref are the canonical
-- 24-char references also used by the Mongo seeds (max 24 chars enforced).
-- ------------------------------------------------------------------
INSERT INTO demande_sos (id, id_chauffeur, id_course_ref, type_panne, niveau_urgence, position, statut, id_mecanicien, cout_estime, duree_estimee_minutes, date_creation, date_assignation, date_cloture) VALUES
  (1, '665f1c2e8b3a4d0012ab34c3', '665f1c2e8b3a4d0012ab34d2', 'BATTERIE',    'ELEVE',    ST_SetSRID(ST_MakePoint(10.1956, 36.8625), 4326), 'EN_ATTENTE', NULL, NULL,   NULL, '2025-12-10T09:10:00Z', NULL, NULL),
  (2, '665f1c2e8b3a4d0012ab34c4', '665f1c2e8b3a4d0012ab34d4', 'MECANIQUE',   'MOYEN',    ST_SetSRID(ST_MakePoint(10.2272, 36.7538), 4326), 'ASSIGNEE',   1,    180.00, 60,   '2025-12-10T08:25:00Z', '2025-12-10T08:35:00Z', NULL),
  (3, '665f1c2e8b3a4d0012ab34c3', '665f1c2e8b3a4d0012ab34d1', 'CREVAISON',   'FAIBLE',   ST_SetSRID(ST_MakePoint(10.3000, 36.8600), 4326), 'TERMINEE',   2,    95.00,  35,   '2025-12-01T08:50:00Z', '2025-12-01T09:05:00Z', '2025-12-01T09:45:00Z'),
  (4, '665f1c2e8b3a4d0012ab34c5', '665f1c2e8b3a4d0012ab34d8', 'PANNE_SECHE', 'CRITIQUE', ST_SetSRID(ST_MakePoint(10.1815, 36.8000), 4326), 'EN_COURS',   5,    120.00, 45,   '2025-12-10T10:00:00Z', '2025-12-10T10:12:00Z', NULL),
  (5, '665f1c2e8b3a4d0012ab34c4', '665f1c2e8b3a4d0012ab34d6', 'ACCIDENT',    'ELEVE',    ST_SetSRID(ST_MakePoint(10.2272, 36.7538), 4326), 'ANNULEE',    NULL, NULL,   NULL, '2025-12-05T12:15:00Z', NULL, '2025-12-05T12:40:00Z'),
  (6, '665f1c2e8b3a4d0012ab34c3', '665f1c2e8b3a4d0012ab34d3', 'AUTRE',       'FAIBLE',   ST_SetSRID(ST_MakePoint(10.1920, 36.8390), 4326), 'EN_ATTENTE', NULL, NULL,   NULL, '2025-12-11T07:00:00Z', NULL, NULL),
  (7, '665f1c2e8b3a4d0012ab34c5', '665f1c2e8b3a4d0012ab34d8', 'MECANIQUE',   'MOYEN',    ST_SetSRID(ST_MakePoint(10.1900, 36.8200), 4326), 'TERMINEE',   1,    240.00, 90,   '2025-12-02T19:30:00Z', '2025-12-02T19:45:00Z', '2025-12-02T21:20:00Z')
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------------
-- Interventions (une par demande TERMINEE — contrainte unique id_demande)
-- ------------------------------------------------------------------
INSERT INTO intervention (id, id_demande, id_mecanicien, diagnostic, duree_minutes, cout_final, date_debut, date_fin) VALUES
  (1, 3, 2, 'Crevaison roue avant droite : remplacement de la chambre et équilibrage.', 35,  95.00,  '2025-12-01T09:10:00Z', '2025-12-01T09:45:00Z'),
  (2, 7, 1, 'Courroie de distribution usée : remplacement du kit complet et contrôle du moteur.', 90, 240.00, '2025-12-02T19:50:00Z', '2025-12-02T21:20:00Z')
ON CONFLICT DO NOTHING;

DELETE FROM intervention_pieces WHERE intervention_id IN (1, 2);
INSERT INTO intervention_pieces (intervention_id, piece) VALUES
  (1, 'Chambre à air 175/65 R14'),
  (1, 'Équilibrage de la roue'),
  (2, 'Kit de distribution'),
  (2, 'Pompe à eau');

-- Resync identity sequences after explicit id inserts
SELECT setval(pg_get_serial_sequence('mecanicien', 'id'), (SELECT MAX(id) FROM mecanicien));
SELECT setval(pg_get_serial_sequence('demande_sos', 'id'), (SELECT MAX(id) FROM demande_sos));
SELECT setval(pg_get_serial_sequence('intervention', 'id'), (SELECT MAX(id) FROM intervention));

COMMIT;

-- Quick checks:
-- SELECT id, nom, statut, disponible FROM mecanicien ORDER BY id;
-- SELECT id, type_panne, statut, id_mecanicien FROM demande_sos ORDER BY id;
