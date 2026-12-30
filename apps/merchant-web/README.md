# 入驻商家后台

第一批功能为店主登录退出、营业开关、线上已付订单工作台、接单制作、配送和自取。每 20 秒刷新及回到前台时重新查询，提交结果不明确时手动刷新。令牌只在内存保留，重新加载页面需要再次登录。

## 本地运行

1. 使用 Node 24 和 pnpm 10，在根目录执行 `pnpm install --frozen-lockfile`。根据 `apps/server/.env.example` 配置服务端 `DATABASE_URL`。先在空的开发库执行 `pnpm --filter @repo/server db:deploy`，再执行 `pnpm --filter @repo/server db:generate`。
2. 通过安全的环境变量注入方式临时设置 `MERCHANT_INITIAL_PASSWORD`（12 至 128 字符），执行 `pnpm --filter @repo/server merchant:create shop01 "店铺名称"` 后清除该变量。无默认账号。账号限 3 至 48 位英文字母、数字、下划线或连字符。
3. 分别运行 `pnpm dev:server` 和 `pnpm dev:merchant`，访问 Vite 输出地址。新店初始暂停营业，未接入下单来源时工作台为空。
4. 先为专用测试库部署相同迁移，设置 `TEST_DATABASE_URL` 指向该库，运行 `pnpm check`。未提供测试库时数据库集成测试跳过。单独运行 `pnpm test` 前先生成 Prisma 客户端。

Vue 3、Ant Design Vue 和图标库负责页面交互，Vite、Vue 插件与 vue-tsc 负责构建及类型检查。服务端运行时使用 YAML 和 Ajv 读取 OpenAPI 并校验商品请求，集成测试也用它们核对响应。均通过工作区根锁文件安装，商家端与小程序分别构建。

## 商品管理

登录后进入「商品管理」，电脑端使用表格和侧栏，手机端使用卡片和底部抽屉。可维护分类、新增或复制商品、设置规格加价与库存、批量调价及上下架。今日售罄按摩加迪沙当地零点到期，恢复销售不会补充库存。多端同时修改遇到版本冲突时，刷新目录核对最新数据后再操作。

已有环境需安装更新后的锁文件依赖，备份数据库并执行上面的 db:deploy 和 db:generate，再重新构建两端。迁移 202612300002_catalog 新增商品表及商家分类、版本字段。回退时停写并保留新增数据。部署服务端时保留构建复制到 dist 的 OpenAPI 文件。

目前主图压缩后随目录整体传输，大目录上线前应实测响应体积。库存由商家维护，订单自动扣减和信息类商品的平台审核仍需后续接入。

## 部署边界

使用 `pnpm build:merchant` 构建静态站点。正式环境使用 HTTPS，同源代理 `/merchant/` 到独立 NestJS 服务并保留路径。服务端默认仅监听回环地址，入口层按真实来源限流并禁止记录凭证和请求体。当前登录限流为单进程，代理后需配置网关限制并评估共享出口影响。

首次迁移只新增商家、会话、订单表及枚举。迁移前备份并演练恢复，应用回退时先停写并保留新表，不自动删除订单数据。订单上游需提供已支付状态、商品小计、履约模式和自取码摘要。当前没有公开写入订单的接口。

查看[商家资料](../../docs/merchant-web/README.md)。

## 售后与结算对账

店主登录后使用「退款售后」「撤销核销」「结算对账」。金额均以单据币种的分入库。上线前执行 db:deploy，迁移 202612300006_finance 只增加售后、账单和明细表。回退应用前停写并保留记录。

平台侧可通过受信任的服务端运维入口登记已经确认的结果。在根目录运行 `pnpm --filter @repo/server finance:import 店主账号 文件路径`。请按支付机构回执登记实际退款，按银行打款凭证登记已打款。命令自身不会向支付机构发起资金划转。

| 文件 type | 所需字段 | 用途 |
| --- | --- | --- |
| REFUNDED / FAILED | id 为退款申请编号，note 为外部回执编号或失败原因 | 回写同意退款后的实际资金结果 |
| APPROVE / DENY | id 为撤销申请编号，note 为审核依据 | 处理撤销，仅恢复同一次核销的券 |
| STATEMENT | period、currency、lines 数组 | 登记平台出具的原始账单，同账期同币种只能登记一次 |
| RESOLVE | id 为结算单编号，note 为复核说明 | 对差异反馈回复并重新开放对账 |
| PAID | id 为已确认的结算单编号，paidAt 为 ISO 日期时间，note 为回执 | 登记已打款 |

每行明细含 source 原单号、channel（ONLINE 或 OFFLINE），以及整数分 goods、delivery、commission、refund、adjustment。commission 和 refund 表示本账单实际扣回金额，adjustment 可正可负。线下商品款已由商家收取。平台出账时只传本期应扣佣金，避免把已从预充值扣除的佣金再次扣除。原始账单不因商家反馈而改写。
