// App Store-bilder av riktigt spel (2.3.3): node tools/storebilder.mjs [--sprak en,sv] [--bara iphone69,iphone65,ipad] [--iap]
// Sex stående bilder per språk: klorna, röntgen, badet, väntrummet, resultatet med stjärnor och vårdavdelningen.
// Hamnar i app/store/skarmbilder/<spelspråk>/<prefix>-<n>.png. --iap gör granskningsbilden av butiken (1242×2208 JPEG).
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
import path from 'node:path';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'nb', 'da', 'fi', 'pl', 'tr', 'id', 'cs'];
const SPRAK = arg('sprak', ALLA.join(',')).split(',');
const SET = { iphone69: { w: 440, h: 956, dpr: 3 }, iphone65: { w: 414, h: 896, dpr: 3 }, ipad: { w: 1032, h: 1376, dpr: 2 } };
const BARA = arg('bara', Object.keys(SET).join(',')).split(',').filter(Boolean);
const IAP = process.argv.includes('--iap');
const PORT = +(process.env.PORT || 8995);
const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const SPAR = { mynt: 186, xp: 40, niva: 5, agt: { badkar: 1, rontgen: 1, matta: 1, soffa: 1 }, botade: 30, tut: 99, vetSett: 1, settV: Object.fromEntries(['hand', 'lupp', 'klotang', 'pincett', 'salva', 'fastingtang', 'sprit', 'spruta', 'otoskop', 'bomull', 'droppar', 'stetoskop', 'termometer', 'medicin', 'nal', 'forband', 'rontgen', 'gips', 'schampo', 'dusch', 'handduk'].map((v) => [v, 1])), dag: { k: new Date().toISOString().slice(0, 10), n: 3, gava: false }, ko: [{ id: 1, art: 'hund', namn: 'Bella', sjuk: ['benbrott'] }, { id: 2, art: 'katt', namn: 'Sigge', sjuk: ['klor'] }, { id: 3, art: 'kanin', namn: 'Fia', sjuk: ['tagg'] }] };

async function sida(lang, s) {
  const p = await b.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr, bypassCSP: true });
  p.on('pageerror', (e) => fel.push(lang + ': ' + e.message));
  await p.addInitScript((sp) => { localStorage.setItem('pixelvet_v1', JSON.stringify(sp)); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); }, SPAR);
  await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${lang}&testkop=1${s.notch ? '&notch' : ''}`);
  await p.waitForFunction('window.KLAR'); await p.waitForTimeout(400);
  const V = await p.evaluate(() => ({ ...window.__pv.V })), f = s.w / V.W;
  const mus = (x, y) => [x * f, y * f];
  const reg = () => p.evaluate(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y, r: d.r }; return o; });
  const gnid = async (x, y, r, varv) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); for (let i = 0; i < varv * 12; i++) { const a = (i / 12) * Math.PI * 2; await p.mouse.move(...mus(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6)); await p.waitForTimeout(16); } await p.mouse.up(); };
  return { p, V, mus, reg, gnid };
}
async function serie(lang, namn, s) {
  const ut = path.join('app', 'store', 'skarmbilder', lang); fs.mkdirSync(ut, { recursive: true });
  const { p, mus, reg, gnid } = await sida(lang, { ...s, notch: namn !== 'ipad' });
  const bild = (n) => p.screenshot({ path: path.join(ut, `${namn}-${n}.png`) });
  const hall = async (x, y, ms) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(150); };
  // 4 väntrummet (spelet startar där)
  await bild(4);
  // 1 katt med långa klor + lerig: lupp, känn, klipp (bilden mitt i klippet)
  await p.evaluate(() => window.__pv.startaFall({ id: 902, art: 'katt', namn: 'Sigge', sjuk: ['klor', 'smuts'] }));
  await p.waitForTimeout(900); let R = await reg();
  await p.evaluate(() => window.__pv.valj('lupp')); await hall(R.tass_fram.x, R.tass_fram.y + 24, 700);
  await p.evaluate(() => window.__pv.valj('hand')); await hall(R.rygg.x, R.rygg.y, 600);
  await p.waitForTimeout(2600);
  await p.evaluate(() => window.__pv.valj('klotang'));
  const klor = await p.evaluate(() => { const E = window.__pv.E(); return E.r.klor.map((c) => ({ x: E.ax + c.x, y: E.ay + c.y })); });
  for (const [i, c] of klor.entries()) { await hall(c.x, c.y, 40); if (i === 2) { await p.mouse.move(...mus(klor[3].x, klor[3].y)); await p.mouse.down(); await p.waitForTimeout(30); await bild(1); await p.mouse.up(); } }
  // 3 badet: skum
  await p.evaluate(() => window.__pv.valj('schampo')); R = await reg();
  await gnid(R.kropp.x, R.kropp.y, 14, 6);
  await p.mouse.move(...mus(R.kropp.x, R.kropp.y)); await p.mouse.down(); await p.mouse.move(...mus(R.kropp.x + 8, R.kropp.y), { steps: 3 }); await bild(3); await p.mouse.up();
  // 2 röntgen: hund med brutet ben
  await p.evaluate(() => { window.__pv.satModal(null); window.__pv.startaFall({ id: 901, art: 'hund', namn: 'Bella', sjuk: ['benbrott'] }); });
  await p.waitForTimeout(900); R = await reg();
  await p.evaluate(() => window.__pv.valj('hand')); await hall(R.framben.x, R.framben.y, 700);
  await p.evaluate(() => window.__pv.valj('rontgen'));
  await p.mouse.move(...mus(R.framben.x, R.framben.y + 35)); await p.mouse.down(); await p.waitForTimeout(900); await bild(2); await p.waitForTimeout(500); await p.mouse.up();
  // 5 resultatet: gipsa klart, stjärnor och mynt
  await p.waitForTimeout(2800);
  await p.evaluate(() => window.__pv.valj('spruta')); R = await reg(); await hall(R.framben.x, R.framben.y, 1250);
  await p.evaluate(() => window.__pv.valj('gips')); for (let i = 0; i < 6; i++) { await gnid(R.framben.x, R.framben.y, 6, 5); await p.waitForTimeout(500); if (await p.evaluate(() => !!window.__pv.RK().vard_klar)) break; }
  await p.waitForTimeout(4500);
  const kl = await p.evaluate(() => window.__pv.RK().vard_klar); await p.mouse.click(...mus(kl.x + kl.w / 2, kl.y + kl.h / 2)); await p.waitForTimeout(2600); await bild(5);
  // 6 vårdavdelningen: tre djur vilar
  await p.evaluate(() => { const g = window.__pv; g.satModal(null); Object.assign(g.L.agt, { avdelning: 1, opsal: 1 }); g.L.vard = [{ sang: 0, art: 'katt', namn: 'Doris', till: Date.now() + 180000 }, { sang: 1, art: 'hund', namn: 'Sigge', till: Date.now() - 1000 }, { sang: 2, art: 'kanin', namn: 'Fia', till: Date.now() + 90000 }]; g.gaTill('avdelning'); });
  await p.waitForTimeout(900); await bild(6);
  await p.close();
}
for (const lang of SPRAK) for (const k of BARA.filter((x) => SET[x])) { await serie(lang, k, SET[k]); console.log('✓', lang, k); }
if (IAP) {
  const { p } = await sida('en', { w: 414, h: 736, dpr: 3 });
  await p.evaluate(() => { window.__pv.L.mynt = 60; window.__pv.L.agt = { matta: 1 }; window.__pv.satModal({ typ: 'butik' }); }); await p.waitForTimeout(300);
  fs.mkdirSync('app/store/iap', { recursive: true });
  await p.screenshot({ path: 'app/store/iap/granskning.jpg', type: 'jpeg', quality: 92 });
  console.log('✓ app/store/iap/granskning.jpg');
  // p3: djurpaketen längre ned i listan
  for (let i = 0; i < 20; i++) { const ok = await p.evaluate(() => { const r = window.__pv.RK().kop_vilda; return !!r && r.y + r.h < window.__pv.V.H * 0.55; }); if (ok) break; await p.evaluate(() => { const m = window.__pv.modal(); m.sy = (m.sy || 0) + 24; }); await p.waitForTimeout(80); }
  await p.waitForTimeout(200); await p.screenshot({ path: 'app/store/iap/granskning-paket.jpg', type: 'jpeg', quality: 92 });
  console.log('✓ app/store/iap/granskning-paket.jpg'); await p.close();
}
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
