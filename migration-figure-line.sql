-- Adds the figure line used by the collection filter and admin form.
-- The live database already returns this column: check before running it there.
--   PRAGMA table_info("Artifact");
ALTER TABLE "Artifact" ADD COLUMN "figureLine" TEXT NOT NULL DEFAULT '';
