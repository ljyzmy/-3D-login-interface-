# Crowd Detection · 登录前端

独立 Vue 3 登录子项目，从主应用 `front` 中摘取登录界面，支持 **3D 室内墙面登录** 与 **2D 经典登录** 双模式，并提供账号密码、邮箱验证码、手机验证码三种登录方式。

## 界面预览

### 3D 登录（HTML-in-Canvas + Three.js）

在支持 HTML-in-Canvas 的 Chromium 147+ 浏览器中，登录表单渲染于 3D 室内场景墙面。

![3D 室内墙面登录](./docs/images/login-3d.png)

### 2D 登录（自动降级）

浏览器不支持或未开启实验特性时，自动切换为 2D 霓虹风格登录面板。

![2D 经典登录](./docs/images/login-2d.png)

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3、Vue Router 4、Pinia |
| UI | Element Plus |
| 3D | Three.js、GLTF/Draco |
| 构建 | Vite 7、Tailwind CSS 4 |
| 请求 | Axios（`/api` 代理至后端） |

## 功能说明

- **三种登录方式**：用户名密码、邮箱验证码、手机验证码
- **双 UI 模式**：3D 墙面 / 2D 面板，按浏览器能力自动选择
- **登录成功行为**：将 `token`、`user`、`roles`、`profileCompleted` 写入 `localStorage`，页面停留当前登录页并提示成功（不跳转主应用）
- **开发端口**：`3001`（避免与主应用 `3000` 冲突）

## 环境要求

- **Node.js**：`^20.19.0` 或 `>=22.12.0`
- **后端 API**：默认 `http://localhost:8080`（通过 Vite 代理 `/api`）
- **3D 模式浏览器**：Chrome Canary、Brave 等 Chromium **147+**

## 3D 模式：开启 HTML-in-Canvas

3D 墙面登录依赖浏览器实验特性 **HTML-in-Canvas**，需手动开启：

1. 在地址栏打开 `chrome://flags/#canvas-draw-element`（Edge 为 `edge://flags/#canvas-draw-element`）
2. 找到 **HTML-in-Canvas**，设置为 **Enabled（已启用）**
3. 点击浏览器底部的 **Relaunch（重新启动）** 后重新打开登录页

![开启 HTML-in-Canvas 实验特性](./docs/images/chrome-html-in-canvas-flag.png)

> 未开启时，页面顶部会提示「当前为 2D 登录模式」，并自动使用 2D 界面，功能不受影响。

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:3001）
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

浏览器访问：**http://localhost:3001/login**

## 3D 场景资源（可选）

3D 室内场景需要 GLB 模型文件，路径为：

```
public/assets/login/models/painting-space.glb
```

该文件约 **68MB**，可能未随仓库提交。若本地有该模型，请从主项目 `front` 复制到上述路径；否则 3D 场景无法加载，**2D 登录仍可正常使用**。

Draco 解码器等资源已包含在 `public/assets/login/draco/` 中。

## 项目结构

```
├── docs/images/          # README 截图（GitHub 可直接展示）
├── public/assets/login/  # 3D 场景静态资源
├── src/
│   ├── api/              # Axios + authApi
│   ├── assets/           # 全局样式（base.css / main.css）
│   ├── components/
│   │   ├── login/        # 2D 登录面板
│   │   └── login3d/      # 3D 登录场景
│   ├── composables/      # useLoginAuth 等
│   ├── router/           # 仅 /login 路由
│   ├── stores/           # Pinia auth
│   ├── utils/
│   └── views/Login.vue   # 登录页入口
├── index.html
├── package.json
└── vite.config.js
```

## API 说明

开发环境下，请求前缀 `/api` 会代理到 `http://localhost:8080`：

| 接口 | 方法 | 说明 |
|------|------|------|
| `/auth/login` | POST | 用户名密码登录 |
| `/auth/email/send` | POST | 发送邮箱验证码 |
| `/auth/email/login` | POST | 邮箱验证码登录 |
| `/auth/phone/send` | POST | 发送手机验证码 |
| `/auth/phone/login` | POST | 手机验证码登录 |

登录成功后，凭证保存在浏览器 `localStorage`：

- `token`
- `user`（JSON）
- `roles`（JSON）
- `profileCompleted`

## 常见问题

**Q：为什么一直是 2D 模式？**  
A：请确认浏览器为 Chromium 147+，且已按上文开启 HTML-in-Canvas 并重启浏览器。

**Q：3D 场景黑屏或加载失败？**  
A：检查 `public/assets/login/models/painting-space.glb` 是否存在；缺失时请从主项目复制。

**Q：登录接口 404 / 网络错误？**  
A：确认后端服务已在 `8080` 端口运行，且 Vite 开发服务器已启动。

## 许可证

私有项目，未经授权请勿分发。
