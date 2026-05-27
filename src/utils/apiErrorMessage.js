const AXIOS_STATUS_RE = /^Request failed with status code \d+$/i;

const DEFAULT_STATUS_MESSAGES = {
  400: "请求参数有误，请检查后重试",
  401: "未授权，请重新登录",
  403: "没有权限执行此操作",
  404: "请求的资源不存在",
  408: "请求超时，请稍后重试",
  429: "操作过于频繁，请稍后再试",
  500: "服务器繁忙，请稍后重试",
  502: "网关错误，请稍后重试",
  503: "服务暂时不可用，请稍后重试",
};

/** 登录相关接口的状态码文案（避免显示 403 等原始状态） */
const AUTH_STATUS_MESSAGES = {
  401: "用户名或密码错误",
  403: "用户名或密码错误，或账号暂无登录权限",
  404: "登录服务不可用，请联系管理员",
  500: "登录服务异常，请稍后重试",
};

const AUTH_URL_RE =
  /\/auth\/(login|email\/login|phone\/login|email\/send|phone\/send)(?:\?|$)/;

/**
 * @param {unknown} error
 * @param {string} [fallback]
 * @param {{ auth?: boolean }} [options]
 */
export function getApiErrorMessage(error, fallback = "操作失败，请稍后重试", options = {}) {
  if (!error || typeof error !== "object") return fallback;

  const err = /** @type {{ response?: { status?: number, data?: unknown, config?: { url?: string } }, message?: string, code?: string }} */ (
    error
  );

  const url = err.response?.config?.url || "";
  const isAuth =
    options.auth === true || AUTH_URL_RE.test(String(url));

  const data = err.response?.data;
  const fromBody = extractMessageFromBody(data);
  if (fromBody) return fromBody;

  const status = err.response?.status;
  if (status) {
    const statusMap = isAuth ? AUTH_STATUS_MESSAGES : DEFAULT_STATUS_MESSAGES;
    if (statusMap[status]) return statusMap[status];
  }

  if (err.code === "ECONNABORTED") {
    return "请求超时，请稍后重试";
  }
  if (err.message === "Network Error") {
    return "网络连接失败，请检查网络后重试";
  }
  if (err.message && AXIOS_STATUS_RE.test(err.message)) {
    return fallback;
  }
  if (err.message?.trim()) {
    return err.message.trim();
  }

  return fallback;
}

/**
 * @param {unknown} data
 */
function extractMessageFromBody(data) {
  if (data == null) return "";

  if (typeof data === "string") {
    const text = data.trim();
    if (!text || text.startsWith("<")) return "";
    return text;
  }

  if (typeof data !== "object") return "";

  const obj = /** @type {Record<string, unknown>} */ (data);

  if (typeof obj.message === "string" && obj.message.trim()) {
    return obj.message.trim();
  }
  if (typeof obj.error === "string" && obj.error.trim()) {
    return obj.error.trim();
  }
  if (typeof obj.msg === "string" && obj.msg.trim()) {
    return obj.msg.trim();
  }

  if (obj.error && typeof obj.error === "object") {
    const nested = /** @type {Record<string, unknown>} */ (obj.error);
    if (typeof nested.message === "string" && nested.message.trim()) {
      return nested.message.trim();
    }
  }

  return "";
}

export function isAuthApiUrl(url) {
  return AUTH_URL_RE.test(String(url || ""));
}
