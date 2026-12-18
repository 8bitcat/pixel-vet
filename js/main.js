// Pixel Vet: väntrummet → undersökningen på hela skärmen → behandlingen → belöning → bygg ut mottagningen.
// Allt ritas i en canvas i bildpunkter med heltalsskala. Stilen (Drömgården / Pixel Heroes) byts med knappen «Stil»
// eller ?stil=dg|ph, så att båda kan provas sida vid sida.
import './kit.js';
import { ritaDjur, ritaRontgen, ARTER } from './djur.js';
import { ritaRum } from './rum.js';
import * as U from './stil.js';
import { L, ladda, spara, SJUK, VERKTYG, VERKTYG_KRAV, HALL, BUTIK, xpTill, fyllKo, ART_NIVA, tillgangligaSjuk } from './spel.js';
import { T } from './text.js';
const A = window.ARK;
const { text, textW, K } = U;

const cv = document.getElementById('game'), g = cv.getContext('2d');
const V = { W: 195, H: 420, S: 2, top: 0, bot: 0 };
const Q = new URLSearchParams(location.search);
ladda();
let stil = Q.get('stil') || L.stil || 'dg';
U.satStil(stil);

// ---------- skärmen ----------
let probe = null;
function insets() {
  if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(probe); }
  const cs = getComputedStyle(probe); return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight, dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  // Drömgården: 1 bildpunkt = 2×2 punkter. Pixel Heroes: logisk bredd 216–264 som i Pixel Heroes.
  let S = stil === 'dg' ? Math.max(1, Math.round(2 * dpr)) : Math.max(1, Math.floor(Math.min(dw / 216, dh / 400)));
  while (dw / S > 300 && dh / S > 560) S++;   // iPad och dator: större heltalsskala, samma över hela skärmen
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H; cv.style.width = (V.W * S) / dpr + 'px'; cv.style.height = (V.H * S) / dpr + 'px';
  g.imageSmoothingEnabled = false;
  let { top, bot } = insets();
  if (Q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil((top * dpr) / S); V.bot = Math.ceil((bot * dpr) / S);
  if (E) E.k = 0;   // räkna om djurets storlek
}
window.addEventListener('resize', resize);

// ---------- ljud (tillfälliga pip; AI-ljuden görs i ljudkön före 1.0) ----------
let AC = null;
function pip(f = 660, d = 0.06, typ = 'square', vol = 0.05) {
  try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), v = AC.createGain(); o.type = typ; o.frequency.value = f; v.gain.value = vol; v.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.connect(v); v.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch {}
}
const ljud = { klick: () => pip(520, 0.05), fynd: () => { pip(660, 0.08); setTimeout(() => pip(880, 0.1), 80); }, fel: () => pip(180, 0.12, 'triangle', 0.06), klipp: () => pip(1400, 0.03, 'square', 0.04), klar: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => pip(f, 0.12, 'square', 0.05), i * 90)), mynt: () => { pip(988, 0.06); setTimeout(() => pip(1318, 0.12), 60); } };

// ---------- inmatning ----------
const P = { x: 0, y: 0, ned: false, sx: 0, sy: 0, px: 0, py: 0 };
let traffar = [], nedTraff = null;
function hit(x, y, w, h, fn, id) { traffar.push({ x, y, w, h, fn, id }); }
const inne = (t, x, y) => x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h;
const hitAt = (x, y) => { for (let i = traffar.length - 1; i >= 0; i--) if (inne(traffar[i], x, y)) return traffar[i]; return null; };
function pos(e) { const r = cv.getBoundingClientRect(); P.px = P.x; P.py = P.y; P.x = ((e.clientX - r.left) / r.width) * V.W; P.y = ((e.clientY - r.top) / r.height) * V.H; }
cv.addEventListener('pointerdown', (e) => { pos(e); P.px = P.x; P.py = P.y; P.ned = true; P.sx = P.x; P.sy = P.y; nedTraff = hitAt(P.x, P.y); if (!nedTraff || nedTraff.block) { nedTraff = nedTraff?.block ? nedTraff : null; if (!nedTraff) scen().ned?.(); } });
cv.addEventListener('pointermove', (e) => { pos(e); if (P.ned && !nedTraff) scen().drag?.(); });
const slapp = (e) => { if (e) pos(e); if (nedTraff && !nedTraff.block && inne(nedTraff, P.x, P.y)) { ljud.klick(); nedTraff.fn(); } else if (!nedTraff) scen().upp?.(); P.ned = false; nedTraff = null; };
cv.addEventListener('pointerup', slapp); cv.addEventListener('pointercancel', () => { P.ned = false; nedTraff = null; scen().upp?.(); });

function knapp(x, y, w, h, label, fn, o = {}) {
  const tryckt = P.ned && nedTraff && nedTraff.x === x && nedTraff.y === y && inne(nedTraff, P.x, P.y);
  U.knapp(g, x, y, w, h, label, { ...o, tryckt });
  if (!o.av) hit(x, y, w, h, fn); else hit(x, y, w, h, () => {});
}
function para(s, x, y, maxW, o = {}) { const rader = wrapT(s, maxW); rader.forEach((r, i) => text(g, r, o.c ? x + maxW / 2 : x, y + i * 10, { color: o.color || K.ink, align: o.c ? 'c' : undefined, shadow: o.shadow })); return rader.length; }
function wrapT(s, maxW) { const ut = []; for (const st of String(s).split('\n')) { let rad = ''; for (const w of st.split(' ')) { const t = rad ? rad + ' ' + w : w; if (textW(t) <= maxW || !rad) rad = t; else { ut.push(rad); rad = w; } } ut.push(rad); } return ut; }

// ---------- partiklar ----------
let PT = [];
function partikel(x, y, typ, n = 1, o = {}) {
  for (let i = 0; i < n; i++) PT.push({ x, y, vx: (Math.random() - 0.5) * (o.sprid ?? 60), vy: -Math.random() * (o.upp ?? 60) - 10, liv: o.liv ?? 0.8, max: o.liv ?? 0.8, typ, text: o.text });
}
function ritaPartiklar(dt) {
  PT = PT.filter((p) => (p.liv -= dt) > 0);
  for (const p of PT) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.typ !== 'hjarta' && p.typ !== 'text') p.vy += 160 * dt; else p.vy *= 0.96;
    const x = Math.round(p.x), y = Math.round(p.y);
    if (p.typ === 'hjarta') { const ik = U.ikon('hjarta'); g.globalAlpha = Math.min(1, p.liv * 2); g.drawImage(ik.c, x - (ik.w >> 1), y - (ik.h >> 1)); g.globalAlpha = 1; }
    else if (p.typ === 'gnista') { U.rect(g, x, y - 1, 1, 3, K.gul0); U.rect(g, x - 1, y, 3, 1, K.gul0); U.rect(g, x, y, 1, 1, K.vit); }
    else if (p.typ === 'droppe') { U.rect(g, x, y, 1, 2, '#6cc4e4'); U.rect(g, x, y, 1, 1, '#b8ecff'); }
    else if (p.typ === 'bubbla') { U.rect(g, x - 1, y - 1, 3, 3, '#e8f8ff'); U.rect(g, x - 1, y - 1, 1, 1, '#ffffff'); }
    else if (p.typ === 'klipp') { U.rect(g, x, y, 2, 1, '#ece0c8'); }
    else if (p.typ === 'smuts') { U.rect(g, x, y, 2, 2, '#8a6038'); }
    else if (p.typ === 'mynt') { const ik = U.ikon('mynt'); g.drawImage(ik.c, x - (ik.w >> 1), y - (ik.h >> 1)); }
    else if (p.typ === 'text') { g.globalAlpha = Math.min(1, p.liv * 2); text(g, p.text, x, y, { align: 'c', color: K.vit, outline: K.kontur }); g.globalAlpha = 1; }
  }
}

// ---------- djurbilder (cachade) ----------
const DC = new Map();
function djurBild(art, o) {
  const key = stil + art + JSON.stringify(o);
  let r = DC.get(key); if (r) return r;
  if (DC.size > 260) DC.clear();
  r = ritaDjur(stil, art, o); DC.set(key, r); return r;
}
const XC = new Map();
function rontgenBild(r, sjukt) { const k = r.c; let x = XC.get(k); if (!x) { if (XC.size > 20) XC.clear(); x = ritaRontgen(r, sjukt); XC.set(k, x); } return x; }

// ---------- scenerna ----------
let scenNamn = 'vantrum', modal = null, E = null, tid = 0;
const SC = {};
const scen = () => (modal ? MOD[modal.typ] : SC[scenNamn]) || {};

// ===== väntrummet =====
SC.vantrum = {
  rita(dt) {
    const { W, H } = V, golvY = Math.round(H * 0.5);
    const rum = ritaRum(stil, 'vantrum', W, H, { agt: L.agt, golvY });
    g.drawImage(rum.c, 0, 0);
    // skylten
    const sw = Math.min(W - 70, 120), sx = Math.round((W - sw) / 2), sy = V.top + 26;
    U.panel(g, sx, sy, sw, 20, 'ram'); text(g, 'PIXEL VET', W / 2, sy + 6, { align: 'c', color: K.vit, shadow: stil === 'dg' ? K.tra4 : '#160c14' });
    hud();
    // patienterna: den första står stor framme, de andra väntar längre bak
    const btnY = H - V.bot - 34;
    const plats = [{ cx: W / 2, fy: btnY - 24, k: stil === 'dg' ? 0.5 : 0.6 }, { cx: W * 0.2, fy: golvY + 26, k: stil === 'dg' ? 0.28 : 0.33 }, { cx: W * 0.8, fy: golvY + 26, k: stil === 'dg' ? 0.28 : 0.33 }];
    [1, 2, 0].forEach((i) => {
      const f = L.ko[i]; if (!f) return;
      const pl = plats[i], sj = Object.fromEntries(f.sjuk.map((s) => [s, 1]));
      const blink = (tid + i * 1.3) % 3.6 < 0.14;
      const r = djurBild(f.art, { k: pl.k, min: blink ? 'blink' : 'normal', sjuk: sj, svans: i === 0 ? [0, 0.08][Math.floor(tid * 2) % 2] : 0 });
      const bw = r.bbox.x1 - r.bbox.x0, cx = Math.round(pl.cx), fy = Math.round(pl.fy);
      const x = Math.round(cx - (r.bbox.x0 + r.bbox.x1) / 2), y = Math.round(fy - r.bbox.y1 - (i === 0 && Math.sin(tid * 2.4) > 0.55 ? 1 : 0));
      g.fillStyle = 'rgba(30,26,20,0.26)'; for (let j = -2; j <= 2; j++) { const w = Math.round((bw / 2) * Math.sqrt(1 - (j * j) / 9)); g.fillRect(cx - w, fy + j, w * 2, 1); }
      g.drawImage(r.c, x, y);
      const bx = Math.round(cx + bw * 0.2), by = y + r.bbox.y0 - 15 - (Math.sin(tid * 4 + i) > 0.6 ? 1 : 0);
      U.bubbla(g, bx - 6, by, 13, 12, bx - 4, by + 18);
      text(g, '!', bx, by + 3, { align: 'c', color: K.rod2 });
      if (i === 0) { const nw = textW(f.namn) + 10; U.panel(g, cx - nw / 2, fy + 4, nw, 13, 'pap'); text(g, f.namn, cx, fy + 7, { align: 'c', color: K.ink }); }
      else text(g, f.namn, cx, fy + 5, { align: 'c', color: K.vit, outline: K.kontur });
      hit(cx - bw / 2 - 4, y + r.bbox.y0 - 16, bw + 8, r.bbox.y1 - r.bbox.y0 + 30, () => startaFall(f));
    });
    // knappraden nere
    const by = btnY;
    U.panel(g, 2, by - 4, W - 4, 36 + V.bot, 'ram');
    knapp(6, by, W - 12 - 74, 26, T('ta_emot'), () => startaFall(L.ko[0]), { farg: 'orange', ikon: 'stetoskop' });
    knapp(W - 6 - 70, by, 70, 26, T('bygg'), () => (modal = { typ: 'butik' }), { farg: 'gron', ikon: 'bygg', prick: BUTIK.some((b) => !L.agt[b.id] && b.niva <= L.niva && b.pris <= L.mynt) });
    // stilbytet (bara under provet)
    const stw = 86; knapp(Math.round((W - stw) / 2), V.top + 52, stw, 16, stil === 'dg' ? 'Drömgården' : 'Pixel Heroes', bytStil, { farg: 'pap' });
  },
};
function bytStil() { stil = stil === 'dg' ? 'ph' : 'dg'; L.stil = stil; spara(); U.satStil(stil); DC.clear(); XC.clear(); resize(); }

function hud() {
  const { W } = V, y = V.top + 4;
  U.panel(g, 3, y, 62, 18, 'pap');
  const m = U.ikon('mynt'); g.drawImage(m.c, 5, y + Math.round((18 - m.h) / 2)); text(g, String(L.mynt), 7 + m.w, y + 6, { color: K.ink });
  const nw = Math.min(110, W - 72); U.panel(g, W - nw - 3, y, nw, 18, 'pap');
  const s = U.ikon('stjarna'); g.drawImage(s.c, W - nw - 1, y + Math.round((18 - s.h) / 2));
  text(g, T('niva') + ' ' + L.niva, W - nw + s.w + 1, y + 3, { color: K.ink });
  U.matare(g, W - nw + s.w + 1, y + 11, nw - s.w - 8, 4, L.xp / xpTill(L.niva), 'gul');
}

// ===== undersökningen =====
function startaFall(f) {
  if (!f) return;
  const steg = []; for (const s of f.sjuk) for (const st of SJUK[s].steg) steg.push({ ...st, sjuk: s });
  const clues = []; for (const s of f.sjuk) for (const l of SJUK[s].ledtradar) clues.push({ s, l, hittad: false });
  E = { fall: f, k: 0, fas: 'diagnos', clues, steg, si: 0, verktyg: null, miss: 0, prog: 0, hold: null, klar: {}, ute: {}, klippt: [], stygn: 0, smuts: 1, flack: [], greppat: null, minOver: null, minTill: 0, bubblor: [], banner: null, t: 0, idle: 0, tvattat: false };
  scenNamn = 'undersok'; ljud.klick();
}
const verktygen = () => VERKTYG.filter((v) => !VERKTYG_KRAV[v] || L.agt[VERKTYG_KRAV[v]]);
function layoutU() {
  const { W, H } = V, n = verktygen().length, per = 7, cs = Math.floor((W - 8) / per), rader = Math.ceil(n / per);
  const trayH = rader * cs + 18, trayY = H - V.bot - trayH - 2;
  const textRader = E ? Math.max(2, wrapT(rubrikText().s, W - 18).length) : 2;
  const headY = V.top + 2, headH = 30 + textRader * 10, bordY = trayY - 26;
  return { cs, per, rader, trayY, trayH, headY, headH, bordY };
}
function placeraDjur(lay) {
  const a = E.fall.art, r0 = djurBild(a, { k: 1 }), bwU = r0.bbox.x1 - r0.bbox.x0 + 1, bhU = r0.bbox.y1 - r0.bbox.y0 + 1;
  const tillgW = V.W * 0.92, tillgH = lay.bordY - (lay.headY + lay.headH + 10);
  E.k = Math.max(0.4, Math.min(1.5, Math.floor(Math.min(tillgW / bwU, tillgH / bhU) * 100) / 100));
}
function djurOpt() {
  const sj = {}; for (const s of E.fall.sjuk) if (!E.ute[s]) sj[s] = 1;
  let min = 'normal';
  if (E.minOver && E.t < E.minTill) min = E.minOver;
  else if (E.fas === 'klar') min = 'glad';
  else if (E.t % 3.4 < 0.14) min = 'blink';
  const vift = E.fas === 'klar' || (E.minOver === 'glad' && E.t < E.minTill) ? [-0.18, 0, 0.18, 0][Math.floor(E.t * 10) % 4] : [0, 0.06][Math.floor(E.t * 1.6) % 2];
  return { k: E.k, min, svans: vift, sjuk: sj, klar: { ...E.klar }, klippt: [...E.klippt], stygn: E.stygn, smuts: Math.ceil(E.smuts * 5) / 5, tvattat: E.tvattat };
}
const satMin = (m, s) => { E.minOver = m; E.minTill = E.t + s; };
function bubbla(text, x, y, typ = 'fynd') { E.bubblor = E.bubblor.filter((b) => b.typ !== typ || typ !== 'info'); E.bubblor.push({ text, x, y, t: 0, liv: typ === 'fynd' ? 2.6 : 1.4, typ }); }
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

function hittaLedtrad(v, del) {
  const c = E.clues.find((c) => !c.hittad && c.l.v === v && c.l.del.includes(del));
  const dp = E.r.reg[del], bx = E.ax + dp.x, by = E.ay + dp.y - dp.r;
  if (c) {
    c.hittad = true; ljud.fynd(); bubbla(T(c.l.fynd), bx, by); partikel(bx, by, 'gnista', 6);
    if (c.l.ont) satMin('ont', 1.1); E.idle = 0;
    if (E.clues.every((c) => c.hittad)) {
      const namn = [...new Set(E.clues.map((c) => c.s))].map((s) => T('dia_' + s)).join(' + ');
      E.banner = { text: T('diagnos') + ': ' + namn, t: 0, liv: 2.2 }; E.fas = 'diagnosKlar'; E.verktyg = null; ljud.klar();
    }
  } else if (!E.clues.some((c) => c.l.v === v && c.l.del.includes(del))) { E.miss += 0.5; bubbla(T('inget'), bx, by, 'info'); }
}

function stegKlar() {
  const st = E.steg[E.si];
  if (st.v === 'dusch') { E.smuts = 0; E.flack = E.flack.filter((f) => f.typ !== 'skum'); }
  if (st.v === 'handduk') E.flack = E.flack.filter((f) => f.typ !== 'skum');
  if (st.v === 'gips') E.flack = E.flack.filter((f) => f.typ !== 'gips');
  if (st.v === 'sprit' && st.sjuk === 'sar') E.tvattat = true;
  if (st.typ === 'dra') E.ute[st.sjuk] = 1;
  const sista = !E.steg.slice(E.si + 1).some((s) => s.sjuk === st.sjuk);
  if (sista) { E.klar[st.sjuk] = 1; E.flack = E.flack.filter((f) => f.sjuk !== st.sjuk); }
  E.si++; E.prog = 0; E.verktyg = null; E.greppat = null; E.idle = 0;
  const h = E.r.huvud; partikel(E.ax + h.x, E.ay + h.y - h.r, 'hjarta', 3, { liv: 1.1, upp: 30 });
  satMin('glad', 0.9); ljud.fynd();
  if (E.si >= E.steg.length) { E.fas = 'klar'; E.klarT = E.t; ljud.klar(); partikel(E.ax + h.x, E.ay + h.y - h.r, 'hjarta', 10, { liv: 1.6, upp: 50, sprid: 90 }); }
}

SC.undersok = {
  ned() {
    if (!E || !iDjurytan(P.x, P.y)) return;
    if (!E.verktyg) { E.idle += 2; return; }
    if (E.fas === 'diagnos') { E.hold = { t: 0, del: delVid(P.x, P.y), klar: false }; return; }
    if (E.fas !== 'behandling') return;
    const st = E.steg[E.si]; if (!st) return;
    if (E.verktyg !== st.v) { if (delVid(P.x, P.y)) { bubbla(T('fel_verktyg'), P.x, P.y - 16, 'info'); E.miss += 0.5; ljud.fel(); } return; }
    if (st.typ === 'tryck') {
      if (st.mal === 'klor') {
        let bi = -1, bd = 9; E.r.klor.forEach((c, i) => { if (E.klippt.includes(i)) return; const d = Math.hypot(P.x - (E.ax + c.x), P.y - (E.ay + c.y)); if (d < bd) { bd = d; bi = i; } });
        if (bi >= 0) { E.klippt.push(bi); const c = E.r.klor[bi]; partikel(E.ax + c.x, E.ay + c.y, 'klipp', 4, { sprid: 40, upp: 30 }); ljud.klipp(); if (E.klippt.length >= E.r.klor.length) stegKlar(); }
      } else if (st.mal === 'stygn') {
        const s = E.r.stygn[E.stygn]; if (s && Math.hypot(P.x - (E.ax + s.x), P.y - (E.ay + s.y)) < 10) { E.stygn++; ljud.klipp(); partikel(E.ax + s.x, E.ay + s.y, 'gnista', 2); if (E.stygn >= 4) stegKlar(); }
      }
    }
    if (st.typ === 'dra' && naraDel(st.del, P.x, P.y, 1.5)) E.greppat = { x: P.x, y: P.y };
  },
  drag() {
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
      if ((st.v === 'handduk' || st.v === 'bomull' || st.v === 'sprit') && Math.random() < 0.15) partikel(P.x, P.y, st.v === 'sprit' ? 'droppe' : 'gnista', 1, { upp: 20 });
      if (E.prog >= 1) stegKlar();
    }
    if (st.typ === 'dra' && E.greppat && Math.hypot(P.x - E.greppat.x, P.y - E.greppat.y) > 24) { const gx = P.x, gy = P.y; E.greppat = null; partikel(gx, gy, 'gnista', 6); stegKlar(); }
  },
  upp() { if (E) { E.hold = null; E.greppat = null; } },
  rita(dt) {
    const { W, H } = V, lay = layoutU();
    E.t += dt; E.idle += dt;
    if (!E.k) placeraDjur(lay);
    const rum = ritaRum(stil, 'undersok', W, H, { agt: L.agt, bordY: lay.bordY, golvY: lay.bordY + 22 });
    g.drawImage(rum.c, 0, 0);
    // djuret på bordet
    const r = (E.r = djurBild(E.fall.art, djurOpt()));
    const andas = Math.sin(E.t * 2.4) > 0.55 ? 1 : 0;
    E.ax = Math.round(W / 2 - (r.bbox.x0 + r.bbox.x1) / 2); E.ay = lay.bordY - 2 - r.bbox.y1;
    const cx = E.ax + (r.bbox.x0 + r.bbox.x1) / 2, bw = (r.bbox.x1 - r.bbox.x0) / 2;
    g.fillStyle = 'rgba(30,26,20,0.22)'; for (let j = -2; j <= 1; j++) { const w = Math.round(bw * 0.9 * Math.sqrt(1 - (j * j) / 6)); g.fillRect(Math.round(cx - w), lay.bordY - 2 + j, w * 2, 1); }
    g.drawImage(r.c, E.ax, E.ay - andas);
    // skum, gips och salva som ligger på djuret
    for (const f of E.flack) {
      const x = E.ax + f.x, y = E.ay + f.y - andas;
      const c = f.typ === 'skum' ? ['#ffffff', '#e0f0ff'] : f.typ === 'gips' ? ['#fbf8f0', '#d8d0c0'] : ['#e8fff0', '#a8e0c0'];
      U.rect(g, x - f.r, y - f.r + 1, f.r * 2 + 1, f.r * 2 - 1, c[0]); U.rect(g, x - f.r + 1, y - f.r, f.r * 2 - 1, f.r * 2 + 1, c[0]); U.rect(g, x - f.r + 1, y + f.r - 1, f.r * 2 - 1, 1, c[1]);
    }
    // stygnens prickar
    const st = E.steg[E.si];
    if (E.fas === 'behandling' && st?.mal === 'stygn') E.r.stygn.forEach((s, i) => { if (i < E.stygn) return; const x = E.ax + s.x, y = E.ay + s.y - andas, p = i === E.stygn && Math.sin(E.t * 8) > 0; U.rect(g, x - 2, y - 2, 5, 5, K.kontur); U.rect(g, x - 1, y - 1, 3, 3, p ? K.gul0 : K.vit); });
    // klor som ska klippas lyser
    if (E.fas === 'behandling' && st?.mal === 'klor' && E.verktyg === 'klotang' && Math.sin(E.t * 6) > 0) E.r.klor.forEach((c, i) => { if (!E.klippt.includes(i)) U.rect(g, E.ax + c.x - 1, E.ay + c.y + 2, 3, 1, K.gul0); });
    // undersökning: håll verktyget
    if (E.fas === 'diagnos' && P.ned && E.hold && !E.hold.klar && E.verktyg) {
      const del = delVid(P.x, P.y);
      if (del !== E.hold.del) { E.hold.del = del; E.hold.t = 0; }
      if (del) { E.hold.t += dt; const need = HALL[E.verktyg] || 0.5; ring(P.x, P.y - 26, E.hold.t / need); if (E.hold.t >= need) { E.hold.klar = true; hittaLedtrad(E.verktyg, del); } if (E.verktyg === 'stetoskop' && Math.random() < dt * 3) partikel(P.x, P.y - 10, 'text', 1, { text: '♥', liv: 0.6, upp: 20 }); }
    }
    // behandling: håll still
    if (E.fas === 'behandling' && P.ned && !nedTraff && st && st.typ === 'hall' && E.verktyg === st.v && naraDel(st.del, P.x, P.y, 1.5)) {
      E.prog += dt / st.tid; ring(P.x, P.y - 26, E.prog);
      if ((st.v === 'droppar' || st.v === 'sprit') && Math.random() < dt * 8) partikel(P.x, P.y - 8, 'droppe', 1, { upp: 5, sprid: 10 });
      if (E.prog >= 1) stegKlar();
    }
    // lupp och röntgen visar vad som finns under fingret
    if (P.ned && !nedTraff && E.verktyg === 'lupp' && iDjurytan(P.x, P.y)) lupp(P.x, P.y);
    if (P.ned && !nedTraff && E.verktyg === 'rontgen' && iDjurytan(P.x, P.y)) rontgenFonster(P.x, P.y);
    // föremålet följer pincetten
    if (E.greppat && st) { const x = Math.round(P.x), y = Math.round(P.y); if (st.sjuk === 'tagg') { U.rect(g, x - 1, y + 2, 2, 6, '#7a5a2c'); U.rect(g, x - 1, y + 2, 1, 6, '#a07c48'); } else { U.rect(g, x - 2, y + 2, 5, 4, '#5a4a50'); U.rect(g, x - 1, y + 2, 2, 1, '#8a7a80'); } }
    // verktyget vid fingret
    if (P.ned && !nedTraff && E.verktyg && E.verktyg !== 'rontgen' && iDjurytan(P.x, P.y)) { const ik = U.ikon(E.verktyg); g.drawImage(ik.c, Math.round(P.x - ik.w / 2), Math.round(P.y - ik.h - 4)); }
    // hjälp: peka på rätt kroppsdel när verktyget är valt
    if (E.fas === 'behandling' && st && E.verktyg === st.v && !P.ned && E.idle > 1.5) { const d = st.mal === 'klor' ? E.r.reg.tass_fram : st.mal === 'stygn' ? E.r.reg.sar : E.r.reg[st.del]; if (d) pekare(E.ax + d.x, E.ay + d.y); }
    if (E.fas === 'diagnos' && E.verktyg && !P.ned && E.idle > 7) { const c = E.clues.find((c) => !c.hittad); if (c && c.l.v === E.verktyg) { const d = E.r.reg[c.l.del[0]]; if (d) pekare(E.ax + d.x, E.ay + d.y); } }
    ritaPartiklar(dt);
    // bubblor
    E.bubblor = E.bubblor.filter((b) => (b.t += dt) < b.liv);
    for (const b of E.bubblor) {
      // bubblan står ovanför djuret så att ansiktet syns; en ring visar var fyndet är
      const rader = wrapT(b.text, Math.min(150, W - 20)), bw2 = Math.max(...rader.map((x) => textW(x))) + 10, bh = rader.length * 10 + 7;
      const topp = E.ay + r.bbox.y0 - andas, x = Math.max(3, Math.min(W - bw2 - 3, Math.round(b.x - bw2 / 2)));
      const y = Math.max(lay.headY + lay.headH + 3, Math.min(Math.round(b.y - bh - 8), topp - bh - 6) - Math.round(Math.min(4, b.t * 16)));
      if (b.typ === 'fynd' && Math.sin(b.t * 10) > -0.3) { const rr = 7 + Math.round(b.t * 2) % 2; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; U.rect(g, Math.round(b.x + Math.cos(a) * rr), Math.round(b.y + 6 + Math.sin(a) * rr), 1, 1, K.gul0); } }
      U.bubbla(g, x, y, bw2, bh, b.x, y + bh + 6);
      rader.forEach((rr, i) => text(g, rr, x + 5, y + 4 + i * 10, { color: b.typ === 'info' ? K.ink2 : K.ink }));
    }
    rubrik(lay); verktygsla(lay);
    // tillbaka
    knapp(5, lay.headY + 4, 18, 16, '', () => { scenNamn = 'vantrum'; E = null; }, { farg: 'pap', ikon: null }); text(g, '<', 14, lay.headY + 8, { align: 'c', color: K.ink });
    if (!E) return;
    // banderollen med diagnosen
    if (E.banner) {
      E.banner.t += dt; const b = E.banner, bh = 30, y = Math.round(H * 0.32);
      U.panel(g, 6, y, W - 12, bh, 'ram'); para(b.text, 10, y + 6, W - 20, { c: true, color: K.vit, shadow: stil === 'dg' ? K.tra4 : '#160c14' });
      if (b.t > b.liv) { E.banner = null; E.fas = 'behandling'; E.idle = 0; }
    }
    if (E.fas === 'klar' && E.t - E.klarT > 1.4 && !modal) modal = { typ: 'resultat' };
  },
};
function ring(x, y, f) {
  const n = 16; x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2, px = Math.round(x + Math.cos(a) * 6), py = Math.round(y + Math.sin(a) * 6); U.rect(g, px - 1, py - 1, 3, 3, K.kontur); U.rect(g, px, py, 1, 1, i / n < f ? K.gul1 : K.pap3); }
}
function pekare(x, y) {
  const b = Math.round(Math.abs(Math.sin(tid * 5)) * 4); x = Math.round(x); y = Math.round(y) - 10 - b;
  for (let i = 0; i < 6; i++) U.rect(g, x - i, y - i, i * 2 + 1, 1, i === 5 ? K.kontur : K.vit);
  U.rect(g, x - 2, y - 11, 5, 6, K.vit); U.rect(g, x - 3, y - 11, 1, 6, K.kontur); U.rect(g, x + 3, y - 11, 1, 6, K.kontur); U.rect(g, x - 2, y - 12, 5, 1, K.kontur);
}
function lupp(px, py) {
  const s = 28, z = 2, w = s * z, x = Math.round(Math.max(2, Math.min(V.W - w - 2, px - w / 2))), y = Math.round(Math.max(2, py - w - 22));
  U.rect(g, x - 2, y - 2, w + 4, w + 4, K.kontur); g.drawImage(cv, Math.round(px - s / 2), Math.round(py - s / 2), s, s, x, y, w, w); U.rect(g, x - 1, y - 1, w + 2, 1, '#c8ccd8'); U.rect(g, x - 1, y - 1, 1, w + 2, '#c8ccd8');
}
function rontgenFonster(px, py) {
  // röntgenplattan visar området runt fingret i dubbel storlek ovanför fingret
  const s = 40, z = 2, w = s * z, h = Math.round(s * 0.8) * z, x = Math.round(Math.max(3, Math.min(V.W - w - 3, px - w / 2))), y = Math.round(Math.max(3, py - h - 22));
  const xr = rontgenBild(E.r, E.fall.sjuk.includes('benbrott') && !E.klar.benbrott);
  U.rect(g, x - 3, y - 3, w + 6, h + 6, '#1e2a3a'); U.rect(g, x - 2, y - 2, w + 4, 1, '#8ad0f0'); U.rect(g, x, y, w, h, '#14284a');
  const sx = Math.round(px - E.ax - s / 2), sy = Math.round(py - E.ay - (s * 0.8) / 2);
  g.drawImage(xr, sx, sy, s, Math.round(s * 0.8), x, y, w, h);
  for (let i = 0; i < 4; i++) U.rect(g, x + 2 + i * 2, y + 2, 1, 1, '#8ad0f0');
  // sikte där fingret är
  U.rect(g, Math.round(px) - 3, Math.round(py), 7, 1, '#8ad0f0'); U.rect(g, Math.round(px), Math.round(py) - 3, 1, 7, '#8ad0f0');
}
function rubrik(lay) {
  const { W } = V, f = E.fall, y = lay.headY;
  U.panel(g, 2, y, W - 4, lay.headH, 'ram');
  text(g, f.namn + ' · ' + T('a_' + f.art), 28, y + 6, { color: K.vit, shadow: stil === 'dg' ? K.tra4 : '#160c14' });
  // fynd som prickar
  const n = E.clues.length; E.clues.forEach((c, i) => { const x = W - 10 - (n - i) * 8, yy = y + 7; U.rect(g, x, yy, 6, 6, K.kontur); U.rect(g, x + 1, yy + 1, 4, 4, c.hittad ? K.gras1 : K.pap3); });
  const { s, prog } = rubrikText();
  U.panel(g, 5, y + 18, W - 10, lay.headH - 21, 'pap');
  para(s, 9, y + 22, W - 18);
  if (prog >= 0) U.matare(g, W - 46, y + lay.headH - 10, 38, 5, prog, 'gron');
}
// texten i rubriken: symptomet, steget eller att djuret är friskt
function rubrikText() {
  const f = E.fall; let s, prog = -1;
  if (E.fas === 'diagnos') s = T('sym_' + f.sjuk[0], { namn: f.namn }) + (E.verktyg ? '' : '\n' + T('hitta'));
  else if (E.fas === 'behandling' || E.fas === 'diagnosKlar') { const st = E.steg[E.si]; s = st ? `${E.si + 1}/${E.steg.length} ${T(st.text)}` : ''; if (st && (st.typ === 'gnid' || st.typ === 'hall')) prog = E.prog; if (st?.mal === 'klor') prog = E.klippt.length / Math.max(1, E.r?.klor.length || 1); if (st?.mal === 'stygn') prog = E.stygn / 4; }
  else s = T('botad', { namn: f.namn });
  return { s, prog };
}
function verktygsla(lay) {
  const { W } = V, alla = verktygen(), { cs, per, trayY, trayH } = lay;
  U.panel(g, 2, trayY, W - 4, trayH + V.bot + 2, 'ram');
  const x0 = Math.round((W - per * cs) / 2);
  const st = E.steg[E.si], tips = E.fas === 'behandling' && st && E.verktyg !== st.v && E.idle > 3 ? st.v : E.fas === 'diagnos' && E.idle > 6 ? E.clues.find((c) => !c.hittad)?.l.v : null;
  alla.forEach((v, i) => {
    const x = x0 + (i % per) * cs, y = trayY + 4 + Math.floor(i / per) * cs, vald = E.verktyg === v;
    U.panel(g, x + 1, y + 1, cs - 2, cs - 2, vald ? 'pap' : stil === 'dg' ? 'pap' : 'pap');
    if (!vald) { g.fillStyle = stil === 'dg' ? 'rgba(124,74,42,0.18)' : 'rgba(28,34,64,0.25)'; g.fillRect(x + 2, y + 2, cs - 4, cs - 4); }
    if (vald) { U.rect(g, x, y, cs, 1, K.gul1); U.rect(g, x, y + cs - 1, cs, 1, K.gul1); U.rect(g, x, y, 1, cs, K.gul1); U.rect(g, x + cs - 1, y, 1, cs, K.gul1); }
    const ik = U.ikon(v), dy = vald ? -1 : 0;
    g.drawImage(ik.c, x + Math.round((cs - ik.w) / 2), y + Math.round((cs - ik.h) / 2) + dy);
    if (tips === v && Math.sin(tid * 7) > 0) { U.rect(g, x - 1, y - 1, cs + 2, 1, K.gul0); U.rect(g, x - 1, y + cs, cs + 2, 1, K.gul0); U.rect(g, x - 1, y, 1, cs, K.gul0); U.rect(g, x + cs, y, 1, cs, K.gul0); }
    hit(x, y, cs, cs, () => { E.verktyg = vald ? null : v; E.idle = 0; });
  });
  const namn = E.verktyg ? T('v_' + E.verktyg) : '';
  if (namn) text(g, namn, W / 2, trayY + trayH - 11, { align: 'c', color: K.vit, shadow: stil === 'dg' ? K.tra4 : '#160c14' });
}

// ---------- rutor ovanpå ----------
const MOD = {
  resultat: {
    rita() {
      const { W, H } = V, f = E.fall, w = Math.min(W - 20, 180), h = 128, x = Math.round((W - w) / 2), y = Math.round((H - h) / 2) - 20;
      skymning(); hit(0, 0, W, H, () => {}); traffar[traffar.length - 1].block = true;
      U.panel(g, x, y, w, h, 'ram'); U.panel(g, x + 5, y + 18, w - 10, h - 50, 'pap');
      text(g, T('botad', { namn: f.namn }), W / 2, y + 6, { align: 'c', color: K.vit, shadow: stil === 'dg' ? K.tra4 : '#160c14' });
      const stj = E.miss <= 1 ? 3 : E.miss <= 3 ? 2 : 1, ik = U.ikon('stjarna');
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < stj ? 1 : 0.25; g.drawImage(ik.c, Math.round(W / 2 - ik.w * 1.5 - 4 + i * (ik.w + 4)), y + 24); } g.globalAlpha = 1;
      const pris = f.sjuk.reduce((s, k) => s + SJUK[k].pris, 0), mynt = Math.round(pris * (0.7 + 0.15 * stj)), xp = 8 + f.sjuk.length * 6 + stj * 2;
      const m = U.ikon('mynt'); g.drawImage(m.c, Math.round(W / 2 - 26), y + 30 + ik.h); text(g, '+' + mynt, Math.round(W / 2 - 24 + m.w), y + 34 + ik.h, { color: K.ink });
      text(g, '+' + xp + ' XP', Math.round(W / 2 + 14), y + 34 + ik.h, { color: K.ink2 });
      text(g, T('tack'), W / 2, y + 50 + ik.h, { align: 'c', color: K.ink2 });
      knapp(x + 10, y + h - 30, w - 20, 24, T('fortsatt'), () => {
        L.mynt += mynt; L.xp += xp; L.botade++; for (const s of f.sjuk) L.sett[s] = 1;
        L.ko = L.ko.filter((k) => k.id !== f.id); const fore = L.niva; let ny = false;
        while (L.xp >= xpTill(L.niva)) { L.xp -= xpTill(L.niva); L.niva++; ny = true; }
        fyllKo(); spara(); ljud.mynt();
        modal = ny ? { typ: 'niva', fore } : null; scenNamn = 'vantrum'; E = null;
        partikel(40, V.top + 12, 'mynt', 4, { upp: 20, sprid: 30 });
      }, { farg: 'orange' });
    },
  },
  niva: {
    rita() {
      const { W, H } = V, w = Math.min(W - 20, 180), h = 120, x = Math.round((W - w) / 2), y = Math.round((H - h) / 2) - 10;
      skymning(); hit(0, 0, W, H, () => {}); traffar[traffar.length - 1].block = true;
      U.panel(g, x, y, w, h, 'ram'); text(g, T('ny_niva') + ' ' + L.niva, W / 2, y + 6, { align: 'c', color: K.vit, shadow: stil === 'dg' ? K.tra4 : '#160c14' });
      U.panel(g, x + 5, y + 18, w - 10, h - 50, 'pap');
      const nya = [...Object.keys(ARTER).filter((a) => ART_NIVA[a] === L.niva).map((a) => T('a_' + a)), ...Object.entries(SJUK).filter(([, s]) => s.niva === L.niva && (!s.maskin || L.agt[s.maskin])).map(([k]) => T('dia_' + k))];
      para(T('oppnat') + '\n' + (nya.join(', ') || '–'), x + 9, y + 23, w - 18);
      knapp(x + 10, y + h - 30, w - 20, 24, T('fortsatt'), () => (modal = null), { farg: 'orange' });
    },
  },
  butik: {
    rita() {
      const { W, H } = V, w = W - 10, x = 5, y = V.top + 26, h = H - y - V.bot - 8;
      skymning(); hit(0, 0, W, H, () => {}); traffar[traffar.length - 1].block = true;
      U.panel(g, x, y, w, h, 'ram'); text(g, T('butik'), W / 2, y + 6, { align: 'c', color: K.vit, shadow: stil === 'dg' ? K.tra4 : '#160c14' });
      const rh = 30;
      BUTIK.forEach((b, i) => {
        const ry = y + 20 + i * (rh + 3); if (ry + rh > y + h - 34) return;
        const last = b.niva > L.niva, agd = !!L.agt[b.id];
        U.panel(g, x + 4, ry, w - 8, rh, last ? 'mork' : 'pap');
        const ik = U.ikon(b.ikon); g.drawImage(ik.c, x + 8, ry + Math.round((rh - ik.h) / 2));
        para(T(b.text), x + 12 + ik.w, ry + 5, w - ik.w - 76, { color: last && stil === 'ph' ? '#c8c4dc' : K.ink });
        if (agd) text(g, '✓ ' + T('agd'), x + w - 40, ry + 11, { align: 'c', color: K.gras4 });
        else if (last) text(g, T('last', { n: b.niva }), x + w - 40, ry + 11, { align: 'c', color: stil === 'ph' ? K.gul1 : K.ink2 });
        else knapp(x + w - 64, ry + 4, 56, rh - 8, String(b.pris), () => { if (L.mynt < b.pris) { ljud.fel(); return; } L.mynt -= b.pris; L.agt[b.id] = 1; spara(); ljud.mynt(); partikel(x + w - 36, ry + 10, 'gnista', 8); }, { farg: L.mynt >= b.pris ? 'gron' : 'gra', ikon: 'mynt' });
      });
      knapp(x + 10, y + h - 30, w - 20, 24, T('stang'), () => (modal = null), { farg: 'orange' });
    },
  },
};
function skymning() { g.fillStyle = 'rgba(20,14,20,0.55)'; g.fillRect(0, 0, V.W, V.H); }

// ---------- slingan ----------
let senast = performance.now();
function ram(nu) {
  const dt = Math.min(0.05, (nu - senast) / 1000); senast = nu; tid += dt;
  traffar = [];
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#2a1c1e'; g.fillRect(0, 0, V.W, V.H);
  try {
    (SC[scenNamn] || SC.vantrum).rita(dt);
    if (scenNamn !== 'undersok') ritaPartiklar(dt);
    if (modal) MOD[modal.typ]?.rita(dt);
  } catch (e) { console.error(e); }
  window.KLAR = true;
  requestAnimationFrame(ram);
}
resize();
requestAnimationFrame(ram);

// för provkörningar (Playwright)
window.__pv = { L, V, E: () => E, startaFall, scen: () => scenNamn, modal: () => modal, satModal: (m) => (modal = m), bytStil, valj: (v) => E && (E.verktyg = v), spara };
