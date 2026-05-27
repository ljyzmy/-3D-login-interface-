import { ref } from "vue";
import * as THREE from "three";

const MOVEMENT_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
]);

const INTERACTIVE_SELECTOR =
  "button, input, select, textarea, a, [data-wall-hit]";

/** 在 UV 对应像素处取面积最小的可交互元素（避免父级容器挡住子按钮） */
function findHitTarget(stagingCanvas, px, py) {
  const canvasRect = stagingCanvas.getBoundingClientRect();
  const candidates = stagingCanvas.querySelectorAll(INTERACTIVE_SELECTOR);
  let best = null;
  let bestArea = Infinity;

  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    const lx = r.left - canvasRect.left;
    const ly = r.top - canvasRect.top;
    if (px < lx || px >= lx + r.width || py < ly || py >= ly + r.height) {
      continue;
    }
    const area = r.width * r.height;
    if (area < bestArea) {
      bestArea = area;
      best = el;
    }
  }
  return best;
}

function activateButtonLike(target, onRequestPaint) {
  target.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, view: window }),
  );
  onRequestPaint?.();
}

export function useLoginWallInteraction({
  viewport,
  loginMesh,
  stagingCanvas,
  loginCanvas,
  onRequestPaint,
}) {
  const interactiveTarget = ref(null);
  const interactionHintVisible = ref(false);
  const raycaster = new THREE.Raycaster();

  function isMovementKey(code) {
    if (!MOVEMENT_KEYS.has(code)) return false;
    if (!interactiveTarget.value) return true;
    return code.startsWith("Arrow");
  }

  function updateInteractionHint() {
    interactionHintVisible.value = !!interactiveTarget.value;
  }

  /**
   * @returns {'button' | 'input' | null}
   */
  function focusFormElement(uv) {
    const w = stagingCanvas.clientWidth || stagingCanvas.width;
    const h = stagingCanvas.clientHeight || stagingCanvas.height;
    const px = uv.x * w;
    const py = (1 - uv.y) * h;

    const target = findHitTarget(stagingCanvas, px, py);
    if (!target) return null;

    const tag = target.tagName;
    if (tag === "BUTTON" || tag === "A") {
      activateButtonLike(target, onRequestPaint);
      return "button";
    }
    if (tag === "INPUT" && target.type === "checkbox") {
      target.checked = !target.checked;
      target.dispatchEvent(new Event("change", { bubbles: true }));
      onRequestPaint?.();
      return "button";
    }
    if (tag === "SELECT") {
      const sel = target;
      const count = sel.options.length;
      if (count > 0) {
        sel.selectedIndex = (sel.selectedIndex + 1) % count;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        onRequestPaint?.();
      }
      return "button";
    }

    target.focus({ preventScroll: true });
    interactiveTarget.value = target;
    updateInteractionHint();
    target.addEventListener(
      "blur",
      () => {
        if (interactiveTarget.value === target) {
          interactiveTarget.value = null;
        }
        updateInteractionHint();
      },
      { once: true },
    );
    return "input";
  }

  let cameraRef = null;

  function setCamera(camera) {
    cameraRef = camera;
  }

  function onViewportClick() {
    if (!cameraRef) return;
    const isLocked = document.pointerLockElement === viewport.value;
    if (!isLocked) return;

    raycaster.setFromCamera({ x: 0, y: 0 }, cameraRef);
    const hits = raycaster.intersectObjects([loginMesh], false);
    const hit = hits.length > 0 && hits[0].uv ? hits[0] : null;

    if (interactiveTarget.value) {
      if (hit) {
        const kind = focusFormElement(hit.uv);
        if (kind === "button") return;
        if (kind === "input") {
          updateInteractionHint();
          return;
        }
      }
      interactiveTarget.value.blur();
      interactiveTarget.value = null;
      updateInteractionHint();
      return;
    }

    if (!hit) return;
    const kind = focusFormElement(hit.uv);
    if (kind === "input") updateInteractionHint();
  }

  function onKeyDown(e) {
    if (interactiveTarget.value && e.key === "Escape") {
      interactiveTarget.value.blur();
    }
    if (isMovementKey(e.code)) {
      return { consumeForMovement: true, code: e.code };
    }
    return { consumeForMovement: false };
  }

  function bindMovementKeys(keys) {
    const onKeyDown = (e) => {
      if (isMovementKey(e.code)) keys[e.code] = true;
    };
    const onKeyUp = (e) => {
      if (isMovementKey(e.code)) keys[e.code] = false;
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }

  function bindClick() {
    viewport.value?.addEventListener("click", onViewportClick);
    return () => viewport.value?.removeEventListener("click", onViewportClick);
  }

  function getLoginPlaneHit() {
    if (!cameraRef) return null;
    const isLocked = document.pointerLockElement === viewport.value;
    if (!isLocked) return null;
    raycaster.setFromCamera({ x: 0, y: 0 }, cameraRef);
    const hits = raycaster.intersectObjects([loginMesh], false);
    return hits.length > 0 && hits[0].uv ? hits[0] : null;
  }

  function findScrollableCard() {
    const scrollEl = stagingCanvas?.querySelector?.("[data-wall-scroll]");
    if (scrollEl && scrollEl.scrollHeight > scrollEl.clientHeight + 1) {
      return scrollEl;
    }
    const card = stagingCanvas?.querySelector?.(".login-card");
    if (card && card.scrollHeight > card.clientHeight + 1) {
      return card;
    }
    return scrollEl ?? card ?? null;
  }

  function onViewportWheel(e) {
    const hit = getLoginPlaneHit();
    if (!hit && !interactiveTarget.value) return;

    const scrollEl = findScrollableCard();
    if (!scrollEl) return;

    const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
    if (maxScroll <= 0) return;

    scrollEl.scrollTop = Math.max(
      0,
      Math.min(scrollEl.scrollTop + e.deltaY, maxScroll),
    );
    e.preventDefault();
    onRequestPaint?.();
  }

  function bindWheel() {
    const el = viewport.value;
    if (!el) return () => {};
    el.addEventListener("wheel", onViewportWheel, { passive: false });
    return () => el.removeEventListener("wheel", onViewportWheel);
  }

  return {
    interactiveTarget,
    interactionHintVisible,
    isMovementKey,
    setCamera,
    bindMovementKeys,
    bindClick,
    bindWheel,
    onViewportClick,
    updateInteractionHint,
  };
}
