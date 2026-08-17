-- Add Person name components for filtering and querying by given name and surname
ALTER TABLE "Person" ADD COLUMN "firstName" TEXT;
ALTER TABLE "Person" ADD COLUMN "surname" TEXT;

UPDATE "Person"
SET
  "firstName" = CASE
    WHEN position(' ' in "name") > 0 THEN trim(split_part("name", ' ', 1))
    ELSE trim("name")
  END,
  "surname" = CASE
    WHEN position(' ' in "name") > 0 THEN trim(substr("name", position(' ' in "name") + 1))
    ELSE ''
  END
WHERE "name" IS NOT NULL;

CREATE INDEX "Person_tenantId_firstName_idx"
ON "Person"("tenantId", "firstName");

CREATE INDEX "Person_tenantId_surname_idx"
ON "Person"("tenantId", "surname");
