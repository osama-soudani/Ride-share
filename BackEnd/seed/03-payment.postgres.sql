-- =====================================================================
-- Seed dummy data — payment-service (PostgreSQL, database "payment_db",
-- tables "solde_chauffeur" and "transaction").
-- Prerequisite: start payment-service once so Hibernate creates the schema
-- (spring.jpa.hibernate.ddl-auto=update), then run:
--   psql -h localhost -U postgres -d payment_db -f BackEnd/seed/03-payment.postgres.sql
-- Idempotent: fixed UUIDs + ON CONFLICT DO NOTHING.
--
-- DRIVER IDS: 11111111-... is the Keycloak "chauffeur" demo user's sub
-- (preset in FrontEnd/keycloak/realm-export.json) so the front-end payment
-- page (prefilled from the JWT sub) shows Karim's balance directly.
-- If your Keycloak realm was created before that preset, read your real sub
-- on the dashboard (or in the JWT) and run:
--   UPDATE solde_chauffeur SET id_chauffeur = '<your-sub-uuid>'
--   WHERE id_chauffeur = '11111111-1111-4111-8111-111111111111';
-- =====================================================================

BEGIN;

-- Karim Mansour (Keycloak demo user "chauffeur" / chauffeur)
INSERT INTO solde_chauffeur (id, id_chauffeur, montant, date_maj, version) VALUES
  ('b0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 310.00, '2025-12-08T10:30:00Z', 0),
-- Yassine Gharbi
  ('b0000000-0000-4000-8000-000000000002', '33333333-3333-4333-8333-333333333333', 263.00, '2025-12-08T11:00:00Z', 0),
-- Nour Haddad
  ('b0000000-0000-4000-8000-000000000003', '44444444-4444-4444-8444-444444444444',  92.00, '2025-12-09T09:15:00Z', 0)
ON CONFLICT DO NOTHING;

-- "transaction" is a reserved word in PostgreSQL: keep it quoted.
INSERT INTO "transaction" (id, id_solde, type, montant, id_course_ref, date_transaction) VALUES
  -- Karim: recharges 200 + 150, commissions 12.50 + 18.00 + 9.50  => solde 310.00
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'RECHARGE',   200.00, NULL,                                       '2025-12-01T08:00:00Z'),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'COMMISSION',  12.50, 'c1000000-0000-4000-8000-000000000001', '2025-12-01T09:05:00Z'),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001', 'RECHARGE',   150.00, NULL,                                       '2025-12-03T08:00:00Z'),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000001', 'COMMISSION',  18.00, 'c1000000-0000-4000-8000-000000000002', '2025-12-05T13:00:00Z'),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000001', 'COMMISSION',   9.50, 'c1000000-0000-4000-8000-000000000003', '2025-12-08T10:30:00Z'),
  -- Yassine: recharge 300, commissions 22.00 + 15.00 => solde 263.00
  ('c0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000002', 'RECHARGE',   300.00, NULL,                                       '2025-12-02T08:00:00Z'),
  ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000002', 'COMMISSION',  22.00, 'c1000000-0000-4000-8000-000000000004', '2025-12-08T10:25:00Z'),
  ('c0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000002', 'COMMISSION',  15.00, 'c1000000-0000-4000-8000-000000000005', '2025-12-08T11:00:00Z'),
  -- Nour: recharge 100, commission 8.00 => solde 92.00
  ('c0000000-0000-4000-8000-000000000009', 'b0000000-0000-4000-8000-000000000003', 'RECHARGE',   100.00, NULL,                                       '2025-12-07T08:00:00Z'),
  ('c0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000003', 'COMMISSION',   8.00, 'c1000000-0000-4000-8000-000000000006', '2025-12-09T09:15:00Z')
ON CONFLICT DO NOTHING;

COMMIT;

-- Quick check:
-- SELECT id_chauffeur, montant FROM solde_chauffeur ORDER BY montant DESC;
