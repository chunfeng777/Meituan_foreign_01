ALTER TABLE "MerchantProduct"
 ADD COLUMN "zoneId" INTEGER NOT NULL DEFAULT 0 CHECK ("zoneId" BETWEEN 0 AND 3),
 ADD COLUMN "contacts" JSONB NOT NULL DEFAULT '[]';
CREATE INDEX "MerchantProduct_visible_info" ON "MerchantProduct" ("category", "zoneId", "publicId") WHERE listed AND kind='INFO' AND review='APPROVED';
