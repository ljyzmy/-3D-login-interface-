// 修复浏览器兼容性：添加 global 和 globalThis polyfill
if (typeof globalThis === 'undefined') {
  window.globalThis = window
}
if (typeof global === 'undefined') {
  window.global = window.globalThis || window
}

// 忽略浏览器扩展相关的无害错误
window.addEventListener('error', (event) => {
  const errorMessage = event.message || ''
  if (errorMessage.includes('runtime.lastError') ||
      errorMessage.includes('message port closed') ||
      errorMessage.includes('Extension context invalidated')) {
    event.preventDefault()
    return false
  }
}, true)

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason?.message || event.reason || ''
  const reasonStr = String(reason)
  if (reasonStr.includes('runtime.lastError') ||
      reasonStr.includes('message port closed') ||
      reasonStr.includes('Extension context invalidated')) {
    event.preventDefault()
  }
})

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import App from './App.vue'
import router from './router'
import './assets/main.css'

function checkBrowserCompatibility() {
  if (typeof Promise === 'undefined' || typeof Symbol === 'undefined') {
    const errorMsg = '您的浏览器版本过低，请升级到最新版本。建议使用 Chrome、Edge、Firefox 或 Safari。'
    document.getElementById('app').innerHTML = `
      <div style="text-align: center; padding: 50px; font-family: 'Inter', 'PingFang SC', sans-serif; font-size: 15px; color: #111111;">
        <h2 style="font-family: 'Source Serif 4', Georgia, serif; font-weight: 600; color: #a94438;">浏览器不兼容</h2>
        <p>${errorMsg}</p>
        <p style="margin-top: 20px;">
          <a href="https://www.google.com/chrome/" target="_blank" style="color: #111111; text-decoration: underline; text-underline-offset: 3px;">下载 Chrome</a> |
          <a href="https://www.microsoft.com/edge" target="_blank" style="color: #111111; text-decoration: underline; text-underline-offset: 3px;">下载 Edge</a> |
          <a href="https://www.mozilla.org/firefox/" target="_blank" style="color: #111111; text-decoration: underline; text-underline-offset: 3px;">下载 Firefox</a>
        </p>
      </div>
    `
    return false
  }
  return true
}

function initApp() {
  try {
    if (!checkBrowserCompatibility()) {
      return
    }

    const app = createApp(App)

    app.use(createPinia())
    app.use(router)
    app.use(ElementPlus)

    for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
      app.component(key, component)
    }

    const appElement = document.getElementById('app')
    if (!appElement) {
      console.error('找不到 #app 元素')
      return
    }

    app.mount('#app')
  } catch (error) {
    console.error('应用初始化失败:', error)
    const appElement = document.getElementById('app')
    if (appElement) {
      appElement.innerHTML = `
        <div style="text-align: center; padding: 50px; font-family: 'Inter', 'PingFang SC', sans-serif; font-size: 15px; color: #111111;">
          <h2 style="font-family: 'Source Serif 4', Georgia, serif; font-weight: 600; color: #a94438;">应用加载失败</h2>
          <p>${error.message || '未知错误'}</p>
          <p style="margin-top: 20px;">
            <button onclick="location.reload()" style="padding: 9px 18px; font-family: inherit; font-size: 14px; font-weight: 500; cursor: pointer; background: #111111; color: #ffffff; border: 1px solid #111111; border-radius: 6px;">
              刷新页面
            </button>
          </p>
        </div>
      `
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp)
} else {
  initApp()
}
