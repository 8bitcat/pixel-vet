// s8: akutfall med ambulans och tidsgräns → shots/s8/*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.env.PORT || 8973), LANG = process.env.LANG2 || 'sv'; const srv = await startServer(PORT);
fs.mkdirSync('shots/s8', { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
const fel = []; p.on('pageerror', (e) => fel.push(String(e))); p.on('console', (m) => m.type() === 'error' && fel.push(m.text()));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 300, xp: 0, niva: 6, agt: { rontgen: 1, ultraljud: 1, badkar: 1 }, botade: 30, ko: [], nr: 40, tut: 99, settV: {}, sessions: 5, vetSett: 1 })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`); await p.waitForTimeout(700);
const lage = () => p.evaluate(() => ({ ko: window.__pv.L.ko.map((f) => [f.art, f.sjuk.join('+'), f.akut || 0, f.ank || 0]), fas: window.__pv.E()?.fas, akut: window.__pv.E()?.akut, modal: window.__pv.modal()?.typ, mynt: window.__pv.modal()?.mynt }));
console.log('start', JSON.stringify(await lage()));
await p.screenshot({ path: `shots/s8/1-ambulans-${LANG}.png` });
await p.waitForTimeout(2600); await p.screenshot({ path: `shots/s8/2-inne-${LANG}.png` }); console.log('inne', JSON.stringify(await lage()));
await p.evaluate(() => window.__pv.startaFall(window.__pv.L.ko[0])); await p.waitForTimeout(1500);
await p.screenshot({ path: `shots/s8/3-tid-${LANG}.png` }); console.log('fall', JSON.stringify(await lage()));
// för sent: tiden går ut
await p.evaluate(() => { window.__pv.E().akut.kvar = 1.5; }); await p.waitForTimeout(2000);
await p.screenshot({ path: `shots/s8/4-slut-${LANG}.png` });
await p.evaluate(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'klar'; E.klarT = E.t; }); await p.waitForTimeout(1700);
await p.evaluate(() => window.__pv.satModal({ typ: 'resultat' })); await p.waitForTimeout(2600);
await p.screenshot({ path: `shots/s8/5-sen-${LANG}.png` }); console.log('sen', JSON.stringify(await lage()));
// i tid: samma fall igen
await p.evaluate(() => { window.__pv.satModal(null); window.__pv.startaFall({ id: 999, art: 'hund', namn: 'Bella', sjuk: ['sar'], akut: 1, ank: 1 }); }); await p.waitForTimeout(1200);
await p.evaluate(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'klar'; E.klarT = E.t; }); await p.waitForTimeout(1700);
await p.evaluate(() => window.__pv.satModal({ typ: 'resultat' })); await p.waitForTimeout(2600);
await p.screenshot({ path: `shots/s8/6-raddad-${LANG}.png` }); console.log('räddad', JSON.stringify(await lage()));
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
