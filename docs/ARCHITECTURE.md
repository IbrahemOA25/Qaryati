# Architecture
```mermaid
flowchart TD
 Client --> Express
 Express --> Auth
 Express --> Validation
 Express --> Routes
 Routes --> Service
 Service --> Prisma
 Routes --> Prisma
 Prisma --> PostgreSQL
 Routes --> GeocodeAdapter
 GeocodeAdapter --> Nominatim
 GeocodeAdapter --> Cache
```
Modular layered monolith. HTTP parsing and authorization in middleware; validation in DTO schemas; mutation and audit transactions in service; Prisma handles persistence. Some simple read routes access ORM directly, a deliberate shortcut; repository interfaces could further isolate persistence.
```mermaid
erDiagram
 GOVERNORATE ||--o{ VILLAGE : contains
 VILLAGE ||--o{ ENTRY : describes
 VILLAGE ||--o{ POPULATION : records
 SOURCE ||--o{ POPULATION : supports
 SOURCE o|--o{ ENTRY : supports
 VILLAGE ||--o{ NEIGHBOR : from
 VILLAGE ||--o{ NEIGHBOR : to
 USER ||--o{ AUDIT_LOG : performs
```
Population records are unique per village/year/source. Conflicting sources remain separate; reviewers mark disputed records rather than overwrite them. Missing optional data is null. Public reads expose review status including drafts; consumers must distinguish verified data. Editor changes reset status. Admin deletes; reviewer verifies; reader reads. Audit is atomic with mutation. Village cascade deletion records parent snapshot only, not individual child snapshots; this is a limitation.
Indexes support governorate/name sorting and population history; substring search may need trigram indexes after measurement. No village caching because edits and verification need immediate visibility. Geocoder cache bounded to 500 entries, 24h TTL, single-process throttling, five-second timeout, no automatic retries to respect provider limits. For multiple replicas use distributed throttling/cache or a different provider. Logs contain request ID, method, status and duration, not tokens or body. JWT HS256 one-hour expiry, bcrypt cost 12, strict DTO validation, CORS deny by default, local-only Docker ports. Production requires TLS, managed secrets, DB credentials and migrations.
