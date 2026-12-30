CREATE TABLE "FinanceCase" (
 id TEXT PRIMARY KEY, "merchantId" TEXT NOT NULL REFERENCES "Merchant"(id) ON UPDATE CASCADE, target TEXT NOT NULL,
 title TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL, reason TEXT NOT NULL, evidence TEXT NOT NULL DEFAULT '',
 reply TEXT NOT NULL DEFAULT '', "amountCents" INTEGER NOT NULL DEFAULT 0, "usedAt" TIMESTAMP(3),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "FinanceCase_merchantId_target_idx" ON "FinanceCase"("merchantId",target);
CREATE TABLE "MerchantStatement" (
 id TEXT PRIMARY KEY, "merchantId" TEXT NOT NULL REFERENCES "Merchant"(id) ON UPDATE CASCADE,
 period TEXT NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'OPEN', "paidAt" TIMESTAMP(3),
 proof TEXT NOT NULL DEFAULT '', feedback TEXT NOT NULL DEFAULT '', response TEXT NOT NULL DEFAULT '');
CREATE UNIQUE INDEX "MerchantStatement_merchantId_period_currency_key" ON "MerchantStatement"("merchantId",period,currency);
CREATE TABLE "StatementLine" (id TEXT PRIMARY KEY, "statementId" TEXT NOT NULL REFERENCES "MerchantStatement"(id) ON UPDATE CASCADE,
 source TEXT NOT NULL, channel TEXT NOT NULL CHECK(channel IN ('ONLINE','OFFLINE')), goods INTEGER NOT NULL, delivery INTEGER NOT NULL,
 commission INTEGER NOT NULL, refund INTEGER NOT NULL, adjustment INTEGER NOT NULL);
CREATE INDEX "StatementLine_statementId_idx" ON "StatementLine"("statementId");
