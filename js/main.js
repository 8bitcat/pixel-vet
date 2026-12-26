// Pixel Vet: väntrummet → undersökningen på hela skärmen → behandlingen → belöning → bygg ut mottagningen.
// Allt ritas i en canvas i Drömgården-stilen: 1 bildpunkt = 2×2 punkter överallt (Carl 2026-12-19 valde Drömgården).
import './kit.js';
import { ritaDjur, ritaRontgen, ARTER } from './djur.js';
import { ritaRum, sangPlatser, fonsterPlats, tacke } from './rum.js';
import './figur.js';   // s7: veterinären (Drömgårdens figur)
import * as U from './stil.js';
import { AKUT_TID, artOppen, PAKET, VARD_SJUK, VARD_SANGAR, VILA_MS, VILA_MYNT } from './spel.js';
import { lon, forbattringar, forbattra, forbSteg, FORB_MAX, RABATT, nivaOppnar, nyNiva } from './spel.js';
import { FORB_MYNT, DIAG_MYNT } from './balans.js';
import { L, ladda, spara, SJUK, VERKTYG, HALL, BUTIK, xpTill, fyllKo, ART_NIVA, verktygOk, UNDERSOK, VERKTYG_NIVA, dagNu, DAG_MAL, DAG_GAVA, guidePatient, nySpelare } from './spel.js';
import { T, LANGS, LANG, setLang } from './text.js';
import { ljud, INST, sparaInst, musikStart, musikStopp } from './ljud.js';
import * as S from './skal.js';
const { text, textW, K } = U;

const cv = document.getElementById('game'), g = cv.getContext('2d');
const V = { W: 195, H: 420, S: 2, top: 0, bot: 0 };
const Q = new URLSearchParams(location.search);
ladda();
const stil = 'dg';
L.sessions = (L.sessions | 0) + 1; if (!L.firstAt) L.firstAt = Date.now();
{ const d = new Date().toISOString().slice(0, 10); L.days ||= []; if (!L.days.includes(d)) { L.days.push(d); if (L.days.length > 60) L.days.shift(); } }
spara();
S.starta({ ny: nySpelare, satModal: (m) => { if (!modal) modal = m; }, kopt: (k) => { modal = { typ: 'tack', k }; } });

// ---------- skärmen ----------
let probe = null;
function insets() {
  if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(probe); }
  const cs = getComputedStyle(probe); return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight, dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  // 1 bildpunkt = 2×2 punkter
  let S2 = Math.max(1, Math.round(2 * dpr));
  while (dw / S2 > 300 && dh / S2 > 560) S2++;   // iPad och dator: större heltalsskala, samma över hela skärmen
  V.S = S2; V.W = Math.ceil(dw / S2); V.H = Math.ceil(dh / S2);
  cv.width = V.W; cv.height = V.H; cv.style.width = (V.W * S2) / dpr + 'px'; cv.style.height = (V.H * S2) / dpr + 'px';
  g.imageSmoothingEnabled = false;
  let { top, bot } = insets();
  if (Q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil((top * dpr) / S2); V.bot = Math.ceil((bot * dpr) / S2);
  if (E) E.k = 0;   // räkna om djurets storlek
}
window.addEventListener('resize', resize);

// ---------- inmatning ----------
// Guiden (grundregel 1c) tonar ned allt utom det spelaren ska trycka på: G.hal är hålet, G.skip knappen Hoppa över.
const P = { x: 0, y: 0, ned: false, sx: 0, sy: 0, px: 0, py: 0 };
let traffar = [], nedTraff = null, blockerad = false;
const G = { hal: null, skip: null };
function hit(x, y, w, h, fn, id) { traffar.push({ x, y, w, h, fn, id }); }
const inne = (t, x, y) => t && x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h;
const hitAt = (x, y) => { for (let i = traffar.length - 1; i >= 0; i--) if (inne(traffar[i], x, y)) return traffar[i]; return null; };
function pos(e) { const r = cv.getBoundingClientRect(); P.px = P.x; P.py = P.y; P.x = ((e.clientX - r.left) / r.width) * V.W; P.y = ((e.clientY - r.top) / r.height) * V.H; }
cv.addEventListener('pointerdown', (e) => {
  pos(e); P.px = P.x; P.py = P.y; musikStart();
  blockerad = !!G.hal && !inne(G.hal, P.x, P.y) && !inne(G.skip, P.x, P.y);
  if (blockerad) return;
  P.ned = true; P.sx = P.x; P.sy = P.y; nedTraff = hitAt(P.x, P.y);
  if (!nedTraff) scen().ned?.();
});
cv.addEventListener('pointermove', (e) => { pos(e); if (P.ned && nedTraff && modal?.typ === 'butik' && Math.abs(P.y - P.sy) > 6) nedTraff = null; if (P.ned && !nedTraff && !blockerad) scen().drag?.(); });
const slapp = (e) => { if (e) pos(e); if (blockerad) { blockerad = false; return; } if (nedTraff && !nedTraff.block && inne(nedTraff, P.x, P.y)) { ljud.klick(); nedTraff.fn(); } else if (!nedTraff) scen().upp?.(); P.ned = false; nedTraff = null; };
cv.addEventListener('pointerup', slapp); cv.addEventListener('pointercancel', () => { P.ned = false; nedTraff = null; blockerad = false; scen().upp?.(); });

// knappar registreras med id så att guiden kan peka på dem (RK)
let RK = {};
function knapp(x, y, w, h, label, fn, o = {}) {
  const tryckt = P.ned && nedTraff && nedTraff.x === x && nedTraff.y === y && inne(nedTraff, P.x, P.y);
  U.knapp(g, x, y, w, h, label, { ...o, tryckt });
  if (o.id) RK[o.id] = { x, y, w, h };
  if (!o.av) hit(x, y, w, h, fn); else hit(x, y, w, h, () => {});
}
function para(s, x, y, maxW, o = {}) { const rader = wrapT(s, maxW); rader.forEach((r, i) => text(g, r, o.c ? x + maxW / 2 : x, y + i * (o.lh || 10), { color: o.color || K.ink, align: o.c ? 'c' : undefined, shadow: o.shadow })); return rader.length; }
function wrapT(s, maxW) { const ut = []; for (const st of String(s).split('\n')) { let rad = ''; for (const w of st.split(' ')) { const t = rad ? rad + ' ' + w : w; if (textW(t) <= maxW || !rad) rad = t; else { ut.push(rad); rad = w; } } ut.push(rad); } return ut; }
// ett ord som inte ryms bryts med bindestreck (verktygsnamnen under rutorna)
function bryt(s, maxW) {
  const ut = [];
  for (const ord of wrapT(s, maxW)) {
    if (textW(ord) <= maxW) { ut.push(ord); continue; }
    // helst före en stavelse (konsonant + vokal): Öron-lampa, Termo-meter, Fästing-tång
    const VOK = /[aeiouyåäöéèêáàíóúüıæøœ]/i;
    let i = ord.length - 1; while (i > 2 && textW(ord.slice(0, i) + '-') > maxW) i--;
    let j = i; while (j > 2 && !(!VOK.test(ord[j]) && VOK.test(ord[j + 1] || '') && VOK.test(ord.slice(0, j)))) j--;
    if (j > 2) i = j;
    // får resten inte plats bryts ordet längre fram, så att båda raderna ryms
    if (textW(ord.slice(i)) > maxW) for (let q = ord.length - 2; q > 2; q--) if (textW(ord.slice(0, q) + '-') <= maxW + 2 && textW(ord.slice(q)) <= maxW) { i = q; break; }
    ut.push(ord.slice(0, i) + '-', ord.slice(i));
  }
  return ut;
}

// ---------- partiklar ----------
let PT = [];
function partikel(x, y, typ, n = 1, o = {}) {
  for (let i = 0; i < n; i++) PT.push({ x, y, vx: (Math.random() - 0.5) * (o.sprid ?? 60), vy: -Math.random() * (o.upp ?? 60) - 10, liv: o.liv ?? 0.8, max: o.liv ?? 0.8, typ, text: o.text, f: o.f });
}
const KONFETTI = [K.rod1, K.gul1, K.gras1, K.vat1, '#a874d0', K.tra0];
function ritaPartiklar(dt) {
  PT = PT.filter((p) => (p.liv -= dt) > 0);
  for (const p of PT) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.typ === 'konfetti') { p.vy += 40 * dt; p.vx *= 0.99; } else if (p.typ !== 'hjarta' && p.typ !== 'text') p.vy += 160 * dt; else p.vy *= 0.96;
    const x = Math.round(p.x), y = Math.round(p.y);
    if (p.typ === 'hjarta') { const ik = U.ikon('hjarta'); g.globalAlpha = Math.min(1, p.liv * 2); g.drawImage(ik.c, x - (ik.w >> 1), y - (ik.h >> 1)); g.globalAlpha = 1; }
    else if (p.typ === 'gnista') { U.rect(g, x, y - 1, 1, 3, K.gul0); U.rect(g, x - 1, y, 3, 1, K.gul0); U.rect(g, x, y, 1, 1, K.vit); }
    else if (p.typ === 'droppe') { U.rect(g, x, y, 1, 2, '#6cc4e4'); U.rect(g, x, y, 1, 1, '#b8ecff'); }
    else if (p.typ === 'bubbla') { U.rect(g, x - 1, y - 1, 3, 3, '#e8f8ff'); U.rect(g, x - 1, y - 1, 1, 1, '#ffffff'); }
    else if (p.typ === 'klipp') { U.rect(g, x, y, 2, 1, '#ece0c8'); }
    else if (p.typ === 'smuts') { U.rect(g, x, y, 2, 2, '#8a6038'); }
    else if (p.typ === 'damm') { const r = p.liv > p.max * 0.5 ? 2 : 1; U.rect(g, x - r, y - r, r * 2 + 1, r * 2 + 1, '#e8dcc4'); }
    else if (p.typ === 'konfetti') { const c = p.f || KONFETTI[(Math.abs(Math.round(p.vx * 7)) % KONFETTI.length)]; U.rect(g, x, y, (Math.floor(p.liv * 8) % 2) ? 2 : 1, 2, c); }
    else if (p.typ === 'mynt') { const ik = U.ikon('mynt'); g.drawImage(ik.c, x - (ik.w >> 1), y - (ik.h >> 1)); }
    else if (p.typ === 'text') { g.globalAlpha = Math.min(1, p.liv * 2); text(g, p.text, x, y, { align: 'c', color: K.vit, outline: K.kontur }); g.globalAlpha = 1; }
  }
}
function konfetti(n = 60) { for (let i = 0; i < n; i++) PT.push({ x: Math.random() * V.W, y: V.top - Math.random() * 40, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 40, liv: 2.5 + Math.random(), max: 3, typ: 'konfetti', f: KONFETTI[i % KONFETTI.length] }); }

// ---------- djurbilder (cachade) ----------
const DC = new Map();
function djurBild(art, o) {
  const key = stil + art + JSON.stringify(o);
  let r = DC.get(key); if (r) return r;
  if (DC.size > 260) DC.clear();
  r = ritaDjur(stil, art, o); DC.set(key, r); return r;
}
// s2: okända djur i albumet visas som en mörk skugga
const SKUGGA = new Map();
function skugga(r) {
  let c = SKUGGA.get(r.c); if (c) return c;
  c = document.createElement('canvas'); c.width = r.c.width; c.height = r.c.height;
  const sg = c.getContext('2d'); sg.drawImage(r.c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#5a4636'; sg.fillRect(0, 0, c.width, c.height);
  SKUGGA.set(r.c, c); return c;
}
const XC = new Map();
function rontgenBild(r, sjukt) { const k = r.c; let x = XC.get(k); if (!x) { if (XC.size > 20) XC.clear(); x = ritaRontgen(r, sjukt); XC.set(k, x); } return x; }

// ---------- scenerna ----------
let scenNamn = 'vantrum', modal = null, E = null, tid = 0;
const GANG = new Map(); let vantrumSett = false;   // a7: var varje patient står i väntrummet just nu
const SC = {};
const scen = () => (modal ? MOD[modal.typ] : SC[scenNamn]) || {};

// ===== väntrummet =====
SC.vantrum = {
  rita(dt) {
    const { W, H } = V, golvY = Math.round(H * 0.5);
    // guiden börjar om i väntrummet om appen stängdes mitt i guidens patient
    if (L.tut >= 1 && L.tut <= 3) L.tut = 0;
    if (L.tut < 4 && !L.ko[0]?.guide) { L.ko.unshift(guidePatient()); L.ko = L.ko.slice(0, 3); }
    const rum = ritaRum(stil, 'vantrum', W, H, { agt: L.agt, golvY });
    g.drawImage(rum.c, 0, 0);
    hud();
    // skylten och dagens patienter
    const sw = Math.min(W - 70, 120), sx = Math.round((W - sw) / 2), sy = V.top + 26;
    U.panel(g, sx, sy, sw, 20, 'ram'); text(g, 'PIXEL VET', W / 2, sy + 6, { align: 'c', color: K.vit, shadow: K.tra4 });
    dagensRad(sy + 24);
    ritaVet(W / 2, golvY + 8);
    // patienterna: den första står stor framme, de andra väntar längre bak
    const btnY = H - V.bot - 34;
    const plats = [{ cx: W / 2, fy: btnY - 24, k: 0.5 }, { cx: W * 0.2, fy: golvY + 26, k: 0.28 }, { cx: W * 0.8, fy: golvY + 26, k: 0.28 }];
    // a7: en ny patient går in genom dörren, och de andra flyttar fram när någon tas emot
    for (const id of [...GANG.keys()]) if (!L.ko.some((f) => f.id === id)) GANG.delete(id);
    const ak = L.ko.find((f) => f.akut); if (ak) ambulans(ak, golvY); else AMB = null;
    [1, 2, 0].forEach((i) => {
      const f = L.ko[i]; if (!f) return;
      if (f.akut && !f.ank) return;   // s8: patienten kommer in genom dörren när ambulansen har stannat
      const pl = plats[i], sj = Object.fromEntries(f.sjuk.map((s) => [s, 1]));
      let p = GANG.get(f.id);
      if (!p) { p = vantrumSett ? { cx: 23, fy: golvY + 4, k: 0.24 } : { cx: pl.cx, fy: pl.fy, k: pl.k }; GANG.set(f.id, p); }
      const ddx = pl.cx - p.cx, ddy = pl.fy - p.fy, dist = Math.hypot(ddx, ddy), gar = dist > 0.6;
      if (gar) { const s2 = Math.min(1, (64 * Math.min(dt, 0.05)) / dist); p.cx += ddx * s2; p.fy += ddy * s2; p.k += (pl.k - p.k) * s2; } else { p.cx = pl.cx; p.fy = pl.fy; p.k = pl.k; }
      const hopp = gar ? Math.round(Math.abs(Math.sin(tid * 11 + i)) * 3) : 0;
      const blink = (tid + i * 1.3) % 3.6 < 0.14;
      const r = djurBild(f.art, { k: gar ? Math.round(p.k * 50) / 50 : pl.k, min: blink ? 'blink' : 'normal', sjuk: sj, svans: gar ? [0, 0.12][Math.floor(tid * 8) % 2] : i === 0 ? [0, 0.08][Math.floor(tid * 2) % 2] : 0 });
      const bw = r.bbox.x1 - r.bbox.x0, cx = Math.round(p.cx), fy = Math.round(p.fy);
      const x = Math.round(cx - (r.bbox.x0 + r.bbox.x1) / 2), y = Math.round(fy - r.bbox.y1 - hopp - (i === 0 && !gar && Math.sin(tid * 2.4) > 0.55 ? 1 : 0));
      g.fillStyle = 'rgba(30,26,20,0.26)'; for (let j = -2; j <= 2; j++) { const w = Math.round((bw / 2) * Math.sqrt(1 - (j * j) / 9)); g.fillRect(cx - w, fy + j, w * 2, 1); }
      g.drawImage(r.c, x, y);
      // pratbubblan visar besvärets bild (klo, tagg, fästing …) i stället för ett utropstecken (u1)
      const ik = U.sjukIkon(f.sjuk[0]), bwb = Math.max(15, ik.w + 6), bhb = Math.max(14, ik.h + 5);
      const bx = Math.round(cx + bw * 0.2), by = y + r.bbox.y0 - bhb - 4 - (Math.sin(tid * 4 + i) > 0.6 ? 1 : 0);
      U.bubbla(g, bx - (bwb >> 1), by, bwb, bhb, bx - 3, by + bhb + 6);
      g.drawImage(ik.c, bx - (ik.w >> 1), by + Math.round((bhb - ik.h) / 2));
      if (f.akut || f.vild) akutLapp(bx - (bwb >> 1) - 2, by + 2, 'r', !f.akut);
      if (f.sjuk.length > 1) text(g, '+' + (f.sjuk.length - 1), bx + (bwb >> 1) + 1, by - 1, { color: K.vit, outline: K.kontur });
      if (i === 0) { const nw = textW(f.namn) + 10; U.panel(g, cx - nw / 2, fy + 4, nw, 13, 'pap'); text(g, f.namn, cx, fy + 7, { align: 'c', color: K.ink }); }
      else text(g, f.namn, cx, fy + 5, { align: 'c', color: K.vit, outline: K.kontur });
      hit(cx - bw / 2 - 4, by, bw + 8, fy - by + 16, () => startaFall(f));
    });
    vantrumSett = true;
    // knappraden nere
    const by = btnY;
    U.panel(g, 2, by - 4, W - 4, 36 + V.bot, 'ram');
    knapp(6, by, W - 12 - 74, 26, T('ta_emot'), () => startaFall(L.ko[0]), { farg: L.ko[0]?.akut && Math.floor(tid * 3) % 2 ? 'rod' : 'orange', ikon: 'stetoskop', id: 'ta_emot' });
    knapp(W - 6 - 70, by, 70, 26, T('bygg'), oppnaButik, { farg: 'gron', ikon: 'bygg', id: 'bygg', prick: harRad('bygg') || harRad('verktyg') });
    // s5: fliken vid högerkanten går till de nya rummen
    if (L.agt.avdelning || L.agt.opsal) rumFlik(W - 18, golvY - 100, L.agt.avdelning ? 'avdelning' : 'opsal');
  },
};
// ---------- s5: vårdavdelningen och operationssalen ----------
let nyttRum = null;
function hitR(x, y, w, h, fn, id) { hit(x, y, w, h, fn, id); RK[id] = { x, y, w, h }; }
const rumNamn = (k) => T('bu_' + k).split(' – ')[0];
const utvilad = () => L.vard.some((v) => Date.now() >= v.till);
function rumFlik(x, y, mal) {
  U.panel(g, x, y, 17, 40, 'pap');
  const ik = U.ikon(mal === 'avdelning' ? 'sang' : 'oplampa'); g.drawImage(ik.c, x + Math.round((17 - ik.w) / 2), y + 5);
  pilH(g, x + 8 + (Math.sin(tid * 3) > 0 ? 1 : 0), y + 31);
  if (utvilad() && Math.sin(tid * 6) > -0.4) { U.rect(g, x - 2, y - 2, 7, 7, K.kontur); U.rect(g, x - 1, y - 1, 5, 5, '#5ab878'); }
  hitR(x - 6, y - 4, 24, 48, () => (scenNamn = mal), 'rum_' + mal);
}
function rumSkylt(k) {
  const { W } = V, s2 = rumNamn(k), sw = Math.min(W - 70, Math.max(90, textW(s2) + 16)), sx = Math.round((W - sw) / 2), sy = V.top + 26;
  U.panel(g, sx, sy, sw, 20, 'ram'); text(g, s2, W / 2, sy + 6, { align: 'c', color: K.vit, shadow: K.tra4 });
}
// knapprad nere: tillbaka till väntrummet och vidare till det andra rummet
function rumBar() {
  const { W, H } = V, by = H - V.bot - 34;
  U.panel(g, 2, by - 4, W - 4, 36 + V.bot, 'ram');
  const rum = ['vantrum', ...['avdelning', 'opsal'].filter((k) => L.agt[k] && k !== scenNamn)];
  const bw = Math.floor((W - 12 - (rum.length - 1) * 4) / rum.length);
  rum.forEach((k, i) => knapp(6 + i * (bw + 4), by, bw, 26, k === 'vantrum' ? T('vantrum') : rumNamn(k), () => (scenNamn = k), { farg: k === 'vantrum' ? 'orange' : 'pap', ikon: k === 'vantrum' ? 'stetoskop' : k === 'avdelning' ? 'sang' : 'oplampa', id: 'ga_' + k, prick: k === 'avdelning' && utvilad() }));
}
// rutan första gången man kommer in i ett nybyggt rum
function nyttRumRuta() {
  if (!nyttRum || nyttRum.id !== scenNamn) return;
  const { W, H } = V, w = Math.min(W - 20, 190), rader = wrapT(T(scenNamn === 'avdelning' ? 'avd_ny' : 'op_ny', { n: VILA_MYNT }), w - 16), h = 50 + rader.length * 10, x = Math.round((W - w) / 2), y = Math.round(H * 0.26);
  U.panel(g, x, y, w, h, 'pap'); text(g, rumNamn(scenNamn) + ' ✓', W / 2, y + 7, { align: 'c', color: K.ink });
  rader.forEach((r, i) => text(g, r, W / 2, y + 20 + i * 10, { align: 'c', color: K.ink2 }));
  knapp(x + 10, y + h - 28, w - 20, 22, T('fortsatt'), () => (nyttRum = null), { farg: 'orange', id: 'rum_ok' });
}
function hamta(v, x, y) {
  L.vard = L.vard.filter((q) => q !== v); L.mynt += VILA_MYNT; spara(); ljud.mynt();
  partikel(x, y, 'hjarta', 6, { liv: 1.4, upp: 40, sprid: 60 }); partikel(x, y, 'mynt', 5, { upp: 30, sprid: 40 });
  partikel(x, y - 8, 'text', 1, { text: '+' + VILA_MYNT, liv: 1.4, upp: 20 });
  S.handelse('vard_hamtad');
}
SC.avdelning = {
  rita(dt) {
    const { W, H } = V, golvY = Math.round(H * 0.5), nu = Date.now();
    g.drawImage(ritaRum(stil, 'avdelning', W, H, { golvY }).c, 0, 0);
    hud(); rumSkylt('avdelning');
    sangPlatser(W, golvY).forEach((s, i) => {
      const v = L.vard.find((q) => q.sang === i), cx = Math.round(s.x + s.w / 2 + 2);
      if (!v) { text(g, T('vard_ledig'), cx, s.y + 19, { align: 'c', color: '#f4e4c8', outline: K.kontur }); return; }
      const klar = nu >= v.till, hopp = klar ? Math.round(Math.abs(Math.sin(tid * 5 + i)) * 2) : 0;
      const r = djurBild(v.art, { k: 0.34, min: klar ? 'glad' : 'blink', svans: klar ? [-0.18, 0, 0.18, 0][Math.floor(tid * 10) % 4] : 0 });
      const x = Math.round(cx - (r.bbox.x0 + r.bbox.x1) / 2), y = Math.round(s.y + 3 - r.bbox.y1 - hopp - (!klar && Math.sin(tid * 1.6 + i) > 0.3 ? 1 : 0));
      g.drawImage(r.c, x, y);
      const topp = y + r.bbox.y0;
      if (!klar) {
        // täcket över halva djuret, och zzz
        const th = Math.round((r.bbox.y1 - r.bbox.y0) * 0.42), tx = s.x + 5, tw = s.w - 9, ty = s.y + 2 - th;
        g.drawImage(tacke(tw, th), tx - 1, ty - 1);
        if (Math.random() < dt * 0.9) partikel(cx + 6, topp + 2, 'text', 1, { text: 'z', liv: 1.4, upp: 14, sprid: 6 });
        const kvar = Math.max(0, v.till - nu), m = Math.floor(kvar / 60000), sek = Math.floor((kvar % 60000) / 1000);
        U.matare(g, s.x + 4, s.y + 18, s.w - 8, 5, 1 - kvar / VILA_MS, 'gron');
        text(g, `${v.namn} ${m}:${String(sek).padStart(2, '0')}`, cx, s.y + 26, { align: 'c', color: K.vit, outline: K.kontur });
        hitR(s.x, topp - 4, s.w, s.y + 34 - topp, () => { partikel(cx, topp, 'hjarta', 2, { liv: 1, upp: 24 }); ljud.pop(); }, 'vard_' + i);
      } else {
        // utvilad: hoppar och vill hem
        const tag = T('vard_hamta'), tw2 = textW(tag) + 8, bx = Math.round(cx - tw2 / 2), by2 = topp - 16 - (Math.sin(tid * 4) > 0.5 ? 1 : 0);
        U.rect(g, bx - 1, by2 - 1, tw2 + 2, 13, K.kontur); U.rect(g, bx, by2, tw2, 11, '#5ab878'); text(g, tag, cx, by2 + 2, { align: 'c', color: K.vit });
        text(g, v.namn, cx, s.y + 20, { align: 'c', color: K.vit, outline: K.kontur });
        hitR(s.x, by2 - 4, s.w, s.y + 34 - by2, () => hamta(v, cx, topp), 'vard_' + i);
      }
    });
    if (!L.vard.length) wrapT(T('vard_tom'), 150).forEach((r, i) => text(g, r, W / 2, golvY + 104 + i * 10, { align: 'c', color: '#f4e4c8', outline: K.kontur }));
    rumBar(); nyttRumRuta();
  },
};
SC.opsal = {
  rita() {
    const { W, H } = V, bordY = Math.round(H * 0.6);
    g.drawImage(ritaRum(stil, 'opsal', W, H, { bordY, golvY: bordY + 22, topY: V.top + 48 }).c, 0, 0);
    hud(); rumSkylt('opsal');
    const f = L.ko.find((k) => k.sjuk.includes('op'));
    if (f) {
      // patienten som ska opereras sitter redan på bordet
      const r = djurBild(f.art, { k: 0.42, min: (tid % 3.6) < 0.14 ? 'blink' : 'normal', sjuk: { op: 1 } }), cx = W / 2;
      g.drawImage(r.c, Math.round(cx - (r.bbox.x0 + r.bbox.x1) / 2), bordY - 2 - r.bbox.y1);
      const ik = U.sjukIkon('op'), bx = Math.round(cx + 22), by = bordY - 2 - (r.bbox.y1 - r.bbox.y0) - 18;
      U.bubbla(g, bx - 9, by, 18, 15, bx - 3, by + 21); g.drawImage(ik.c, bx - (ik.w >> 1), by + 3);
      knapp(16, bordY + 40, W - 32, 26, T('op_knapp', { namn: f.namn }), () => startaFall(f), { farg: 'orange', ikon: 'skalpell', id: 'operera' });
    } else para(T(L.agt.ultraljud ? 'op_tom' : 'op_ultra'), 20, bordY - 50, W - 40, { c: 1, color: K.ink2 });
    rumBar(); nyttRumRuta();
  },
};
// finns något att köpa för mynten i den fliken?
const harRad = (flik) => (flik === 'bygg' ? BUTIK.some((b) => !L.agt[b.id] && b.niva <= L.niva && b.pris <= L.mynt) : forbattringar().some((f) => f.pris != null && f.pris <= L.mynt));
function oppnaButik() { modal = { typ: 'butik', flik: !harRad('bygg') && harRad('verktyg') && L.tut !== 4 ? 'verktyg' : 'bygg' }; if (L.tut === 4) { L.tut = 99; spara(); S.handelse('intro_klar'); } S.handelse('butik_oppnad'); }

function hud() {
  const { W } = V, y = V.top + 4;
  U.panel(g, 3, y, 62, 18, 'pap');
  const m = U.ikon('mynt'); g.drawImage(m.c, 5, y + Math.round((18 - m.h) / 2)); text(g, String(L.mynt), 7 + m.w, y + 6, { color: K.ink });
  // menyknappen uppe till höger (u8): 24 × 22 bildpunkter = 48 × 44 punkter
  knapp(W - 27, y - 2, 24, 22, '', () => (modal = { typ: 'meny' }), { farg: 'pap', id: 'meny' });
  U.menyIkon(g, W - 20, y + 4);
  // s2: albumet
  knapp(W - 52, y - 2, 23, 22, '', () => (modal = { typ: 'album' }), { farg: 'pap', id: 'album' });
  { const b = U.ikon('bok'); g.drawImage(b.c, W - 52 + Math.round((23 - b.w) / 2), y - 2 + Math.round((22 - b.h) / 2)); }
  const nw = Math.min(96, W - 128); U.panel(g, W - 55 - nw, y, nw, 18, 'pap');
  const s = U.ikon('stjarna'), nx = W - 55 - nw; g.drawImage(s.c, nx + 2, y + Math.round((18 - s.h) / 2));
  text(g, T('niva') + ' ' + L.niva, nx + s.w + 4, y + 3, { color: K.ink });
  U.matare(g, nx + s.w + 4, y + 11, nw - s.w - 9, 4, L.xp / xpTill(L.niva), 'gul');
}
// «Dagens patienter 2/5» med gåvan (u1)
function dagensRad(y) {
  const { W } = V, d = dagNu(), gv = U.ikon('gava'), mt = U.ikon('mynt');
  const s = T('dagens', { n: Math.min(d.n, DAG_MAL), m: DAG_MAL }), slut = d.gava ? '✓' : '+' + DAG_GAVA;
  const w = gv.w + 4 + textW(s) + 6 + (d.gava ? 8 : mt.w + textW(slut)) + 8, x = Math.round((W - w) / 2);
  U.panel(g, x, y, w, 18, 'pap');
  g.drawImage(gv.c, x + 3, y + 1); text(g, s, x + gv.w + 6, y + 6, { color: K.ink });
  const ex = x + gv.w + 6 + textW(s) + 5;
  if (d.gava) text(g, '✓', ex, y + 6, { color: K.gras4 }); else { g.drawImage(mt.c, ex - 2, y + 1); text(g, slut, ex + mt.w - 2, y + 6, { color: K.ink2 }); }
  U.matare(g, x + gv.w + 6, y + 14, textW(s), 3, Math.min(1, d.n / DAG_MAL), 'gron');
}

// ===== undersökningen =====
const IN_T = 0.75;   // a1: så länge djuret går in och hoppar upp
function startaFall(f) {
  if (!f) return;
  const steg = []; for (const s of f.sjuk) for (const st of SJUK[s].steg) steg.push({ ...st, sjuk: s });
  const clues = []; for (const s of f.sjuk) for (const l of SJUK[s].ledtradar) clues.push({ s, l, hittad: false });
  E = { fall: f, k: 0, fas: 'diagnos', clues, steg, si: 0, verktyg: null, miss: 0, prog: 0, hold: null, klar: {}, ute: {}, klippt: [], stygn: 0, smuts: 1, flack: [], greppat: null, minOver: null, minTill: 0, bubblor: [], t: 0, idle: 0, tvattat: false, skak: 0, kortT: 0 };
  E.trayH = lagaHojd();
  if (f.akut) { E.akut = { tot: AKUT_TID, kvar: AKUT_TID }; L.akutSett = 1; spara(); S.handelse('akut_start'); }
  scenNamn = 'undersok'; ljud.klick();
  if (L.tut === 0) L.tut = 1;
}
// verktygslådan visar undersökningens verktyg under undersökningen och behandlingens under behandlingen
const lada = (fas) => VERKTYG.filter((v) => verktygOk(v) && (fas === 'diagnos' ? UNDERSOK.includes(v) : !UNDERSOK.includes(v)));
const PER = 5;
function cellMatt() { const cs = Math.floor((V.W - 8) / PER); return { cs, namnW: cs - 5 }; }
function radHojder(lista) {
  const { cs, namnW } = cellMatt(), h = [];
  for (let i = 0; i < lista.length; i += PER) { const n = Math.max(1, ...lista.slice(i, i + PER).map((v) => bryt(T('v_' + v), namnW).length)); h.push(22 + n * 8 + 2); }
  return h.length ? h : [32];
  void cs;
}
// lådans höjd räknas en gång per patient (största av undersökning, diagnoskort och behandling), så att djuret står still
function lagaHojd() {
  const d = radHojder(lada('diagnos')).reduce((a, b) => a + b, 0), b = radHojder(lada('behandling')).reduce((a, b) => a + b, 0);
  return 14 + Math.max(d, b, 52) + 2;
}
function layoutU() {
  const { W, H } = V, trayH = E?.trayH || 60, trayY = H - V.bot - trayH - 2;
  const headY = V.top + 2, headH = 66, bordY = trayY - 22;
  return { trayY, trayH, headY, headH, bordY, W };
}
function placeraDjur(lay) {
  const a = E.fall.art, r0 = djurBild(a, { k: 1 }), bwU = r0.bbox.x1 - r0.bbox.x0 + 1, bhU = r0.bbox.y1 - r0.bbox.y0 + 1;
  const tillgW = V.W * 0.92, tillgH = lay.bordY - (lay.headY + lay.headH + 22);
  E.k = Math.max(0.4, Math.min(1.5, Math.floor(Math.min(tillgW / bwU, tillgH / bhU) * 100) / 100));
}
function djurOpt() {
  const sj = {}; for (const s of E.fall.sjuk) if (!E.ute[s]) sj[s] = 1;
  let min = 'normal';
  if (sover()) min = 'blink';
  else if (E.minOver && E.t < E.minTill) min = E.minOver;
  else if (E.fas === 'klar' || E.fas === 'slapp' || (E.fas === 'skotsel' && E.sk.n)) min = 'glad';
  else if (E.t % 3.4 < 0.14) min = 'blink';
  const vift = E.fas === 'klar' || (E.fas === 'skotsel' && E.sk.n) || (E.minOver === 'glad' && E.t < E.minTill) ? [-0.18, 0, 0.18, 0][Math.floor(E.t * 10) % 4] : [0, 0.06][Math.floor(E.t * 1.6) % 2];
  return { k: E.k, min, svans: vift, sjuk: sj, klar: { ...E.klar }, klippt: [...E.klippt], stygn: E.stygn, smuts: Math.ceil(E.smuts * 5) / 5, tvattat: E.tvattat };
}
const satMin = (m, s) => { E.minOver = m; E.minTill = E.t + s; };
// s5: djuret sover från sprutan tills operationen är klar
const sover = () => E.fall.sjuk.includes('op') && E.fas === 'behandling' && E.si >= 1 && !E.klar.op;
function bubbla(text2, x, y, typ = 'fynd') { E.bubblor = E.bubblor.filter((b) => b.typ !== typ || typ !== 'info'); E.bubblor.push({ text: text2, x, y, t: 0, liv: typ === 'fynd' ? 2.6 : 1.4, typ }); }
// kroppsdelen under fingret
function delVid(x, y, bara) {
  const r = E.r; if (!r) return null; let bast = null, bd = 1e9;
  for (const [namn, d] of Object.entries(r.reg)) {
    if (bara && !bara.includes(namn)) continue;
    const dx = x - (E.ax + d.x), dy = y - (E.ay + d.y), dist = Math.hypot(dx, dy), rr = Math.max(9, d.r * 1.15);
    if (dist < rr && dist / rr < bd) { bd = dist / rr; bast = namn; }
  }
  return bast;
}
const naraDel = (namn, x, y, f = 1.3) => { const d = E.r?.reg[namn]; if (!d) return false; return Math.hypot(x - (E.ax + d.x), y - (E.ay + d.y)) < Math.max(11, d.r * f); };
const iDjurytan = (x, y) => { const l = layoutU(); return y > l.headY + l.headH && y < l.trayY; };
// vid fel verktyg skakar djuret på huvudet och ser undrande ut (animationen a4)
function felGrepp(x, y) { bubbla(T('fel_verktyg'), x, y - 16, 'info'); E.miss += 0.5; ljud.fel(); E.skak = 0.5; satMin('ont', 0.5); }

const sjukHittad = (s) => E.clues.filter((c) => c.s === s).every((c) => c.hittad);
function hittaLedtrad(v, del) {
  const c = E.clues.find((c) => !c.hittad && c.l.v === v && c.l.del.includes(del));
  const dp = E.r.reg[del], bx = E.ax + dp.x, by = E.ay + dp.y - dp.r;
  if (c) {
    c.hittad = true; ljud.fynd(); bubbla(T(c.l.fynd), bx, by); partikel(bx, by, 'gnista', 6);
    if (c.l.ont) satMin('ont', 1.1); E.idle = 0;
    if (E.clues.every((c) => c.hittad)) { E.fas = 'diagnosKlar'; E.verktyg = null; E.kortT = 0; ljud.klar(); if (L.tut === 1) L.tut = 2;
      // rätt diagnos ger mynt direkt, en gång per patient (även om man lämnar och kommer tillbaka)
      if (!E.fall.diag) { E.fall.diag = 1; L.mynt += DIAG_MYNT; spara(); const h = E.r.huvud, hx = E.ax + h.x, hy = E.ay + h.y - h.r; partikel(hx - 12, hy - 4, 'mynt', 3, { upp: 40, sprid: 40, liv: 1.1 }); partikel(hx, hy - 10, 'text', 1, { text: '+' + DIAG_MYNT, liv: 1.6, upp: 20, sprid: 0 }); }
    }
  } else if (!E.clues.some((c) => c.l.v === v && c.l.del.includes(del))) { E.miss += 0.5; bubbla(T('inget'), bx, by, 'info'); }
}
function borjaBehandla() { if (E?.fas !== 'diagnosKlar') return; E.fas = 'behandling'; E.idle = 0; if (L.tut === 2) L.tut = 3; }

function stegKlar() {
  const st = E.steg[E.si];
  if (st.v === 'dusch') { E.smuts = 0; E.flack = E.flack.filter((f) => f.typ !== 'skum'); }
  if (st.v === 'handduk') E.flack = E.flack.filter((f) => f.typ !== 'skum');
  if (st.v === 'gips') E.flack = E.flack.filter((f) => f.typ !== 'gips');
  if (st.v === 'sprit' && st.sjuk === 'sar') E.tvattat = true;
  if (st.typ === 'dra') { E.ute[st.sjuk] = 1; L.dra = (L.dra | 0) + 1; }
  if (st.v === 'forband' && st.sjuk === 'op') { const c = E.r.reg.mage; E.flack.push({ x: Math.round(c.x), y: Math.round(c.y), typ: 'band', r: 4, sjuk: 'op_' }); }
  const sista = !E.steg.slice(E.si + 1).some((s) => s.sjuk === st.sjuk);
  if (sista) { E.klar[st.sjuk] = 1; E.flack = E.flack.filter((f) => f.sjuk !== st.sjuk); }
  E.si++; E.prog = 0; E.greppat = null; E.idle = 0;
  // verktyget ligger kvar i handen om nästa steg använder samma (u4)
  const nasta = E.steg[E.si]; if (!nasta || nasta.v !== E.verktyg) E.verktyg = null;
  const h = E.r.huvud; partikel(E.ax + h.x, E.ay + h.y - h.r, 'hjarta', 3, { liv: 1.1, upp: 30 });
  satMin('glad', 0.9); ljud.fynd();
  if (E.si >= E.steg.length) { E.fas = 'klar'; E.klarT = E.t; ljud.klar(); partikel(E.ax + h.x, E.ay + h.y - h.r, 'hjarta', 10, { liv: 1.6, upp: 50, sprid: 90 }); if (L.tut === 3) L.tut = 4; }
}

SC.undersok = {
  ned() {
    // vid undersökningen räknas siktet (röntgen och ultraljud tittar 35 punkter ovanför fingret, och magen kan ligga nära lådan)
    if (!E || !iDjurytan(...(E.fas === 'diagnos' ? sikte(P.x, P.y) : [P.x, P.y])) || E.t < IN_T) return;
    if (E.fas === 'skotsel') { skotselNed(); return; }
    if (!E.verktyg) { E.idle += 2; return; }
    if (E.fas === 'diagnos') { E.hold = { t: 0, del: delVid(P.x, P.y), klar: false }; return; }
    if (E.fas !== 'behandling') return;
    const st = E.steg[E.si]; if (!st) return;
    if (E.verktyg !== st.v) { if (delVid(P.x, P.y)) felGrepp(P.x, P.y); return; }
    if (st.typ === 'tryck') {
      if (st.mal === 'klor') {
        let bi = -1, bd = 9; E.r.klor.forEach((c, i) => { if (E.klippt.includes(i)) return; const d = Math.hypot(P.x - (E.ax + c.x), P.y - (E.ay + c.y)); if (d < bd) { bd = d; bi = i; } });
        if (bi >= 0) { E.klippt.push(bi); const c = E.r.klor[bi]; partikel(E.ax + c.x, E.ay + c.y, 'klipp', 4, { sprid: 40, upp: 30 }); ljud.klipp(); if (E.klippt.length >= E.r.klor.length) stegKlar(); }
      } else if (st.mal === 'stygn') {
        const s = E.r.stygn[E.stygn]; if (s && Math.hypot(P.x - (E.ax + s.x), P.y - (E.ay + s.y)) < 10) { E.stygn++; ljud.klipp(); partikel(E.ax + s.x, E.ay + s.y, 'gnista', 2); if (E.stygn >= 4) stegKlar(); }
      }
    }
    if (st.typ === 'dra' && naraDel(st.del, P.x, P.y, 1.5)) { E.greppat = { x: P.x, y: P.y }; ljud.pop(); }
  },
  drag() {
    if (E?.fas === 'skotsel') { skotselDrag(); return; }
    if (!E || E.fas !== 'behandling') return;
    const st = E.steg[E.si]; if (!st || E.verktyg !== st.v) return;
    const d = Math.hypot(P.x - P.px, P.y - P.py);
    if (st.typ === 'gnid' && (naraDel(st.del, P.x, P.y, st.del === 'kropp' ? 1.9 : 1.6))) {
      E.prog += d / (V.W * st.mangd);
      const x = Math.round(P.x - E.ax), y = Math.round(P.y - E.ay);
      if (st.v === 'schampo' && Math.random() < 0.5) { if (E.flack.length < 60) E.flack.push({ x: x + Math.round((Math.random() - 0.5) * 8), y: y + Math.round((Math.random() - 0.5) * 8), typ: 'skum', r: 2 + Math.floor(Math.random() * 3), sjuk: st.sjuk }); if (Math.random() < 0.3) partikel(P.x, P.y, 'bubbla', 1, { upp: 30 }); }
      if (st.v === 'dusch') { E.smuts = Math.max(0, 1 - E.prog); E.flack = E.flack.filter((f) => Math.hypot(f.x - x, f.y - y) > 7); partikel(P.x, P.y - 6, 'droppe', 2, { upp: 10, sprid: 30 }); if (Math.random() < 0.3) partikel(P.x, P.y, 'smuts', 1, { sprid: 30, upp: 5 }); }
      if (st.v === 'gips' && Math.random() < 0.6) { const c = E.r.reg[st.del]; E.flack.push({ x: Math.round(c.x + (Math.random() - 0.5) * c.r * 0.9), y: Math.round(c.y + (Math.random() - 0.3) * c.r * 1.4), typ: 'gips', r: 2 + Math.floor(Math.random() * 2), sjuk: st.sjuk }); }
      if (st.v === 'salva' && Math.random() < 0.4) E.flack.push({ x, y, typ: 'salva', r: 2, sjuk: st.sjuk });
      // s5: snittet växer fram, och nålen syr ihop det stygn för stygn
      if (st.v === 'skalpell') { const c = E.r.reg.mage, n = Math.min(7, Math.ceil(E.prog * 7)); let k = E.flack.filter((f) => f.typ === 'snitt').length; while (k < n) { E.flack.push({ x: Math.round(c.x - 6 + k * 2), y: Math.round(c.y), typ: 'snitt', r: 1, sjuk: 'op_' }); k++; } }
      if (st.v === 'nal' && st.sjuk === 'op') { const n = Math.ceil(E.prog * 7); let k = 0; for (const f of E.flack) if (f.typ === 'snitt' || f.typ === 'sy') { if (k < n) f.typ = 'sy'; k++; } if (Math.random() < 0.2) partikel(P.x, P.y, 'gnista', 1, { upp: 10 }); }
      if ((st.v === 'handduk' || st.v === 'bomull' || st.v === 'sprit') && Math.random() < 0.15) partikel(P.x, P.y, st.v === 'sprit' ? 'droppe' : 'gnista', 1, { upp: 20 });
      if (E.prog >= 1) stegKlar();
    }
    if (st.typ === 'dra' && E.greppat && Math.hypot(P.x - E.greppat.x, P.y - E.greppat.y) > 24) { const gx = P.x, gy = P.y; E.greppat = null; partikel(gx, gy, 'gnista', 6); stegKlar(); }
  },
  upp() { if (E) { E.hold = null; E.greppat = null; } },
  rita(dt) {
    const { W, H } = V, lay = layoutU();
    E.t += dt; E.idle += dt; E.skak = Math.max(0, E.skak - dt);
    if (E.akut && !E.akut.slut && !modal && E.t > IN_T && ['diagnos', 'diagnosKlar', 'behandling'].includes(E.fas)) { E.akut.kvar -= dt; if (E.akut.kvar <= 0) { E.akut.kvar = 0; E.akut.slut = 1; ljud.fel(); bubbla(T('akut_slut'), V.W / 2, E.ay + 20, 'info'); } }
    if (!E.k) placeraDjur(lay);
    const rum = ritaRum(stil, E.fall.sjuk.includes('op') ? 'opsal' : 'undersok', W, H, { agt: L.agt, bordY: lay.bordY, golvY: lay.bordY + 22, topY: lay.headY + lay.headH });
    g.drawImage(rum.c, 0, 0);
    RK.djur = { x: 0, y: lay.headY + lay.headH, w: W, h: lay.trayY - lay.headY - lay.headH };
    // djuret på bordet (skakar på huvudet vid fel verktyg)
    const r = (E.r = djurBild(E.fall.art, djurOpt()));
    const andas = Math.sin(E.t * 2.4) > 0.55 ? 1 : 0, skak = E.skak > 0 ? [1, 0, -1, 0][Math.floor(E.skak * 16) % 4] : 0;
    E.ax = Math.round(W / 2 - (r.bbox.x0 + r.bbox.x1) / 2); E.ay = lay.bordY - 2 - r.bbox.y1;
    const cx = E.ax + (r.bbox.x0 + r.bbox.x1) / 2, bw = (r.bbox.x1 - r.bbox.x0) / 2;
    // a1: djuret kommer gående från vänster på golvet och hoppar upp på bordet
    const ip = Math.min(1, E.t / IN_T);
    if (ip < 1) {
      const gang = 0.55, golv = 22;
      let ox, oy;
      if (ip < gang) { const q = ip / gang; ox = -(1 - q) * (W * 0.75) - W * 0.12; oy = golv - Math.round(Math.abs(Math.sin(E.t * 16)) * 2); }
      else { const q = (ip - gang) / (1 - gang); ox = -W * 0.12 * (1 - q); oy = golv * (1 - q) - Math.round(Math.sin(q * Math.PI) * 16); }
      g.fillStyle = 'rgba(30,26,20,0.18)'; g.fillRect(Math.round(cx + ox - bw * 0.7), (ip < gang ? lay.bordY + golv : lay.bordY) - 2, Math.round(bw * 1.4), 2);
      g.drawImage(r.c, Math.round(E.ax + ox), Math.round(E.ay + oy));
    } else {
      if (!E.landat2) { E.landat2 = true; ljud.pop(); partikel(cx - bw * 0.6, lay.bordY - 2, 'damm', 3, { sprid: 30, upp: 12 }); partikel(cx + bw * 0.6, lay.bordY - 2, 'damm', 3, { sprid: 30, upp: 12 }); }
      if (E.slapp) ritaSlapp(dt, r);
      else {
        g.fillStyle = 'rgba(30,26,20,0.22)'; for (let j = -2; j <= 1; j++) { const w = Math.round(bw * 0.9 * Math.sqrt(1 - (j * j) / 6)); g.fillRect(Math.round(cx - w), lay.bordY - 2 + j, w * 2, 1); }
        g.drawImage(r.c, E.ax + skak, E.ay - andas - skotselHopp());
      }
    }
    // skum, gips och salva som ligger på djuret
    if (ip >= 1 && !E.slapp) for (const f of E.flack) {
      const x = E.ax + f.x, y = E.ay + f.y - andas;
      if (f.typ === 'snitt') { U.rect(g, x - 1, y, 3, 1, '#c84a5a'); continue; }
      if (f.typ === 'sy') { U.rect(g, x - 1, y, 3, 1, '#e8a0a8'); U.rect(g, x, y - 1, 1, 3, '#3a3a6a'); continue; }
      if (f.typ === 'band') { U.rect(g, x - 9, y - 4, 19, 9, K.kontur); U.rect(g, x - 8, y - 3, 17, 7, '#fff8ec'); U.rect(g, x - 8, y - 3, 17, 1, '#ffffff'); U.rect(g, x - 8, y + 3, 17, 1, '#e0d8c8'); U.rect(g, x - 4, y - 3, 1, 7, '#e8d8c0'); U.rect(g, x + 4, y - 3, 1, 7, '#e8d8c0'); continue; }
      const c = f.typ === 'skum' ? ['#ffffff', '#e0f0ff'] : f.typ === 'gips' ? ['#fbf8f0', '#d8d0c0'] : ['#e8fff0', '#a8e0c0'];
      U.rect(g, x - f.r, y - f.r + 1, f.r * 2 + 1, f.r * 2 - 1, c[0]); U.rect(g, x - f.r + 1, y - f.r, f.r * 2 - 1, f.r * 2 + 1, c[0]); U.rect(g, x - f.r + 1, y + f.r - 1, f.r * 2 - 1, 1, c[1]);
    }
    const st = E.steg[E.si];
    // s5: bollen syns i snittet tills pincetten drar ut den, och djuret sover med zzz
    if (st?.sjuk === 'op' && st.typ === 'dra' && !E.greppat && ip >= 1) { const c = E.r.reg.mage, x = E.ax + c.x - 2, y = E.ay + c.y - 3 - andas; U.rect(g, x - 1, y - 1, 7, 5, K.kontur); U.rect(g, x, y, 5, 3, '#f05a5a'); U.rect(g, x, y + 1, 5, 1, '#fff8ec'); }
    if (sover() && Math.random() < dt * 1.1) { const h = E.r.huvud; partikel(E.ax + h.x + h.r * 0.6, E.ay + h.y - h.r, 'text', 1, { text: 'z', liv: 1.3, upp: 16, sprid: 6 }); }
    // stygnens prickar
    if (E.fas === 'behandling' && st?.mal === 'stygn') E.r.stygn.forEach((s, i) => { if (i < E.stygn) return; const x = E.ax + s.x, y = E.ay + s.y - andas, p = i === E.stygn && Math.sin(E.t * 8) > 0; U.rect(g, x - 2, y - 2, 5, 5, K.kontur); U.rect(g, x - 1, y - 1, 3, 3, p ? K.gul0 : K.vit); });
    // klor som ska klippas lyser
    if (E.fas === 'behandling' && st?.mal === 'klor' && E.verktyg === 'klotang' && Math.sin(E.t * 6) > 0) E.r.klor.forEach((c, i) => { if (!E.klippt.includes(i)) U.rect(g, E.ax + c.x - 1, E.ay + c.y + 2, 3, 1, K.gul0); });
    // undersökning: håll verktyget
    if (E.fas === 'diagnos' && P.ned && E.hold && !E.hold.klar && E.verktyg) {
      const [qx, qy] = sikte(P.x, P.y), del = guideTass(P.x, P.y) ? 'tass_fram' : delVid(qx, qy);
      if (del !== E.hold.del) { E.hold.del = del; E.hold.t = 0; }
      if (del) { E.hold.t += dt; const need = HALL[E.verktyg] || 0.5; ring(P.x, P.y - 26, E.hold.t / need); if (E.hold.t >= need) { E.hold.klar = true; hittaLedtrad(E.verktyg, del); } if (E.verktyg === 'stetoskop' && Math.random() < dt * 3) partikel(P.x, P.y - 10, 'text', 1, { text: '♥', liv: 0.6, upp: 20 }); }
    }
    // behandling: håll still (ringen vid fingret visar hur länge)
    if (E.fas === 'behandling' && P.ned && !nedTraff && st && st.typ === 'hall' && E.verktyg === st.v && naraDel(st.del, P.x, P.y, 1.5)) {
      E.prog += dt / st.tid; ring(P.x, P.y - 26, E.prog);
      if ((st.v === 'droppar' || st.v === 'sprit') && Math.random() < dt * 8) partikel(P.x, P.y - 8, 'droppe', 1, { upp: 5, sprid: 10 });
      if (E.prog >= 1) stegKlar();
    }
    // gnida: en liten mätare vid fingret (m2)
    if (E.fas === 'behandling' && P.ned && !nedTraff && st && st.typ === 'gnid' && E.verktyg === st.v && iDjurytan(P.x, P.y)) U.matare(g, Math.round(P.x) - 13, Math.round(P.y) - 34, 26, 5, E.prog, 'gron');
    // lupp och röntgen visar vad som finns under fingret
    if (P.ned && !nedTraff && E.verktyg === 'lupp' && iDjurytan(...sikte(P.x, P.y))) lupp(P.x, P.y);
    if (P.ned && !nedTraff && E.verktyg === 'rontgen' && iDjurytan(...sikte(P.x, P.y))) rontgenFonster(P.x, P.y);
    if (P.ned && !nedTraff && E.verktyg === 'ultraljud' && iDjurytan(...sikte(P.x, P.y))) ultraljudFonster(P.x, P.y);
    // föremålet följer pincetten och gungar medan man drar (m1)
    if (E.greppat && st) {
      const x = Math.round(P.x), y = Math.round(P.y), dx = P.x - E.greppat.x, dy = P.y - E.greppat.y, f = Math.min(1, Math.hypot(dx, dy) / 24);
      for (let i = 1; i < 5; i++) U.rect(g, Math.round(E.greppat.x + (dx * i) / 5), Math.round(E.greppat.y + (dy * i) / 5), 1, 1, f > 0.7 ? K.gras1 : K.gul0);
      const gung = Math.round(Math.sin(E.t * 30) * (1 - f));
      if (st.sjuk === 'op') { U.rect(g, x - 3 + gung, y + 3, 7, 5, '#f05a5a'); U.rect(g, x - 2 + gung, y + 2, 5, 7, '#f05a5a'); U.rect(g, x - 3 + gung, y + 5, 7, 1, '#fff8ec'); U.rect(g, x - 1 + gung, y + 3, 1, 1, '#ffd0d0'); } else if (st.sjuk === 'taggar') { U.rect(g, x - 3 + gung, y + 2, 6, 3, '#7ab840'); U.rect(g, x - 2 + gung, y + 1, 4, 1, '#a8d870'); U.rect(g, x - 2 + gung, y + 5, 4, 1, '#4a7a28'); } else if (st.sjuk === 'tagg') { U.rect(g, x - 1 + gung, y + 2, 2, 6, '#7a5a2c'); U.rect(g, x - 1 + gung, y + 2, 1, 6, '#a07c48'); } else { U.rect(g, x - 2 + gung, y + 2, 5, 4, '#5a4a50'); U.rect(g, x - 1 + gung, y + 2, 2, 1, '#8a7a80'); }
    }
    // verktyget vid fingret
    if (P.ned && !nedTraff && E.verktyg && E.verktyg !== 'rontgen' && E.verktyg !== 'ultraljud' && E.verktyg !== 'lupp' && iDjurytan(P.x, P.y)) { const ik = U.ikon(E.verktyg); g.drawImage(ik.c, Math.round(P.x - ik.w / 2), Math.round(P.y - ik.h - 4)); }
    // dra ut: första gångerna visar en hand hur man drar (m1)
    if (E.fas === 'behandling' && st?.typ === 'dra' && E.verktyg === st.v && !E.greppat && !P.ned && (L.dra | 0) < 2) {
      const d = E.r.reg[st.del]; if (d) { const ox = E.ax + d.x, oy = E.ay + d.y, ut = Math.min(1, (tid % 1.6) / 1.1), rikt = ox < E.ax + (r.bbox.x0 + r.bbox.x1) / 2 ? -1 : 1; pekare(ox + rikt * ut * 26, oy - ut * 14 + 10); if (ut > 0.4) text(g, T('dra_hit'), ox + rikt * 30, oy - 26, { align: 'c', color: K.vit, outline: K.kontur }); }
    }
    // hjälp: peka på rätt kroppsdel när verktyget är valt
    else if (E.fas === 'behandling' && st && E.verktyg === st.v && !P.ned && E.idle > 1.5 && L.tut >= 99) { const d = st.mal === 'klor' ? E.r.reg.tass_fram : st.mal === 'stygn' ? E.r.reg.sar : E.r.reg[st.del]; if (d) pekare(E.ax + d.x, E.ay + d.y); }
    if (E.fas === 'diagnos' && E.verktyg && !P.ned && E.idle > 7 && L.tut >= 99) { const c = E.clues.find((c) => !c.hittad); if (c && c.l.v === E.verktyg) { const d = E.r.reg[c.l.del[0]]; if (d) pekare(E.ax + d.x, E.ay + d.y); } }
    if (E.fas === 'skotsel') ritaSkotsel(dt, r);
    ritaPartiklar(dt);
    // bubblor
    E.bubblor = E.bubblor.filter((b) => (b.t += dt) < b.liv);
    for (const b of E.bubblor) {
      // bubblan står ovanför djuret så att ansiktet syns; en ring visar var fyndet är
      const rader = wrapT(b.text, Math.min(150, W - 20)), bw2 = Math.max(...rader.map((x) => textW(x))) + 10, bh = rader.length * 10 + 7;
      const topp = E.ay + r.bbox.y0 - andas, x = Math.max(3, Math.min(W - bw2 - 3, Math.round(b.x - bw2 / 2)));
      const y = Math.max(lay.headY + lay.headH + (E.akut ? 11 : 3), Math.min(Math.round(b.y - bh - 8), topp - bh - 6) - Math.round(Math.min(4, b.t * 16)));   // akut: under tidsmätaren
      if (b.typ === 'fynd' && Math.sin(b.t * 10) > -0.3) { const rr = 7 + Math.round(b.t * 2) % 2; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; U.rect(g, Math.round(b.x + Math.cos(a) * rr), Math.round(b.y + 6 + Math.sin(a) * rr), 1, 1, K.gul0); } }
      U.bubbla(g, x, y, bw2, bh, b.x, y + bh + 6);
      rader.forEach((rr, i) => text(g, rr, x + 5, y + 4 + i * 10, { color: b.typ === 'info' ? K.ink2 : K.ink }));
    }
    rubrik(lay);
    if (E.fas === 'diagnosKlar') diagnosKort(lay, dt); else if (E.fas === 'skotsel') skotselLada(lay); else if (E.fas === 'slapp') slappLada(lay); else verktygsla(lay);
    // tillbaka: 22 × 22 bildpunkter = 44 × 44 punkter, och en fråga innan patienten lämnas (u5)
    knapp(4, lay.headY + 3, 22, 22, '', () => (modal = { typ: 'lamna' }), { farg: 'pap', id: 'tillbaka' });
    pil(g, 15, lay.headY + 13);
    // s6: efter behandlingen kommer skötseln (inte i guiden, som går rakt till resultatet)
    if (E.fas === 'klar' && E.t - E.klarT > 1.4 && !modal) { if (E.fall.vild && L.tut >= 99) { E.fas = 'slapp'; E.verktyg = null; } else if (L.tut >= 99 && !E.sk) borjaSkotsel(); else oppnaResultat(); }
    if (E.fas === 'skotsel' && E.sk.allaT && E.t - E.sk.allaT > 1.3 && !modal) oppnaResultat();
  },
};
// ---------- s8: akutfall. Ambulansen kör fram utanför fönstret och står kvar med blinkande ljus så länge patienten väntar ----------
let AMB = null;
function ambulans(f, golvY) {
  if (!AMB || AMB.id !== f.id) { AMB = { id: f.id, t0: f.ank ? tid - 9 : tid }; if (!f.ank) { ljud.siren(); S.handelse('akut_kommer'); } }
  const t = tid - AMB.t0, fp = fonsterPlats(V.W, golvY), wx = fp.x, wy = fp.y, blink = Math.floor(tid * 6) % 2;
  g.save(); g.beginPath(); g.rect(wx, wy, fp.w, fp.h); g.clip();
  const q = Math.min(1, t / 1.6), x = Math.round(wx - 32 + (1 - (1 - q) * (1 - q)) * 41);
  ambBil(x, wy + 11, blink); g.restore();
  // dörrens glas blinkar blått
  if (blink) { g.fillStyle = 'rgba(90,160,255,0.35)'; g.fillRect(12, golvY - 56, 22, 24); }
  if (t > 1.8 && !f.ank) { f.ank = 1; spara(); }
}
function ambBil(x, y, blink) {   // 28 × 17: kaross, hytt, röd rand, kors, hjul och blåljus
  const r = (i, j, w, h, c) => U.rect(g, x + i, y + j, w, h, c);
  r(1, 3, 20, 12, K.kontur); r(20, 6, 6, 9, K.kontur); r(26, 9, 2, 6, K.kontur);
  r(2, 4, 18, 10, '#fff8ec'); r(2, 4, 18, 1, '#ffffff'); r(20, 7, 5, 7, '#fff8ec'); r(25, 10, 2, 4, '#f0e4cc'); r(2, 12, 25, 2, '#d8c8ac');
  r(20, 8, 4, 3, '#6cc4e4'); r(21, 8, 1, 3, '#c8f0ff'); r(2, 10, 25, 1, '#e8504c'); r(26, 11, 1, 1, '#fff0a0');
  r(9, 5, 1, 4, '#e8504c'); r(7, 6, 5, 1, '#e8504c'); r(8, 6, 3, 2, '#e8504c'); r(15, 6, 3, 2, '#8ad0f0');
  r(16, 0, 5, 3, K.kontur); r(17, 1, 3, 2, blink ? '#b8e8ff' : '#3d6cb8'); if (blink) { r(14, 1, 1, 1, '#b8e8ff'); r(22, 1, 1, 1, '#b8e8ff'); }
  for (const i of [5, 19]) { r(i, 12, 5, 5, K.kontur); r(i + 1, 13, 3, 3, '#4a4450'); r(i + 2, 14, 1, 1, '#d8dce8'); }
}
// en röd lapp «AKUT» (h = högerkanten vid x)
function akutLapp(x, y, h, vild) { const s2 = T(vild ? 'vild' : 'akut'), w = textW(s2) + 5; if (h === 'r') x -= w; const on = vild || Math.floor(tid * 3) % 2; U.rect(g, x, y, w, 10, K.kontur); U.rect(g, x + 1, y + 1, w - 2, 8, vild ? '#4f9a4a' : on ? '#e8604c' : '#c23e3a'); text(g, s2, x + 3, y + 1, { color: K.vit }); }
// ---------- s9: vilda djur flyger eller springer ut genom fönstret när de är friska ----------
const VILD_BONUS = 15;
function slappLada(lay) {
  const { W } = V, { trayY, trayH } = lay;
  U.panel(g, 2, trayY, W - 4, trayH + V.bot + 2, 'ram');
  text(g, T('rub_vild'), 10, trayY + 4, { color: K.vit, shadow: K.tra4 });
  if (!E.slapp) knapp(10, trayY + 20, W - 20, 30, T('slapp_ut'), () => { E.slapp = { t: 0 }; ljud.pop(); S.handelse('vild_slappt'); }, { farg: 'gron', id: 'slapp', ikon: 'hjarta' });
}
function ritaSlapp(dt, r0) {
  const S2 = E.slapp; S2.t += dt; const t = S2.t, fagel = E.fall.art === 'uggla';
  const lay = layoutU(), wx = 27, wy = lay.headY + lay.headH + 23;
  const cx0 = E.ax + (r0.bbox.x0 + r0.bbox.x1) / 2, cy0 = E.ay + (r0.bbox.y0 + r0.bbox.y1) / 2;
  if (t < 1.3) {
    const q = t / 1.3, e = q * q * (3 - 2 * q), k = Math.max(0.06, Math.round(E.k * (1 - e * 0.86) * 50) / 50);
    const r = djurBild(E.fall.art, { ...djurOpt(), k, min: 'glad' });
    const fl = fagel ? Math.round(Math.sin(t * 24) * 3) : -Math.round(Math.abs(Math.sin(t * 14)) * 3);
    const x = cx0 + (wx - cx0) * e, y = cy0 + (wy - cy0) * e - Math.sin(e * Math.PI) * 10 + fl;
    g.drawImage(r.c, Math.round(x - (r.bbox.x0 + r.bbox.x1) / 2), Math.round(y - (r.bbox.y0 + r.bbox.y1) / 2));
    if (fagel && Math.random() < dt * 6) partikel(x, y, 'gnista', 1, { upp: 8 });
  } else if (!S2.ut) { S2.ut = 1; partikel(wx, wy, 'hjarta', 8, { liv: 1.3, upp: 35, sprid: 50 }); ljud.klar(); }
  if (t > 2.1 && !modal) oppnaResultat();
}
// ---------- s7: veterinären och garderoben. Rock, mössa och glasögon köps med mynt; kropp, hud och hår är gratis ----------
const ROCKAR = [[0, 0], [4, 60], [2, 60], [7, 60], [5, 80], [9, 80], [10, 200]];   // [färg, pris]
const MOSSOR = [[3, 0, 0], [5, 0, 40], [9, 4, 50], [18, 7, 60], [19, 3, 60], [10, 1, 90], [25, 8, 80], [11, 2, 250]];   // [hatt, färg, pris]
const GLAS = [[3, 0], [2, 40], [5, 60], [11, 100]];   // [sak, pris]
const VET_START = { body: 1, skin: 1, hair: 4, hcol: 2, rock: 0, mossa: 0, glas: 0 };
const KLAD = [['body', 2], ['skin', 5], ['hair', 22], ['hcol', 12], ['rock', ROCKAR.length, (i) => ROCKAR[i][1]], ['mossa', MOSSOR.length, (i) => MOSSOR[i][2]], ['glas', GLAS.length, (i) => GLAS[i][1]]];
const vetNu = () => ({ ...VET_START, ...(L.vet || {}) });
const vetLook = (v) => ({ body: v.body, skin: v.skin, hair: v.hair, hcol: v.hcol, hat: MOSSOR[v.mossa][0], hatc: MOSSOR[v.mossa][1], top: 17, tcol: ROCKAR[v.rock][0], bot: 4, bcol: 10, acc: GLAS[v.glas][0] });
function agtKlad(rad, i) { const r = KLAD.find((k) => k[0] === rad); return !r[2] || !r[2](i) || !!L.vetAgt[rad + i]; }
// figuren ritas i dubbel storlek; varannan punkt tas, i takt med figurens egna 2×2-block, så att 1 bildpunkt = 1 spelpunkt
const VETC = new Map();
// läkarrocken: tröjan fortsätter ned över bältet och låren, med stetoskop runt halsen och ett rött kors på fickan
function lakarrock(im, n, cx, fy) {
  const d = im.data, at = (x, y) => (y * n + x) * 4, satt = (x, y, c) => { const i = at(x, y); if (d[i + 3] < 200) return; d[i] = (c >> 16) & 255; d[i + 1] = (c >> 8) & 255; d[i + 2] = c & 255; };
  let by = 0; for (let y = fy - 5; y > fy - 14 && !by; y--) for (let x = cx - 2; x <= cx + 1; x++) { const i = at(x, y); if (d[i] > 215 && d[i + 1] > 165 && d[i + 2] < 125 && d[i + 3]) { by = y; break; } }   // bältesspännet
  if (!by) return;
  const rad = []; for (let x = cx - 6; x <= cx + 4; x++) { const i = at(x, by - (d[at(x, by - 3) + 3] > 200 ? 3 : 1)); rad.push([d[i], d[i + 1], d[i + 2], d[i + 3]]); }
  for (let y = by; y < by + 5; y++) rad.forEach((c, k) => { const x = cx - 6 + k, i = at(x, y); if (d[i + 3] < 200 || c[3] < 200) return; const m = y === by + 4 ? 0.74 : x === cx ? 0.86 : 1; for (let q = 0; q < 3; q++) d[i + q] = Math.round(c[q] * m); });
  for (const [x, y, c] of [[-3, -6, 0x5a90dc], [-3, -5, 0x3d6cb8], [-2, -4, 0x3d6cb8], [-1, -3, 0x3d6cb8], [0, -3, 0x3d6cb8], [1, -4, 0x3d6cb8], [2, -5, 0x3d6cb8], [2, -6, 0x5a90dc], [0, -2, 0x3d6cb8], [0, -1, 0xd8dce8], [2, 0, 0xe8504c], [2, 1, 0xe8504c], [1, 1, 0xe8504c]]) satt(cx + x, by + y, c);
}
function vetBild(v, anim = 'idle', fi = 0) {
  const k = JSON.stringify(v) + anim + fi; let r = VETC.get(k); if (r) return r;
  if (VETC.size > 80) VETC.clear();
  const B = 128, big = document.createElement('canvas'); big.width = B; big.height = B; const bg = big.getContext('2d', { willReadFrequently: true });
  window.FIGUR.rita(bg, vetLook(v), anim, 0, fi, 64, 116, 0);
  const d = bg.getImageData(0, 0, B, B).data; let x0 = B, y0 = B;
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) if (d[(y * B + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (y < y0) y0 = y; }
  const ox = x0 & 1, oy = y0 & 1, n = B >> 1, c = document.createElement('canvas'); c.width = n; c.height = n;
  const cg = c.getContext('2d'), ut = cg.createImageData(n, n);
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const s2 = ((y * 2 + oy) * B + x * 2 + ox) * 4, t = (y * n + x) * 4; for (let q = 0; q < 4; q++) ut.data[t + q] = d[s2 + q]; }
  lakarrock(ut, n, Math.round((64 - ox) / 2), Math.round((116 - oy) / 2));
  cg.putImageData(ut, 0, 0);
  r = { c, fx: Math.round((64 - ox) / 2), fy: Math.round((116 - oy) / 2) }; VETC.set(k, r); return r;
}
function ritaVet(cx, fy) {
  const vink = tid % 7 < 1.1, vb = vetBild(vetNu(), vink ? 'wave' : 'idle', Math.floor(tid * (vink ? 7 : 4)));
  cx = Math.round(cx); fy = Math.round(fy);
  g.fillStyle = 'rgba(30,26,20,0.26)'; for (let j = -1; j <= 1; j++) { const sw = j ? 6 : 8; g.fillRect(cx - sw, fy + j, sw * 2, 1); }
  g.drawImage(vb.c, cx - vb.fx, fy - vb.fy);
  // «Klä mig!» tills garderoben har öppnats en gång (från nivå 2, så att guiden får vara i fred)
  if (!L.vetSett && L.tut >= 99) { const s2 = T('klad_mig'), bw = textW(s2) + 8, bx = Math.round(cx - bw / 2), by = fy - 50 - (Math.sin(tid * 4) > 0.6 ? 1 : 0); U.bubbla(g, bx, by, bw, 13, cx, by + 18); text(g, s2, bx + 4, by + 3, { color: K.ink }); }
  hit(cx - 11, fy - 34, 22, 36, oppnaGarderob, 'vet'); RK.vet = { x: cx - 11, y: fy - 34, w: 22, h: 36 };
}
function oppnaGarderob() { modal = { typ: 'garderob', prov: vetNu(), t: 0 }; if (!L.vetSett) { L.vetSett = 1; spara(); } S.handelse('garderob_oppnad'); }
function bytKlad(rad, d, n) { const M = modal; M.prov[rad] = (M.prov[rad] + d + n) % n; if (agtKlad(rad, M.prov[rad])) { L.vet = { ...vetNu(), [rad]: M.prov[rad] }; spara(); } }
function kopKlad(rad, i, kost) {
  if (L.mynt < kost) { partikel(V.W / 2, V.H / 2, 'text', 1, { text: T('g_mynt_saknas'), liv: 1.6, upp: 10 }); ljud.fel(); return; }
  L.mynt -= kost; L.vetAgt[rad + i] = 1; L.vet = { ...vetNu(), [rad]: i }; spara();
  ljud.klar(); konfetti(30); S.handelse('klad_kopt');
}
// det som bara provades tas av när garderoben stängs
function stangGarderob() { modal = null; }
// ---------- s6: skötsel efter behandlingen: borsta, ge godis och kasta bollen. Varje sak ger ett hjärta och 3 mynt ----------
const SKOTSEL = ['borste', 'godis', 'boll'];
function borjaSkotsel() { E.fas = 'skotsel'; E.verktyg = null; E.sk = { n: 0, bp: 0 }; E.idle = 0; S.handelse('skotsel_start'); }
function karlek(k) {
  if (E.sk[k]) return; E.sk[k] = 1; E.sk.n++; E.verktyg = null; E.idle = 0;
  const h = E.r.huvud; partikel(E.ax + h.x, E.ay + h.y - h.r, 'hjarta', 8, { liv: 1.4, upp: 45, sprid: 70 }); satMin('glad', 1.5); ljud.fynd();
  if (E.sk.n >= SKOTSEL.length) { E.sk.allaT = E.t; ljud.klar(); }
}
function skotselNed() {
  const v = E.verktyg; if (!v || E.sk[v]) return;
  if (v === 'godis' && (naraDel('mun', P.x, P.y, 2.4) || naraDel('huvud', P.x, P.y, 1.1))) { E.sk.tugga = E.t; ljud.pop(); const m = E.r.reg.mun || E.r.huvud; partikel(E.ax + m.x, E.ay + m.y, 'gnista', 4, { sprid: 30, upp: 15 }); karlek('godis'); }
  else if (v === 'boll' && !E.sk.kast) { E.sk.kast = { x: P.x, y: P.y, t: 0 }; ljud.pop(); }
}
function skotselDrag() {
  if (E.verktyg !== 'borste' || E.sk.borste || !naraDel('kropp', P.x, P.y, 1.9)) return;
  E.sk.bp += Math.hypot(P.x - P.px, P.y - P.py) / (V.W * 0.9); E.idle = 0;
  if (Math.random() < 0.3) partikel(P.x, P.y, 'gnista', 1, { upp: 15 });
  if (Math.random() < 0.06) partikel(P.x, P.y - 8, 'hjarta', 1, { liv: 0.8, upp: 25 });
  if (E.sk.bp >= 1) karlek('borste');
}
// djurets hopp när det tar bollen (0 när inget händer)
function skotselHopp() { const b = E.sk?.kast; if (!b) return 0; const q = Math.max(0, Math.min(1, (b.t - 0.35) / 0.45)); return Math.round(Math.sin(q * Math.PI) * 12); }
function ritaSkotsel(dt, r) {
  const b = E.sk.kast, h = E.r.huvud;
  if (b) {
    b.t += dt;
    // bollen flyger upp över djuret och djuret hoppar och fångar den i munnen
    const tx = E.ax + h.x, ty = E.ay + (r.bbox.y0) - 28, mx = E.ax + (E.r.reg.mun || h).x, my = E.ay + (E.r.reg.mun || h).y - skotselHopp();
    let x, y;
    if (b.t < 0.45) { const q = b.t / 0.45; x = b.x + (tx - b.x) * q; y = b.y + (ty - b.y) * q - Math.sin(q * Math.PI) * 30; }
    else { const q = Math.min(1, (b.t - 0.45) / 0.35); x = tx + (mx - tx) * q; y = ty + (my - ty) * q * q; }
    const ik = U.ikon('boll'); g.drawImage(ik.c, Math.round(x - ik.w / 2), Math.round(y - ik.h / 2));
    if (b.t >= 0.8) { E.sk.kast = null; partikel(mx, my, 'damm', 3, { sprid: 20, upp: 10 }); karlek('boll'); }
  }
  // godiset försvinner i munnen
  if (E.sk.tugga && E.t - E.sk.tugga < 0.5) { const m = E.r.reg.mun || h, ik = U.ikon('godis'), s = 1 - (E.t - E.sk.tugga) / 0.5; g.save(); g.beginPath(); g.rect(E.ax + m.x - 8, E.ay + m.y - 4, 16, Math.max(1, Math.round(8 * s))); g.clip(); g.drawImage(ik.c, Math.round(E.ax + m.x - ik.w / 2), Math.round(E.ay + m.y - 4)); g.restore(); }
  // borsten: mätare vid fingret
  if (P.ned && !nedTraff && E.verktyg === 'borste' && !E.sk.borste && iDjurytan(P.x, P.y)) U.matare(g, Math.round(P.x) - 13, Math.round(P.y) - 34, 26, 5, E.sk.bp, 'gron');
  // hjälp: peka på var saken ska användas
  if (E.verktyg && !P.ned && !E.sk.kast && E.idle > 1.2) { const d = E.verktyg === 'godis' ? E.r.reg.mun || h : E.verktyg === 'borste' ? E.r.reg.kropp || h : h; pekare(E.ax + d.x, E.ay + d.y); }
}
function skotselLada(lay) {
  const { W } = V, { trayY, trayH } = lay, { cs, namnW } = cellMatt();
  U.panel(g, 2, trayY, W - 4, trayH + V.bot + 2, 'ram');
  text(g, T('rub_vard'), 10, trayY + 4, { color: K.vit, shadow: K.tra4 });
  const ch = radHojder(SKOTSEL)[0], x0 = Math.round((W - SKOTSEL.length * cs) / 2), y = trayY + 15;
  const nasta = !E.verktyg ? SKOTSEL.find((k) => !E.sk[k]) : null;
  SKOTSEL.forEach((k, i) => {
    const x = x0 + i * cs, vald = E.verktyg === k, klar = E.sk[k];
    RK['v_' + k] = { x, y, w: cs, h: ch };
    U.panel(g, x + 1, y + 1, cs - 2, ch - 2, 'pap');
    if (!vald) { g.fillStyle = klar ? 'rgba(90,184,120,0.25)' : 'rgba(124,74,42,0.14)'; g.fillRect(x + 2, y + 2, cs - 4, ch - 4); }
    if (vald) { U.rect(g, x, y, cs, 1, K.gul1); U.rect(g, x, y + ch - 1, cs, 1, K.gul1); U.rect(g, x, y, 1, ch, K.gul1); U.rect(g, x + cs - 1, y, 1, ch, K.gul1); }
    const ik = U.ikon(klar ? 'hjarta' : k); g.drawImage(ik.c, x + Math.round((cs - ik.w) / 2), y + 3 + (vald ? -1 : 0));
    bryt(T('v_' + k), namnW).slice(0, 2).forEach((r, j) => text(g, r, x + cs / 2, y + 21 + j * 8, { align: 'c', color: vald ? K.ink : K.ink2 }));
    if (nasta === k && Math.sin(tid * 7) > -0.2) { U.rect(g, x - 1, y - 1, cs + 2, 1, K.gul0); U.rect(g, x - 1, y + ch, cs + 2, 1, K.gul0); U.rect(g, x - 1, y, 1, ch, K.gul0); U.rect(g, x + cs, y, 1, ch, K.gul0); }
    if (!klar) hit(x, y, cs, ch, () => { E.verktyg = vald ? null : k; E.idle = 0; });
  });
  const alla = E.sk.n >= SKOTSEL.length;
  knapp(10, y + ch + 8, W - 20, 26, T(alla ? 'fortsatt' : 'vard_klar'), () => { if (!modal) oppnaResultat(); }, { farg: alla ? 'orange' : 'pap', id: 'vard_klar' });
}
// en pil åt vänster
function pil(g2, x, y) { for (let i = 0; i < 4; i++) U.rect(g2, x - 3 + i, y - i, 1, i * 2 + 1, K.ink); U.rect(g2, x + 1, y - 1, 5, 3, K.ink); }
function pilH(g2, x, y) { for (let i = 0; i < 4; i++) U.rect(g2, x + 3 - i, y - i, 1, i * 2 + 1, K.ink); U.rect(g2, x - 5, y - 1, 5, 3, K.ink); }
function ring(x, y, f) {
  const n = 16; x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2, px = Math.round(x + Math.cos(a) * 6), py = Math.round(y + Math.sin(a) * 6); U.rect(g, px - 1, py - 1, 3, 3, K.kontur); U.rect(g, px, py, 1, 1, i / n < f ? K.gul1 : K.pap3); }
}
const HANDSKE = ['...kkkkkk...', '..kbbbbbbk..', '..kBbbbbbk..', '..kkkkkkkk..', '.kwwwwwwwgk.', 'kwwwwwwwwwgk', 'kwwwwwwwwwgk', 'kwwkwgkwgkgk', '.kkkwgkwgkk.', '...kwgkkkk..', '...kwgk.....', '...kwgk.....', '...kwgk.....', '....kk......'];
const HFARG = { k: K.kontur, w: '#fffaf0', g: '#d8c8b4', b: '#5a90dc', B: '#b8d8ff' };
function pekare(x, y) {   // fingertoppen står strax ovanför (x, y)
  const b = Math.round(Math.abs(Math.sin(tid * 5)) * 4), x0 = Math.round(x) - 5, y0 = Math.round(y) - 18 - b;
  HANDSKE.forEach((rad, j) => { for (let i = 0; i < rad.length; i++) { const c = HFARG[rad[i]]; if (c) U.rect(g, x0 + i, y0 + j, 1, 1, c); } });
}
// Luppen och röntgenplattan förstorar inte (Drömgården: 1 bildpunkt = 2×2 överallt, aldrig blandade storlekar).
// De ligger ovanför fingret och visar det som finns just där, i samma skala.
function sikte(x, y) { return E && (E.verktyg === 'rontgen' || E.verktyg === 'ultraljud') ? [x, Math.max(28, y - 35)] : E && E.verktyg === 'lupp' ? guideTass(x, y) || [x, y - 24] : [x, y]; }
// guidens luppsteg säger «Håll luppen på tassarna»: ett finger mitt på en framtass räknas, och luppen lägger sig på tassen
function guideTass(x, y) {
  if (L.tut !== 1 || !E?.r || E.fas !== 'diagnos' || E.verktyg !== 'lupp') return null;
  const t = E.r.reg.tass_fram, pkt = [t, ...E.r.klor.filter((c) => c.fram)].filter(Boolean).map((d) => [E.ax + d.x, E.ay + d.y]);
  return pkt.filter((q) => Math.hypot(x - q[0], y - q[1]) < 14).sort((a, b) => Math.hypot(x - a[0], y - a[1]) - Math.hypot(x - b[0], y - b[1]))[0] || null;
}
function lupp(px, py) {
  const [sx, sy] = sikte(px, py), cx = Math.round(sx), cy = Math.round(sy), R = 13;
  for (let y = -R - 2; y <= R + 2; y++) for (let x = -R - 2; x <= R + 2; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d > R + 2.4) continue;
    if (d > R + 1.4) U.rect(g, cx + x, cy + y, 1, 1, K.kontur);
    else if (d > R) U.rect(g, cx + x, cy + y, 1, 1, x + y < 0 ? '#d8dce8' : '#8a90a0');
    else if (x + y < -R * 0.9 && d > R - 3) { g.fillStyle = 'rgba(255,248,236,0.35)'; g.fillRect(cx + x, cy + y, 1, 1); }
  }
  for (let i = 0; i < 9; i++) { U.rect(g, cx + 9 + i, cy + 9 + i, 3, 3, K.kontur); U.rect(g, cx + 10 + i, cy + 10 + i, 1, 1, K.tra1); }
}
// s4: ultraljudets skärm – en solfjäder med brus, och i magen en strumpa eller valpar
function ultraljudFonster(px, py) {
  const w = 64, h = 50, x = Math.round(Math.max(3, Math.min(V.W - w - 3, px - w / 2))), y = Math.round(Math.max(3, py - h - 10));
  U.rect(g, x - 3, y - 3, w + 6, h + 6, K.kontur); U.rect(g, x - 2, y - 2, w + 4, h + 4, '#6a7080'); U.rect(g, x - 2, y - 2, w + 4, 1, '#b0b8c8');
  U.rect(g, x, y, w, h, '#0c1014');
  const ax = x + w / 2, f = Math.floor(tid * 6);
  for (let yy = 2; yy < h - 1; yy++) for (let xx = 0; xx < w; xx++) {
    const dx = xx + x - ax, vinkel = Math.atan2(dx, yy), r = Math.hypot(dx, yy);
    if (Math.abs(vinkel) > 0.62 || r > h - 2) continue;
    const n = ((xx * 73 + yy * 151 + f * 37) % 97) / 97;
    if (n > 0.72) U.rect(g, x + xx, y + yy, 1, 1, n > 0.92 ? '#8a96a4' : '#3a4450');
  }
  const [qx, qy] = sikte(px, py), del = delVid(qx, qy);
  if (del === 'mage' || del === 'kropp') {
    const cx = Math.round(ax), cy = y + 28;
    if (E.fall.sjuk.includes('mage') && !E.ute.mage) {   // en randig strumpa
      for (let i = 0; i < 9; i++) U.rect(g, cx - 4, cy - 10 + i, 4, 1, i % 3 === 2 ? '#8a96a4' : '#e8f0f8');
      for (let i = 0; i < 4; i++) U.rect(g, cx - 4 + i * 2, cy - 1, 2, 4, i % 2 ? '#8a96a4' : '#e8f0f8');
    }
    if (E.fall.sjuk.includes('op') && !E.ute.op) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const q = i * i + j * j; if (q <= 18) U.rect(g, cx - 2 + i, cy - 4 + j, 1, 1, q > 10 ? '#e8f0f8' : j === 0 ? '#8a96a4' : '#5a6474'); }   // s5: en boll
    if (E.fall.sjuk.includes('valpar') && !E.ute.valpar) for (const [ox, oy] of [[-9, -6], [3, -2]]) {   // två valpar som ligger hoprullade
      U.rect(g, cx + ox, cy + oy, 8, 5, '#c8d0dc'); U.rect(g, cx + ox + 1, cy + oy - 1, 6, 1, '#c8d0dc'); U.rect(g, cx + ox + 6, cy + oy - 3, 3, 3, '#e8f0f8');
      if (Math.sin(tid * 9 + ox) > 0) U.rect(g, cx + ox + 3, cy + oy + 1, 2, 2, '#e85060');
    }
  }
  U.rect(g, Math.round(px) - 4, y + h + 3, 9, 5, K.kontur); U.rect(g, Math.round(px) - 3, y + h + 3, 7, 3, '#c8ccd8');
}
function rontgenFonster(px, py) {
  const w = 64, h = 50, x = Math.round(Math.max(3, Math.min(V.W - w - 3, px - w / 2))), y = Math.round(Math.max(3, py - h - 10));
  const xr = rontgenBild(E.r, E.fall.sjuk.includes('benbrott') && !E.klar.benbrott);
  U.rect(g, x - 3, y - 3, w + 6, h + 6, K.kontur); U.rect(g, x - 2, y - 2, w + 4, h + 4, '#3a5888'); U.rect(g, x - 2, y - 2, w + 4, 1, '#8ad0f0');
  U.rect(g, x, y, w, h, '#14284a');
  g.drawImage(xr, x - E.ax, y - E.ay, w, h, x, y, w, h);
  for (let i = 0; i < 4; i++) U.rect(g, x + 2 + i * 2, y + 2, 1, 1, '#8ad0f0');
  U.rect(g, Math.round(px) - 5, y + h + 3, 11, 4, K.kontur); U.rect(g, Math.round(px) - 4, y + h + 3, 9, 2, '#6a8ea4');
}
// rubriken: namn och art, fyndrutorna, och under den symptomet, diagnosen eller behandlingsstegen
function rubrik(lay) {
  const { W } = V, f = E.fall, y = lay.headY;
  U.panel(g, 2, y, W - 4, lay.headH, 'ram');
  text(g, f.namn + ' · ' + T('a_' + f.art), 30, y + 6, { color: K.vit, shadow: K.tra4 });
  if (E.akut || f.vild) akutLapp(30 + textW(f.namn + ' · ' + T('a_' + f.art)) + 5, y + 5, null, !E.akut);
  // en ruta per fynd; tomma rutor väntar på nästa fynd (m3)
  const n = E.clues.length; E.clues.forEach((c, i) => { const x = W - 8 - (n - i) * 10, yy = y + 6; U.rect(g, x, yy, 8, 8, K.kontur); U.rect(g, x + 1, yy + 1, 6, 6, c.hittad ? K.gras1 : K.pap2); if (c.hittad) text(g, '✓', x + 1, yy, { color: K.vit }); });
  const px = 30, pw = W - 34, py = y + 28;
  U.panel(g, 5, py - 2, W - 10, lay.headH - 29, 'pap');
  if (E.fas === 'diagnos') {
    const ej = f.sjuk.find((s) => !sjukHittad(s)) || f.sjuk[0], hittade = f.sjuk.filter(sjukHittad).length;
    let rader = wrapT(T('sym_' + ej, { namn: f.namn }), W - 18);
    if (f.sjuk.length > 1) rader.push(T('fel_antal', { n: f.sjuk.length, m: hittade }));
    else if (!E.verktyg) rader.push(...wrapT(T('hitta'), W - 18));
    rader.slice(0, 3).forEach((r, i) => text(g, r, 9, py + 2 + i * 10, { color: i >= rader.length - (f.sjuk.length > 1 ? 1 : 0) && f.sjuk.length > 1 ? K.rod2 : K.ink }));
  } else if (E.fas === 'skotsel' || E.fas === 'slapp') {
    para(T(E.fas === 'slapp' ? 'slapp_rub' : 'vard_rub', { namn: f.namn }), 9, py + 2, W - 18, { color: K.gras4 });
  } else if (E.fas === 'diagnosKlar' || E.fas === 'klar') {
    // diagnosen står under rubriken, så att djurets ansikte syns hela tiden (u3); den glider ned från rubriken (a3)
    const glid = E.fas === 'diagnosKlar' ? Math.round(Math.max(0, 1 - E.kortT * 5) * -8) : 0;
    g.save(); g.beginPath(); g.rect(6, py - 1, W - 12, lay.headH - 31); g.clip();
    const s = E.fas === 'klar' ? T('botad', { namn: f.namn }) : T('diagnos') + ': ' + [...new Set(f.sjuk)].map((s) => T('dia_' + s)).join(' + ');
    para(s, 9, py + 2 + glid, W - 18, { color: E.fas === 'klar' ? K.gras4 : K.rod2 });
    g.restore();
  } else {
    // behandlingen: stegen som en rad med bockar (u4), sedan steget som gäller nu
    stegRad(9, py + 2, W - 18);
    const s2 = E.steg[E.si]; if (s2) para(`${E.si + 1}. ${T(s2.text)}`, 9, py + 13, W - 60);
    let prog = -1; if (s2 && (s2.typ === 'gnid' || s2.typ === 'hall')) prog = E.prog; if (s2?.mal === 'klor') prog = E.klippt.length / Math.max(1, E.r?.klor.length || 1); if (s2?.mal === 'stygn') prog = E.stygn / 4;
    if (prog >= 0) U.matare(g, W - 48, py + 24, 40, 5, prog, 'gron');
  }
  if (E.akut && E.fas !== 'klar' && E.fas !== 'skotsel') { const q = E.akut.kvar / E.akut.tot; U.matare(g, 6, y + lay.headH + 2, W - 12, 6, q, q > 0.3 ? 'gul' : 'rod'); }
  void px; void pw;
}
// «1 Bedöva ✓ → 2 Gipsa»: klara steg är gröna, det som gäller nu är gult; ryms inte namnen visas bara siffror
function stegRad(x, y, maxW, steg = E.steg, si = E.si) {
  const namn = (st) => T('sk_' + st.text.slice(3));
  const delar = steg.map((st, i) => (i + 1) + ' ' + namn(st) + (i < si ? ' ✓' : ''));
  const pilW = textW(' → ');
  let full = delar.reduce((a, d) => a + textW(d) + 6, 0) + pilW * (delar.length - 1) <= maxW;
  const ord = full ? delar : steg.map((st, i) => (i === si ? (i + 1) + ' ' + namn(st) : String(i + 1) + (i < si ? '✓' : '')));
  let cx = x;
  ord.forEach((d, i) => {
    const w = textW(d) + 6, farg = i < si ? K.gras1 : i === si ? K.gul1 : K.pap2;
    U.rect(g, cx, y - 1, w, 10, K.kontur); U.rect(g, cx + 1, y, w - 2, 8, farg);
    text(g, d, cx + 3, y + 1, { color: i < si ? K.vit : K.ink });
    cx += w; if (i < ord.length - 1) { text(g, '→', cx + 2, y + 1, { color: K.ink2 }); cx += pilW + 2; }
  });
}
// diagnoskortet i verktygslådans plats: vad behandlingen blir och knappen Behandla! (u3)
function diagnosKort(lay, dt) {
  const { W } = V, { trayY, trayH } = lay;
  E.kortT += dt;
  U.panel(g, 2, trayY, W - 4, trayH + V.bot + 2, 'ram');
  text(g, T('behandling'), 10, trayY + 4, { color: K.vit, shadow: K.tra4 });
  U.panel(g, 6, trayY + 15, W - 12, 18, 'pap');
  stegRad(10, trayY + 20, W - 20);
  knapp(10, trayY + 38, W - 20, 26, T('behandla_knapp'), borjaBehandla, { farg: 'orange', id: 'behandla', ikon: E.steg[0]?.v });
  // den som väntar går vidare efter 2 s (utom i guiden, som väntar på trycket)
  if (E.kortT > 2.2 && L.tut >= 99) borjaBehandla();
}
function verktygsla(lay) {
  const { W } = V, alla = lada(E.fas === 'behandling' || E.fas === 'klar' ? 'behandling' : 'diagnos'), { trayY, trayH } = lay, { cs, namnW } = cellMatt();
  U.panel(g, 2, trayY, W - 4, trayH + V.bot + 2, 'ram');
  text(g, T(E.fas === 'diagnos' ? 'rub_undersok' : 'rub_behandla'), 10, trayY + 4, { color: K.vit, shadow: K.tra4 });
  // fler verktyg kommer med nivåerna
  const nastaN = Object.entries(VERKTYG_NIVA).filter(([v, n]) => n > L.niva && (E.fas === 'diagnos') === UNDERSOK.includes(v)).map(([, n]) => n).sort((a, b) => a - b)[0];
  if (nastaN) text(g, T('fler_niva', { n: nastaN }), W - 10, trayY + 4, { align: 'r', color: K.pap1 });
  const st = E.steg[E.si];
  // nästa verktyg lyser direkt under behandlingen (u4); under undersökningen efter en stund
  const nastaV = E.fas === 'behandling' && st && E.verktyg !== st.v ? st.v : null;
  const tips = nastaV || (E.fas === 'diagnos' && E.idle > 6 && L.tut >= 99 ? E.clues.find((c) => !c.hittad)?.l.v : null);
  const hojd = radHojder(alla), radX = (i) => { const n = Math.min(PER, alla.length - Math.floor(i / PER) * PER); return Math.round((W - n * cs) / 2); };
  let ry = trayY + 15;
  alla.forEach((v, i) => {
    const rad = Math.floor(i / PER); if (i % PER === 0 && i) ry += hojd[rad - 1];
    const ch = hojd[rad], x = radX(i) + (i % PER) * cs, y = ry, vald = E.verktyg === v;
    RK['v_' + v] = { x, y, w: cs, h: ch };
    U.panel(g, x + 1, y + 1, cs - 2, ch - 2, 'pap');
    if (!vald) { g.fillStyle = 'rgba(124,74,42,0.14)'; g.fillRect(x + 2, y + 2, cs - 4, ch - 4); }
    if (vald) { U.rect(g, x, y, cs, 1, K.gul1); U.rect(g, x, y + ch - 1, cs, 1, K.gul1); U.rect(g, x, y, 1, ch, K.gul1); U.rect(g, x + cs - 1, y, 1, ch, K.gul1); }
    const ik = U.ikon(v), dy = vald ? -1 : 0;
    g.drawImage(ik.c, x + Math.round((cs - ik.w) / 2), y + 3 + dy);
    // namnet står under varje verktyg (u2)
    bryt(T('v_' + v), namnW).slice(0, 2).forEach((r, j) => text(g, r, x + cs / 2, y + 21 + j * 8, { align: 'c', color: vald ? K.ink : K.ink2 }));
    if (tips === v && Math.sin(tid * 7) > -0.2) { U.rect(g, x - 1, y - 1, cs + 2, 1, K.gul0); U.rect(g, x - 1, y + ch, cs + 2, 1, K.gul0); U.rect(g, x - 1, y, 1, ch, K.gul0); U.rect(g, x + cs, y, 1, ch, K.gul0); }
    // märken: «Nästa» på verktyget som behövs, «Nytt!» på verktyg man inte valt förut
    const mark = nastaV === v ? ['nasta_v', K.gul1, K.ink] : !L.settV?.[v] ? ['nytt', K.rod1, K.vit] : null;
    if (mark) { const s = T(mark[0]), mw = textW(s) + 4, mx = Math.round(x + cs / 2 - mw / 2), my = y - 2; U.rect(g, mx, my, mw, 9, K.kontur); U.rect(g, mx + 1, my + 1, mw - 2, 7, mark[1]); text(g, s, mx + 2, my + 1, { color: mark[2] }); }
    hit(x, y, cs, ch, () => { E.verktyg = vald ? null : v; E.idle = 0; if (!L.settV[v]) { L.settV[v] = 1; spara(); } });
  });
}

// ---------- rutor ovanpå ----------
function nastaMal() {
  // det närmaste att bygga: först maskiner (de ger nya patienter), sedan inredning, sedan det billigaste bättre verktyget
  const kan = BUTIK.filter((b) => !L.agt[b.id] && b.niva <= L.niva);
  if (kan.length) return kan.find((b) => b.typ === 'maskin') || kan.sort((a, b) => a.pris - b.pris)[0];
  const f = forbattringar().filter((x) => x.pris != null).sort((a, b) => a.pris - b.pris)[0];
  return f ? { id: 'forb', ikon: f.v, text: 'v_' + f.v, pris: f.pris } : null;
}
function oppnaResultat() {
  const f = E.fall, stj = E.miss <= 1 ? 3 : E.miss <= 3 ? 2 : 1;
  const d = dagNu(), dagGava = !d.gava && d.n + 1 >= DAG_MAL;
  // s2: djuralbumet får ett kort per art, med de bästa stjärnorna
  const nyttKort = !L.album[f.art]; L.album[f.art] = Math.max(L.album[f.art] || 0, stj);
  // s6: 3 mynt per hjärta från skötseln
  const karlekN = E.sk?.n || 0; if (E.sk) S.handelse('skotsel_' + karlekN);
  // s8: ett akutfall i tid ger dubbla mynt
  const akut = E.akut ? (E.akut.slut ? 2 : 1) : 0; if (akut) S.handelse(akut === 1 ? 'akut_raddad' : 'akut_sen');
  // s9: ett vilt djur som släppts ut ger 15 mynt extra
  const vild = E.fall.vild && E.slapp ? 1 : 0;
  // s5: svåra fall vilar på vårdavdelningen om det finns en ledig säng
  const vila = !!L.agt.avdelning && !f.vild && !f.guide && f.sjuk.some((s) => VARD_SJUK.includes(s)) && L.vard.length < VARD_SANGAR;
  const { mynt, xp } = lon(f, stj, { iTid: akut === 1, karlek: karlekN, vild: vild * VILD_BONUS });
  modal = { typ: 'resultat', t: 0, stj, mynt, xp, dagGava, nyttKort, karlek: karlekN, akut, vild, vila, mal: nastaMal() };
}
let erbjudet = false;   // Startpaketet visas högst en gång per spelpass (balansen b5)
function lamnaRuta(rad, titel, w, h) {
  const { W, H } = V, x = Math.round((W - w) / 2), y = Math.round((H - h) / 2) - 10;
  skymning(); hit(0, 0, W, H, () => {}); traffar[traffar.length - 1].block = true;
  U.panel(g, x, y, w, h, 'ram'); text(g, titel, W / 2, y + 6, { align: 'c', color: K.vit, shadow: K.tra4 });
  return { x, y };
}
const MOD = {
  resultat: {
    rita(dt) {
      const { W, H } = V, f = E.fall, M = modal; M.t += dt;
      const w = Math.min(W - 16, 184), stjR = wrapT(T('stj_rad'), w - 20), h = 140 + (stjR.length - 1) * 10;
      // rutan studsar in (a2)
      const s = M.t < 0.25 ? Math.round((1 - M.t / 0.25) * 30) : M.t < 0.35 ? -Math.round(Math.sin(((M.t - 0.25) / 0.1) * Math.PI) * 3) : 0;
      const x = Math.round((W - w) / 2), y = Math.round((H - h) / 2) - 40 + s;
      skymning(); hit(0, 0, W, H, () => {}); traffar[traffar.length - 1].block = true;
      U.panel(g, x, y, w, h, 'ram'); U.panel(g, x + 5, y + 18, w - 10, h - 52, 'pap');
      text(g, T('botad', { namn: f.namn }), W / 2, y + 6, { align: 'c', color: K.vit, shadow: K.tra4 });
      // stjärnorna kommer en i taget med ett ljud
      const ik = U.ikon('stjarna');
      for (let i = 0; i < 3; i++) {
        const tI = 0.4 + i * 0.35, syns = M.t >= tI, fick = i < M.stj;
        if (syns && fick && !M['s' + i]) { M['s' + i] = 1; ljud.stjarna(i); partikel(W / 2 - ik.w * 1.5 - 4 + i * (ik.w + 4) + ik.w / 2, y + 30, 'gnista', 5, { sprid: 50, upp: 40 }); }
        const pop = syns && fick && M.t - tI < 0.12 ? -2 : 0;
        g.globalAlpha = syns && fick ? 1 : 0.25; g.drawImage(ik.c, Math.round(W / 2 - ik.w * 1.5 - 4 + i * (ik.w + 4)), y + 23 + pop); g.globalAlpha = 1;
      }
      // mynten räknas upp
      const tM = Math.max(0, Math.min(1, (M.t - 1.4) / 0.8)), visa = Math.round(M.mynt * tM);
      if (tM > 0 && tM < 1 && Math.floor(M.t * 20) !== M.tk) { M.tk = Math.floor(M.t * 20); ljud.tick(); }
      const m = U.ikon('mynt'); g.drawImage(m.c, Math.round(W / 2 - 30), y + 28 + ik.h); text(g, '+' + visa, Math.round(W / 2 - 28 + m.w), y + 32 + ik.h, { color: K.ink });
      text(g, '+' + M.xp + ' XP', Math.round(W / 2 + 14), y + 32 + ik.h, { color: K.ink2 });
      // varför det blev så många stjärnor (m4, u6)
      stjR.forEach((r, i) => text(g, r, W / 2, y + 46 + ik.h + i * 10, { align: 'c', color: M.stj < 3 ? K.rod2 : K.ink2 }));
      const rad = [];
      if (M.dagGava || M.nyttKort || M.karlek) rad.push([M.dagGava ? T('dagens_gava', { n: DAG_GAVA }) : M.nyttKort ? T('album_ny') : T('vard_tack', { n: M.karlek * 3 }), K.gras4]);
      // s8: akutfallet på en egen rad (förklarar de dubbla mynten)
      if (M.akut || M.vild) rad.push([M.akut ? T(M.akut === 1 ? 'akut_raddad' : 'akut_sen') : T('vild_tack', { n: VILD_BONUS }), M.akut === 1 ? K.rod2 : M.vild && !M.akut ? K.gras4 : K.ink2]);
      if (M.vila) rad.push([T('vard_vilar', { namn: f.namn }), '#4a6ab0']);   // s5
      if (!rad.length) rad.push([T('tack'), K.ink2]);
      rad.slice(0, 3).forEach(([s2, c], i) => text(g, s2, W / 2, y + 48 + stjR.length * 10 + ik.h + i * 11, { align: 'c', color: c }));
      knapp(x + 10, y + h - 30, w - 20, 24, T('fortsatt'), () => fortsatt(M), { farg: 'orange', id: 'fortsatt' });
      // under rutan: hur nära nästa maskin är (u6)
      if (M.mal) {
        const b = M.mal, nu = Math.min(b.pris, L.mynt + visa), bw = w, by = y + h + 6, bik = U.ikon(b.ikon);
        U.panel(g, x, by, bw, 26, 'pap'); g.drawImage(bik.c, x + 4, by + 4);
        const namn = T(b.text).split(' – ')[0];
        text(g, namn, x + 8 + bik.w, by + 5, { color: K.ink }); text(g, nu + ' / ' + b.pris, x + bw - 8, by + 5, { align: 'r', color: nu >= b.pris ? K.gras4 : K.ink2 });
        U.matare(g, x + 8 + bik.w, by + 16, bw - 16 - bik.w, 5, nu / b.pris, nu >= b.pris ? 'gron' : 'gul');
        // Startpaketet (badkar + röntgen + 300 mynt) erbjuds här när badkaret inte är köpt än (p2)
        if (b.id === 'badkar' && !S.owns('starter') && !S.owns('allt') && L.botade >= 1 && M.t > 2.2 && (M.visat || !erbjudet)) {
          const pris = S.priceText('starter'); if (pris) { const sy2 = by + 30; knapp(x, sy2, bw, 24, T('k_starter') + ' · ' + pris, () => { S.handelse('erbjudande_tryck'); modal = { typ: 'foralder', k: 'starter' }; }, { farg: 'bla', ikon: 'gava' }); if (!M.visat) { M.visat = 1; erbjudet = true; S.handelse('erbjudande_visat'); } }
        }
      }
    },
  },
  niva: {
    rita(dt) {
      const M = modal; M.t = (M.t || 0) + dt;
      if (!M.k) { M.k = 1; konfetti(70); ljud.niva(); }
      const O = nivaOppnar(L.niva), nyaArt = O.arter, nyaV = O.verktyg.map((v) => T('v_' + v));
      const nya = [...nyaArt.map((a) => T('a_' + a)), ...O.sjuk.map((k) => T('dia_' + k)), ...(O.akut ? [T('akut')] : [])];
      const stort = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      const w = Math.min(V.W - 20, 180), delar = [nya.length ? T('oppnat') + '\n' + nya.map(stort).join(', ') : '', nyaV.length ? T('nya_verktyg') + '\n' + nyaV.join(', ') : '', O.butik.length ? T('bygg') + ': ' + O.butik.map((b) => T(b.text).split(' – ')[0]).join(', ') : ''].filter(Boolean), radT = delar.join('\n') || (M.mynt ? '+' + M.mynt + ' ' + T('mynt') : T('tack'));
      const n = wrapT(radT, w - 18).length, art = nyaArt[0], h = 64 + n * 10 + (art ? 40 : 0);
      // skylten studsar in
      const s = M.t < 0.3 ? Math.round((1 - M.t / 0.3) * -40) : 0;
      const { x, y } = lamnaRuta(null, T('ny_niva') + ' ' + L.niva, w, h);
      void s;
      U.panel(g, x + 5, y + 18, w - 10, h - 50, 'pap');
      // den nya arten tittar fram och vinkar (a5)
      let ty = y + 23;
      if (art) { const r = djurBild(art, { k: 0.3, min: 'glad', svans: [-0.18, 0, 0.18, 0][Math.floor(M.t * 8) % 4] }); const upp = Math.round(Math.min(1, M.t / 0.6) * 34); g.save(); g.beginPath(); g.rect(x + 6, y + 19, w - 12, 38); g.clip(); g.drawImage(r.c, Math.round(V.W / 2 - (r.bbox.x0 + r.bbox.x1) / 2), y + 19 + 38 - upp - (r.bbox.y0)); g.restore(); ty += 40; }
      para(radT.split('\n').map((r, i) => (i === 1 ? r : r)).join('\n'), x + 9, ty, w - 18);
      knapp(x + 10, y + h - 30, w - 20, 24, T('fortsatt'), () => (modal = null), { farg: 'orange' });
    },
  },
  lamna: {
    rita() {
      const f = E?.fall; if (!f) { modal = null; return; }
      const w = Math.min(V.W - 20, 176), h = 80, { x, y } = lamnaRuta(null, T('lamna', { namn: f.namn }), w, h);
      U.panel(g, x + 5, y + 18, w - 10, 24, 'pap'); para(T('lamna_text', { namn: f.namn }), x + 9, y + 22, w - 18);
      const bw = Math.floor((w - 26) / 2);
      knapp(x + 8, y + h - 32, bw, 24, T('stanna'), () => (modal = null), { farg: 'gron' });
      knapp(x + w - 8 - bw, y + h - 32, bw, 24, T('lamna_knapp'), () => { modal = null; scenNamn = 'vantrum'; E = null; }, { farg: 'orange' });
    },
  },
  butik: {
    drag() { modal.sy = (modal.sy || 0) - (P.y - P.py); },
    rita() {
      const { W, H } = V, w = W - 10, x = 5, y = V.top + 26, h = H - y - V.bot - 8;
      skymning(); hit(0, 0, W, H, () => {}); traffar[traffar.length - 1].block = true;
      U.panel(g, x, y, w, h, 'ram'); text(g, T('butik'), W / 2, y + 6, { align: 'c', color: K.vit, shadow: K.tra4 });
      const M = modal, verkt = M.flik === 'verktyg';
      // flikarna: Bygg (maskiner, rum, inredning, köp) och Verktyg (förbättringarna)
      const fw = Math.floor((w - 12) / 2);
      [['bygg', 'bygg', T('bygg')], ['verktyg', 'pincett', T('fl_verktyg')]].forEach(([k, ik, namn], i) => knapp(x + 4 + i * (fw + 4), y + 18, fw, 22, namn, () => { M.flik = k; M.sy = 0; M.ordn = null; }, { farg: (verkt ? 'verktyg' : 'bygg') === k ? 'gron' : 'pap', ikon: ik, id: 'fl_' + k, prick: harRad(k) }));
      // vad mynten kostar i spelarens valuta (Myntpungen), eftersom de också säljs i butiken
      const kr = S.priceText('mynt1'), rad2 = kr ? 12 : 0;
      if (kr) { const s = S.PRODUCTS.mynt1.mynt + ' ' + T('mynt') + ' = ' + kr; text(g, s, W / 2, y + 44, { align: 'c', color: K.pap1 }); }
      if (verkt && RABATT.v < 1) text(g, '-' + Math.round((1 - RABATT.v) * 100) + ' %', x + w - 8, y + 6, { align: 'r', color: K.gul1 });
      const rader = verkt ? forbLista(M) : S.butiksRader(BUTIK), rh = 32, top = y + 43 + rad2, bot = y + h - 34;
      // listan rullas med fingret; rader som inte ryms helt ritas utan knappar
      const total = rader.length * (rh + 3), maxS = Math.max(0, total - (bot - top));
      M.sy = Math.max(0, Math.min(maxS, M.sy || 0));
      g.save(); g.beginPath(); g.rect(x + 2, top, w - 4, bot - top); g.clip();
      let ry = top + 1 - Math.round(M.sy);
      for (const b of rader) {
        if (ry + rh < top || ry > bot) { ry += rh + 3; continue; }
        const n0 = traffar.length, hel = ry >= top && ry + rh <= bot;
        if (b.iap) kopRad(x + 4, ry, w - 8, rh, b.iap);
        else if (b.v) forbRad(x + 4, ry, w - 8, rh, b);
        else {
          const last = b.niva > L.niva, agd = !!L.agt[b.id], ry2 = ry;
          U.panel(g, x + 4, ry, w - 8, rh, last ? 'mork' : 'pap');
          const ik = U.ikon(b.ikon); g.drawImage(ik.c, x + 8, ry + Math.round((rh - ik.h) / 2));
          // maskinerna säger vilka nya patienter de ger (u7)
          const ger = b.ger ? T(b.ger) : b.typ !== 'dekor' ? Object.entries(SJUK).filter(([, s]) => s.maskin === b.id).map(([k]) => '+ ' + T('dia_' + k)).join(', ') : '';
          text(g, T(b.text).split(' – ')[0], x + 12 + ik.w, ry + 5, { color: K.ink });
          if (ger) { const maxW = w - 88 - ik.w; let gs = ger; while (gs.length > 4 && textW(gs) > maxW) gs = gs.slice(0, -2).trimEnd() + '…'; text(g, gs, x + 12 + ik.w, ry + 17, { color: K.gras4 }); }
          if (agd) text(g, '✓ ' + T('agd'), x + w - 40, ry + 12, { align: 'c', color: K.gras4 });
          else if (last) text(g, T('last', { n: b.niva }), x + w - 40, ry + 12, { align: 'c', color: K.ink2 });
          else knapp(x + w - 64, ry + 4, 56, rh - 8, String(b.pris), () => { if (L.mynt < b.pris) { ljud.fel(); window.balans8?.valutaSlut(); return; } L.mynt -= b.pris; L.agt[b.id] = 1; spara(); ljud.mynt(); partikel(x + w - 36, ry2 + 10, 'gnista', 8); visaBygge(b.id); }, { farg: L.mynt >= b.pris ? 'gron' : 'gra', ikon: 'mynt', id: 'bu_' + b.id });
        }
        if (!hel) traffar.length = n0;
        ry += rh + 3;
      }
      g.restore();
      // en liten pil visar att listan fortsätter
      if (M.sy < maxS - 1 && Math.sin(tid * 5) > -0.3) for (let i = 0; i < 4; i++) U.rect(g, W / 2 - 3 + i, bot - 6 + i, 7 - i * 2, 1, K.vit);
      if (M.sy > 1) for (let i = 0; i < 4; i++) U.rect(g, W / 2 - i, top + 2 + i, i * 2 + 1, 1, K.vit);
      knapp(x + 10, y + h - 30, w - 20, 24, T('stang'), () => (modal = null), { farg: 'orange' });
    },
  },
  meny: {
    rita() {
      const { W } = V, rader = [
        ['album', () => (modal = { typ: 'album' })],
        ['g_titel', () => oppnaGarderob()],
        ['ljud', () => { INST.ljud = !INST.ljud; sparaInst(); }, INST.ljud ? T('pa') : T('av')],
        ['musik', () => { INST.musik = !INST.musik; sparaInst(); if (INST.musik) musikStart(); else musikStopp(); }, INST.musik ? T('pa') : T('av')],
        ['sprak', () => (modal = { typ: 'sprak' }), (LANGS.find((l) => l[0] === LANG) || LANGS[0])[1]],
        ['sa_spelar', () => { modal = null; startaGuiden(); }],
        ['aterstall', () => S.aterstall().then((n) => partikel(W / 2, V.H / 2, 'text', 1, { text: T(n ? 'aterstallt' : 'inget_kop'), liv: 2, upp: 10 }))],
        ['betygsatt', () => S.betygLank()],
        ['fler_spel', () => (modal = { typ: 'fler' })],
        ['integritet', () => S.integritet()],
      ];
      const w = Math.min(W - 16, 190), rh = 24, h = 20 + rader.length * (rh + 2) + 34, { x, y } = lamnaRuta(null, T('meny'), w, h);
      rader.forEach(([k, fn, varde], i) => {
        const ry = y + 19 + i * (rh + 2);
        knapp(x + 5, ry, w - 10, rh, '', fn, { farg: 'pap', id: 'm_' + k });
        text(g, T(k), x + 11, ry + 8, { color: K.ink });
        text(g, varde ? varde + '  >' : '>', x + w - 12, ry + 8, { align: 'r', color: K.ink2 });
      });
      knapp(x + 10, y + h - 30, w - 20, 24, T('stang'), () => (modal = null), { farg: 'orange' });
    },
  },
  garderob: {
    rita(dt) {
      const { W } = V, M = modal; M.t = (M.t || 0) + dt;
      const w = Math.min(W - 8, 188), rh = 24, h = 18 + 62 + KLAD.length * rh + 34, { x, y } = lamnaRuta(null, T('g_titel'), w, h);
      // spegeln: veterinären i det som provas, och mynten
      U.panel(g, x + 5, y + 18, w - 10, 58, 'pap');
      const vink = M.t % 4 < 1.1, vb = vetBild(M.prov, vink ? 'wave' : 'idle', Math.floor(M.t * (vink ? 7 : 4)));
      g.fillStyle = 'rgba(30,26,20,0.22)'; for (let j = -1; j <= 1; j++) { const sw = j ? 6 : 8; g.fillRect(Math.round(W / 2 - sw), y + 70 + j, sw * 2, 1); }
      g.drawImage(vb.c, Math.round(W / 2 - vb.fx), Math.round(y + 70 - vb.fy));
      const mi = U.ikon('mynt'); g.drawImage(mi.c, x + 9, y + 22); text(g, String(L.mynt), x + 11 + mi.w, y + 26, { color: K.ink });
      const kr = S.priceText('mynt1'); if (kr) text(g, S.PRODUCTS.mynt1.mynt + ' = ' + kr, x + 9, y + 40, { color: K.ink2 });   // vad mynten kostar i pengar
      KLAD.forEach(([rad, n, pris], i) => {
        const ry = y + 80 + i * rh, v = M.prov[rad], kost = pris ? pris(v) : 0, har = agtKlad(rad, v), ax = x + w - 73;
        U.panel(g, x + 5, ry, w - 10, rh - 2, 'pap');
        bryt(T('g_' + rad), ax - x - (har ? 14 : 58)).slice(0, 2).forEach((r, j, all) => text(g, r, x + 9, ry + (all.length > 1 ? 3 : 7) + j * 8, { color: K.ink }));
        knapp(ax, ry + 1, 20, 20, '', () => bytKlad(rad, -1, n), { farg: 'pap', id: 'g_' + rad + '_v' }); pil(g, ax + 10, ry + 11);
        text(g, (v + 1) + '/' + n, ax + 34, ry + 7, { align: 'c', color: K.ink2 });
        knapp(ax + 48, ry + 1, 20, 20, '', () => bytKlad(rad, 1, n), { farg: 'pap', id: 'g_' + rad + '_h' }); pilH(g, ax + 58, ry + 11);
        if (!har) knapp(ax - 46, ry + 1, 44, 20, String(kost), () => kopKlad(rad, v, kost), { farg: L.mynt >= kost ? 'gron' : 'pap', ikon: 'mynt', id: 'g_kop_' + rad });
        else if (kost) text(g, '✓', ax - 9, ry + 7, { color: K.gras4 });
      });
      knapp(x + 10, y + h - 30, w - 20, 24, T('stang'), stangGarderob, { farg: 'orange', id: 'g_stang' });
    },
  },
  album: {
    rita() {
      const { W } = V, arter = Object.keys(ARTER).sort((a, b) => (ART_NIVA[a] || 1) - (ART_NIVA[b] || 1));
      // fyra kolumner när tre inte ryms på höjden (iPhone SE med 13 arter)
      const kol = 68 + Math.ceil(arter.length / 3) * 62 > V.H - V.top - V.bot - 6 ? 4 : 3, w = Math.min(W - 10, 188), cw = Math.floor((w - 10) / kol), ch = 60, rader = Math.ceil(arter.length / kol);
      const h = 34 + rader * (ch + 2) + 34, { x, y } = lamnaRuta(null, T('album'), w, h);
      const har = arter.filter((a) => L.album[a]).length;
      text(g, T('album_antal', { n: har, m: arter.length }), W / 2, y + 19, { align: 'c', color: K.pap1 });
      arter.forEach((a, i) => {
        const kx = x + 5 + (i % kol) * cw, ky = y + 30 + Math.floor(i / kol) * (ch + 2), st = L.album[a] || 0, bw = cw - 2;
        U.panel(g, kx, ky, bw, ch, st ? 'pap' : 'mork');
        const r = djurBild(a, { k: 0.16, min: st ? 'glad' : 'normal' });
        g.drawImage(st ? r.c : skugga(r), Math.round(kx + bw / 2 - (r.bbox.x0 + r.bbox.x1) / 2), Math.round(ky + 36 - r.bbox.y1));
        const namn = st ? T('a_' + a) : !artOppen(a) ? T('niva') + ' ' + ART_NIVA[a] : '?';
        bryt(namn, bw - 4).slice(0, 2).forEach((rr, j, all) => text(g, rr, kx + bw / 2, ky + 38 + j * 8 - (all.length > 1 ? 1 : 0), { align: 'c', color: st ? K.ink : K.pap1 }));
        if (st) for (let j = 0; j < 3; j++) { const sx = Math.round(kx + bw / 2 - 9 + j * 7), sy = ky + ch - 6, c = j < st ? K.gul1 : K.tra2; U.rect(g, sx, sy - 1, 1, 3, c); U.rect(g, sx - 1, sy, 3, 1, c); }
      });
      knapp(x + 10, y + h - 30, w - 20, 24, T('stang'), () => (modal = null), { farg: 'orange', id: 'album_stang' });
    },
  },
  sprak: {
    rita() {
      const { W } = V, w = Math.min(W - 12, 190), rh = 22, n = Math.ceil(LANGS.length / 2), h = 20 + n * (rh + 2) + 34, { x, y } = lamnaRuta(null, T('sprak'), w, h);
      const cw = Math.floor((w - 13) / 2);
      LANGS.forEach(([id, namn], i) => {
        const cx = x + 5 + (i % 2) * (cw + 3), cy = y + 19 + Math.floor(i / 2) * (rh + 2);
        knapp(cx, cy, cw, rh, namn, () => setLang(id), { farg: id === LANG ? 'gron' : 'pap' });
      });
      knapp(x + 10, y + h - 30, w - 20, 24, T('stang'), () => (modal = { typ: 'meny' }), { farg: 'orange' });
    },
  },
  fler: {
    rita() {
      const { W, H } = V, lista = S.flerLista(), w = Math.min(W - 12, 190), rh = 26, max = Math.max(3, Math.floor((H - V.top - V.bot - 90) / (rh + 2)));
      const n = Math.min(lista.length, max), h = 20 + n * (rh + 2) + 34, { x, y } = lamnaRuta(null, T('fler_titel'), w, h);
      lista.slice(0, n).forEach((a, i) => {
        const ry = y + 19 + i * (rh + 2);
        knapp(x + 5, ry, w - 10, rh, '', () => S.flerOppna(a), { farg: 'pap' });
        const im = S.fler.ikoner[a.id];
        // App Store-ikonen visas i 20 × 20 (heltalsskala ned från Apples bild; inga halva bildpunkter i spelets egen grafik)
        if (im) { g.imageSmoothingEnabled = true; g.drawImage(im, x + 9, ry + 2, 20, 20); g.imageSmoothingEnabled = false; } else U.rect(g, x + 9, ry + 2, 20, 20, K.pap2);
        text(g, a.namn.length > 24 ? a.namn.slice(0, 23) + '…' : a.namn, x + 34, ry + 9, { color: K.ink });
      });
      knapp(x + 10, y + h - 30, w - 20, 24, T('stang'), () => (modal = { typ: 'meny' }), { farg: 'orange' });
    },
  },
  // föräldrafrågan före varje köp med riktiga pengar
  foralder: {
    rita() {
      const M = modal; if (!M.a) { M.a = 4 + Math.floor(Math.random() * 6); M.b = 3 + Math.floor(Math.random() * 6); const r = M.a + M.b; M.svar = [r, r + 2, r - 1].sort(() => Math.random() - 0.5); }
      const w = Math.min(V.W - 20, 176), h = 96, { x, y } = lamnaRuta(null, T('k_vuxen'), w, h);
      U.panel(g, x + 5, y + 18, w - 10, 22, 'pap'); text(g, T('k_fraga', { a: M.a, b: M.b }), V.W / 2, y + 25, { align: 'c', color: K.ink });
      const bw = Math.floor((w - 24) / 3);
      M.svar.forEach((v, i) => knapp(x + 6 + i * (bw + 6), y + 46, bw, 22, String(v), () => {
        if (v !== M.a + M.b) { ljud.fel(); modal = null; return; }
        modal = { typ: 'vantar', k: M.k };
        S.kopa(M.k).then((r) => { modal = r === 'ok' ? { typ: 'tack', k: M.k } : { typ: 'info', text: T(r === 'web' ? 'k_webb' : r === 'pending' ? 'k_vantar' : r === 'cancel' ? 'k_avbrutet' : 'k_fel') }; if (r === 'ok') spara(); });
      }, { farg: 'pap' }));
      knapp(x + 10, y + h - 26, w - 20, 20, T('stang'), () => (modal = null), { farg: 'orange' });
    },
  },
  vantar: { rita() { const w = 150, { x, y } = lamnaRuta(null, 'App Store', w, 50); text(g, '…', x + w / 2, y + 28, { align: 'c', color: K.vit }); } },
  info: { rita() { const w = Math.min(V.W - 20, 176), n = wrapT(modal.text, w - 18).length, h = 56 + n * 10, { x, y } = lamnaRuta(null, 'Pixel Vet', w, h); U.panel(g, x + 5, y + 18, w - 10, n * 10 + 8, 'pap'); para(modal.text, x + 9, y + 22, w - 18); knapp(x + 10, y + h - 28, w - 20, 22, T('fortsatt'), () => (modal = null), { farg: 'orange' }); } },
  tack: {
    rita(dt) {
      const M = modal; M.t = (M.t || 0) + dt; if (!M.k2) { M.k2 = 1; konfetti(50); ljud.niva(); }
      const p = S.PRODUCTS[M.k], w = Math.min(V.W - 20, 176), h = p?.paket ? 138 : 92, { x, y } = lamnaRuta(null, T('k_tack'), w, h);
      // p3: paketets tre djur hoppar fram
      if (p?.paket) { U.panel(g, x + 5, y + 62, w - 10, 42, 'pap'); PAKET[M.k].forEach((a, i) => { const r = djurBild(a, { k: 0.17, min: 'glad', svans: [-0.18, 0, 0.18, 0][Math.floor(M.t * 8 + i) % 4] }), hopp = Math.round(Math.abs(Math.sin(M.t * 5 + i * 1.3)) * 3); g.drawImage(r.c, Math.round(x + w * (0.2 + i * 0.3) - (r.bbox.x0 + r.bbox.x1) / 2), y + 100 - r.bbox.y1 - hopp); }); }
      U.panel(g, x + 5, y + 18, w - 10, 40, 'pap'); const ik = U.ikon(p?.ikon || 'gava'); g.drawImage(ik.c, x + 10, y + 28);
      text(g, T(p?.namn || ''), x + 16 + ik.w, y + 24, { color: K.ink }); para(T(p?.text || ''), x + 16 + ik.w, y + 35, w - 34 - ik.w);
      knapp(x + 10, y + h - 30, w - 20, 24, T('fortsatt'), () => (modal = null), { farg: 'orange' });
    },
  },
  // notiser: spelets egen fråga före Apples (efter andra botade patienten)
  notis: {
    rita() {
      const w = Math.min(V.W - 20, 176), n = wrapT(T('n_fraga'), w - 18).length, h = 64 + n * 10, { x, y } = lamnaRuta(null, 'Pixel Vet', w, h);
      U.panel(g, x + 5, y + 18, w - 10, n * 10 + 8, 'pap'); para(T('n_fraga'), x + 9, y + 22, w - 18);
      const bw = Math.floor((w - 26) / 2);
      knapp(x + 8, y + h - 32, bw, 24, T('n_nej'), () => { modal = null; S.notisSvar(false); }, { farg: 'pap' });
      knapp(x + w - 8 - bw, y + h - 32, bw, 24, T('n_ja'), () => { modal = null; S.notisSvar(true); }, { farg: 'gron' });
    },
  },
};
// verktygen med det billigaste först. Ordningen bestäms när fliken öppnas, så att raderna inte byter plats under fingret
function forbLista(M) {
  const alla = forbattringar();
  M.ordn ||= [...alla].sort((a, b) => (a.pris == null) - (b.pris == null) || a.pris - b.pris).map((f) => f.v);
  return M.ordn.map((v) => alla.find((f) => f.v === v)).filter(Boolean);
}
// ett bättre verktyg: sex steg, varje steg ger mer betalt för varje patient som verktyget används på
function forbRad(x, y, w, h, f) {
  U.panel(g, x, y, w, h, 'pap');
  const ik = U.ikon(f.v), tx = x + 27; g.drawImage(ik.c, x + 4 + Math.round((20 - ik.w) / 2), y + Math.round((h - ik.h) / 2));
  const namn = T('v_' + f.v); text(g, namn, tx, y + 4, { color: K.ink });
  for (let i = 0; i < FORB_MAX; i++) { const px = tx + i * 8; U.rect(g, px, y + 14, 7, 5, K.kontur); U.rect(g, px + 1, y + 15, 5, 3, i < f.steg ? K.gras1 : K.pap2); }
  const ny = Math.min(FORB_MAX, f.steg + 1) * FORB_MYNT; const ger = T('forb_ger', { n: ny }); text(g, textW(ger) <= x + w - 56 - tx ? ger : '+' + ny + ' ' + T('mynt'), tx, y + 21, { color: K.gras4 });
  if (f.pris == null) { text(g, '✓ ' + T('agd'), x + w - 36, y + 12, { align: 'c', color: K.gras4 }); return; }
  knapp(x + w - 54, y + 4, 50, h - 8, String(f.pris), () => {
    if (!forbattra(f.v)) { ljud.fel(); window.balans8?.valutaSlut(); return; }
    spara(); ljud.mynt(); partikel(x + 14, y + 14, 'gnista', 8); S.handelse('forb_' + forbSteg(f.v));
  }, { farg: L.mynt >= f.pris ? 'gron' : 'gra', ikon: 'mynt', id: 'forb_' + f.v });
}
// en köprad i butiken: riktiga pengar står i spelarens valuta från App Store (aldrig ett hårdkodat pris)
function kopRad(x, y, w, h, k) {
  const p = S.PRODUCTS[k], agd = p.once && S.owns(k);
  U.panel(g, x, y, w, h, 'pap');
  U.rect(g, x + 2, y + 2, 2, h - 4, K.gul1);
  const ik = U.ikon(p.ikon); g.drawImage(ik.c, x + 6, y + Math.round((h - ik.h) / 2));
  text(g, T(p.namn), x + 10 + ik.w, y + 5, { color: K.ink });
  if (p.badge && !agd) { const b = T(p.badge), bx = x + 14 + ik.w + textW(T(p.namn)), bw = textW(b) + 4; if (bx + bw < x + w - 66) { U.rect(g, bx, y + 4, bw, 9, K.kontur); U.rect(g, bx + 1, y + 5, bw - 2, 7, K.rod1); text(g, b, bx + 2, y + 5, { color: K.vit }); } }
  const rader = wrapT(T(p.text), w - ik.w - 80); text(g, rader[0] + (rader.length > 1 ? '…' : ''), x + 10 + ik.w, y + 17, { color: K.ink2 });
  if (agd) { text(g, '✓ ' + T('agd'), x + w - 36, y + 12, { align: 'c', color: K.gras4 }); return; }
  const pris = S.priceText(k) || (S.canBuy() ? '…' : T('k_webb'));
  knapp(x + w - 62, y + 4, 58, h - 8, textW(pris) > 52 ? '' : pris, () => (modal = { typ: 'foralder', k }), { farg: 'bla', id: 'kop_' + k });
  if (textW(pris) > 52) bryt(pris, 52).slice(0, 2).forEach((r, i, a) => text(g, r, x + w - 33, y + Math.round(h / 2) - (a.length === 2 ? 9 : 4) + i * 9, { align: 'c', color: K.vit, outline: K.kontur }));
}
function skymning() { g.fillStyle = 'rgba(20,14,20,0.55)'; g.fillRect(0, 0, V.W, V.H); }
function fortsatt(M) {
  const f = E.fall;
  L.mynt += M.mynt; L.xp += M.xp; L.botade++; for (const s of f.sjuk) L.sett[s] = 1;
  const d = dagNu(); d.n++; if (M.dagGava) { d.gava = true; L.mynt += DAG_GAVA; }
  L.ko = L.ko.filter((k) => k.id !== f.id); let ny = false;
  if (M.vila) { const fri = [...Array(VARD_SANGAR).keys()].find((i) => !L.vard.some((v) => v.sang === i)); if (fri != null) { L.vard.push({ sang: fri, art: f.art, namn: f.namn, till: Date.now() + VILA_MS }); S.handelse('vard_in'); } }
  let nivaMynt = 0; while (L.xp >= xpTill(L.niva)) { nivaMynt += nyNiva(); ny = true; }
  fyllKo(); spara(); ljud.mynt();
  if (L.botade === 1) { S.handelse('forsta_patient'); S.handelse('forsta_vinst'); }
  if (ny) { S.handelse('niva_' + L.niva); window.balans8?.niva(L.niva); }
  if (!BUTIK.some((b) => !L.agt[b.id]) && !forbattringar().some((x) => x.pris != null)) window.balans8?.ingetAttKopa();
  modal = ny ? { typ: 'niva', mynt: nivaMynt } : null; scenNamn = 'vantrum'; E = null;
  partikel(40, V.top + 12, 'mynt', 4, { upp: 20, sprid: 30 });
  // betygsfrågan bara i glada stunder: tre stjärnor eller ny nivå, efter tre speldagar
  if (M.stj === 3 || ny) S.gladStund(ny ? 'niva' : 'stjarnor', L.days.length);
  if (L.botade === 2) S.fragaNotiser();
}
// «Så spelar man» i menyn startar guiden igen med en patient med långa klor
function startaGuiden() { L.tut = 0; if (!L.ko[0]?.guide) { L.ko.unshift(guidePatient()); L.ko = L.ko.slice(0, 3); } scenNamn = 'vantrum'; E = null; spara(); }

// ---------- guiden (grundregel 1c): 5 steg som går vidare när spelaren gör saken ----------
function guideSteg() {
  if (L.tut >= 99) return null;
  if (L.tut === 0 && scenNamn === 'vantrum' && !modal) return { nr: 1, hal: RK.ta_emot, text: T('g_ta_emot', { namn: L.ko[0]?.namn || '' }) };
  if (L.tut === 4 && scenNamn === 'vantrum' && !modal) return { nr: 5, hal: RK.bygg, text: T('g_bygg') };
  if (scenNamn !== 'undersok' || !E || modal) return null;
  if (L.tut === 1 && E.fas === 'diagnos') {
    if (E.verktyg !== 'lupp') return { nr: 2, hal: RK.v_lupp, text: T('g_lupp') };
    const d = E.r?.reg.tass_fram; return { nr: 2, hal: RK.djur, text: T('g_lupp2'), pek: d && [E.ax + d.x, E.ay + d.y + 6] };
  }
  if (L.tut === 2 && E.fas === 'diagnosKlar') return { nr: 3, hal: RK.behandla, text: T('g_behandla') };
  if (L.tut === 3 && E.fas === 'behandling') {
    if (E.verktyg !== 'klotang') return { nr: 4, hal: RK.v_klotang, text: T('g_klotang') };
    const i = E.r?.klor.findIndex((_, i) => !E.klippt.includes(i)), c = E.r?.klor[i];
    return { nr: 4, hal: RK.djur, text: T('g_klipp'), pek: c && [E.ax + c.x, E.ay + c.y] };
  }
  return null;
}
function ritaGuide() {
  const s = guideSteg(); G.hal = null; G.skip = null;
  if (!s || !s.hal) return;
  const { W, H } = V, h = s.hal, pad = 2;
  const hx = Math.max(0, h.x - pad), hy = Math.max(0, h.y - pad), hw = h.w + pad * 2, hh = h.h + pad * 2;
  g.fillStyle = 'rgba(20,14,20,0.6)';
  g.fillRect(0, 0, W, hy); g.fillRect(0, hy + hh, W, H - hy - hh); g.fillRect(0, hy, hx, hh); g.fillRect(hx + hw, hy, W - hx - hw, hh);
  const puls = Math.sin(tid * 6) > 0 ? K.gul0 : K.gul1;
  if (s.hal !== RK.djur) { U.rect(g, hx - 1, hy - 1, hw + 2, 2, puls); U.rect(g, hx - 1, hy + hh - 1, hw + 2, 2, puls); U.rect(g, hx - 1, hy, 2, hh, puls); U.rect(g, hx + hw - 1, hy, 2, hh, puls); }
  G.hal = s.hal;
  if (s.pek) pekare(s.pek[0], s.pek[1]); else pekare(h.x + h.w / 2, h.y - 1);
  // textrutan hamnar på andra sidan skärmen än hålet. När djuret är målet ligger den över berättelsen högst upp, så att tassarna och verktygen syns
  const tw = W - 16, rader = wrapT(s.text, tw - 12), th = rader.length * 10 + 30;
  const uppe = h.y + h.h / 2 > H / 2;
  const lay = layoutU(), ty = s.hal === RK.djur ? Math.max(V.top + 2, lay.headY + lay.headH - th) : uppe ? Math.max(V.top + 48, Math.min(h.y - th - 24, V.top + 70)) : Math.min(H - V.bot - th - 6, h.y + h.h + 20);
  U.panel(g, 8, ty, tw, th, 'pap');
  rader.forEach((r, i) => text(g, r, 14, ty + 6 + i * 10, { color: K.ink }));
  text(g, s.nr + '/5', 14, ty + th - 14, { color: K.ink2 });
  const sw = textW(T('hoppa')) + 12, sx = 8 + tw - sw - 4, sy = ty + th - 22;
  U.knapp(g, sx, sy, sw, 20, T('hoppa'), { farg: 'pap' });
  G.skip = { x: sx, y: sy, w: sw, h: 20 };
  hit(sx, sy, sw, 20, () => { L.tut = 99; spara(); S.handelse('intro_hoppad'); });
}

// ---------- maskinen byggs i rummet (a6): ett dammoln när ett köp görs ----------
let byggT = null;
// a6: det nybyggda glider in på sin plats med ett dammoln. Rummet ritas med och utan saken, och bildpunkterna som
// skiljer är saken (fungerar för maskiner i undersökningsrummet och inredning i väntrummet).
function rumArg(typ) { if (typ === 'vantrum') return { golvY: Math.round(V.H * 0.5) }; const l = layoutU(); return { bordY: l.bordY, golvY: l.bordY + 22, topY: V.top + 100 }; }
function byggSkillnad(id) {
  const utan = { ...L.agt }; delete utan[id];
  for (const typ of ['undersok', 'vantrum']) {
    const o = rumArg(typ), a = ritaRum(stil, typ, V.W, V.H, { ...o, agt: utan }).c, b = ritaRum(stil, typ, V.W, V.H, { ...o, agt: L.agt }).c;
    const da = a.getContext('2d').getImageData(0, 0, V.W, V.H).data, db = b.getContext('2d').getImageData(0, 0, V.W, V.H).data;
    const olika = (i) => da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2];
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let i = 0; i < da.length; i += 4) if (olika(i)) { const q = i >> 2, x = q % V.W, y = (q / V.W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) continue;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement('canvas'); c.width = w; c.height = h;
    const cg = c.getContext('2d'), img = cg.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * V.W + x + x0) * 4, j = (y * w + x) * 4; if (olika(i)) { img.data[j] = db[i]; img.data[j + 1] = db[i + 1]; img.data[j + 2] = db[i + 2]; img.data[j + 3] = 255; } }
    cg.putImageData(img, 0, 0);
    return { typ, utan: a, c, x: x0, y: y0, w, h };
  }
  return null;
}
function visaBygge(id) {
  // s5: ett nytt rum: man går direkt in i det, med konfetti och en ruta som berättar vad det gör
  if (BUTIK.find((x) => x.id === id)?.typ === 'rum') { modal = null; scenNamn = id; nyttRum = { id }; konfetti(50); ljud.klar(); S.handelse('rum_' + id); return; }
  let d = null; try { d = byggSkillnad(id); } catch { /* utan bild: ingen animation */ }
  if (!d) return;
  byggT = { id, t: 0, d }; modal = null; scenNamn = 'bygge';
}
SC.bygge = {
  rita(dt) {
    const B = byggT; if (!B) { scenNamn = 'vantrum'; return; }
    B.t += dt;
    const { W, H } = V, d = B.d, GL = 0.8, p = Math.min(1, B.t / GL), e = 1 - Math.pow(1 - p, 3);
    g.drawImage(d.utan, 0, 0);
    const fran = d.x + d.w / 2 < W / 2 ? -(d.x + d.w + 6) : W - d.x + 6;
    const ox = Math.round(fran * (1 - e)), oy = p < 1 ? -Math.round(Math.abs(Math.sin(B.t * 18)) * 2) : 0;
    g.drawImage(d.c, d.x + ox, d.y + oy);
    if (p >= 1 && !B.landat) { B.landat = true; ljud.pop(); for (let i = 0; i < 16; i++) partikel(d.x + Math.random() * d.w, d.y + d.h - 2, 'damm', 1, { sprid: 50, upp: 22, liv: 0.7 }); partikel(d.x + d.w / 2, d.y, 'gnista', 6, { upp: 40 }); }
    ritaPartiklar(dt);
    if (B.t < GL + 0.3) return;
    const b = BUTIK.find((x) => x.id === B.id), namn = T(b.text).split(' – ')[0] + ' ✓';
    const ger = b.typ === 'maskin' ? Object.entries(SJUK).filter(([, s]) => s.maskin === b.id).map(([k]) => '+ ' + T('dia_' + k)).join(', ') : '';
    const pw = Math.min(W - 20, 200), ph = ger ? 62 : 50, px = Math.round((W - pw) / 2), py = d.y + d.h / 2 > H / 2 ? V.top + 30 : H - V.bot - ph - 8;   // rutan skymmer aldrig det nya
    U.panel(g, px, py, pw, ph, 'pap');
    text(g, namn, W / 2, py + 7, { align: 'c', color: K.ink });
    if (ger) text(g, ger, W / 2, py + 19, { align: 'c', color: K.gras4 });
    knapp(px + 10, py + ph - 28, pw - 20, 22, T('fortsatt'), () => { byggT = null; scenNamn = 'vantrum'; }, { farg: 'orange', id: 'bygge_ok' });
  },
};

// ---------- slingan ----------
let senast = performance.now();
function ram(nu) {
  const dt = Math.min(0.05, (nu - senast) / 1000); senast = nu; tid += dt; window.balans8?.tick(dt);
  traffar = []; RK = {};
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#2a1c1e'; g.fillRect(0, 0, V.W, V.H);
  try {
    (SC[scenNamn] || SC.vantrum).rita(dt);
    if (scenNamn !== 'undersok') ritaPartiklar(dt);
    if (modal) MOD[modal.typ]?.rita(dt);
    if (modal) ritaPartiklar(0);
    ritaGuide();
  } catch (e) { console.error(e); }
  window.KLAR = true;
  requestAnimationFrame(ram);
}
resize();
requestAnimationFrame(ram);

// för provkörningar (Playwright)
window.__pv = { L, V, E: () => E, startaFall, scen: () => scenNamn, modal: () => modal, satModal: (m) => (m && m.typ === 'resultat' && E ? oppnaResultat() : (modal = m)), valj: (v) => E && (E.verktyg = v), spara, RK: () => RK, G: () => G, tillbaka: () => { E = null; scenNamn = 'vantrum'; }, gaTill: (k) => { E = null; modal = null; scenNamn = k; } };
