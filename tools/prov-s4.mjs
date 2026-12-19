// s4: ultraljudet – strumpan i magen och valparna → shots/s4/*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
fs.mkdirSync('shots/s4', { recursive: true });
const PORT = +(process.env.PORT || 8978), srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
p.on('pageerror', (e) => fel.push(e.message));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 300, xp: 0, niva: 6, agt: { ultraljud: 1, badkar: 1, rontgen: 1 }, botade: 30, tut: 99, settV: {}, ko: [] })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=sv&notch`); await p.waitForFunction(() => window.KLAR); await p.waitForTimeout(400);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W, mus = (x, y) => [x * f, y * f];
const reg = () => p.evaluate(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y, r: d.r }; return o; });
const hall = async (x, y, ms) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(150); };
const lage = () => p.evaluate(() => ({ fas: window.__pv.E()?.fas, modal: window.__pv.modal()?.typ, hittade: window.__pv.E()?.clues.map((c) => c.hittad) }));
// strumpan
await p.evaluate(() => window.__pv.startaFall({ id: 61, art: 'hund', namn: 'Bella', sjuk: ['mage'] })); await p.waitForTimeout(900);
await p.screenshot({ path: 'shots/s4/1-mage.png' });
let R = await reg();
await p.evaluate(() => window.__pv.valj('hand')); await hall(R.mage.x, R.mage.y, 700);
await p.evaluate(() => window.__pv.valj('ultraljud')); await p.mouse.move(...mus(R.mage.x, R.mage.y + 35)); await p.mouse.down(); await p.waitForTimeout(600); await p.screenshot({ path: 'shots/s4/2-strumpa.png' }); await p.waitForTimeout(700); await p.mouse.up();
await p.waitForTimeout(600); console.log('mage diagnos', JSON.stringify(await lage())); await p.waitForTimeout(2400);
await p.evaluate(() => window.__pv.valj('medicin')); R = await reg(); console.log('före', JSON.stringify(await p.evaluate(() => ({ fas: window.__pv.E().fas, si: window.__pv.E().si })))); await hall(R.mun.x, R.mun.y, 1100);
console.log('efter medicin', JSON.stringify(await p.evaluate(() => ({ fas: window.__pv.E().fas, si: window.__pv.E().si, prog: window.__pv.E().prog })))); await p.screenshot({ path: 'shots/s4/2b.png' });
await p.evaluate(() => window.__pv.valj('spruta')); await hall(R.nacke.x, R.nacke.y, 1100);
await p.waitForTimeout(3000); console.log('mage slut', JSON.stringify(await lage()));
// valparna
await p.evaluate(() => { window.__pv.satModal(null); window.__pv.startaFall({ id: 62, art: 'katt', namn: 'Doris', sjuk: ['valpar'] }); }); await p.waitForTimeout(900);
R = await reg();
await p.evaluate(() => window.__pv.valj('stetoskop')); await hall(R.mage.x, R.mage.y, 1100);
await p.evaluate(() => window.__pv.valj('ultraljud')); await p.mouse.move(...mus(R.mage.x, R.mage.y + 35)); await p.mouse.down(); await p.waitForTimeout(600); await p.screenshot({ path: 'shots/s4/3-valpar.png' }); await p.waitForTimeout(700); await p.mouse.up();
await p.waitForTimeout(3000); await p.evaluate(() => window.__pv.valj('medicin')); R = await reg(); await hall(R.mun.x, R.mun.y, 1100);
await p.waitForTimeout(3000); console.log('valpar slut', JSON.stringify(await lage()));
await p.evaluate(() => window.__pv.satModal({ typ: 'butik' })); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/s4/4-butik.png' });
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
