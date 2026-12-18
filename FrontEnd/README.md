# RideShare — Frontend Angular (microservices)

Angular 21 + Angular Material, Keycloak (Authorization Code + PKCE) via `keycloak-js`,
talking to the Spring Cloud ApiGateway. One feature folder per backend service:

| Page (route) | Backend service | Gateway prefix | Port |
|---|---|---|---|
| `/courses` | demandeCourse (`/api/ride-requests`) | `/api/ride-requests` (lb Eureka) | 8091* |
| `/trajets` | offreTrajet — **placeholder, no controllers yet** | `/api/trajet` | 8089 |
| `/sos/demandes`, `/sos/mecaniciens`, `/sos/interventions` | sos-service (`/api/demandes-sos`, `/api/mecaniciens`, `/api/interventions`, `/api/ml`, `/api/anomalies`) | `/api/sos` → rewrite `/api` | 8090 |
| `/payment` | payment-service (`/api/payments`) | `/api/payment` → rewrite `/api/payments` | 8085 |
| `/rating/evaluations`, `/rating/signalements` | ratingService (`/api/evaluations`, `/api/signalements`) | `/api/rating` → rewrite `/api` | 8087 |
| _(dashboard)_ | — | — | — |

\* demandeCourse was moved from 8090 → **8091** (sos-service already used 8090).
The ApiGateway routes now use `RewritePath` so the prefixes above match each
service's internal paths (legacy `/SOS`, `/rating`, `/payment`, `/trajet` prefixes still work).

## Run everything

Backends must be up first (each needs its DB): Eureka `8761`, payment `8085` (PostgreSQL),
rating `8087` (MongoDB), offreTrajet `8089` (MySQL), sos `8090` (PostgreSQL),
demandeCourse `8091` (MongoDB), ApiGateway `8086`. In dev, `proxy.conf.json` forwards `/api` → `http://localhost:8086`.

### 1. Keycloak

```bash
docker compose -f keycloak/docker-compose.yml up -d
```

Imports realm `rideshare`, public client `rideshare-frontend`
(redirect `http://localhost:4200/*`), realm roles `ADMIN`, `CHAUFFEUR`, `PASSAGER`, `MECANICIEN`,
and dev users (password = username): `admin`, `chauffeur`, `passager`, `mecanicien`.
Admin console: http://localhost:8180 (admin/admin).

The frontend config lives in `src/environments/environment.ts`
(`keycloak.url/realm/clientId`, `apiUrl`, and `wsUrl`). All frontend services use
this file for their API base URLs. payment-service validates JWTs against
`http://localhost:8180/realms/rideshare` by default — run it **without** the `dev` profile
to enforce auth, or with `--spring.profiles.active=dev` for no-JWT local testing.

The Angular development server and production build both use `environment.ts`.
For local UI testing without login, set `keycloak.enabled` to `false` there.
To call payment endpoints without a JWT, run payment-service with its `dev`
Spring profile as well.

> **Dev fallback:** if Keycloak is unreachable at startup, the app shows a
> “Mode dev” chip, guards pass, and no token is sent — handy to test the
> non-secured services. Use the backend `dev` profile for payment in that case.

### 2. Frontend

```powershell
npm.cmd install
npm.cmd start        # ng serve --proxy-config proxy.conf.json  -> http://localhost:4200
```

On PowerShell, `npm` may be blocked by the execution policy — use `npm.cmd`.

### Build / test

```bash
npm.cmd run build
npm.cmd test
```

## Auth model

- `AuthService` (`src/app/core/auth/auth.service.ts`) wraps keycloak-js: `check-sso` init (silent-check file in `public/silent-check-sso.html`), signals for `authenticated/userId/username/roles`, login/register/logout.
- `authInterceptor` refreshes the token if expiring and sends `Authorization: Bearer …` on `/api` calls; a 401 redirects to login.
- `authGuard` / `roleGuard([...])` protect routes; the sidenav shows only the entries the current realm roles may open (ADMIN sees everything).
- **Loading screens:** a static splash in `index.html` (`#boot-splash` — translucent blurred backdrop + spinning circle, inline CSS since no bundle is loaded yet) covers the bootstrap/Keycloak init and fades out via `LoadingService.finishBoot()`. Afterwards, `<app-loading-overlay>` shows for slow route changes (lazy chunks) and `/api` calls taking >350 ms (`core/loading/`, flicker-free).

## Known backend mismatches (frontend works around, documented in the forms)

- **IDs:** payment uses UUIDs (`driverId` = Keycloak `sub` — pre-filled in the payment page);
  rating/SOS/demandeCourse expect Mongo ObjectIds (24 hex) or ≤24-char strings. The forms validate these and say so.
- **Solde update:** `SoldeResponse` exposes no solde `id`, so the UI uses `driverId` as the `soldeId` path variable for PUT/DELETE — may need a backend fix if the entity id differs.
- **offreTrajet** has no REST endpoints yet: `/trajets` is a placeholder page (no HTTP calls) ready to wire under `/api/trajet/**`.
- Other services have no security configured yet; the token is sent anyway and will be enforced once they add the OAuth2 resource-server config (copy payment-service's `SecurityConfig`).

## Structure

Every component follows the same readable trio — no inline templates:

```
<name>.ts     logic, form, service calls, Material imports
<name>.html   templateUrl markup
<name>.css    styleUrl component styles
```

```
src/styles.css             global ride-hailing theme (Uber-style ink/green palette,
                           --mat-sys-* token overrides, page headers, tables, badges)
src/app/app.ts/.html/.css  dark sidebar shell + top toolbar
src/app/core/auth          Keycloak service, guard, HTTP interceptor, ROLES
src/app/core/loading       LoadingService + HTTP loading interceptor
src/app/core/models        Spring Page<T>
src/app/core/utils         apiErrorMessage (ProblemDetail / validation errors)
src/app/shared             ConfirmDialog + LoadingOverlay (.ts/.html/.css each)
src/app/features/
  dashboard/  trajet/       pages (dashboard hero, trajet placeholder)
  rides/                    demandeCourse: models/, services/, pages/
  rating/                   models/, services/, pages/, dialogs/ (one dialog per file)
  payment/                  models/, services/, pages/, dialogs/ (solde/recharge/commission)
  sos/                      models/, services/, pages/, dialogs/ (demande/mécanicien/
                            intervention/detail + sos-form-utils.ts shared helpers)
```

## Seed data

Dummy/demo data for every database lives in `../BackEnd/seed/` (Mongo + PostgreSQL scripts,
idempotent, shared demo ids across services) — see `BackEnd/seed/README.md` for run order.
