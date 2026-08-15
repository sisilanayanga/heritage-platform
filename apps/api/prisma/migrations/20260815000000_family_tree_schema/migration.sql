-- Add indexes to Person table
CREATE INDEX "Person_tenantId_idx" ON "Person"("tenantId");

-- Modify Relationship table to add family tree relationships
ALTER TABLE "Relationship" ADD COLUMN "fromPersonId" TEXT;
ALTER TABLE "Relationship" ADD COLUMN "toPersonId" TEXT;

-- Create foreign key constraints
ALTER TABLE "Relationship" ADD CONSTRAINT "Relationship_fromPersonId_fkey" FOREIGN KEY ("fromPersonId") REFERENCES "Person"("id") ON DELETE CASCADE;
ALTER TABLE "Relationship" ADD CONSTRAINT "Relationship_toPersonId_fkey" FOREIGN KEY ("toPersonId") REFERENCES "Person"("id") ON DELETE CASCADE;

-- Create indexes for efficient querying
CREATE INDEX "Relationship_tenantId_fromPersonId_idx" ON "Relationship"("tenantId", "fromPersonId");
CREATE INDEX "Relationship_tenantId_toPersonId_idx" ON "Relationship"("tenantId", "toPersonId");
