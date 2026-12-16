import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// base: './' 讓網站放到 GitHub Pages 的子路徑也能正常載入
export default defineConfig({
  plugins: [
    react(),
    // PWA：可以「加到主畫面」像 App 一樣打開，沒網路時也能開啟
    VitePWA({
      registerType: 'autoUpdate', // 有新版本時自動更新
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: '北教大美食地圖',
        short_name: '美食地圖',
        description: '國北教大周邊 100 多家店，一張地圖找齊；讓天使豬和惡魔豬幫你決定吃什麼',
        lang: 'zh-Hant',
        start_url: './',
        scope: './',
        display: 'standalone', // 打開時不顯示瀏覽器網址列
        background_color: '#FFF8E7',
        theme_color: '#FFC83D',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 網站本身的檔案全部先存起來（離線也能開）
        globPatterns: ['**/*.{js,css,html,webp,png,svg}'],
        // 期中版和舊網址轉址頁不要被 PWA 換成首頁
        navigateFallbackDenylist: [/\/midterm\//, /\/(map|oracle|rank|404)\.html$/],
        runtimeCaching: [
          {
            // Google 字型：存起來就不用每次下載
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            // 地圖圖磚：先用存過的，背景再更新；離線時看過的區域還看得到
            urlPattern: /^https:\/\/tile\.openstreetmap\.org\/.*/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'map-tiles',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
  base: './',
})
