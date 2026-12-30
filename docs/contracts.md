# 接口契约

商品目录沿用店主 Bearer 会话，GET /merchant/catalog 初始响应示例 `{"version":0,"categories":[],"items":[]}`。所有写入带当前目录 version，成功返回完整新目录，旧版本返回 409，刷新核对后重新操作。价格和加价均为美元分，original 为 0 表示未设置，stock 为 -1 表示不限。主图为压缩 JPEG 数据 URL。规格组 max 为 1 表示单选。商品示例 `{"version":0,"id":"","name":"米饭","kind":"FOOD","listed":false,"category":"主食","description":"","price":200,"original":0,"stock":10,"image":"","groups":[]}`。新分类自动建立，展示商品分类限定为四类，提交后待审。

分类替换示例 `{"version":1,"categories":[{"name":"主食","visible":true}],"renameFrom":"","renameTo":""}`。数组顺序即排序。批量示例 `{"version":2,"ids":["商品完整编号"],"action":"TODAY","price":0,"category":""}`。PRICE 使用 price，MOVE 使用 category。SOLD 持续售罄直到 RESTORE，TODAY 到当地次日零点。恢复不会增加实物库存。TOP 单项置顶。状态判断独立于手动上架意愿。

[OpenAPI 文件](openapi.yaml) 是 REST 接口定义的唯一来源。

商家登录请求示例 `{"account":"shop01","password":"example-only-123"}`。随机会话令牌有效期 8 小时，Authorization 使用 Bearer，退出撤销，账号停用后拒绝访问。开关请求及响应示例 `{"open":true}`。工作台示例 `{"name":"餐厅","open":true,"todayOrders":0,"todayCompleted":0,"todaySalesCents":0,"orders":[]}`。统计以摩加迪沙当地日期为准，金额为美元分，不含配送费。待办仅限本店线上已收款订单，按创建时间正序。

订单操作示例 `{"action":"accept"}`。NEW 经 accept 到 COOKING，ready 按履约方式分为 READY 或 PICKUP。配送使用 dispatch、deliver，自取使用 `{"action":"collect","code":"1234"}`。完成后 DONE。事务中检查店铺和当前状态，重复操作返回 409，客户端重读待办。错误示例 `{"statusCode":409,"message":"订单状态已变化"}`。验证码错误计数按订单持久化。

小程序微信登录与商家店主登录独立。微信用户身份校验、令牌形式与撤销策略待设计。

修改契约后运行 `pnpm contracts:generate`，通过 `import type` 从 `@repo/shared` 使用生成类型。`pnpm contracts:check` 仅检查生成结果是否同步。

商家券接口接收 8–32 位大写字母数字原始券码。上游支付成功后逐券写入 SHA-256 摘要和购买时的套餐、门店及有效期快照。列表和核销记录不返回原码。有效期为左闭右开，退款状态 NONE 可用。重复确认返回同一条已核销记录。取餐码仅在所选自取订单内验证。

## 小程序公开读取

GET /app/home-config 和 GET /app/catalog 无需登录，不接受查询参数。示例请求 GET /app/catalog，空目录返回 {"items":[],"merchants":[],"marketCategories":[],"pharmacyStores":[],"pharmacyMeds":[]}。首页配置示例入口 {"id":10,"name":"外卖到家","action":"food","icon":"/static/icons/sym-meal.svg","color":"#FF861F"}。400 参数多余，500 内部错误。数字 ID 为稳定公开编号，不是数组下标。价格从美元分转美元，展示信息无价格为面议。未录入区域、评分和配送指标用 0 表示未知，不用于结算。

公开读取示例 GET /app/search?q=租房、GET /local-services?zoneId=1&categoryId=3&pricing=quoted、GET /local-services/1。每页 20 条，空页示例 {"items":[],"page":1,"more":false}。详情 item 沿用 AppItem，contacts 仅包含开启的公开渠道，例如 [{"channel":"wechat","value":"shop_example"}]。400 参数错误，404 不存在或不可见，500 内部错误。

## 小程序用户

POST /auth/wx-login 仅收 {"code":"temporary_code"}，成功返回 {"userId":"用户编号","expiresAt":"2027-01-01T00:00:00.000Z","token":"用户令牌"}。微信临时凭证失效返回 401，限流 429，配置缺失或上游异常 503。失败重试需重新取码。其余接口要求 Authorization: Bearer 用户令牌。GET /auth/me 不返回 token。POST /auth/logout 仅撤销当前会话，返回 {"ok":true}。过期、已退出、停用或商家令牌返回 401。

GET /addresses 默认地址优先。POST /addresses 示例 {"requestId":"address_request_001","recipient":"林女士","phone":"+252610000000","zoneId":1,"detail":"海湾公寓 201"}。requestId 由客户端为每次创建生成，同一用户以相同内容重试返回现存地址，冲突或已删除返回 409。GET /addresses/{id} 返回详情，PUT 同路径全量修改四项地址字段，不传 requestId。PUT /addresses/{id}/default 无请求体。响应均含四项地址字段、id 和 isDefault。DELETE 同一地址返回 {"ok":true}。他人或已删除地址返回 404。zoneId 使用首页 zones 索引，电话使用带 + 的国际格式。未知输入或字段错误 400。

退款登记按订单串行核算，申请中、处理中及已成功金额占用可退额度。店主同意进入处理中，资金结果由支付侧确认。撤销以核销实例为单位，平台审核通过后恢复券。结算明细按账单币种的分记账，净额为线上商品额加配送分成减佣金、减平台承担的实际退款再加调整，线下已收商品额单列。账单反馈保留原始金额。

团购退款以未核销的单券为单位全额登记，申请成功后锁券，驳回或失败后解除退款锁，成功后永久标记已退款。
