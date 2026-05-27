<template>
  <div class="login-root">
    <div v-if="!hicSupported" class="hic-fallback-banner">
      <strong>当前为 2D 登录模式。</strong>
      3D 墙面交互登录需使用 Chrome Canary 或 Brave（Chromium 147+），并在
      <code>chrome://flags/#canvas-draw-element</code>
      中启用 <code>HTML-in-Canvas</code> 后点击页面底部 <strong>Relaunch</strong> 重启浏览器。
      <a
        href="https://html-in-canvas.dev/demos/3d-room-live-content/"
        target="_blank"
        rel="noopener noreferrer"
        >查看演示说明</a
      >
    </div>

    <LoginRoom3D v-if="hicSupported" />
    <LoginClassicPanel v-else />
  </div>
</template>

<script setup>
import { ref, onMounted, defineAsyncComponent } from "vue";
import { isHtmlInCanvasSupported } from "@/utils/htmlInCanvasSupport";
import LoginClassicPanel from "@/components/login/LoginClassicPanel.vue";

const LoginRoom3D = defineAsyncComponent(
  () => import("@/components/login3d/LoginRoom3D.vue"),
);

const hicSupported = ref(isHtmlInCanvasSupported());

onMounted(() => {
  hicSupported.value = isHtmlInCanvasSupported();
  if (import.meta.env.DEV) {
    import("@/utils/htmlInCanvasSupport").then((m) => {
      console.info("[Login] HTML-in-Canvas:", m.getHtmlInCanvasSupportDebug());
    });
  }
});
</script>

<style scoped>
.login-root {
  min-height: 100vh;
  position: relative;
}

.hic-fallback-banner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding: 10px 16px;
  background: rgba(15, 8, 28, 0.95);
  border-bottom: 1px solid rgba(108, 65, 240, 0.4);
  color: rgba(237, 237, 234, 0.85);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
}

.hic-fallback-banner code {
  font-size: 11px;
  color: #a78bfa;
}

.hic-fallback-banner a {
  color: #7eb295;
  margin-left: 6px;
}
</style>
