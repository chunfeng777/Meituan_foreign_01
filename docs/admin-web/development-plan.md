# 运营后台首版开发计划

评审稿 · 对应[需求 v0.2](requirements.md)和[V3 响应式原型](prototypes/responsive-v3.html)。

## 1. 首版范围

首版以 PC 网页为主，沿用 V3 的黄色 Ant Design 风格。手机共用同一应用，优先支持查订单、看待办和基础审核。建议按业务链路分批交付，菜单随权限和功能启用状态开放。

| 模块 | 首版交付 | 后续交付 |
| --- | --- | --- |
| A1 工作台 | 基础经营指标、待办、异常、直达明细 | 趋势对比、排行和个性化布局 |
| A2 商家 | 开户、入驻审核、档案、停用、经营授权 | 收费、续费、批量维护 |
| A3 自营 | 店铺、商品规格、售价与成本、库存入库、盘点、报损、流水、履约及售后入口 | 供应商档案、批量导入、拣货单、批次成本 |
| A4 商品 | 全平台查询、展示审核、联系方式重审、下架与历史 | 批量复核 |
| A5 订单 | 检索、看板、详情、四类状态与时间线、异常跟进、售后审批 | 独立客服工单、团购核销、复杂部分退款 |
| A6 用户 | 脱敏档案、关联订单、限制及恢复、跟进记录 | 用户行为分析 |
| A7 财务 | 账户与流水、充值审核、费率、线下佣金、支付对账、退款和结算记录、人工调整复核 | 自动打款、批量对账、多币种换算 |
| A8 首页与分类 | 分类、模块排序和显隐、草稿预览、发布与历史版本、本地服务 | 定时发布、版本比较 |
| A9 配送 | 区域、固定费率、分成、试算、履约方、配送记录 | 地图画区、距离计费、骑手调度 |
| A10 广告与运营 | 首页配置中的基础展示位 | 投放收费、排期、优惠券、公告 |
| A11 数据统计 | 工作台基础指标和获授权的明细查询 | 独立分析页、排行、报表导出 |
| A12 系统 | 登录会话、管理员、基础角色、数据范围、平台设置与审计 | 自定义角色、权限预览、消息指派 |

在首版开发中验证线上收款、退款与商家结算流程。真实启用取决于收款主体、渠道能力、币种、结算周期及责任规则。线下佣金预留时点、自营库存占用和出库时点确定后，再接入真实写入流程。专属、分类与默认费率的适用范围和生效时间须在发布规则前确认。

## 2. 开发顺序

| 批次 | 交付顺序 | 通过条件 |
| --- | --- | --- |
| 0 基础 | A12 登录会话、预设角色与权限范围、审计；搭建独立 admin-web 与响应式框架 | 权限在服务端生效，操作者可追溯，管理员与商家会话隔离 |
| 1 上架 | A8 分类 → A2 开户与授权 → A4 展示审核 → A8 首页发布；并行做 A3 店铺、规格与库存 | 商家只发布获准业务，展示型商品走审核，首页与商品可见性一致 |
| 2 履约 | A9 配送规则 → A5 订单状态、看板与异常 → A3 自营履约、库存联动 → A6 用户档案与售后 | 历史订单保留原商品和配送规则，异常跟进独立于资金确认 |
| 3 资金 | A7 账户与流水 → 充值、费率 → 接单预留与扣佣 → 对账、退款、结算与调整复核 | 重复提交只入账一次、余额不足会拦截、退款或打款结果可以核对；线下订单正式启用前完成与批次 2 的联调 |
| 4 汇总与验收 | A1 接入已核实数据与待办；补齐手机关键入口、异常提示及联动回归 | 指标与明细口径一致，PC 和手机共用身份与数据范围，首版启用项逐条验收 |

每批先确认需求和状态迁移，再补 OpenAPI 与业务语义，生成共享类型。服务端、管理前端和受影响的商家或小程序流程按同一契约联调。前后端独立构建和部署。

## 3. 接口清单

当前 [OpenAPI](../openapi.yaml) 仅登记商家侧会话、工作台、营业设置和订单动作。下表是待评审的管理员 REST 路径建议，以 `/admin` 为前缀。每项动作在正式契约中单独定义请求体、返回状态、权限与错误示例。

| 模块 | 读取接口（GET） | 写入接口与用途 |
| --- | --- | --- |
| A12 系统 | `/session`、`/administrators`、`/roles`、`/settings`、`/audit-logs` | POST `/session` 登录，DELETE `/session` 退出，POST `/administrators` 建号，PATCH `/administrators/{id}` 更新角色、范围或状态，POST `/administrators/{id}/password-reset`，PATCH `/settings` |
| A8 首页与分类 | `/categories`、`/homepage/draft`、`/homepage/versions`、`/homepage/versions/{id}`、`/local-service/items` | POST `/categories`，PATCH `/categories/{id}`，PUT `/homepage/draft` 保存模块配置，POST `/homepage/preview` 校验目标并返回预览，POST `/homepage/releases` 发布 |
| A2 商家 | `/merchants`、`/merchants/{id}`、`/merchant-applications` | POST `/merchant-applications` 代录，POST `/merchant-applications/{id}/reviews` 审核与开户，PATCH `/merchants/{id}` 基础资料与状态，PUT `/merchants/{id}/permissions` 调整授权 |
| A4 商品 | `/products`、`/products/{id}`、`/product-review-tasks`、`/product-review-tasks/{id}` | POST `/product-review-tasks/{id}/decisions` 审核指定版本，POST `/products/{id}/moderation-actions` 强制下架或解除限制 |
| A3 自营 | `/owned-stores`、`/owned-products`、`/owned-products/{id}`、`/inventory-ledger` | POST `/owned-stores`、`/owned-products` 建档，PATCH `/owned-stores/{id}`、`/owned-products/{id}` 编辑，POST `/owned-products/{id}/skus`，PATCH `/skus/{id}`，POST `/skus/{id}/stock-movements`；自营订单与售后沿用 A5 |
| A9 配送 | `/delivery-zones`、`/delivery-rules`、`/delivery-records` | POST `/delivery-zones`，PATCH `/delivery-zones/{id}`，POST `/delivery-rules` 发布规则版本，POST `/delivery-quotes` 试算 |
| A5 订单 | `/orders`、`/orders/{id}`、`/orders/{id}/timeline`、`/order-exceptions`、`/after-sales`、`/after-sales/{id}` | POST `/orders/{id}/fulfillment-actions` 自营履约，POST `/order-exceptions/{id}/follow-ups`，POST `/after-sales/{id}/decisions` |
| A6 用户 | `/users`、`/users/{id}`、`/users/{id}/restrictions`、`/users/{id}/notes` | POST `/users/{id}/restrictions`，POST `/users/{id}/restrictions/{restrictionId}/release`，POST `/users/{id}/notes` |
| A7 财务 | `/finance/summary`、`/finance/accounts`、`/finance/ledger`、`/finance/top-ups`、`/finance/commission-rules`、`/finance/payment-reconciliations`、`/finance/settlements`、`/finance/refunds`、`/finance/adjustments`；需对应单据详情 | POST 在对应资源下追加 `/{id}/reviews` 审充值、结算及账户调整；`/{id}/confirmations` 核对支付、退款和打款结果。POST `/finance/commission-rules` 发布规则，POST `/finance/adjustments` 提交调整，POST `/finance/settlements` 生成期间结算单 |
| A1、A11 | `/dashboard/metrics`、`/dashboard/tasks`、`/dashboard/alerts` | 指标支持时间及主体筛选，返回统计时间和口径。待办指向原模块处理 |
| A10 | 基础展示位复用 A8 首页草稿与版本查询 | 复用 A8 的预览和发布 |

**跨端接口依赖**

- 商家端提交展示信息或变更联系方式后生成带版本的审核任务，返回审核结论与拒绝原因。商家侧充值提报与管理端到账审核关联同一单据。
- 商家侧订单动作触发预留、释放和完成扣佣。由服务端按订单和规则版本执行，管理端读取同一流水。小程序结算前需能获取配送试算及分项金额。
- 小程序首页读取已发布版本，商品列表及详情执行相同可见性约束。运营后台上传商品图和审核凭证需要媒体接口，明确公开素材与受限凭证的访问规则。

## 4. 契约与放行条件

- 列表统一分页、排序与允许筛选项。详情明确返回可用操作、当前状态及版本。金额统一最小货币单位和币种，统计按配置时区，历史商品、佣金和配送规则留快照。
- 写入由服务端校验角色、资源归属、版本和状态。审核、库存、资金、发布需要幂等键或单据唯一约束。文档覆盖权限拒绝、版本冲突、余额不足、重复凭证和非法状态等错误。
- 按对应批次执行[需求验收场景](requirements.md#10-业务联动与响应式验收)。优先验证旧审核不能覆盖新版本、资金不重复入账、并发余额保护、客服结案不增加实收、草稿与发布隔离、PC 到手机切换不中断关键操作。
- 新接口进入开发时先同步需求和 `docs/openapi.yaml`、`docs/contracts.md`，执行 `pnpm contracts:generate`。代码联调完成后执行 `pnpm check`，补接口响应校验与手机真机回归。
