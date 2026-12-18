// Wayang Kartu — headless playtest: title, start, pick card + arena,
// confirm a duel, punakawan steal, babak change, win, loss, restart.
// Fails loudly on page errors or any external network request.
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from '/home/hatch/workspace/n8n/node_modules/playwright-core/index.mjs';

const SHELL = resolve(process.env.HOME,
  '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 8165;
const BASE = `http://localhost:${PORT}`;
let failures = 0, checks = 0;
function check(name, ok, extra = '') {
  checks++;
  if (ok) console.log(`  PASS ${name}`);
  else { failures++; console.log(`  FAIL ${name} ${extra}`); }
}
const server = spawn(process.execPath, ['serve.ts', '--port', String(PORT)], {
  cwd: new URL('.', import.meta.url).pathname, stdio: 'pipe',
});
await new Promise((r) => setTimeout(r, 1200));
const browser = await chromium.launch({ executablePath: SHELL });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [], badRequests = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('request', (r) => { if (!r.url().startsWith(BASE)) badRequests.push(r.url()); });
const ev = (fn, arg) => page.evaluate(fn, arg);

try {
  await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  check('boots to title screen', await ev(() => window.__game.state.screen) === 'title');
  check('24 cards, 4 families', await ev(() =>
    window.__game.WK.CARDS.length === 24 &&
    new Set(window.__game.WK.CARDS.map((c) => c.family)).size === 4));

  await page.click('#start-btn');
  await page.waitForTimeout(300);
  check('start: duel, both hands 4', await ev(() => {
    const s = window.__game.state;
    return s.screen === 'duel' && s.player.hand.length === 4 && s.dalang.hand.length === 4;
  }));
  check('dalang tell is readable', await ev(() =>
    ['tenaga', 'akal', 'sorak'].includes(window.__game.state.tell)));

  // Real mouse: pick second card, pick AKAL arena, confirm.
  await page.click('#player-hand .card:nth-of-type(3)');
  await page.click('.arena-btn[data-arena="akal"]');
  await page.waitForTimeout(150);
  check('card + arena selected', await ev(() =>
    window.__game.state.selectedCard === 1 &&
    window.__game.state.selectedArena === 'akal'));
  const sorakBefore = await ev(() =>
    window.__game.state.player.sorak + window.__game.state.dalang.sorak);
  await page.click('#confirm-btn');
  await page.waitForTimeout(1100);
  check('duel resolved with banner', await ev(() =>
    window.__game.state.phase === 'resolved' && window.__game.state.banner.length > 5));
  check('sorak was awarded', await ev((before) =>
    window.__game.state.player.sorak + window.__game.state.dalang.sorak > before,
    sorakBefore));
  await page.waitForTimeout(2300);
  check('next giliran, hands refilled', await ev(() => {
    const s = window.__game.state;
    return s.phase === 'pick' && s.player.hand.length === 4 && s.dalang.hand.length === 4;
  }));

  // Keyboard: arrows + number arena + Enter.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('1');
  check('keyboard pick works', await ev(() =>
    window.__game.state.selectedArena === 'tenaga'));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(3400);
  check('keyboard duel completes', await ev(() =>
    window.__game.state.phase === 'pick' || window.__game.state.screen !== 'duel'));

  // Punakawan steal, staged through the real rules.
  const steal = await ev(() => {
    const g = window.__game, WK = g.WK;
    const s = WK.stageScene('cover');
    return { headline: s.lastResult.headline, p: s.player.sorak, d: s.dalang.sorak,
             stolen: s.player.stolen };
  });
  check('punakawan steals sorak in defeat',
    steal.headline.includes('MENCURI') && steal.p === 16 && steal.d === 9 && steal.stolen === 2,
    JSON.stringify(steal));

  // Babak change: force sorak to target, resolve one more duel via actions.
  await ev(() => {
    const s = window.__game.state;
    if (s.screen !== 'duel') window.__game.actions.startMatch();
  });
  await page.waitForTimeout(200);
  await ev(() => {
    const s = window.__game.state;
    s.player.sorak = 20;
    s.player.hand[0] = { ...window.__game.WK.cardByName('Ditya Lintang') };
    window.__game.actions.pickCard(0);
    window.__game.actions.pickArena('tenaga');
  });
  await page.click('#confirm-btn');
  await page.waitForTimeout(3400);
  check('babak ends at target sorak', await ev(() =>
    ['babakEnd', 'matchEnd'].includes(window.__game.state.screen)));
  if (await ev(() => window.__game.state.screen) === 'babakEnd') {
    await page.click('#next-babak-btn');
    await page.waitForTimeout(300);
    check('next babak starts, sorak reset', await ev(() => {
      const s = window.__game.state;
      return s.screen === 'duel' && s.babak === 2 && s.player.sorak === 0;
    }));
  }

  // Win and loss screens render; restart from win works.
  await page.goto(`${BASE}/index.html?scene=win`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  check('win screen shows', await ev(() =>
    document.querySelector('.end-title-big')?.textContent.includes('MENANG')));
  await page.click('#rematch-btn');
  await page.waitForTimeout(300);
  check('rematch restarts duel', await ev(() => window.__game.state.screen) === 'duel');
  await page.goto(`${BASE}/index.html?scene=loss`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  check('loss screen shows', await ev(() =>
    document.querySelector('.end-title-big')?.textContent.includes('DALANG MENANG')));
  await page.goto(`${BASE}/index.html?scene=cover`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  check('cover: both hands + duel + scores visible', await ev(() =>
    document.querySelectorAll('#player-hand .card').length === 4 &&
    document.querySelectorAll('#opp-hand .card').length === 4 &&
    document.querySelectorAll('#centre-duel .card').length === 2 &&
    document.querySelector('#score-player .sorak-num').textContent === '16'));

  check('no page errors', errors.length === 0, errors.join(' | '));
  check('no external requests', badRequests.length === 0, badRequests.join(' | '));
} finally {
  await browser.close();
  server.kill();
}
console.log(`playtest: ${checks - failures}/${checks} passed`);
if (failures) process.exit(1);
