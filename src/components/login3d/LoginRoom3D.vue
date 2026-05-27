<template>
  <div class="login-room-root">
    <canvas
      ref="viewportRef"
      class="login-room-viewport"
      role="img"
      aria-label="3D 登录"
    />

    <LoginRoomOverlay
      :hidden="overlayHidden"
      :crosshair="pointerLocked"
      :hint-visible="interactionHintVisible"
      :loading="!sceneReady"
      :load-progress="loadProgress"
      :load-label="loadLabel"
      @enter="enterRoom"
    />

    <div class="staging-container">
      <canvas
        ref="loginCanvasRef"
        class="staging-canvas"
        :width="STAGING_W"
        :height="STAGING_H"
        layoutsubtree
      >
        <AuthFormStaging
          ref="formStagingRef"
          @paint="scheduleLoginPaint"
        />
      </canvas>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import * as THREE from "three";
import LoginRoomOverlay from "./LoginRoomOverlay.vue";
import AuthFormStaging from "./AuthFormStaging.vue";

import {
  makeStagingTexture,
  bindStagingPaint,
} from "@/composables/useHtmlInCanvasTexture";
import { useLoginWallInteraction } from "@/composables/useLoginWallInteraction";
import { createLoginWorldEnvironment } from "./loginWorldEnvironment";

const STAGING_W = 1600;
const STAGING_H = 900;
const LOGIN_PLANE_W = 2.4;
const LOGIN_PLANE_H = (LOGIN_PLANE_W * STAGING_H) / STAGING_W;

const viewportRef = ref(null);
const loginCanvasRef = ref(null);
const formStagingRef = ref(null);

const overlayHidden = ref(false);
const pointerLocked = ref(false);
const interactionHintVisible = ref(false);
const sceneReady = ref(false);
const loadProgress = ref(0);
const loadLabel = ref("正在加载场景…");

let scene;
let camera;
let renderer;
let loginMesh;
let loginStaging;
let unbindPaint = null;
let rafId = null;
let resizeObserver = null;
let prevTime = performance.now();
let hintInterval = null;
let worldEnv = null;

let paintRaf = 0;
let paintPending = false;

const euler = new THREE.Euler(0, 0, 0, "YXZ");
const moveSpeed = 3.0;
const lookSpeed = 0.002;
const keys = {};

let wallInteraction = null;

function scheduleLoginPaint() {
  if (paintPending) return;
  paintPending = true;
  paintRaf = requestAnimationFrame(() => {
    paintPending = false;
    loginCanvasRef.value?.requestPaint?.();
  });
}

function onStagingPainted() {
  loginStaging?.markDirty();
}

function enterRoom() {
  if (!sceneReady.value) return;
  viewportRef.value?.requestPointerLock();
}

function viewportSize() {
  const el = viewportRef.value;
  if (!el) return { w: 1, h: 1 };
  return { w: el.clientWidth || 1, h: el.clientHeight || 1 };
}

function updateMovement(dt) {
  if (document.pointerLockElement !== viewportRef.value) return;

  const forward = new THREE.Vector3(0, 0, -1);
  forward.applyQuaternion(camera.quaternion);
  forward.y = 0;
  forward.normalize();

  const right = new THREE.Vector3(1, 0, 0);
  right.applyQuaternion(camera.quaternion);
  right.y = 0;
  right.normalize();

  const velocity = new THREE.Vector3();
  if (keys.KeyW || keys.ArrowUp) velocity.add(forward);
  if (keys.KeyS || keys.ArrowDown) velocity.sub(forward);
  if (keys.KeyD || keys.ArrowRight) velocity.add(right);
  if (keys.KeyA || keys.ArrowLeft) velocity.sub(right);

  if (velocity.lengthSq() > 0) {
    velocity.normalize().multiplyScalar(moveSpeed * dt);
    camera.position.add(velocity);
  }

  worldEnv?.clampCamera(camera);
}

function animate() {
  rafId = requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - prevTime) / 1000, 0.1);
  prevTime = now;

  updateMovement(dt);
  worldEnv?.tick(now / 1000);
  loginStaging?.sync();
  renderer.render(scene, camera);
}

function buildRoom() {
  scene = new THREE.Scene();

  const { w, h } = viewportSize();
  camera = new THREE.PerspectiveCamera(70, w / h, 0.01, 200);
  camera.position.set(0, 1.7, 2.6);
  euler.set(0, 0, 0, "YXZ");
  camera.quaternion.setFromEuler(euler);

  renderer = new THREE.WebGLRenderer({
    canvas: viewportRef.value,
    antialias: true,
    alpha: false,
  });
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  loginStaging = makeStagingTexture(loginCanvasRef.value);
  loginMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(LOGIN_PLANE_W, LOGIN_PLANE_H),
    new THREE.MeshBasicMaterial({
      map: loginStaging.tex,
      transparent: true,
      alphaTest: 0.02,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  loginMesh.position.set(0, 1.65, 0);
  scene.add(loginMesh);
  loginStaging.markDirty();
}

let cleanupMovement;
let cleanupClick;
let cleanupWheel;
let onPointerLockChange;
let onMouseMove;
let onEscapeKey;

onMounted(async () => {
  await nextTick();

  const contentEl =
    formStagingRef.value?.contentRef?.value ||
    loginCanvasRef.value?.querySelector("#login-staging-content");

  if (contentEl && loginCanvasRef.value) {
    unbindPaint = bindStagingPaint(
      loginCanvasRef.value,
      contentEl,
      onStagingPainted,
    );
  }

  buildRoom();

  loadProgress.value = 0;
  loadLabel.value = "正在加载绘画空间…";
  try {
    worldEnv = await createLoginWorldEnvironment(scene, {
      onProgress: (loaded, total) => {
        loadLabel.value = "正在加载绘画空间…";
        loadProgress.value = Math.round((loaded / Math.max(total, 1)) * 95);
      },
    });
    worldEnv.applyInteriorLayout({
      loginMesh,
      camera,
      euler,
    });
    loadProgress.value = 100;
    loadLabel.value = "场景就绪";
    sceneReady.value = true;
  } catch (err) {
    console.error("[login3d] Environment failed:", err);
    loadLabel.value = "场景加载失败，请刷新重试";
    sceneReady.value = false;
  }

  wallInteraction = useLoginWallInteraction({
    viewport: viewportRef,
    loginMesh,
    stagingCanvas: loginCanvasRef.value,
    loginCanvas: loginCanvasRef.value,
    onRequestPaint: scheduleLoginPaint,
  });

  wallInteraction.setCamera(camera);
  cleanupMovement = wallInteraction.bindMovementKeys(keys);
  cleanupClick = wallInteraction.bindClick();
  cleanupWheel = wallInteraction.bindWheel();

  onPointerLockChange = () => {
    const locked = document.pointerLockElement === viewportRef.value;
    pointerLocked.value = locked;
    if (!wallInteraction.interactiveTarget.value) {
      overlayHidden.value = locked;
    }
    interactionHintVisible.value =
      wallInteraction.interactionHintVisible.value;
  };

  onMouseMove = (e) => {
    if (document.pointerLockElement !== viewportRef.value) return;
    euler.setFromQuaternion(camera.quaternion);
    euler.y -= e.movementX * lookSpeed;
    euler.x -= e.movementY * lookSpeed;
    euler.x = Math.max(
      -Math.PI / 2 + 0.05,
      Math.min(Math.PI / 2 - 0.05, euler.x),
    );
    camera.quaternion.setFromEuler(euler);
  };

  document.addEventListener("pointerlockchange", onPointerLockChange);
  document.addEventListener("mousemove", onMouseMove);

  onEscapeKey = (e) => {
    if (wallInteraction.interactiveTarget.value && e.key === "Escape") {
      wallInteraction.interactiveTarget.value.blur();
    }
  };
  document.addEventListener("keydown", onEscapeKey);

  resizeObserver = new ResizeObserver(() => {
    const { w, h } = viewportSize();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  resizeObserver.observe(viewportRef.value);

  hintInterval = setInterval(() => {
    if (wallInteraction) {
      interactionHintVisible.value =
        wallInteraction.interactionHintVisible.value;
    }
  }, 200);

  prevTime = performance.now();
  animate();
});

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
  if (paintRaf) cancelAnimationFrame(paintRaf);
  if (hintInterval) clearInterval(hintInterval);
  if (unbindPaint) unbindPaint();
  cleanupMovement?.();
  cleanupClick?.();
  cleanupWheel?.();
  if (onPointerLockChange) {
    document.removeEventListener("pointerlockchange", onPointerLockChange);
  }
  if (onMouseMove) document.removeEventListener("mousemove", onMouseMove);
  if (onEscapeKey) document.removeEventListener("keydown", onEscapeKey);
  resizeObserver?.disconnect();
  document.exitPointerLock?.();
  worldEnv?.dispose();
  worldEnv = null;
  loginMesh?.geometry?.dispose();
  loginMesh?.material?.dispose();
  loginStaging?.tex?.dispose();
  renderer?.dispose();
});
</script>

<style scoped>
.login-room-root {
  position: relative;
  width: 100%;
  min-height: 100vh;
  height: 100vh;
  background: #141018;
  overflow: hidden;
}

.login-room-viewport {
  display: block;
  width: 100%;
  height: 100%;
}

.staging-container {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 1px;
  height: 1px;
  overflow: hidden;
  pointer-events: none;
}

.staging-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 1600px;
  height: 900px;
}
</style>
