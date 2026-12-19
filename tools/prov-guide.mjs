// Spelar guiden som en ny spelare i iPhone-storlek: node tools/prov-guide.mjs [ut-mapp] [--lang sv]
// Trycker bara där guiden pekar (RK = knapparnas rutor), och tar en bild per steg.
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const UT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'shots/guide';
const li = process.argv.indexOf('--lang'), LANG = li > 0 ? process.argv[li + 1] : 'sv';
fs.mkdirSync(UT, { recursive: true });
const PORT = +(process.env.PORT || 8994);
const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, bypassCSP: true });
p.on('pageerror', (e) => fel.push(e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fel.push('konsol: ' + m.text()); });
await p.addInitScript(() => { if (!sessionStorage.getItem('rensad')) { localStorage.clear(); sessionStorage.setItem('rensad', '1'); } });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`);
await p.waitForFunction('window.KLAR'); await p.waitForTimeout(500);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W;
const mus = (x, y) => [x * f, y * f];
const bild = (n) => p.screenshot({ path: `${UT}/${n}.png` });
const rk = (id) => p.evaluate((id) => window.__pv.RK()[id], id);
const tryck = async (id) => { const r = await rk(id); if (!r) throw new Error('ingen ruta ' + id); await p.mouse.click(...mus(r.x + r.w / 2, r.y + r.h / 2)); await p.waitForTimeout(250); };
const lage = () => p.evaluate(() => ({ tut: window.__pv.L.tut, scen: window.__pv.scen(), fas: window.__pv.E()?.fas, modal: window.__pv.modal()?.typ, verktyg: window.__pv.E()?.verktyg, mynt: window.__pv.L.mynt }));
const logg = async (n) => console.log(n, JSON.stringify(await lage()));
await bild('1-vantrum'); await logg('start');
// ett tryck utanför hålet ska inte göra något
await p.mouse.click(...mus(V.W / 2, V.H * 0.3)); await p.waitForTimeout(200); await logg('tryck utanför');
await tryck('ta_emot'); await p.waitForTimeout(900); await bild('2-undersok'); await logg('ta emot');
await tryck('v_lupp'); await bild('3-lupp-vald'); await logg('lupp');
const reg = () => p.evaluate(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y, r: d.r }; return o; });
let R = await reg();
await p.mouse.move(...mus(R.tass_fram.x, R.tass_fram.y + 24)); await p.mouse.down(); await p.waitForTimeout(800); await bild('4-lupp-hall'); await p.mouse.up();
await p.waitForTimeout(400); await bild('5-diagnoskort'); await logg('diagnos');
await tryck('behandla'); await bild('6-behandla'); await logg('behandla');
await tryck('v_klotang'); await bild('7-klotang'); await logg('klotang');
const klor = await p.evaluate(() => { const E = window.__pv.E(); return E.r.klor.map((c) => ({ x: E.ax + c.x, y: E.ay + c.y })); });
for (const c of klor) { await p.mouse.move(...mus(c.x, c.y)); await p.mouse.down(); await p.waitForTimeout(40); await p.mouse.up(); await p.waitForTimeout(80); }
await p.waitForTimeout(600); await bild('8-klar'); await logg('klippt');
await p.waitForTimeout(1500); await bild('9-resultat-tidigt');
await p.waitForTimeout(1800); await bild('10-resultat'); await logg('resultat');
await tryck('fortsatt'); await p.waitForTimeout(400); await bild('11-vantrum-bygg'); await logg('fortsätt');
await tryck('bygg'); await p.waitForTimeout(300); await bild('12-butik'); await logg('butik');
// menyn
await p.evaluate(() => window.__pv.satModal(null)); await p.waitForTimeout(200);
await tryck('meny'); await p.waitForTimeout(200); await bild('13-meny'); await logg('meny');
await tryck('m_sprak'); await p.waitForTimeout(200); await bild('14-sprak');
await p.evaluate(() => window.__pv.satModal({ typ: 'fler' })); await p.waitForTimeout(600); await bild('15-fler');
// andra patienten: tillbaka-frågan
await p.evaluate(() => window.__pv.satModal(null)); await p.waitForTimeout(400);
await tryck('ta_emot'); await p.waitForTimeout(900); await bild('16-patient2');
await tryck('tillbaka'); await p.waitForTimeout(200); await bild('17-lamna'); await logg('lämna?');
const miss = await p.evaluate(() => [...(window.__i18nMiss || [])]);
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
