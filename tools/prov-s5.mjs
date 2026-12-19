// s5: vårdavdelningen och operationssalen → shots/s5/*.png
//   PORT=8962 node tools/prov-s5.mjs [sv|de]
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const LANG = process.argv[2] || 'sv', UT = `shots/s5${LANG === 'sv' ? '' : '-' + LANG}`;
fs.mkdirSync(UT, { recursive: true });
const PORT = +(process.env.PORT || 8962), srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
p.on('pageerror', (e) => fel.push(e.message));
await p.addInitScript(() => {
  if (sessionStorage.getItem('s5')) return; sessionStorage.setItem('s5', 1);
  const nu = Date.now();
  localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 300, xp: 0, niva: 7, agt: { ultraljud: 1, badkar: 1, rontgen: 1, avdelning: 1, opsal: 1 }, botade: 60, tut: 99, settV: {}, vetSett: 1, akutSett: 1,
    vard: [{ sang: 0, art: 'katt', namn: 'Doris', till: nu + 3 * 60000 }, { sang: 1, art: 'hund', namn: 'Sigge', till: nu - 1000 }],
    ko: [{ id: 81, art: 'kanin', namn: 'Molly', sjuk: ['op'] }, { id: 82, art: 'hund', namn: 'Bella', sjuk: ['klor'] }, { id: 83, art: 'katt', namn: 'Luna', sjuk: ['tagg'] }] }));
  localStorage.setItem('pixelvet.notis', '{"fragad":true}');
});
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`); await p.waitForFunction(() => window.KLAR); await p.waitForTimeout(500);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W, mus = (x, y) => [x * f, y * f];
const rk = (id) => p.evaluate((id) => window.__pv.RK()[id], id);
const tryck = async (id) => { const r = await rk(id); if (!r) throw new Error('ingen knapp ' + id); await p.mouse.click(...mus(r.x + r.w / 2, r.y + r.h / 2)); await p.waitForTimeout(350); };
const reg = () => p.evaluate(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y, r: d.r }; return o; });
const hall = async (x, y, ms) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(200); };
const gnid = async (d, n, dx = 10) => { await p.mouse.move(...mus(d.x - dx, d.y)); await p.mouse.down(); for (let i = 0; i < n; i++) { await p.mouse.move(...mus(d.x + (i % 2 ? dx : -dx), d.y), { steps: 4 }); await p.waitForTimeout(30); } await p.mouse.up(); await p.waitForTimeout(200); };
const lage = () => p.evaluate(() => { const E = window.__pv.E(); return { scen: window.__pv.scen(), fas: E?.fas, si: E?.si, modal: window.__pv.modal()?.typ, mynt: window.__pv.L.mynt, vard: window.__pv.L.vard.map((v) => v.namn + '@' + v.sang) }; });

await p.screenshot({ path: `${UT}/1-vantrum.png` });
await tryck('rum_avdelning'); await p.waitForTimeout(1200);
await p.screenshot({ path: `${UT}/2-avdelning.png` });
const m0 = (await lage()).mynt; await tryck('vard_1'); await p.waitForTimeout(400);
console.log('hämtad', JSON.stringify(await lage()), 'mynt +', (await lage()).mynt - m0);
await p.screenshot({ path: `${UT}/3-hamtad.png` });
await tryck('ga_opsal'); await p.waitForTimeout(500);
await p.screenshot({ path: `${UT}/4-opsal.png` });
await tryck('operera'); await p.waitForTimeout(1500);
let R = await reg();
await p.evaluate(() => window.__pv.valj('hand')); await hall(R.mage.x, R.mage.y, 700);
await p.evaluate(() => window.__pv.valj('ultraljud')); await p.mouse.move(...mus(R.mage.x, R.mage.y + 35)); await p.mouse.down(); await p.waitForTimeout(600);
await p.screenshot({ path: `${UT}/5-ultraljud.png` }); await p.waitForTimeout(700); await p.mouse.up();
await p.waitForTimeout(3200); console.log('diagnos', JSON.stringify(await lage()));
R = await reg();
await p.evaluate(() => window.__pv.valj('spruta')); await hall(R.nacke.x, R.nacke.y, 1300);
await p.evaluate(() => window.__pv.valj('skalpell')); await gnid(R.mage, 14);
console.log('snitt', JSON.stringify(await lage())); await p.screenshot({ path: `${UT}/6-snitt.png` });
await p.evaluate(() => window.__pv.valj('pincett'));
await p.mouse.move(...mus(R.mage.x, R.mage.y)); await p.mouse.down(); await p.mouse.move(...mus(R.mage.x + 15, R.mage.y - 10), { steps: 5 }); await p.screenshot({ path: `${UT}/7-boll.png` }); await p.mouse.move(...mus(R.mage.x + 35, R.mage.y - 25), { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(300);
await p.evaluate(() => window.__pv.valj('nal')); await gnid(R.mage, 16);
console.log('sytt', JSON.stringify(await lage())); await p.screenshot({ path: `${UT}/8-sytt.png` });
await p.evaluate(() => window.__pv.valj('forband')); await hall(R.mage.x, R.mage.y, 900);
await p.waitForTimeout(500); await p.screenshot({ path: `${UT}/9-forband.png` });
console.log('klar', JSON.stringify(await lage()));
await p.evaluate(() => window.__pv.satModal({ typ: 'resultat' })); await p.waitForTimeout(2600);
console.log('vila', await p.evaluate(() => window.__pv.modal()?.vila));
await p.screenshot({ path: `${UT}/10-resultat.png` });
await tryck('fortsatt'); await p.waitForTimeout(300);
console.log('efter', JSON.stringify(await lage()));
await p.evaluate(() => window.__pv.gaTill('avdelning')); await p.waitForTimeout(800);
await p.screenshot({ path: `${UT}/11-avdelning2.png` });
// att bygga avdelningen: man går in i rummet och får en ruta
await p.evaluate(() => { const L = window.__pv.L; delete L.agt.avdelning; delete L.agt.opsal; L.vard = []; L.mynt = 500; window.__pv.gaTill('vantrum'); window.__pv.satModal({ typ: 'butik', sy: 0 }); }); await p.waitForTimeout(300);
for (let sy = 0; sy < 900 && !(await rk('bu_avdelning')); sy += 30) { await p.evaluate((sy) => (window.__pv.modal().sy = sy), sy); await p.waitForTimeout(80); }
await p.screenshot({ path: `${UT}/12-butik.png` });
await tryck('bu_avdelning'); await p.waitForTimeout(900);
console.log('bygge', JSON.stringify(await lage()));
await p.screenshot({ path: `${UT}/13-nytt-rum.png` });
await tryck('rum_ok'); await p.waitForTimeout(300); await p.screenshot({ path: `${UT}/14-tom.png` });
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
