import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // 核心配置：将@映射到src目录
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
