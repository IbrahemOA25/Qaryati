BEGIN;

LOCK TABLE "Village" IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE benchmark_targets AS
SELECT id
FROM "Village"
WHERE status = 'DRAFT'
AND (
    id LIKE 'benchmark-%'
    OR (
        "nameAr" ~ '^Test [1-3]-[0-9]+$'
        AND "nameEn" IS NULL
    )
    OR id = '21d10ec4-281d-45f8-b2ae-37a1581c321e'
);

DO $$
BEGIN
    IF (SELECT COUNT(*) FROM benchmark_targets) <> 10091 THEN
        RAISE EXCEPTION 'Unexpected benchmark count. Cleanup cancelled.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM "Population"
        WHERE "villageId" IN (SELECT id FROM benchmark_targets)
    ) OR EXISTS (
        SELECT 1 FROM "Entry"
        WHERE "villageId" IN (SELECT id FROM benchmark_targets)
    ) OR EXISTS (
        SELECT 1 FROM "Neighbor"
        WHERE "fromId" IN (SELECT id FROM benchmark_targets)
           OR "toId" IN (SELECT id FROM benchmark_targets)
    ) THEN
        RAISE EXCEPTION 'Related records detected. Cleanup cancelled.';
    END IF;
END $$;

DELETE FROM "Village"
WHERE id IN (SELECT id FROM benchmark_targets);

DO $$
BEGIN
    IF (SELECT COUNT(*) FROM "Village") <> 4 THEN
        RAISE EXCEPTION 'Unexpected remaining village count.';
    END IF;

    IF (SELECT COUNT(*) FROM "Village"
        WHERE id LIKE 'pcbs-%') <> 4 THEN
        RAISE EXCEPTION 'Real village verification failed.';
    END IF;

    IF (SELECT COUNT(*) FROM "Population") <> 4 THEN
        RAISE EXCEPTION 'Population verification failed.';
    END IF;

    IF (SELECT COUNT(*) FROM "AuditLog") <> 91 THEN
        RAISE EXCEPTION 'Audit verification failed.';
    END IF;
END $$;

COMMIT;

ANALYZE "Village";

SELECT COUNT(*) AS remaining_villages FROM "Village";
SELECT COUNT(*) AS population_records FROM "Population";
SELECT COUNT(*) AS audit_records FROM "AuditLog";