// Gamla sparfiler (balansen 1.0.8): läget sparas av den gamla koden och laddas i den nya. Allt som var öppet ska vara öppet, inget pris eller nivåkrav får vara högre.
//   node tools/prov-sparfiler.mjs <mapp med gamla js/>   (t.ex. git worktree av v1.0.7, eller balansagenten/kopior/pixelvet/js)
import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const JAG = fileURLToPath(import.meta.url), NY = path.resolve(path.dirname(JAG), '../js');
if (process.argv[2] === '--las') {
  const [, , , mapp, lagring] = process.argv, L0 = JSON.parse(lagring), inget = () => {};
  globalThis.localStorage = { getItem: (k) => L0[k] ?? null, setItem: (k, v) => { L0[k] = String(v); }, removeItem: (k) => { delete L0[k]; } };
  const ctx = new Proxy({}, { get: (_, k) => (k === 'getImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : inget), set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) }; globalThis.window = {};
  const S = await import(pathToFileURL(path.join(mapp, 'spel.js')).href), K = await import(pathToFileURL(path.join(mapp, 'kop.js')).href), L = S.L;
  S.ladda(); K.fyllAllt(); S.spara();
  const v = { regler: L.regler, mynt: L.mynt, xp: L.xp, niva: L.niva, botade: L.botade, agt: Object.keys(L.agt).sort(), klader: L.vetAgt, album: L.album, vard: (L.vard || []).length, ko: L.ko.map((f) => f.art + f.sjuk), arter: Object.keys(S.ART_NIVA).filter(S.artOppen).sort(), sjuk: S.tillgangligaSjuk().sort(), verktyg: S.VERKTYG.filter(S.verktygOk), butik: Object.fromEntries(S.BUTIK.map((b) => [b.id, [b.pris, b.niva]])), xpTill: S.xpTill(L.niva), nasta: S.xpTill(L.niva + 1), ART: { ...S.ART_NIVA }, VN: { ...S.VERKTYG_NIVA }, SN: Object.fromEntries(Object.entries(S.SJUK).map(([k, s]) => [k, s.niva])) };
  console.log(JSON.stringify({ v, L0 })); process.exit(0);
}
const las = (mapp, lagring) => JSON.parse(execFileSync(process.execPath, [JAG, '--las', mapp, JSON.stringify(lagring)], { encoding: 'utf8' }).trim().split('\n').pop());
const GAMMAL = path.resolve(process.argv[2]), alla = { badkar: 1, rontgen: 1, ultraljud: 1, matta: 1, soffa: 1, akvarium: 1, avdelning: 1, opsal: 1 };
const spar = (o, kop) => ({ pixelvet_v1: JSON.stringify(o), ...(kop ? { 'pixelvet.kop': JSON.stringify({ own: kop, tx: [] }) } : {}) });
const FILER = {
  'en botad': spar({ mynt: 62, xp: 20, niva: 1, botade: 1, tut: 99, ko: [], agt: {} }), 'nivå 2, badkar': spar({ mynt: 150, xp: 40, niva: 2, botade: 5, tut: 99, ko: [], agt: { badkar: 1 }, settV: { hand: 1 } }),
  'nivå 4, sparar till avdelningen': spar({ mynt: 280, xp: 100, niva: 4, botade: 14, tut: 99, ko: [{ id: 1, art: 'lamm', namn: 'Fia', sjuk: ['feber', 'ora'] }], agt: { badkar: 1, rontgen: 1 } }),
  'nivå 6, akut i kön': spar({ mynt: 90, xp: 12, niva: 6, botade: 30, tut: 99, ko: [{ id: 4, art: 'igelkott', namn: 'Leo', sjuk: ['taggar'], vild: 1 }, { id: 5, art: 'hund', namn: 'Milo', sjuk: ['benbrott'], akut: 1, ank: 1 }], agt: { badkar: 1, rontgen: 1, avdelning: 1, ultraljud: 1 }, vard: [{ sang: 0, art: 'hund', namn: 'Bella', till: 5 }] }),
  'nivå 7, sparar till operationssalen': spar({ mynt: 430, xp: 170, niva: 7, botade: 44, tut: 99, ko: [], agt: { ...alla, opsal: undefined }, vetAgt: { mossa3: 1 } }),
  'nivå 32, 48 000 mynt': spar({ mynt: 48096, xp: 700, niva: 32, botade: 582, tut: 99, ko: [], agt: alla, album: { hund: 3 }, vetAgt: { mossa7: 1, rock6: 1 } }),
  'före guiden (ingen tut)': spar({ mynt: 200, xp: 5, niva: 3, botade: 9, agt: { badkar: 1 } }),
  'köpt allt': spar({ mynt: 900, xp: 5, niva: 3, botade: 9, tut: 99, ko: [], agt: alla }, { allt: true }), 'köpt djurpaketen': spar({ mynt: 90, xp: 5, niva: 2, botade: 6, tut: 99, ko: [], agt: {} }, { bondgard: true, vilda: true }),
  'köpt startpaketet före första patienten': spar({ mynt: 340, xp: 0, niva: 1, botade: 0, tut: 0, ko: [], agt: { badkar: 1, rontgen: 1 } }, { starter: true }), 'trasig fil': { pixelvet_v1: '{"mynt":' }, 'ny spelare': {},
};
let fel = 0; const kolla = (n, v) => { if (!v) { fel++; console.log('  MISS ' + n); } };
for (const [namn, fil] of Object.entries(FILER)) {
  const { v: a, L0 } = las(GAMMAL, fil), { v: b, L0: L1 } = las(NY, namn === 'ny spelare' || namn === 'trasig fil' ? fil : L0), { v: c } = las(NY, L1), { v: d } = las(GAMMAL, L1);
  const gammal = a.botade > 0; console.log(`${namn}: regler ${b.regler}, ${b.arter.length} djur, ${b.sjuk.length} besvär, ${b.verktyg.length} verktyg, ${b.mynt} mynt, nivå ${b.niva}`);
  for (const k of ['mynt', 'xp', 'niva', 'botade', 'vard']) kolla(k + ` ${a[k]} → ${b[k]}`, a[k] === b[k]);
  for (const k of ['agt', 'klader', 'album']) kolla(k, JSON.stringify(a[k]) === JSON.stringify(b[k]));
  for (const k of ['arter', 'sjuk', 'verktyg']) kolla(`${k} låst: ` + a[k].filter((x) => !b[k].includes(x)), a[k].every((x) => b[k].includes(x)));
  if (gammal) { kolla('kön', JSON.stringify(a.ko) === JSON.stringify(b.ko) || !fil.pixelvet_v1.includes('"ko":[{')); for (const k of ['butik', 'xpTill', 'nasta', 'ART', 'VN', 'SN']) kolla(k + ' ändrad', JSON.stringify(a[k]) === JSON.stringify(b[k])); }
  kolla('samma regler efter omstart', c.regler === b.regler && b.regler === (gammal ? 1 : 2)); kolla('gamla koden kan läsa filen (rollback)', d.mynt === b.mynt && d.niva === b.niva);
}
console.log(Object.keys(FILER).length, 'sparfiler |', fel ? fel + ' FEL' : 'inget förlorat, inget låst, inget dyrare'); process.exit(fel ? 1 : 0);
