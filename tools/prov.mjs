// Spelar Pixel Vet i iPhone-storlek i båda stilarna och tar skärmbilder: node tools/prov.mjs [ut-mapp]
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const UT = process.argv[2] || 'shots/prov';
fs.mkdirSync(UT, { recursive: true });
const PORT = +(process.env.PORT || 8994);
const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
for (const stil of ['dg']) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: false, bypassCSP: true });
  p.on('pageerror', (e) => fel.push(stil + ': ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') fel.push(stil + ' konsol: ' + m.text()); });
  await p.addInitScript(() => localStorage.clear());
  await p.goto(`http://127.0.0.1:${PORT}/index.html?stil=${stil}&lang=sv&notch`);
  await p.waitForFunction('window.KLAR');
  await p.waitForTimeout(400);
  const bild = async (n) => { await p.screenshot({ path: `${UT}/${stil}-${n}.png` }); };
  // logiska bildpunkter → CSS-punkter
  const V = await p.evaluate(() => ({ ...window.__pv.V }));
  const f = 390 / V.W;
  const mus = (x, y) => [x * f, y * f];
  const hall = async (x, y, ms) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(120); };
  const gnid = async (x, y, r, varv) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); for (let i = 0; i < varv * 12; i++) { const a = (i / 12) * Math.PI * 2; await p.mouse.move(...mus(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6)); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(150); };
  await bild('1-vantrum');
  // butiken (ge mynt först så att den syns med köpbara saker)
  await p.evaluate(() => { const pv = window.__pv; pv.L.mynt = 300; pv.satModal({ typ: 'butik' }); });
  await p.waitForTimeout(200); await bild('2-butik');
  // köp badkar och röntgen, nivå 2 så att brutet ben finns
  await p.evaluate(() => { const pv = window.__pv; pv.L.agt.badkar = 1; pv.L.agt.rontgen = 1; pv.L.niva = 2; pv.satModal(null); pv.spara(); });
  // fall 1: hund med brutet ben
  await p.evaluate(() => window.__pv.startaFall({ id: 901, art: 'hund', namn: 'Bella', sjuk: ['benbrott'] }));
  await p.waitForTimeout(900); await bild('3-undersok');
  const reg = async () => p.evaluate(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y, r: d.r }; return o; });
  let R = await reg();
  // känn på benet
  await p.evaluate(() => window.__pv.valj('hand'));
  await hall(R.framben.x, R.framben.y, 700);
  await p.waitForTimeout(100); await bild('4-kann-ont');
  // röntga (ta bilden mitt i)
  await p.evaluate(() => window.__pv.valj('rontgen'));
  await p.mouse.move(...mus(R.framben.x, R.framben.y + 35)); await p.mouse.down(); await p.waitForTimeout(700); await bild('5-rontgen'); await p.waitForTimeout(700); await p.mouse.up();
  await p.waitForTimeout(500); await bild('6-diagnos');
  await p.waitForTimeout(2300);
  // behandla: bedöva, gipsa
  await p.evaluate(() => window.__pv.valj('spruta')); R = await reg();
  await hall(R.framben.x, R.framben.y, 1250);
  await p.evaluate(() => window.__pv.valj('gips'));
  await gnid(R.framben.x, R.framben.y, 6, 2); await bild('7-gips');
  await gnid(R.framben.x, R.framben.y, 6, 6);
  await p.waitForTimeout(400); await bild('8-klar');
  await p.waitForTimeout(1600); await p.evaluate(() => { if (window.__pv.E()?.fas === 'skotsel') window.__pv.satModal({ typ: 'resultat' }); }); await p.waitForTimeout(1600); await bild('9-resultat');
  // fall 2: katt med långa klor + lerig (två saker)
  await p.evaluate(() => { window.__pv.satModal(null); window.__pv.startaFall({ id: 902, art: 'katt', namn: 'Sigge', sjuk: ['klor', 'smuts'] }); });
  await p.waitForTimeout(900); await bild('10-katt');
  R = await reg();
  await p.evaluate(() => window.__pv.valj('lupp'));
  await p.mouse.move(...mus(R.tass_fram.x, R.tass_fram.y + 24)); await p.mouse.down(); await p.waitForTimeout(300); await bild('11-lupp'); await p.waitForTimeout(400); await p.mouse.up();
  await p.waitForTimeout(200);
  await p.evaluate(() => window.__pv.valj('hand')); await hall(R.rygg.x, R.rygg.y, 600);
  await p.waitForTimeout(2600);
  // klipp klorna
  await p.evaluate(() => window.__pv.valj('klotang'));
  const klor = await p.evaluate(() => { const E = window.__pv.E(); return E.r.klor.map((c) => ({ x: E.ax + c.x, y: E.ay + c.y })); });
  for (const [i, c] of klor.entries()) { await hall(c.x, c.y, 40); if (i === 2) await bild('12-klipp'); }
  await p.evaluate(() => window.__pv.valj('schampo')); R = await reg();
  await gnid(R.kropp.x, R.kropp.y, 14, 4); await bild('13-schampo');
  await gnid(R.kropp.x, R.kropp.y, 14, 8);
  await p.evaluate(() => window.__pv.valj('dusch')); await gnid(R.kropp.x, R.kropp.y, 14, 3); await bild('14-dusch'); await gnid(R.kropp.x, R.kropp.y, 14, 8);
  await p.evaluate(() => window.__pv.valj('handduk')); await gnid(R.kropp.x, R.kropp.y, 14, 10);
  await p.waitForTimeout(400); await bild('15-katt-klar');
  const lage = await p.evaluate(() => ({ scen: window.__pv.scen(), fas: window.__pv.E()?.fas, si: window.__pv.E()?.si, modal: window.__pv.modal()?.typ }));
  console.log(stil, 'V', V.W + '×' + V.H, 'S', V.S, 'läge', JSON.stringify(lage));
  // tillbaka till väntrummet efter resultatet
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.__pv.satModal(null));
  await p.close();
}
await b.close(); srv.close();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel i konsolen');
