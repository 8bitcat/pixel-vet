// Djuren i Pixel Vet. Varje art beskrivs EN gång som former (klot, lemmar, plattor) i enheter, och ritas sedan i
// vald stil: Drömgården (platta varma ramper med 4 toner, sel-out-kontur) eller Pixel Heroes (skulpterade ramper med
// 6 toner och färgskiftning, mörk formföljande kontur, pälsstruktur). k = bildpunkter per enhet (1 enhet ≈ 1 bildpunkt
// i undersökningsrummet). Djuret står i profil med huvudet vänt mot spelaren (stora ögon, söta kinder).
//   ritaDjur(stil, 'hund', { k, min, svans, sjuk, klar, smuts }) → { c, w, h, reg, klor, stygn, ben, oxy }
import './kit.js';
import { Form, ramp, brus } from './form.js';
const A = window.ARK;

// ---------- arterna ----------
// fur = päls, ljus = mage/nosparti, inre = öronens insida, iris = ögonfärg
export const ARTER = {
  hund:    { fur: 0xd99a52, ljus: 0xf8e4c0, orfarg: 0x9a5c2c, inre: 0xe89a8a, iris: 0x6a3e20, nosfarg: 0x3a2828, kropp: [60, 29], huvud: 36, ben: 34, benR: 8.5, oron: 'hang', svans: 'hund', nos: 'hund', mage: true },
  katt:    { fur: 0x9aa2b0, ljus: 0xf2f2ee, inre: 0xf0a0a8, iris: 0x88c048, nosfarg: 0xe88a98, rander: true, kropp: [54, 25], huvud: 34, ben: 30, benR: 6.5, oron: 'spets', svans: 'lang', nos: 'katt', morrhar: true, mage: true },
  kanin:   { fur: 0xeee4d6, ljus: 0xfffaf2, inre: 0xf4a8b0, iris: 0x7a4030, nosfarg: 0xe88a98, kropp: [48, 33], huvud: 32, ben: 13, benR: 9, oron: 'lang', svans: 'boll', nos: 'katt', morrhar: true, tander: true },
  marsvin: { fur: 0xd88440, ljus: 0xfff2e0, flackar: 0xfff2e0, inre: 0xf0a8a0, iris: 0x2a1c1e, nosfarg: 0xd88a90, kropp: [58, 34], huvud: 31, ben: 7, benR: 8, oron: 'rund', svans: null, nos: 'katt', morrhar: true },
  gris:    { fur: 0xf6b4ac, ljus: 0xffd8d0, inre: 0xe88a8a, iris: 0x3a2828, nosfarg: 0xe8928a, kropp: [60, 33], huvud: 34, ben: 22, benR: 8.5, oron: 'gris', svans: 'ring', nos: 'gris' },
  lamm:    { strumpor: 0x5a4844, fur: 0xf6eedc, ljus: 0xfffaf0, ansikte: 0x5a4844, inre: 0xd8a0a0, iris: 0x2a1c1e, nosfarg: 0x3a2a2a, kropp: [54, 31], huvud: 29, ben: 30, benR: 6.5, oron: 'lamm', svans: 'kort', nos: 'lamm', ull: true },
  rav:     { fur: 0xe8803a, ljus: 0xfff4e8, orfarg: 0x5a3428, inre: 0xf4d8c8, iris: 0x8a5a20, nosfarg: 0x3a2828, kropp: [56, 25], huvud: 33, ben: 32, benR: 6.5, oron: 'spets', svans: 'rav', nos: 'rav', mage: true, strumpor: 0x4a2c24 },
};
export const ARTNAMN = Object.keys(ARTER);

// ---------- stilarna ----------
const RC = new Map();
function dgRamp(c) {   // Drömgården: 4 platta toner, ljus → bas → skugga → mörk, varmt
  let R = RC.get('dg' + c); if (R) return R;
  R = [A.mix(c, 0xfff4d8, 0.4), c, A.mix(A.mul(c, 0.8), 0x96643c, 0.16), A.mix(A.mul(c, 0.6), 0x52301e, 0.32)];
  RC.set('dg' + c, R); return R;
}
export const STIL = {
  dg: { namn: 'dg', ramp: dgRamp, flat: 0.3, tex: () => null, glimt: 1 },
  ph: { namn: 'ph', ramp: (c) => ramp(c, 6, { shift: 13 }), flat: 0, tex: (amt, seed) => brus(amt, seed), glimt: 2 },
};

// ---------- ritaren: enheter → bildpunkter ----------
function ritare(F, k, S) {
  const u = (v) => v * k, r = (v) => Math.max(0.7, v * k);
  const opt = (o = {}) => ({ ...o, flat: o.flat ?? S.flat, f: o.f || (o.tex && S.tex(o.tex, o.seed || 1)) || undefined });
  return {
    F, k, S,
    part: (o) => F.part(o),
    ell: (cx, cy, rx, ry, col, o) => F.ell(u(cx), u(cy), r(rx), r(ry), S.ramp(col), opt(o)),
    cap: (x0, y0, x1, y1, r0, r1, col, o) => F.cap(u(x0), u(y0), u(x1), u(y1), r(r0), r(r1), S.ramp(col), opt(o)),
    kedja: (pts, col, o) => F.kedja(pts.map(([x, y, rr]) => [u(x), u(y), r(rr)]), S.ramp(col), opt(o)),
    poly: (pts, col, o) => F.poly(pts.map(([x, y]) => [u(x), u(y)]), S.ramp(col), { l: 0.45, bev: 0.3, ...opt(o) }),
    px: (x, y, c) => F.px(u(x), u(y), c),
    // fylld ellips i fast färg (ögon, kinder, fläckar som inte ska skuggas)
    fyll(cx, cy, rx, ry, c, test) {
      const X = u(cx), Y = u(cy), RX = Math.max(0.5, rx * k), RY = Math.max(0.5, ry * k);
      for (let y = Math.floor(Y - RY - 1); y <= Y + RY + 1; y++) for (let x = Math.floor(X - RX - 1); x <= X + RX + 1; x++) {
        const dx = (x + 0.5 - X) / (RX + 0.25), dy = (y + 0.5 - Y) / (RY + 0.25); if (dx * dx + dy * dy > 1) continue;
        if (test && !test(x, y)) continue;
        F.px(x, y, typeof c === 'function' ? c(dx, dy) : c);
      }
    },
    on: (x, y) => F.has(x, y),
  };
}

// ---------- ögon ----------
// cx, cy, rx, ry i enheter. min: normal | blink | glad | ont | trott | sover
function oga(D, cx, cy, rx, ry, iris, min, sjukt) {
  const { k, S } = D, X = cx * k, Y = cy * k, RX = Math.max(1.2, rx * k), RY = Math.max(1.4, ry * k);
  const mork = 0x2a1a24, vit = 0xfff8ec;
  if (min === 'blink' || min === 'sover' || min === 'glad' || min === 'ont') {
    // stängt öga: en båge (^ glad, v blink, > < ont)
    const w = Math.max(2, Math.round(RX * 1.6)), x0 = Math.round(X - w / 2);
    for (let i = 0; i <= w; i++) {
      const t = (i / w) * 2 - 1;
      let dy = min === 'glad' ? Math.round(Math.abs(t) * RY * 0.55) - Math.round(RY * 0.2) : min === 'ont' ? Math.round((1 - Math.abs(t)) * RY * 0.45) : Math.round((1 - t * t) * RY * 0.35);
      if (min === 'ont') dy = Math.round(Math.abs(t) * RY * 0.5) - 1;
      D.F.px(x0 + i, Math.round(Y) + dy, mork);
      if (S.namn === 'ph' && RX > 3) D.F.px(x0 + i, Math.round(Y) + dy + 1, A.mix(mork, 0x6a4a5a, 0.5));
    }
    if (min === 'ont') { D.F.px(Math.round(X + RX * 0.6), Math.round(Y + RY * 0.9), 0x8ad0f0); D.F.px(Math.round(X + RX * 0.6), Math.round(Y + RY * 0.9) + 1, 0xb8e8ff); }
    return;
  }
  const ir = A.mix(iris, 0xffffff, 0.12), ir2 = A.mul(iris, 0.7);
  for (let y = Math.floor(Y - RY - 1); y <= Y + RY + 1; y++) for (let x = Math.floor(X - RX - 1); x <= X + RX + 1; x++) {
    const dx = (x + 0.5 - X) / (RX + 0.3), dy = (y + 0.5 - Y) / (RY + 0.3), q = dx * dx + dy * dy; if (q > 1) continue;
    let c = mork;
    if (S.namn === 'ph') {
      // iris i nederkanten, ljusare längst ner, pupill i mitten
      if (q < 0.72 && dy > -0.1) c = dy > 0.45 ? ir : ir2;
      if (q < 0.18) c = 0x1a1016;
    } else if (RX >= 2.5 && q < 0.6 && dy > 0.3) c = ir2;
    if (min === 'trott' && dy < -0.15) c = -1;   // halvt öppet: övre locket täcker
    if (c >= 0) D.F.px(x, y, c);
  }
  // ögonlock i trött läge: en mörk linje över
  if (min === 'trott') for (let x = Math.floor(X - RX); x <= X + RX; x++) D.F.px(x, Math.round(Y - RY * 0.15), 0x3a2630);
  if (min !== 'trott') {
    // glimt: stor uppe till vänster, liten nere till höger
    const g = S.namn === 'ph' ? Math.max(1, Math.round(RX * 0.42)) : Math.max(1, Math.round(RX * 0.38));
    const gx = Math.round(X - RX * 0.45), gy = Math.round(Y - RY * 0.5);
    for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) D.F.px(gx + i, gy + j, vit);
    if (RX >= 2.5) D.F.px(Math.round(X + RX * 0.4), Math.round(Y + RY * 0.35), S.namn === 'ph' ? 0xe8f0ff : vit);
  }
  if (sjukt) {   // rött, svullet öga: rosa ring
    for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; D.F.px(Math.round(X + Math.cos(t) * (RX + 1.2)), Math.round(Y + Math.sin(t) * (RY + 1.2)), 0xe8606a); }
  }
}

// ---------- själva djuret ----------
const W = 250, H = 210, G = 200;   // ruta i enheter, G = där tassarna står
export function ritaDjur(stilNamn, art, o = {}) {
  const S = STIL[stilNamn] || STIL.dg, a = ARTER[art] || ARTER.hund, k = o.k || 0.7;
  const sjuk = o.sjuk || {}, klar = o.klar || {}, min = o.min || 'normal', vift = o.svans || 0;
  const w = Math.ceil(W * k), h = Math.ceil(H * k);
  const F = Form(w, h), D = ritare(F, k, S);
  const [rx, ry] = a.kropp, hr = a.huvud, bx = 112, by = G - a.ben - ry * 0.55;
  const hx = bx + rx * 0.78, hy = by - ry * 0.5 - hr * 0.42;
  const fur = a.fur, tex = 0.12;
  const reg = {};
  const P = (x, y, r) => ({ x: x * k, y: y * k, r: r * k });

  // ben: bortre först (mörkare), sedan kroppen, sedan de närmre
  const benTop = by + ry * 0.15, benBot = G - 5;
  const benX = { bak: bx - rx * 0.58, fram: bx + rx * 0.5 };
  const brutet = sjuk.benbrott && !klar.benbrott;
  const ben = (x, far, namn) => {
    const svull = !far && namn === 'fram' && brutet ? 2.2 : 0, knack = !far && namn === 'fram' && brutet ? -4 : 0;
    D.part();
    if (a.ben > 16) D.kedja([[x, benTop, a.benR * 1.15], [x + knack, (benTop + benBot) / 2, a.benR + svull], [x, benBot, a.benR * 0.85 + svull * 0.5]], far ? A.mul(fur, 0.86) : fur, { dl: far ? -0.18 : 0, tex, seed: 3 });
    else D.cap(x, benTop, x, benBot, a.benR * 1.1, a.benR * 0.9, far ? A.mul(fur, 0.86) : fur, { dl: far ? -0.18 : 0, tex, seed: 3 });
    if (a.strumpor && !far) { D.part({ line: false }); D.cap(x, (benTop + benBot) / 2 + 6, x, benBot, a.benR * 0.95, a.benR * 0.86, a.strumpor, { tex, seed: 4 }); }
    // tass
    D.part();
    D.ell(x + 2.5, G - 4, a.benR * 1.3, 4.6, far ? A.mul(a.strumpor || fur, 0.86) : (a.strumpor || A.mix(fur, a.ljus, 0.25)), { dl: far ? -0.2 : 0 });
  };
  ben(benX.bak + 8, true, 'bak'); ben(benX.fram + 8, true, 'fram');

  // svans (bakom kroppen)
  const ax = bx - rx * 0.9, ay = by - ry * 0.25, rot = (pts) => pts.map(([x, y, r]) => { const dx = x - ax, dy = y - ay, c = Math.cos(vift), s = Math.sin(vift); return [ax + dx * c - dy * s, ay + dx * s + dy * c, r]; });
  D.part();
  if (a.svans === 'hund') D.kedja(rot([[ax + 4, ay + 2, 6], [ax - 12, ay - 8, 5.2], [ax - 18, ay - 24, 4.4], [ax - 14, ay - 38, 3.4]]), fur, { tex, seed: 5 });
  else if (a.svans === 'lang') D.kedja(rot([[ax + 4, ay + 6, 5], [ax - 14, ay + 4, 4.6], [ax - 26, ay - 10, 4.2], [ax - 26, ay - 30, 4], [ax - 16, ay - 42, 3.6]]), fur, { tex, seed: 5 });
  else if (a.svans === 'rav') { D.kedja(rot([[ax + 4, ay + 2, 7], [ax - 10, ay + 7, 10], [ax - 22, ay + 9, 12], [ax - 34, ay + 6, 12], [ax - 46, ay - 1, 10], [ax - 55, ay - 9, 6]]), fur, { tex, seed: 5 }); D.part({ line: false }); const t = rot([[ax - 50, ay - 5, 6.5]])[0]; D.ell(t[0], t[1], 7.5, 6.5, a.ljus); }
  else if (a.svans === 'boll') D.ell(ax + 2, ay - 2, 12, 11, a.ljus, { tex: 0.2, seed: 5 });
  else if (a.svans === 'ring') D.kedja(rot([[ax + 4, ay, 3.2], [ax - 6, ay - 4, 3], [ax - 8, ay - 12, 2.8], [ax - 2, ay - 14, 2.6], [ax - 2, ay - 8, 2.4]]), fur);
  else if (a.svans === 'kort') D.ell(ax + 1, ay - 1, 9, 7, a.fur, { tex: 0.2 });
  reg.svans = P(ax - 10, ay - 10, 18);

  // kroppen
  D.part();
  if (a.ull) {
    // ullen: en klump av små klot
    D.ell(bx, by, rx * 0.9, ry * 0.85, A.mul(fur, 0.92));
    for (let j = -1; j <= 1; j++) for (let i = -3; i <= 3; i++) {
      const x = bx + i * rx * 0.27 + (j & 1) * 6, y = by + j * ry * 0.5; const q = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2; if (q > 0.95) continue;
      D.ell(x, y, 12.5, 11, fur, { tex: 0.08, seed: i * 7 + j });
    }
  } else D.ell(bx, by, rx, ry, fur, { tex, seed: 1 });
  const iKropp = (x, y) => D.on(x, y);
  // mage/bröst i ljus ton, fläckar, ränder
  if (a.mage) { D.part({ line: false, shadow: false }); F.clip = iKropp; D.ell(bx + rx * 0.3, by + ry * 0.62, rx * 0.68, ry * 0.5, a.ljus, { tex: 0.08, seed: 2 }); F.clip = null; }
  if (a.flackar) {
    D.part({ line: false, shadow: false }); F.clip = iKropp;
    D.ell(bx - rx * 0.35, by - ry * 0.2, rx * 0.38, ry * 0.62, a.flackar, { tex: 0.08 }); D.ell(bx + rx * 0.55, by + ry * 0.3, rx * 0.3, ry * 0.5, a.flackar, { tex: 0.08 });
    F.clip = null;
  }
  if (a.rander) {   // tigerränder: mörkare band över ryggen
    D.part({ line: false, shadow: false }); F.clip = iKropp;
    for (let i = -2; i <= 2; i++) D.cap(bx + i * 16 - 3, by - ry * 1.1, bx + i * 16 + 4, by - ry * 0.1, 3.2, 1.2, A.mul(fur, 0.66));
    F.clip = null;
  }
  reg.kropp = P(bx, by, Math.min(rx, ry) * 1.1);
  reg.rygg = P(bx - rx * 0.2, by - ry * 0.55, ry * 0.7);
  reg.sida = P(bx - rx * 0.15, by + ry * 0.1, ry * 0.6);
  reg.brost = P(bx + rx * 0.62, by + ry * 0.1, ry * 0.6);
  reg.mage = P(bx + rx * 0.15, by + ry * 0.6, ry * 0.55);

  // närmre ben
  ben(benX.bak, false, 'bak'); ben(benX.fram, false, 'fram');
  // lår och skuldra framför benens överdel, så att benen växer ur kroppen
  const kort = a.ben <= 16;
  D.part({ line: false });
  if (!a.ull) {
    D.ell(benX.bak + (kort ? 2 : 0), by + ry * (kort ? 0.25 : 0.1), rx * (kort ? 0.42 : 0.3), ry * (kort ? 0.78 : 0.68), fur, { tex, seed: 12 });
    D.ell(benX.fram, by + ry * 0.12, rx * 0.2, ry * 0.58, fur, { tex, seed: 13 });
  }
  if (kort) { D.part(); D.ell(benX.bak + 8, G - 4.5, a.benR * 1.9, 4.6, A.mix(fur, a.ljus, 0.3)); }
  reg.framben = P(benX.fram, (benTop + benBot) / 2 + 4, Math.max(14, (benBot - benTop) * 0.55));
  reg.bakben = P(benX.bak, (benTop + benBot) / 2 + 4, Math.max(14, (benBot - benTop) * 0.55));
  reg.tass_fram = P(benX.fram + 3, G - 5, 12);
  reg.tass_bak = P(benX.bak + 3, G - 5, 12);
  // gips på frambenet
  if (klar.benbrott) {
    D.part();
    D.cap(benX.fram, (benTop + benBot) / 2 - 6, benX.fram, benBot + 1, a.benR + 2.8, a.benR + 2.2, 0xf4f0e6);
    if (o.gips != null && o.gips < 1) { /* delvis lindat ritas av spelet */ }
  }
  // klor: tre per närmre tass
  const klor = [], langa = sjuk.klor && !klar.klor, klippt = o.klippt || [];
  for (const [x, fram] of [[benX.fram + (a.ben <= 16 ? 0 : 0), 1], [benX.bak + (a.ben <= 16 ? 8 : 0), 0]]) for (let i = 0; i < 3; i++) {
    const n = klor.length, kx = x + 2.5 + a.benR * (fram || a.ben > 16 ? 1.3 : 1.9) - 1.5 - i * 3.2, ky = G - 2.2, L = langa && !klippt.includes(n) ? 7 - i * 0.8 : 2.2;
    D.part({ shadow: false });
    D.cap(kx, ky, kx + L * 0.75, ky + L * 0.35, 1.25, 0.7, 0xece0c8);
    klor.push({ x: (kx + L * 0.5) * k, y: (ky + 1) * k, fram });
  }

  // tagg i baktassen
  if (sjuk.tagg && !klar.tagg) { D.part(); D.poly([[benX.bak - 3, G - 7], [benX.bak - 12, G - 18], [benX.bak + 1, G - 8]], 0x7a5a2c, { l: 0.2 }); }
  reg.tagg = P(benX.bak - 6, G - 12, 10);

  // sår på sidan
  const sar = { x: bx - rx * 0.15, y: by + ry * 0.05 };
  reg.sar = P(sar.x, sar.y, 14);
  const stygn = [];
  if (sjuk.sar) {
    const sydd = (o.stygn ?? (klar.sar ? 99 : 0));
    for (let i = 0; i < 4; i++) stygn.push({ x: (sar.x - 9 + i * 6) * k, y: (sar.y - 3 + i * 2) * k });
    if (!klar.sar || o.visaSar) {
      D.part({ line: false, shadow: false }); F.clip = iKropp;
      D.cap(sar.x - 11, sar.y - 4, sar.x + 11, sar.y + 4, 2.4, 2.4, 0xd84a4a);
      F.clip = null;
      if (o.tvattat !== true && !klar.sar) { D.fyll(sar.x - 4, sar.y + 6, 3, 2, 0xa83038); }
    }
    for (let i = 0; i < Math.min(4, sydd); i++) { const s = stygn[i]; D.F.px(s.x, s.y - 1, 0x2a2440); D.F.px(s.x, s.y, 0x2a2440); D.F.px(s.x, s.y + 1, 0x2a2440); D.F.px(s.x - 1, s.y, 0x2a2440); D.F.px(s.x + 1, s.y, 0x2a2440); }
    if (klar.sar) { D.part(); F.clip = iKropp; D.cap(sar.x, sar.y - ry * 0.9, sar.x + 4, sar.y + ry * 0.9, 7, 7, 0xf4f0e6); F.clip = null; }
  }

  // öronen bakom huvudet
  const s2 = [-1, 1];
  const inreF = sjuk.ora && !klar.ora ? 0xe0444c : a.inre;
  if (a.oron === 'spets') for (const s of s2) {
    D.part(); D.poly([[hx + s * hr * 0.9, hy - hr * 0.15], [hx + s * hr * 0.74, hy - hr * 1.22], [hx + s * hr * 0.16, hy - hr * 0.8]], a.orfarg && s < 0 ? a.fur : a.fur, { tex, seed: 7 });
    D.part({ line: false, shadow: false }); D.poly([[hx + s * hr * 0.78, hy - hr * 0.35], [hx + s * hr * 0.7, hy - hr * 1.02], [hx + s * hr * 0.32, hy - hr * 0.78]], inreF, { l: 0.2, bev: 0.2 });
    if (a.orfarg) { D.part({ line: false }); D.poly([[hx + s * hr * 0.8, hy - hr * 0.95], [hx + s * hr * 0.74, hy - hr * 1.22], [hx + s * hr * 0.56, hy - hr * 1.08]], a.orfarg); }
  }
  if (a.oron === 'lang') for (const s of s2) {
    const t = s < 0 ? -0.25 : 0.1;
    D.part(); D.cap(hx + s * hr * 0.32, hy - hr * 0.55, hx + s * hr * (0.55 + t), hy - hr * 1.95, hr * 0.24, hr * 0.2, a.fur, { tex, seed: 8 });
    D.part({ line: false, shadow: false }); D.cap(hx + s * hr * 0.33, hy - hr * 0.75, hx + s * hr * (0.53 + t), hy - hr * 1.82, hr * 0.12, hr * 0.1, inreF, { flat: 0.6 });
  }
  if (a.oron === 'rund') for (const s of s2) {
    D.part(); D.ell(hx + s * hr * 0.8, hy - hr * 0.6, hr * 0.3, hr * 0.22, A.mul(a.fur, 0.9), { rot: s * 0.5 });
    D.part({ line: false, shadow: false }); D.ell(hx + s * hr * 0.8, hy - hr * 0.58, hr * 0.17, hr * 0.12, inreF, { rot: s * 0.5, flat: 0.5 });
  }
  if (a.oron === 'gris') for (const s of s2) {
    D.part(); D.poly([[hx + s * hr * 0.42, hy - hr * 0.72], [hx + s * hr * 1.08, hy - hr * 1.1], [hx + s * hr * 0.98, hy - hr * 0.28]], a.fur);
    D.part({ line: false, shadow: false }); D.poly([[hx + s * hr * 0.6, hy - hr * 0.7], [hx + s * hr * 0.98, hy - hr * 0.95], [hx + s * hr * 0.92, hy - hr * 0.45]], inreF, { l: 0.2, bev: 0.15 });
  }

  // huvudet
  D.part();
  const huvudFarg = a.ansikte || fur;
  if (a.ull) { // ullig lugg bakom ansiktet
    for (let i = -2; i <= 2; i++) D.ell(hx + i * hr * 0.3, hy - hr * 0.78 + Math.abs(i) * 4, 10, 9, fur, { tex: 0.08, seed: 20 + i });
    D.part();
  }
  D.ell(hx, hy, hr * (a.ull ? 0.82 : 1.06), hr * (a.ull ? 0.9 : 0.96), huvudFarg, { tex, seed: 9 });
  if (a.rander) { D.part({ line: false, shadow: false }); F.clip = (x, y) => D.on(x, y); for (const i of [-1, 0, 1]) D.cap(hx + i * 7, hy - hr * 0.95, hx + i * 5, hy - hr * 0.6, 2.6, 1, A.mul(fur, 0.66)); F.clip = null; }
  if (a.ull) { D.part({ line: false }); for (let i = -1; i <= 1; i++) D.ell(hx + i * hr * 0.34, hy - hr * 0.72, 8.5, 7.5, fur, { tex: 0.08, seed: 30 + i }); }
  reg.huvud = P(hx, hy, hr);
  reg.nacke = P(hx - hr * 0.78, hy + hr * 0.4, 10);

  // nosparti
  const kind = a.morrhar;
  if (a.nos === 'hund') { D.part({ line: false }); D.ell(hx, hy + hr * 0.44, hr * 0.46, hr * 0.33, a.ljus, { tex: 0.06, seed: 10 }); }
  if (a.nos === 'katt') { D.part({ line: false }); for (const s of s2) D.ell(hx + s * hr * 0.15, hy + hr * 0.42, hr * 0.19, hr * 0.15, a.ljus, { tex: 0.05 }); }
  if (a.nos === 'rav') { D.part({ line: false, shadow: false }); F.clip = (x, y) => D.on(x, y); for (const s of s2) D.ell(hx + s * hr * 0.42, hy + hr * 0.5, hr * 0.42, hr * 0.36, a.ljus, { tex: 0.05 }); F.clip = null; D.part({ line: false }); D.ell(hx, hy + hr * 0.5, hr * 0.28, hr * 0.24, a.ljus, { tex: 0.05 }); }
  if (a.nos === 'gris') { D.part(); D.ell(hx, hy + hr * 0.4, hr * 0.36, hr * 0.26, a.nosfarg, { flat: 0.2 }); }
  if (a.nos === 'lamm') { D.part({ line: false }); D.ell(hx, hy + hr * 0.45, hr * 0.4, hr * 0.3, A.mix(a.ansikte, 0xffffff, 0.12)); }
  // hängöron framför huvudet
  if (a.oron === 'hang') for (const s of s2) { D.part(); D.ell(hx + s * hr * 0.9, hy + hr * 0.08, hr * 0.27, hr * 0.56, a.orfarg, { rot: s * -0.28, tex, seed: 11 }); }
  if (a.oron === 'lamm') for (const s of s2) { D.part(); D.ell(hx + s * hr * 0.98, hy - hr * 0.12, hr * 0.38, hr * 0.15, a.ansikte, { rot: s * 0.35 }); D.part({ line: false, shadow: false }); D.ell(hx + s * hr * 1.0, hy - hr * 0.1, hr * 0.24, hr * 0.07, inreF, { rot: s * 0.35, flat: 0.5 }); }
  reg.ora = P(hx + (a.oron === 'hang' ? -hr * 0.9 : a.oron === 'lang' ? -hr * 0.5 : -hr * 0.72), hy - (a.oron === 'hang' ? -hr * 0.05 : a.oron === 'lang' ? hr * 1.4 : hr * 0.72), hr * 0.38);

  // ansiktet i fasta färger
  const ey = hy + hr * 0.02, ex = hr * 0.4, er = hr * 0.19, ery = hr * 0.22;
  const oMin = min === 'normal' && sjuk.feber && !klar.feber ? 'trott' : min;
  oga(D, hx - ex, ey, er, ery, a.iris, oMin, false);
  oga(D, hx + ex, ey, er, ery, a.iris, sjuk.oga && !klar.oga && oMin === 'normal' ? 'trott' : oMin, sjuk.oga && !klar.oga);
  reg.oga = P(hx + ex, ey, hr * 0.28);
  // kinder
  const kind2 = sjuk.feber && !klar.feber ? 0xe85050 : 0xf28a8a;
  for (const s of s2) D.fyll(hx + s * hr * 0.62, hy + hr * 0.36, hr * 0.13, hr * 0.08, (dx, dy) => A.mix(huvudFarg === fur ? fur : huvudFarg, kind2, 0.62), (x, y) => D.on(x, y));
  // nos
  const nosY = a.nos === 'rav' ? hy + hr * 0.38 : a.nos === 'hund' ? hy + hr * 0.3 : a.nos === 'gris' ? hy + hr * 0.4 : hy + hr * 0.3;
  if (a.nos === 'hund' || a.nos === 'lamm' || a.nos === 'rav') {
    D.fyll(hx, nosY, hr * 0.15, hr * 0.1, (dx, dy) => dy < -0.3 && dx < 0 ? 0x8a7070 : a.nosfarg);
  } else if (a.nos === 'gris') {
    for (const s of s2) D.fyll(hx + s * hr * 0.12, nosY, hr * 0.055, hr * 0.09, 0x9a4a4a);
  } else {
    D.fyll(hx, nosY - hr * 0.02, hr * 0.09, hr * 0.06, a.nosfarg);
  }
  // mun
  const mY = (a.nos === 'gris' ? hy + hr * 0.7 : hy + hr * 0.52) * k, mX = hx * k, mw = Math.max(2, Math.round(hr * k * 0.16));
  const mork = 0x4a2a30;
  if (min === 'glad' || min === 'ont') {
    // öppen mun med tunga
    const ow = Math.max(2, Math.round(hr * k * 0.15)), oh = Math.max(2, Math.round(hr * k * (min === 'ont' ? 0.08 : 0.13)));
    for (let y = 0; y < oh; y++) for (let x = -ow; x <= ow; x++) { if (Math.abs(x) > ow - (y === oh - 1 ? 1 : 0)) continue; F.px(Math.round(mX + x), Math.round(mY + y), y >= oh - Math.ceil(oh / 2) && min === 'glad' ? 0xe86a78 : mork); }
  } else {
    F.px(Math.round(mX), Math.round(mY) - 1, mork);
    for (let i = 1; i <= mw; i++) { F.px(Math.round(mX - i), Math.round(mY) + (i === mw ? -1 : 0), mork); F.px(Math.round(mX + i), Math.round(mY) + (i === mw ? -1 : 0), mork); }
  }
  if (a.tander && min !== 'ont') { F.px(Math.round(mX), Math.round(mY) + 1, 0xfff8ec); F.px(Math.round(mX) + 1, Math.round(mY) + 1, 0xfff8ec); if (k > 0.5) { F.px(Math.round(mX), Math.round(mY) + 2, 0xf0e4cc); F.px(Math.round(mX) + 1, Math.round(mY) + 2, 0xf0e4cc); } }
  reg.mun = { x: mX, y: mY, r: hr * k * 0.3 };
  // morrhår
  if (kind && k > 0.35) for (const s of s2) for (let i = 0; i < 2; i++) {
    const x0 = (hx + s * hr * 0.32) * k, y0 = (hy + hr * (0.42 + i * 0.1)) * k, L = hr * k * 0.42;
    for (let j = 0; j < L; j++) F.px(Math.round(x0 + s * j), Math.round(y0 + (j / L) * (i ? 2 : -1) * k * 4), 0x6a5a5a);
  }

  // fästing på nacken
  if (sjuk.fasting && !klar.fasting) {
    D.part(); D.ell(hx - hr * 0.78, hy + hr * 0.4, 4.2, 3.4, 0x5a4a50, { rot: 0.4 }); D.ell(hx - hr * 0.72, hy + hr * 0.36, 1.8, 1.6, 0x2a2030);
  }
  // lera: klumpar som tvättas bort
  if (sjuk.smuts && !klar.smuts) {
    const n = Math.ceil(10 * (o.smuts ?? 1));
    D.part({ line: false, shadow: false }); F.clip = (x, y) => D.on(x, y);
    // stänk: en klump med droppar runt och en blank fläck, så att det ser ut som lera och inte som pälsfläckar
    const fl = [[bx - 30, by - 10, 12, 7], [bx + 10, by + 14, 14, 8], [benX.fram, benBot - 12, 8, 9], [bx + 34, by - 10, 9, 6], [benX.bak, benBot - 9, 8, 8], [bx - 8, by - 22, 9, 5], [bx - 44, by + 8, 8, 6], [benX.fram + 6, benBot - 26, 6, 6], [bx + 24, by - 24, 7, 5], [benX.bak - 6, benBot - 24, 6, 6]];
    for (let i = 0; i < n && i < fl.length; i++) {
      const [x, y, w2, h2] = fl[i], s = i % 2 ? 1 : -1;
      D.ell(x, y, w2, h2, 0x6e4626, { tex: 0.25, seed: i, rot: s * 0.3 });
      D.ell(x + s * (w2 + 3), y - h2 * 0.4, 2.6, 2.4, 0x6e4626); D.ell(x - s * (w2 * 0.6), y + h2 + 2, 2.2, 2.2, 0x6e4626);
      D.ell(x - w2 * 0.35, y - h2 * 0.35, w2 * 0.3, h2 * 0.25, 0xa8784a);
    }
    F.clip = null;
  }

  // skelettet (för röntgen): ben som lemmar i enheter → bildpunkter
  const skel = [];
  const b = (x0, y0, x1, y1, r) => skel.push({ x0: x0 * k, y0: y0 * k, x1: x1 * k, y1: y1 * k, r: Math.max(1, r * k) });
  b(bx - rx * 0.9, by - ry * 0.2, hx - hr * 0.6, hy + hr * 0.4, 3);                  // ryggrad
  for (let i = 0; i < 5; i++) { const x = bx - rx * 0.2 + i * rx * 0.16; b(x, by - ry * 0.35, x + 3, by + ry * 0.45, 1.4); }  // revben
  for (const [x, top] of [[benX.fram, benTop - 6], [benX.bak, benTop - 6]]) { b(x, top, x, (top + benBot) / 2, a.benR * 0.38); b(x, (top + benBot) / 2 + 1, x, benBot, a.benR * 0.32); }
  const bryt = { x: benX.fram * k, y: ((benTop - 6 + benBot) / 2 + (benBot - benTop) * 0.25) * k };

  const Pp = F.bake(S.namn === 'dg' ? { outline: false } : {});
  if (S.namn === 'dg') Pp.kontur();
  const c = Pp.canvas();
  // ytterkanterna av det som ritats (för att placera djuret)
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Pp.d[y * w + x] >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { c, w, h, bbox: { x0, y0, x1, y1 }, reg, klor, stygn, skel, bryt, huvud: { x: hx * k, y: hy * k, r: hr * k }, fot: { x: bx * k, y: G * k }, sk: { x: bx * k, rx: (rx + 10) * k } };
}

// röntgenbild: djurets siluett i blått + skelettet, brottet syns som en spricka
export function ritaRontgen(r, sjukt) {
  const c = document.createElement('canvas'); c.width = r.w; c.height = r.h;
  const g = c.getContext('2d'); g.drawImage(r.c, 0, 0);
  const im = g.getImageData(0, 0, r.w, r.h), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255;
    d[i] = 40 + l * 30; d[i + 1] = 70 + l * 40; d[i + 2] = 110 + l * 40; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // benen: ljusa lemmar med mörk kant
  const ben = (b, col) => {
    const n = Math.ceil(Math.hypot(b.x1 - b.x0, b.y1 - b.y0));
    for (let i = 0; i <= n; i++) {
      const t = i / Math.max(1, n), x = b.x0 + (b.x1 - b.x0) * t, y = b.y0 + (b.y1 - b.y0) * t;
      if (sjukt && Math.hypot(x - r.bryt.x, y - r.bryt.y) < 1.6) continue;   // sprickan
      g.fillStyle = col; g.fillRect(Math.round(x - b.r), Math.round(y - b.r), Math.round(b.r * 2), Math.round(b.r * 2));
    }
  };
  for (const b of r.skel) ben({ ...b, r: b.r + 1 }, '#5a86b0');
  for (const b of r.skel) ben(b, '#e8f4ff');
  // skallen
  const hu = r.huvud; g.fillStyle = '#5a86b0'; g.beginPath(); g.ellipse(hu.x, hu.y, hu.r * 0.8 + 1, hu.r * 0.72 + 1, 0, 0, 7); g.fill();
  g.fillStyle = '#d8ecff'; g.beginPath(); g.ellipse(hu.x, hu.y, hu.r * 0.8, hu.r * 0.72, 0, 0, 7); g.fill();
  g.fillStyle = '#3a5a88'; for (const s of [-1, 1]) g.fillRect(Math.round(hu.x + s * hu.r * 0.4 - hu.r * 0.15), Math.round(hu.y - hu.r * 0.1), Math.round(hu.r * 0.3), Math.round(hu.r * 0.3));
  if (sjukt) { g.fillStyle = '#ff5a5a'; const x = Math.round(r.bryt.x), y = Math.round(r.bryt.y); g.fillRect(x - 4, y - 1, 2, 1); g.fillRect(x + 3, y, 2, 1); g.fillRect(x - 3, y + 2, 1, 1); }
  return c;
}
