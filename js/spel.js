// Spelets innehåll och läge: sjukdomarna (ledtrådar + behandlingssteg), arterna, maskinerna och inredningen,
// nivåerna och patientkön. Texterna ligger i text.js (nycklar här).
import { ARTER } from './djur.js';

// v = verktyg, del = kroppsdel (djur.js reg), typ: tryck (tryck på varje mål), dra (ta tag och dra bort),
// gnid (gnid över delen tills mätaren är full), hall (håll verktyget still på delen)
export const SJUK = {
  klor: { niva: 1, pris: 22, ledtradar: [{ v: 'lupp', del: ['tass_fram', 'tass_bak'], fynd: 'fy_klor' }],
    steg: [{ v: 'klotang', typ: 'tryck', mal: 'klor', text: 'st_klor' }] },
  tagg: { niva: 1, pris: 26, ledtradar: [{ v: 'hand', del: ['tass_bak', 'bakben'], fynd: 'fy_tagg1', ont: 1 }, { v: 'lupp', del: ['tass_bak', 'tagg'], fynd: 'fy_tagg2' }],
    steg: [{ v: 'pincett', typ: 'dra', del: 'tagg', text: 'st_tagg' }, { v: 'salva', typ: 'gnid', del: 'tass_bak', mangd: 0.6, text: 'st_salva' }] },
  fasting: { niva: 2, pris: 24, ledtradar: [{ v: 'lupp', del: ['nacke', 'huvud'], fynd: 'fy_fasting' }],
    steg: [{ v: 'fastingtang', typ: 'dra', del: 'nacke', text: 'st_fasting' }, { v: 'sprit', typ: 'hall', del: 'nacke', tid: 0.8, text: 'st_sprit' }] },
  ora: { niva: 3, pris: 30, ledtradar: [{ v: 'otoskop', del: ['ora'], fynd: 'fy_ora', hall: 0.8 }],
    steg: [{ v: 'bomull', typ: 'gnid', del: 'ora', mangd: 0.6, text: 'st_ora1' }, { v: 'droppar', typ: 'hall', del: 'ora', tid: 1, text: 'st_ora2' }] },
  feber: { niva: 4, pris: 34, ledtradar: [{ v: 'termometer', del: ['ora', 'mun'], fynd: 'fy_feber', hall: 1.2 }, { v: 'stetoskop', del: ['brost', 'kropp', 'sida', 'mage'], fynd: 'fy_rossel', hall: 1 }],
    steg: [{ v: 'medicin', typ: 'hall', del: 'mun', tid: 0.7, text: 'st_medicin' }, { v: 'spruta', typ: 'hall', del: 'nacke', tid: 1, text: 'st_vaccin' }] },
  sar: { niva: 5, pris: 40, ledtradar: [{ v: 'lupp', del: ['sar', 'sida', 'kropp'], fynd: 'fy_sar' }],
    steg: [{ v: 'sprit', typ: 'gnid', del: 'sar', mangd: 0.5, text: 'st_sar1' }, { v: 'spruta', typ: 'hall', del: 'sar', tid: 0.8, text: 'st_bedov' }, { v: 'nal', typ: 'tryck', mal: 'stygn', text: 'st_sy' }, { v: 'forband', typ: 'hall', del: 'sar', tid: 0.6, text: 'st_forband' }] },
  oga: { niva: 5, pris: 36, ledtradar: [{ v: 'lupp', del: ['oga', 'huvud'], fynd: 'fy_oga' }],
    steg: [{ v: 'bomull', typ: 'gnid', del: 'oga', mangd: 0.4, text: 'st_oga1' }, { v: 'droppar', typ: 'hall', del: 'oga', tid: 0.8, text: 'st_oga2' }] },
  smuts: { niva: 1, maskin: 'badkar', pris: 32, ledtradar: [{ v: 'hand', del: ['rygg', 'kropp', 'sida', 'mage'], fynd: 'fy_smuts' }],
    steg: [{ v: 'schampo', typ: 'gnid', del: 'kropp', mangd: 1.4, text: 'st_schampo' }, { v: 'dusch', typ: 'gnid', del: 'kropp', mangd: 1.1, text: 'st_dusch' }, { v: 'handduk', typ: 'gnid', del: 'kropp', mangd: 0.9, text: 'st_handduk' }] },
  benbrott: { niva: 2, maskin: 'rontgen', pris: 55, ledtradar: [{ v: 'hand', del: ['framben', 'tass_fram'], fynd: 'fy_ben1', ont: 1 }, { v: 'rontgen', del: ['framben'], fynd: 'fy_ben2', hall: 1.1 }],
    steg: [{ v: 'spruta', typ: 'hall', del: 'framben', tid: 1, text: 'st_bedov' }, { v: 'gips', typ: 'gnid', del: 'framben', mangd: 1, text: 'st_gips' }] },
  // s4: ultraljudet ser in i magen (arter = vilka djur som kan få det)
  mage: { niva: 6, maskin: 'ultraljud', pris: 46, arter: ['hund', 'katt', 'kanin', 'marsvin', 'hamster', 'gris', 'lamm', 'rav', 'fol'], ledtradar: [{ v: 'hand', del: ['mage', 'kropp'], fynd: 'fy_mage1', ont: 1 }, { v: 'ultraljud', del: ['mage', 'kropp'], fynd: 'fy_mage2' }],
    steg: [{ v: 'medicin', typ: 'hall', del: 'mun', tid: 0.8, text: 'st_mage1' }, { v: 'spruta', typ: 'hall', del: 'nacke', tid: 0.8, text: 'st_mage2' }] },
  valpar: { niva: 6, maskin: 'ultraljud', pris: 50, arter: ['hund', 'katt', 'kanin', 'gris', 'lamm'], ledtradar: [{ v: 'stetoskop', del: ['mage', 'kropp', 'brost'], fynd: 'fy_valp1' }, { v: 'ultraljud', del: ['mage', 'kropp'], fynd: 'fy_valp2' }],
    steg: [{ v: 'medicin', typ: 'hall', del: 'mun', tid: 0.8, text: 'st_valp' }] },
  // s1: besvär som bara en art får (art)
  nabb: { niva: 6, art: 'papegoja', pris: 44, ledtradar: [{ v: 'lupp', del: ['mun', 'huvud'], fynd: 'fy_nabb' }],
    steg: [{ v: 'fil', typ: 'gnid', del: 'mun', mangd: 0.7, text: 'st_nabb' }] },
  taggar: { niva: 6, art: 'igelkott', pris: 40, ledtradar: [{ v: 'lupp', del: ['rygg', 'kropp', 'nacke'], fynd: 'fy_taggar' }],
    steg: [{ v: 'pincett', typ: 'dra', del: 'rygg', text: 'st_taggar' }, { v: 'salva', typ: 'gnid', del: 'rygg', mangd: 0.4, text: 'st_salva' }] },
  skal: { niva: 7, art: 'skoldpadda', pris: 48, ledtradar: [{ v: 'hand', del: ['rygg', 'kropp', 'sida'], fynd: 'fy_skal1', ont: 1 }, { v: 'lupp', del: ['rygg', 'sida'], fynd: 'fy_skal2' }],
    steg: [{ v: 'sprit', typ: 'gnid', del: 'rygg', mangd: 0.5, text: 'st_skal1' }, { v: 'salva', typ: 'gnid', del: 'rygg', mangd: 0.8, text: 'st_skal2' }] },
  // s5: operationssalen. Djuret har svalt en boll: sövs, opereras, sys och får förband (behandlas i operationssalen)
  op: { niva: 7, maskin: 'opsal', pris: 70, arter: ['hund', 'katt', 'kanin', 'marsvin', 'hamster', 'gris', 'lamm', 'rav', 'fol'], ledtradar: [{ v: 'hand', del: ['mage', 'kropp'], fynd: 'fy_mage1', ont: 1 }, { v: 'ultraljud', del: ['mage', 'kropp'], fynd: 'fy_op2' }],
    steg: [{ v: 'spruta', typ: 'hall', del: 'nacke', tid: 1, text: 'st_sov' }, { v: 'skalpell', typ: 'gnid', del: 'mage', mangd: 0.35, text: 'st_snitt' }, { v: 'pincett', typ: 'dra', del: 'mage', text: 'st_ut' }, { v: 'nal', typ: 'gnid', del: 'mage', mangd: 0.45, text: 'st_opsy' }, { v: 'forband', typ: 'hall', del: 'mage', tid: 0.6, text: 'st_forband' }] },
};

// verktygslådan i den ordning den visas
export const VERKTYG = ['hand', 'lupp', 'stetoskop', 'termometer', 'otoskop', 'rontgen', 'ultraljud', 'klotang', 'pincett', 'fastingtang', 'salva', 'sprit', 'bomull', 'droppar', 'medicin', 'spruta', 'skalpell', 'nal', 'forband', 'fil', 'gips', 'schampo', 'dusch', 'handduk'];
// verktyg som kräver en maskin
export const VERKTYG_KRAV = { ultraljud: 'ultraljud', rontgen: 'rontgen', gips: 'rontgen', schampo: 'badkar', dusch: 'badkar', handduk: 'badkar', skalpell: 'opsal' };
// verktygen öppnas per nivå (apprapporten u2: första patienten har fyra verktyg, sedan kommer ett nytt i taget).
// Salvan kommer efter första botade patienten, så att «Nytt!» syns redan andra gången.
export const VERKTYG_NIVA = { hand: 1, lupp: 1, klotang: 1, pincett: 1, salva: 1, rontgen: 1, gips: 1, schampo: 1, dusch: 1, handduk: 1, fastingtang: 2, sprit: 2, spruta: 2, otoskop: 3, bomull: 3, droppar: 3, stetoskop: 4, termometer: 4, medicin: 4, nal: 5, forband: 5, fil: 6, ultraljud: 6, skalpell: 7 };
// verktygslådan visar undersökningens verktyg under undersökningen och behandlingens under behandlingen
export const UNDERSOK = ['hand', 'lupp', 'stetoskop', 'termometer', 'otoskop', 'rontgen', 'ultraljud'];
export function verktygOk(v) {
  if (VERKTYG_KRAV[v] && !L.agt[VERKTYG_KRAV[v]]) return false;
  if (v === 'salva' && L.botade < 1 && L.niva < 2) return false;
  return (VERKTYG_NIVA[v] || 1) <= L.niva;
}
// alla verktyg ett fall behöver
export const sjukVerktyg = (k) => [...SJUK[k].ledtradar.map((l) => l.v), ...SJUK[k].steg.map((s) => s.v)];
// hålltid vid undersökning
export const HALL = { hand: 0.45, lupp: 0.5, stetoskop: 0.9, termometer: 1.1, otoskop: 0.7, rontgen: 1.0, ultraljud: 1.0 };

export const ART_NIVA = { hund: 1, katt: 1, kanin: 1, marsvin: 2, gris: 3, hamster: 3, lamm: 4, rav: 5, uggla: 5, igelkott: 6, papegoja: 6, fol: 7, skoldpadda: 7 };
// p3: djurpaketen öppnar tre arter direkt, oavsett nivå (allt-i-ett öppnar båda). Arterna kommer också med nivåerna.
export const PAKET = { bondgard: ['gris', 'lamm', 'fol'], vilda: ['rav', 'igelkott', 'uggla'] };
export const PAKET_OPPEN = new Set();
export function oppnaPaket(k) { for (const a of k === 'allt' ? Object.values(PAKET).flat() : PAKET[k] || []) PAKET_OPPEN.add(a); }
export const artOppen = (a) => (ART_NIVA[a] || 1) <= L.niva || PAKET_OPPEN.has(a);
export const NAMN = ['Bella', 'Sigge', 'Molly', 'Lufsen', 'Nala', 'Pricken', 'Doris', 'Kexet', 'Milo', 'Tussan', 'Bamse', 'Luna', 'Ozzy', 'Fia', 'Morris', 'Elsa', 'Pelle', 'Smulan', 'Rocky', 'Ville', 'Saga', 'Nisse', 'Ronja', 'Bosse', 'Kanel', 'Muffin', 'Toffee', 'Pippi', 'Leo', 'Majken'];

// butiken: maskiner öppnar nya fall, inredning gör väntrummet finare och ger fler stjärnor
export const BUTIK = [
  { id: 'badkar', typ: 'maskin', ikon: 'badkar', pris: 80, niva: 1, rum: 'undersok', text: 'bu_badkar' },
  { id: 'rontgen', typ: 'maskin', ikon: 'rontgen', pris: 200, niva: 2, rum: 'undersok', text: 'bu_rontgen' },
  { id: 'matta', typ: 'dekor', ikon: 'matta', pris: 60, niva: 1, rum: 'vantrum', text: 'bu_matta' },
  { id: 'soffa', typ: 'dekor', ikon: 'soffa', pris: 110, niva: 2, rum: 'vantrum', text: 'bu_soffa' },
  { id: 'akvarium', typ: 'dekor', ikon: 'akvarium', pris: 160, niva: 3, rum: 'vantrum', text: 'bu_akvarium' },
  { id: 'ultraljud', typ: 'maskin', ikon: 'ultraljud', pris: 260, niva: 6, rum: 'undersok', text: 'bu_ultraljud' },   // s4
  // s5: två rum till, som nås med pilen i väntrummet
  { id: 'avdelning', typ: 'rum', ikon: 'sang', pris: 300, niva: 4, text: 'bu_avdelning', ger: 'avd_ger' },
  { id: 'opsal', typ: 'rum', ikon: 'oplampa', pris: 450, niva: 7, text: 'bu_opsal' },
];
// s5: vårdavdelningen. Djur med svåra besvär vilar i en säng efter behandlingen och kan hämtas mot mynt när de sovit klart
export const VARD_SJUK = ['benbrott', 'sar', 'mage', 'op'], VARD_SANGAR = 3, VILA_MS = 5 * 60 * 1000, VILA_MYNT = 25;

export const xpTill = (n) => 30 + (n - 1) * 25;

// ---------- läget ----------
const NYCKEL = 'pixelvet_v1';
// tut = guidens steg (0 = början, 99 = klar), settV = verktyg spelaren har sett (annars «Nytt!»),
// dag = dagens patienter { k: datum, n: botade i dag, gava: gåvan tagen }, sessions/days/firstAt för betyg och statistik
export const L = { mynt: 40, xp: 0, niva: 1, agt: {}, botade: 0, ko: [], nr: 0, stil: null, sett: {}, tut: 0, settV: { hand: 1, lupp: 1, klotang: 1, pincett: 1 }, dag: { k: '', n: 0, gava: false }, sessions: 0, days: [], firstAt: 0, dra: 0, nyttT: 0, album: {}, vet: null, vetAgt: {}, vetSett: 0, akutSett: 0, vard: [] };
export let nySpelare = false;
export function ladda() {
  let rad = null, o = {}; try { rad = localStorage.getItem(NYCKEL); o = JSON.parse(rad || '{}') || {}; } catch {}
  nySpelare = !rad;
  Object.assign(L, o);
  // spelare från före guiden (sparning utan tut) har redan spelat: ingen guide, och verktygen de har räknas som sedda
  if (rad && o.tut === undefined) L.tut = 99;
  if (rad && !o.settV) { L.settV = {}; for (const v of VERKTYG) if (verktygOk(v)) L.settV[v] = 1; }
  L.album ||= {}; L.vetAgt ||= {}; L.vard ||= [];
  if (nySpelare) L.ko = [guidePatient()];
  fyllKo();
}
// guidens patient: en hund med långa klor (luppen hittar, klotången klipper)
export const guidePatient = () => ({ id: 'g' + Date.now(), art: 'hund', namn: 'Saga', sjuk: ['klor'], guide: 1 });
// dagens patienter: fem botade om dagen ger en gåva
export const DAG_MAL = 5, DAG_GAVA = 50;
export const dagKey = (ms = Date.now()) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function dagNu() { const k = dagKey(); if (L.dag?.k !== k) L.dag = { k, n: 0, gava: false }; return L.dag; }
export function spara() { try { localStorage.setItem(NYCKEL, JSON.stringify(L)); } catch {} }

const slump = (a) => a[Math.floor(Math.random() * a.length)];
export function tillgangligaSjuk() { return Object.entries(SJUK).filter(([k, s]) => s.niva <= L.niva && (!s.maskin || L.agt[s.maskin]) && sjukVerktyg(k).every(verktygOk)).map(([k]) => k); }
export function nyttFall() {
  const arter = Object.keys(ARTER).filter(artOppen);
  const art = slump(arter), utan = ARTER[art].utan || [];
  const pool = tillgangligaSjuk().filter((s) => (!SJUK[s].art || SJUK[s].art === art) && (!SJUK[s].arter || SJUK[s].arter.includes(art)) && !utan.includes(s));
  // svårare fall ju högre nivå: fler sjukdomar på samma djur
  let n = 1; if (L.niva >= 4 && Math.random() < 0.35) n = 2; if (L.niva >= 7 && Math.random() < 0.3) n = 3;
  // nya saker först: en sjukdom som aldrig setts kommer gärna direkt
  const nya = pool.filter((s) => !L.sett[s]);
  const sjuk = [];
  // arter med ett eget besvär (s1) kommer oftast med just det
  const egen = pool.filter((s) => SJUK[s].art === art);
  if (egen.length && (Math.random() < 0.6 || !L.sett[egen[0]])) sjuk.push(egen[0]);
  else if (nya.length) sjuk.push(nya[0]);
  while (sjuk.length < n && sjuk.length < pool.length) { const s = slump(pool); if (!sjuk.includes(s)) sjuk.push(s); }
  if (!sjuk.length) sjuk.push(utan.includes('klor') ? 'tagg' : 'klor');
  if (sjuk.includes('op')) sjuk.splice(0, sjuk.length, 'op');   // s5: en operation är hela besöket
  L.nr++;
  const upptagna = new Set((L.ko || []).map((f) => f.namn)), lediga = NAMN.filter((n) => !upptagna.has(n));   // aldrig två med samma namn i kön
  // s9: vilda djur (ugglan alltid, igelkotten ibland) släpps ut genom fönstret när de är friska
  const vild = ARTER[art].vild || (art === 'igelkott' && Math.random() < 0.4) ? 1 : 0;
  return { id: L.nr, art, namn: slump(lediga.length ? lediga : NAMN), sjuk, ...(vild ? { vild } : {}) };
}
// s8: akutfall från nivå 6. Ungefär var femte ny patient kommer med ambulans och går först i kön (den första alltid)
export const AKUT_NIVA = 6, AKUT_TID = 80;
const AKUT_SJUK = ['benbrott', 'sar', 'mage', 'feber'];
export function fyllKo() {
  L.ko ||= [];
  while (L.ko.length < 3) {
    const f = nyttFall();
    if (L.niva >= AKUT_NIVA && L.tut >= 99 && !L.ko.some((x) => x.akut || x.guide) && (!L.akutSett || Math.random() < 0.2)) {
      const utan = ARTER[f.art].utan || [], pool = tillgangligaSjuk().filter((s) => AKUT_SJUK.includes(s) && !SJUK[s].art && (!SJUK[s].arter || SJUK[s].arter.includes(f.art)) && !utan.includes(s));
      if (pool.length) { f.sjuk = [slump(pool)]; f.akut = 1; L.ko.unshift(f); continue; }
    }
    L.ko.push(f);
  }
}
