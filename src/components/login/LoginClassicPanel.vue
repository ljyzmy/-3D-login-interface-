<template>
    <div class="login-classic">
        <!-- FloatingLines Canvas 背景 -->
        <canvas ref="canvasRef" class="floating-lines-canvas"></canvas>

        <!-- 背景叠加渐变遮罩 -->
        <div class="bg-overlay"></div>

        <!-- 卡片包装器 -->
        <div class="card-wrapper">
            <div class="card">
                <!-- 顶部渐变色条 -->
                <div class="card-top-bar"></div>

                <!-- 四角装饰 -->
                <span class="corner corner-tl"></span>
                <span class="corner corner-tr"></span>
                <span class="corner corner-bl"></span>
                <span class="corner corner-br"></span>

                <div class="card-body">
                    <!-- 品牌区 -->
                    <div class="brand">
                        <div class="brand-icon">
                            <svg
                                width="26"
                                height="26"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.6"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <path d="M23 7l-7 5 7 5V7z" />
                                <rect
                                    x="1"
                                    y="5"
                                    width="15"
                                    height="14"
                                    rx="2"
                                    ry="2"
                                />
                            </svg>
                            <span class="brand-ring"></span>
                        </div>
                        <div>
                            <p class="brand-title">系统</p>
                            <p class="brand-sub">
                                PLATFORM
                            </p>
                        </div>
                    </div>

                    <!-- 状态栏 -->
                    <div class="status-bar">
                        <span class="status-dot"></span>
                        <span class="status-text">系统在线</span>
                        <span class="status-sep">|</span>
                        <span class="status-text">AI 引擎已就绪</span>
                        <span class="status-version">v2.0</span>
                    </div>

                    <!-- 分割线 -->
                    <div class="divider"></div>

                    <!-- 登录方式切换 Tab -->
                    <div class="login-tabs">
                        <button
                            type="button"
                            class="login-tab"
                            :class="{
                                'login-tab--active': loginMode === 'password',
                            }"
                            @click="switchMode('password')"
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <rect
                                    x="3"
                                    y="11"
                                    width="18"
                                    height="11"
                                    rx="2"
                                    ry="2"
                                />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            密码登录
                        </button>
                        <button
                            type="button"
                            class="login-tab"
                            :class="{
                                'login-tab--active': loginMode === 'sms',
                            }"
                            @click="switchMode('sms')"
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <path
                                    d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                                />
                                <polyline points="22,6 12,13 2,6" />
                            </svg>
                            邮箱登录
                        </button>
                        <button
                            type="button"
                            class="login-tab"
                            :class="{
                                'login-tab--active': loginMode === 'phone',
                            }"
                            @click="switchMode('phone')"
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                                <line x1="12" y1="18" x2="12" y2="18" />
                            </svg>
                            手机登录
                        </button>
                    </div>

                    <!-- 表单：密码登录 -->
                    <form
                        v-if="loginMode === 'password'"
                        class="login-form"
                        @submit.prevent="handleLogin"
                    >
                        <!-- 用户名字段 -->
                        <div class="field">
                            <label class="field-label">用户名</label>
                            <div
                                class="input-wrap"
                                :class="{
                                    'input-wrap--focus':
                                        focusField === 'username',
                                    'input-wrap--error': errors.username,
                                }"
                            >
                                <span class="input-icon">
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    >
                                        <path
                                            d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
                                        />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                </span>
                                <input
                                    class="field-input"
                                    type="text"
                                    placeholder="请输入用户名"
                                    autocomplete="username"
                                    v-model="form.username"
                                    @focus="focusField = 'username'"
                                    @blur="
                                        focusField = '';
                                        validateField('username');
                                    "
                                />
                            </div>
                            <p v-if="errors.username" class="field-error">
                                {{ errors.username }}
                            </p>
                        </div>

                        <!-- 密码字段 -->
                        <div class="field">
                            <label class="field-label">密码</label>
                            <div
                                class="input-wrap"
                                :class="{
                                    'input-wrap--focus':
                                        focusField === 'password',
                                    'input-wrap--error': errors.password,
                                }"
                            >
                                <span class="input-icon">
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    >
                                        <rect
                                            x="3"
                                            y="11"
                                            width="18"
                                            height="11"
                                            rx="2"
                                            ry="2"
                                        />
                                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                </span>
                                <input
                                    class="field-input"
                                    :type="showPwd ? 'text' : 'password'"
                                    placeholder="请输入密码"
                                    autocomplete="current-password"
                                    v-model="form.password"
                                    @focus="focusField = 'password'"
                                    @blur="
                                        focusField = '';
                                        validateField('password');
                                    "
                                />
                                <button
                                    type="button"
                                    class="pwd-toggle"
                                    @click="showPwd = !showPwd"
                                    :title="showPwd ? '隐藏密码' : '显示密码'"
                                >
                                    <svg
                                        v-if="!showPwd"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    >
                                        <path
                                            d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                                        />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                    <svg
                                        v-else
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    >
                                        <path
                                            d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
                                        />
                                        <path
                                            d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"
                                        />
                                        <line x1="1" y1="1" x2="23" y2="23" />
                                    </svg>
                                </button>
                            </div>
                            <p v-if="errors.password" class="field-error">
                                {{ errors.password }}
                            </p>
                        </div>

                        <!-- 提交按钮 -->
                        <button
                            type="submit"
                            class="submit-btn"
                            :disabled="loading"
                        >
                            <span v-if="!loading" class="submit-btn__inner">
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                >
                                    <path
                                        d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"
                                    />
                                    <polyline points="10 17 15 12 10 7" />
                                    <line x1="15" y1="12" x2="3" y2="12" />
                                </svg>
                                登录系统
                            </span>
                            <span v-else class="submit-btn__loading">
                                <svg
                                    class="spinner"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2.2"
                                    stroke-linecap="round"
                                >
                                    <path
                                        d="M12 2a10 10 0 0 1 10 10"
                                        opacity="0.3"
                                    />
                                    <path d="M12 2a10 10 0 0 1 10 10" />
                                </svg>
                                验证中...
                            </span>
                            <span class="btn-shimmer"></span>
                        </button>
                    </form>

                    <!-- 表单：邮箱验证码登录 -->
                    <form
                        v-else-if="loginMode === 'sms'"
                        class="login-form"
                        @submit.prevent="handleEmailLogin"
                    >
                        <!-- 邮箱字段 -->
                        <div class="field">
                            <label class="field-label">邮箱</label>
                            <div
                                class="input-wrap"
                                :class="{
                                    'input-wrap--focus': focusField === 'email',
                                    'input-wrap--error': errors.email,
                                }"
                            >
                                <span class="input-icon">
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    >
                                        <path
                                            d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                                        />
                                        <polyline points="22,6 12,13 2,6" />
                                    </svg>
                                </span>
                                <input
                                    class="field-input"
                                    type="email"
                                    placeholder="请输入邮箱地址"
                                    autocomplete="email"
                                    v-model="smsForm.email"
                                    @focus="focusField = 'email'"
                                    @blur="
                                        focusField = '';
                                        validateSmsField('email');
                                    "
                                />
                            </div>
                            <p v-if="errors.email" class="field-error">
                                {{ errors.email }}
                            </p>
                        </div>

                        <!-- 验证码字段 -->
                        <div class="field">
                            <label class="field-label">验证码</label>
                            <div
                                class="input-wrap"
                                :class="{
                                    'input-wrap--focus':
                                        focusField === 'smsCode',
                                    'input-wrap--error': errors.smsCode,
                                }"
                            >
                                <span class="input-icon">
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    >
                                        <path
                                            d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                                        />
                                    </svg>
                                </span>
                                <input
                                    class="field-input"
                                    type="text"
                                    placeholder="请输入6位验证码"
                                    autocomplete="one-time-code"
                                    maxlength="6"
                                    v-model="smsForm.code"
                                    @focus="focusField = 'smsCode'"
                                    @blur="
                                        focusField = '';
                                        validateSmsField('smsCode');
                                    "
                                />
                                <!-- 发送 / 重新获取验证码按钮 -->
                                <button
                                    type="button"
                                    class="send-code-btn"
                                    :class="{
                                        'send-code-btn--resend':
                                            smsSent && smsCountdown === 0,
                                    }"
                                    :disabled="smsSending || smsCountdown > 0"
                                    @click="sendEmailCode"
                                >
                                    <!-- 发送中：旋转 loading -->
                                    <svg
                                        v-if="smsSending"
                                        class="spinner"
                                        width="13"
                                        height="13"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="2.5"
                                        stroke-linecap="round"
                                    >
                                        <path
                                            d="M12 2a10 10 0 0 1 10 10"
                                            opacity="0.3"
                                        />
                                        <path d="M12 2a10 10 0 0 1 10 10" />
                                    </svg>

                                    <!-- 倒计时中：显示秒数 -->
                                    <span
                                        v-else-if="smsCountdown > 0"
                                        class="countdown-text"
                                    >
                                        {{ smsCountdown }}s 后重发
                                    </span>

                                    <!-- 尚未发送过：初始状态 -->
                                    <span v-else-if="!smsSent">发送验证码</span>

                                    <!-- 已发送且倒计时结束：重新获取 -->
                                    <span v-else class="resend-inner">
                                        <svg
                                            width="12"
                                            height="12"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2.5"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                        >
                                            <polyline
                                                points="23 4 23 10 17 10"
                                            />
                                            <path
                                                d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"
                                            />
                                        </svg>
                                        重新获取
                                    </span>
                                </button>
                            </div>
                            <p v-if="errors.smsCode" class="field-error">
                                {{ errors.smsCode }}
                            </p>
                        </div>

                        <!-- 提交按钮 -->
                        <button
                            type="submit"
                            class="submit-btn"
                            :disabled="loading"
                        >
                            <span v-if="!loading" class="submit-btn__inner">
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                >
                                    <path
                                        d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"
                                    />
                                    <polyline points="10 17 15 12 10 7" />
                                    <line x1="15" y1="12" x2="3" y2="12" />
                                </svg>
                                登录系统
                            </span>
                            <span v-else class="submit-btn__loading">
                                <svg
                                    class="spinner"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2.2"
                                    stroke-linecap="round"
                                >
                                    <path
                                        d="M12 2a10 10 0 0 1 10 10"
                                        opacity="0.3"
                                    />
                                    <path d="M12 2a10 10 0 0 1 10 10" />
                                </svg>
                                登录中...
                            </span>
                            <span class="btn-shimmer"></span>
                        </button>
                    </form>

                    <!-- 表单：手机号验证码登录 -->
                    <form
                        v-else
                        class="login-form"
                        @submit.prevent="handlePhoneLogin"
                    >
                        <!-- 手机号字段 -->
                        <div class="field">
                            <label class="field-label">手机号</label>
                            <div
                                class="input-wrap"
                                :class="{
                                    'input-wrap--focus': focusField === 'phone',
                                    'input-wrap--error': errors.phone,
                                }"
                            >
                                <span class="input-icon">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                                        <line x1="12" y1="18" x2="12" y2="18" />
                                    </svg>
                                </span>
                                <input
                                    class="field-input"
                                    type="tel"
                                    placeholder="请输入 11 位手机号"
                                    autocomplete="tel"
                                    maxlength="11"
                                    v-model="phoneForm.phone"
                                    @focus="focusField = 'phone'"
                                    @blur="focusField = ''; validatePhoneField('phone');"
                                />
                            </div>
                            <p v-if="errors.phone" class="field-error">{{ errors.phone }}</p>
                        </div>

                        <!-- 验证码字段 -->
                        <div class="field">
                            <label class="field-label">验证码</label>
                            <div
                                class="input-wrap"
                                :class="{
                                    'input-wrap--focus': focusField === 'phoneCode',
                                    'input-wrap--error': errors.phoneCode,
                                }"
                            >
                                <span class="input-icon">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    </svg>
                                </span>
                                <input
                                    class="field-input"
                                    type="text"
                                    placeholder="请输入6位验证码"
                                    autocomplete="one-time-code"
                                    maxlength="6"
                                    v-model="phoneForm.code"
                                    @focus="focusField = 'phoneCode'"
                                    @blur="focusField = ''; validatePhoneField('phoneCode');"
                                />
                                <button
                                    type="button"
                                    class="send-code-btn"
                                    :class="{ 'send-code-btn--resend': phoneSent && phoneCountdown === 0 }"
                                    :disabled="phoneSending || phoneCountdown > 0"
                                    @click="sendPhoneCode"
                                >
                                    <svg v-if="phoneSending" class="spinner" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                                        <path d="M12 2a10 10 0 0 1 10 10" opacity="0.3" />
                                        <path d="M12 2a10 10 0 0 1 10 10" />
                                    </svg>
                                    <span v-else-if="phoneCountdown > 0" class="countdown-text">{{ phoneCountdown }}s 后重发</span>
                                    <span v-else-if="!phoneSent">发送验证码</span>
                                    <span v-else class="resend-inner">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                            <polyline points="23 4 23 10 17 10" />
                                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                                        </svg>
                                        重新获取
                                    </span>
                                </button>
                            </div>
                            <p v-if="errors.phoneCode" class="field-error">{{ errors.phoneCode }}</p>
                        </div>

                        <button type="submit" class="submit-btn" :disabled="loading">
                            <span v-if="!loading" class="submit-btn__inner">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                                    <polyline points="10 17 15 12 10 7" />
                                    <line x1="15" y1="12" x2="3" y2="12" />
                                </svg>
                                登录系统
                            </span>
                            <span v-else class="submit-btn__loading">
                                <svg class="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                                    <path d="M12 2a10 10 0 0 1 10 10" opacity="0.3" />
                                    <path d="M12 2a10 10 0 0 1 10 10" />
                                </svg>
                                登录中...
                            </span>
                            <span class="btn-shimmer"></span>
                        </button>
                    </form>

                    <!-- 页脚 -->
                    <div class="card-footer card-footer--hint">
                        <p class="footer-hint">
                            首次登录请使用「邮箱」或「手机」验证码登录
                        </p>
                    </div>
                </div>
            </div>

            <!-- 底部系统信息 -->
            <p class="sys-info">
                AES-256
            </p>
        </div>

        <!-- 版权标记 -->
        <div class="version-mark">BUILD 2025 · v2.0.0</div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useLoginAuth } from "@/composables/useLoginAuth";

const {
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
} = useLoginAuth();

// ─── FloatingLines Canvas ────────────────────────────────────────────────────
const canvasRef = ref(null);

function initFloatingLines() {
    const canvas = canvasRef.value;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let rafId;
    let w, h;

    // 鼠标状态
    const mouse = {
        x: -9999,
        y: -9999,
        vx: 0,
        vy: 0,
        prevX: -9999,
        prevY: -9999,
    };

    // 线条数量：主线束 + 副线束
    const LINE_COUNT = 12;
    const lines = [];

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        initLines();
    }

    function initLines() {
        lines.length = 0;
        for (let i = 0; i < LINE_COUNT; i++) {
            const t = i / (LINE_COUNT - 1);
            // 交替两束：主束从左上→右下，副束从左下→右上
            const isSecondary = i >= LINE_COUNT / 2;
            const s = isSecondary
                ? (i - LINE_COUNT / 2) / (LINE_COUNT / 2 - 1)
                : (t * 2) % 1;

            lines.push({
                // 起终点
                x0: -w * 0.06,
                y0: isSecondary ? h * (0.6 + s * 0.25) : h * (0.18 + s * 0.18),
                cx1Base: w * (isSecondary ? 0.28 : 0.32),
                cy1Base: isSecondary
                    ? h * (0.55 + s * 0.1)
                    : h * (0.02 + s * 0.1),
                cx2Base: w * (isSecondary ? 0.62 : 0.68),
                cy2Base: isSecondary
                    ? h * (0.7 + s * 0.08)
                    : h * (0.28 + s * 0.1),
                x1: w * 1.06,
                y1: isSecondary ? h * (0.4 + s * 0.25) : h * (0.65 + s * 0.18),
                // 颜色
                hue: isSecondary ? 260 + s * 60 : 195 + s * 65,
                saturation: 88,
                lightness: isSecondary ? 55 + s * 12 : 62 + s * 8,
                // 动画
                phase: (i / LINE_COUNT) * Math.PI * 2 + Math.random() * 0.5,
                speed: 0.35 + i * 0.04,
                waveAmp: 14 + Math.random() * 12,
                // 外观
                glowAlpha: isSecondary
                    ? 0.08 + s * 0.06
                    : 0.13 + (1 - s) * 0.08,
                lineWidth: isSecondary ? 0.8 + s * 0.6 : 1.4 + (1 - s) * 0.8,
                // 鼠标影响强度（越靠近控制点区域越敏感）
                mouseInfluence: 0.5 + Math.random() * 0.5,
                // 当前实际控制点（用于平滑插值）
                cx1: 0,
                cy1: 0,
                cx2: 0,
                cy2: 0,
            });
        }
        // 初始化实际控制点
        lines.forEach((l) => {
            l.cx1 = l.cx1Base;
            l.cy1 = l.cy1Base;
            l.cx2 = l.cx2Base;
            l.cy2 = l.cy2Base;
        });
    }

    // 鼠标光晕粒子
    const SPARK_COUNT = 8;
    const sparks = Array.from({ length: SPARK_COUNT }, () => ({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0,
        hue: 220,
    }));
    let sparkIdx = 0;

    function emitSpark() {
        const spd = Math.sqrt(mouse.vx ** 2 + mouse.vy ** 2);
        if (spd < 2) return;
        const s = sparks[sparkIdx % SPARK_COUNT];
        s.x = mouse.x;
        s.y = mouse.y;
        s.vx = (Math.random() - 0.5) * 3 - mouse.vx * 0.3;
        s.vy = (Math.random() - 0.5) * 3 - mouse.vy * 0.3;
        s.hue = 200 + Math.random() * 100;
        s.maxLife = s.life = 0.6 + Math.random() * 0.5;
        sparkIdx++;
    }

    function drawSparks(dt) {
        sparks.forEach((s) => {
            if (s.life <= 0) return;
            s.life -= dt;
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.04;
            s.vx *= 0.97;
            const alpha = Math.max(0, s.life / s.maxLife);
            ctx.save();
            ctx.beginPath();
            ctx.arc(s.x, s.y, 2.5 * alpha, 0, Math.PI * 2);
            ctx.fillStyle = `hsl(${s.hue}, 90%, 70%)`;
            ctx.globalAlpha = alpha * 0.8;
            ctx.shadowColor = `hsl(${s.hue}, 90%, 70%)`;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.restore();
        });
    }

    // 鼠标光圈
    function drawMouseAura() {
        const mx = mouse.x,
            my = mouse.y;
        if (mx < 0 || mx > w) return;
        // 外圈柔光
        const grad = ctx.createRadialGradient(mx, my, 0, mx, my, 80);
        grad.addColorStop(0, "rgba(120, 100, 255, 0.12)");
        grad.addColorStop(0.5, "rgba(80, 160, 255, 0.06)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save();
        ctx.fillStyle = grad;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(mx, my, 80, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // 内圈亮点
        ctx.save();
        ctx.beginPath();
        ctx.arc(mx, my, 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(160, 180, 255, 0.7)";
        ctx.shadowColor = "#8080ff";
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.restore();
    }

    function drawLine(line, time) {
        // 鼠标影响：将控制点向鼠标偏移
        const mdx = mouse.x - w / 2;
        const mdy = mouse.y - h / 2;
        const inf = line.mouseInfluence * 0.06;
        const targetCx1 = line.cx1Base + mdx * inf;
        const targetCy1 = line.cy1Base + mdy * inf;
        const targetCx2 = line.cx2Base + mdx * inf * 0.7;
        const targetCy2 = line.cy2Base + mdy * inf * 0.7;

        // 平滑跟随（lerp）
        line.cx1 += (targetCx1 - line.cx1) * 0.05;
        line.cy1 += (targetCy1 - line.cy1) * 0.05;
        line.cx2 += (targetCx2 - line.cx2) * 0.05;
        line.cy2 += (targetCy2 - line.cy2) * 0.05;

        // 自身波动
        const wave = Math.sin(time * line.speed + line.phase) * line.waveAmp;
        const wave2 =
            Math.cos(time * line.speed * 0.65 + line.phase + 1) *
            (line.waveAmp * 0.6);

        const y0 = line.y0 + wave;
        const cy1 = line.cy1 + wave * 0.5;
        const cy2 = line.cy2 + wave2 * 0.5;
        const y1 = line.y1 + wave2;
        const cx1 = line.cx1;
        const cx2 = line.cx2;

        const color = `hsl(${line.hue}, ${line.saturation}%, ${line.lightness}%)`;

        // 外层大辉光
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(line.x0, y0);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, line.x1, y1);
        ctx.strokeStyle = color;
        ctx.lineWidth = line.lineWidth * 18;
        ctx.globalAlpha = line.glowAlpha;
        ctx.shadowColor = color;
        ctx.shadowBlur = 40;
        ctx.stroke();
        ctx.restore();

        // 中层辉光
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(line.x0, y0);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, line.x1, y1);
        ctx.strokeStyle = color;
        ctx.lineWidth = line.lineWidth * 5;
        ctx.globalAlpha = 0.28;
        ctx.shadowColor = color;
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.restore();

        // 核心亮线
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(line.x0, y0);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, line.x1, y1);
        ctx.strokeStyle = color;
        ctx.lineWidth = line.lineWidth;
        ctx.globalAlpha = 0.92;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();
    }

    let lastTime = 0;
    function render(timestamp) {
        const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
        lastTime = timestamp;
        const t = timestamp / 1000;

        // 鼠标速度
        mouse.vx = mouse.x - mouse.prevX;
        mouse.vy = mouse.y - mouse.prevY;
        mouse.prevX = mouse.x;
        mouse.prevY = mouse.y;

        emitSpark();

        // 深色背景
        ctx.clearRect(0, 0, w, h);
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#06000f");
        bg.addColorStop(0.4, "#0d0520");
        bg.addColorStop(1, "#1a0830");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // 绘制所有线条
        lines.forEach((line) => drawLine(line, t));

        // 鼠标光晕 & 粒子
        drawMouseAura();
        drawSparks(dt);

        rafId = requestAnimationFrame(render);
    }

    function onMouseMove(e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    }
    function onMouseLeave() {
        mouse.x = -9999;
        mouse.y = -9999;
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseleave", onMouseLeave);
    rafId = requestAnimationFrame(render);

    return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseleave", onMouseLeave);
    };
}

let cleanup;
onMounted(() => {
    cleanup = initFloatingLines();
});
onUnmounted(() => {
    if (cleanup) cleanup();
});
</script>

<style scoped>
/* ===== 页面容器 ===== */
.login-classic {
    min-height: 100vh;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #06000f;
    position: relative;
    overflow: hidden;
    padding: 24px;
    font-family: var(--font-sans);
}

/* Canvas 背景 */
.floating-lines-canvas {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    pointer-events: none;
}

/* 叠加遮罩：让中心区域更暗，突出卡片 */
.bg-overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: radial-gradient(
        ellipse 70% 70% at 50% 50%,
        transparent 20%,
        rgba(6, 0, 15, 0.45) 100%
    );
}

/* 卡片容器 */
.card-wrapper {
    position: relative;
    z-index: 10;
    width: 100%;
    max-width: 420px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    animation: rise 0.24s cubic-bezier(0.2, 0, 0, 1) both;
}

@keyframes rise {
    from {
        opacity: 0;
        transform: translateY(4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* 卡片 —— 深色纯底，无玻璃拟态 */
.card {
    width: 100%;
    background: rgba(15, 8, 28, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    box-shadow: 0 16px 32px -8px rgba(0, 0, 0, 0.45);
    position: relative;
    overflow: hidden;
}

/* 顶部分隔线（取代原紫蓝渐变条） */
.card-top-bar {
    display: none;
}

/* 四角装饰——全部隐藏 */
.corner {
    display: none;
}

/* 卡片内容 */
.card-body {
    padding: 28px 32px 32px;
}

/* 品牌区 */
.brand {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
}
.brand-icon {
    position: relative;
    width: 42px;
    height: 42px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ededea;
    flex-shrink: 0;
    box-shadow: none;
}
.brand-ring {
    display: none;
}
.brand-title {
    font-family: var(--font-serif);
    font-size: 19px;
    font-weight: 600;
    color: #ededea;
    letter-spacing: 0;
    line-height: 1.25;
    margin: 0 0 4px 0;
}
.brand-sub {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 400;
    color: rgba(237, 237, 234, 0.55);
    letter-spacing: 0.06em;
    margin: 0;
}

/* 状态栏 */
.status-bar {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 4px 10px;
    background: rgba(58, 125, 68, 0.12);
    border: 1px solid rgba(58, 125, 68, 0.28);
    border-radius: var(--radius-pill);
    width: fit-content;
    margin-bottom: 20px;
}
.status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #4f8a6f;
    animation: blink 2.5s ease-in-out infinite;
    flex-shrink: 0;
}
@keyframes blink {
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0.35;
    }
}
.status-text {
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 500;
    color: #7eb295;
    letter-spacing: 0.02em;
}
.status-sep {
    color: rgba(126, 178, 149, 0.35);
    font-size: 11px;
}
.status-version {
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 500;
    color: #7eb295;
    margin-left: 2px;
}

/* 分割线 */
.divider {
    height: 1px;
    background: rgba(255, 255, 255, 0.08);
    margin-bottom: 24px;
}

/* 表单 */
.login-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.field-label {
    font-family: var(--font-sans);
    font-size: 13px;
    font-weight: 500;
    color: #c8c8c5;
    letter-spacing: 0;
}

/* 输入框 */
.input-wrap {
    position: relative;
    display: flex;
    align-items: center;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: var(--radius-md);
    transition:
        border-color var(--duration-fast) var(--ease-out),
        background var(--duration-fast) var(--ease-out);
}
.input-wrap:hover:not(.input-wrap--focus):not(.input-wrap--error) {
    border-color: rgba(255, 255, 255, 0.24);
}
.input-wrap--focus {
    border-color: #7eb295 !important;
    box-shadow: none !important;
    background: rgba(255, 255, 255, 0.06) !important;
}
.input-wrap--error {
    border-color: #c8746a !important;
    box-shadow: none !important;
}

.input-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    flex-shrink: 0;
    color: rgba(255, 255, 255, 0.4);
    transition: color var(--duration-fast) var(--ease-out);
}
.input-wrap--focus .input-icon {
    color: #7eb295;
}

.field-input {
    flex: 1;
    height: 40px;
    background: transparent;
    border: none;
    outline: none;
    color: #ededea;
    font-size: 14px;
    font-family: var(--font-sans);
    font-weight: 400;
    caret-color: #7eb295;
    padding: 0 12px 0 0;
}
.field-input::placeholder {
    color: rgba(255, 255, 255, 0.3);
}
.field-input:-webkit-autofill,
.field-input:-webkit-autofill:hover,
.field-input:-webkit-autofill:focus {
    -webkit-text-fill-color: #ededea;
    -webkit-box-shadow: 0 0 0 1000px rgba(15, 8, 28, 0.95) inset;
    transition: background-color 5000s ease-in-out 0s;
}

.pwd-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    background: none;
    border: none;
    cursor: pointer;
    color: rgba(255, 255, 255, 0.4);
    border-radius: var(--radius-sm);
    transition: color var(--duration-fast) var(--ease-out),
                background var(--duration-fast) var(--ease-out);
    margin-right: 3px;
}
.pwd-toggle:hover {
    color: #ededea;
    background: rgba(255, 255, 255, 0.06);
}

.field-error {
    font-family: var(--font-sans);
    font-size: 12px;
    color: #c8746a;
    padding-left: 2px;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 4px;
}

/* 提交按钮 —— 森林绿纯色，无渐变无上移无闪烁 */
.submit-btn {
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 44px;
    margin-top: 8px;
    background: #2f5d50;
    border: 1px solid #2f5d50;
    border-radius: var(--radius-md);
    color: #ffffff;
    font-size: 14px;
    font-weight: 500;
    font-family: var(--font-sans);
    letter-spacing: 0;
    cursor: pointer;
    transition: background-color var(--duration-fast) var(--ease-out),
                border-color var(--duration-fast) var(--ease-out);
    user-select: none;
}
.submit-btn:hover:not(:disabled) {
    background: #264a40;
    border-color: #264a40;
}
.submit-btn:active:not(:disabled) {
    background: #1d3830;
    border-color: #1d3830;
}
.submit-btn:disabled {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.35);
    cursor: not-allowed;
}

.submit-btn__inner,
.submit-btn__loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    position: relative;
    z-index: 1;
}

/* Shimmer —— 完全隐藏（高光扫描是 AI 味特征）*/
.btn-shimmer {
    display: none;
}

/* Spinner */
.spinner {
    animation: spin 0.7s linear infinite;
}
@keyframes spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

/* 页脚 */
.card-footer {
    margin-top: 20px;
    text-align: center;
}
.card-footer--hint {
    margin-top: 16px;
}
.footer-hint {
    margin: 0;
    font-family: var(--font-sans);
    font-size: 12px;
    line-height: 1.5;
    color: rgba(255, 255, 255, 0.55);
}
.footer-text {
    font-family: var(--font-sans);
    font-size: 13px;
    color: rgba(255, 255, 255, 0.55);
}
.footer-link {
    font-family: var(--font-sans);
    font-size: 13px;
    font-weight: 500;
    color: #ededea;
    text-decoration: underline;
    text-decoration-color: rgba(255, 255, 255, 0.3);
    text-underline-offset: 3px;
    margin-left: 4px;
    transition: text-decoration-color var(--duration-fast) var(--ease-out);
}
.footer-link:hover {
    color: #ffffff;
    text-decoration-color: #ffffff;
}

/* 底部系统信息 */
.sys-info {
    font-family: var(--font-mono);
    font-size: 11px;
    color: rgba(255, 255, 255, 0.32);
    letter-spacing: 0.06em;
    text-align: center;
}

/* 版本 */
.version-mark {
    position: fixed;
    bottom: 20px;
    right: 20px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: rgba(255, 255, 255, 0.28);
    letter-spacing: 0.06em;
    z-index: 20;
}

/* 登录方式 Tab 切换 */
.login-tabs {
    display: flex;
    gap: 2px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: var(--radius-md);
    padding: 3px;
    margin-bottom: 20px;
}

.login-tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 32px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 500;
    font-family: var(--font-sans);
    color: rgba(255, 255, 255, 0.5);
    cursor: pointer;
    transition: background var(--duration-fast) var(--ease-out),
                color var(--duration-fast) var(--ease-out);
    letter-spacing: 0;
}

.login-tab:hover:not(.login-tab--active) {
    color: rgba(255, 255, 255, 0.85);
    background: rgba(255, 255, 255, 0.04);
}

.login-tab--active {
    background: rgba(255, 255, 255, 0.10);
    color: #ededea;
    border: 1px solid rgba(255, 255, 255, 0.16);
    box-shadow: none;
}

/* 发送验证码按钮 */
.send-code-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    height: 28px;
    padding: 0 12px;
    margin-right: 5px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: var(--radius-sm);
    color: rgba(237, 237, 234, 0.85);
    font-size: 12px;
    font-weight: 500;
    font-family: var(--font-sans);
    white-space: nowrap;
    cursor: pointer;
    transition: background var(--duration-fast) var(--ease-out),
                border-color var(--duration-fast) var(--ease-out),
                color var(--duration-fast) var(--ease-out);
    letter-spacing: 0;
}

.send-code-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.10);
    border-color: rgba(255, 255, 255, 0.24);
    color: #ffffff;
}

.send-code-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.35);
}

/* 重新获取状态：森林绿边框 */
.send-code-btn--resend {
    background: rgba(126, 178, 149, 0.10) !important;
    border-color: rgba(126, 178, 149, 0.38) !important;
    color: #7eb295 !important;
}

.send-code-btn--resend:hover:not(:disabled) {
    background: rgba(126, 178, 149, 0.18) !important;
    border-color: rgba(126, 178, 149, 0.55) !important;
    color: #a9ccb8 !important;
}

.countdown-text {
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.01em;
}

.resend-inner {
    display: flex;
    align-items: center;
    gap: 4px;
}
</style>
