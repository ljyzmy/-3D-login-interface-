import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { authApi } from "@/api";

export const useAuthStore = defineStore("auth", () => {
  const token = ref(localStorage.getItem("token") || "");
  const user = ref(JSON.parse(localStorage.getItem("user") || "null"));
  const roles = ref(JSON.parse(localStorage.getItem("roles") || "[]"));
  const profileCompleted = ref(
    localStorage.getItem("profileCompleted") === "true",
  );

  const isLoggedIn = computed(() => !!token.value);
  const isAdmin = computed(() => roles.value.includes("ROLE_ADMIN"));
  const username = computed(() => user.value?.username || "");

  async function login(credentials) {
    console.log(
      "Auth store: login called with username:",
      credentials.username,
    );
    const response = await authApi.login(credentials);
    const data = response.data.data;

    console.log("Auth store: login response:", {
      token: data.token ? "Present" : "Missing",
      username: data.username,
      roles: data.roles,
    });

    // 设置响应式变量
    token.value = data.token;
    user.value = {
      id: data.id,
      username: data.username,
      email: data.email,
      phone: data.phone,
    };
    roles.value = data.roles;

    // 持久化到 localStorage
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(user.value));
    localStorage.setItem("roles", JSON.stringify(data.roles));

    console.log("Auth store: data saved to localStorage", {
      token: localStorage.getItem("token") ? "Saved" : "Not saved",
      user: localStorage.getItem("user"),
      roles: localStorage.getItem("roles"),
    });

    return data;
  }

  /** 统一将登录或资料设置后的 JWT 响应写入 store */
  function setAuthData(data) {
    token.value = data.token;
    user.value = {
      id: data.id,
      username: data.username,
      email: data.email,
      phone: data.phone,
    };
    roles.value = data.roles || [];
    profileCompleted.value = !!data.profileCompleted;

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(user.value));
    localStorage.setItem("roles", JSON.stringify(roles.value));
    localStorage.setItem("profileCompleted", String(profileCompleted.value));
  }

  /** 局部更新本地缓存中的当前用户信息（用于个人中心改邮箱/手机/姓名后同步 UI） */
  function updateLocalUser(partial) {
    if (!partial) return;
    user.value = { ...(user.value || {}), ...partial };
    localStorage.setItem("user", JSON.stringify(user.value));
  }

  function logout() {
    token.value = "";
    user.value = null;
    roles.value = [];
    profileCompleted.value = false;

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("roles");
    localStorage.removeItem("profileCompleted");
  }

  return {
    token,
    user,
    roles,
    profileCompleted,
    isLoggedIn,
    isAdmin,
    username,
    login,
    setAuthData,
    updateLocalUser,
    logout,
  };
});
