# Architecture decision records
## ADR-001 Modular monolith
Accepted: single deployment with separated HTTP, validation, service and infrastructure. Compared with microservices, fewer network failure modes and easier transactions. Trade-off: shared deployment and database; extract modules if independent scaling is needed.
## ADR-002 PostgreSQL and Prisma
Accepted: relational integrity, unique constraints, ORM type/model consistency and parameterized raw SQL. Compared with document storage, population provenance and relationships fit relational constraints. Trade-off: migrations and query tuning require care.
## ADR-003 JWT and role authorization
Accepted: short-lived signed tokens and current role lookup per request. Compared with server sessions, no session store; role changes take effect immediately. Trade-off: stolen tokens remain usable until expiry unless account is disabled; future revocation strategy needed.
## ADR-004 Typed knowledge entries
Accepted: shared Entry table with kind discriminator for supporting village facts. Reduces repeated CRUD; compared with dedicated tables, weaker type-specific constraints. Add kind-specific validation as domain grows.
