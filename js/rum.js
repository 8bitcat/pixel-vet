// Rummen: undersökningsrummet och väntrummet, ritade i kod i vald stil. Väggar och golv utan kontur (de ska sitta
// ihop), möbler och maskiner med kontur. Drömgården = platta ytor med ljus kant och skuggkant; Pixel Heroes = ramper
// med 6 toner, rastrerade övergångar och ytstruktur.
//   ritaRum(stil, 'undersok' | 'vantrum', W, H, { agt: { rontgen, badkar, … } }) → { c, bordY, golvY }
import './kit.js';
import { ramp } from './form.js';
import { STIL } from './djur.js';
const A = window.ARK;
const CACHE = new Map();

function verktyg(stil, P) {
  const ph = stil === 'ph', R = (c) => (ph ? ramp(c, 6, { shift: 12 }) : STIL.dg.ramp(c));
  const n = (x, y, s = 0) => A.hash(x, y, s);
  // låda med ljus överkant/vänsterkant och mörk under-/högerkant; ph får toningsband och struktur
  function lada(x, y, w, h, c, o = {}) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const r = R(c), L = r.length - 1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let t = ph ? 2 : 1;
      if (ph && o.ton !== false) { const f = j / h; if (f < 0.25) t = 1; else if (f > 0.7) t = A.bayer(x + i, y + j) < (f - 0.7) * 3 ? 3 : 2; }
      if (ph && o.tex && n(x + i, y + j, 3) < o.tex) t = Math.min(L, t + (n(x + i, y + j, 5) < 0.5 ? 1 : -1));
      if (o.bev !== false) { if (j === 0 || i === 0) t = 0; else if (j === h - 1) t = L; else if (i === w - 1) t = L - 1; }
      P.px(x + i, y + j, r[Math.max(0, Math.min(L, t))]);
    }
  }
  function ellips(cx, cy, rx, ry, c) {
    const r = R(c), L = r.length - 1;
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const q = (x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5); if (q > 1) continue;
      const l = -0.6 * (x / (rx + 0.5)) - 0.7 * (y / (ry + 0.5)) + 0.4;
      let t = Math.round(((0.9 - l) / 1.6) * (L + 1)); if (!ph) t = Math.max(0, Math.min(L, Math.round(t * 0.8)));
      P.px(cx + x, cy + y, r[Math.max(0, Math.min(L, t))]);
    }
  }
  return { ph, R, lada, ellips, n };
}

// sel-out för Drömgården, mörk kontur för Pixel Heroes
function kontur(stil, P) {
  if (stil === 'dg') { P.kontur(); return; }
  const src = P.d.slice(), w = P.w, h = P.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (src[y * w + x] >= 0) continue;
    for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const c = src[yy * w + xx]; if (c < 0) continue; P.px(x, y, A.mix(A.mul(c, 0.5), 0x160c14, 0.5)); break; }
  }
}

function vagg(stil, P, W, H, golvY, farg) {
  const V = verktyg(stil, P), r = V.R(farg.vagg), rf = V.R(farg.panel), rg = V.R(farg.golv);
  // väggen
  for (let y = 0; y < golvY; y++) for (let x = 0; x < W; x++) {
    let t = 1; if (V.ph) t = y < golvY * 0.5 ? (A.bayer(x, y) < (golvY * 0.5 - y) / (golvY * 0.5) * 0.5 ? 0 : 1) : 1;
    if (!V.ph && x % 24 === 0) t = 2;   // tapetrand
    if (V.ph && (x % 24 === 0)) t = 2;
    P.px(x, y, r[t]);
  }
  // panel med kakel nedtill
  const py = Math.round(golvY - (golvY * 0.32));
  for (let y = py; y < golvY; y++) for (let x = 0; x < W; x++) {
    const tx = x % 10, ty = (y - py) % 8;
    let t = 1; if (tx === 0 || ty === 0) t = V.ph ? 3 : 2; else if (tx === 1 || ty === 1) t = 0;
    if (V.ph && t === 1 && V.n(x, y, 9) < 0.06) t = 2;
    P.px(x, y, rf[t]);
  }
  for (let x = 0; x < W; x++) { P.px(x, py - 1, rf[rf.length - 1]); P.px(x, py - 2, rf[0]); P.px(x, py - 3, rf[1]); }
  // golvet: brädor
  for (let y = golvY; y < H; y++) for (let x = 0; x < W; x++) {
    const rad = Math.floor((y - golvY) / 7), off = (rad * 17) % 31, bx = (x + off) % 31;
    let t = 1; if ((y - golvY) % 7 === 0) t = rg.length - 1; else if (bx === 0) t = rg.length - 2; else if ((y - golvY) % 7 === 1) t = 0;
    if (V.ph && t === 1) t = V.n(x >> 2, y, 4) < 0.3 ? 2 : 1;
    P.px(x, y, rg[t]);
  }
  for (let x = 0; x < W; x++) { P.px(x, golvY, rg[rg.length - 1]); P.px(x, golvY + 1, rg[rg.length - 1]); }
  return V;
}

function fonster(V, P, x, y, w, h) {
  V.lada(x - 3, y - 3, w + 6, h + 6, 0xf4f0e6);
  // himmel och träd
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const sky = V.ph ? (A.bayer(x + i, y + j) < j / h ? 0x8ad0f0 : 0xb8e8f8) : (j < h * 0.6 ? 0xa8e4f0 : 0xb8ecf4);
    P.px(x + i, y + j, sky);
  }
  for (let i = 0; i < w; i++) { const th = Math.round(h * 0.35 + Math.sin(i * 0.5) * 3 + Math.sin(i * 0.17) * 4); for (let j = h - th; j < h; j++) P.px(x + i, y + j, V.R(0x67a63e)[j < h - th + 2 ? 0 : (V.ph && V.n(x + i, y + j) < 0.3 ? 2 : 1)]); }
  for (let i = 4; i < 16; i++) P.px(x + i, y + 5 + Math.round(Math.sin(i * 0.6)), 0xfff8ec);
  // spröjs
  for (let j = 0; j < h; j++) P.px(x + Math.floor(w / 2), y + j, 0xf4f0e6);
  for (let i = 0; i < w; i++) P.px(x + i, y + Math.floor(h / 2), 0xf4f0e6);
}

function tavlaTass(V, P, x, y) {
  V.lada(x, y, 22, 18, 0xc98e52); V.lada(x + 2, y + 2, 18, 14, 0xfff4dc, { bev: false });
  const c = 0xe8604c; for (const [cx, cy, r] of [[11, 11, 3], [7, 7, 1.5], [10, 5.5, 1.5], [13, 5.5, 1.5], [16, 7, 1.5]]) for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 0.5) P.px(x + 2 + cx + i, y + 2 + cy + j - 1, c);
}

const FARG = {
  undersok: { vagg: 0xe8eedc, panel: 0x9ad4cc, golv: 0xc98e52 },
  vantrum: { vagg: 0xf6e4c4, panel: 0xa8c8e8, golv: 0xb98450 },
};

export function ritaRum(stil, typ, W, H, o = {}) {
  const agt = o.agt || {}, key = [stil, typ, W, H, o.bordY, o.golvY, Object.keys(agt).filter((k) => agt[k]).sort().join(',')].join('|');
  let r = CACHE.get(key); if (r) return r;
  const P = A.Pix(W, H), M = A.Pix(W, H);   // M = möbler (får kontur)
  const golvY = o.golvY ?? Math.round(H * (typ === 'undersok' ? 0.66 : 0.6)), bordY = o.bordY ?? Math.round(H * 0.565);
  const V = vagg(stil, P, W, H, golvY, FARG[typ]), Vm = verktyg(stil, M);
  if (typ === 'undersok') {
    fonster(V, P, 10, Math.round(H * 0.2), 34, 30);
    tavlaTass(Vm, M, Math.round(W * 0.5) - 11, Math.round(H * 0.19));
    // skåp med flaskor till höger
    const sx = W - 46, sy = Math.round(H * 0.2);
    Vm.lada(sx, sy, 40, 44, 0xf4f0e6, { tex: 0.05 });
    for (const yy of [sy + 14, sy + 29]) Vm.lada(sx + 2, yy, 36, 2, 0xc8c0b0);
    const fl = [0xe8604c, 0x5a90dc, 0x5ab878, 0xf6d050, 0xa874d0, 0x6cc4e4];
    for (let i = 0; i < 5; i++) { Vm.lada(sx + 4 + i * 7, sy + 6 + (i % 2), 5, 8 - (i % 2), fl[i]); Vm.lada(sx + 5 + i * 7, sy + 4 + (i % 2), 3, 2, 0xfff8ec); }
    for (let i = 0; i < 4; i++) { Vm.lada(sx + 4 + i * 9, sy + 20, 7, 9, fl[(i + 2) % 6]); }
    for (let i = 0; i < 3; i++) Vm.lada(sx + 4 + i * 11, sy + 33, 9, 9, 0xe0c890);
    // lampan över bordet
    const lx = Math.round(W * 0.5);
    for (let y = 0; y < Math.round(H * 0.12); y++) M.px(lx, y, 0x645e58);
    Vm.ellips(lx, Math.round(H * 0.12) + 3, 12, 5, 0xc8ccd8);
    for (let i = -7; i <= 7; i++) M.px(lx + i, Math.round(H * 0.12) + 8, 0xfff0a0);
    // maskiner
    if (agt.rontgen) {
      const rx = W - 30, ry = Math.round(H * 0.36);
      Vm.lada(rx, ry, 26, 20, 0xb0b8c8, { tex: 0.05 }); Vm.lada(rx + 4, ry + 4, 18, 8, 0x3a5888, { bev: false });
      for (let i = 0; i < 3; i++) M.px(rx + 8 + i * 4, ry + 8, 0x8ad0f0);
      M.px(rx + 6, ry + 15, 0x5ab878); M.px(rx + 9, ry + 15, 0xe8604c);
      Vm.lada(rx - 20, ry + 4, 22, 4, 0x8a90a0); Vm.lada(rx - 26, ry + 2, 9, 12, 0xd8dce8);
    }
    if (agt.badkar) {
      const bx = 4, by = golvY + 6;
      Vm.lada(bx, by, 46, 20, 0xf4f4ec); Vm.lada(bx + 2, by + 2, 42, 4, 0x6cc4e4, { bev: false });
      Vm.lada(bx + 4, by + 20, 4, 4, 0xc8c0b0); Vm.lada(bx + 38, by + 20, 4, 4, 0xc8c0b0);
      for (const [x, y, rr] of [[12, -2, 3], [18, -4, 4], [26, -2, 3]]) Vm.ellips(bx + x, by + y, rr, rr, 0xfff8ec);
    }
    if (agt.ultraljud) { const ux = 4, uy = Math.round(H * 0.4); Vm.lada(ux, uy, 22, 18, 0x9aa4b0); Vm.lada(ux + 3, uy + 3, 16, 10, 0x1e2a3a, { bev: false }); for (let i = 0; i < 10; i++) M.px(ux + 5 + i, uy + 8 + Math.round(Math.sin(i) * 2), 0x8ad0f0); }
    // undersökningsbordet
    const bw = Math.round(W * 0.84), bx = Math.round((W - bw) / 2);
    Vm.lada(bx, bordY, bw, 6, 0xc8ccd8, { tex: 0.06 });
    Vm.lada(bx + 4, bordY - 2, bw - 8, 3, 0x86c0a0);
    Vm.lada(Math.round(W / 2) - 6, bordY + 6, 12, golvY - bordY + 4, 0x9aa0b0);
    Vm.lada(Math.round(W / 2) - 20, golvY + 8, 40, 5, 0x8a90a0);
  } else {
    // väntrummet: dörr, disk, bänk, växt, skylt
    const dx = 8, dy = golvY - 60;
    Vm.lada(dx, dy, 30, 60, 0xa46a3a, { tex: 0.06 }); Vm.lada(dx + 4, dy + 4, 22, 24, 0xa8e4f0, { bev: false }); M.px(dx + 24, dy + 34, 0xf6d050); M.px(dx + 24, dy + 35, 0xd8a030);
    fonster(V, P, Math.round(W * 0.33), golvY - 112, 30, 24);
    tavlaTass(Vm, M, Math.round(W * 0.62), golvY - 108);
    // skylt med namnet ritas av spelet ovanpå (text)
    // disken till höger
    const kx = W - 58, ky = golvY - 30;
    Vm.lada(kx, ky, 58, 30, 0xc98e52, { tex: 0.06 }); Vm.lada(kx - 2, ky - 4, 62, 5, 0xe8d8c0);
    Vm.lada(kx + 30, ky - 16, 18, 12, 0x5a6070); Vm.lada(kx + 32, ky - 14, 14, 8, 0x8ad0f0, { bev: false });
    Vm.ellips(kx + 12, ky - 7, 4, 3, 0xf6d050);
    // bänk
    const bx = Math.round(W * 0.3), by = golvY - 18;
    Vm.lada(bx, by, 46, 5, 0xe8604c); Vm.lada(bx, by - 12, 46, 4, 0xe8604c); Vm.lada(bx + 2, by + 5, 3, 13, 0x7c4a2a); Vm.lada(bx + 41, by + 5, 3, 13, 0x7c4a2a);
    // växt
    const vx = W - 72;
    Vm.lada(vx, golvY - 12, 12, 12, 0xd9662b);
    for (const [x, y, rr] of [[6, -18, 6], [1, -24, 5], [11, -25, 5], [6, -31, 5]]) Vm.ellips(vx + x, golvY - 12 + y + 12, rr, rr + 1, 0x67a63e);
    if (agt.akvarium) { const ax = Math.round(W * 0.06), ay = golvY - 104; Vm.lada(ax, ay, 34, 22, 0x5a6070); Vm.lada(ax + 2, ay + 2, 30, 18, 0x6cc4e4, { bev: false }); Vm.ellips(ax + 12, ay + 10, 3, 2, 0xf0843c); Vm.ellips(ax + 22, ay + 14, 2, 2, 0xf6d050); }
    if (agt.soffa) { const sx = Math.round(W * 0.3) + 50, sy = golvY - 16; Vm.lada(sx, sy, 34, 12, 0x7a9ad0); Vm.lada(sx, sy - 10, 34, 10, 0x5a7ac0); Vm.lada(sx - 3, sy - 6, 5, 16, 0x5a7ac0); Vm.lada(sx + 32, sy - 6, 5, 16, 0x5a7ac0); }
    if (agt.matta) { for (let y = golvY + 14; y < golvY + 30; y++) for (let x = Math.round(W * 0.2); x < Math.round(W * 0.8); x++) P.px(x, y, ((x + y) >> 2) % 2 ? 0xe8604c : 0xf2a06c); }
  }
  kontur(stil, M);
  const c = P.canvas(); c.getContext('2d').drawImage(M.canvas(), 0, 0);
  r = { c, bordY, golvY }; CACHE.set(key, r); return r;
}
