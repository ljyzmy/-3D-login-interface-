import * as THREE from "three";
import { loadLoginBackdrop, disposeLoginBackdrop } from "./loginBackdrop.js";

const INTERIOR_BACKGROUND = 0x141018;
const INTERIOR_FOG = 0x1a1520;

/**
 * @param {THREE.Scene} scene
 * @param {{ onProgress?: (loaded: number, total: number, phase?: string) => void }} [options]
 */
export async function createLoginWorldEnvironment(scene, options = {}) {
  const group = new THREE.Group();
  group.name = "loginWorld";
  scene.add(group);

  scene.background = new THREE.Color(INTERIOR_BACKGROUND);
  scene.fog = new THREE.Fog(INTERIOR_FOG, 8, 35);

  const hemi = new THREE.HemisphereLight(0xfff0e0, 0x2a2838, 0.35);
  group.add(hemi);

  let backdrop = null;
  let backdropLights = [];
  let interiorLayout = null;

  backdrop = await loadLoginBackdrop(group, {
    onProgress: (loaded, total) => {
      options.onProgress?.(loaded, total, "backdrop");
    },
  });
  backdropLights = backdrop.lights;
  interiorLayout = backdrop.layout;

  function clampCamera(camera) {
    const b = interiorLayout?.moveBounds;
    if (!b) return;
    const p = camera.position;
    p.x = Math.max(b.minX, Math.min(b.maxX, p.x));
    p.z = Math.max(b.minZ, Math.min(b.maxZ, p.z));
    p.y = b.eyeY;
  }

  /**
   * @param {{ loginMesh?: THREE.Mesh, camera?: THREE.Camera, euler?: THREE.Euler }} targets
   */
  function applyInteriorLayout(targets = {}) {
    const layout = interiorLayout;
    if (!layout) return;

    const { loginMesh, camera, euler } = targets;

    if (loginMesh) {
      loginMesh.position.set(...layout.wallPosition);
      loginMesh.rotation.set(...layout.wallRotation);
    }

    if (camera) {
      camera.position.set(...layout.cameraPosition);
      camera.lookAt(
        layout.cameraLookAt[0],
        layout.cameraLookAt[1],
        layout.cameraLookAt[2],
      );
      if (euler) {
        euler.setFromQuaternion(camera.quaternion, "YXZ");
      }
    }
  }

  return {
    group,
    interiorLayout,
    clampCamera,
    applyInteriorLayout,
    tick() {},
    dispose() {
      disposeLoginBackdrop(backdrop?.group, backdropLights);
      scene.remove(group);
      scene.background = null;
      scene.fog = null;
    },
  };
}
