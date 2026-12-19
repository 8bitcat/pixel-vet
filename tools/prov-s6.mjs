// s6: skötseln efter behandlingen – borsta, godis, boll → shots/s6/*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.env.PORT || 8976); const srv = await startServer(PORT);
fs.mkdirSync('shots/s6', { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
const fel = []; p.on('pageerror', (e) => fel.push(String(e))); p.on('console', (m) => m.type() === 'error' && fel.push(m.text()));
await p.addInitScript(() => localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 100, xp: 0, niva: 3, agt: {}, botade: 5, ko: [], nr: 9, tut: 99, settV: {}, sessions: 3, album: { hund: 3 } })));
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${process.env.LANG2 || 'sv'}&notch`); await p.waitForTimeout(800);
const pv = (f, a) => p.evaluate(f, a);
const lage = () => pv(() => ({ fas: window.__pv.E()?.fas, sk: window.__pv.E()?.sk, modal: window.__pv.modal()?.typ, mynt: window.__pv.modal()?.mynt }));
await pv(() => window.__pv.startaFall({ art: 'hund', namn: 'Bella', sjuk: ['klor'] }));
await p.waitForTimeout(900);
// hoppa förbi diagnos och behandling: klipp klorna med testkroken
await pv(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'klar'; E.klarT = E.t; });
await p.waitForTimeout(1800);
console.log('skötsel', JSON.stringify(await lage())); await p.screenshot({ path: 'shots/s6/1-skotsel.png' });
const V = await pv(() => ({ ...window.__pv.V })), f = 390 / V.W;
const reg = () => pv(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y }; return o; });
const vy = async (id) => { const r = (await pv(() => window.__pv.RK()))[id]; return { x: r.x * f, y: r.y * f, w: r.w * f, h: r.h * f }; };
const tryck = async (r) => { await p.mouse.click(r.x + r.w / 2, r.y + r.h / 2); await p.waitForTimeout(120); };
const mus = (d) => [d.x * f, d.y * f];
// godis i munnen
await tryck(await vy('v_godis')); let R = await reg(); await p.mouse.click(...mus(R.mun)); await p.waitForTimeout(200);
await p.screenshot({ path: 'shots/s6/2-godis.png' }); console.log('godis', JSON.stringify(await lage()));
// borsta
await tryck(await vy('v_borste')); R = await reg(); const [kx, ky] = mus(R.kropp); await p.mouse.move(kx - 30, ky); await p.mouse.down();
for (let i = 0; i < 16; i++) { await p.mouse.move(kx + (i % 2 ? 30 : -30), ky + (i % 3) * 3, { steps: 6 }); }
await p.screenshot({ path: 'shots/s6/3-borste.png' }); await p.mouse.up(); console.log('borste', JSON.stringify(await lage()));
// boll
await tryck(await vy('v_boll')); R = await reg(); { const [bx, by] = mus(R.kropp); await p.mouse.click(bx + 40, by + 20); }; await p.waitForTimeout(450);
await p.screenshot({ path: 'shots/s6/4-boll.png' }); await p.waitForTimeout(800);
console.log('boll', JSON.stringify(await lage()));
await p.waitForTimeout(3600); await p.screenshot({ path: 'shots/s6/5-resultat.png' }); console.log('slut', JSON.stringify(await lage()));
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
