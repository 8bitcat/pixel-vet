// Appskalet: statistik (stats8), köp, självuppdatering, notiser, betyg och Fler spel. Bara logik – rutorna ritas i
// main.js i spelets egen stil. Hjälpfilerna stats8.js och flerspel8.js är 8bitcats gemensamma och kopieras oförändrade.
import { VERSION, APP_STORE_ID, STATS_APP, BUNDLE, WEB } from './config.js';
import { startaAppuppdatering } from './appupdate.js';
import { happyMoment } from './rate.js';
import { startShop, buy, restore, priceText, canBuy } from './shop.js';
import { PRODUCTS, ORDER, owns, kop, fyllAllt } from './kop.js';
import { startaNotiser, kanFraga, svar } from './notify.js';
import { LANG } from './text.js';
import { L } from './spel.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
let ui = { satModal: () => {}, kopt: () => {} };
export function starta(o = {}) {
  ui = { ...ui, ...o };
  try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: !o.ny }); } catch { /* ok */ }
  startaAppuppdatering();
  startShop((k) => { if (k) ui.kopt(k); });
  startaNotiser();
  fyllAllt();
  laddaFler();
}
export const handelse = st8;
export { PRODUCTS, priceText, canBuy, owns };

// butikens rader: Startpaketet först (riktiga pengar, tydligt märkt), maskiner och inredning, sedan Allt-i-ett och mynten.
// Det köpta läggs sist; Ultraljudet och annat som inte finns i spelet visas inte (u7).
export function butiksRader(BUTIK) {
  const iap = (k) => ({ iap: k });
  const forst = !owns('starter') && !owns('allt') ? [iap('starter')] : [];
  const sist = ORDER.filter((k) => k !== 'starter').map(iap);
  const agdaIap = ORDER.filter((k) => PRODUCTS[k].once && owns(k) && k !== 'starter').map(iap);
  const maskiner = BUTIK.filter((b) => !L.agt[b.id]), agda = BUTIK.filter((b) => L.agt[b.id]);
  return [...forst, ...maskiner, ...sist.filter((r) => !agdaIap.some((a) => a.iap === r.iap)), ...agda, ...agdaIap];
}
export async function kopa(k) { st8('kop_tryck:' + k); const r = await buy(k); return r; }
export async function aterstall() { const r = await restore(false); return typeof r === 'number' ? r : 0; }
const oppna = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
export const betygLank = () => { if (APP_STORE_ID) oppna(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); };
export const integritet = () => oppna(WEB + 'privacy.html');
export const gladStund = (why, dagar) => happyMoment(why, dagar);
export const fragaNotiser = () => { if (kanFraga()) ui.satModal({ typ: 'notis' }); };
export const notisSvar = svar;

// ---------- Fler spel från 8bitcat (grundregel 9) ----------
const RESERV = [
  { id: '6818844405', namn: 'Pixelcity' }, { id: '6847596953', namn: 'Pixel Zoo: Wild Park' }, { id: '6839119728', namn: 'Smartphone Empire' },
  { id: '6844266864', namn: 'Add & Conquer' }, { id: '6843474604', namn: 'Moon Dust Inc' }, { id: '6845551031', namn: 'Survive the Sea' },
];
const url = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=pixelvet-flerspel&mt=8`;
const reserv = () => RESERV.map((m) => ({ id: m.id, bundle: '', namn: m.namn, ikon: '', url: url(m.id) }));
export const fler = { lista: null, laddar: false, ikoner: {} };
function ikon(a) {
  if (fler.ikoner[a.id] !== undefined || !a.ikon) return;
  fler.ikoner[a.id] = null;
  const im = new Image(); im.onload = () => { fler.ikoner[a.id] = im; }; im.src = a.ikon;
}
export function laddaFler() {
  if (fler.laddar || fler.lista) return;
  fler.laddar = true;
  const f = window.flerspel8;
  const p = f ? f.hamta({ app: 'pixel-vet', bundle: BUNDLE, reserv: reserv() }) : Promise.resolve(reserv());
  p.then((l) => { fler.lista = (l && l.length ? l : reserv()).filter((a) => a.bundle !== BUNDLE); })
    .catch(() => { fler.lista = reserv(); })
    .finally(() => { fler.laddar = false; fler.lista.forEach(ikon); });
}
export const flerLista = () => fler.lista || reserv();
export const flerOppna = (a) => { st8('flerspel_tryck'); oppna(a.url); };
export const dela = () => { try { window.flerspel8?.dela({ id: APP_STORE_ID, text: 'Pixel Vet' }); } catch { /* ok */ } };
void LANG; void kop;
