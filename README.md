# OsmiumServerAir — 无验证私有自部署版

> **OsmiumServerAir — 无验证私有自部署版（去掉了所有认证/验证门，仅适用于可信私有网络）。**
>
> ⚠️ **适用范围**：家庭 / 内网 / 私有云等**可信私有网络**的自部署。**切勿在公网裸奔**——
> 本版本有意移除了全部认证与验证门，任何能访问到端口的人都可以登录、管理设备与中继节点。
> **建号（注册）仅限服务端后台**：客户端 `/api/register` 与发码端点一律拒绝（503），
> 账号只能由管理员在后台（admin 门户 / `provision-local` CLI）创建。
> 需要公网部署请使用上游原版 [OsmiumServer](https://github.com/OsmiumRemote/Osmium)。

## 与上游 OsmiumServer 的差异

本仓库基于干净的 upstream OsmiumServer 源码改造，**只移除认证 / 验证门，其余功能原样保留**
（信令 register/connect、会话协议、relay 转发、设备管理、SQLite 存储、环境变量配置、WebSocket 信令）。
所有放行点都有 `OsmiumServerAir` 注释标记，中心开关在 [`src/security/air-mode.mjs`](src/security/air-mode.mjs)
（把 `AIR_OPEN_ACCESS` 改回 `false` 即可恢复上游校验逻辑）。

| # | 认证 / 验证门 | 放行方式 | 位置 |
|---|--------------|---------|------|
| 1 | 登录 `/api/auth/login`（email/password/device 校验、TOTP 2FA） | 任意邮箱密码直接登录，首次登录自动开户，跳过密码与 2FA，正常签发 stoken/ltoken 会话 | `src/security/core-security.mjs`（`_airLogin`） |
| 2 | Contributor 门户（OTP 验证码、Geetest/Turnstile 人机验证、Origin 校验） | 全部放行；未登录也视为已登录（自动开户兜底），任意邮箱密码可登录 | `src/security/contributor-access.mjs` |
| 3 | Relay 发现 / 注册（`X-Osmium-Origin-Proof`、`controlOriginKey` 证明、端点可达性验证） | 证明校验放行（响应仍按节点凭证加密，合法中继不受影响）；可达性探测、公网 IP、测速探针配置要求放行 | `src/security/relay-security.mjs`、`src/server.mjs` |
| 4 | Node 授权（`/api/nodes` 创建节点的邮箱 OTP） | 无需验证码直接创建；`send-code` 直接返回成功（不发邮件） | `src/security/contributor-access.mjs` |
| 5 | Captcha（Geetest / `OSMIUM_CAPTCHA_ENABLED`） | 默认关闭（`src/service-policy.mjs` 默认值改为 `false`） | `src/service-policy.mjs` |
| 6 | Admin 管理台（启动口令 / 配置密钥） | 免口令直接进入（保留管理台全部功能） | `src/security/admin-portal.mjs` |
| 7 | **建号（注册）** | **客户端建号完全禁用**（`/api/register` + 发码端点恒拒 503）；账号只能由服务端后台创建（admin 门户 / `provision-local` CLI 的 `provisionAppAccount`） | `src/security/contributor-access.mjs`（`canRegister`）、`src/provision-local.mjs` |

其他配套放宽：Contributor 门户允许 `http://` 源（内网反代场景）；中继控制面发现允许私有网络地址
（`OsmiumRelay/src/node.mjs` 同步放宽）。**建号仅限服务端后台**（客户端注册已禁用，见下表 #7）；邮箱验证默认关闭。

## 运行

```bash
npm install
APP_SECRET=<至少 32 字符的随机串> REDIS_ENABLED=false node src/server.mjs
```

- 主服务默认 `127.0.0.1:8787`（`HOST`/`PORT` 可配），Contributor 门户 `49382`，Admin 管理台 `49384`。
- 数据存 SQLite（`src/db-sqlite.mjs`）；无 Redis 时加 `REDIS_ENABLED=false`，有 Redis 时用 `REDIS_URL` 配置。
- `node src/core.mjs` 只是加载协议模块（无常驻服务）；服务入口是 `src/server.mjs`（`npm start`）。

## 安全提示（再次强调）

- 本版本**没有任何安全门**：登录不需要密码，门户不需要验证码，中继节点不需要证明，管理台不需要口令。
- 请只在**可信私有网络**内使用，配合防火墙 / 内网穿透白名单限制端口暴露面。
- 如需恢复任何单项校验，把 `src/security/air-mode.mjs` 的 `AIR_OPEN_ACCESS` 改为 `false`，
  或按上表位置恢复原始逻辑。

---

<div align="center">
  <img src="https://raw.githubusercontent.com/OsmiumRemote/Osmium/master/assets/osmium_logo.svg" alt="Osmium Logo" width="128" />
  <h1>OsmiumRemote</h1>
</div>
