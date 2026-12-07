-- Qaryati database search optimization

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS village_name_en_trgm_idx
ON "Village"
USING GIN ("nameEn" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS village_name_ar_trgm_idx
ON "Village"
USING GIN ("nameAr" gin_trgm_ops);

ANALYZE "Village";
