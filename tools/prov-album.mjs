// s2: albumet med några botade arter, och resultatet med «Nytt kort» → shots/album-*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
const LANG = process.argv[2] || 'sv', PORT = +(process.env.PORT || 8984), srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
p.on('pageerror', (e) => fel.push(e.message));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 300, xp: 0, niva: 6, agt: {}, botade: 20, tut: 99, settV: { hand: 1, lupp: 1, klotang: 1 }, album: { hund: 3, katt: 2, kanin: 1, marsvin: 3, igelkott: 2 }, ko: [] })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`); await p.waitForFunction(() => window.KLAR); await p.waitForTimeout(400);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W, mus = (x, y) => [x * f, y * f];
const rk = (id) => p.evaluate((id) => window.__pv.RK()[id], id);
const tryck = async (id) => { const r = await rk(id); if (!r) throw new Error('ingen ruta ' + id); await p.mouse.click(...mus(r.x + r.w / 2, r.y + r.h / 2)); await p.waitForTimeout(250); };
await p.screenshot({ path: `shots/album-${LANG}-1.png` });
await tryck('album'); await p.waitForTimeout(200); await p.screenshot({ path: `shots/album-${LANG}-2.png` });
await tryck('album_stang');
// en ny art botas: klipp klorna på en gris
await p.evaluate(() => window.__pv.startaFall({ id: 91, art: 'gris', namn: 'Nelli', sjuk: ['klor'] })); await p.waitForTimeout(900);
await p.evaluate(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'behandling'; window.__pv.valj('klotang'); });
const klor = await p.evaluate(() => { const E = window.__pv.E(); return E.r.klor.map((c) => ({ x: E.ax + c.x, y: E.ay + c.y })); });
for (const c of klor) { await p.mouse.move(...mus(c.x, c.y)); await p.mouse.down(); await p.waitForTimeout(40); await p.mouse.up(); await p.waitForTimeout(60); }
await p.waitForTimeout(4200); await p.screenshot({ path: `shots/album-${LANG}-3.png` });
console.log('album', JSON.stringify(await p.evaluate(() => window.__pv.L.album)), 'fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
