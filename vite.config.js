import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// ตั้งค่า base path สำหรับ GitHub Pages
// ถ้า deploy ที่ https://<user>.github.io/<repo-name>/  ให้ตั้งเป็น '/<repo-name>/'
// ถ้า deploy ที่ root (เช่น custom domain หรือ <user>.github.io เอง) ให้ตั้งเป็น '/'
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/hospital-flea-market/',
  build: {
    outDir: 'dist',
  },
});
