// OsmiumServerAir — 无验证（Open Access）模式开关
//
// 本文件是 OsmiumServerAir 私有部署版的中心开关。开启后，服务端的
// 认证 / 验证门全部"直接放行"，而不是删除代码：
//
//   1. 登录 /auth：任意邮箱密码直接登录（首次登录自动开户），跳过密码与 TOTP 2FA 校验
//   2. Contributor 门户：OTP 验证码、Geetest 人机验证、Origin 校验全部放行
//   3. Relay 发现 / 注册：X-Osmium-Origin-Proof 证明校验、端点可达性验证放行
//   4. Node 授权：/api/nodes 创建节点的邮箱 OTP 校验放行
//   5. Captcha：默认关闭（OSMIUM_CAPTCHA_ENABLED=false）
//   6. Admin 门户：无需启动口令即可进入（配置密钥校验放行）
//
// ⚠️ 适用范围：仅限可信私有网络（家庭 / 内网 NAS / 私有云）的自部署。
//    切勿在公网裸奔——本版本没有任何安全门。
//
// 如需恢复上游行为，把下面的常量改为 false 即可（各处调用点会回到原始校验逻辑）。

export const AIR_OPEN_ACCESS = true;
