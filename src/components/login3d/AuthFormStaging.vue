<template>
  <div
    id="login-staging-content"
    ref="contentRef"
    class="monitor-screen"
    @input="onPaint"
    @change="onPaint"
  >
    <div class="auth-panel">
      <LoginFormStaging @paint="onPaint" />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import LoginFormStaging from "./LoginFormStaging.vue";

const emit = defineEmits(["paint"]);

const contentRef = ref(null);

function onPaint() {
  emit("paint");
}

defineExpose({ contentRef });
</script>

<style scoped>
@import "./wall-form.css";
</style>
