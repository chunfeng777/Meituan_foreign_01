# 平台管理员后台

[运营后台首版开发计划](development-plan.md)

[运营后台需求文档 v0.2](requirements.md) · 对应 V3 原型，包含页面索引、业务规则、验收场景和待决事项。

## 运营后台 V3

**[打开 PC 优先的响应式交互原型](prototypes/responsive-v3.html)** · [工作台](designs/responsive-v3-home.png) · [订单看板](designs/responsive-v3-orders.png) · [库存管理](designs/responsive-v3-stock.png) · [首页装修](designs/responsive-v3-editor.png) · [手机布局](designs/responsive-v3-mobile.png)

浏览器直接打开单个 HTML 即可离线体验。按 Ctrl + K 搜索订单、商家、用户或功能。窗口宽度低于 960 像素时切换到卡片列表和底部导航，当前页面的演示数据继续保留。刷新页面会还原数据，独立窗口和不同设备之间不共享数据。

### 建议体验顺序

1. 在「订单管理 → 订单看板」找到两笔鲜果分享礼盒。商家初始可用余额为 9 美元，首笔模拟接单预留 8 美元。第二笔接单时会提示不足。取消首笔后重试第二笔，再依次完成备货、配送和收款，在「财务管理 → 资金流水」查看预留、释放与扣佣。
2. 从工作台的「支付待核对」进入异常订单，选择「已核实解决」并填写跟进意见。线上实收应保持不变。再到「财务管理 → 支付对账」核对订单 3600186，录入虚构回执并确认到账，线上实收才增加 80 美元。
3. 在「自营管理 → 自营商品」使用「粘贴导入 → 填入示例」。到「库存管理」新增规格、采购入库或报损，在「库存流水」核对变动。导入接受从表格复制的六列文本，未直接解析 Excel 文件。
4. 在「首页与分类 → 可视化装修」选择模块，修改标题、顺序和显隐，保存草稿或模拟发布。发布记录可载入编辑预览。
5. 在「财务管理 → 调整复核」申请调整，再到「系统管理 → 权限预览」切换到财务人员，返回处理申请。当前仅模拟部分财务及导出权限，未接入真实鉴权。

本版用于交互评审。金额、费率、角色、业务状态和地图分区均为示例。没有连接真实订单、地图、支付渠道、打印设备或通知服务。打印拣货单调用浏览器打印预览。未确定的业务规则仍以[需求文档](requirements.md)中的待决事项为准。

## 历史原型

[运营后台手机交互原型 V1](prototypes/mobile-v1.html) · [手机工作台](designs/mobile-v1-home.png) · [订单卡片](designs/mobile-v1-order.png) · [入驻审核](designs/mobile-v1-review.png) · [全部功能](designs/mobile-v1-all.png)

手机原型可离线打开，电脑浏览器中以手机宽度居中展示。底部提供工作台、待办、订单和全部四个入口。可从待办打开商家入驻申请，填写处理意见后提交，再返回工作台核对数量。刷新页面或在「全部」中点「重置演示数据」即可还原。演示数据仅在当前页面内有效，不会同步到电脑端或触发真实交易。

[运营后台电脑交互原型 V2](prototypes/desktop-v2.html) · [工作台截图](designs/desktop-v2-home.png) · [商家列表示例](designs/desktop-v2-merchants.png)

V2 可在电脑浏览器离线打开。按 Ctrl + K 查找功能，点击工作台待办进入处理页面。刷新或点击左下角的「重置演示」可还原示例数据。账号、审核、资金和发布操作均为本地模拟。

原型内嵌 React 18 和 Ant Design 5 的表格、筛选、页签、分页与抽屉等组件，仅供界面评审，不需要安装项目依赖。

[管理员需求](requirements.md) · [管理端综合原型 V1](prototypes/admin-prototype-v1.html) · [自营管理 V1](prototypes/admin-self-operated-v1.html)

[独立自营交互原型](prototypes/self-operated.html)使用本端 [assets](assets/) 中的图片，浏览器刷新会重置演示数据。[查看自营商品列表截图](designs/self-operated-preview.png)。
