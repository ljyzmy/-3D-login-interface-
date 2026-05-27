import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";
import legacy from "@vitejs/plugin-legacy";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(() => {
  return {
    plugins: [
      tailwindcss(),
      vue(),
      vueDevTools(),
      legacy({
        targets: [
          "defaults",
          "not IE 11",
          "Chrome >= 60",
          "Firefox >= 60",
          "Safari >= 12",
          "Edge >= 79",
        ],
        modernPolyfills: true,
        renderLegacyChunks: true,
      }),
    ],
    define: {
      global: "globalThis",
      "process.env": {},
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      target: ["es2015", "edge88", "firefox78", "chrome87", "safari14"],
      cssTarget: "chrome80",
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: false,
          drop_debugger: true,
        },
      },
      rollupOptions: {
        output: {
          manualChunks: {
            "vue-vendor": ["vue", "vue-router", "pinia"],
            "element-plus": ["element-plus"],
          },
        },
      },
    },
    server: {
      // 与原 front 项目区分端口，避免冲突
      port: 3001,
      proxy: {
        "/api": {
          target: "http://localhost:8080",
          changeOrigin: true,
          timeout: 600000,
        },
      },
    },
  };
});
