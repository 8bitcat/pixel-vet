// p3: djurpaketen i butiken, föräldrafrågan, köpet (?testkop) och att arterna kommer direkt → shots/p3/*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.env.PORT || 8967), LANG = process.env.LANG2 || 'sv'; const srv = await startServer(PORT);
fs.mkdirSync('shots/p3', { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
const fel = []; p.on('pageerror', (e) => fel.push(String(e))); p.on('console', (m) => m.type() === 'error' && fel.push(m.text()));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 120, niva: 1, tut: 99, botade: 2, ko: [], nr: 9, settV: {}, sessions: 3, vetSett: 1 })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); localStorage.removeItem('pixelvet.kop'); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch&testkop=1`); await p.waitForTimeout(800);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W;
const klick = async (x, y) => { await p.mouse.click(x * f, y * f); await p.waitForTimeout(250); };
await p.evaluate(() => window.__pv.satModal({ typ: 'butik', sy: 0 })); await p.waitForTimeout(300);
// rulla tills paketraden syns
for (let i = 0; i < 12; i++) { const rk = await p.evaluate(() => window.__pv.RK().kop_bondgard); if (rk && rk.y > 40 && rk.y < V.H - 100) break; await p.evaluate(() => { const m = window.__pv.modal(); m.sy = (m.sy || 0) + 30; }); await p.waitForTimeout(120); }
await p.screenshot({ path: `shots/p3/1-butik-${LANG}.png` });
const rk = await p.evaluate(() => window.__pv.RK().kop_bondgard); await klick(rk.x + rk.w / 2, rk.y + rk.h / 2);
await p.waitForTimeout(200); await p.screenshot({ path: `shots/p3/2-foralder-${LANG}.png` });
const M = await p.evaluate(() => { const m = window.__pv.modal(); return { typ: m.typ, a: m.a, b: m.b, svar: m.svar }; });
console.log('fråga', JSON.stringify(M));
const w = Math.min(V.W - 20, 176), h = 96, x = Math.round((V.W - w) / 2), y = Math.round((V.H - h) / 2) - 10, bw = Math.floor((w - 24) / 3), i = M.svar.indexOf(M.a + M.b);
await klick(x + 6 + i * (bw + 6) + bw / 2, y + 46 + 11); await p.waitForTimeout(900);
await p.screenshot({ path: `shots/p3/3-tack-${LANG}.png` });
const lage = await p.evaluate(() => ({ modal: window.__pv.modal()?.typ, kop: JSON.parse(localStorage.getItem('pixelvet.kop') || '{}').own }));
console.log('köpt', JSON.stringify(lage));
// nya patienter på nivå 1 ska kunna vara gris, lamm och föl
await p.evaluate(() => window.__pv.satModal(null));
const arter = await p.evaluate(async () => { const m = await import('/js/spel.js'); const s = new Set(); for (let i = 0; i < 300; i++) s.add(m.nyttFall().art); return [...s].sort(); });
console.log('arter på nivå 1', arter.join(','));
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
