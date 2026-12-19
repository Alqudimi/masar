import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const webRoot = dirname(fileURLToPath(import.meta.url));

/**
 * إعدادات Vite — PWA كاملة الأهلية مع تخزين مؤقت ذكي:
 * الاستجابات القديمة تُعرض فورًا ثم تُحدّث في الخلفية (Stale-While-Revalidate)
 * حتى يعمل المرشد دون اتصال — وهو جوهر التجربة في شبكات اليمن المتقطعة.
 *
 * الحزمة المشتركة تُستهلك من مصدرها مباشرة داخل المستودع (تجاوز نسخة CJS)
 * حتى يعمل المحرك النقي داخل المتصفح بلا خادم: الخطة تُحسب محليًا بالكامل.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@masar/shared': resolve(webRoot, '../../packages/shared/src/index.ts'),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.svg'],
      manifest: {
        name: 'مسار — مرشد الإجراءات المدنية اليمنية',
        short_name: 'مسار',
        description:
          'خطوات ومستندات معاملاتك المدنية بخطة شخصية — شهادة ميلاد، بطاقة، جواز سفر وأكثر — يعمل دون اتصال',
        dir: 'rtl',
        lang: 'ar',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#0a1428',
        theme_color: '#0a1428',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /\/v1\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'masar-api-cache',
              expiration: { maxEntries: 80, maxAgeSeconds: 86_400 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/v1': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  preview: {
    port: 5173,
    proxy: {
      '/v1': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
