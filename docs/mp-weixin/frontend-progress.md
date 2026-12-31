# 微信小程序前端开发进度（V2.24 迁移）

> 唯一视觉与交互基准：`docs/mp-weixin/prototypes/手机交互原型-V2.24.html`
> 视觉体系：V2.24 柠檬黄市集（主色 `#FFDC27`、价格强调 `#F55321`、主文字 `#201E18`、页面背景 `#F7F7F4`）

## 阶段总览

| 阶段 | 内容 | 状态 |
| --- | --- | --- |
| 第一阶段 | 分析原型，整理页面清单、路由、组件及资源 | 已完成 |
| 第二阶段 | 公共组件、全局样式、导航、首页、全部服务 | 已完成 |
| 第三阶段 | 美食外卖完整业务流程 | 已完成 |
| 第四阶段 | 超市便利完整业务流程 | 已完成 |
| 第五阶段 | 团购及团购券 | 已完成 |
| 第六阶段 | 药房配送、本地服务 | 已完成 |
| 第七阶段 | 个人中心、订单及订单详情 | 已完成 |
| 第八阶段 | 整体联调、视觉还原、校验与包体积优化 | 已完成 |

## 1. 已完成页面（共 22 页：6 主包 + 16 分包）

### 主包（`apps/mp-weixin/src/pages/`）
- `pages/index/index` — 首页（定位、搜索、两行五列左右滑动分类、黄色短横条指示器、全部服务半屏弹窗、今日团购与外卖精选双卡轮播、本地服务推荐及筛选）
- `pages/deals/index` — 团购列表（店铺优先展示 + 店铺下团购套餐、搜索、分类筛选、综合/距离排序、我的团购券入口）
- `pages/food/index` — 外卖频道（顶部「美食外卖 / 超市便利」平滑下划线切换栏；美食外卖列表无购物车结算栏、点击商品进店定位高亮；超市便利默认进入独立超市首页，具备独立四底栏与分类全展开面板）
- `pages/local/index` — 本地服务（8 大分类宫格、搜索、推荐/最新上架/区域/价格类型筛选、展示型列表与联系商家弹窗）
- `pages/mine/index` — 个人中心（分类订单入口与数量角标、常用服务、最近三单、猜你喜欢）
- `pages/search/index` — 全站搜索结果页

### 分包 1：美食外卖（`apps/mp-weixin/src/subpackages/food/`）
- `subpackages/food/merchant/index` — 美食外卖店铺页（点餐/评价/商家、左右分类联动、配送/自取切换、领券、选规格弹窗、独立商家底部悬浮购物车栏、进店定位菜品高亮）
- `subpackages/food/dish/index` — 美食菜品详情页
- `subpackages/food/checkout/index` — 美食外卖确认订单页（配送/到店自取、时间/餐具/备注、微信支付/线下美元支付、模拟下单）

### 分包 2：超市便利（`apps/mp-weixin/src/subpackages/market/`）
- `subpackages/market/product/index` — 超市商品详情页（商品/详情/推荐锚点、大图预览、收藏、数量/地址选择、参数详情、关联推荐）
- `subpackages/market/checkout/index` — 超市确认订单页（送达时段、已选商品清单、配送费、支付方式、备注、提交后保留未勾选商品）

### 分包 3：团购与团购券（`apps/mp-weixin/src/subpackages/deals/`）
- `subpackages/deals/merchant/index` — 团购店铺页
- `subpackages/deals/detail/index` — 团购套餐详情页（团购/套餐/须知锚点、立省标签、套餐内容、购买须知、更多团购）
- `subpackages/deals/checkout/index` — 团购确认订单页（份数联动优惠与实付、模拟支付按份生成券）
- `subpackages/deals/coupons/index` — 我的团购券（待使用/已使用/已过期 Tab + 计数、带撕口虚线券卡、空状态）
- `subpackages/deals/ticket/index` — 团购券详情页（纯前端生成二维码、点击放大弹窗、模拟商家核销）

### 分包 4：药房配送与本地服务（`apps/mp-weixin/src/subpackages/service/`）
- `subpackages/service/detail/index` — 本地服务展示型商品详情页（仅展示详情与 5 渠道联系商家弹窗）
- `subpackages/service/pharmacy-list/index` — 药房配送列表（搜索、区域与距离优先筛选、3 家演示药房）
- `subpackages/service/pharmacy-detail/index` — 药房详情与商品列表（独立药房购物车与底部结算栏）
- `subpackages/service/pharmacy-checkout/index` — 药房配送确认订单（切换演示地址、线下美元支付、模拟提交）

### 分包 5：订单中心（`apps/mp-weixin/src/subpackages/orders/`）
- `subpackages/orders/list/index` — 全部订单页（关键词搜索、5 分类筛选、V2.24 定制 SVG 空状态）
- `subpackages/orders/detail/index` — 订单详情页（团购到店凭证及券列表、外卖配送/自取进度条、超市分拣配送进度、药房配送明细）

## 2. 未完成页面

- 无（V2.24 原型全部 7 大业务模块、22 个页面均已落地）。

## 3. 已抽取公共组件（`apps/mp-weixin/src/components/`）

- `NavHeader.vue` — 自适应微信原生胶囊与状态栏的自定义顶部导航栏
- `MainTabBar.vue` — 主程序 5 项底栏（含倾斜柠檬黄胶囊激活态与安全区）
- `MarketTabBar.vue` — 超市便利 4 项独立底栏（含购物车红色数量角标）
- `PricePair.vue` — 统一美元现价 + 灰色划线原价组件（兼容面议/仅交换文本价）
- `SymbolBadge.vue` — 彩色圆角渐变矢量图标块
- `HalfSheet.vue` — 通用半屏抽屉弹窗（平滑上滑动画 + 安全区）
- `GlobalSheets.vue` — 全局共享弹窗集合（V2.23 全部服务、联系商家 5 渠道、平台客服 FAQ、收货地址选择）
- `QrCodeBox.vue` — 纯 TS 25×25 二维码渲染组件（无 DOM/Canvas 穿透问题）
- `EmptyOrders.vue` — V2.24 订单空状态组件（定制 SVG 插画 + 按分类引导按钮）
- `FoodSpecSheet.vue` — 美食选规格半屏弹窗
- `FoodCartSheet.vue` — 美食独立商家购物车半屏弹层
- `MarketHomeView.vue` — 超市便利独立首页视图
- `MarketCategoryView.vue` — 超市便利分类页视图（含五列全部分类展开面板）
- `MarketCartView.vue` — 超市便利独立购物车视图（单选/全选/批量移除/结算）
- `MineView.vue` — 主程序与超市便利共用的个人中心视图

## 4. 待对接后端接口（契约外前端需求清单）

当前 `docs/openapi.yaml` 仅包含商家端 4 个接口。用户端小程序已通过 `apps/mp-weixin/src/api/client.ts`（`VITE_USE_MOCK` 开关）和 `apps/mp-weixin/src/api/index.ts` 与 Mock 数据完全解耦，后续接入真实后端需补充以下用户端接口：

1. **首页与配置**：`GET /app/home-config`（首页分类宫格配置、运营地区、推荐位、本地服务分类）
2. **全站搜索**：`GET /app/search?q=`
3. **本地服务（展示型）**：`GET /local-services`（分类/关键词/区域/价格类型筛选、每页最多 20 条），`GET /local-services/{id}`（详情与启用联系方式）
4. **美食外卖**：`GET /food/merchants`、`GET /food/merchants/{id}`、`GET /food/dishes/{id}`、`POST /food/orders`
5. **超市便利**：`GET /market/home`、`GET /market/categories`、`GET /market/products`、`GET /market/products/{id}`、`POST /market/orders`
6. **到店团购与券**：`GET /deals/merchants`、`GET /deals/{id}`、`POST /deals/orders`、`GET /coupons`、`GET /coupons/{code}`
7. **药房配送**：`GET /pharmacies`、`GET /pharmacies/{id}`、`POST /pharmacy/orders`
8. **用户、订单与在线客服**：`POST /auth/wx-login`、`GET /orders`、`GET /orders/{id}`、`GET /addresses`、`POST /addresses`、`GET /app/customer-service/config`（下发微信服务号/微信客服实时对话跳转配置 `serviceAccountName`、`officialAccountUrl`、`wxKfUrl`、`wxCorpId`）

## 5. 包体积与校验结果

- **静态资源**：从 V2.24 原型裁切提取 62 张独立图片（947.7 KB）+ 73 个 SVG 图标（18.2 KB），合计 965.8 KB（替代原 12 MB 雪碧图，零 Base64 写入源码）。
- **构建产物（`apps/mp-weixin/dist/build/mp-weixin`）**：
  - 总包：**1,339.4 KB**（~1.31 MB）
  - 主包：**1,203.6 KB**（~1.18 MB，远低于微信 2 MB 单包限制）
  - 分包合计：**135.8 KB**（`deals` 38.7 KB / `food` 37.1 KB / `market` 21.8 KB / `service` 19.6 KB / `orders` 18.6 KB）
- **自动化校验**：`pnpm lint`、`pnpm typecheck`、`pnpm contracts:check`、`pnpm db:validate`、`pnpm test`、`pnpm build:mp`、`pnpm build:server`、`pnpm build:merchant` 全部通过（零新增警告或错误）。

## 6. 已知问题与未验证项

- **微信开发者工具真机预览**：当前环境未内置微信开发者工具 CLI，尚未在真机/开发者工具中实际渲染验证；需将 `apps/mp-weixin/dist/build/mp-weixin` 导入微信开发者工具并在不同机型（含刘海屏/灵动岛）做真机回归。
- **模拟流程**：登录、支付、团购券核销及商家联系方式当前均为明确标识的演示模拟流程，正式发布前须关闭 `VITE_USE_MOCK` 并对接真实后端鉴权与支付接口。
- **AppID 配置**：`apps/mp-weixin/src/manifest.json` 中 `appid` 当前为空，正式联调前需填入小程序 AppID 并在微信公众平台配置合法域名。

## 7. 下一步开发任务

1. 导入 `apps/mp-weixin/dist/build/mp-weixin` 到微信开发者工具，核对各页面视觉细节、胶囊安全区、底部手势条与滚动回弹体验。
2. 与后端评审上述用户端接口清单，在 `docs/openapi.yaml` 补齐正式契约并运行 `pnpm contracts:generate`。
3. 接入真实微信登录与后端接口，将 `VITE_USE_MOCK` 切换为 `false`。
