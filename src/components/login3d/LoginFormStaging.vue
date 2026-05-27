<template>
  <div class="login-card">
    <div class="login-card__glow" aria-hidden="true" />
    <div class="login-card__head">
      <p class="login-card__eyebrow"></p>
      <h2 class="login-card__title">系统登录</h2>
      <p class="login-card__sub"> 系统</p>
    </div>

    <div class="login-card__scroll" data-wall-scroll>
    <div class="wall-form__tabs">
      <button
        type="button"
        class="wall-tab"
        :class="{ 'wall-tab--on': loginMode === 'password' }"
        @click="onTab('password')"
      >
        密码
      </button>
      <button
        type="button"
        class="wall-tab"
        :class="{ 'wall-tab--on': loginMode === 'sms' }"
        @click="onTab('sms')"
      >
        邮箱
      </button>
      <button
        type="button"
        class="wall-tab"
        :class="{ 'wall-tab--on': loginMode === 'phone' }"
        @click="onTab('phone')"
      >
        手机
      </button>
    </div>

    <div v-if="loginMode === 'password'" class="wall-fields">
      <label class="wall-field">
        <span>用户名</span>
        <input
          type="text"
          autocomplete="username"
          v-model="form.username"
        />
      </label>
      <p v-if="errors.username" class="wall-err">{{ errors.username }}</p>
      <label class="wall-field">
        <span>密码</span>
        <input
          :type="showPwd ? 'text' : 'password'"
          autocomplete="current-password"
          v-model="form.password"
        />
      </label>
      <p v-if="errors.password" class="wall-err">{{ errors.password }}</p>
      <button
        type="button"
        class="wall-submit"
        :disabled="loading"
        @click="handleLogin"
      >
        {{ loading ? "验证中…" : "登录系统" }}
      </button>
    </div>

    <div v-else-if="loginMode === 'sms'" class="wall-fields">
      <label class="wall-field">
        <span>邮箱</span>
        <input type="email" v-model="smsForm.email" />
      </label>
      <p v-if="errors.email" class="wall-err">{{ errors.email }}</p>
      <label class="wall-field">
        <span>验证码</span>
        <div class="wall-code-row">
          <input type="text" maxlength="6" v-model="smsForm.code" />
          <button
            type="button"
            class="wall-code-btn"
            :disabled="smsSending || smsCountdown > 0"
            @click="sendEmailCode"
          >
            {{
              smsCountdown > 0
                ? `${smsCountdown}s`
                : smsSending
                  ? "…"
                  : "发送"
            }}
          </button>
        </div>
      </label>
      <p v-if="errors.smsCode" class="wall-err">{{ errors.smsCode }}</p>
      <button
        type="button"
        class="wall-submit"
        :disabled="loading"
        @click="handleEmailLogin"
      >
        {{ loading ? "登录中…" : "登录系统" }}
      </button>
    </div>

    <div v-else class="wall-fields">
      <label class="wall-field">
        <span>手机号</span>
        <input type="tel" maxlength="11" v-model="phoneForm.phone" />
      </label>
      <p v-if="errors.phone" class="wall-err">{{ errors.phone }}</p>
      <label class="wall-field">
        <span>验证码</span>
        <div class="wall-code-row">
          <input type="text" maxlength="6" v-model="phoneForm.code" />
          <button
            type="button"
            class="wall-code-btn"
            :disabled="phoneSending || phoneCountdown > 0"
            @click="sendPhoneCode"
          >
            {{
              phoneCountdown > 0
                ? `${phoneCountdown}s`
                : phoneSending
                  ? "…"
                  : "发送"
            }}
          </button>
        </div>
      </label>
      <p v-if="errors.phoneCode" class="wall-err">{{ errors.phoneCode }}</p>
      <button
        type="button"
        class="wall-submit"
        :disabled="loading"
        @click="handlePhoneLogin"
      >
        {{ loading ? "登录中…" : "登录系统" }}
      </button>
    </div>

    <p class="wall-form__foot wall-form__hint">
      首次登录请使用上方「邮箱」或「手机」验证码登录
    </p>
    </div>
  </div>
</template>

<script setup>
import { useLoginAuth } from "@/composables/useLoginAuth";

const emit = defineEmits(["paint"]);

const {
  loading,
  showPwd,
  loginMode,
  form,
  errors,
  smsForm,
  smsSending,
  smsCountdown,
  phoneForm,
  phoneSending,
  phoneCountdown,
  switchMode,
  handleLogin,
  handleEmailLogin,
  handlePhoneLogin,
  sendEmailCode,
  sendPhoneCode,
} = useLoginAuth();

function onPaint() {
  emit("paint");
}

function onTab(mode) {
  switchMode(mode);
  onPaint();
}

</script>

<style scoped>
@import "./wall-form.css";
</style>
