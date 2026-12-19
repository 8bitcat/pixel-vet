// Lokala notiser (grundregel 4, apprapporten p4): «Nya patienter väntar» kl. 16 nästa dag (eller i dag, om dagens
// patienter inte är klara), och kom-tillbaka efter 3 och 7 dagar. Texterna roteras så att samma inte kommer två
// gånger i rad. Inga notiser 21–08, högst en per dag, och lov frågas med spelets egen ruta efter andra botade
// patienten (inte vid start). Allt schemaläggs när appen går i bakgrunden och tas bort när den öppnas.
// Läget sparas för sig (pixelvet.notis).
// Servernotisen (grundregel 5 och 15): när spelaren sagt ja registreras också push, och pushkoden skickas till
// pixelvet.8bitcat.io (server/) vid start och varje gång appen kommer fram. Servern skickar en «djuren saknar dig» efter
// två veckor utan spel. Ingen kod utan ja, och inget konto eller namn.
import { T, LANG } from './text.js';
import { L, dagNu, DAG_MAL } from './spel.js';

const KEY = 'pixelvet.notis';
const plug = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.LocalNotifications || null : null; } catch { return null; } };
const IDS = { dag: 601, back3: 603, back7: 607 };
const SERVER = 'https://pixelvet.8bitcat.io';
const PN = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.PushNotifications || null : null; } catch { return null; } };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { fragad: false, pa: false, rot: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { fragad: false, pa: false, rot: 0 }; } }
export const N = read();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };
export const TEXTER = ['n_1', 'n_2', 'n_3', 'n_4', 'n_5', 'n_6'];

export const kanFraga = () => !N.fragad && (!!plug() || new URLSearchParams(location.search).has('testnotis'));
// spelarens svar i spelets egen ruta: ja → Apples fråga
export async function svar(ja) {
  N.fragad = true; persist();
  if (!ja) { st8('notis_nej'); return false; }
  const P = plug(); if (!P) { N.pa = true; persist(); st8('notis_ja'); return true; }
  try { const r = await P.requestPermissions(); N.pa = r?.display === 'granted'; } catch { N.pa = false; }
  persist(); st8(N.pa ? 'notis_ja' : 'notis_nej');
  if (N.pa) registreraPush();
  return N.pa;
}
// pushkoden till servern (sedd = nu), och registreringen hos Apple (ger händelsen 'registration' med koden)
function beratta() {
  if (!N.token || !N.pa) return;
  try { fetch(SERVER + '/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: N.token, lang: LANG, tz: new Date().getTimezoneOffset(), on: true }) }).catch(() => {}); } catch { /* utan nät */ }
}
async function registreraPush() {
  const pn = PN(); if (!pn || !N.pa) return;
  try { const r = await pn.requestPermissions(); if (r?.receive === 'granted') await pn.register(); } catch (e) { console.warn('push:', e?.message || e); }
}
const vid = (dagar, h) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(h, 0, 0, 0); return d; };
async function schemalagg() {
  const P = plug(); if (!P || !N.pa) return;
  try {
    await P.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) });
    const d = dagNu(), nu = new Date(), list = [];
    const text = () => { const k = TEXTER[N.rot % TEXTER.length]; N.rot++; return T(k); };
    // kl. 16 i dag om dagens patienter inte är klara, annars i morgon
    const idag = nu.getHours() < 15 && d.n < DAG_MAL;
    list.push({ id: IDS.dag, title: 'Pixel Vet', body: text(), schedule: { at: vid(idag ? 0 : 1, 16) } });
    list.push({ id: IDS.back3, title: 'Pixel Vet', body: text(), schedule: { at: vid(3, 16) } });
    list.push({ id: IDS.back7, title: 'Pixel Vet', body: text(), schedule: { at: vid(7, 11) } });
    await P.schedule({ notifications: list });
    persist();
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
export function startaNotiser() {
  const P = plug(); if (!P) return;
  try { P.addListener?.('localNotificationActionPerformed', () => st8('notis_oppnad')); } catch { /* ok */ }
  const pn = PN();
  if (pn) {
    try { pn.addListener?.('registration', (t) => { if (t?.value) { N.token = t.value; persist(); beratta(); } }); } catch { /* ok */ }
    try { pn.addListener?.('pushNotificationActionPerformed', () => st8('push_oppnad')); } catch { /* ok */ }
    registreraPush();
  }
  try { P.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }).catch(() => {}); } catch { /* ok */ }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schemalagg(); else { beratta(); try { P.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }).catch(() => {}); } catch { /* ok */ } } });
  void L;
}
