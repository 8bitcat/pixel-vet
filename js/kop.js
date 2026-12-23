// Köpen i appen och vad som är köpt. Det köpta sparas för sig (pixelvet.kop), inte i sparfilen, så att en ny
// sparning aldrig tar bort ett köp. Inget köp låser något för gott: allt går att bygga med mynt från patienterna,
// köpen förkortar bara vägen (grundregel 7). Prisstegen (G3): $0.99 → $1.99 → $9.99 → $19.99.
import { L, spara, BUTIK, PAKET, oppnaPaket, RABATT } from './spel.js';
import { ALLT_RABATT } from './balans.js';
export const KOP_KEY = 'pixelvet.kop';

// usd = reservpriset tills StoreKit har svarat (StoreKit visar spelarens egen valuta); namn och text är textnycklar
export const PRODUCTS = {
  starter: { once: true, usd: '1.99 USD', mynt: 300, ger: ['badkar', 'rontgen'], namn: 'k_starter', text: 'k_starter_t', ikon: 'gava' },
  // p3: djurpaketen (29 kr-steget)
  bondgard: { once: true, usd: '2.99 USD', paket: true, namn: 'k_bondgard', text: 'k_bondgard_t', ikon: 'lada' },
  vilda: { once: true, usd: '2.99 USD', paket: true, namn: 'k_vilda', text: 'k_vilda_t', ikon: 'skog' },
  allt: { once: true, usd: '9.99 USD', mynt: 500, alla: true, namn: 'k_allt', text: 'k_allt_t', ikon: 'stjarna', badge: 'k_varde' },
  mynt1: { usd: '0.99 USD', mynt: 250, namn: 'k_mynt1', text: 'k_mynt1_t', ikon: 'mynt' },
  mynt3: { usd: '19.99 USD', mynt: 8000, namn: 'k_mynt3', text: 'k_mynt3_t', ikon: 'mynt' },
};
export const ORDER = ['starter', 'bondgard', 'vilda', 'allt', 'mynt1', 'mynt3'];

function read() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = read();
const ge = (k) => { oppnaPaket(k); if (k === 'allt') RABATT.v = ALLT_RABATT; };   // det ett ägt köp ger så länge det ägs
for (const k of Object.keys(kop.own)) if (kop.own[k]) ge(k);
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ingen lagring */ } }
export const owns = (k) => !!kop.own[k] || ((k === 'starter' || !!PAKET[k]) && !!kop.own.allt);

// ger köpet; → true om något nytt gavs
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  ge(k);
  if (p.mynt) L.mynt += p.mynt;
  for (const id of p.ger || []) L.agt[id] = 1;
  if (p.alla) { for (const b of BUTIK) L.agt[b.id] = 1; if (!kop.own.starter) L.mynt += PRODUCTS.starter.mynt; }
  spara(); persistKop();
  return true;
}
// allt köpt med Allt-i-ett följer med när nya saker kommer i butiken (självuppdateringar)
export function fyllAllt() { if (!kop.own.allt) return; let n = 0; for (const b of BUTIK) if (!L.agt[b.id]) { L.agt[b.id] = 1; n++; } if (n) spara(); }
