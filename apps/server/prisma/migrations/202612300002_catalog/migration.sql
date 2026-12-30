-- AlterTable
ALTER TABLE "Merchant" ADD COLUMN     "catalogVersion" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "categories" JSONB NOT NULL DEFAULT '[]';

-- CreateTable
CREATE TABLE "MerchantProduct" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "original" INTEGER NOT NULL,
    "stock" INTEGER NOT NULL,
    "groups" JSONB NOT NULL,
    "listed" BOOLEAN NOT NULL,
    "review" TEXT NOT NULL DEFAULT 'NONE',
    "soldUntil" TIMESTAMP(3),
    "position" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MerchantProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MerchantProduct_merchantId_position_idx" ON "MerchantProduct"("merchantId", "position");

-- AddForeignKey
ALTER TABLE "MerchantProduct" ADD CONSTRAINT "MerchantProduct_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
