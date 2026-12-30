CREATE TABLE "MerchantVoucher" (
 "id" TEXT PRIMARY KEY, "merchantId" TEXT NOT NULL REFERENCES "Merchant"("id") ON UPDATE CASCADE,
 "codeHash" TEXT NOT NULL UNIQUE, "title" TEXT NOT NULL, "quantity" INTEGER NOT NULL CHECK ("quantity">0),
 "amountCents" INTEGER NOT NULL CHECK ("amountCents">=0), "terms" TEXT NOT NULL,
 "validFrom" TIMESTAMP(3) NOT NULL, "validUntil" TIMESTAMP(3) NOT NULL, "refund" TEXT NOT NULL DEFAULT 'NONE',
 "usedAt" TIMESTAMP(3), "operator" TEXT NOT NULL DEFAULT ''
);
CREATE INDEX "MerchantVoucher_merchantId_validUntil_idx" ON "MerchantVoucher"("merchantId","validUntil");
