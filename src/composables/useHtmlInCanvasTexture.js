import * as THREE from "three";

/**
 * Mirror staging layoutsubtree canvas pixels into a regular canvas for Three.js.
 * Only uploads to GPU when markDirty() was called (avoids fullscreen flicker).
 */
export function makeStagingTexture(srcCanvas) {
  const mirror = document.createElement("canvas");
  mirror.width = srcCanvas.width;
  mirror.height = srcCanvas.height;
  const mctx = mirror.getContext("2d", { alpha: true });

  const tex = new THREE.CanvasTexture(mirror);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;

  let dirty = true;

  return {
    tex,
    mirror,
    markDirty() {
      dirty = true;
    },
    sync() {
      if (!dirty) return;
      dirty = false;
      mctx.clearRect(0, 0, mirror.width, mirror.height);
      mctx.drawImage(srcCanvas, 0, 0);
      tex.needsUpdate = true;
    },
  };
}

/**
 * Wire onpaint + drawElementImage for a layoutsubtree staging canvas.
 */
export function bindStagingPaint(stagingCanvas, contentEl, onAfterPaint) {
  const ctx = stagingCanvas.getContext("2d", { alpha: true });
  stagingCanvas.onpaint = () => {
    ctx.clearRect(0, 0, stagingCanvas.width, stagingCanvas.height);
    ctx.drawElementImage(contentEl, 0, 0);
    onAfterPaint?.();
  };
  stagingCanvas.requestPaint?.();
  return () => {
    stagingCanvas.onpaint = null;
  };
}
