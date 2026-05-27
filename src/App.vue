<script setup>
</script>

<template>
  <router-view />
</template>

<style>
/* ========================================
   APP ROOT — 基础 Reset
   全局设计规范由 base.css 和 main.css 提供
   ======================================== */

*, *::before, *::after {
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
}

/* ---- 全局动画工具类 ---- */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.spin { animation: spin 1s linear infinite; }

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
.fade-in-up {
  animation: fadeInUp 0.3s var(--ease-smooth) both;
}
</style>
