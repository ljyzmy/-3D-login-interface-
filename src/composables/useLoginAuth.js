import { ref, reactive, onScopeDispose } from "vue";
import { ElMessage } from "element-plus";
import { useAuthStore } from "@/stores/auth";
import { authApi } from "@/api";
import { getApiErrorMessage } from "@/utils/apiErrorMessage";

const EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REG = /^1[3-9]\d{9}$/;

export function useLoginAuth() {
  const authStore = useAuthStore();
  const loading = ref(false);
  const showPwd = ref(false);
  const focusField = ref("");
  const loginMode = ref("password");

  const form = reactive({ username: "", password: "" });
  const errors = reactive({
    username: "",
    password: "",
    email: "",
    smsCode: "",
    phone: "",
    phoneCode: "",
  });

  const smsForm = reactive({ email: "", code: "" });
  const smsSending = ref(false);
  const smsCountdown = ref(0);
  const smsSent = ref(false);
  let countdownTimer = null;

  const phoneForm = reactive({ phone: "", code: "" });
  const phoneSending = ref(false);
  const phoneCountdown = ref(0);
  const phoneSent = ref(false);
  let phoneCountdownTimer = null;

  function switchMode(mode) {
    loginMode.value = mode;
    errors.username = "";
    errors.password = "";
    errors.email = "";
    errors.smsCode = "";
    errors.phone = "";
    errors.phoneCode = "";
    smsSent.value = false;
    smsCountdown.value = 0;
    phoneSent.value = false;
    phoneCountdown.value = 0;
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    if (phoneCountdownTimer) {
      clearInterval(phoneCountdownTimer);
      phoneCountdownTimer = null;
    }
  }

  function validateField(field) {
    if (field === "username")
      errors.username = form.username.trim() ? "" : "请输入用户名";
    else if (field === "password")
      errors.password = form.password ? "" : "请输入密码";
  }

  function validateAll() {
    validateField("username");
    validateField("password");
    return !errors.username && !errors.password;
  }

  function validateSmsField(field) {
    if (field === "email") {
      if (!smsForm.email.trim()) {
        errors.email = "请输入邮箱地址";
      } else if (!EMAIL_REG.test(smsForm.email)) {
        errors.email = "邮箱格式不正确";
      } else {
        errors.email = "";
      }
    } else if (field === "smsCode") {
      if (!smsForm.code.trim()) {
        errors.smsCode = "请输入验证码";
      } else if (!/^\d{6}$/.test(smsForm.code)) {
        errors.smsCode = "验证码为6位数字";
      } else {
        errors.smsCode = "";
      }
    }
  }

  function validateSmsAll() {
    validateSmsField("email");
    validateSmsField("smsCode");
    return !errors.email && !errors.smsCode;
  }

  function startCountdown() {
    smsCountdown.value = 60;
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      smsCountdown.value -= 1;
      if (smsCountdown.value <= 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
    }, 1000);
  }

  function validatePhoneField(field) {
    if (field === "phone") {
      if (!phoneForm.phone.trim()) {
        errors.phone = "请输入手机号";
      } else if (!PHONE_REG.test(phoneForm.phone.trim())) {
        errors.phone = "手机号格式不正确";
      } else {
        errors.phone = "";
      }
    } else if (field === "phoneCode") {
      if (!phoneForm.code.trim()) {
        errors.phoneCode = "请输入验证码";
      } else if (!/^\d{6}$/.test(phoneForm.code)) {
        errors.phoneCode = "验证码为6位数字";
      } else {
        errors.phoneCode = "";
      }
    }
  }

  function validatePhoneAll() {
    validatePhoneField("phone");
    validatePhoneField("phoneCode");
    return !errors.phone && !errors.phoneCode;
  }

  function startPhoneCountdown() {
    phoneCountdown.value = 60;
    if (phoneCountdownTimer) clearInterval(phoneCountdownTimer);
    phoneCountdownTimer = setInterval(() => {
      phoneCountdown.value -= 1;
      if (phoneCountdown.value <= 0) {
        clearInterval(phoneCountdownTimer);
        phoneCountdownTimer = null;
      }
    }, 1000);
  }

  const handleLogin = async () => {
    if (!validateAll()) return;
    loading.value = true;
    try {
      await authStore.login(form);
      ElMessage.success("登录成功，凭证已保存");
    } catch (error) {
      ElMessage.error(
        getApiErrorMessage(
          error,
          "登录失败，请检查用户名和密码",
          { auth: true },
        ),
      );
    } finally {
      loading.value = false;
    }
  };

  const sendEmailCode = async () => {
    validateSmsField("email");
    if (errors.email) return;
    smsSending.value = true;
    try {
      await authApi.sendEmailCode(smsForm.email);
      smsSent.value = true;
      startCountdown();
      ElMessage.success("验证码已发送至您的邮箱，请查收！5分钟内有效");
    } catch (error) {
      ElMessage.error(
        getApiErrorMessage(error, "验证码发送失败，请稍后重试", {
          auth: true,
        }),
      );
    } finally {
      smsSending.value = false;
    }
  };

  const sendPhoneCode = async () => {
    validatePhoneField("phone");
    if (errors.phone) return;
    phoneSending.value = true;
    try {
      await authApi.sendPhoneCode(phoneForm.phone.trim());
      phoneSent.value = true;
      startPhoneCountdown();
      ElMessage.success("验证码已发送至您的手机，请查收！5分钟内有效");
    } catch (error) {
      ElMessage.error(
        getApiErrorMessage(error, "验证码发送失败，请稍后重试", {
          auth: true,
        }),
      );
    } finally {
      phoneSending.value = false;
    }
  };

  const handlePhoneLogin = async () => {
    if (!validatePhoneAll()) return;
    loading.value = true;
    try {
      const response = await authApi.phoneLogin({
        phone: phoneForm.phone.trim(),
        code: phoneForm.code.trim(),
      });
      const data = response.data.data;
      authStore.setAuthData(data);
      if (data.profileCompleted) {
        ElMessage.success("登录成功，凭证已保存");
      } else {
        ElMessage.success("登录成功！首次登录建议尽快完善账号资料");
      }
    } catch (error) {
      ElMessage.error(
        getApiErrorMessage(
          error,
          "登录失败，请检查手机号和验证码",
          { auth: true },
        ),
      );
    } finally {
      loading.value = false;
    }
  };

  const handleEmailLogin = async () => {
    if (!validateSmsAll()) return;
    loading.value = true;
    try {
      const response = await authApi.emailLogin({
        email: smsForm.email,
        code: smsForm.code,
      });
      const data = response.data.data;
      authStore.setAuthData(data);
      if (data.profileCompleted) {
        ElMessage.success("登录成功，凭证已保存");
      } else {
        ElMessage.success("登录成功！首次登录建议尽快完善账号资料");
      }
    } catch (error) {
      ElMessage.error(
        getApiErrorMessage(
          error,
          "登录失败，请检查邮箱和验证码",
          { auth: true },
        ),
      );
    } finally {
      loading.value = false;
    }
  };

  onScopeDispose(() => {
    if (countdownTimer) clearInterval(countdownTimer);
    if (phoneCountdownTimer) clearInterval(phoneCountdownTimer);
  });

  return {
    loading,
    showPwd,
    focusField,
    loginMode,
    form,
    errors,
    smsForm,
    smsSending,
    smsCountdown,
    smsSent,
    phoneForm,
    phoneSending,
    phoneCountdown,
    phoneSent,
    switchMode,
    validateField,
    validateSmsField,
    validatePhoneField,
    handleLogin,
    handleEmailLogin,
    handlePhoneLogin,
    sendEmailCode,
    sendPhoneCode,
  };
}
