# Smart Attendance System

A web-based attendance management prototype for institutions. Lecturers can mark attendance for enrolled courses; administrators manage users, students, courses, and enrollments. The current stack is React, PocketBase, and SQLite.

## What is included

- Role-aware sign-in for lecturers and administrators.
- Student and course records, course enrollments, attendance marking, reports, CSV import, and CSV export.
- A responsive React client and versioned PocketBase collection migrations.
- Docker-based deployment that can run on a local computer or a single cloud server with a persistent data volume.

## Run locally with Docker

Requirements: Docker Desktop (Windows/macOS) or Docker Engine with the Compose plugin (Linux).

1. Copy `.env.example` to `.env`. The defaults bind services to this computer only.
2. Start the system with `start-system.bat` on Windows or `./start-system.sh` on Linux/macOS. You can also run `docker compose up --build -d`.
3. Open [http://localhost:3000](http://localhost:3000). The PocketBase admin setup is at [http://localhost:8090/_/](http://localhost:8090/_/).
4. Create the first PocketBase superuser from the server container (use your own strong password):

   ```sh
   docker compose exec pocketbase /pb/pocketbase superuser create admin@your-school.edu 'use-a-long-unique-password'
   ```

5. In PocketBase, create an application user with the `admin` role. Then create lecturer accounts and set their `lecturer` role. Public user registration is disabled by migration.

Stop the services with `stop-system.bat`, `./stop-system.sh`, or `docker compose down`. This keeps the `attendance_data` volume. `docker compose down -v` permanently deletes the local database and uploaded data.

The optional development dataset is not created automatically. To seed it, set `PB_SUPERUSER_EMAIL`, `PB_SUPERUSER_PASSWORD`, `DEMO_ADMIN_PASSWORD`, and `DEMO_LECTURER_PASSWORD` to values you choose, then run `npm ci` and `npm run seed:demo` from `backend/`. The demo passwords must be at least 16 characters. Do not enable demo data for real school records.

## Deploy to a cloud host

This stack currently supports a **single PocketBase server with durable disk**, plus a separately served React frontend. For a small controlled rollout on a VM or container host:

1. Configure a persistent disk for the `attendance_data` volume and a tested off-server backup destination.
2. Set `PB_BIND_ADDRESS=0.0.0.0` and `WEB_BIND_ADDRESS=0.0.0.0` in the host environment. Use the platform's HTTPS reverse proxy or load balancer; do not expose plain HTTP to users.
3. Set `REACT_APP_PB_URL` to the public HTTPS PocketBase API origin and rebuild the web image. Add the frontend HTTPS origin to PocketBase's allowed CORS origins.
4. Keep the PocketBase admin dashboard behind an access restriction or private network where the host supports it. Enable multi-factor authentication for superusers and use unique administrator accounts.
5. Verify that backups restore successfully and that migrations are reviewed against a copy of production data before upgrading.

`PB_VERSION` is pinned in `.env.example`; review PocketBase release notes and run a staged data backup before changing it. The PocketBase executable is downloaded during the image build; the repository does not contain database data or a server binary.

## Important production boundary

This is an enterprise-oriented prototype, **not yet a mission-critical or multi-tenant attendance service**. PocketBase currently documents that it is pre-1.0 and not recommended for production-critical applications without accepting manual upgrade work. This setup runs one application server and does not provide high availability, horizontal scaling, a separate relational database cluster, school-level tenant isolation, or a validated disaster-recovery service. Before handling official attendance records, commission a security and privacy review, verify access rules for each role, test data restoration, and plan for a supported production database/operations model if availability or regulatory requirements demand it.

The bundled first-party migration locks down public account creation and enforces role-based record permissions. The PocketBase admin dashboard has superuser access; protect it as carefully as the database.

Older revisions of this repository included fixed sample account passwords. Those strings may remain visible in Git history; rotate any account that was ever created with an old sample password before using a deployment with real data.

## Development checks

```sh
cd frontend/attendance-app
npm ci
npm test -- --watchAll=false
npm run build
```

PocketBase migrations are in `backend/pb_migrations/` and apply when PocketBase starts. The frontend reads `REACT_APP_PB_URL` at build time and defaults to `http://127.0.0.1:8090` for local development.

## Project layout

- `frontend/attendance-app/` — React application, tests, and web container.
- `backend/pb_migrations/` — versioned collection schema and access rules.
- `backend/seed.js` — optional demo data seeder; requires explicit credentials and `--demo`.
- `docker-compose.yml` — local and single-host deployment.
- `portable/` — launcher wrappers for the Compose setup.
