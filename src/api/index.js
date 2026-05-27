import axios from "axios";
import { getApiErrorMessage, isAuthApiUrl } from "@/utils/apiErrorMessage";

const api = axios.create({
  baseURL: "/api",
  timeout: 300000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Response error:", {
      status: error.response?.status,
      url: error.response?.config?.url,
      message: error.message,
    });

    const requestUrl = error.response?.config?.url || "";
    const authAttempt = isAuthApiUrl(requestUrl);

    const friendlyMessage = getApiErrorMessage(error, "请求失败，请稍后重试", {
      auth: authAttempt,
    });
    if (friendlyMessage) {
      error.userMessage = friendlyMessage;
    }

    // 401：仅清理本地 token；不强制跳转（本项目仅含登录页）
    if (error.response?.status === 401 && !authAttempt) {
      console.warn("Unauthorized: Clearing auth");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("roles");
      localStorage.removeItem("profileCompleted");
    }

    if (error.response?.status === 403 && !authAttempt) {
      console.warn("Forbidden: User lacks permission for this resource");
    }

    return Promise.reject(error);
  },
);

export default api;

export const authApi = {
  login: (data) => api.post("/auth/login", data),
  sendEmailCode: (email) => api.post("/auth/email/send", { email }),
  emailLogin: (data) => api.post("/auth/email/login", data),
  sendPhoneCode: (phone) => api.post("/auth/phone/send", { phone }),
  phoneLogin: (data) => api.post("/auth/phone/login", data),
};
