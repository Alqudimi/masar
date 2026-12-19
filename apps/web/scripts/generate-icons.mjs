/**
 * توليد أيقونات PWA من الشعار — sharp يرسم SVG إلى PNG بأحجام المنصات.
 * تُشغل تلقائيًا قبل dev وbuild (predev/prebuild).
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const webRoot = dirname(fileURLToPath(import.meta.url));
const logoPath = resolve(webRoot, '../public/logo.svg');
const iconsDir = resolve(webRoot, '../public/icons');

mkdirSync(iconsDir, { recursive: true });

async function renderIcon(size, outName, options = {}) {
  await sharp(logoPath)
    .resize(size, size, { fit: 'contain', background: { r: 10, g: 20, b: 40, alpha: 1 } })
    .png()
    .toFile(resolve(iconsDir, outName));
  console.log(`أُنشئت الأيقونة: ${outName} (${size}×${size})${options.maskable ? ' [maskable]' : ''}`);
}

await renderIcon(192, 'icon-192.png');
await renderIcon(512, 'icon-512.png');
await renderIcon(512, 'maskable-512.png', { maskable: true });
console.log('تم توليد أيقونات PWA.');
