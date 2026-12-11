// Gera os ícones PNG do PWA a partir do mascote, usando o Chrome instalado.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const bird = readFileSync(new URL('../public/symbols/curio.svg', import.meta.url), 'utf8');
const data = `data:image/svg+xml;base64,${Buffer.from(bird).toString('base64')}`;
const icons = [
  ['icon-192.png', 192, 0.88],
  ['icon-512.png', 512, 0.88],
  ['icon-maskable-512.png', 512, 0.66],
  ['apple-touch-icon.png', 180, 0.8],
];

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
for (const [name, size, scale] of icons) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;display:grid;place-items:center;height:${size}px;background:#fff1d6">
       <img src="${data}" width="${size * scale}" height="${size * scale}">
     </body>`,
  );
  await page.screenshot({ path: `public/icons/${name}` });
}
await browser.close();
