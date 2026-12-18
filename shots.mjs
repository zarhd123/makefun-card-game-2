// Wayang Kartu — screenshots: real renders in headless Chromium, 1280x800.
// 01 cover mid-duel (punakawan steals sorak), 02 title + how to play,
// 03 loss screen, 04 win screen with petal flourish.
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { statSync } from 'node:fs';
import { chromium } from '/home/hatch/workspace/n8n/node_modules/playwright-core/index.mjs';

const SHELL = resolve(process.env.HOME,
  '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 8163;
const BASE = `http://localhost:${PORT}`;
const HERE = new URL('.', import.meta.url).pathname;
const SHOTS = [
  { scene: 'cover', file: '01-cover-punakawan-mencuri-sorak.jpg', wait: 1100 },
  { scene: 'title', file: '02-title-cara-main.jpg', wait: 700 },
  { scene: 'loss', file: '03-dalang-menang.jpg', wait: 700 },
  { scene: 'win', file: '04-lakon-menang.jpg', wait: 900 },
];
const server = spawn(process.execPath, ['serve.ts', '--port', String(PORT)],
  { cwd: HERE, stdio: 'pipe' });
await new Promise((r) => setTimeout(r, 1200));
const browser = await chromium.launch({ executablePath: SHELL });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
try {
  for (const shot of SHOTS) {
    await page.goto(`${BASE}/index.html?scene=${shot.scene}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(shot.wait);
    await page.screenshot({ path: `${HERE}screenshots/${shot.file}`, type: 'jpeg', quality: 86 });
    const bytes = statSync(`${HERE}screenshots/${shot.file}`).size;
    console.log(`${shot.file}: ${bytes} bytes ${bytes <= 262144 ? 'OK' : 'OVER 256 KiB!'}`);
  }
} finally {
  await browser.close();
  server.kill();
}
if (errors.length) { console.error('page errors:', errors.join(' | ')); process.exit(1); }
console.log('screenshots done');
