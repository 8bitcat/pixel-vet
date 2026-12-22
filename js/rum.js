// Rummen, ritade i kod i Drömgården-stilen (omritade 22 dec): väntrummet, undersökningsrummet, vårdavdelningen och
// operationssalen. Väggar och golv utan kontur (de ska sitta ihop), möbler och maskiner med sel-out.
//   ritaRum(stil, 'undersok' | 'vantrum' | 'opsal' | 'avdelning', W, H, { agt, bordY, golvY, topY }) → { c, bordY, golvY }
// topY = där rubriken slutar: det som hänger på väggen placeras under den så att inget hamnar bakom gränssnittet.
import './kit.js';
import { STIL } from './djur.js';
const A = window.ARK, CACHE = new Map();
const R = (c) => STIL.dg.ramp(c);   // [glans, ljus, bas, skugga, djup, mörk]
const TRA = 0xb9783f, MTRA = 0x8a5230, VIT = 0xf6eede, STAL = 0xb4bcc8, MASS = 0xe8b84a, GRON = 0x5ea044;

// ---------- verktyg: ritar i en pixelbuffert Q ----------
function box(Q, x, y, w, h, c, o = {}) {   // låda: ljus överkant och vänsterkant, skugga nere och till höger
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const r = R(c);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let t = 2; if (o.platt !== true) { if (j === 0) t = 0; else if (j === h - 1) t = 4; else if (i === 0) t = 1; else if (i === w - 1) t = 3; else if (h > 9 && j === h - 2) t = 3; }
    Q.px(x + i, y + j, r[t]);
  }
}
const yta = (Q, x, y, w, h, c) => Q.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), c);
function klot(Q, cx, cy, rx, ry, c) {
  const r = R(c); cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
    if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) > 1) continue;
    const l = -0.62 * (x / (rx + 0.5)) - 0.74 * (y / (ry + 0.5)); Q.px(cx + x, cy + y, r[l > 0.72 ? 0 : l > 0.3 ? 1 : l > -0.25 ? 2 : l > -0.65 ? 3 : 4]);
  }
}
function tradrag(Q, x, y, w, h, c, s = 1) { const r = R(c); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (A.hash(Math.floor((x + i) / 6), y + j, s) > 0.8 && A.hash(x + i, y + j, s) > 0.2) Q.px(x + i, y + j, r[3]); }
function tass(Q, x, y, c) { for (const [i, j, w, h] of [[2, 4, 5, 3], [3, 3, 3, 1], [3, 7, 1, 1], [5, 7, 1, 1], [0, 2, 2, 2], [2, 0, 2, 2], [5, 0, 2, 2], [7, 2, 2, 2]]) Q.rect(x + i, y + j, w, h, c); }
function kors(Q, x, y, c) { Q.rect(x + 2, y, 2, 6, c); Q.rect(x, y + 2, 6, 2, c); }
// markskugga på golvet
const skugga = (P, cx, y, rx) => P.skugga(Math.round(cx), Math.round(y), Math.round(rx), 2, 0.24);

// ---------- väggar och golv ----------
const FARG = {
  undersok: { vagg: 0xeef0da, rand: 0xe4e8ca, monster: 0xd2dcb4, panel: 0x92ccc2, golv: 0xc08a54, ruta: 1 },
  vantrum: { vagg: 0xf8e6c4, rand: 0xf2dcb2, monster: 0xe8c890, panel: 0x8cb4d8, golv: 0xb8804a },
  opsal: { vagg: 0xe0eedc, rand: 0xd6e6d2, monster: 0xbcd6ba, panel: 0x74bca0, golv: 0x98aab4, ruta: 1, klinker: 1 },
  avdelning: { vagg: 0xe6daf2, rand: 0xdccdec, monster: 0xc8b2e0, panel: 0xa894d0, golv: 0xa87446 },
};
export const panelY = (golvY) => Math.round(golvY * 0.68);
function vagg(P, W, H, golvY, F) {
  const py = panelY(golvY), rf = R(F.panel), rg = R(F.golv), v = R(F.vagg);
  // tapet: breda ränder och små tassar i förband
  for (let y = 0; y < py; y++) for (let x = 0; x < W; x++) P.px(x, y, x % 16 < 8 ? F.vagg : F.rand);
  for (let r = 0, y = 6; y < py - 10; y += 14, r++) for (let x = r % 2 ? 4 : 12; x < W; x += 16) { P.rect(x - 1, y + 1, 3, 2, F.monster); P.px(x - 2, y - 1, F.monster); P.px(x, y - 2, F.monster); P.px(x + 2, y - 1, F.monster); }
  for (let y = py - 5; y < py; y++) for (let x = 0; x < W; x++) P.px(x, y, A.mix(P.get(x, y), 0x9a7a58, 0.16));   // skugga ovanför listen
  // bröstpanelen: kakel i kliniken, pärlspont i de andra rummen
  for (let y = py; y < golvY; y++) for (let x = 0; x < W; x++) {
    let t = 2;
    if (F.ruta) { const rad = Math.floor((y - py) / 8), tx = (x + (rad % 2) * 6) % 12, ty = (y - py) % 8, n = A.hash(Math.floor((x + (rad % 2) * 6) / 12), rad, 5); t = tx === 11 || ty === 7 ? 3 : tx === 0 || ty === 0 ? 1 : n > 0.86 ? 1 : 2; if (t === 1 && tx < 3 && ty === 0) t = 0; }
    else { const tx = x % 9; t = tx === 8 ? 4 : tx === 0 ? 1 : tx === 7 ? 3 : 2; }
    P.px(x, y, rf[t]);
  }
  const l = R(VIT); for (let x = 0; x < W; x++) { [0, 1, 2, 4].forEach((t, j) => P.px(x, py - 3 + j, l[t])); P.px(x, py + 1, rf[4]); P.px(x, py + 2, rf[3]); }
  for (let x = 0; x < W; x++) [0, 1, 2, 2, 3, 4].forEach((t, j) => P.px(x, golvY - 6 + j, l[t]));   // golvlisten
  // golvet
  for (let y = golvY; y < H; y++) for (let x = 0; x < W; x++) {
    if (F.klinker) { const rad = Math.floor((y - golvY) / 10), i = Math.floor(x / 20), tx = x % 20, ty = (y - golvY) % 10, ljus = (rad + i) % 2; P.px(x, y, rg[tx === 0 || ty === 0 ? 3 : ty === 1 || tx === 1 ? (ljus ? 0 : 1) : ljus ? 1 : 2]); continue; }
    const rad = Math.floor((y - golvY) / 9), off = Math.floor(A.hash(rad, 1, 3) * 46), bx = (x + off) % 46, br = Math.floor((x + off) / 46), ty = (y - golvY) % 9, n = A.hash(br, rad, 9);
    const bas = n > 0.74 ? A.mix(F.golv, 0xf0c080, 0.16) : n < 0.26 ? A.mix(F.golv, 0x7a4420, 0.14) : F.golv, r = R(bas);
    let t = ty === 8 ? 4 : ty === 0 ? 1 : 2; if (bx === 0 && ty < 8) t = 4; else if (bx === 1 && ty < 8 && t === 2) t = 1;
    else if (t === 2) { const q = A.hash(Math.floor((x + off) / 7), y, 11); if (q > 0.86) t = 3; else if (q < 0.05) t = 1; }   // ådring
    if ((bx === 3 || bx === 43) && (ty === 2 || ty === 6)) t = 4;   // spikar
    P.px(x, y, r[t]);
  }
  for (let j = 0; j < 4; j++) for (let x = 0; x < W; x++) P.px(x, golvY + j, A.mix(P.get(x, golvY + j), 0x3a1e18, 0.42 - j * 0.1));
}
// ljuset från fönstret som faller snett över golvet
function solljus(P, x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (Math.abs(i - w / 2) < 1.5 || Math.abs(j - h / 2) < 1) continue; const X = x + i + Math.floor(j * 0.6); P.px(X, y + j, A.mix(P.get(X, y + j), 0xfff0b0, 0.26)); } }

// ---------- fönster och väggsaker ----------
export const fonsterPlats = (W, golvY) => ({ x: Math.round(W * 0.31), y: golvY - 107, w: 46, h: 30 });
function fonster(P, M, x, y, w, h, natt) {
  if (natt) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.px(x + i, y + j, j < h * 0.35 ? 0x2a2f66 : j < h * 0.7 ? 0x363c7c : 0x484c90);
    for (const [i, j] of [[4, 4], [11, 9], [19, 3], [30, 12], [6, 15], [26, 6], [38, 16]]) if (i < w - 1 && j < h - 6) { P.px(x + i, y + j, 0xfff4c0); if (i % 3 === 0) { P.px(x + i + 1, y + j, 0x9a98c8); P.px(x + i, y + j + 1, 0x9a98c8); } }
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j <= 26 && (i + 3) ** 2 + (j + 1) ** 2 > 16) P.px(x + w - 10 + i, y + 9 + j, i > 2 ? 0xfff8dc : 0xf6e2a0);
    for (let i = 0; i < w; i++) { const th = Math.round(5 + Math.sin(i * 0.3) * 2 + (i % 7 < 3 ? 1 : 0)); for (let j = h - th; j < h; j++) P.px(x + i, y + j, j === h - th ? 0x3a5a50 : 0x24403c); }
  } else {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.px(x + i, y + j, j < h * 0.3 ? 0x86cdec : j < h * 0.6 ? 0xa2dcf0 : 0xc4ecf4);
    const moln = (mx, my) => { for (const [i, j, bw] of [[2, 0, 5], [1, 1, 9], [0, 2, 12]]) P.rect(mx + i, my + j, Math.min(bw, x + w - mx - i), 1, j === 2 ? 0xe4f0f4 : 0xfffaf0); };
    moln(x + 4, y + 4); moln(x + Math.round(w * 0.6), y + 8);
    for (let i = 0; i < w; i++) { const th = Math.round(h * 0.34 + Math.sin(i * 0.16 + 1) * 3); for (let j = h - th; j < h; j++) P.px(x + i, y + j, j === h - th ? 0xa8d88a : 0x88c478); }
    for (const [tx, tr] of [[0.14, 5], [0.42, 4], [0.86, 6]]) klotKlippt(P, x + w * tx, y + h - 7, tr, tr, 0x5a9c44, x, y, w, h);
    for (let i = 0; i < w; i++) { P.px(x + i, y + h - 1, 0x4c8a36); P.px(x + i, y + h - 2, 0x67a63e); if (i % 5 === 2) P.px(x + i, y + h - 3, i % 2 ? 0xffd86a : 0xff9aa8); }
  }
  // glasets reflexer, spröjs, karm och fönsterbräda
  for (const [i, j, n] of [[w * 0.5 + 4, 3, 6], [w * 0.5 + 7, 3, 9], [3, h * 0.5 + 3, 5]]) for (let q = 0; q < n; q++) { const X = Math.round(x + i + n - q), Y = Math.round(y + j + q); if (X < x + w && Y < y + h) P.px(X, Y, A.mix(P.get(X, Y), 0xffffff, natt ? 0.16 : 0.45)); }
  const v = R(VIT), mx = x + Math.floor(w / 2), my = y + Math.floor(h / 2);
  for (let j = 0; j < h; j++) { P.px(mx - 1, y + j, v[1]); P.px(mx, y + j, v[3]); } for (let i = 0; i < w; i++) { P.px(x + i, my - 1, v[1]); P.px(x + i, my, v[3]); }
  for (let i = -3; i < w + 3; i++) { M.px(x + i, y - 3, v[0]); M.px(x + i, y - 2, v[2]); M.px(x + i, y - 1, v[4]); M.px(x + i, y + h, v[1]); M.px(x + i, y + h + 1, v[3]); }
  for (let j = -2; j < h; j++) { M.px(x - 3, y + j, v[0]); M.px(x - 2, y + j, v[2]); M.px(x - 1, y + j, v[4]); M.px(x + w, y + j, v[1]); M.px(x + w + 1, y + j, v[2]); M.px(x + w + 2, y + j, v[4]); }
  box(M, x - 5, y + h + 2, w + 10, 3, VIT);
}
function klotKlippt(P, cx, cy, rx, ry, c, x0, y0, w, h) { klot({ px: (x, y, k) => { if (x >= x0 && x < x0 + w && y >= y0 && y < y0 + h) P.px(x, y, k); } }, cx, cy, rx, ry, c); }
function gardiner(M, x, y, w, h, c) {   // stång, två uppknutna gardiner och en kappa
  const r = R(c); box(M, x - 8, y - 7, w + 16, 2, MTRA); klot(M, x - 9, y - 6, 1.6, 1.6, MASS); klot(M, x + w + 8, y - 6, 1.6, 1.6, MASS);
  for (let j = 0; j < h + 8; j++) { const b = j < h * 0.55 ? 9 - Math.floor(j / 5) : 5 + Math.floor((j - h * 0.55) / 5); for (let i = 0; i < b; i++) { const t = j === Math.floor(h * 0.55) ? 4 : i % 4 === 0 ? 1 : i % 4 === 3 ? 4 : i % 4 === 2 ? 3 : 2; M.px(x - 6 + i, y - 5 + j, r[t]); M.px(x + w + 5 - i, y - 5 + j, r[t]); } }
  for (let i = 0; i < w + 12; i++) { const d = 4 + (i % 8 < 1 || i % 8 > 6 ? 0 : i % 8 === 1 || i % 8 === 6 ? 1 : 2); for (let j = 0; j < d; j++) M.px(x - 6 + i, y - 5 + j, r[j === d - 1 ? 4 : i % 8 === 2 ? 1 : i % 8 === 7 ? 3 : 2]); }
}
function tavla(M, x, y) { box(M, x, y, 23, 19, TRA); yta(M, x + 2, y + 2, 19, 15, 0xfff4dc); for (let i = 0; i < 19; i++) M.px(x + 2 + i, y + 2, 0xe0c890); for (let j = 0; j < 15; j++) M.px(x + 2, y + 2 + j, 0xe0c890); tass(M, x + 7, y + 6, 0xe8604c); M.px(x + 9, y + 10, 0xff9a84); M.px(x + 7, y + 8, 0xff9a84); }
function klocka(M, cx, cy) { klot(M, cx, cy, 7, 7, MTRA); klotPlatt(M, cx, cy, 5, 0xfff8ec); for (const [i, j] of [[0, -4], [0, 4], [-4, 0], [4, 0]]) M.px(cx + i, cy + j, 0x9c7a48); yta(M, cx, cy - 3, 1, 4, 0x3a2622); yta(M, cx, cy, 3, 1, 0x3a2622); M.px(cx, cy, 0xe8604c); }
function klotPlatt(Q, cx, cy, r, c) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) Q.px(cx + x, cy + y, c); }
function anslag(M, x, y) {   // anslagstavla med djurfoton
  box(M, x, y, 26, 22, TRA); yta(M, x + 2, y + 2, 22, 18, 0xd8a868); for (let i = 0; i < 40; i++) M.px(x + 2 + Math.floor(A.hash(i, 1) * 22), y + 2 + Math.floor(A.hash(i, 2) * 18), 0xc08c50);
  for (const [i, j, c, d] of [[3, 3, 0xa8e4f0, 0xd88c46], [13, 4, 0xf8d0d8, 0x9ca4b2], [5, 12, 0xd8ecb0, 0xb8906e], [15, 12, 0xfff0a0, 0xe8803a]]) { yta(M, x + i, y + j, 8, 7, 0xfff8ec); yta(M, x + i + 1, y + j + 1, 6, 4, c); yta(M, x + i + 2, y + j + 2, 4, 3, d); M.px(x + i + 2, y + j + 1, d); M.px(x + i + 5, y + j + 1, d); M.px(x + i + 4, y + j, 0xe8604c); }
}
function vaxt(M, x, y, h = 30) {   // växt i kruka; (x, y) = krukans fot, mitten
  const r = R(GRON);
  const blad = (vx, vy, len, v) => { const c = Math.cos(v), s = Math.sin(v); for (let i = 0; i <= len; i++) { const b = Math.sin((i / len) * Math.PI) * len * 0.24, X = vx + c * i, Y = vy + s * i + (i / len) ** 2 * len * 0.3; for (let q = -b; q <= b; q += 0.5) M.px(Math.round(X - s * q), Math.round(Y + c * q), Math.abs(q) < 0.5 ? r[1] : (c > 0 ? q > 0 : q < 0) ? r[3] : r[2]); } };
  for (const [v, l] of [[-2.9, 0.42], [-0.25, 0.42], [-2.5, 0.6], [-0.65, 0.6], [-2.05, 0.72], [-1.1, 0.72], [-1.57, 0.8]]) blad(x, y - 11, h * l, v);
  const k = R(0xd9703c); for (let j = 0; j < 11; j++) { const b = j < 3 ? 7 : 6 - Math.floor((j - 3) / 3); for (let i = -b; i < b; i++) M.px(x + i, y - 11 + j, k[j === 0 ? 1 : j === 3 ? 4 : i < -b + 2 ? 1 : i > b - 3 ? 4 : i > 1 ? 3 : 2]); }
}
function flaska(M, x, y, c, h = 8) { box(M, x, y - h, 5, h, c); yta(M, x + 1, y - h + 3, 3, 2, 0xfff8ec); yta(M, x + 1, y - h - 2, 3, 2, 0xf0e4cc); M.px(x + 3, y - h - 2, 0xc8a878); }

// ---------- möbler ----------
function bordet(M, P, W, bordY, golvY, dyna) {   // stålbord med mjuk dyna, hydraulpelare och pedal
  const bw = Math.round(W * 0.84), bx = Math.round((W - bw) / 2), m = Math.round(W / 2), st = R(STAL), d = R(dyna);
  skugga(P, m, golvY + 13, 36);
  for (let j = 0; j < golvY - bordY + 4; j++) for (let i = -8; i < 8; i++) M.px(m + i, bordY + 6 + j, st[i < -6 ? 1 : i < -3 ? 0 : i < 2 ? 2 : i < 5 ? 3 : 4]);
  for (let i = -8; i < 8; i++) { M.px(m + i, bordY + 13, st[4]); M.px(m + i, bordY + 14, st[0]); }
  box(M, m - 24, golvY + 7, 48, 6, 0x8e98a8); box(M, m + 14, golvY + 5, 8, 2, 0x5a6070);
  box(M, bx, bordY, bw, 6, STAL); for (let i = 3; i < bw - 3; i++) M.px(bx + i, bordY + 2, st[1]);
  for (const x of [bx + 5, bx + bw - 7]) { M.px(x, bordY + 3, st[5]); M.px(x + 1, bordY + 3, st[0]); }
  for (let i = 0; i < bw - 6; i++) { M.px(bx + 3 + i, bordY - 2, d[i < 2 ? 1 : 0]); M.px(bx + 3 + i, bordY - 1, d[2]); M.px(bx + 3 + i, bordY, d[4]); if (i % 18 === 9) M.px(bx + 3 + i, bordY - 1, d[4]); }
}
function bankskap(M, W, y, golvY, c, skiva) {   // arbetsbänk längs väggen
  const h = golvY - y; box(M, -1, y + 4, W + 2, h - 6, c); yta(M, 0, golvY - 3, W, 3, 0x4a3430);
  for (let x = 2; x < W - 8; x += 32) { const w = 30, r = R(c); for (let i = 0; i < w; i++) { M.px(x + i, y + 7, r[1]); M.px(x + i, golvY - 5, r[4]); } for (let j = 7; j < h - 5; j++) { M.px(x, y + j, r[1]); M.px(x + w - 1, y + j, r[4]); M.px(x + w, y + j, r[5]); } if (h > 30) box(M, x + w / 2 - 4, y + 23, 8, 2, MASS); }
  box(M, -1, y, W + 2, 5, skiva);
}
function sang(M, P, s, c) {
  skugga(P, s.x + s.w / 2, s.y + 17, s.w / 2 + 1);
  const g2 = R(c);
  box(M, s.x, s.y - 17, 5, 33, c); klot(M, s.x + 2, s.y - 18, 3, 2.4, c); box(M, s.x + s.w - 5, s.y - 7, 5, 23, c); klot(M, s.x + s.w - 3, s.y - 8, 3, 2.4, c);
  box(M, s.x + 5, s.y + 5, s.w - 10, 6, c); for (let i = 7; i < s.w - 7; i++) M.px(s.x + i, s.y + 8, g2[3]);
  box(M, s.x + 5, s.y - 1, s.w - 10, 6, 0xfff8ec); for (let i = 8; i < s.w - 8; i += 6) M.px(s.x + i, s.y + 2, 0xc8b4d8);
  klot(M, s.x + 12, s.y - 3, 7, 3.4, 0xfffaf4); M.px(s.x + 12, s.y - 3, 0xe0d4c0); M.px(s.x + 13, s.y - 2, 0xe0d4c0);
}
// sängarna på vårdavdelningen: tre i rad på golvet (spelet lägger djuren och täcket ovanpå)
export function sangPlatser(W, golvY) {
  const bw = Math.min(60, Math.floor((W - 16) / 3) - 4), gap = (W - 3 * bw) / 4, y = golvY + 58;
  return [0, 1, 2].map((i) => ({ x: Math.round(gap + i * (bw + gap)), y, w: bw, h: 14 }));
}
// lapptäcket ovanpå en sovande patient (ritas av spelet)
const TC = new Map();
export function tacke(w, h) {
  const k = w + 'x' + h; let c = TC.get(k); if (c) return c;
  const P = A.Pix(w + 2, h + 2), F = [0x7a9ad8, 0xf2b8c0, 0xf6dc90, 0xa0d0b0];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = Math.floor(i / 10), b = Math.floor((j + 4) / 10), r = R(F[(a + b * 3) % 4]), x = i % 10, y = (j + 4) % 10; P.px(i + 1, j + 1, j < 3 ? (j === 2 ? 0xd8c8ac : 0xfff8ec) : x === 0 || y === 0 ? r[1] : x === 9 || y === 9 ? r[4] : (x === 5 && y > 3 && y < 7) || (y === 5 && x > 3 && x < 7) ? r[0] : r[j > h - 4 ? 3 : 2]); }
  P.kontur(); c = P.canvas(); TC.set(k, c); return c;
}

export function ritaRum(stil, typ, W, H, o = {}) {
  const agt = o.agt || {}, key = [stil, typ, W, H, o.bordY, o.golvY, o.topY, Object.keys(agt).filter((k) => agt[k]).sort().join(',')].join('|');
  let r = CACHE.get(key); if (r) return r;
  if (CACHE.size > 14) CACHE.clear();
  const P = A.Pix(W, H), M = A.Pix(W, H);   // M = möbler (får kontur)
  const golvY = o.golvY ?? Math.round(H * (typ === 'undersok' ? 0.66 : 0.6)), bordY = o.bordY ?? Math.round(H * 0.565), topY = o.topY ?? Math.round(H * 0.18);
  vagg(P, W, H, golvY, FARG[typ]);
  if (typ === 'undersok') {
    fonster(P, M, 9, topY + 9, 36, 28); gardiner(M, 9, topY + 9, 36, 28, 0xf0a860);
    // väggskåp med flaskor till höger (inte på låga skärmar där röntgenapparaten behöver platsen)
    const lagt = bordY - topY < 96;
    if (!(lagt && agt.rontgen)) {
    const sx = W - 47, sy = topY + 5;
    box(M, sx, sy, 42, 43, VIT); yta(M, sx + 3, sy + 3, 36, 37, 0xd8c8a8); for (let i = 0; i < 36; i++) M.px(sx + 3 + i, sy + 3, 0xa88e6c);
    [0xe8604c, 0x5a90dc, 0x5ab878, 0xf6d050, 0xa874d0].forEach((c, i) => flaska(M, sx + 4 + i * 7, sy + 15, c, 7 + (i % 2)));
    box(M, sx + 2, sy + 15, 38, 2, TRA);
    box(M, sx + 5, sy + 21, 12, 7, 0x6cc4e4); kors(M, sx + 8, sy + 21, 0xfff8ec); klot(M, sx + 23, sy + 25, 3.5, 3, 0xfff8ec); flaska(M, sx + 30, sy + 28, 0xf08ac0, 7);
    box(M, sx + 2, sy + 28, 38, 2, TRA);
    box(M, sx + 5, sy + 33, 9, 7, 0xe0b878); box(M, sx + 16, sy + 34, 10, 6, 0xf2a0b0); box(M, sx + 28, sy + 32, 9, 8, 0x86c0a0); yta(M, sx + 30, sy + 35, 5, 2, 0xfff8ec);
    }
    // arbetsbänken, och på den maskinerna som byggts
    const by = bordY - 13; bankskap(M, W, by, golvY, 0xf0e2c4, 0x9cb0b8);
    if (agt.badkar) {   // tvättbaljan med kran och skum
      box(M, 39, by - 27, 3, 14, STAL); box(M, 30, by - 28, 12, 3, STAL); box(M, 30, by - 25, 3, 3, STAL);
      const v = R(0xf8f4ea); for (let j = 0; j < 16; j++) { const q = j < 3 ? 0 : 1 + Math.floor(j / 5); for (let i = q; i < 46 - q; i++) M.px(3 + i, by - 16 + j, v[j < 2 ? 0 : i < q + 3 ? 1 : i > 40 - q ? 4 : j > 13 ? 4 : j === 3 || i > 34 ? 3 : 2]); }
      tass(M, 21, by - 11, 0x6cc4e4);
      for (const [x, y, q] of [[9, -17, 4], [17, -19, 5], [25, -17, 4], [35, -17, 3]]) klot(M, 3 + x, by + y, q, q * 0.8, 0xf4fbff);
      M.px(16, by - 26, 0xc8f0ff); M.px(11, by - 24, 0xc8f0ff);
    } else { box(M, 8, by - 9, 14, 9, 0xe8604c); kors(M, 12, by - 8, 0xfff8ec); flaska(M, 28, by, 0x6cc4e4, 9); }
    if (agt.ultraljud && !(lagt && agt.badkar)) {   // skärm på väggarm, på låga skärmar direkt på bänken
      const ux = 5, uy = lagt ? by - 26 : bordY - 67; box(M, ux + 11, uy + 20, 3, 6, STAL); box(M, ux, uy, 28, 21, 0xa8b0bc); yta(M, ux + 3, uy + 3, 22, 14, 0x16222c);
      for (let j = 0; j < 12; j++) for (let i = -j; i <= j; i++) if (Math.abs(i) < 9 && A.hash(i, j, 4) > 0.52) M.px(ux + 14 + i, uy + 4 + j, A.hash(i, j, 6) > 0.7 ? 0x9ad8e8 : 0x3c6478);
      M.px(ux + 4, uy + 18, 0x6ce08a); M.px(ux + 7, uy + 18, 0xf6d050);
    }
    if (agt.rontgen) {   // röntgenapparaten med ljuslåda och arm
      const rx = W - 42, ry = by - 32; box(M, rx + 16, ry + 20, 8, 12, STAL); box(M, rx, ry, 38, 24, 0xc4ccd8); yta(M, rx + 3, ry + 3, 24, 17, 0x1c3a68);
      const b = 0xc8e8ff, b2 = 0x6a9cc8; yta(M, rx + 8, ry + 11, 13, 2, b); yta(M, rx + 6, ry + 9, 3, 2, b); yta(M, rx + 6, ry + 13, 3, 2, b); yta(M, rx + 20, ry + 9, 3, 2, b); yta(M, rx + 20, ry + 13, 3, 2, b); yta(M, rx + 9, ry + 13, 11, 1, b2);
      for (const [j, c] of [[4, 0x6ce08a], [8, 0xf6d050], [12, 0xe8604c]]) { M.px(rx + 30, ry + j, c); M.px(rx + 31, ry + j, c); yta(M, rx + 33, ry + j, 3, 1, 0x7a8494); }
      box(M, rx - 12, ry + 4, 13, 3, STAL); box(M, rx - 17, ry + 1, 7, 12, 0xe0e6ee); yta(M, rx - 16, ry + 13, 5, 2, 0x8ad0f0);
    } else { klot(M, W - 26, by - 5, 6, 5, 0xfff8ec); box(M, W - 33, by - 4, 15, 4, 0x86c0a0); flaska(M, W - 14, by, 0xa874d0, 9); }
    bordet(M, P, W, bordY, golvY, 0x5eb494);
  } else if (typ === 'opsal') {
    // operationslampan: arm och tre strålkastare som lyser upp väggen
    const lx = Math.round(W / 2), ly = topY + 4;
    for (let j = 0; j < 46; j++) for (let i = -18 - j * 0.6; i <= 18 + j * 0.6; i++) { const X = Math.round(lx + i), Y = ly + 14 + j; if (Y < bordY && X >= 0 && X < W) P.px(X, Y, A.mix(P.get(X, Y), 0xfffbe0, 0.3 - j * 0.006)); }
    box(M, lx - 2, 0, 4, ly, STAL); klot(M, lx, ly + 5, 28, 7, 0xd4dce4); for (const x of [-16, 0, 16]) { klot(M, lx + x, ly + 9, 6, 3.4, 0x98a4b4); klot(M, lx + x, ly + 10, 4.4, 2.2, 0xfff0a0); }
    // hjärtmonitorn på stativ
    const mx = W - 43, my = Math.max(topY + 26, golvY - 116); skugga(P, mx + 18, golvY + 5, 14);
    box(M, mx + 16, my + 28, 4, golvY - my - 26, STAL); box(M, mx + 6, golvY + 1, 24, 4, 0x8e98a8);
    box(M, mx, my, 38, 29, 0xc4ccd8); yta(M, mx + 3, my + 3, 32, 19, 0x10241e); for (let i = 0; i < 32; i += 6) for (let j = 0; j < 19; j++) M.px(mx + 3 + i, my + 3 + j, 0x1c3a30); for (let j = 3; j < 19; j += 6) yta(M, mx + 3, my + 3 + j, 32, 1, 0x1c3a30);
    let fy = 0; [0, 0, 0, 0, 0, -1, -2, -1, 0, 0, 2, -7, 5, 0, 0, 0, -1, -1, 0, 0, 0, 0, 2, -7, 5, 0, 0, 0, 0, -1].forEach((p, i) => { for (let q = Math.min(p, fy); q <= Math.max(p, fy); q++) M.px(mx + 4 + i, my + 13 + q, 0x6ce08a); fy = p; });
    M.px(mx + 5, my + 25, 0x6ce08a); M.px(mx + 6, my + 25, 0x6ce08a); M.px(mx + 10, my + 25, 0xe8604c); M.px(mx + 11, my + 25, 0xe8604c); for (let i = 0; i < 4; i++) M.px(mx + 20 + i * 4, my + 25, 0x6a7484);
    // droppställning till vänster
    const dx = 20, dy = Math.max(topY + 24, golvY - 112); box(M, dx, dy, 2, golvY - dy - 44, STAL); box(M, dx - 7, dy, 16, 2, STAL); for (const [i, c] of [[-8, 0xbfe8f4], [4, 0xf8c8cc]]) { box(M, dx + i, dy + 3, 7, 11, c); yta(M, dx + i + 1, dy + 9, 5, 3, A.mul(c, 0.8)); yta(M, dx + i + 3, dy + 14, 1, 12, 0xd8e4ec); }
    // instrumentvagnen
    const tx = 5, ty = golvY - 42; skugga(P, tx + 18, golvY + 6, 20);
    for (const x of [tx + 2, tx + 31]) { box(M, x, ty + 4, 3, 40, STAL); klot(M, x + 1, golvY + 4, 2.4, 2.4, 0x4a4450); }
    box(M, tx, ty + 20, 36, 3, STAL); box(M, tx + 6, ty + 13, 10, 7, 0xf8f4ea); box(M, tx + 19, ty + 14, 11, 6, 0x86c0a0);
    box(M, tx, ty, 36, 4, STAL); yta(M, tx + 2, ty - 1, 32, 1, 0x5ab890); for (const [i, h, c] of [[5, 5, 0xe0e6ee], [9, 7, 0xe8604c], [13, 6, 0xe0e6ee], [18, 8, 0x5ab878]]) yta(M, tx + i, ty - 1 - h, 2, h, c); box(M, tx + 23, ty - 7, 9, 6, 0x6cc4e4); kors(M, tx + 25, ty - 7, 0xfff8ec);
    bordet(M, P, W, bordY, golvY, 0x3f9f86);
  } else if (typ === 'avdelning') {
    const f = { x: Math.round(W / 2) - 20, y: golvY - 105, w: 40, h: 30 };
    fonster(P, M, f.x, f.y, f.w, f.h, 1); gardiner(M, f.x, f.y, f.w, f.h, 0x8a74c8);
    tavla(M, 10, golvY - 102);
    // ljusslinga över väggen, vägglampa med varmt sken och en hylla med gosedjur
    const vy = golvY - 40; for (const lx of [W - 20]) { for (let y = -17; y <= 24; y++) for (let x = -21; x <= 21; x++) { const d = Math.hypot(x, y * 0.95), X = lx + x, Y = golvY - 92 + y; if (d < 20 && X < W) P.px(X, Y, A.mix(P.get(X, Y), 0xffdc80, d < 11 ? 0.42 : 0.22)); } const k = R(0xf6d050); for (let j = 0; j < 9; j++) for (let i = -3 - Math.floor(j / 2); i <= 3 + Math.floor(j / 2); i++) M.px(lx + i, golvY - 100 + j, k[j === 0 ? 0 : i < -2 ? 0 : i > 3 ? 3 : j === 8 ? 3 : 1]); box(M, lx - 1, golvY - 91, 3, 9, MASS); box(M, lx - 3, golvY - 83, 7, 3, MTRA); }
    box(M, 12, vy, 44, 3, TRA); box(M, 15, vy + 3, 2, 4, MTRA); box(M, 50, vy + 3, 2, 4, MTRA);
    klot(M, 21, vy - 5, 4.5, 5, 0xc98e52); klot(M, 21, vy - 12, 4, 3.6, 0xc98e52); klot(M, 18, vy - 15, 1.6, 1.6, 0xc98e52); klot(M, 24, vy - 15, 1.6, 1.6, 0xc98e52); M.px(20, vy - 12, 0x2a1c1e); M.px(23, vy - 12, 0x2a1c1e); M.px(21, vy - 10, 0x6a3a28);
    klot(M, 34, vy - 4, 4, 4, 0xf2a0b0); klot(M, 34, vy - 10, 3.4, 3.2, 0xf2a0b0); box(M, 32, vy - 18, 2, 6, 0xf2a0b0); box(M, 35, vy - 18, 2, 6, 0xf2a0b0); M.px(33, vy - 10, 0x2a1c1e); M.px(35, vy - 10, 0x2a1c1e);
    for (const [i, h, c] of [[42, 11, 0x5a90dc], [46, 13, 0xe8604c], [50, 10, 0x5ab878]]) box(M, i, vy - h, 4, h, c);
    vaxt(M, W - 22, golvY + 2, 34);
    // en mjuk matta framför sängarna
    const sp = sangPlatser(W, golvY), y0 = golvY + 14, mb = R(0x8a7cc8); for (let j = 0; j < 22; j++) for (let i = 0; i < W * 0.62; i++) { const x = Math.round(W * 0.19) + i, w = Math.round(W * 0.62), k = j === 0 || j === 21 || i === 0 || i >= w - 1; if (k && (i === 0 || i >= w - 1) && (j === 0 || j === 21)) continue; P.px(x, y0 + j, k ? mb[4] : j < 3 || j > 18 || i < 3 || i > w - 4 ? mb[1] : (i + j) % 12 === 0 && j % 4 === 1 ? mb[0] : mb[2]); }
    for (const s of sp) sang(M, P, s, 0xc48850);
  } else {
    // ----- väntrummet -----
    const f = fonsterPlats(W, golvY); solljus(P, f.x + 24, golvY + 44, 52, 40);
    fonster(P, M, f.x, f.y, f.w, f.h); gardiner(M, f.x, f.y, f.w, f.h, 0xe8705a);
    tavla(M, Math.round(W * 0.635), golvY - 104); klocka(M, Math.round(W * 0.82), golvY - 95);
    // ytterdörren med karm, glas, gröna korset och dörrmatta
    const dx = 8, dy = golvY - 62;
    P.rect(5, golvY + 2, 36, 7, 0x6a4630); for (let i = 0; i < 36; i += 2) { P.px(5 + i, golvY + 2, 0x8a6040); P.px(6 + i, golvY + 8, 0x4a2e20); }
    box(M, dx - 3, dy - 3, 36, 65, VIT); box(M, dx, dy, 30, 62, 0x4e94a0); const dr = R(0x4e94a0);
    box(M, dx + 3, dy + 4, 24, 26, VIT); yta(M, dx + 4, dy + 6, 22, 24, 0xa8e0f0); yta(M, dx + 4, dy + 22, 22, 8, 0x9ccc7c); yta(M, dx + 4, dy + 21, 22, 1, 0xc0e8a0); for (let q = 0; q < 9; q++) { M.px(dx + 14 - q, dy + 8 + q, 0xe4f8ff); M.px(dx + 17 - q, dy + 8 + q, 0xe4f8ff); }
    kors(M, dx + 18, dy + 9, 0x4c9a4c);
    for (const [x, y, w, h] of [[4, 36, 22, 20]]) { for (let i = 0; i < w; i++) { M.px(dx + x + i, dy + y, dr[4]); M.px(dx + x + i, dy + y + h, dr[1]); } for (let j = 0; j <= h; j++) { M.px(dx + x, dy + y + j, dr[4]); M.px(dx + x + w, dy + y + j, dr[1]); } }
    klot(M, dx + 25, dy + 33, 1.6, 1.6, MASS);
    // disken till höger: skiva, spegel med tass, dator, ringklocka och godisburk
    const kx = W - 58, ky = golvY - 32; skugga(P, kx + 28, golvY + 3, 32);
    box(M, kx, ky, 60, 32, TRA); tradrag(M, kx, ky, 60, 32, TRA, 2); const tr = R(TRA);
    for (const x of [kx + 4, kx + 31]) { for (let i = 0; i < 24; i++) { M.px(x + i, ky + 7, tr[4]); M.px(x + i, ky + 26, tr[0]); } for (let j = 7; j < 27; j++) { M.px(x, ky + j, tr[4]); M.px(x + 23, ky + j, tr[0]); } } tass(M, kx + 12, ky + 12, 0xf6dca0); yta(M, kx, golvY - 3, 60, 3, tr[5]);
    box(M, kx - 3, ky - 5, 64, 6, 0xf0e0c0);
    box(M, kx + 35, ky - 8, 8, 3, 0x6a7484); box(M, kx + 28, ky - 24, 23, 17, 0x5a6478); yta(M, kx + 30, ky - 22, 19, 12, 0x86cdec); tass(M, kx + 35, ky - 20, 0xfff8ec);
    klot(M, kx + 6, ky - 7, 4, 2.6, MASS); M.px(kx + 6, ky - 11, 0xa87020); yta(M, kx + 2, ky - 6, 9, 1, 0x7a4a24);
    box(M, kx + 14, ky - 15, 9, 10, 0xd4ecf4); for (const [i, j, c] of [[16, -8, 0xe8a850], [19, -8, 0xe8604c], [17, -11, 0x67a63e], [20, -11, 0xe8a850]]) yta(M, kx + i, ky + j, 2, 2, c); box(M, kx + 13, ky - 17, 11, 3, 0xe8604c);
    // sittplatsen: en träbänk, eller soffan när den är köpt
    const bx = Math.round(W * 0.285);
    skugga(P, bx + 25, golvY + 2, 27);
    if (agt.soffa) {
      const s = 0x5e84cc, sr = R(s); box(M, bx + 4, golvY - 3, 4, 4, MTRA); box(M, bx + 42, golvY - 3, 4, 4, MTRA);
      box(M, bx + 3, golvY - 29, 44, 20, s); for (let j = 0; j < 14; j++) M.px(bx + 25, golvY - 27 + j, sr[4]); for (const x of [bx + 14, bx + 36]) { M.px(x, golvY - 22, sr[4]); M.px(x, golvY - 23, sr[0]); }
      box(M, bx + 5, golvY - 14, 20, 8, A.mix(s, 0xffffff, 0.16)); box(M, bx + 25, golvY - 14, 20, 8, A.mix(s, 0xffffff, 0.16)); box(M, bx + 3, golvY - 7, 44, 5, s);
      for (const x of [bx - 2, bx + 45]) { box(M, x, golvY - 19, 7, 17, s); klot(M, x + 3, golvY - 19, 3.4, 2.6, A.mix(s, 0xffffff, 0.12)); }
      box(M, bx + 7, golvY - 22, 10, 9, 0xf6d050); tass(M, bx + 8, golvY - 21, 0xd8a030);
    } else {
      for (const x of [bx + 3, bx + 43]) box(M, x, golvY - 28, 3, 29, MTRA);
      box(M, bx, golvY - 29, 49, 5, TRA); box(M, bx, golvY - 22, 49, 5, TRA); tradrag(M, bx, golvY - 29, 49, 5, TRA); box(M, bx - 1, golvY - 14, 51, 5, TRA); box(M, bx + 1, golvY - 17, 47, 4, 0xe8705a); for (let i = 8; i < 46; i += 10) M.px(bx + i, golvY - 15, 0xa03a32);
    }
    vaxt(M, W - 74, golvY + 1, 36);
    if (agt.akvarium) {   // akvarium på vägghylla
      const ax = 6, ay = golvY - 105; box(M, ax - 2, ay + 26, 42, 3, TRA); box(M, ax + 3, ay + 29, 3, 4, MTRA); box(M, ax + 32, ay + 29, 3, 4, MTRA);
      box(M, ax, ay, 38, 26, 0x5a6478); yta(M, ax + 2, ay + 4, 34, 20, 0x4eb0dc); yta(M, ax + 2, ay + 4, 34, 2, 0xb8ecf8); yta(M, ax + 2, ay + 6, 34, 5, 0x66c2e6);
      for (let i = 0; i < 34; i++) { const h = 3 + Math.round(Math.sin(i * 0.5)); for (let j = 0; j < h; j++) M.px(ax + 2 + i, ay + 23 - j, j === h - 1 ? 0xf6e0a8 : (i + j) % 3 ? 0xdcb878 : 0xb88c54); }
      for (const [x, h] of [[6, 11], [9, 7], [31, 13], [28, 8]]) for (let j = 0; j < h; j++) { M.px(ax + x + (Math.floor(j / 2) % 2), ay + 21 - j, j % 3 ? 0x4c9a4c : 0x8cd070); }
      const fisk = (x, y, c) => { const q = R(c); yta(M, ax + x, ay + y, 6, 3, c); yta(M, ax + x + 1, ay + y - 1, 4, 1, q[0]); yta(M, ax + x + 1, ay + y + 3, 4, 1, q[4]); yta(M, ax + x + 6, ay + y, 1, 3, q[3]); yta(M, ax + x + 7, ay + y - 1, 1, 5, q[2]); M.px(ax + x + 1, ay + y, 0x2a1c1e); };
      fisk(11, 9, 0xf0843c); fisk(20, 15, 0xf6d050); for (const [x, y] of [[26, 9], [27, 6], [15, 6], [25, 12]]) M.px(ax + x, ay + y, 0xe4f8ff);
    }
    if (agt.matta) {   // vävd matta med bård, fransar och tassar
      const x0 = Math.round(W * 0.2), w = Math.round(W * 0.6), y0 = golvY + 13, h = 30, a = R(0xe0604c), b = R(0xf8e4bc), c = R(0x4e94a0);
      for (let j = 0; j < h; j++) for (let i = -3; i < w + 3; i++) { const fr = i < 0 || i >= w; if (fr && j % 2) continue; const k = Math.min(i, w - 1 - i, j, h - 1 - j); P.px(x0 + i, y0 + j, fr ? b[j % 4 ? 2 : 3] : k === 0 ? a[4] : k < 3 ? a[2] : k === 3 ? b[2] : k < 6 ? ((i + j) % 4 < 2 ? c[2] : b[2]) : k === 6 ? b[2] : (j % 3 === 0 ? a[1] : a[2])); }
      for (let i = 0; i < 4; i++) tass(P, x0 + 17 + i * Math.round((w - 42) / 3), y0 + 11, b[2]);
      for (let i = 0; i < w; i++) P.px(x0 + i, y0 + h, A.mix(P.get(x0 + i, y0 + h), 0x2a1c1e, 0.35));
    }
    // leksaker och matskål på golvet
    const ly = golvY + 74; skugga(P, 17, ly + 8, 12); const sk = R(0x5a90dc); for (let j = 0; j < 8; j++) for (let i = -9 - (j >> 2); i <= 9 + (j >> 2); i++) M.px(17 + i, ly + j, j < 2 ? (Math.abs(i) < 7 ? 0xa86c3c : sk[0]) : sk[i < -6 ? 1 : i > 5 ? 4 : j > 6 ? 4 : 2]); for (const [i, c] of [[-5, 0xd89a5c], [-2, 0xc08048], [2, 0xd89a5c], [4, 0xc08048]]) yta(M, 17 + i, ly - 1, 2, 2, c);
    skugga(P, W - 20, ly + 15, 8); klot(M, W - 20, ly + 8, 7, 7, 0xe8604c); for (let i = -6; i <= 6; i++) { const y = ly + 8 + Math.round(i * 0.4); M.px(W - 20 + i, y, 0xfff8ec); M.px(W - 20 + i, y + 1, 0xf0dcc0); }
  }
  M.kontur();   // sel-out
  const c = P.canvas(); c.getContext('2d').drawImage(M.canvas(), 0, 0);
  r = { c, bordY, golvY }; CACHE.set(key, r); return r;
}
