export function readServicePolicy(env) {
  const flag = (name, fallback) => {
    const value = String(env[name] ?? "").trim().toLowerCase();
    if (!value) return fallback;
    if (value === "true" || value === "false") return value === "true";
    throw new Error(`Invalid value for ${name}`);
  };
  const maxOnlineText = String(env.OSMIUM_MAX_ONLINE_USERS ?? "0").trim();
  const maxOnlineUsers = Number(maxOnlineText);
  if (!/^\d+$/.test(maxOnlineText) || !Number.isSafeInteger(maxOnlineUsers)) {
    throw new Error("Invalid value for OSMIUM_MAX_ONLINE_USERS");
  }
  // OsmiumServerAir：默认开放注册、关闭人机验证、关闭邮箱验证（可用环境变量改回）
  return Object.freeze({
    registration: flag("OSMIUM_REGISTRATION_ENABLED", true),
    captcha: flag("OSMIUM_CAPTCHA_ENABLED", false),
    verifyEmail: flag("OSMIUM_EMAIL_VERIFICATION_ENABLED", false),
    sendEmailCodes: flag("OSMIUM_EMAIL_CODES_ENABLED", true),
    deleteAccount: flag("OSMIUM_ACCOUNT_DELETION_ENABLED", true),
    maxOnlineUsers,
    controllers: flag("OSMIUM_REGISTERED_CONTROLLER_ENABLED", true),
    guestControllers: flag("OSMIUM_GUEST_CONTROLLER_ENABLED", false),
    hosts: flag("OSMIUM_REGISTERED_HOST_ENABLED", true),
    guestHosts: flag("OSMIUM_GUEST_HOST_ENABLED", true),
    relay: flag("OSMIUM_RELAY_ENABLED", true),
    direct: flag("OSMIUM_HOLE_PUNCH_ENABLED", true)
  });
}
