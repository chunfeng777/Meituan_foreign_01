ALTER TABLE "Merchant" ADD COLUMN "publicId" SERIAL NOT NULL;
ALTER TABLE "MerchantProduct" ADD COLUMN "publicId" SERIAL NOT NULL;
CREATE UNIQUE INDEX "Merchant_publicId_key" ON "Merchant"("publicId");
CREATE UNIQUE INDEX "MerchantProduct_publicId_key" ON "MerchantProduct"("publicId");
CREATE TABLE "HomeTile" (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, icon TEXT NOT NULL, color TEXT NOT NULL,
  action TEXT NOT NULL, "categoryId" INTEGER, position INTEGER NOT NULL,
  page INTEGER NOT NULL CHECK (page BETWEEN 0 AND 2), section TEXT, enabled BOOLEAN NOT NULL DEFAULT true
);
INSERT INTO "HomeTile" (id,name,icon,color,action,"categoryId",position,page,section) VALUES
(9, '美食团购', '/static/icons/sym-coupon.svg', '#FF5458', 'deals', NULL, 0, 1, '美食与购物'),
(10, '外卖到家', '/static/icons/sym-meal.svg', '#FF861F', 'food', NULL, 1, 1, '美食与购物'),
(11, '超市便利', '/static/icons/sym-mart.svg', '#20B57D', 'market', NULL, 2, 1, '美食与购物'),
(15, '药房配送', '/static/icons/sym-pharmacy.svg', '#FB697E', 'pharmacy', NULL, 3, 1, '美食与购物'),
(3, '华人租房', '/static/icons/sym-house.svg', '#23B491', 'local', 3, 4, 1, '同城信息'),
(0, '二手车买卖', '/static/icons/sym-car.svg', '#448DFA', 'local', 0, 5, 1, '同城信息'),
(1, '二手易货', '/static/icons/sym-swap.svg', '#FF9646', 'local', 1, 6, 1, '同城信息'),
(2, '招工找工', '/static/icons/sym-job.svg', '#865AF1', 'local', 2, 7, 1, '同城信息'),
(4, '酒店预订', '/static/icons/sym-hotel.svg', '#EF6399', 'local', 4, 8, 1, '出行与生活'),
(8, '全部服务', '/static/icons/sym-all.svg', '#6E69D9', 'all', NULL, 9, 1, NULL),
(5, '接送机', '/static/icons/sym-airport.svg', '#3EAFF1', 'local', 5, 10, 2, '出行与生活'),
(6, '翻译陪同', '/static/icons/sym-translate.svg', '#F5A616', 'local', 6, 11, 2, '出行与生活'),
(7, '装修对接', '/static/icons/sym-decor.svg', '#FB775A', 'local', 7, 12, 2, '出行与生活'),
(16, '我的订单', '/static/icons/sym-orders.svg', '#6083ED', 'orders', NULL, 13, 2, NULL),
(17, '团购券', '/static/icons/sym-coupon.svg', '#FF5458', 'coupons', NULL, 14, 2, NULL);
