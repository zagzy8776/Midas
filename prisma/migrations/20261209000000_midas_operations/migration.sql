-- MIDAS operations: suppliers, sourcing, bot events and supplier purchases.
-- Additive only; no existing rows or columns are changed.

CREATE TABLE IF NOT EXISTS "Supplier" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "host" TEXT,
  "country" TEXT,
  "currency" TEXT,
  "contactUrl" TEXT,
  "notes" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "reliability" INTEGER NOT NULL DEFAULT 50,
  "averageDays" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Supplier_name_key" ON "Supplier"("name");
CREATE INDEX IF NOT EXISTS "Supplier_isActive_idx" ON "Supplier"("isActive");

CREATE TABLE IF NOT EXISTS "ProductSource" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "supplierId" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "supplierSku" TEXT,
  "sourcePrice" DECIMAL(10,2),
  "shippingCost" DECIMAL(10,2),
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "available" BOOLEAN NOT NULL DEFAULT true,
  "priority" INTEGER NOT NULL DEFAULT 100,
  "stockConfidence" INTEGER NOT NULL DEFAULT 50,
  "lastCheckedAt" TIMESTAMP(3),
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductSource_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ProductSource_productId_supplierId_sourceUrl_key"
  ON "ProductSource"("productId", "supplierId", "sourceUrl");
CREATE INDEX IF NOT EXISTS "ProductSource_productId_available_priority_idx"
  ON "ProductSource"("productId", "available", "priority");
CREATE INDEX IF NOT EXISTS "ProductSource_supplierId_idx" ON "ProductSource"("supplierId");

CREATE TABLE IF NOT EXISTS "BotEvent" (
  "id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "fromBot" TEXT NOT NULL,
  "toBot" TEXT,
  "productId" TEXT,
  "orderId" TEXT,
  "payload" JSONB,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "error" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processedAt" TIMESTAMP(3),
  CONSTRAINT "BotEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "BotEvent_status_createdAt_idx" ON "BotEvent"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "BotEvent_toBot_status_idx" ON "BotEvent"("toBot", "status");
CREATE INDEX IF NOT EXISTS "BotEvent_productId_idx" ON "BotEvent"("productId");

CREATE TABLE IF NOT EXISTS "SupplierPurchase" (
  "id" TEXT NOT NULL,
  "productId" TEXT,
  "supplierId" TEXT NOT NULL,
  "sourceId" TEXT,
  "orderId" TEXT,
  "supplierRef" TEXT,
  "amount" DECIMAL(10,2),
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "trackingNumber" TEXT,
  "notes" TEXT,
  "purchasedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SupplierPurchase_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "SupplierPurchase_supplierId_status_idx"
  ON "SupplierPurchase"("supplierId", "status");
CREATE INDEX IF NOT EXISTS "SupplierPurchase_orderId_idx" ON "SupplierPurchase"("orderId");
CREATE INDEX IF NOT EXISTS "SupplierPurchase_productId_idx" ON "SupplierPurchase"("productId");

-- Foreign keys are added defensively because some databases were built by db push.
DO $$ BEGIN
  ALTER TABLE "ProductSource" ADD CONSTRAINT "ProductSource_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "ProductSource" ADD CONSTRAINT "ProductSource_supplierId_fkey"
    FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "SupplierPurchase" ADD CONSTRAINT "SupplierPurchase_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "SupplierPurchase" ADD CONSTRAINT "SupplierPurchase_supplierId_fkey"
    FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "SupplierPurchase" ADD CONSTRAINT "SupplierPurchase_sourceId_fkey"
    FOREIGN KEY ("sourceId") REFERENCES "ProductSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
