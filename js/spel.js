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
  fasting: { niva: 1, pris: 24, ledtradar: [{ v: 'lupp', del: ['nacke', 'huvud'], fynd: 'fy_fasting' }],
    steg: [{ v: 'fastingtang', typ: 'dra', del: 'nacke', text: 'st_fasting' }, { v: 'sprit', typ: 'hall', del: 'nacke', tid: 0.8, text: 'st_sprit' }] },
  ora: { niva: 2, pris: 30, ledtradar: [{ v: 'otoskop', del: ['ora'], fynd: 'fy_ora', hall: 0.8 }],
    steg: [{ v: 'bomull', typ: 'gnid', del: 'ora', mangd: 0.6, text: 'st_ora1' }, { v: 'droppar', typ: 'hall', del: 'ora', tid: 1, text: 'st_ora2' }] },
  feber: { niva: 3, pris: 34, ledtradar: [{ v: 'termometer', del: ['ora', 'mun'], fynd: 'fy_feber', hall: 1.2 }, { v: 'stetoskop', del: ['brost', 'kropp', 'sida', 'mage'], fynd: 'fy_rossel', hall: 1 }],
    steg: [{ v: 'medicin', typ: 'hall', del: 'mun', tid: 0.7, text: 'st_medicin' }, { v: 'spruta', typ: 'hall', del: 'nacke', tid: 1, text: 'st_vaccin' }] },
  sar: { niva: 4, pris: 40, ledtradar: [{ v: 'lupp', del: ['sar', 'sida', 'kropp'], fynd: 'fy_sar' }],
    steg: [{ v: 'sprit', typ: 'gnid', del: 'sar', mangd: 0.5, text: 'st_sar1' }, { v: 'spruta', typ: 'hall', del: 'sar', tid: 0.8, text: 'st_bedov' }, { v: 'nal', typ: 'tryck', mal: 'stygn', text: 'st_sy' }, { v: 'forband', typ: 'hall', del: 'sar', tid: 0.6, text: 'st_forband' }] },
  oga: { niva: 5, pris: 36, ledtradar: [{ v: 'lupp', del: ['oga', 'huvud'], fynd: 'fy_oga' }],
    steg: [{ v: 'bomull', typ: 'gnid', del: 'oga', mangd: 0.4, text: 'st_oga1' }, { v: 'droppar', typ: 'hall', del: 'oga', tid: 0.8, text: 'st_oga2' }] },
  smuts: { niva: 1, maskin: 'badkar', pris: 32, ledtradar: [{ v: 'hand', del: ['rygg', 'kropp', 'sida', 'mage'], fynd: 'fy_smuts' }],
    steg: [{ v: 'schampo', typ: 'gnid', del: 'kropp', mangd: 1.4, text: 'st_schampo' }, { v: 'dusch', typ: 'gnid', del: 'kropp', mangd: 1.1, text: 'st_dusch' }, { v: 'handduk', typ: 'gnid', del: 'kropp', mangd: 0.9, text: 'st_handduk' }] },
  benbrott: { niva: 2, maskin: 'rontgen', pris: 55, ledtradar: [{ v: 'hand', del: ['framben', 'tass_fram'], fynd: 'fy_ben1', ont: 1 }, { v: 'rontgen', del: ['framben'], fynd: 'fy_ben2', hall: 1.1 }],
    steg: [{ v: 'spruta', typ: 'hall', del: 'framben', tid: 1, text: 'st_bedov' }, { v: 'gips', typ: 'gnid', del: 'framben', mangd: 1, text: 'st_gips' }] },
};

// verktygslådan i den ordning den visas
export const VERKTYG = ['hand', 'lupp', 'stetoskop', 'termometer', 'otoskop', 'rontgen', 'klotang', 'pincett', 'fastingtang', 'salva', 'sprit', 'bomull', 'droppar', 'medicin', 'spruta', 'nal', 'forband', 'gips', 'schampo', 'dusch', 'handduk'];
// verktyg som kräver en maskin
export const VERKTYG_KRAV = { rontgen: 'rontgen', gips: 'rontgen', schampo: 'badkar', dusch: 'badkar', handduk: 'badkar' };
// hålltid vid undersökning
export const HALL = { hand: 0.45, lupp: 0.5, stetoskop: 0.9, termometer: 1.1, otoskop: 0.7, rontgen: 1.0 };

export const ART_NIVA = { hund: 1, katt: 1, kanin: 1, marsvin: 2, gris: 3, lamm: 4, rav: 5 };
export const NAMN = ['Bella', 'Sigge', 'Molly', 'Lufsen', 'Nala', 'Pricken', 'Doris', 'Kexet', 'Milo', 'Tussan', 'Bamse', 'Luna', 'Ozzy', 'Fia', 'Morris', 'Elsa', 'Pelle', 'Smulan', 'Rocky', 'Ville', 'Saga', 'Nisse', 'Ronja', 'Bosse', 'Kanel', 'Muffin', 'Toffee', 'Pippi', 'Leo', 'Majken'];

// butiken: maskiner öppnar nya fall, inredning gör väntrummet finare och ger fler stjärnor
export const BUTIK = [
  { id: 'badkar', typ: 'maskin', ikon: 'badkar', pris: 80, niva: 1, rum: 'undersok', text: 'bu_badkar' },
  { id: 'rontgen', typ: 'maskin', ikon: 'rontgen', pris: 200, niva: 2, rum: 'undersok', text: 'bu_rontgen' },
  { id: 'matta', typ: 'dekor', ikon: 'pensel', pris: 60, niva: 1, rum: 'vantrum', text: 'bu_matta' },
  { id: 'soffa', typ: 'dekor', ikon: 'pensel', pris: 110, niva: 2, rum: 'vantrum', text: 'bu_soffa' },
  { id: 'akvarium', typ: 'dekor', ikon: 'pensel', pris: 160, niva: 3, rum: 'vantrum', text: 'bu_akvarium' },
  { id: 'ultraljud', typ: 'maskin', ikon: 'kugge', pris: 400, niva: 5, rum: 'undersok', text: 'bu_ultraljud' },
];

export const xpTill = (n) => 30 + (n - 1) * 25;

// ---------- läget ----------
const NYCKEL = 'pixelvet_v1';
export const L = { mynt: 40, xp: 0, niva: 1, agt: {}, botade: 0, ko: [], nr: 0, stil: null, sett: {} };
export function ladda() { try { Object.assign(L, JSON.parse(localStorage.getItem(NYCKEL) || '{}')); } catch {} if (!L.ko?.length) fyllKo(); }
export function spara() { try { localStorage.setItem(NYCKEL, JSON.stringify(L)); } catch {} }

const slump = (a) => a[Math.floor(Math.random() * a.length)];
export function tillgangligaSjuk() { return Object.entries(SJUK).filter(([, s]) => s.niva <= L.niva && (!s.maskin || L.agt[s.maskin])).map(([k]) => k); }
export function nyttFall() {
  const arter = Object.keys(ARTER).filter((a) => (ART_NIVA[a] || 1) <= L.niva);
  const art = slump(arter), pool = tillgangligaSjuk();
  // svårare fall ju högre nivå: fler sjukdomar på samma djur
  let n = 1; if (L.niva >= 4 && Math.random() < 0.35) n = 2; if (L.niva >= 7 && Math.random() < 0.3) n = 3;
  // nya saker först: en sjukdom som aldrig setts kommer gärna direkt
  const nya = pool.filter((s) => !L.sett[s]);
  const sjuk = [];
  if (nya.length) sjuk.push(nya[0]);
  while (sjuk.length < n && sjuk.length < pool.length) { const s = slump(pool); if (!sjuk.includes(s)) sjuk.push(s); }
  if (!sjuk.length) sjuk.push('klor');
  L.nr++;
  const upptagna = new Set((L.ko || []).map((f) => f.namn)), lediga = NAMN.filter((n) => !upptagna.has(n));   // aldrig två med samma namn i kön
  return { id: L.nr, art, namn: slump(lediga.length ? lediga : NAMN), sjuk };
}
export function fyllKo() { L.ko ||= []; while (L.ko.length < 3) L.ko.push(nyttFall()); }
