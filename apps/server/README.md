# 小程序公开目录联调

在仓库根目录执行。使用 Node.js 24 和 pnpm 10。为本地开发准备独立的 PostgreSQL 数据库，按 apps/server/.env.example 设置 apps/server/.env 中的 DATABASE_URL。请勿使用生产凭证或将环境文件提交到仓库。

```sh
pnpm --filter @repo/server db:deploy
pnpm dev:server
```

默认监听 127.0.0.1:3000。正式环境需配置 HTTPS 反向代理和微信合法域名。数据库迁移初始化首页分类，不插入演示商家和商品。接口定义见 [OpenAPI](../../docs/openapi.yaml)。

- GET /app/home-config 从 HomeTile 读取。enabled 控制全局可见性，position 排序，page 为 0 时不占首页入口，section 为空时不进入服务分组。categoryId 对应小程序本地服务分类序号。
- GET /app/catalog 读取启用且营业的商家和可见商品。只有真实数据才展示。商品编号和商家编号各自独立，客户端必须按 id 查找。
- GET /app/search?q=米饭 和 GET /local-services?categoryId=3&page=1 返回 items、page 和 more。搜索范围为当前公开目录。当前实现先筛除不可见商品，再在内存分页。大规模上线前需改为数据库端分页，并将内嵌图片迁移至对象存储。
- GET /local-services/{id} 只读取已审核、已上架的展示信息。联系方式存于 MerchantProduct.contacts 数组，每项需有 enabled、channel 和 value。公开详情不含禁用渠道。商家编辑商品会重新进入审核。区域和联系方式维护、平台审核写入接口尚未接入。

## 前端交接

小程序 api/index.ts 的 fetchHomeConfig 和 fetchCatalog 已声明请求，但现有页面和 Store 仍调用同步 Mock 方法。需将启动加载改为异步、按编号建立索引、处理空目录和网络错误后，再切换 VITE_USE_MOCK。超市和药房数据源尚未接入。未知配送指标不能用于下单计价。

## 检查和回退

先对独立测试库运行 db:deploy，再把 TEST_DATABASE_URL 指向该库运行 pnpm check。集成测试创建、清理自己的测试记录，缺少该变量时跳过数据库用例。

部署前备份。004 为已有商品和商家分配唯一数字编号并创建 HomeTile，005 新增区域和联系方式。回滚应用时先保留新增字段和表，旧服务无需读取。若需撤回数据库改动，先停止写入、导出新增配置和编号映射，在隔离环境恢复部署前备份并核对迁移历史，不要重置线上数据库。

## 微信登录和收货地址

部署时在服务端配置 WX_APP_ID 和 WX_APP_SECRET，不传给客户端。缺少任一变量时微信登录返回 503，其他业务可独立运行。服务端向微信换取身份，出站代理和监控不得记录含凭证的 URL、响应体和 Authorization。登录成功返回的用户令牌只在客户端使用，数据库保存摘要。失效时重新获取 code 登录。退出只撤销当前设备所用令牌。账号停用期间所有会话不可用，若需永久撤销旧会话应一并删除该用户的 AppSession。

执行 pnpm --filter @repo/server db:deploy 应用 007 增量迁移。该迁移独立新增用户、会话和地址表。回退应用时保留这些表和默认地址唯一索引，禁止直接重置业务库。地址创建的 requestId 使用随机值，不要包含电话或姓名。删除后保留请求编号用于防重，清空联系方式与明细。

设置 TEST_DATABASE_URL 指向专用已迁移的 PostgreSQL，然后在仓库根目录运行 node --test apps/server/user.test.mjs。测试仅在测试进程替换微信上游请求，服务端无模拟登录开关。真实联调需要用同一小程序的有效临时 code，调用示例见 [接口说明](../../docs/contracts.md)。
