# Seed / dummy data

Realistic Tunisian demo data (Tunis, Ariana, La Marsa, Sfax…) for every backend database.
The same canonical ids are reused across services so filtering in the front-end lines up:

- Passagers: `...34c1` (Sara), `...34c2` (Omar) · Chauffeurs: `...34c3` (Karim), `...34c4` (Yassine), `...34c5` (Nour)
- Courses: `...34d1` … `...34d8`

## Run order

Start each service **once** first so Hibernate/Spring creates its schema
(`ddl-auto=update`), then load its seed, then just use the app (restart is optional).

| # | File | Database | Service | How to run |
|---|---|---|---|---|
| 1 | `01-demande-course.mongo.js` | MongoDB `demandeCourse` (`demandes_course`) | demandeCourse :8091 | `mongosh "mongodb://localhost:27017/demandeCourse" BackEnd/seed/01-demande-course.mongo.js` |
| 2 | `02-rating.mongo.js` | MongoDB `rating_db` (`evaluations`, `signalements`) | ratingService :8087 | `mongosh "mongodb://localhost:27017/rating_db" BackEnd/seed/02-rating.mongo.js` |
| 3 | `03-payment.postgres.sql` | PostgreSQL `payment_db` (`solde_chauffeur`, `"transaction"`) | payment-service :8085 | `psql -h localhost -U postgres -d payment_db -f BackEnd/seed/03-payment.postgres.sql` |
| 4 | `04-sos.postgres.sql` | PostgreSQL+PostGIS `rideshare_sos` (`mecanicien`, `demande_sos`, `intervention`, …) | sos-service :8090 | `psql -h localhost -U postgres -d rideshare_sos -f BackEnd/seed/04-sos.postgres.sql` |
| 5 | `05-offre-trajet.mysql.sql` | MySQL `offreTrajet` | offreTrajet :8089 | **No tables yet** — see the comments in the file (service has no entity/controller). |

All scripts are **idempotent** (fixed ids, demo rows deleted/`ON CONFLICT DO NOTHING`): safe to re-run.

## Notes

- **PostGIS (SOS):** the `rideshare_sos` database needs the extension (`CREATE EXTENSION IF NOT EXISTS postgis;`)
  before sos-service starts — Hibernate's `geometry(Point,4326)` columns require it.
- **Payment ↔ Keycloak:** driver `11111111-1111-4111-8111-111111111111` is the `sub` of the Keycloak demo user
  `chauffeur` (preset `id` in `FrontEnd/keycloak/realm-export.json`), so logging in as `chauffeur` and opening
  *Paiements & soldes* shows Karim's seeded balance (310 TND) pre-filled. If your realm was created earlier with
  random subs, copy your real `sub` (shown on the dashboard) and run the `UPDATE` given in the header of `03-payment.postgres.sql`
  — or recreate the realm (`docker compose -f FrontEnd/keycloak/docker-compose.yml down -v && up -d`).
- **Balances are consistent:** each solde = recharges − commissions in `03` (Karim 310, Yassine 263, Nour 92 TND).
- Mongo `mongosh` is part of the MongoDB shell tooling; alternatively paste a file's content into MongoDB Compass' mongosh.
