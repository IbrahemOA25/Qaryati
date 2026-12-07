# Qaryati — Palestinian Villages Knowledge Platform

Advanced Software Engineering, Fall 2026. API-centric knowledge system.

## Run (Windows PowerShell)
```powershell
Copy-Item .env.example .env
# Edit .env: unique JWT secret, administrator password, real geocoder contact.
docker compose up --build -d
docker compose exec api npm run seed
Invoke-RestMethod http://localhost:3000/health
```
Swagger: http://localhost:3000/docs. API prefix: /api/v1.
Register/login with email and password. Send Authorization: Bearer TOKEN on writes.
GET /governorates to obtain IDs. POST /villages with nameAr and governorateId.
POST /sources with title and optional URL. POST /villages/{id}/populations with year, value, sourceId.
POST /villages/{id}/entries with kind, title and optional description, category, sourceId.
Use PATCH /villages/{id}/status with status VERIFIED as reviewer/admin.
No village facts are fabricated. Seed only creates four governorates and administrator.
Development database uses db push; production migration and backup strategy remain to be implemented.

## Testing
npm install; npx prisma generate; npm test.
See docs/PERFORMANCE.md for actual measurement instructions.
See docs/ARCHITECTURE.md and docs/ADRs.md for design reasoning.
This branch is a candidate implementation, not a certified submission. Database integration, full API schemas, provenance dataset and performance evidence must be verified.
