// Gränssnittet och verktygsikonerna i de två stilarna som provas (Carl 2026-12-19: «testa med både pixel heroes stilen
// och drömgården stilen så ser vi vilket som blir bäst»). Samma knappar och rutor, två utseenden:
//   dg = Drömgården: pergament i träram, gröna och orange plattor med läpp, 4 platta toner, sel-out
//   ph = Pixel Heroes: nattblå sten med guldkant, pergament med struktur, skulpterade ikoner med 6 toner
import './kit.js';
import { Form, ramp, brus } from './form.js';
import { STIL } from './djur.js';
import { text, textW } from './font.js';
const A = window.ARK, hex = A.css;

export let S = 'dg';
export function satStil(s) { S = s === 'ph' ? 'ph' : 'dg'; }

// ---------- färger ----------
export const K = {
  kontur: '#2a1c1e', ink: '#3a2622', ink2: '#6a4a38', vit: '#fff8ec', vit1: '#f0e4cc',
  pap0: '#fff4dc', pap1: '#f2e0b8', pap2: '#e0c890', pap3: '#c8a468', pap4: '#9c7a48',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  gul0: '#fff0a0', gul1: '#f6d050', gul2: '#d8a030', gul3: '#a87020',
  rod0: '#ff9a84', rod1: '#e8604c', rod2: '#c23e3a',
  gras0: '#a8d65a', gras1: '#86c04a', gras2: '#67a63e', gras3: '#4c8a36', gras4: '#386c2e',
  nat0: '#7a8cc0', nat1: '#55669c', nat2: '#3c4a7a', nat3: '#2a3358', nat4: '#1c2240',
  kri0: '#9ad4cc', kri1: '#6cb8b0', kri2: '#4f9d9a', kri3: '#36706e',
  vat0: '#a8e4f0', vat1: '#6cc4e4', vat2: '#3e9ad0',
};
// knappfärger: [ljus, bas, skugga, läpp/mörk]
const KNAPP = {
  dg: { gron: ['#a8d65a', '#86c04a', '#67a63e', '#386c2e'], orange: ['#ffc070', '#f0943c', '#d9662b', '#9a4020'], bla: ['#b8d8ff', '#5a90dc', '#3d6cb8', '#284a88'], gra: ['#d8d0c0', '#b0a898', '#8a8278', '#645e58'], pap: ['#fff8ec', '#f2e0b8', '#e0c890', '#9c7a48'] },
  ph: { gron: ['#7cd0a0', '#4f9d7a', '#3a7a62', '#1f4440'], orange: ['#ffb070', '#f0843c', '#d9532b', '#7a2a1a'], bla: ['#8aa0d8', '#55669c', '#3c4a7a', '#1c2240'], gra: ['#a8a4b0', '#7a7688', '#5a566a', '#2e2a3a'], pap: ['#fff8ec', '#f2e0b8', '#e0c890', '#6a4a38'] },
};

// ---------- små ritverktyg ----------
export function rect(g, x, y, w, h, c) { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function dith(g, x, y, w, h, c, t) { g.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (A.bayer(x + i, y + j) < t) g.fillRect(x + i, y + j, 1, 1); }

// ---------- paneler ----------
// kind: 'pap' (textruta) | 'ram' (huvudram/band) | 'mork' (låst) | 'bubbla'
export function panel(g, x, y, w, h, kind = 'pap') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (S === 'dg') {
    if (kind === 'ram') {
      rect(g, x, y, w, h, K.kontur); rect(g, x + 1, y + 1, w - 2, h - 2, K.tra1);
      rect(g, x + 1, y + 1, w - 2, 1, K.tra0); rect(g, x + 1, y + h - 3, w - 2, 2, K.tra3);
      for (let i = x + 6; i < x + w - 6; i += 14) rect(g, i, y + 3, 1, h - 7, K.tra2);   // brädfogar
      return;
    }
    const a = kind === 'mork' ? K.pap2 : K.pap0, b = kind === 'mork' ? K.pap3 : K.pap1;
    rect(g, x + 1, y, w - 2, h, K.tra4); rect(g, x, y + 1, w, h - 2, K.tra4);
    rect(g, x + 1, y + 1, w - 2, h - 2, a); rect(g, x + 1, y + 1, w - 2, 1, K.vit); rect(g, x + 1, y + h - 2, w - 2, 1, b);
    if (w > 20 && h > 14) for (const [cx, cy] of [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]]) rect(g, cx, cy, 1, 1, K.pap3);
    return;
  }
  // Pixel Heroes
  if (kind === 'ram' || kind === 'mork') {
    rect(g, x, y, w, h, '#160c14'); rect(g, x + 1, y + 1, w - 2, h - 2, kind === 'mork' ? K.nat3 : K.nat2);
    dith(g, x + 2, y + Math.floor(h * 0.55), w - 4, Math.ceil(h * 0.45) - 2, K.nat3, 0.5);
    rect(g, x + 1, y + 1, w - 2, 1, K.nat1);
    rect(g, x + 2, y + 2, w - 4, 1, K.gul2); rect(g, x + 2, y + h - 3, w - 4, 1, K.gul3); rect(g, x + 2, y + 2, 1, h - 4, K.gul2); rect(g, x + w - 3, y + 2, 1, h - 4, K.gul3);
    for (const [cx, cy] of [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]]) rect(g, cx, cy, 1, 1, K.gul0);
    return;
  }
  rect(g, x + 1, y, w - 2, h, '#3a2622'); rect(g, x, y + 1, w, h - 2, '#3a2622');
  rect(g, x + 1, y + 1, w - 2, h - 2, K.pap0);
  g.fillStyle = K.pap1; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (A.hash(x + i, y + j, 7) < 0.12 + (j / h) * 0.25) g.fillRect(x + i, y + j, 1, 1);
  rect(g, x + 1, y + 1, w - 2, 1, K.vit); rect(g, x + 1, y + h - 2, w - 2, 1, K.pap2); rect(g, x + w - 2, y + 1, 1, h - 2, K.pap1);
}

// pratbubbla med spets mot (tx, ty)
export function bubbla(g, x, y, w, h, tx, ty) {
  panel(g, x, y, w, h, 'pap');
  const kant = S === 'dg' ? K.tra4 : '#3a2622', mitt = K.pap0;
  if (ty > y + h) { const bx = Math.max(x + 6, Math.min(x + w - 10, tx - 3)); for (let i = 0; i < 4; i++) { rect(g, bx + i, y + h - 1 + i, 7 - i * 2, 1, mitt); rect(g, bx + i - 1, y + h - 1 + i, 1, 1, kant); rect(g, bx + 7 - i, y + h - 1 + i, 1, 1, kant); } rect(g, bx + 3, y + h + 3, 1, 1, kant); }
  else if (ty < y) { const bx = Math.max(x + 6, Math.min(x + w - 10, tx - 3)); for (let i = 0; i < 4; i++) { rect(g, bx + i, y - i, 7 - i * 2, 1, mitt); rect(g, bx + i - 1, y - i, 1, 1, kant); rect(g, bx + 7 - i, y - i, 1, 1, kant); } rect(g, bx + 3, y - 4, 1, 1, kant); }
}

// ---------- knappar ----------
export function knapp(g, x, y, w, h, label, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const R = KNAPP[S][o.farg || 'gron'], tryckt = !!o.tryckt, av = !!o.av;
  const C = av ? KNAPP[S].gra : R, lapp = S === 'dg' ? 2 : 2, dy = tryckt ? lapp : 0;
  const kant = S === 'dg' ? K.kontur : '#160c14';
  // läpp
  rect(g, x + 1, y + dy, w - 2, h - dy, kant); rect(g, x, y + 1 + dy, w, h - 2 - dy, kant);
  if (!tryckt) rect(g, x + 1, y + h - lapp - 1, w - 2, lapp, C[3]);
  const ih = h - 2 - lapp;
  rect(g, x + 1, y + 1 + dy, w - 2, ih, C[1]);
  if (S === 'dg') { rect(g, x + 1, y + 1 + dy, w - 2, 1, C[0]); rect(g, x + 1, y + dy + ih, w - 2, 1, C[2]); rect(g, x + 1, y + 1 + dy, 1, ih, C[0]); }
  else {
    rect(g, x + 1, y + 1 + dy, w - 2, Math.ceil(ih * 0.45), C[0]); dith(g, x + 1, y + 1 + dy + Math.ceil(ih * 0.3), w - 2, Math.ceil(ih * 0.3), C[1], 0.5);
    rect(g, x + 1, y + dy + ih - 1, w - 2, 2, C[2]); rect(g, x + 2, y + 2 + dy, 1, 1, K.vit);
  }
  let ix = 0;
  const lw = label ? textW(label) : 0;
  if (o.ikon) { const ik = ikon(o.ikon); const tot = ik.w + (label ? 3 + lw : 0); ix = x + Math.round((w - tot) / 2); g.drawImage(ik.c, ix, y + dy + 1 + Math.round((ih - ik.h) / 2)); ix += ik.w + 3; }
  else ix = x + Math.round((w - lw) / 2);
  if (label) text(g, label, ix, y + dy + 1 + Math.round((ih - 7) / 2), { color: av ? '#d8d0c0' : o.farg === 'pap' ? K.ink : K.vit, shadow: o.farg === 'pap' ? null : (S === 'dg' ? C[3] : '#160c14') });
  if (o.prick) { rect(g, x + w - 6, y - 2, 6, 6, K.kontur); rect(g, x + w - 5, y - 1, 4, 4, K.rod1); rect(g, x + w - 5, y - 1, 2, 1, K.rod0); }
}

// mätare
export function matare(g, x, y, w, h, f, farg = 'gul') {
  const C = { gul: [K.gul0, K.gul1, K.gul2], gron: [K.gras0, K.gras1, K.gras3], bla: ['#b8d8ff', '#5a90dc', '#284a88'], rod: [K.rod0, K.rod1, K.rod2] }[farg];
  rect(g, x, y, w, h, S === 'dg' ? K.kontur : '#160c14'); rect(g, x + 1, y + 1, w - 2, h - 2, S === 'dg' ? K.tra3 : K.nat4);
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f)));
  if (fw > 0) { rect(g, x + 1, y + 1, fw, h - 2, C[1]); rect(g, x + 1, y + 1, fw, 1, C[0]); rect(g, x + 1, y + h - 2, fw, 1, C[2]); }
}
export { text, textW };
export const textFarg = () => (S === 'dg' ? K.ink : K.ink);
export const ljusText = () => K.vit;

// ---------- ikonerna (verktyg, mynt, maskiner) ----------
// Ritas med Form i enheter 16×16; Drömgården k=1 (platta toner, sel-out), Pixel Heroes k=1.25 (skulpterat).
const IK = new Map();
const IKONER = {
  hand(D) { D.part(); D.ell(8, 10, 5, 4.6, 0x7cc0e8); for (let i = 0; i < 4; i++) { D.part(); D.cap(4.6 + i * 2.3, 8, 4.4 + i * 2.5, 2.6 + Math.abs(i - 1.5) * 0.8, 1.2, 1.1, 0x7cc0e8); } D.part(); D.cap(3.5, 11, 1.6, 7.5, 1.3, 1.1, 0x7cc0e8); },
  lupp(D) { D.part(); D.cap(10, 10, 14.5, 14.5, 1.6, 1.8, 0x8a5a34); D.part(); D.ell(6.8, 6.8, 5.4, 5.4, 0x9aa4b0); D.part({ line: false }); D.ell(6.8, 6.8, 4, 4, 0xbfe8f8, { flat: 0.5 }); D.px(5, 5, 0xffffff); D.px(5, 6, 0xffffff); D.px(6, 5, 0xffffff); },
  stetoskop(D) { D.part(); D.kedja([[4, 1.5, 0.9], [4, 6, 1], [7, 10, 1], [10.5, 9, 1], [12, 6, 1]], 0x5a5a6a); D.part(); D.kedja([[9, 1.5, 0.9], [9, 5, 1], [7, 10, 1]], 0x5a5a6a); D.part(); D.ell(12, 6, 3, 3, 0xc8ccd8); D.part({ line: false }); D.ell(12, 6, 1.6, 1.6, 0x8a90a0); },
  termometer(D) { D.part(); D.cap(4, 12, 12, 3, 1.8, 1.6, 0xe8f0f8); D.part({ line: false }); D.cap(5, 11, 9, 6.5, 0.7, 0.7, 0xe84a4a); D.part(); D.ell(3.8, 12.2, 2.4, 2.4, 0xe84a4a); },
  rontgen(D) { D.part(); D.poly([[1.5, 2], [14.5, 2], [14.5, 14], [1.5, 14]], 0x3a5888, { l: 0.2 }); D.part({ line: false }); D.cap(5, 11, 11, 5, 1, 1, 0xe8f4ff); for (const [x, y] of [[4.6, 10.6], [5.6, 11.6], [10.6, 4.6], [11.6, 5.4]]) D.ell(x, y, 1.3, 1.3, 0xe8f4ff); },
  spruta(D) { D.part(); D.cap(3, 13, 11, 5, 2.2, 2.2, 0xe0ecf4); D.part({ line: false }); D.cap(5.5, 10.5, 9.2, 6.8, 1.2, 1.2, 0x7ad0f0); D.part(); D.cap(11, 5, 14.5, 1.5, 0.6, 0.5, 0xc0c8d4); D.part(); D.cap(1.5, 14.5, 3, 13, 1.5, 1.5, 0x5a90dc); },
  gips(D) { D.part(); D.ell(8, 9, 6, 5.5, 0xf4f0e6); D.part({ line: false }); D.ell(8, 9, 2.2, 2, 0xc8c0b0); D.part(); D.cap(13, 10, 15, 14, 1.4, 1.4, 0xf4f0e6); },
  klotang(D) { D.part(); D.cap(2, 14, 7, 8, 1.6, 1.3, 0xe85050); D.part(); D.cap(6, 15, 9.5, 9, 1.6, 1.3, 0xe85050); D.part(); D.cap(7.5, 8.5, 13.5, 2.5, 1.3, 0.7, 0xc8ccd8); D.part(); D.cap(9, 9, 14.5, 4, 1.3, 0.7, 0xb0b4c4); },
  pincett(D) { D.part(); D.cap(2, 14, 12, 2, 0.9, 0.6, 0xc8ccd8); D.part(); D.cap(4, 14.5, 13.8, 3.2, 0.9, 0.6, 0xb0b4c4); D.px(3, 13, 0x8a90a0); },
  salva(D) { D.part(); D.cap(3, 12, 11, 4, 2.6, 2.4, 0xf4f4ec); D.part({ line: false }); D.cap(5.5, 9.5, 8.5, 6.5, 1.2, 1.2, 0x5ab878); D.part(); D.cap(11.5, 3.5, 13.8, 1.4, 1.6, 1.4, 0xe85050); },
  fastingtang(D) { D.part(); D.cap(2, 14, 9, 7, 1.8, 1.6, 0x5ab878); D.part(); D.cap(9, 7, 13, 3, 1, 0.8, 0xc8ccd8); D.part(); D.cap(13, 3, 14.5, 4.5, 0.7, 0.7, 0xc8ccd8); },
  sprit(D) { D.part(); D.poly([[4, 6], [12, 6], [12, 15], [4, 15]], 0x8ad0f0, { l: 0.3 }); D.part(); D.poly([[6, 2], [10, 2], [10, 6], [6, 6]], 0xe8f0f8); D.part({ line: false }); D.poly([[5.5, 9], [10.5, 9], [10.5, 12], [5.5, 12]], 0xfff8ec, { l: 0.5, bev: 0 }); D.px(7, 10, 0xe85050); D.px(8, 10, 0xe85050); D.px(7.5, 11, 0xe85050); },
  bomull(D) { D.part(); D.cap(2, 14, 11, 5, 0.8, 0.8, 0xe8d8c0); D.part(); D.ell(12, 4, 2.8, 2.8, 0xfff8ec); D.part(); D.ell(3, 13, 2.4, 2.4, 0xfff8ec); },
  schampo(D) { D.part(); D.poly([[4, 5], [12, 5], [13, 15], [3, 15]], 0xf08ac0, { l: 0.35 }); D.part(); D.poly([[6.5, 1.5], [9.5, 1.5], [9.5, 5], [6.5, 5]], 0xfff8ec); D.part({ line: false }); D.ell(8, 10, 2.6, 2.6, 0xfff8ec, { flat: 0.5 }); D.part(); D.ell(13.5, 2.5, 1.6, 1.6, 0xc8f0ff); },
  dusch(D) { D.part(); D.cap(2, 2, 7, 4, 1, 1, 0xb0b4c4); D.part(); D.ell(9, 5.5, 4, 2.6, 0xc8ccd8, { rot: 0.4 }); for (const [x, y] of [[6, 10], [9, 11], [12, 10], [7.5, 14], [11, 14]]) { D.part({ line: false }); D.ell(x, y, 0.9, 1.3, 0x6cc4e4); } },
  handduk(D) { D.part(); D.poly([[2, 4], [14, 4], [14, 13], [2, 13]], 0xf2a0b0, { l: 0.35 }); D.part({ line: false }); D.poly([[2, 7], [14, 7], [14, 8.6], [2, 8.6]], 0xfff8ec, { l: 0.5, bev: 0 }); D.part({ line: false }); D.poly([[2, 10], [14, 10], [14, 11], [2, 11]], 0xfff8ec, { l: 0.5, bev: 0 }); },
  medicin(D) { D.part(); D.cap(3.5, 11.5, 8, 7, 3, 3, 0xe85050); D.part(); D.cap(8, 7, 12.5, 2.5, 3, 3, 0xfff8ec); },
  droppar(D) { D.part(); D.poly([[4, 7], [12, 7], [12, 15], [4, 15]], 0xa874d0, { l: 0.3 }); D.part(); D.cap(8, 7, 8, 2.5, 1.4, 0.8, 0xfff8ec); D.part(); D.ell(13.5, 3, 1.3, 1.8, 0x6cc4e4); },
  nal(D) { D.part(); D.cap(3, 13, 12.5, 3.5, 0.7, 0.5, 0xc8ccd8); D.part({ line: false }); D.kedja([[12, 4, 0.6], [14, 6, 0.6], [13, 10, 0.6], [10, 13, 0.6]], 0x5a6ad8); },
  forband(D) { D.part(); D.poly([[2, 5], [14, 5], [14, 11], [2, 11]], 0xe8c8a0, { l: 0.35 }); D.part({ line: false }); D.poly([[5.5, 6.5], [10.5, 6.5], [10.5, 9.5], [5.5, 9.5]], 0xfff8ec, { l: 0.5, bev: 0 }); },
  otoskop(D) { D.part(); D.cap(5, 14.5, 5, 7, 2, 2, 0x3a3a4a); D.part(); D.ell(6.5, 5.5, 3.2, 2.6, 0xc8ccd8); D.part(); D.cap(9, 5, 14, 3.5, 1.6, 0.7, 0xe8f0f8); D.px(6, 4.5, 0xfff0a0); },
  mynt(D) { D.part(); D.ell(8, 8.5, 6, 6, 0xf6d050); D.part({ line: false, shadow: false }); D.ell(8, 8.5, 3.6, 3.6, 0xe0b040, { flat: 0.4 }); D.px(6.5, 6.5, 0xfff8d0); D.px(7, 6, 0xfff8d0); },
  stjarna(D) { D.part(); const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3 : 7; p.push([8 + Math.cos(a) * r, 8.6 + Math.sin(a) * r]); } D.poly(p, 0xf6d050, { l: 0.4, bev: 0.35 }); },
  hjarta(D) { D.part(); D.ell(5.5, 6.5, 3.6, 3.4, 0xe85060); D.ell(10.5, 6.5, 3.6, 3.4, 0xe85060); D.poly([[2.2, 7.5], [13.8, 7.5], [8, 14.5]], 0xe85060, { l: 0.2, bev: 0 }); },
  bygg(D) { D.part(); D.cap(3, 13.5, 10, 6.5, 1.4, 1.4, 0x8a5a34); D.part(); D.poly([[8, 2.5], [14, 4.5], [12.5, 9.5], [7, 7.5]], 0xb0b4c4, { l: 0.4 }); },
  bok(D) { D.part(); D.poly([[2, 3], [14, 3], [14, 14], [2, 14]], 0x3d8a6a, { l: 0.3 }); D.part({ line: false }); D.poly([[4, 5], [12, 5], [12, 12], [4, 12]], 0xfff4dc, { l: 0.5, bev: 0.1 }); D.px(7, 8, 0xe85060); D.px(9, 8, 0xe85060); D.px(8, 9, 0xe85060); },
  pensel(D) { D.part(); D.cap(3, 13, 9, 7, 1.4, 1.2, 0xc98e52); D.part(); D.cap(9, 7, 13, 3, 2, 1.4, 0xa874d0); },
  kugge(D) { D.part(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; D.cap(8, 8, 8 + Math.cos(a) * 6.5, 8 + Math.sin(a) * 6.5, 1.4, 1.4, 0xb0b4c4); } D.part(); D.ell(8, 8, 4.8, 4.8, 0xb0b4c4); D.part({ line: false }); D.ell(8, 8, 1.8, 1.8, 0x6a7080, { flat: 0.6 }); },
  badkar(D) { D.part(); D.poly([[1.5, 7], [14.5, 7], [13, 14], [3, 14]], 0xf4f4ec, { l: 0.4 }); D.part({ line: false }); D.poly([[2.5, 7], [13.5, 7], [13.5, 8.5], [2.5, 8.5]], 0x6cc4e4, { l: 0.4, bev: 0 }); D.part(); D.cap(3, 7, 3, 3, 0.8, 0.8, 0xc8ccd8); D.part(); D.ell(6, 5, 1.6, 1.6, 0xfff8ec); D.ell(10, 4, 2, 2, 0xfff8ec); },
};
export const IKONNAMN = Object.keys(IKONER);
export function ikon(namn, stor = 1) {
  const key = S + namn + stor; let r = IK.get(key); if (r) return r;
  const k = (S === 'dg' ? 1 : 1.25) * stor, w = Math.ceil(16 * k) + 2, h = w;
  const F = Form(w, h), st = STIL[S];
  const D = {
    part: (o) => F.part(o),
    ell: (cx, cy, rx, ry, c, o = {}) => F.ell(cx * k + 1, cy * k + 1, Math.max(0.7, rx * k), Math.max(0.7, ry * k), st.ramp(c), { flat: st.flat, ...o }),
    cap: (x0, y0, x1, y1, r0, r1, c, o = {}) => F.cap(x0 * k + 1, y0 * k + 1, x1 * k + 1, y1 * k + 1, Math.max(0.6, r0 * k), Math.max(0.6, r1 * k), st.ramp(c), { ...o }),
    kedja: (pts, c, o) => F.kedja(pts.map(([x, y, r]) => [x * k + 1, y * k + 1, Math.max(0.6, r * k)]), st.ramp(c), o),
    poly: (pts, c, o = {}) => F.poly(pts.map(([x, y]) => [x * k + 1, y * k + 1]), st.ramp(c), { l: 0.45, bev: 0.3, ...o }),
    px: (x, y, c) => F.px(x * k + 1, y * k + 1, c),
  };
  try { (IKONER[namn] || IKONER.stjarna)(D); } catch (e) { console.warn('ikon', namn, e); }
  const P = F.bake(S === 'dg' ? { outline: false } : {}); if (S === 'dg') P.kontur();
  r = { c: P.canvas(), w, h }; IK.set(key, r); return r;
}
