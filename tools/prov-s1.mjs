// s1: papegojans näbb, igelkottens löv och sköldpaddans skal spelade från början till slut → shots/s1/*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const UT = 'shots/s1'; fs.mkdirSync(UT, { recursive: true });
const LANG = process.argv[2] || 'sv', PORT = +(process.env.PORT || 8983), srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
p.on('pageerror', (e) => fel.push(e.message)); p.on('console', (m) => m.type() === 'error' && fel.push('konsol ' + m.text()));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 300, xp: 0, niva: 7, agt: { badkar: 1, rontgen: 1 }, botade: 40, tut: 99, settV: {}, ko: [] })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`); await p.waitForFunction(() => window.KLAR); await p.waitForTimeout(400);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W, mus = (x, y) => [x * f, y * f];
const bild = (n) => p.screenshot({ path: `${UT}/${LANG}-${n}.png` });
const reg = () => p.evaluate(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y, r: d.r }; return o; });
const hall = async (x, y, ms) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(150); };
const gnid = async (x, y, r, varv) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); for (let i = 0; i < varv * 12; i++) { const a = (i / 12) * Math.PI * 2; await p.mouse.move(...mus(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6)); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(150); };
const lage = () => p.evaluate(() => ({ fas: window.__pv.E()?.fas, si: window.__pv.E()?.si, modal: window.__pv.modal()?.typ }));
async function fall(id, art, sjuk, namn, spela) {
  await p.evaluate((x) => { window.__pv.satModal(null); window.__pv.startaFall(x); }, { id, art, namn, sjuk: [sjuk] });
  await p.waitForTimeout(900); await bild(`${sjuk}-1`);
  await spela(); await p.waitForTimeout(3200); await bild(`${sjuk}-9`);
  console.log(sjuk, JSON.stringify(await lage()));
}
await fall(71, 'papegoja', 'nabb', 'Kiwi', async () => {
  let R = await reg(); await p.evaluate(() => window.__pv.valj('lupp')); await hall(R.mun.x, R.mun.y + 24, 800); await p.waitForTimeout(300); await bild('nabb-2');
  await p.waitForTimeout(2600); await p.evaluate(() => window.__pv.valj('fil')); R = await reg(); await gnid(R.mun.x, R.mun.y, 4, 3); await bild('nabb-3'); await gnid(R.mun.x, R.mun.y, 4, 8);
});
await fall(72, 'igelkott', 'taggar', 'Spike', async () => {
  let R = await reg(); await p.evaluate(() => window.__pv.valj('lupp')); await hall(R.rygg.x, R.rygg.y + 24, 800); await bild('taggar-2');
  await p.waitForTimeout(2600); await p.evaluate(() => window.__pv.valj('pincett')); R = await reg();
  await p.mouse.move(...mus(R.rygg.x, R.rygg.y)); await p.mouse.down(); await p.mouse.move(...mus(R.rygg.x + 14, R.rygg.y - 8), { steps: 4 }); await bild('taggar-3'); await p.mouse.move(...mus(R.rygg.x + 34, R.rygg.y - 16), { steps: 4 }); await p.mouse.up();
  await p.evaluate(() => window.__pv.valj('salva')); await gnid(R.rygg.x, R.rygg.y, 8, 8);
});
await fall(73, 'skoldpadda', 'skal', 'Tor', async () => {
  let R = await reg(); await p.evaluate(() => window.__pv.valj('hand')); await hall(R.rygg.x, R.rygg.y, 700);
  await p.evaluate(() => window.__pv.valj('lupp')); await hall(R.rygg.x, R.rygg.y + 24, 800); await bild('skal-2');
  await p.waitForTimeout(2600); await p.evaluate(() => window.__pv.valj('sprit')); R = await reg(); await gnid(R.rygg.x, R.rygg.y, 8, 6); await bild('skal-3');
  await p.evaluate(() => window.__pv.valj('salva')); await gnid(R.rygg.x, R.rygg.y, 8, 10);
});
// väntrummet med de nya arterna
await p.evaluate(() => { const pv = window.__pv; pv.satModal(null); pv.L.ko = [{ id: 81, art: 'fol', namn: 'Stjärna', sjuk: ['sar'] }, { id: 82, art: 'hamster', namn: 'Pepper', sjuk: ['tagg'] }, { id: 83, art: 'papegoja', namn: 'Kiwi', sjuk: ['nabb'] }]; pv.tillbaka(); });
await p.waitForTimeout(2500); await bild('vantrum');
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
