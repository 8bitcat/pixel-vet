// Balansen (1.0.8): flikarna i butiken, bättre verktyg, nivårutan, garderoben, diagnosmynten och ett erbjudande per pass → shots/tmp/balans/*.png
//   PORT=8961 node tools/prov-balans.mjs [sv,de,…]
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const PORT = +(process.env.PORT || 8961), SPRAK = (process.argv[2] || 'sv').split(','), VH = +(process.env.VH || 844), VW = +(process.env.VW || 390), srv = await startServer(PORT);
fs.mkdirSync('shots/tmp/balans', { recursive: true });
const b = await chromium.launch(), fel = []; let ok = 0; const kolla = (n, v) => { if (v) ok++; else fel.push('MISS ' + n); };
for (const lang of SPRAK) {
  const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, bypassCSP: true }), p = await ctx.newPage();
  p.on('pageerror', (e) => fel.push(lang + ': ' + e)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && fel.push(lang + ': ' + m.text()));
  await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ regler: 2, mynt: 900, xp: 0, niva: 7, agt: { rontgen: 1, matta: 1 }, forb: { lupp: 2, klotang: 6 }, botade: 60, ko: [], nr: 9, tut: 99, settV: {}, sessions: 3 })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
  await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${lang}&testkop=1${VH > 700 ? '&notch' : ''}`); await p.waitForFunction('window.KLAR'); await p.waitForTimeout(500);
  const V = await p.evaluate(() => ({ ...window.__pv.V })), f = VW / V.W, bild = (n) => p.screenshot({ path: `shots/tmp/balans/${n}-${lang}${VH === 844 ? '' : '-' + VH}.png` });
  const tryck = async (id) => { const r = await p.evaluate((i) => window.__pv.RK()[i], id); if (!r) throw new Error('saknas ' + id); await p.mouse.click((r.x + r.w / 2) * f, (r.y + r.h / 2) * f); await p.waitForTimeout(250); };
  const L = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__pv.L)));
  await tryck('bygg'); await bild('1-bygg'); await tryck('fl_verktyg'); await bild('2-verktyg');
  const l0 = await L(); await tryck('forb_hand'); const l1 = await L();
  kolla('förbättring kostar 40 och ger steg 1', l1.forb.hand === 1 && l0.mynt - l1.mynt === 40); await bild('3-kopt');
  await p.evaluate(() => { window.__pv.L.mynt = 5; }); await p.waitForTimeout(100); await tryck('forb_hand'); kolla('för få mynt köper inget', (await L()).forb.hand === 1);
  await p.evaluate(() => { window.__pv.satModal({ typ: 'niva', mynt: 0 }); }); await p.waitForTimeout(700); await bild('4-niva7');
  await p.evaluate(() => { window.__pv.L.niva = 8; window.__pv.satModal({ typ: 'niva', mynt: 0 }); }); await p.waitForTimeout(700); await bild('5-niva8');
  await p.evaluate(() => { window.__pv.L.niva = 11; window.__pv.satModal({ typ: 'niva', mynt: 0 }); }); await p.waitForTimeout(700); await bild('6-niva11');
  await p.evaluate(() => { window.__pv.L.niva = 25; window.__pv.satModal({ typ: 'niva', mynt: 50 }); }); await p.waitForTimeout(700); await bild('7-niva25');
  await p.evaluate(() => { window.__pv.satModal(null); window.__pv.L.niva = 7; }); await p.waitForTimeout(100); await tryck('vet'); await bild('8-garderob'); await tryck('g_stang');
  // resultatet: lönen räknar med det bättre verktyget, och Startpaketet visas bara en gång per pass
  const res = async (id) => { await p.evaluate((i) => { window.__pv.startaFall({ id: i, art: 'hund', namn: 'Bella', sjuk: ['klor'] }); }, id); await p.waitForTimeout(300); await p.evaluate(() => window.__pv.satModal({ typ: 'resultat' })); await p.waitForTimeout(2900); return p.evaluate(() => ({ mynt: window.__pv.modal().mynt, visat: !!window.__pv.modal().visat })); };
  const r1 = await res(501); await bild('9-resultat'); await p.evaluate(() => { window.__pv.satModal(null); window.__pv.tillbaka(); });
  const r2 = await res(502); await bild('10-resultat2'); await p.evaluate(() => { window.__pv.satModal(null); window.__pv.tillbaka(); });
  kolla('lönen: klor 25 + lupp 4 + klotång 12 = 41, fick ' + r1.mynt, r1.mynt === 41);
  kolla('erbjudandet högst en gång per pass', r1.visat && !r2.visat);
  // diagnosen ger 3 mynt en gång, även om patienten lämnas
  const diag = async () => { await p.evaluate(() => window.__pv.startaFall(window.__pv.L.ko.find((x) => x.id === 777) || (window.__pv.L.ko[0] = { id: 777, art: 'hund', namn: 'Bella', sjuk: ['klor'] }))); await p.waitForTimeout(1200); await p.evaluate(() => window.__pv.valj('lupp')); const R = await p.evaluate(() => { const E = window.__pv.E(), d = E.r.reg.tass_fram; return { x: E.ax + d.x, y: E.ay + d.y + 24 }; }); await p.mouse.move(R.x * f, R.y * f); await p.mouse.down(); await p.waitForTimeout(800); await p.mouse.up(); await p.waitForTimeout(150); };
  const m0 = (await L()).mynt; await diag(); await bild('11-diagnos'); const m1 = (await L()).mynt; await p.evaluate(() => window.__pv.tillbaka()); await diag(); const m2 = (await L()).mynt;
  kolla(`diagnosen ger 3 mynt en gång (${m0} ${m1} ${m2})`, m1 - m0 === 3 && m2 === m1);
  await p.evaluate(() => window.__pv.tillbaka());
  // Allt-i-ett: halva priset på förbättringarna
  await p.evaluate(async () => { (await import('/js/kop.js')).grantProduct('allt'); window.__pv.satModal({ typ: 'butik', flik: 'verktyg' }); }); await p.waitForTimeout(300); await bild('12-allt');
  const pris = await p.evaluate(async () => (await import('/js/spel.js')).forbPris('hand')); kolla('halva priset med Allt-i-ett: ' + pris, pris === 65);
  await ctx.close();
}
console.log(ok, 'kontroller klara | fel:', fel.length ? fel : 'inga'); await b.close(); srv.close(); process.exit(fel.length ? 1 : 0);
