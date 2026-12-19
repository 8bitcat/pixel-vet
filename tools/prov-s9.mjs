// s9: vilda djur (uggla, igelkott) som släpps ut genom fönstret → shots/s9/*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.env.PORT || 8969), LANG = process.env.LANG2 || 'sv'; const srv = await startServer(PORT);
fs.mkdirSync('shots/s9', { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
const fel = []; p.on('pageerror', (e) => fel.push(String(e))); p.on('console', (m) => m.type() === 'error' && fel.push(m.text()));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 300, xp: 0, niva: 6, agt: {}, botade: 30, nr: 50, tut: 99, settV: {}, sessions: 5, vetSett: 1, akutSett: 1,
  ko: [{ id: 51, art: 'uggla', namn: 'Pippi', sjuk: ['oga'], vild: 1 }, { id: 52, art: 'igelkott', namn: 'Nisse', sjuk: ['tagg'], vild: 1 }, { id: 53, art: 'katt', namn: 'Doris', sjuk: ['klor'] }] })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`); await p.waitForTimeout(900);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W;
const lage = () => p.evaluate(() => ({ fas: window.__pv.E()?.fas, slapp: window.__pv.E()?.slapp, modal: window.__pv.modal()?.typ, mynt: window.__pv.modal()?.mynt }));
await p.screenshot({ path: `shots/s9/1-vantrum-${LANG}.png` });
await p.evaluate(() => window.__pv.startaFall(window.__pv.L.ko[0])); await p.waitForTimeout(1300);
await p.screenshot({ path: `shots/s9/2-uggla-${LANG}.png` });
await p.evaluate(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'klar'; E.klarT = E.t; }); await p.waitForTimeout(1800);
console.log('slapp', JSON.stringify(await lage())); await p.screenshot({ path: `shots/s9/3-slapp-${LANG}.png` });
const r = (await p.evaluate(() => window.__pv.RK())).slapp; await p.mouse.click((r.x + r.w / 2) * f, (r.y + r.h / 2) * f);
await p.waitForTimeout(650); await p.screenshot({ path: `shots/s9/4-flyger-${LANG}.png` });
await p.waitForTimeout(500); await p.screenshot({ path: `shots/s9/5-fonster-${LANG}.png` });
await p.waitForTimeout(3200); await p.screenshot({ path: `shots/s9/6-resultat-${LANG}.png` }); console.log('slut', JSON.stringify(await lage()));
await p.evaluate(() => window.__pv.satModal({ typ: 'album' })); await p.waitForTimeout(400); await p.screenshot({ path: `shots/s9/7-album-${LANG}.png` });
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
