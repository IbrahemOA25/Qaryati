BEGIN;

LOCK TABLE "Village", "Source", "Population",
"Entry", "Neighbor", "AuditLog"
IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE village_id_map (
    old_id TEXT PRIMARY KEY,
    new_id TEXT UNIQUE NOT NULL
);

INSERT INTO village_id_map VALUES
('pcbs-10005', 'a1000000-0000-4000-8000-000000010005'),
('pcbs-10010', 'a1000000-0000-4000-8000-000000010010'),
('pcbs-10015', 'a1000000-0000-4000-8000-000000010015'),
('pcbs-10020', 'a1000000-0000-4000-8000-000000010020');

DO $$
BEGIN
    IF (
        SELECT COUNT(*)
        FROM "Village"
        WHERE id IN (SELECT old_id FROM village_id_map)
    ) <> 4 THEN
        RAISE EXCEPTION 'Unexpected village identifiers';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM "Source"
        WHERE id = 'pcbs-census-2017'
    ) THEN
        RAISE EXCEPTION 'Expected source not found';
    END IF;

    IF EXISTS (
        SELECT 1 FROM "AuditLog"
        WHERE "entityId" IN (
            SELECT old_id FROM village_id_map
            UNION ALL SELECT 'pcbs-census-2017'
        )
    ) THEN
        RAISE EXCEPTION 'Existing audit references require migration';
    END IF;
END $$;

UPDATE "Village" AS v
SET id = m.new_id
FROM village_id_map AS m
WHERE v.id = m.old_id;

UPDATE "Source"
SET id = 'b1000000-0000-4000-8000-000000002017'
WHERE id = 'pcbs-census-2017';

DO $$
BEGIN
    IF (SELECT COUNT(*) FROM "Village") <> 4 THEN
        RAISE EXCEPTION 'Village count changed';
    END IF;

    IF (SELECT COUNT(*) FROM "Population") <> 4 THEN
        RAISE EXCEPTION 'Population count changed';
    END IF;

    IF (SELECT COUNT(*) FROM "Source") <> 1 THEN
        RAISE EXCEPTION 'Source count changed';
    END IF;

    IF (SELECT COUNT(*) FROM "AuditLog") <> 91 THEN
        RAISE EXCEPTION 'Audit count changed';
    END IF;

    IF (
        SELECT COUNT(*)
        FROM "Population" p
        JOIN "Village" v ON v.id = p."villageId"
        JOIN "Source" s ON s.id = p."sourceId"
        WHERE v.id IN (
            SELECT new_id FROM village_id_map
        )
        AND s.id = 'b1000000-0000-4000-8000-000000002017'
    ) <> 4 THEN
        RAISE EXCEPTION 'Relationship verification failed';
    END IF;
END $$;

COMMIT;

SELECT id, "nameAr", "nameEn" FROM "Village";

SELECT "villageId", year, value, "sourceId"
FROM "Population";

SELECT id, title FROM "Source";
