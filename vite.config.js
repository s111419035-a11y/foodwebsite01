import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 讓網站放到 GitHub Pages 的子路徑也能正常載入
export default defineConfig({
  plugins: [react()],
  base: './',
})
