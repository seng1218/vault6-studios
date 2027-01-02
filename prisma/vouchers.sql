-- Adds the list of vouchers. It changes nothing that is already there.
-- CreateTable
CREATE TABLE "Voucher" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "amount" REAL,
    "minimum" REAL NOT NULL DEFAULT 0,
    "until" TEXT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "onSpecial" BOOLEAN NOT NULL DEFAULT false,
    "grant" TEXT,
    "orderNumber" TEXT,
    "linkId" TEXT,
    "phone" TEXT NOT NULL DEFAULT '',
    "usedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Voucher_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Voucher_grant_key" ON "Voucher"("grant");

-- CreateIndex
CREATE INDEX "Voucher_userId_idx" ON "Voucher"("userId");

