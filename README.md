# 华人生活圈 · 三端与服务端工作区

| 使用端 | 工程目录 | 文档与原型 |
| --- | --- | --- |
| 用户端小程序 | [apps/mp-weixin](apps/mp-weixin/) | [用户端资料](docs/mp-weixin/) |
| 入驻商家后台 | [apps/merchant-web](apps/merchant-web/) | [商家端资料](docs/merchant-web/) |
| 平台管理员后台 | [apps/admin-web](apps/admin-web/) | [管理端资料](docs/admin-web/) |

商家 Web 已接入统一服务端，管理员 Web 仍为预留目录。通过[三端资料索引](docs/README.md)打开原型和设计稿。共享契约类型在 `packages/shared/`。

## 运行与校验

使用 Node.js 24 和 pnpm 10.30.3，在仓库根目录执行 `pnpm install --frozen-lockfile`。

- `pnpm dev:mp` 启动 Uni-app 微信小程序监听编译。用微信开发者工具导入 `apps/mp-weixin/dist/dev/mp-weixin`。真实 AppID 留空，联调前在 `apps/mp-weixin/src/manifest.json` 的 `mp-weixin.appid` 填入自己的 AppID。
- `pnpm dev:server` 启动 NestJS，本机默认监听 `127.0.0.1:3000`。
- `pnpm dev:merchant` 启动商家端。参见[数据库与开户说明](apps/merchant-web/README.md)。
- `pnpm check` 执行[工程规范](AGENTS.md)列出的检查及商家端构建。生产构建分别输出到 `apps/mp-weixin/dist/build/mp-weixin`、`apps/merchant-web/dist` 和 `apps/server/dist`。

启动服务端前，从 `apps/server/.env.example` 建立同目录的 `.env` 并填写本地 PostgreSQL 连接信息，在根目录执行 `pnpm --filter @repo/server db:deploy`。

参见[需求](docs/spec.md)和[契约](docs/contracts.md)。
