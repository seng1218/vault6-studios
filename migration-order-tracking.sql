-- Adds the courier's tracking number to orders. Run it before deploying code that reads the column.
-- Check first: PRAGMA table_info("Order");
ALTER TABLE "Order" ADD COLUMN "trackingNumber" TEXT;
