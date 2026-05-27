<template>
  <div
    id="login-room-overlay"
    class="room-overlay"
    :class="{ 'room-overlay--hidden': hidden }"
    @click="onOverlayClick"
  >
    <div class="room-overlay__sky" aria-hidden="true" />
    <div class="room-overlay__content">
      <p class="room-overlay__eyebrow"></p>
      <h1>{{ title }}</h1>
      <p class="room-overlay__sub">
        {{ subtitle }}
      </p>
      <div v-if="loading" class="room-overlay__load">
        <div class="room-overlay__load-bar">
          <div
            class="room-overlay__load-fill"
            :style="{ width: `${loadProgress}%` }"
          />
        </div>
        <p class="room-overlay__load-text">{{ loadLabel }}</p>
      </div>
      <template v-else>
        <div class="room-overlay__keys">
          <span><kbd>W A S D</kbd> 移动</span>
          <span><kbd>鼠标</kbd> 环视</span>
          <span><kbd>点击</kbd> {{ clickHint }}</span>
          <span><kbd>ESC</kbd> 退出</span>
        </div>
        <button type="button" class="room-overlay__btn">{{ enterLabel }}</button>
      </template>
    </div>
  </div>

  <div
    id="login-crosshair"
    class="room-crosshair"
    :class="{ 'room-crosshair--on': crosshair }"
  />

  <div
    id="login-interaction-hint"
    class="room-hint"
    :class="{ 'room-hint--on': hintVisible }"
  >
    正在输入 — 滚轮可滚动表单，方向键可移动，点击空白处退出
  </div>
</template>

<script setup>
const props = defineProps({
  hidden: { type: Boolean, default: false },
  crosshair: { type: Boolean, default: false },
  hintVisible: { type: Boolean, default: false },
  loading: { type: Boolean, default: true },
  loadProgress: { type: Number, default: 0 },
  loadLabel: { type: String, default: "正在加载场景…" },
  title: { type: String, default: "登录大厅" },
  subtitle: {
    type: String,
    default: "WASD 漫游，鼠标环视街景与海面。",
  },
  clickHint: { type: String, default: "登录" },
  enterLabel: { type: String, default: "进入场景" },
});
const emit = defineEmits(["enter"]);

function onOverlayClick() {
  if (!props.loading) emit("enter");
}
</script>

<style scoped>
.room-overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.45s ease;
  text-align: center;
  padding: 24px;
  overflow: hidden;
  background: rgba(12, 20, 36, 0.72);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.room-overlay--hidden {
  opacity: 0;
  pointer-events: none;
}

.room-overlay__sky {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    #3d4a6e 0%,
    #6a8ab8 38%,
    #c9784a 72%,
    rgba(61, 74, 82, 0.95) 100%
  );
  opacity: 0.55;
  pointer-events: none;
}

.room-overlay__content {
  position: relative;
  z-index: 1;
  max-width: 480px;
}

.room-overlay__eyebrow {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #e8a060;
  margin: 0 0 0.5rem;
}

.room-overlay h1 {
  font-size: 1.55rem;
  font-weight: 800;
  color: #f5f0ea;
  margin: 0 0 0.55rem;
  letter-spacing: 0.03em;
}

.room-overlay__sub {
  font-size: 0.86rem;
  color: rgba(245, 240, 234, 0.72);
  line-height: 1.55;
  margin: 0 0 1.6rem;
}

.room-overlay__load {
  width: min(320px, 90vw);
  margin: 0 auto 0.5rem;
}

.room-overlay__load-bar {
  height: 5px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 0.65rem;
}

.room-overlay__load-fill {
  height: 100%;
  background: linear-gradient(90deg, #2d7aaa, #e8a060);
  border-radius: 999px;
  transition: width 0.25s ease;
}

.room-overlay__load-text {
  font-size: 0.78rem;
  color: rgba(245, 240, 234, 0.55);
  margin: 0;
}

.room-overlay__keys {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem 1.1rem;
  justify-content: center;
  font-size: 0.76rem;
  color: rgba(245, 240, 234, 0.55);
  margin-bottom: 1.5rem;
}

.room-overlay__keys kbd {
  padding: 0.18rem 0.5rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 210, 170, 0.2);
  border-radius: 5px;
  font-size: 0.68rem;
  margin-right: 0.3rem;
  color: #f5f0ea;
}

.room-overlay__btn {
  padding: 0.72rem 2rem;
  background: linear-gradient(135deg, #c9784a, #e8a060);
  color: #1a1428;
  border: 1px solid rgba(255, 220, 180, 0.3);
  border-radius: 10px;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 24px rgba(201, 120, 74, 0.35);
  transition:
    filter 0.15s,
    transform 0.12s;
}

.room-overlay__btn:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.room-crosshair {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  background: rgba(232, 160, 96, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 50%;
  z-index: 5;
  pointer-events: none;
  display: none;
  box-shadow: 0 0 8px rgba(232, 160, 96, 0.5);
}

.room-crosshair--on {
  display: block;
}

.room-hint {
  position: absolute;
  bottom: 1.25rem;
  left: 50%;
  transform: translateX(-50%);
  padding: 0.5rem 1.1rem;
  background: rgba(16, 26, 44, 0.55);
  border: 1px solid rgba(232, 160, 96, 0.35);
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 600;
  color: #f5f0ea;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 8;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
}

.room-hint--on {
  opacity: 1;
}
</style>
