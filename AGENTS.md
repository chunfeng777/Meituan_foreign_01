# 仓库工程规范

所有开发者和编程助手遵循本文件。使用 Node.js 24、pnpm 10 工作区和 TypeScript。前后端独立构建、独立部署。先读相关需求和已有实现，控制改动范围，保留用户改动。架构调整、破坏兼容性的变更和破坏性数据操作须先确认。新增依赖说明用途与兼容性，只提交根目录 pnpm-lock.yaml。

## 目录与命名

- `apps/mp-weixin/` 使用 Uni-app CLI、Vue 3 和 Vite。页面负责展示和交互，API 层统一处理环境地址、凭证、超时与异常。
- `apps/merchant-web/` 是入驻商家独立 Web 工程目录，负责本店工作台、商品、订单和结算等功能。
- `apps/admin-web/` 是平台管理员独立 Web 工程目录，负责平台工作台、商家监管、平台自营与平台财务。两个 Web 端独立构建和部署，当前仅预留目录。
- `apps/server/` 使用 NestJS、Prisma 和 PostgreSQL。服务端负责业务裁决、权限、持久化和第三方集成。分离接口、业务和数据访问。写操作考虑事务、幂等与迁移回退。
- `packages/shared/` 仅容纳公共 DTO、枚举、契约类型和平台无关的纯函数。禁止引入应用代码、ORM、私有配置及 Node、微信或浏览器专属 API。
- `docs/` 根目录保留总需求和契约。三端资料按同名子目录归档，见 [资料索引](docs/README.md)。新原型放入对应端的 `prototypes/`，设计稿放入 `designs/`，素材放入 `assets/`。旧入口仅用于兼容。业务规则变化时同步更新相关文档。
- 各应用只能通过 `@repo/shared` 共享代码，禁止相互导入或跨目录引用内部实现。所有前端禁止直接连接数据库、打包服务端依赖或持有密钥。
- 普通目录和文件用 kebab-case，页面用 `pages/<module>/index.vue`，组件用 PascalCase.vue，类型用 PascalCase，函数、变量及 JSON 字段用 camelCase，常量和环境变量用 UPPER_SNAKE_CASE。框架固定名称、生成文件及外部协议除外。

## 微信小程序

优先使用 `uni.*`。微信专属调用集中封装，用 `// #ifdef MP-WEIXIN` 和 `// #endif` 包围。避免浏览器专属能力。

在 `src/pages.json` 维护路由与分包。首页和必要公共资源留在主包，按业务拆分非核心页面。普通分包不得引用其他分包私有资源，独立分包保持自包含。新增依赖和大资源评估体积，发布前用微信开发者工具核对各包及总包限制。

按环境配置 API 地址。正式环境使用 HTTPS/WSS，分别核对 request、uploadFile、downloadFile、socket 合法域名及 web-view 业务域名。保持域名校验开启。

## 契约先行

采用 REST 和 OpenAPI 3。先更新 `docs/spec.md` 中涉及的需求，再修改 `docs/openapi.yaml`，在 `docs/contracts.md` 补充业务语义。定义方法、路径、鉴权、参数、必填项、响应、错误码和示例。运行 `pnpm contracts:generate`，将生成的 `packages/shared/openapi.d.ts` 与契约一同提交，禁止手改。

按契约实现前后端，联调前核对版本。服务端必须运行时校验输入并明确筛选输出字段，禁止直接返回 ORM 实体。新增接口需测试实际响应与契约的一致性。

## 安全红线

- 仅提交不含真实凭证的 .env.example。禁止提交真实环境文件、证书、私钥或令牌。客户端环境变量和构建产物均视为公开。
- 微信登录 code 由服务端换取身份，自建 Token 必须验证有效性、过期和失效状态。AppSecret、session_key、签名密钥及数据库凭证仅留服务端。
- 受保护接口逐次校验身份、权限和资源归属。禁止信任客户端提供的 openid、userId、角色、价格或状态。
- 日志按字段白名单输出，个人信息脱敏。禁止记录完整请求、响应、Token、Cookie、登录凭证或密码。生产错误响应不得暴露堆栈、SQL 或内部路径。

## 完成前校验

代码、配置或契约改动后，在根目录执行 `pnpm check`，依次覆盖下列项目。

| 命令 | 用途 |
| --- | --- |
| `pnpm lint` | ESLint 规范和部分跨端导入限制 |
| `pnpm typecheck` | 已配置工作区应用及共享类型检查 |
| `pnpm contracts:check` | 对比 OpenAPI 与生成类型 |
| `pnpm db:validate` | Prisma schema 静态校验 |
| `pnpm test` | Node 测试发现与执行，零用例须明确说明 |
| `pnpm build:mp` | 微信小程序生产构建 |
| `pnpm build:server` | 后端编译 |

纯文档变更核对路径、命令和引用。涉及微信能力时补充开发者工具验证，关键交互补充真机回归。禁止通过关闭校验、吞错或硬编码假数据掩盖问题。交付时列出改动、校验结果、未验证项及原因、配置或部署影响。
