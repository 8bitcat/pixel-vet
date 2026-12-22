// Gränssnittet och verktygsikonerna i Drömgården-stilen: pergament i träram, gröna och orange plattor med läpp,
// 4 platta toner och sel-out (Carl 2026-12-19 valde Drömgården för de nya spelen).
import './kit.js';
import { Form } from './form.js';
import { STIL } from './djur.js';
import { text, textW } from './font.js';
const A = window.ARK, hex = A.css;

const S = 'dg';

// ---------- färger ----------
export const K = {
  kontur: '#2a1c1e', ink: '#3a2622', ink2: '#6a4a38', vit: '#fff8ec', vit1: '#f0e4cc',
  pap0: '#fff4dc', pap1: '#f2e0b8', pap2: '#e0c890', pap3: '#c8a468', pap4: '#9c7a48',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  gul0: '#fff0a0', gul1: '#f6d050', gul2: '#d8a030', gul3: '#a87020',
  rod0: '#ff9a84', rod1: '#e8604c', rod2: '#c23e3a',
  gras0: '#a8d65a', gras1: '#86c04a', gras2: '#67a63e', gras3: '#4c8a36', gras4: '#386c2e',
  kri0: '#9ad4cc', kri1: '#6cb8b0', kri2: '#4f9d9a', kri3: '#36706e',
  vat0: '#a8e4f0', vat1: '#6cc4e4', vat2: '#3e9ad0',
};
// knappfärger: [ljus, bas, skugga, läpp/mörk]
const KNAPP = {
  dg: { gron: ['#a8d65a', '#86c04a', '#67a63e', '#386c2e'], orange: ['#ffc070', '#f0943c', '#d9662b', '#9a4020'], bla: ['#b8d8ff', '#5a90dc', '#3d6cb8', '#284a88'], gra: ['#d8d0c0', '#b0a898', '#8a8278', '#645e58'], pap: ['#fff8ec', '#f2e0b8', '#e0c890', '#9c7a48'], rod: ['#ff9c84', '#e8604c', '#c23e3a', '#8c2636'] },
};

// ---------- små ritverktyg ----------
export function rect(g, x, y, w, h, c) { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

// ---------- paneler ----------
// kind: 'pap' (textruta) | 'ram' (huvudram/band) | 'mork' (låst) | 'bubbla'
// Trä med ådring, mässingsspik och skuggad underkant, pergament med rundade hörn. Varje storlek byggs en gång och sparas.
const PC = new Map();
export function panel(g, x, y, w, h, kind = 'pap') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w < 3 || h < 3) return;
  const key = kind + w + 'x' + h; let c = PC.get(key);
  if (!c) { if (PC.size > 160) PC.clear(); c = byggPanel(w, h, kind); PC.set(key, c); }
  g.drawImage(c, x, y);
}
function byggPanel(w, h, kind) {
  const P = A.Pix(w, h), n = (c) => parseInt(c.slice(1), 16), horn = (i, j) => { const a2 = Math.min(i, w - 1 - i), b2 = Math.min(j, h - 1 - j); return a2 + b2; };
  if (kind === 'ram') {
    const T = [0xeabc7c, 0xd39a5c, 0xc48848, 0xb0743a, 0x8c5630, 0x5e3620], bh = h > 30 ? 13 : h;   // liggande brädor
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = horn(i, j); if (k < 1) continue;
      if (i === 0 || j === 0 || i === w - 1 || j === h - 1 || k === 1) { P.px(i, j, 0x4a2a1e); continue; }
      const rad = Math.floor(j / bh), y = j % bh, m = A.hash(rad, 3, w) * 0.5; let c = A.mix(T[2], T[1], m);
      const q = A.hash(Math.floor((i + rad * 13) / 9), j, 7); if (q > (h > 60 ? 0.92 : 0.84)) c = A.mix(c, T[3], h > 60 ? 0.6 : 1); else if (q < 0.05) c = T[1];
      if (h > 30 && rad && y === 0) c = T[4]; else if (h > 30 && rad && y === 1) c = T[0];
      if (j === 1) c = T[0]; else if (i === 1) c = T[1]; else if (j === h - 2) c = T[5]; else if (j === h - 3) c = T[4]; else if (i === w - 2) c = T[4];
      P.px(i, j, c);
    }
    if (w > 40 && h > 14) for (const [i, j] of [[3, 3], [w - 5, 3], [3, h - 6], [w - 5, h - 6]]) { P.rect(i, j, 2, 2, 0xd8a030); P.px(i, j, 0xfff0a0); P.px(i + 1, j + 1, 0x8a5a20); }
    return P.canvas();
  }
  const mork = kind === 'mork', bas = n(mork ? K.pap2 : K.pap0), ljus = n(mork ? K.pap1 : K.vit), sk = n(mork ? K.pap3 : K.pap1), sk2 = n(mork ? K.pap4 : K.pap2), kant = n(K.tra4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = horn(i, j); if (k < 1) continue;
    let c = bas; if (i === 0 || j === 0 || i === w - 1 || j === h - 1 || k === 1) c = kant; else if (j === h - 2) c = sk2; else if (j === 1 || i === 1) c = ljus; else if (j === h - 3 || i === w - 2) c = sk;
    P.px(i, j, c);
  }
  // hörnprydnader på de större rutorna
  if (w > 40 && h > 30) for (const [i, j, dx, dy] of [[3, 3, 1, 1], [w - 4, 3, -1, 1], [3, h - 5, 1, -1], [w - 4, h - 5, -1, -1]]) { const c = n(K.pap3); P.px(i, j, c); P.px(i + dx, j, c); P.px(i + dx * 2, j, c); P.px(i, j + dy, c); P.px(i, j + dy * 2, c); }
  return P.canvas();
}

// pratbubbla med spets mot (tx, ty)
export function bubbla(g, x, y, w, h, tx, ty) {
  panel(g, x, y, w, h, 'pap');
  const kant = K.tra4, mitt = K.pap0;
  if (ty > y + h) { const bx = Math.max(x + 6, Math.min(x + w - 10, tx - 3)); for (let i = 0; i < 4; i++) { rect(g, bx + i, y + h - 1 + i, 7 - i * 2, 1, mitt); rect(g, bx + i - 1, y + h - 1 + i, 1, 1, kant); rect(g, bx + 7 - i, y + h - 1 + i, 1, 1, kant); } rect(g, bx + 3, y + h + 3, 1, 1, kant); }
  else if (ty < y) { const bx = Math.max(x + 6, Math.min(x + w - 10, tx - 3)); for (let i = 0; i < 4; i++) { rect(g, bx + i, y - i, 7 - i * 2, 1, mitt); rect(g, bx + i - 1, y - i, 1, 1, kant); rect(g, bx + 7 - i, y - i, 1, 1, kant); } rect(g, bx + 3, y - 4, 1, 1, kant); }
}

// ---------- knappar ----------
export function knapp(g, x, y, w, h, label, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const R = KNAPP[S][o.farg || 'gron'], tryckt = !!o.tryckt, av = !!o.av;
  const C = av ? KNAPP[S].gra : R, lapp = 2, dy = tryckt ? lapp : 0;
  const kant = K.kontur;
  // rundade hörn, blank överkant, läpp nertill
  const ih = h - 2 - lapp, py = y + dy;
  rect(g, x + 2, py, w - 4, h - dy, kant); rect(g, x + 1, py + 1, w - 2, h - 2 - dy, kant); rect(g, x, py + 2, w, h - 4 - dy, kant);
  if (!tryckt) { rect(g, x + 2, y + h - lapp - 1, w - 4, lapp, C[3]); rect(g, x + 1, y + h - lapp - 2, w - 2, 2, C[3]); }
  rect(g, x + 2, py + 1, w - 4, ih, C[1]); rect(g, x + 1, py + 2, w - 2, ih - 2, C[1]);
  rect(g, x + 2, py + 1, w - 4, 1, C[0]); rect(g, x + 1, py + 2, 1, ih - 3, C[0]);
  rect(g, x + 2, py + ih - 1, w - 4, 2, C[2]); rect(g, x + w - 2, py + 2, 1, ih - 3, C[2]);
  if (h > 16) { rect(g, x + 3, py + 3, 3, 1, C[0]); rect(g, x + 3, py + 4, 1, 2, C[0]); rect(g, x + 7, py + 3, 1, 1, C[0]); }
  let ix = 0;
  const lw = label ? textW(label) : 0;
  if (o.ikon) { const ik = ikon(o.ikon); const tot = ik.w + (label ? 3 + lw : 0); ix = x + Math.round((w - tot) / 2); g.drawImage(ik.c, ix, y + dy + 1 + Math.round((ih - ik.h) / 2)); ix += ik.w + 3; }
  else ix = x + Math.round((w - lw) / 2);
  if (label) text(g, label, ix, y + dy + 1 + Math.round((ih - 7) / 2), { color: av ? '#d8d0c0' : o.farg === 'pap' ? K.ink : K.vit, shadow: o.farg === 'pap' ? null : C[3] });
  if (o.prick) { rect(g, x + w - 6, y - 2, 6, 6, K.kontur); rect(g, x + w - 5, y - 1, 4, 4, K.rod1); rect(g, x + w - 5, y - 1, 2, 1, K.rod0); }
}

// mätare
export function matare(g, x, y, w, h, f, farg = 'gul') {
  const C = { gul: [K.gul0, K.gul1, K.gul2], gron: [K.gras0, K.gras1, K.gras3], bla: ['#b8d8ff', '#5a90dc', '#284a88'], rod: [K.rod0, K.rod1, K.rod2] }[farg];
  rect(g, x + 1, y, w - 2, h, K.kontur); rect(g, x, y + 1, w, h - 2, K.kontur); rect(g, x + 1, y + 1, w - 2, h - 2, '#6a4230'); if (h > 3) rect(g, x + 1, y + 1, w - 2, 1, '#4e2e24');
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f)));
  if (fw > 0) { rect(g, x + 1, y + 1, fw, h - 2, C[1]); rect(g, x + 1, y + 1, fw, 1, C[0]); if (h > 3) rect(g, x + 1, y + h - 2, fw, 1, C[2]); if (h > 4 && fw > 4) rect(g, x + 2, y + 1, 2, 1, K.vit); }
}
export { text, textW };
export const textFarg = () => K.ink;
export const ljusText = () => K.vit;

// ---------- ikonerna (verktyg, mynt, maskiner) ----------
// Ritas med Form i enheter 16×16 med platta toner och sel-out, och visas ×2 som allt annat.
const IK = new Map();
const IKONER = {
  hand(D) { D.part(); D.cap(3.4, 11.5, 1.8, 8, 1.5, 1.3, 0x5ab0e0); for (let i = 0; i < 4; i++) { D.part(); D.cap(5.2 + i * 2.3, 9.5, 4.8 + i * 2.6, 2.8 + Math.abs(i - 1.4) * 0.9, 1.3, 1.2, 0x5ab0e0); } D.part({ line: false }); D.ell(8.4, 10.6, 4.9, 3.8, 0x5ab0e0); D.part(); D.poly([[5, 13], [12, 13], [12, 15.6], [5, 15.6]], 0xf4f8fc); },
  lupp(D) { D.part(); D.cap(10.5, 10.5, 14.2, 14.2, 1.7, 1.9, 0xa8602c); D.part(); D.ell(6.8, 6.8, 6, 6, 0xd8a83c); D.part(); D.ell(6.8, 6.8, 4.3, 4.3, 0xa8e0f4, { flat: 0.6 }); for (const [x, y] of [[4.6, 6], [4.6, 5], [5.4, 4.4], [6.4, 4], [9, 9]]) D.px(x, y, 0xffffff); },
  stetoskop(D) { D.part(); D.kedja([[4, 1.5, 0.9], [4, 6, 1], [7, 10, 1], [10.5, 9, 1], [12, 6, 1]], 0x5a5a6a); D.part(); D.kedja([[9, 1.5, 0.9], [9, 5, 1], [7, 10, 1]], 0x5a5a6a); D.part(); D.ell(12, 6, 3, 3, 0xc8ccd8); D.part({ line: false }); D.ell(12, 6, 1.6, 1.6, 0x8a90a0); },
  termometer(D) { D.part(); D.cap(4, 12, 12, 3, 1.8, 1.6, 0xe8f0f8); D.part({ line: false }); D.cap(5, 11, 9, 6.5, 0.7, 0.7, 0xe84a4a); D.part(); D.ell(3.8, 12.2, 2.4, 2.4, 0xe84a4a); },
  rontgen(D) { D.part(); D.poly([[1.5, 2], [14.5, 2], [14.5, 14], [1.5, 14]], 0x3a5888, { l: 0.2 }); D.part({ line: false }); D.cap(5, 11, 11, 5, 1, 1, 0xe8f4ff); for (const [x, y] of [[4.6, 10.6], [5.6, 11.6], [10.6, 4.6], [11.6, 5.4]]) D.ell(x, y, 1.3, 1.3, 0xe8f4ff); },
  spruta(D) { D.part(); D.cap(11, 5, 15, 1, 0.6, 0.5, 0xc0c8d4); D.part(); D.cap(4.4, 11.6, 10.6, 5.4, 2.5, 2.5, 0xe4f0f8); D.part({ line: false, shadow: false }); D.cap(6.6, 9.4, 10.2, 5.8, 1.5, 1.5, 0x4cc0e8); D.part({ line: false, shadow: false }); D.cap(4.8, 11.2, 5.4, 10.6, 1.6, 1.6, 0x4a4450); D.part(); D.cap(1.6, 14.4, 3.6, 12.4, 0.8, 0.8, 0x8a94a4); D.part(); D.cap(0.8, 12.8, 3.2, 15.2, 0.9, 0.9, 0x5a90dc); },
  gips(D) { D.part(); D.poly([[8, 11.5], [15.5, 12], [15.5, 15.4], [7, 15]], 0xf4ecdc, { l: 0.2 }); D.part(); D.ell(7.4, 8, 6.4, 6.4, 0xf8f2e6); D.part({ line: false, shadow: false }); D.ell(7.4, 8, 4.5, 4.5, 0xc8b8a0, { flat: 0.8 }); D.part({ line: false, shadow: false }); D.ell(7.4, 8, 3.6, 3.6, 0xf8f2e6, { flat: 0.6 }); D.part({ line: false, shadow: false }); D.ell(7.4, 8, 1.6, 1.6, 0x8a6a54, { flat: 0.8 }); },
  klotang(D) { D.part(); D.cap(2, 14, 7, 8, 1.6, 1.3, 0xe85050); D.part(); D.cap(6, 15, 9.5, 9, 1.6, 1.3, 0xe85050); D.part(); D.cap(7.5, 8.5, 13.5, 2.5, 1.3, 0.7, 0xc8ccd8); D.part(); D.cap(9, 9, 14.5, 4, 1.3, 0.7, 0xb0b4c4); },
  pincett(D) { D.part(); D.cap(2, 14, 12, 2, 0.9, 0.6, 0xc8ccd8); D.part(); D.cap(4, 14.5, 13.8, 3.2, 0.9, 0.6, 0xb0b4c4); D.px(3, 13, 0x8a90a0); },
  salva(D) { D.part(); D.cap(3, 12, 11, 4, 2.6, 2.4, 0xf4f4ec); D.part({ line: false }); D.cap(5.5, 9.5, 8.5, 6.5, 1.2, 1.2, 0x5ab878); D.part(); D.cap(11.5, 3.5, 13.8, 1.4, 1.6, 1.4, 0xe85050); },
  fastingtang(D) { D.part(); D.cap(2, 14, 9, 7, 1.8, 1.6, 0x5ab878); D.part(); D.cap(9, 7, 13, 3, 1, 0.8, 0xc8ccd8); D.part(); D.cap(13, 3, 14.5, 4.5, 0.7, 0.7, 0xc8ccd8); },
  sprit(D) { D.part(); D.poly([[4, 6], [12, 6], [12, 15], [4, 15]], 0x8ad0f0, { l: 0.3 }); D.part(); D.poly([[6, 2], [10, 2], [10, 6], [6, 6]], 0xe8f0f8); D.part({ line: false }); D.poly([[5.5, 9], [10.5, 9], [10.5, 12], [5.5, 12]], 0xfff8ec, { l: 0.5, bev: 0 }); D.px(7, 10, 0xe85050); D.px(8, 10, 0xe85050); D.px(7.5, 11, 0xe85050); },
  bomull(D) { D.part(); D.cap(2, 14, 11, 5, 0.8, 0.8, 0xe8d8c0); D.part(); D.ell(12, 4, 2.8, 2.8, 0xfff8ec); D.part(); D.ell(3, 13, 2.4, 2.4, 0xfff8ec); },
  schampo(D) { D.part(); D.poly([[4, 5], [12, 5], [13, 15], [3, 15]], 0xf08ac0, { l: 0.35 }); D.part(); D.poly([[6.5, 1.5], [9.5, 1.5], [9.5, 5], [6.5, 5]], 0xfff8ec); D.part({ line: false }); D.ell(8, 10, 2.6, 2.6, 0xfff8ec, { flat: 0.5 }); D.part(); D.ell(13.5, 2.5, 1.6, 1.6, 0xc8f0ff); },
  dusch(D) { D.part(); D.cap(8, 0.8, 8, 4, 1.2, 1.2, 0xb4bcc8); D.part(); D.ell(8, 5.4, 6.6, 2.7, 0xc4ccd8); D.part({ line: false }); D.poly([[2, 6.4], [14, 6.4], [13, 8], [3, 8]], 0x8a94a4, { bev: 0 }); for (const [x, y] of [[3, 10.5], [8, 11], [13, 10.5], [5.5, 13.5], [10.5, 13.5]]) { D.part({ line: false }); D.ell(x, y, 0.9, 1.5, 0x4cb4e4); } },
  handduk(D) { D.part(); D.poly([[2, 3], [14, 3], [14, 14], [2, 14]], 0xf29cb0); D.part({ line: false, shadow: false }); for (const y of [6, 9]) D.poly([[2, y], [14, y], [14, y + 1.4], [2, y + 1.4]], 0xfff4ec, { bev: 0 }); for (let i = 2; i < 14; i += 2) D.px(i, 13.6, 0xfff4ec); D.part(); D.poly([[1.2, 1.6], [14.8, 1.6], [14.8, 4], [1.2, 4]], 0xc98e52); },
  medicin(D) { D.part(); D.cap(3.5, 11.5, 8, 7, 3, 3, 0xe85050); D.part(); D.cap(8, 7, 12.5, 2.5, 3, 3, 0xfff8ec); },
  droppar(D) { D.part(); D.poly([[4, 7], [12, 7], [12, 15], [4, 15]], 0xa874d0, { l: 0.3 }); D.part(); D.cap(8, 7, 8, 2.5, 1.4, 0.8, 0xfff8ec); D.part(); D.ell(13.5, 3, 1.3, 1.8, 0x6cc4e4); },
  nal(D) { D.part(); D.cap(3, 13, 12.5, 3.5, 0.7, 0.5, 0xc8ccd8); D.part({ line: false }); D.kedja([[12, 4, 0.6], [14, 6, 0.6], [13, 10, 0.6], [10, 13, 0.6]], 0x5a6ad8); },
  ultraljud(D) { D.part(); D.poly([[1.5, 2], [14.5, 2], [14.5, 10.5], [1.5, 10.5]], 0x9aa4b0, { l: 0.3 }); D.part({ line: false }); D.poly([[3.5, 3.8], [12.5, 3.8], [12.5, 8.8], [3.5, 8.8]], 0x1e2a3a, { l: 0.5, bev: 0 }); for (let i = 0; i < 8; i++) D.px(4.2 + i, 6.3 + Math.round(Math.sin(i * 1.3) * 1.2), 0x8ad0f0); D.part(); D.cap(8, 11, 8, 14.5, 1.3, 2, 0xc8ccd8); },
  fil(D) { D.part(); D.cap(3, 13.5, 6, 10.5, 1.6, 1.6, 0xe86a8a); D.part(); D.cap(6, 10.5, 13, 3.5, 1.4, 1.1, 0xc8ccd8); D.part({ line: false }); for (const [x, y] of [[8, 9], [10, 7], [12, 5]]) D.px(x, y, 0x8a90a0); },
  forband(D) { D.part(); D.cap(3.6, 11.6, 12.4, 4.4, 3.1, 3.1, 0xf0b884); D.part({ line: false, shadow: false }); D.poly([[5.4, 7], [8.4, 4.6], [10.8, 8.6], [7.8, 11.2]], 0xfff4e0, { bev: 0.1 }); for (const [x, y] of [[3, 11], [4.4, 12.6], [12.8, 5], [11.4, 3.6], [2.8, 12.6], [13, 3.4]]) D.px(x, y, 0xb87848); },
  otoskop(D) { D.part(); D.cap(5, 14.5, 5, 7, 2, 2, 0x3a3a4a); D.part(); D.ell(6.5, 5.5, 3.2, 2.6, 0xc8ccd8); D.part(); D.cap(9, 5, 14, 3.5, 1.6, 0.7, 0xe8f0f8); D.px(6, 4.5, 0xfff0a0); },
  mynt(D) { D.part(); D.ell(8, 8.2, 6.4, 6.4, 0xf2c040); D.part({ line: false, shadow: false }); D.ell(8, 8.2, 4.6, 4.6, 0xc8902c, { flat: 0.8 }); D.part({ line: false, shadow: false }); D.ell(8, 8.4, 4, 4, 0xf6cc50, { flat: 0.5 }); for (let y = 6; y < 11; y++) { D.px(7, y, 0xfff0a0); D.px(8, y, 0xf6cc50); D.px(9, y, 0xa87020); } D.px(4, 5, 0xfffbe0); D.px(5, 4, 0xfffbe0); },
  stjarna(D) { D.part(); const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3 : 7; p.push([8 + Math.cos(a) * r, 8.6 + Math.sin(a) * r]); } D.poly(p, 0xf6d050, { l: 0.4, bev: 0.35 }); },
  hjarta(D) { D.part(); D.ell(5.5, 6.5, 3.6, 3.4, 0xe85060); D.ell(10.5, 6.5, 3.6, 3.4, 0xe85060); D.poly([[2.2, 7.5], [13.8, 7.5], [8, 14.5]], 0xe85060, { l: 0.2, bev: 0 }); },
  bygg(D) { D.part(); D.cap(3, 14, 9.5, 7, 1.5, 1.4, 0xb8743a); D.part(); D.cap(6.6, 3.4, 12.8, 9.6, 2.3, 2.3, 0xb4bcc8); D.part({ line: false }); D.cap(12.2, 9, 13.4, 10.2, 2.7, 2.7, 0x8a94a4); },
  bok(D) { D.part(); D.poly([[2, 1.6], [14, 1.6], [14, 14.6], [2, 14.6]], 0x3f9a74); D.part({ line: false, shadow: false }); D.poly([[2, 1.6], [4.4, 1.6], [4.4, 14.6], [2, 14.6]], 0x2a6e54, { bev: 0.1 }); D.part({ line: false, shadow: false }); D.poly([[4, 13], [14, 13], [14, 14.2], [4, 14.2]], 0xfff4dc, { bev: 0 }); for (const [x, y] of [[8, 8], [9, 8], [10, 8], [7, 9], [8, 9], [9, 9], [10, 9], [11, 9], [8, 10], [10, 10], [6.5, 6.4], [8, 5], [10, 5], [11.5, 6.4]]) D.px(x, y, 0xfff0c0); },
  // s6: skötseln efter behandlingen
  borste(D) { D.part(); D.cap(2, 14, 6.4, 9.6, 1.6, 1.5, 0xc98e52); D.part(); for (let i = 0; i < 5; i++) D.cap(7.4 + i * 1.5, 8 + i * -0.2, 9 + i * 1.5, 12 - i * 0.3, 0.6, 0.5, 0xfff4dc); D.part(); D.cap(6.6, 8.4, 13, 5, 2.4, 2.4, 0x5a90dc); },
  godis(D) { D.part(); D.cap(4.5, 8, 11.5, 8, 1.6, 1.6, 0xe8c890); for (const [x, y] of [[3.6, 6.3], [3.6, 9.7], [12.4, 6.3], [12.4, 9.7]]) D.ell(x, y, 1.9, 1.9, 0xe8c890); },
  boll(D) { D.part(); D.ell(8, 8.2, 6.2, 6.2, 0xe8504c); D.part({ line: false, shadow: false }); D.kedja([[2.6, 6.4, 1], [7.5, 8.6, 1.1], [13.2, 11.2, 1]], 0xfff8ec); for (const [x, y] of [[5, 4.4], [6, 3.8], [4.4, 5.2]]) D.px(x, y, 0xffd8d0); },
  // p3: djurpaketen
  lada(D) { D.part(); D.poly([[2, 7], [8, 2.5], [14, 7], [14, 14.5], [2, 14.5]], 0xd8504a, { l: 0.4 }); D.part({ line: false }); D.poly([[6, 9], [10, 9], [10, 14.5], [6, 14.5]], 0xfff8ec, { l: 0.5, bev: 0.1 }); D.px(8, 11.5, 0xd8504a); D.px(7, 10.5, 0xd8504a); D.px(9, 12.5, 0xd8504a); },
  skog(D) { D.part(); D.cap(8, 15, 8, 11, 1.2, 1.2, 0x8a5a34); D.part(); D.ell(8, 7.5, 5.6, 5.4, 0x5ab878); D.part({ line: false }); D.ell(6.2, 6, 1.8, 1.6, 0x8ad89a, { flat: 0.5 }); D.px(10, 9, 0xe8604c); },
  // s5: rummen och operationen
  sang(D) { D.part(); D.poly([[1.5, 4], [4, 4], [4, 14.5], [1.5, 14.5]], 0xc98e52, { l: 0.4 }); D.part(); D.poly([[4, 9], [14.5, 9], [14.5, 12.5], [4, 12.5]], 0xfff8ec, { l: 0.4 }); D.part(); D.poly([[8, 7.5], [14.5, 7.5], [14.5, 11], [8, 11]], 0x7a9ad0, { l: 0.4 }); D.part(); D.ell(6, 7.6, 2, 1.5, 0xfff8ec); D.part({ line: false }); D.poly([[13, 12.5], [14.5, 12.5], [14.5, 14.5], [13, 14.5]], 0xc98e52); },
  oplampa(D) { D.part(); D.cap(8, 1, 8, 5, 0.8, 0.8, 0x8a90a0); D.part(); D.ell(8, 8, 6.5, 3.6, 0xc8ccd8, { flat: 0.3 }); D.part({ line: false }); for (const x of [4.5, 8, 11.5]) D.ell(x, 9, 1.4, 1.1, 0xfff0a0); for (const [x, y] of [[3, 14], [8, 15], [13, 14]]) D.px(x, y, 0xfff0a0); },
  skalpell(D) { D.part(); D.cap(2.5, 13.5, 8, 8, 1.3, 1.3, 0x5ab878); D.part(); D.poly([[8, 8], [13.5, 2], [14.5, 3], [10, 9.5]], 0xd8dce8, { l: 0.5 }); },
  pensel(D) { D.part(); D.cap(3, 13, 9, 7, 1.4, 1.2, 0xc98e52); D.part(); D.cap(9, 7, 13, 3, 2, 1.4, 0xa874d0); },
  // Butikens inredning: samma färger som i väntrummet (rum.js).
  matta(D) { D.part(); D.poly([[1.5, 6], [14.5, 6], [14.5, 12.5], [1.5, 12.5]], 0xf2a06c, { l: 0.4, bev: 0.15 }); D.part({ line: false }); for (const x of [3.5, 7.5, 11.5]) D.poly([[x, 7.5], [x + 2, 7.5], [x + 2, 9.5], [x, 9.5]], 0xe8604c, { l: 0.5, bev: 0 }); for (const x of [5.5, 9.5]) D.poly([[x, 9.5], [x + 2, 9.5], [x + 2, 11.5], [x, 11.5]], 0xe8604c, { l: 0.5, bev: 0 }); },
  soffa(D) { D.part(); D.poly([[2.5, 4], [13.5, 4], [13.5, 9], [2.5, 9]], 0x5a7ac0, { l: 0.4 }); D.part(); D.poly([[2.5, 8.5], [13.5, 8.5], [13.5, 12], [2.5, 12]], 0x7a9ad0, { l: 0.4 }); D.part(); D.cap(2, 7.5, 2, 12, 1.5, 1.5, 0x5a7ac0); D.part(); D.cap(14, 7.5, 14, 12, 1.5, 1.5, 0x5a7ac0); D.part(); D.cap(3.5, 12.5, 3.5, 14, 0.7, 0.7, 0x8a5a34); D.part(); D.cap(12.5, 12.5, 12.5, 14, 0.7, 0.7, 0x8a5a34); },
  akvarium(D) { D.part(); D.poly([[1.5, 3.5], [14.5, 3.5], [14.5, 13.5], [1.5, 13.5]], 0x5a6070, { l: 0.3 }); D.part({ line: false }); D.poly([[2.6, 4.6], [13.4, 4.6], [13.4, 12.4], [2.6, 12.4]], 0x6cc4e4, { l: 0.45, bev: 0.1 }); D.part({ line: false }); D.ell(7.5, 8, 2.4, 1.6, 0xf0843c); D.poly([[9.5, 8], [11.6, 6.4], [11.6, 9.6]], 0xf0843c, { l: 0.4, bev: 0 }); D.px(6.4, 7.4, 0x2a1c1e); D.part({ line: false }); D.cap(4, 12.4, 4, 9, 0.6, 0.5, 0x5ab878); D.part({ line: false }); D.ell(11.5, 5.8, 0.7, 0.7, 0xfff8ec); },
  kugge(D) { D.part(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; D.cap(8, 8, 8 + Math.cos(a) * 6.5, 8 + Math.sin(a) * 6.5, 1.4, 1.4, 0xb0b4c4); } D.part(); D.ell(8, 8, 4.8, 4.8, 0xb0b4c4); D.part({ line: false }); D.ell(8, 8, 1.8, 1.8, 0x6a7080, { flat: 0.6 }); },
  gava(D) { D.part(); D.poly([[2.5, 7.5], [13.5, 7.5], [13.5, 14.5], [2.5, 14.5]], 0xe85060, { l: 0.4 }); D.part(); D.poly([[1.5, 4.8], [14.5, 4.8], [14.5, 8], [1.5, 8]], 0xf27484, { l: 0.4 }); D.part({ line: false }); D.poly([[7, 4.8], [9, 4.8], [9, 14.5], [7, 14.5]], 0xf6d050, { l: 0.5, bev: 0 }); D.part(); D.ell(5.8, 3.4, 2.2, 1.5, 0xf6d050); D.ell(10.2, 3.4, 2.2, 1.5, 0xf6d050); },
  badkar(D) { D.part(); D.poly([[1.5, 7], [14.5, 7], [13, 14], [3, 14]], 0xf4f4ec, { l: 0.4 }); D.part({ line: false }); D.poly([[2.5, 7], [13.5, 7], [13.5, 8.5], [2.5, 8.5]], 0x6cc4e4, { l: 0.4, bev: 0 }); D.part(); D.cap(3, 7, 3, 3, 0.8, 0.8, 0xc8ccd8); D.part(); D.ell(6, 5, 1.6, 1.6, 0xfff8ec); D.ell(10, 4, 2, 2, 0xfff8ec); },
};
export const IKONNAMN = Object.keys(IKONER);
// Tunna saker ritas punkt för punkt, så att de går att känna igen: stetoskopet och nålen med tråd
const IKPIX = {
  stetoskop: { C: { o: 0x3d6cb8, O: 0x7aa8ec, g: 0xb4bcc8, G: 0x8a94a4, w: 0xffffff, k: 0xe8d8b0, d: 0x646e80 }, r: ['..kk......kk....', '..Oo......oo....', '..O........o....', '..O........o....', '..O........o....', '..Oo......oo....', '...Oo....oo.....', '....OOoooo......', '......Oo........', '......Oo........', '......Oo..gggg..', '......Oo.gwwggG.', '......Oo.gwgggG.', '.......OoogggGd.', '........ooGGGd..', '..........ddd...'] },
  nal: { C: { b: 0xe8604c, B: 0xff9a84, g: 0xc4ccd8, w: 0xffffff, d: 0x8a94a4 }, r: ['..............w.', '.............wg.', '............wg..', '...........wg...', '..........wgd...', '.........wgd....', '..BBb...wgd.....', '.B...b.wgd......', 'B.....wgd.......', 'B....w.d........', 'B...w.gd........', '.bbbbbd.........', '...wgd.b........', '........b.......', '.......b........', '...bbbb.........'] },
};
// Hjärtat ritas punkt för punkt: med Form blev det fasetterat och såg ut som en rubin (apprapporten 19 dec).
// 1 = ljus, 2 = bas, 3 = skugga; sel-out runt om.
const HJARTA = [
  '.222...222.',
  '21122.22223',
  '21222222223',
  '22222222223',
  '22222222233',
  '.222222233.',
  '..2222233..',
  '...22233...',
  '....223....',
  '.....3.....',
];
function hjarta() {
  const w = 13, h = 12, P = A.Pix(w, h), C = { 1: 0xffb0b8, 2: 0xe85060, 3: 0xb83048 };
  HJARTA.forEach((rad, y) => [...rad].forEach((t, x) => { if (C[t]) P.px(x + 1, y + 1, C[t]); }));
  P.kontur();
  return { c: P.canvas(), w, h };
}
export function ikon(namn, stor = 1) {
  const key = S + namn + stor; let r = IK.get(key); if (r) return r;
  if (namn === 'hjarta' && stor === 1) { r = hjarta(); IK.set(key, r); return r; }
  if (IKPIX[namn] && stor === 1) { const d = IKPIX[namn], P = A.Pix(18, 18); d.r.forEach((rad, y) => [...rad].forEach((t, x) => { if (d.C[t] != null) P.px(x + 1, y + 1, d.C[t]); })); P.kontur(); r = { c: P.canvas(), w: 18, h: 18 }; IK.set(key, r); return r; }
  const k = stor, w = Math.ceil(16 * k) + 2, h = w;
  const F = Form(w, h), st = STIL[S];
  const D = {
    part: (o) => F.part(o),
    ell: (cx, cy, rx, ry, c, o = {}) => F.ell(cx * k + 1, cy * k + 1, Math.max(0.7, rx * k), Math.max(0.7, ry * k), st.ramp(c), { flat: st.flat, dl: -0.12, ...o }),
    cap: (x0, y0, x1, y1, r0, r1, c, o = {}) => F.cap(x0 * k + 1, y0 * k + 1, x1 * k + 1, y1 * k + 1, Math.max(0.6, r0 * k), Math.max(0.6, r1 * k), st.ramp(c), { dl: -0.12, ...o }),
    kedja: (pts, c, o) => F.kedja(pts.map(([x, y, r]) => [x * k + 1, y * k + 1, Math.max(0.6, r * k)]), st.ramp(c), o),
    poly: (pts, c, o = {}) => F.poly(pts.map(([x, y]) => [x * k + 1, y * k + 1]), st.ramp(c), { l: 0.3, bev: 0.3, ...o }),
    px: (x, y, c) => F.px(x * k + 1, y * k + 1, c),
  };
  try { (IKONER[namn] || IKONER.stjarna)(D); } catch (e) { console.warn('ikon', namn, e); }
  const P = F.bake({ outline: false }); P.kontur();
  r = { c: P.canvas(), w, h }; IK.set(key, r); return r;
}

// Besvärens bilder i väntrummets pratbubblor (apprapporten u1): ritade punkt för punkt, 1 = ljus, 2 = bas, 3 = skugga.
const SJUKBILD = {
  klor: { c: [0xfff8ec, 0xf0a0a0, 0xc06060], r: ['.1...1...1.', '.1...1...1.', '.1...1...1.', '222.222.222', '222.222.222', '.2...2...2.', '...22222...', '..2233322..', '..2233322..', '...22222...'] },
  tagg: { c: [0xe8c080, 0xa87038, 0x6a4020], r: ['........33', '.......312', '......3122', '.....3122.', '....3122..', '...3122...', '..3122....', '.3122.....', '.322......', '33........'] },
  fasting: { c: [0x9a8a90, 0x5a4a50, 0x3a2c30], r: ['.3.....3.', '..3...3..', '...121...', '3.21222.3', '.3222223.', '3.22222.3', '..22223..', '.3.333.3.'] },
  ora: { c: [0xffc0b0, 0xe8806c, 0xc23e3a], r: ['..222....', '.21122...', '.213322..', '.2133322.', '.213322..', '.21332...', '..2222...', '...22....'] },
  feber: { c: [0xffffff, 0xe8f0f8, 0xe84a4a], r: ['....22...', '...2112..', '...2132..', '...2132..', '...2132..', '...2132..', '..233332.', '..233332.', '...2332..'] },
  sar: { c: [0xffd8b0, 0xeeb07c, 0xb87848, 0xfff8ec, 0xe8504c], r: ['.22......', '2112.....', '21222....', '.22442...', '..24542..', '...24422.', '....22222', '.....2223', '......33.'] },
  oga: { c: [0xfff8ec, 0xe86a6a, 0x3a2622], r: ['..22222..', '.2111112.', '211333112', '213333312', '211333112', '.2111112.', '..22222..'] },
  smuts: { c: [0xc08c54, 0x8a6038, 0x5a3a20], r: ['.2......2..', '......2....', '...2222..2.', '..2112222..', '.211222223.', '.212222223.', '..22222233.', '2..223333..', '.....33..2.', '..2........'] },
  mage: { c: [0xfff8ec, 0xe86a6a, 0xa84848], r: ['..111..', '..222..', '..111..', '..222..', '..1111.', '.22222.', '1111111', '.22222.'] },
  valpar: { c: [0xffb0b8, 0xe85060, 0xb83048], r: ['.22.22.', '2112222', '2122223', '2222223', '.22223.', '..223..', '...3...'] },
  nabb: { c: [0xfff8ec, 0xd8d0c8, 0x8a8090], r: ['.2222....', '211122...', '2111122..', '.2211122.', '...21112.', '....2112.', '.....212.', '......23.', '.....23..'] },
  skal: { c: [0xc8a060, 0x9a7038, 0x3a2418], r: ['..22222..', '.2212122.', '22113122.', '21213122.', '22123212.', '.2221322.', '..22222..'] },
  taggar: { c: [0xa8d870, 0x7ab840, 0x4a7a28], r: ['.....22..', '...2112..', '..21122..', '.21123...', '.2123....', '.233.....', '3........'] },
  op: { c: [0xff8a80, 0xe8504c, 0xb03438, 0xfff8ec], r: ['...222...', '.2112222.', '.1122222.', '441222223', '244442223', '222244443', '.22222344', '.2222233.', '...333...'] },
  benbrott: { c: [0xfff8ec, 0xe0d8c8, 0xe84a4a], r: ['.11...11.', '1221.1221', '.2223222.', '...232...', '.2223222.', '1221.1221', '.11...11.'] },
};
const SB = new Map();
export function sjukIkon(namn) {
  let r = SB.get(namn); if (r) return r;
  const d = SJUKBILD[namn] || SJUKBILD.klor, h = d.r.length, w = Math.max(...d.r.map((x) => x.length));
  const P = A.Pix(w + 2, h + 2);
  d.r.forEach((rad, y) => [...rad].forEach((t, x) => { const c = d.c[+t - 1]; if (t !== '.' && c != null) P.px(x + 1, y + 1, c); }));
  P.kontur();
  r = { c: P.canvas(), w: w + 2, h: h + 2 }; SB.set(namn, r); return r;
}
// menyknappens tre streck
export function menyIkon(g, x, y, farg = K.ink) { for (let i = 0; i < 3; i++) rect(g, x, y + i * 4, 10, 2, farg); }
