// Omritningen: en bild av varje skärm och scen i 390×844, för före/efter.
//   PORT=8941 node tools/omritning.mjs fore|efter [bara,dessa,scener]   → tools/out/omritning/<scen>-<fore|efter>.png
// Scenerna körs i egna sidor, sex åt gången.
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const [SUF = 'efter', BARA] = process.argv.slice(2), UT = 'tools/out/omritning', LANG = process.env.LANG2 || 'sv';
fs.mkdirSync(UT, { recursive: true });
const VW = +(process.env.VW || 390), VH = +(process.env.VH || 844), PORT = +(process.env.PORT || 8941), srv = await startServer(PORT), b = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const ALLT = { badkar: 1, rontgen: 1, ultraljud: 1, matta: 1, soffa: 1, akvarium: 1, avdelning: 1, opsal: 1 };
const KO = [{ id: 1, art: 'hund', namn: 'Bella', sjuk: ['klor'] }, { id: 2, art: 'katt', namn: 'Sigge', sjuk: ['tagg'] }, { id: 3, art: 'kanin', namn: 'Fia', sjuk: ['fasting'] }];
const grund = (o = {}) => ({ mynt: 340, xp: 40, niva: 7, agt: ALLT, botade: 30, tut: 99, vetSett: 1, akutSett: 1, settV: Object.fromEntries('hand lupp klotang pincett salva fastingtang sprit spruta otoskop bomull droppar stetoskop termometer medicin nal forband rontgen gips schampo dusch handduk fil ultraljud skalpell'.split(' ').map((v) => [v, 1])), album: { hund: 3, katt: 3, kanin: 2, marsvin: 3, gris: 1, hamster: 3, lamm: 2 }, ko: KO, ...o });
const modal = (m, spar) => [spar || {}, async (p) => { await p.evaluate((m) => window.__pv.satModal(m), m); await p.waitForTimeout(700); }];
const fall = (art, sjuk, gor, extra = {}, spar = {}) => [spar, async (p, h) => { await p.evaluate((f) => window.__pv.startaFall(f), { id: 90, art, namn: 'Molly', sjuk, ...extra }); await p.waitForTimeout(1500); if (gor) await gor(p, h, await h.reg()); }];
const beh = (p, si = 0) => p.evaluate((si) => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'behandling'; E.si = si; E.prog = 0; E.bubblor = []; }, si);
const SCENER = {
  'vantrum-start': [{ niva: 1, agt: {}, mynt: 40, xp: 5, botade: 3 }], vantrum: [{}],
  'vantrum-akut': [{ ko: [{ id: 5, art: 'rav', namn: 'Nala', sjuk: ['sar'], akut: 1 }, ...KO.slice(1)] }, async (p) => p.waitForTimeout(1500)],
  avdelning: [{ vard: [{ sang: 0, art: 'katt', namn: 'Doris', till: Date.now() + 180000 }, { sang: 1, art: 'hund', namn: 'Sigge', till: Date.now() - 1000 }] }, async (p) => { await p.evaluate(() => window.__pv.gaTill('avdelning')); await p.waitForTimeout(700); }],
  opsal: [{ ko: [{ id: 7, art: 'kanin', namn: 'Molly', sjuk: ['op'] }, ...KO.slice(1)] }, async (p) => { await p.evaluate(() => window.__pv.gaTill('opsal')); await p.waitForTimeout(500); }],
  'undersok-start': fall('hund', ['klor'], null, {}, { niva: 1, agt: {} }),
  butik: modal({ typ: 'butik', sy: 0 }), 'butik-ned': modal({ typ: 'butik', sy: 300 }), meny: modal({ typ: 'meny' }), album: modal({ typ: 'album' }), sprak: modal({ typ: 'sprak' }), foralder: modal({ typ: 'foralder', k: 'starter' }), tack: modal({ typ: 'tack', k: 'bondgard' }), notis: modal({ typ: 'notis' }), niva: modal({ typ: 'niva' }),
  garderob: [{}, async (p, h) => { await h.tryck('vet'); await p.waitForTimeout(400); }],
  guide1: [{ tut: 0, niva: 1, agt: {}, ko: [] }], guide2: [{ tut: 0, niva: 1, agt: {}, ko: [] }, async (p, h) => { await h.tryck('ta_emot'); await p.waitForTimeout(1500); }],
  lupp: fall('katt', ['klor'], async (p, h, R) => { await p.evaluate(() => window.__pv.valj('lupp')); await h.ned(R.tass_fram.x, R.tass_fram.y + 24, 300); }),
  rontgen: fall('hund', ['benbrott'], async (p, h, R) => { await p.evaluate(() => window.__pv.valj('rontgen')); await h.ned(R.framben.x, R.framben.y + 35, 500); }),
  ultraljud: fall('gris', ['mage'], async (p, h, R) => { await p.evaluate(() => window.__pv.valj('ultraljud')); await h.ned(R.mage.x, R.mage.y + 35, 500); }),
  valpar: fall('katt', ['valpar'], async (p, h, R) => { await p.evaluate(() => window.__pv.valj('ultraljud')); await h.ned(R.mage.x, R.mage.y + 35, 500); }),
  bad: fall('hund', ['smuts'], async (p, h, R) => { await beh(p); await p.evaluate(() => window.__pv.valj('schampo')); await h.gnid(R.kropp.x, R.kropp.y, 16, 3); }),
  smuts: fall('gris', ['smuts']),
  gips: fall('rav', ['benbrott'], async (p, h, R) => { await beh(p, 1); await p.evaluate(() => window.__pv.valj('gips')); await h.gnid(R.framben.x, R.framben.y, 6, 2); }),
  sar: fall('fol', ['sar'], async (p) => { await beh(p, 2); await p.evaluate(() => { window.__pv.valj('nal'); window.__pv.E().stygn = 2; }); await p.waitForTimeout(200); }),
  operation: fall('kanin', ['op'], async (p, h, R) => { await beh(p, 1); await p.evaluate(() => window.__pv.valj('skalpell')); await h.gnid(R.mage.x, R.mage.y, 8, 2); await p.waitForTimeout(300); }),
  tagg: fall('lamm', ['tagg'], async (p, h, R) => { await beh(p); await p.evaluate(() => window.__pv.valj('pincett')); await p.waitForTimeout(100); }),
  skotsel: fall('marsvin', ['klor'], async (p) => { await p.evaluate(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'klar'; E.klarT = E.t; }); await p.waitForTimeout(1900); }),
  slapp: fall('uggla', ['sar'], async (p) => { await p.evaluate(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'klar'; E.klarT = E.t; }); await p.waitForTimeout(1900); }, { vild: 1 }),
  diagnos: fall('hamster', ['feber'], async (p) => { await p.evaluate(() => { const E = window.__pv.E(); E.clues.forEach((c) => (c.hittad = true)); E.fas = 'diagnosKlar'; }); await p.waitForTimeout(500); }),
  resultat: fall('hund', ['klor'], async (p) => { await p.evaluate(() => window.__pv.satModal({ typ: 'resultat' })); await p.waitForTimeout(2700); }, {}, { agt: { rontgen: 1 } }),
  lamna: fall('katt', ['ora'], async (p) => { await p.evaluate(() => window.__pv.satModal({ typ: 'lamna' })); await p.waitForTimeout(300); }),
  ...Object.fromEntries([['igelkott', 'taggar'], ['papegoja', 'nabb'], ['skoldpadda', 'skal'], ['uggla', 'sar'], ['rav', 'oga'], ['lamm', 'klor'], ['kanin', 'ora'], ['marsvin', 'fasting'], ['hamster', 'mage'], ['fol', 'feber'], ['gris', 'tagg']].map(([a, s]) => ['djur-' + a, fall(a, [s])])),
  arken: [{}, async (p) => {   // alla djur, ikoner och besvärsbilder på ett ark
    await p.evaluate(async () => {
      const D = await import('./js/djur.js'), U = await import('./js/stil.js'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 520; c.height = 760; g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 520, 760);
      D.ARTNAMN.forEach((a, i) => { const r = D.ritaDjur('dg', a, { k: 0.6 }); g.drawImage(r.c, (i % 4) * 130, Math.floor(i / 4) * 142 - 4); });
      U.IKONNAMN.forEach((n, i) => { const ik = U.ikon(n); g.drawImage(ik.c, 6 + (i % 22) * 23, 580 + Math.floor(i / 22) * 24); });
      ['klor', 'tagg', 'fasting', 'ora', 'feber', 'sar', 'oga', 'smuts', 'mage', 'valpar', 'nabb', 'skal', 'taggar', 'op', 'benbrott'].forEach((n, i) => { const ik = U.sjukIkon(n); g.drawImage(ik.c, 8 + i * 24, 720); });
      c.id = 'ark'; c.style.cssText = 'position:fixed;left:0;top:0;width:1040px;height:1520px;z-index:9;image-rendering:pixelated'; document.body.appendChild(c);
    });
    await p.setViewportSize({ width: 1040, height: 1520 }); await p.waitForTimeout(200);
  }],
};
const namn = Object.keys(SCENER).filter((n) => !BARA || BARA.split(',').some((x) => n.startsWith(x))), kvar = [...namn];
async function en(n) {
  const [spar, gor] = SCENER[n], ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, bypassCSP: true }), p = await ctx.newPage();
  p.on('pageerror', (e) => fel.push(n + ': ' + e.message)); p.on('console', (m) => m.type() === 'warning' && /ikon|ARK/.test(m.text()) && fel.push(n + ': ' + m.text()));
  await p.addInitScript((s) => { localStorage.setItem('pixelvet_v1', s); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); }, JSON.stringify(grund(spar)));
  await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&testkop=1${VH > 700 && VW < 700 ? '&notch' : ''}`); await p.waitForFunction(() => window.KLAR); await p.waitForTimeout(500);
  const V = await p.evaluate(() => ({ ...window.__pv.V })), f = VW / V.W, mus = (x, y) => [x * f, y * f];
  const h = {
    reg: () => p.evaluate(() => { const E = window.__pv.E(), o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y, r: d.r }; return o; }),
    ned: async (x, y, ms) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); await p.waitForTimeout(ms); },
    gnid: async (x, y, r, varv) => { await p.mouse.move(...mus(x, y)); await p.mouse.down(); for (let i = 0; i < varv * 12; i++) { const a = (i / 12) * Math.PI * 2; await p.mouse.move(...mus(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6)); await p.waitForTimeout(16); } },
    tryck: async (id) => { const r = await p.evaluate((id) => window.__pv.RK()[id], id); if (!r) throw new Error('ingen knapp ' + id); await p.mouse.click(...mus(r.x + r.w / 2, r.y + r.h / 2)); },
  };
  try { if (gor) await gor(p, h); await p.screenshot({ path: `${UT}/${n}-${SUF}.png` }); } catch (e) { fel.push(n + ': ' + e.message.split('\n')[0]); }
  await ctx.close();
}
await Promise.all(Array.from({ length: 6 }, async () => { while (kvar.length) await en(kvar.shift()); }));
// kontaktark för snabb överblick (12 per ark)
{ const p = await b.newPage({ viewport: { width: 1560, height: 1140 } }), bilder = namn.filter((n) => n !== 'arken' && fs.existsSync(`${UT}/${n}-${SUF}.png`));
  for (let i = 0; i < bilder.length; i += 12) { await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(6,260px);background:#222;color:#fff;font:10px sans-serif">${bilder.slice(i, i + 12).map((n) => `<div>${n}<img style="display:block" width=258 src="data:image/png;base64,${fs.readFileSync(`${UT}/${n}-${SUF}.png`).toString('base64')}"></div>`).join('')}</body>`); await p.waitForTimeout(150); await p.screenshot({ path: `${UT}/_ark${i / 12 + 1}-${SUF}.png` }); } }
console.log(namn.length, 'scener', SUF, '| fel:', fel.length ? fel : 'inga'); await b.close(); srv.close();
