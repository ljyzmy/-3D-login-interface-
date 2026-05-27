export const ASSETS_BASE = "/assets/login";
export const MODELS_PATH = `${ASSETS_BASE}/models`;
export const DRACO_PATH = `${ASSETS_BASE}/draco/gltf/`;

/** 未指定 targetWidth 时，水平最大边缩放到该值（米） */
export const HOUSE_TARGET_WIDTH_M = 22;

/** 登录墙沿房间深度方向的位置比例（0=后墙 min.z，1=前墙 max.z） */
export const INTERIOR_WALL_DEPTH_RATIO = 0.35;

/** 相机站在登录墙前方的距离（米） */
export const INTERIOR_CAMERA_WALL_DISTANCE_M = 2.2;

/** 眼高（相对模型地面 bbox.min.y） */
export const INTERIOR_EYE_HEIGHT_M = 1.65;

/** 登录墙沿 +Z 前移（米，朝房间前方/相机侧） */
export const LOGIN_WALL_FORWARD_M = 5.5;

/** 登录墙绕 Y 轴旋转（度） */
export const LOGIN_WALL_ROTATION_Y_DEG = 80;

/**
 * @typedef {Object} LoginHouseConfig
 * @property {string} id
 * @property {string} file
 * @property {[number, number, number]} position
 * @property {[number, number, number]} rotation
 * @property {number | null} [targetWidth]
 */

/** @type {LoginHouseConfig} */
export const LOGIN_HOUSE = {
  id: "paintingSpace",
  file: "painting-space.glb",
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  targetWidth: null,
};

const _wallRotY = (LOGIN_WALL_ROTATION_Y_DEG * Math.PI) / 180;
const _wallZ = LOGIN_WALL_FORWARD_M;
const _camDist = INTERIOR_CAMERA_WALL_DISTANCE_M;

/** 登录墙 fallback（layout 计算失败时使用） */
export const LOGIN_WALL = {
  position: [0, INTERIOR_EYE_HEIGHT_M, _wallZ],
  rotation: [0, _wallRotY, 0],
};

/** 相机初始位 fallback */
export const LOGIN_CAMERA_SPAWN = {
  position: [
    _camDist * Math.sin(_wallRotY),
    INTERIOR_EYE_HEIGHT_M + 0.05,
    _wallZ + _camDist * Math.cos(_wallRotY),
  ],
  lookAt: [0, INTERIOR_EYE_HEIGHT_M, _wallZ],
};
