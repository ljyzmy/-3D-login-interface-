# 3D 登录场景资源（绘画空间室内）

## 场景构成

| 文件 | 说明 |
|------|------|
| `models/painting-space.glb` | **唯一场景**：绘画空间室内（用户模型，约 68MB） |
| `draco/gltf/` | Draco 解码器（部分 GLB 压缩体需要） |

布局与室内 spawn 由 `front/src/components/login3d/loginAssets.js` 与 `loginBackdrop.js` 在加载后根据包围盒自动计算。

## 调参位置

| 常量 | 文件 | 作用 |
|------|------|------|
| `HOUSE_TARGET_WIDTH_M` | `loginAssets.js` | 模型水平缩放目标宽度（米） |
| `INTERIOR_WALL_DEPTH_RATIO` | `loginAssets.js` | 登录墙沿房间深度的位置（0=后墙，1=前墙） |
| `INTERIOR_CAMERA_WALL_DISTANCE_M` | `loginAssets.js` | 相机与登录墙的距离 |
| `INTERIOR_EYE_HEIGHT_M` | `loginAssets.js` | 眼高（相对模型地面） |
| `LOGIN_WALL_FORWARD_M` | `loginAssets.js` | 登录墙沿 +Z 前移（米） |
| `LOGIN_WALL_ROTATION_Y_DEG` | `loginAssets.js` | 登录墙绕 Y 轴旋转（度） |
| `LOGIN_WALL` / `LOGIN_CAMERA_SPAWN` | `loginAssets.js` | layout 计算失败时的 fallback |
| `LOGIN_HOUSE.rotation` | `loginAssets.js` | 模型整体 Y 轴旋转（朝向不对时微调） |

加载逻辑：`loginBackdrop.js`（单 GLB）→ `loginWorldEnvironment.js`（室内雾效、无雪景）→ `LoginRoom3D.vue`（`applyInteriorLayout` 对齐登录墙与相机）。

## 替换模型

1. 将新 `.glb` 覆盖 `models/painting-space.glb`（或改 `LOGIN_HOUSE.file`）
2. 刷新登录页，按上表调整 `INTERIOR_WALL_DEPTH_RATIO` 等直至登录面板贴在室内墙面上

## 体积与 Git

`painting-space.glb` 约 68MB，首次加载较慢。若需纳入版本库，建议使用 Git LFS。
