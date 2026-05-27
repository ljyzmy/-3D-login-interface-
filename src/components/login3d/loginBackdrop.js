import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import {
  MODELS_PATH,
  DRACO_PATH,
  LOGIN_HOUSE,
  LOGIN_WALL,
  LOGIN_CAMERA_SPAWN,
  HOUSE_TARGET_WIDTH_M,
  INTERIOR_WALL_DEPTH_RATIO,
  INTERIOR_CAMERA_WALL_DISTANCE_M,
  INTERIOR_EYE_HEIGHT_M,
  LOGIN_WALL_FORWARD_M,
  LOGIN_WALL_ROTATION_Y_DEG,
} from "./loginAssets.js";

let gltfLoader;
let dracoLoader;

function getLoader() {
  if (!gltfLoader) {
    dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_PATH);
    gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);
  }
  return gltfLoader;
}

function enhanceMaterials(root) {
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    o.castShadow = true;
    o.receiveShadow = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
      if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
        m.envMapIntensity = 0.65;
        m.roughness = Math.min(m.roughness ?? 0.8, 0.9);
        const em = m.emissive?.getHex?.() ?? 0;
        if (em === 0) {
          m.emissive = new THREE.Color(0x2a2218);
          m.emissiveIntensity = 0.08;
        } else {
          m.emissiveIntensity = Math.max(m.emissiveIntensity ?? 0, 0.12);
        }
      }
    }
  });
}

function groundModel(root) {
  const box = new THREE.Box3().setFromObject(root);
  root.position.y -= box.min.y;
}

function centerModelXZ(root) {
  const box = new THREE.Box3().setFromObject(root);
  const cx = (box.min.x + box.max.x) / 2;
  const cz = (box.min.z + box.max.z) / 2;
  root.position.x -= cx;
  root.position.z -= cz;
}

/**
 * 居中、贴地，并按 targetWidth 或 HOUSE_TARGET_WIDTH_M 缩放。
 * @returns {THREE.Box3} 变换后的包围盒
 */
export function fitHouseToScene(root, cfg = LOGIN_HOUSE) {
  centerModelXZ(root);
  groundModel(root);

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);
  const targetW = cfg.targetWidth ?? HOUSE_TARGET_WIDTH_M;
  const horizontal = Math.max(size.x, size.z) || 1;
  if (targetW > 0 && Math.abs(horizontal - targetW) > 0.01) {
    root.scale.multiplyScalar(targetW / horizontal);
    centerModelXZ(root);
    groundModel(root);
  }

  return new THREE.Box3().setFromObject(root);
}

/**
 * @param {THREE.Box3} bbox
 * @returns {{
 *   wallPosition: [number, number, number],
 *   wallRotation: [number, number, number],
 *   cameraPosition: [number, number, number],
 *   cameraLookAt: [number, number, number],
 *   moveBounds: { minX: number, maxX: number, minZ: number, maxZ: number, floorY: number, eyeY: number },
 * }}
 */
export function computeInteriorLayout(bbox) {
  const depth = bbox.max.z - bbox.min.z;
  const wallZ =
    bbox.min.z +
    depth * INTERIOR_WALL_DEPTH_RATIO +
    LOGIN_WALL_FORWARD_M;
  const eyeY = bbox.min.y + INTERIOR_EYE_HEIGHT_M;
  const rotY = (LOGIN_WALL_ROTATION_Y_DEG * Math.PI) / 180;
  const dist = INTERIOR_CAMERA_WALL_DISTANCE_M;

  const wallPosition = [0, eyeY, wallZ];
  const cameraPosition = [
    dist * Math.sin(rotY),
    eyeY + 0.05,
    wallZ + dist * Math.cos(rotY),
  ];
  const cameraLookAt = [0, eyeY, wallZ];
  const margin = 0.3;

  return {
    wallPosition,
    wallRotation: [0, rotY, 0],
    cameraPosition,
    cameraLookAt,
    moveBounds: {
      minX: bbox.min.x + margin,
      maxX: bbox.max.x - margin,
      minZ: bbox.min.z + margin,
      maxZ: bbox.max.z - margin,
      floorY: bbox.min.y,
      eyeY,
    },
  };
}

function loadGlb(file) {
  const url = `${MODELS_PATH}/${file}`;
  return new Promise((resolve, reject) => {
    getLoader().load(url, (gltf) => resolve(gltf.scene), undefined, reject);
  });
}

function placeHouse(cfg, scene) {
  enhanceMaterials(scene);
  const bbox = fitHouseToScene(scene, cfg);

  const pivot = new THREE.Group();
  pivot.name = cfg.id;
  pivot.add(scene);
  pivot.position.set(...cfg.position);
  if (cfg.rotation?.length === 3) {
    pivot.rotation.set(...cfg.rotation);
  }

  const layout = computeInteriorLayout(bbox);
  return { pivot, layout, bbox };
}

function addInteriorLights(parent, bbox) {
  const lights = [];
  const center = new THREE.Vector3();
  bbox.getCenter(center);
  const size = new THREE.Vector3();
  bbox.getSize(size);
  const span = Math.max(size.x, size.y, size.z, 4);

  const hemi = new THREE.HemisphereLight(0xfff0e0, 0x3a3548, 0.55);
  parent.add(hemi);
  lights.push(hemi);

  const key = new THREE.DirectionalLight(0xffe8d0, 0.72);
  key.position.set(center.x + span * 0.3, center.y + span * 0.8, center.z + span * 0.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = span * 3;
  const s = span * 0.85;
  key.shadow.camera.left = -s;
  key.shadow.camera.right = s;
  key.shadow.camera.top = s;
  key.shadow.camera.bottom = -s;
  parent.add(key);
  lights.push(key);

  const fill = new THREE.DirectionalLight(0xc8d0f0, 0.22);
  fill.position.set(center.x - span * 0.4, center.y + span * 0.3, center.z);
  parent.add(fill);

  const ceiling = new THREE.PointLight(0xfff4e8, 0.9, span * 2.5);
  ceiling.position.set(center.x, bbox.max.y - size.y * 0.08, center.z);
  parent.add(ceiling);
  lights.push(ceiling);

  const warm = new THREE.PointLight(0xffc8a0, 0.45, span * 1.8);
  warm.position.set(
    center.x + size.x * 0.15,
    eyeHeightFromBbox(bbox),
    center.z + size.z * 0.1,
  );
  parent.add(warm);
  lights.push(warm);

  return lights;
}

function eyeHeightFromBbox(bbox) {
  return bbox.min.y + INTERIOR_EYE_HEIGHT_M;
}

/**
 * 加载绘画空间室内模型。
 * @param {THREE.Object3D} parent
 */
export async function loadLoginBackdrop(parent, options = {}) {
  options.onProgress?.(0, 1);

  const group = new THREE.Group();
  group.name = "loginBackdrop";

  const cfg = LOGIN_HOUSE;
  const houseScene = await loadGlb(cfg.file);
  options.onProgress?.(1, 1);

  const { pivot, layout, bbox } = placeHouse(cfg, houseScene);
  pivot.name = "paintingSpaceHouse";
  group.add(pivot);

  const lights = addInteriorLights(group, bbox);
  parent.add(group);

  return { group, lights, layout, pivot, bbox };
}

export function fallbackInteriorLayout() {
  return {
    wallPosition: [...LOGIN_WALL.position],
    wallRotation: [...LOGIN_WALL.rotation],
    cameraPosition: [...LOGIN_CAMERA_SPAWN.position],
    cameraLookAt: [...LOGIN_CAMERA_SPAWN.lookAt],
    moveBounds: {
      minX: -8,
      maxX: 8,
      minZ: -8,
      maxZ: 8,
      floorY: 0,
      eyeY: INTERIOR_EYE_HEIGHT_M,
    },
  };
}

export function disposeLoginBackdrop(group, lights) {
  for (const l of lights || []) {
    l.parent?.remove(l);
    l.dispose?.();
  }
  if (!group) return;
  group.parent?.remove(group);
  group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        m.map?.dispose?.();
        m.dispose?.();
      });
    }
  });
}
