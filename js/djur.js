// Djuren i Pixel Vet. Varje art beskrivs EN gång som former (klot, lemmar, plattor) i enheter, och ritas sedan i
// vald stil: Drömgården (platta varma ramper med 4 toner, sel-out-kontur) eller Pixel Heroes (skulpterade ramper med
// 6 toner och färgskiftning, mörk formföljande kontur, pälsstruktur). k = bildpunkter per enhet.
// Djuret SITTER vänt mot spelaren (Carl 19 dec: «kolla med andra pixlade djur på nätet»): stort huvud, tassar med
// tår, lår som syns på sidorna, svans ut åt sidan, halsband, bringa och teckningar per art – som söta husdjur i
// pixelspel brukar ritas, och det fyller en stående telefonskärm bättre än ett djur i profil.
//   ritaDjur(stil, 'hund', { k, min, svans, sjuk, klar, smuts }) → { c, w, h, bbox, reg, klor, stygn, skel, bryt, huvud }
import './kit.js';
import { Form } from './form.js';
const A = window.ARK;

// ---------- arterna ----------
// huvud/kropp/lar/fot = [rx, ry] i enheter, ben = [tjocklek upptill, nedtill]. fur = päls, ljus = bringa/nos,
// inre = örats insida, iris = ögonfärg, morkt = teckningar (strumpor, örbaksidor, ränder)
export const ARTER = {
  hund: { fur: 0xd88c46, ljus: 0xfff0d8, orfarg: 0x9a5628, inre: 0xe89a8a, iris: 0x5a3218, nosfarg: 0x3a2828,
    huvud: [48, 42], pa: 0.1, kropp: [34, 44], lar: [24, 24], ben: [8.5, 8], fot: [11, 5.5],
    oron: 'hang', svans: 'hund', nos: 'hund', halsband: 0xd84848, bricka: 0xf0c040, bringa: true, bles: true, vitaTassar: true },
  katt: { fur: 0x9ca4b2, ljus: 0xf8f6f0, inre: 0xf4a4ac, iris: 0x8ac040, nosfarg: 0xe88a98, morkt: 0x5e6474,
    huvud: [46, 38], pa: 0.13, kropp: [29, 42], lar: [22, 23], ben: [6.5, 6], fot: [9, 5],
    oron: 'spets', svans: 'katt', nos: 'katt', morrhar: true, rander: true, halsband: 0x4aa0dc, bjalla: 0xf0c040, bringa: true, vitaTassar: true, tofsar: true },
  kanin: { fur: 0xb8906e, ljus: 0xfffaf2, inre: 0xf4a8b0, iris: 0x4a2a20, nosfarg: 0xe88a98,
    huvud: [38, 33], pa: 0.16, kropp: [38, 34], lar: [23, 23], ben: [6, 5.5], fot: [14, 6], fotUt: 4,
    oron: 'lang', svans: 'boll', nos: 'katt', morrhar: true, tander: true, bles: true, bringa: true, vitaTassar: true },
  marsvin: { fur: 0xd88440, ljus: 0xfff6ea, inre: 0xf0a8a0, iris: 0x2a1c1e, nosfarg: 0xd88a90,
    huvud: [38, 31], pa: 0.16, kropp: [50, 35], lar: null, ben: [4.5, 4.5], fot: [6, 4], hals: 12,
    oron: 'rund', svans: null, nos: 'katt', morrhar: true, bles: true, flackar: true, virvel: true },
  gris: { fur: 0xf6b4ac, ljus: 0xffd8d0, inre: 0xe88a8a, iris: 0x3a2828, nosfarg: 0xec9a92, morkt: 0x9a5a5a,
    huvud: [47, 39], pa: 0.12, kropp: [37, 42], lar: [26, 25], ben: [8, 7.5], fot: [8.5, 5],
    oron: 'gris', svans: 'ring', nos: 'gris', klovar: true },
  lamm: { fur: 0xf8f0e0, ljus: 0xfffaf0, ansikte: 0x5a4844, inre: 0xe0a0a0, iris: 0x2a1c1e, nosfarg: 0x3a2a2a, morkt: 0x5a4844,
    huvud: [35, 41], kropp: [36, 42], lar: [24, 24], ben: [5.5, 5], fot: [7, 4.5],
    oron: 'lamm', svans: 'kort', nos: 'lamm', ull: true, halsband: 0xd84848, bjalla: 0xf0c040, klovar: true, strumpor: true },
  rav: { fur: 0xe8803a, ljus: 0xfff6ec, inre: 0xfff0e4, iris: 0xb07a20, nosfarg: 0x2e2226, morkt: 0x4a2c24,
    huvud: [45, 37], pa: 0.1, kropp: [29, 42], lar: [22, 23], ben: [6.5, 6], fot: [9, 5],
    oron: 'rav', svans: 'rav', nos: 'rav', bringa: true, vitaKinder: true, strumpor: true, tofsar: true },
  // s1: fem nya arter (apprapporten 19 dec)
  hamster: { fur: 0xe0a050, ljus: 0xfff6ea, inre: 0xf0a8a0, iris: 0x2a1c1e, nosfarg: 0xe88a98,
    huvud: [40, 34], pa: 0.18, kropp: [46, 38], lar: null, ben: [4, 4], fot: [6, 4], hals: 14,
    oron: 'rund', svans: null, nos: 'katt', morrhar: true, kindpasar: true, bringa: true },
  igelkott: { fur: 0xe8c8a0, ljus: 0xfff0dc, inre: 0xe8a0a0, iris: 0x2a1c1e, nosfarg: 0x2e2226,
    huvud: [36, 32], kropp: [42, 36], lar: null, ben: [4, 4], fot: [7, 4], hals: 12,
    oron: 'rund', svans: null, nos: 'rav', taggar: 0x6a4a3a, bringa: true, utan: ['fasting'] },
  papegoja: { fur: 0x4cb848, ljus: 0xf6d050, inre: 0xe8a0a0, iris: 0x2a1c1e, nosfarg: 0x3a3a3a,
    huvud: [36, 34], kropp: [32, 44], lar: null, ben: [3, 3], fot: [7, 3.5], hals: 6, tassfarg: 0x9a8a90,
    oron: null, svans: 'fagel', nos: 'nabb', vingar: 0x3a8ad8, topp: 0xe84a4a, bringa: true, utan: ['ora', 'fasting', 'smuts', 'benbrott'] },
  // s9: ugglan kommer bara som vilt djur och släpps ut genom fönstret när den är frisk
  uggla: { fur: 0x9a6a44, ljus: 0xf2dcb4, inre: 0xe8a0a0, iris: 0xf6c030, nosfarg: 0x3a3a3a, morkt: 0x5a3a24,
    huvud: [40, 36], kropp: [34, 42], lar: null, ben: [3, 3], fot: [7, 3.5], hals: 4, tassfarg: 0xd8b060,
    oron: null, svans: null, nos: 'nabb', vingar: 0x7a5032, orontofsar: true, ugglaAnsikte: true, bringa: true, vild: 1, utan: ['ora', 'fasting', 'smuts', 'benbrott', 'klor'] },
  fol: { fur: 0xa86a3a, ljus: 0xfff0dc, inre: 0xe8a090, iris: 0x3a2218, nosfarg: 0x3a2828, morkt: 0x4a2c24,
    huvud: [36, 44], pa: -0.06, kropp: [30, 44], lar: [22, 24], ben: [7, 6.5], fot: [8, 5],
    oron: 'hast', svans: 'hast', nos: 'hast', man: true, bles: true, klovar: true, utan: ['klor'] },
  skoldpadda: { fur: 0x8cc06a, ljus: 0xe8d890, inre: 0xe8a0a0, iris: 0x2a1c1e, nosfarg: 0x4a6a3a,
    huvud: [34, 29], pa: 0.08, kropp: [56, 38], lar: null, ben: [6, 6], fot: [12, 6], hals: 18,
    oron: null, svans: null, nos: 'katt', skal: 0x9a7038, utan: ['ora', 'fasting', 'smuts'] },
};
export const ARTNAMN = Object.keys(ARTER);

// ---------- stilarna ----------
const RC = new Map();
function dgRamp(c) {   // Drömgården: platta toner glans → ljus → bas → skugga → djup → mörk, varmt med lila skugga
  let R = RC.get('dg' + c); if (R) return R;
  R = [A.mix(c, 0xfff6dc, 0.5), A.mix(c, 0xfff0cc, 0.24), c, A.mix(A.mul(c, 0.86), 0x9a5c40, 0.14), A.mix(A.mul(c, 0.7), 0x6a3838, 0.22), A.mix(A.mul(c, 0.54), 0x3e2030, 0.34)];
  RC.set('dg' + c, R); return R;
}
// päls: gränsen mellan två toner blir små tofsar i stället för en rak linje
const pals = (amt, seed) => (x, y) => amt * (1.5 * (A.hash(Math.floor((x + (y >> 3)) / 2), 7, seed) - 0.5) + 0.35 * (A.hash(3, Math.floor(y / 2), seed) - 0.5));
export const STIL = {
  dg: { namn: 'dg', ramp: dgRamp, flat: 0.24, dl: -0.04, tex: (amt, seed) => pals(amt, seed), glimt: 1 },
};

// ---------- ritaren: enheter → bildpunkter ----------
function ritare(F, k, S) {
  const u = (v) => v * k, r = (v) => Math.max(0.7, v * k);
  const opt = (o = {}) => ({ ...o, dl: (o.dl || 0) + (S.dl || 0), flat: o.flat ?? S.flat, f: o.f || (o.tex && k > 0.3 && S.tex(o.tex, o.seed || 1)) || undefined });
  return {
    F, k, S,
    part: (o) => F.part(o),
    ell: (cx, cy, rx, ry, col, o) => F.ell(u(cx), u(cy), r(rx), r(ry), S.ramp(col), opt(o)),
    cap: (x0, y0, x1, y1, r0, r1, col, o) => F.cap(u(x0), u(y0), u(x1), u(y1), r(r0), r(r1), S.ramp(col), opt(o)),
    kedja: (pts, col, o) => F.kedja(pts.map(([x, y, rr]) => [u(x), u(y), r(rr)]), S.ramp(col), opt(o)),
    poly: (pts, col, o) => F.poly(pts.map(([x, y]) => [u(x), u(y)]), S.ramp(col), { l: 0.3, bev: 0.28, ...opt(o) }),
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
    }
    if (min === 'ont') { D.F.px(Math.round(X + RX * 0.6), Math.round(Y + RY * 0.9), 0x8ad0f0); D.F.px(Math.round(X + RX * 0.6), Math.round(Y + RY * 0.9) + 1, 0xb8e8ff); }
    return;
  }
  // stort blankt öga: mörk kant, iris som ljusnar nedåt, pupill och två glimtar
  const morkIris = ((iris >> 16) & 255) < 80, ir = morkIris ? 0x6a4238 : A.mix(iris, 0xfff0c0, 0.1), ir1 = morkIris ? 0x4a2c2c : A.mul(iris, 0.72), ir2 = morkIris ? 0x96644c : A.mix(iris, 0xfff4c0, 0.45);
  for (let y = Math.floor(Y - RY - 1); y <= Y + RY + 1; y++) for (let x = Math.floor(X - RX - 1); x <= X + RX + 1; x++) {
    const dx = (x + 0.5 - X) / (RX + 0.3), dy = (y + 0.5 - Y) / (RY + 0.3), q = dx * dx + dy * dy; if (q > 1) continue;
    let c = mork;
    if (RX >= 2.5) { const i = dx * dx * 1.25 + (dy - 0.12) * (dy - 0.12) * 1.15; if (i < 0.68) c = dy > 0.42 ? ir2 : dy > 0.05 ? ir : ir1; if (dx * dx * 2.1 + (dy + 0.02) * (dy + 0.02) * 1.5 < 0.42) c = mork; }
    if (min === 'trott' && dy < -0.15) c = -1;   // halvt öppet: övre locket täcker
    if (c >= 0) D.F.px(x, y, c);
  }
  // ögonlock i trött läge: en mörk linje över
  if (min === 'trott') for (let x = Math.floor(X - RX); x <= X + RX; x++) D.F.px(x, Math.round(Y - RY * 0.15), 0x3a2630);
  if (min !== 'trott') {
    // glimt: stor uppe till vänster, liten nere till höger
    const g = Math.max(1, Math.round(RX * 0.5));
    const gx = Math.round(X - RX * 0.6), gy = Math.round(Y - RY * 0.68);
    for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) if (g < 4 || !((i === 0 || i === g - 1) && (j === 0 || j === g - 1))) D.F.px(gx + i, gy + j, vit);
    if (RX >= 2.5) { D.F.px(Math.round(X + RX * 0.35), Math.round(Y + RY * 0.45), vit); if (RX >= 5) D.F.px(Math.round(X + RX * 0.35) + 1, Math.round(Y + RY * 0.45), vit); }
  }
  if (sjukt) {   // rött, svullet öga: rosa ring
    for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; D.F.px(Math.round(X + Math.cos(t) * (RX + 1.2)), Math.round(Y + Math.sin(t) * (RY + 1.2)), 0xe8606a); }
  }
}


// ---------- själva djuret ----------
const W = 210, H = 228, G = 214, CX = 100;   // ruta i enheter, G = där tassarna står, CX = mitten
export function ritaDjur(stilNamn, art, o = {}) {
  const S = STIL[stilNamn] || STIL.dg, a = ARTER[art] || ARTER.hund, k = o.k || 0.7;
  const sjuk = o.sjuk || {}, klar = o.klar || {}, min = o.min || 'normal', vift = o.svans || 0;
  const w = Math.ceil(W * k), h = Math.ceil(H * k);
  const F = Form(w, h), D = ritare(F, k, S);
  const reg = {}, P = (x, y, r) => ({ x: x * k, y: y * k, r: r * k });
  const fur = a.fur, tex = 0.1, mork = a.morkt || A.mul(fur, 0.6), s2 = [-1, 1];
  const [hrx, hry] = a.huvud, [krx, kry] = a.kropp, [frx, fry] = a.fot, [br0, br1] = a.ben, lar = a.lar;
  const ky = G - kry - 4, hx = CX, hy = ky - kry * 0.98 - hry * 0.25 + (a.hals || 0);
  const fx = lar ? krx * 0.44 : krx * 0.27;                                            // frambenen
  const lx = lar ? krx * 0.86 : krx * 0.74, ly = lar ? G - lar[1] + 2 : G - 8;   // låren
  const fotX = lar ? lx + (a.fotUt ?? 7) : krx * (a.skal ? 0.84 : a.vingar ? 0.36 : 0.66);                                 // baktassarna
  const brutet = sjuk.benbrott && !klar.benbrott;
  const benFarg = a.ull ? a.ansikte : fur;
  const tassFarg = a.tassfarg ?? (a.klovar ? (a.ull ? 0x3a2c2c : 0xb07a74) : a.strumpor ? mork : a.vitaTassar ? a.ljus : fur);
  const strak = (x0, y0, x1, y1, d) => F.addLine(x0 * k, y0 * k, x1 * k, y1 * k, d);
  const pa = (x, y) => D.on(x, y);
  const huvudFarg = a.ansikte || fur;

  // tass med tår (två mörka streck) eller klöv (ett streck)
  const tass = (x, y, rx, ry, col) => {
    D.part(); D.ell(x, y, rx, ry, col, { tex: 0.05, seed: 4, flat: 0.25 });
    if (rx * k < 3.2) return;
    for (const t of a.klovar ? [0] : [-0.34, 0.34]) strak(x + t * rx, y + ry * 0.05, x + t * rx, y + ry * 0.95, -0.6);
  };
  // ull: en klump små klot, ger den bubbliga kanten
  const ull = (cx, cy, rx, ry, seed = 0) => {
    D.ell(cx, cy, rx * 0.86, ry * 0.86, A.mul(fur, 0.95), { tex: 0.05, seed });
    const n = Math.max(7, Math.round((rx + ry) / 5.5));
    for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + seed * 0.7; D.ell(cx + Math.cos(t) * rx * 0.74, cy + Math.sin(t) * ry * 0.74, rx * 0.32, ry * 0.3, fur, { tex: 0.05, seed: seed + i }); }
    D.ell(cx - rx * 0.18, cy - ry * 0.2, rx * 0.42, ry * 0.4, fur, { tex: 0.05, seed: seed + 9 });
  };
  // pälstofs: en spetsig flik från (x,y) åt vinkeln v
  const tofs = (x, y, v, len, bred, col) => {
    const c = Math.cos(v), s = Math.sin(v);
    D.poly([[x - s * bred, y + c * bred], [x + c * len, y + s * len], [x + s * bred, y - c * bred]], col, { l: 0.35, bev: 0.2 });
  };

  // ---- svansen (längst bak) ----
  const bas = [CX + lx * 0.6, G - 14];
  const vrid = (pts) => pts.map(([x, y, r]) => { const dx = x - bas[0], dy = y - bas[1], c = Math.cos(vift), s = Math.sin(vift); return [bas[0] + dx * c - dy * s, bas[1] + dx * s + dy * c, r]; });
  let sv = null;
  D.part();
  if (a.svans === 'hund') { sv = vrid([[CX + lx * 0.6, G - 24, 6.5], [CX + lx + 20, G - 36, 6], [CX + lx + 30, G - 56, 5], [CX + lx + 27, G - 72, 3.4]]); D.kedja(sv, fur, { tex, seed: 5 }); }
  if (a.svans === 'katt') {
    sv = vrid([[CX + lx * 0.5, G - 8, 5.2], [CX + lx + 18, G - 6, 5], [CX + lx + 36, G - 14, 4.8], [CX + lx + 42, G - 32, 4.4], [CX + lx + 35, G - 46, 4]]);
    D.kedja(sv, fur, { tex, seed: 5 });
    D.part({ line: false, shadow: false }); F.clip = pa;
    for (let i = 1; i < sv.length; i++) { const [x0, y0] = sv[i - 1], [x1, y1] = sv[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); D.cap(mx - dy / l * 6, my + dx / l * 6, mx + dy / l * 6, my - dx / l * 6, 1.6, 1.6, mork); }
    F.clip = null;
  }
  if (a.svans === 'rav') {
    sv = vrid([[CX + lx * 0.5, G - 14, 8], [CX + lx + 20, G - 12, 12], [CX + lx + 40, G - 20, 13.5], [CX + lx + 50, G - 38, 11.5], [CX + lx + 46, G - 54, 6.5]]);
    D.kedja(sv, fur, { tex, seed: 5 });
    D.part({ line: false, shadow: false }); F.clip = pa; D.ell(sv[4][0] + 1, sv[4][1] + 6, 12, 11, a.ljus, { tex: 0.05 }); F.clip = null;
    for (const s of [-1, 1]) tofs(sv[4][0] + s * 4, sv[4][1] - 4, -Math.PI / 2 + s * 0.5, 9, 3.5, a.ljus);
  }
  if (a.svans === 'fagel') { sv = vrid([[CX + krx * 0.4, G - 30, 5], [CX + krx + 14, G - 16, 6], [CX + krx + 30, G - 6, 4.5]]); D.kedja(sv, a.vingar, { tex: 0.05, seed: 5 }); D.part(); D.kedja(sv.map(([x, y, r]) => [x + 3, y - 4, r * 0.6]), fur, { tex: 0.05 }); }
  if (a.svans === 'hast') { sv = vrid([[CX + lx * 0.6, G - 30, 5], [CX + lx + 16, G - 34, 7], [CX + lx + 28, G - 20, 7.5], [CX + lx + 32, G - 4, 5.5]]); D.kedja(sv, a.morkt, { tex, seed: 5 }); }
  if (a.svans === 'boll') { sv = [[CX + lx + 14, G - 18, 9]]; D.ell(CX + lx + 14, G - 18, 10, 9, a.ljus, { tex: 0.1, seed: 5 }); }
  if (a.svans === 'ring') { sv = vrid([[CX + lx + 6, G - 26, 3.2], [CX + lx + 17, G - 30, 3], [CX + lx + 20, G - 41, 2.8], [CX + lx + 12, G - 44, 2.6], [CX + lx + 11, G - 36, 2.4]]); D.kedja(sv, fur); }
  if (a.svans === 'kort') { sv = [[CX + lx + 14, G - 26, 9]]; ull(CX + lx + 14, G - 26, 10, 9, 3); }
  if (sv) { const m = sv[Math.floor(sv.length / 2)]; reg.svans = P(m[0], m[1], 14); }

  // ---- låren och baktassarna ----
  if (lar) for (const s of s2) {
    D.part();
    if (a.ull) ull(CX + s * lx, ly, lar[0], lar[1], 6 + s);
    else D.ell(CX + s * lx, ly, lar[0], lar[1], fur, { tex, seed: 6 + s });
  }
  const fagelfot = (x) => { for (const t of [-1, 0, 1]) { D.part({ shadow: false }); D.cap(x, G - 7, x + t * 6, G - 2, 2.3, 2, tassFarg); } };
  const bakfotter = () => { for (const s of s2) if (a.vingar) fagelfot(CX + s * fotX); else tass(CX + s * fotX, G - fry - (lar ? 1.5 : 0), frx * (lar ? 1 : 1.25), fry * (lar ? 1 : 1.2), tassFarg); };
  if (lar || a.vingar || a.skal) bakfotter();

  // ---- kroppen ----
  if (a.taggar) {   // igelkotten: en mörk taggmantel bakom kroppen, taggarna sticker ut runt om
    D.part(); D.ell(CX, ky - kry * 0.12, krx * 1.12, kry * 0.98, a.taggar, { tex: 0.12, seed: 2 });
    for (let i = 0; i <= 18; i++) { const v = Math.PI - 0.15 + (i / 18) * (Math.PI + 0.3); tofs(CX + Math.cos(v) * krx * 1.05, ky - kry * 0.12 + Math.sin(v) * kry * 0.92, v + (i % 2 ? 0.12 : -0.12), 13, 4.6, i % 3 ? a.taggar : A.mix(a.taggar, 0xfff0dc, 0.25)); }
  }
  D.part();
  if (a.ull) ull(CX, ky, krx, kry, 1); else if (a.skal) { D.ell(CX, ky - 2, krx * 1.04, kry * 1.02, A.mul(a.skal, 0.8), { p: 2.3 }); D.part({ line: false }); D.ell(CX, ky - 5, krx * 0.93, kry * 0.9, a.skal, { p: 2.2 }); } else D.ell(CX, ky, krx, kry, fur, { tex, seed: 1, p: lar ? 2 : 2.25, pa: lar ? 0 : 0.06 });
  if (a.skal) {   // sköldpaddan: plåtar på skalet och en ljus buksköld framtill
    for (const [dx, dy, r] of [[-0.62, -0.5, 0.19], [0.62, -0.5, 0.19], [-0.8, -0.04, 0.17], [0.8, -0.04, 0.17], [-0.7, 0.42, 0.18], [0.7, 0.42, 0.18]]) { D.part({ shadow: false }); F.clip = pa; const X = CX + dx * krx, Y = ky + dy * kry, rr = krx * r; D.poly([[X - rr * 0.55, Y - rr], [X + rr * 0.55, Y - rr], [X + rr, Y], [X + rr * 0.55, Y + rr], [X - rr * 0.55, Y + rr], [X - rr, Y]], A.mix(a.skal, 0xf0c060, 0.4), { l: 0.3, bev: 0.3 }); F.clip = null; }
    D.part(); F.clip = pa; D.ell(CX, ky + kry * 0.4, krx * 0.56, kry * 0.6, a.ljus, { flat: 0.4 }); F.clip = null;
    D.part({ line: false, shadow: false }); F.clip = pa; for (const t of [0.18, 0.46, 0.74]) D.cap(CX - krx * 0.5, ky + kry * t, CX + krx * 0.5, ky + kry * t, 0.6, 0.6, A.mul(a.ljus, 0.7)); D.cap(CX, ky - kry * 0.15, CX, ky + kry, 0.6, 0.6, A.mul(a.ljus, 0.7)); F.clip = null;
  }
  if (a.vingar) for (const s of s2) {   // papegojan: vingar längs sidorna med fjäderränder
    D.part(); D.ell(CX + s * krx * 0.86, ky + kry * 0.08, krx * 0.4, kry * 0.74, a.vingar, { rot: s * 0.16, tex: 0.04 });
    D.part({ line: false, shadow: false }); F.clip = pa; F.clip = null; const iV = (x, y) => { const X = x / k - (CX + s * krx * 0.86), Y = y / k - (ky + kry * 0.08); return (X / (krx * 0.38)) ** 2 + (Y / (kry * 0.72)) ** 2 < 1; }; F.clip = iV; for (const [t, c2] of [[0.12, a.orontofsar ? 0xb08858 : 0x6ab8f0], [0.42, a.orontofsar ? 0xc8a478 : 0xf6d050]]) for (let i = -2; i <= 2; i++) D.ell(CX + s * krx * 0.86 + i * krx * 0.17, ky + kry * t, krx * 0.1, kry * 0.13, i % 2 ? c2 : A.mix(c2, a.vingar, 0.45), { flat: 0.5 }); F.clip = null;
  }
  if (a.flackar) { D.part({ line: false, shadow: false }); F.clip = pa; D.ell(CX - krx * 0.62, ky + kry * 0.1, krx * 0.36, kry * 0.7, a.ljus, { tex: 0.05 }); D.ell(CX + krx * 0.75, ky - kry * 0.35, krx * 0.22, kry * 0.4, 0x5a3a2a, { tex: 0.05 }); F.clip = null; }
  if (a.bringa && !lar) {
    D.part({ line: false, shadow: false }); F.clip = pa;
    D.ell(CX, ky + kry * 0.08, krx * 0.58, kry * 0.8, a.ljus, { tex: 0.08, seed: 3, dl: 0.12, flat: 0.35 });
    if (a.vingar && k > 0.3) for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const x = CX + (i + (r % 2 ? 0.5 : 0)) * krx * 0.2, y = ky + kry * (-0.02 + r * 0.17), c = A.mul(a.ljus, a.orontofsar ? 0.62 : 0.84); if (Math.abs(x - CX) > krx * 0.44) continue; for (const [dx, dy] of [[-1, 0], [0, 1], [1, 0]]) if (F.has(x * k + dx, y * k + dy)) F.px(x * k + dx, y * k + dy, c); }
    F.clip = null;
  }
  if (a.rander && lar) {   // ränder på låren
    D.part({ line: false, shadow: false }); F.clip = pa;
    for (const s of s2) for (let i = 0; i < 3; i++) { const yy = ly - lar[1] * 0.55 + i * 9; D.cap(CX + s * (lx + lar[0] * 0.95), yy, CX + s * (lx + lar[0] * 0.35), yy + 4, 2, 1, mork); }
    F.clip = null;
  }

  if (!lar && !a.vingar && !a.skal) bakfotter();
  // ---- frambenen med tassar ----
  const klor = [], langa = sjuk.klor && !klar.klor, klippt = o.klippt || [];
  // bröstet ligger över benens överdel, så att bara underbenen syns (som när ett djur sitter)
  const brY = ky - kry * 0.12, brRx = krx * 0.68, brRy = kry * 0.52, synTop = brY + brRy * 0.92;
  const framTop = ky - kry * 0.2, benMitt = (synTop + G) / 2;
  for (const s of s2) {
    const x = CX + s * fx, lyft = s < 0 && brutet ? 9 : 0, tx = x + (lyft ? 3 : 0), ty = G - fry - lyft;
    D.part();
    if (!lar) { /* marsvinet: bara tassarna syns */ }
    else if (lyft) D.kedja([[x, framTop, br0], [x - 2, benMitt - 3, br0 + 2.2], [tx, ty - 2, br1 + 1.2]], benFarg, { tex, seed: 7 });
    else D.cap(x, framTop, x, G - fry - 1, br0, br1, benFarg, { tex, seed: 7 });
    if (a.strumpor && !a.ull && !lyft) { D.part({ line: false }); D.cap(x, benMitt + 4, x, G - fry - 1, (br0 + br1) / 2, br1, mork, { tex, seed: 8 }); }
    if (a.rander) { D.part({ line: false, shadow: false }); for (const yy of [benMitt - 6, benMitt + 4]) D.cap(x - br0 * 0.8, yy, x + br0 * 0.8, yy + 1.5, 1.4, 1.4, mork); }
    if (!a.vingar) tass(tx, ty, br1 * (lar ? 1.32 : 1.5), fry * (lar ? 1 : 1.15), tassFarg);
    // klor: tre per framtass
    for (let i = -1; i <= 1; i++) {
      const n = klor.length, kx = tx + i * br1 * 0.6, L = langa && !klippt.includes(n) ? 6 - Math.abs(i) * 0.8 : 1.6;
      if (L > 2) { D.part({ shadow: false }); D.cap(kx, ty + fry * 0.55, kx + i * 1.2, ty + fry * 0.55 + L, 1.4, 0.7, 0xe8dcc0); }
      klor.push({ x: kx * k, y: (ty + fry * 0.55 + L * 0.6) * k, fram: 1 });
    }
    if (s < 0) { reg.framben = P(x, benMitt, Math.max(12, (G - synTop) * 0.6)); reg.tass_fram = P(tx, ty, 12); }
  }
  if (lar) {
    D.part({ line: false });
    const iBrost = (x, y) => ((x / k - CX) / brRx) ** 2 + ((y / k - brY) / brRy) ** 2 <= 1.02;
    if (a.ull) ull(CX, brY, brRx, brRy, 4); else D.ell(CX, brY, brRx, brRy, fur, { tex, seed: 12 });
    if (a.bringa) {
      D.part({ line: false, shadow: false }); F.clip = iBrost;
      D.ell(CX, brY + brRy * 0.1, brRx * 0.62, brRy * 1.05, a.ljus, { tex: 0.1, seed: 3, dl: 0.14, flat: 0.4 });
      F.clip = null;
      // bringan slutar i pälstofsar, två rader
      D.part({ line: false }); for (const t of [-0.75, -0.25, 0.25, 0.75]) tofs(CX + t * brRx * 0.62, brY + brRy * (0.86 - Math.abs(t) * 0.14), Math.PI / 2 + t * 0.35, 8, 3.8, a.ljus);
      if (k > 0.3) { D.part({ line: false, shadow: false }); for (const [x, y] of [[-0.28, 0.42], [0.12, 0.3], [0.34, 0.55], [-0.05, 0.66]]) { const X = (CX + x * brRx) * k, Y = (brY + y * brRy) * k, c = A.mix(a.ljus, 0xb89878, 0.34); F.px(X, Y, c); F.px(X + 1, Y + 1, c); F.px(X + 2, Y, c); } }
    }
  }
  if (klar.benbrott) { D.part(); D.cap(CX - fx, synTop - 3, CX - fx, G - fry - 2, br0 + 2.6, br1 + 2.4, 0xf6f2e8, { flat: 0.4 }); }

  // ---- halsbandet ----
  const halsY = hy + hry * 0.84;
  if (a.halsband) {
    D.part();
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; pts.push([CX + t * krx * 0.92, halsY + (1 - t * t) * 7, 3.3]); }
    D.kedja(pts, a.halsband, { flat: 0.35 });
    D.part();
    const bx = CX, by = halsY + 12;
    if (a.bjalla) { D.ell(bx, by, 4.6, 4.4, a.bjalla, { flat: 0.1 }); D.part({ line: false, shadow: false }); D.cap(bx - 2.6, by + 1.2, bx + 2.6, by + 1.2, 0.7, 0.7, A.mul(a.bjalla, 0.5)); }
    else { D.poly([[bx - 4, by - 4], [bx + 4, by - 4], [bx + 4, by + 2], [bx, by + 5.5], [bx - 4, by + 2]], a.bricka, { l: 0.5, bev: 0.35 }); }
  }

  // ---- öronen bakom huvudet ----
  const inreF = sjuk.ora && !klar.ora ? 0xe0444c : a.inre;
  if (a.oron === 'spets' || a.oron === 'rav') for (const s of s2) {
    const stor = a.oron === 'rav' ? 1.18 : 1;
    const ut = [hx + s * hrx * 0.95, hy - hry * 0.12], topp = [hx + s * hrx * 0.74, hy - hry * 1.36 * stor], inn = [hx + s * hrx * 0.16, hy - hry * 0.8];
    D.part(); D.poly([ut, topp, inn], fur, { tex, seed: 7 });
    if (a.oron === 'rav') { D.part({ line: false, shadow: false }); F.clip = pa; D.poly([[topp[0] - s * 9, topp[1] + 14], topp, [topp[0] + s * 3, topp[1] + 16]], mork, { l: 0.3, bev: 0.1 }); F.clip = null; }
    D.part({ line: false, shadow: false });
    D.poly([[hx + s * hrx * 0.8, hy - hry * 0.36], [hx + s * hrx * 0.72, hy - hry * 1.16 * stor], [hx + s * hrx * 0.34, hy - hry * 0.78]], inreF, { l: 0.2, bev: 0.2 });
    if (a.oron === 'rav' || a.tofsar) tofs(hx + s * hrx * 0.58, hy - hry * 0.62, -Math.PI / 2 + s * 0.35, 9 * stor, 2.6, a.ljus);
  }
  if (a.oron === 'hast') for (const s of s2) {
    const X = hx + s * hrx * 0.62, Y = hy - hry * 0.98;
    D.part(); D.ell(X, Y, hrx * 0.2, hry * 0.3, fur, { rot: s * 0.32, tex: 0.05 }); tofs(X + s * hrx * 0.09, Y - hry * 0.2, -Math.PI / 2 + s * 0.3, 10, 4.6, fur);
    D.part({ line: false, shadow: false }); D.ell(X + s * 0.5, Y + 2, hrx * 0.1, hry * 0.2, inreF, { rot: s * 0.32, flat: 0.5 });
  }
  if (a.oron === 'lang') for (const s of s2) {
    const lop = s > 0;   // ena örat hänger lite åt sidan
    const pts = lop ? [[hx + s * hrx * 0.32, hy - hry * 0.6, hrx * 0.19], [hx + s * hrx * 0.5, hy - hry * 1.45, hrx * 0.25], [hx + s * hrx * 1.05, hy - hry * 1.85, hrx * 0.2]] : [[hx + s * hrx * 0.32, hy - hry * 0.6, hrx * 0.19], [hx + s * hrx * 0.4, hy - hry * 1.5, hrx * 0.26], [hx + s * hrx * 0.36, hy - hry * 2.3, hrx * 0.19]];
    D.part(); D.kedja(pts, fur, { tex, seed: 8 });
    D.part({ line: false, shadow: false }); D.kedja(pts.map(([x, y, r], i) => [x, y + (i === 0 ? hry * 0.15 : 2), r * 0.48]), inreF, { flat: 0.6 });
  }
  if (a.oron === 'gris') for (const s of s2) {
    D.part(); D.poly([[hx + s * hrx * 0.3, hy - hry * 0.88], [hx + s * hrx * 1.02, hy - hry * 1.3], [hx + s * hrx * 0.94, hy - hry * 0.4]], fur, { l: 0.45 });
    D.part({ line: false, shadow: false }); D.poly([[hx + s * hrx * 0.5, hy - hry * 0.82], [hx + s * hrx * 0.92, hy - hry * 1.1], [hx + s * hrx * 0.86, hy - hry * 0.58]], inreF, { l: 0.2, bev: 0.15 });
  }

  if (a.orontofsar) for (const s of s2) { D.part(); tofs(hx + s * hrx * 0.6, hy - hry * 0.72, -Math.PI / 2 + s * 0.5, 16, 5.5, a.morkt); }
  if (a.topp) for (const t of [-0.4, 0, 0.4]) { D.part(); tofs(hx + t * hrx * 0.4, hy - hry * 0.82, -Math.PI / 2 + t * 0.9, 17 - Math.abs(t) * 6, 4, a.topp); }
  if (a.taggar) { D.part(); D.ell(hx, hy - hry * 0.3, hrx * 1.08, hry * 0.9, a.taggar, { tex: 0.12, seed: 3 }); for (let i = 0; i <= 12; i++) { const v = -Math.PI + 0.05 + (i / 12) * (Math.PI - 0.1); tofs(hx + Math.cos(v) * hrx * 1.02, hy - hry * 0.3 + Math.sin(v) * hry * 0.86, v + (i % 2 ? 0.12 : -0.12), 12, 4.4, i % 3 ? a.taggar : A.mix(a.taggar, 0xfff0dc, 0.25)); } }
  if (a.man) { D.part(); for (let i = -2; i < 7; i++) tofs(hx + i * 5.5, hy - hry * (0.92 - Math.max(0, i) * 0.09), -Math.PI / 2 + i * 0.14, 11, 5, a.morkt); }
  // ---- huvudet ----
  if (a.ull) { D.part(); for (let i = -2; i <= 2; i++) D.ell(hx + i * hrx * 0.34, hy - hry * 0.8 + Math.abs(i) * 3, 9.5, 9, fur, { tex: 0.05, seed: 20 + i }); }
  D.part();
  D.ell(hx, hy, hrx, hry, huvudFarg, { tex, seed: 9, pa: a.pa || 0, p: 2.15 });
  if (k > 0.3 && !a.skal && !a.vingar && !a.ull) {   // pälsstrån i pannan och på kinderna
    const c1 = A.mix(huvudFarg, 0xfff0cc, 0.5), c2 = A.mix(A.mul(huvudFarg, 0.8), 0x8a4a40, 0.15);
    for (const [x, y, c] of [[-0.5, -0.55, c1], [-0.66, -0.3, c1], [-0.34, -0.72, c1], [0.5, -0.5, c2], [0.68, -0.2, c2], [0.74, 0.12, c2], [-0.8, 0.12, c2]]) { const X = Math.round((hx + x * hrx) * k), Y = Math.round((hy + y * hry) * k), d = x < 0 ? 1 : -1; F.px(X, Y, c); F.px(X + d, Y - 1, c); F.px(X + d * 2, Y - 1, c); }
  }
  if (k > 0.24 && ['hund', 'kanin', 'marsvin', 'hamster', 'igelkott'].includes(art)) { D.part({ line: false, shadow: false }); for (const s of s2) for (const [x, y, v, l] of [[0.98, 0.3, 0.5, 8], [0.92, 0.5, 0.8, 8]]) if (art !== 'hund' || y > 0.4) tofs(hx + s * hrx * x, hy + hry * y, s > 0 ? v : Math.PI - v, l, 4.5, huvudFarg); D.part({ line: false, shadow: false }); for (const v of [-1.9, -1.45]) if (!a.virvel) tofs(hx + (v + 1.6) * 10, hy - hry * 0.95, v, 7, 3.2, a.bles ? a.ljus : huvudFarg); }
  if (a.kindpasar) for (const s of s2) { D.part(); D.ell(hx + s * hrx * 0.66, hy + hry * 0.46, hrx * 0.36, hry * 0.32, huvudFarg, { tex: 0.05, seed: 40 + s }); D.part({ line: false, shadow: false }); F.clip = pa; D.ell(hx + s * hrx * 0.6, hy + hry * 0.62, hrx * 0.26, hry * 0.2, a.ljus, { flat: 0.5 }); F.clip = null; }
  // kindtofsar
  if (a.tofsar || a.vitaKinder) for (const s of s2) {
    D.part({ line: false });
    const c = a.vitaKinder ? a.ljus : huvudFarg;
    tofs(hx + s * hrx * 0.82, hy + hry * 0.42, s > 0 ? 0.35 : Math.PI - 0.35, 13, 6, c);
    tofs(hx + s * hrx * 0.72, hy + hry * 0.66, s > 0 ? 0.85 : Math.PI - 0.85, 11, 5, c);
  }
  if (a.vingar && !a.ugglaAnsikte) { D.part({ line: false, shadow: false }); F.clip = pa; for (const s of s2) D.ell(hx + s * hrx * 0.46, hy + hry * 0.1, hrx * 0.36, hry * 0.36, 0xfff4dc, { flat: 0.5 }); F.clip = null; }
  if (a.ugglaAnsikte) { D.part({ line: false, shadow: false }); F.clip = pa; for (const s of s2) { D.ell(hx + s * hrx * 0.4, hy + hry * 0.02, hrx * 0.5, hry * 0.54, A.mul(a.ljus, 0.66), { flat: 0.6 }); } for (const s of s2) D.ell(hx + s * hrx * 0.4, hy + hry * 0.02, hrx * 0.43, hry * 0.46, a.ljus, { tex: 0.05 }); F.clip = null; }
  if (a.vitaKinder) { D.part({ line: false, shadow: false }); F.clip = pa; for (const s of s2) D.ell(hx + s * hrx * 0.46, hy + hry * 0.62, hrx * 0.5, hry * 0.42, a.ljus, { tex: 0.04, dl: 0.2, flat: 0.5 }); F.clip = null; }
  // bles (vit rand mitt i ansiktet)
  if (a.bles) { D.part({ line: false, shadow: false }); F.clip = pa; D.cap(hx, hy - hry * 1.1, hx, hy + hry * 0.3, hrx * 0.07, hrx * 0.17, a.ljus, { tex: 0.04 }); F.clip = null; }
  if (a.virvel) { D.part({ line: false }); for (const v of [-2.2, -1.57, -0.9]) tofs(hx + hrx * 0.1, hy - hry * 0.86, v, 9, 3.4, a.ljus); }
  // tigerränder i pannan (ett M) och på kinderna
  if (a.rander) {
    D.part({ line: false, shadow: false }); F.clip = pa;
    for (const i of [-1, 0, 1]) D.cap(hx + i * hrx * 0.2, hy - hry * 1.02, hx + i * hrx * 0.15, hy - hry * 0.6, 2.2, 1, mork);
    for (const s of s2) for (const j of [0, 1]) D.cap(hx + s * hrx * 1.02, hy + hry * (0.08 + j * 0.2), hx + s * hrx * 0.74, hy + hry * (0.14 + j * 0.2), 1.8, 0.8, mork);
    F.clip = null;
  }
  if (a.ull) { D.part({ line: false }); for (let i = -1; i <= 1; i++) D.ell(hx + i * hrx * 0.36, hy - hry * 0.74 + Math.abs(i) * 2, 8.5, 8, fur, { tex: 0.05, seed: 30 + i }); }
  if (a.man) { D.part({ shadow: false }); for (const [t, l] of [[-0.55, 15], [-0.2, 21], [0.15, 18], [0.5, 12]]) tofs(hx + t * hrx * 0.42, hy - hry * 0.98, Math.PI / 2 - t * 0.3 + 0.12, l, 4.8, a.morkt); }
  reg.huvud = P(hx, hy, hrx * 0.9);

  // nosparti
  if (a.nos === 'hund') { D.part({ line: false }); D.ell(hx, hy + hry * 0.44, hrx * 0.36, hry * 0.3, a.ljus, { tex: 0.04, seed: 10, dl: 0.14, flat: 0.3 }); }
  if (a.nos === 'katt') { D.part({ line: false }); for (const s of s2) D.ell(hx + s * hrx * 0.14, hy + hry * 0.43, hrx * 0.16, hry * 0.14, a.ljus, { tex: 0.04 }); }
  if (a.nos === 'rav') { D.part({ line: false }); D.ell(hx, hy + hry * 0.48, hrx * 0.27, hry * 0.25, a.ljus, { tex: 0.04, dl: 0.14, flat: 0.3 }); }
  if (a.nos === 'gris') { D.part(); D.ell(hx, hy + hry * 0.42, hrx * 0.3, hry * 0.23, a.nosfarg, { flat: 0.1, p: 2.4, dl: 0.12 }); }
  if (a.nos === 'hast') { D.part({ line: false }); D.ell(hx, hy + hry * 0.5, hrx * 0.5, hry * 0.36, A.mix(fur, 0xfff0dc, 0.45), { tex: 0.04, seed: 10 }); }
  if (a.nos === 'nabb') {   // papegojans näbb; för lång (s1) har en krok som går långt ned
    const lang = sjuk.nabb && !klar.nabb ? 0.55 : 0;
    if (!a.orontofsar) { D.part(); D.ell(hx, hy + hry * 0.56, hrx * 0.15, hry * 0.12, 0x5a5058, { flat: 0.5 }); }
    D.part(); if (a.orontofsar) { D.ell(hx, hy + hry * 0.3, hrx * 0.13, hry * 0.24, 0xe8b048, { pa: -0.45 }); } else { D.ell(hx, hy + hry * 0.3, hrx * 0.25, hry * 0.24, 0xf0b850, { p: 2.3 }); D.part({ line: false, shadow: false }); D.kedja([[hx, hy + hry * 0.4, hrx * 0.15], [hx + hrx * 0.03, hy + hry * (0.58 + lang * 0.6), hrx * 0.1], [hx - hrx * 0.02, hy + hry * (0.72 + lang), hrx * 0.05]], 0xe09a38); D.part({ line: false, shadow: false }); for (const s of s2) D.ell(hx + s * hrx * 0.09, hy + hry * 0.16, 0.9, 0.9, 0x7a4a28, { flat: 0.9 }); }
  }
  if (a.nos === 'lamm') { D.part({ line: false }); D.ell(hx, hy + hry * 0.5, hrx * 0.44, hry * 0.28, A.mix(a.ansikte, 0xffffff, 0.14)); }
  // hängöron framför huvudet
  if (a.oron === 'hang') for (const s of s2) {
    D.part(); D.kedja([[hx + s * hrx * 0.6, hy - hry * 0.78, hrx * 0.16], [hx + s * hrx * 0.96, hy - hry * 0.25, hrx * 0.26], [hx + s * hrx * 1.0, hy + hry * 0.38, hrx * 0.22]], a.orfarg, { tex, seed: 11 });
    if (s < 0 && sjuk.ora && !klar.ora) { D.part({ line: false, shadow: false }); D.ell(hx - hrx * 0.86, hy + hry * 0.02, hrx * 0.1, hry * 0.18, inreF, { flat: 0.5 }); }
  }
  if (a.oron === 'rund') for (const s of s2) {
    D.part(); D.ell(hx + s * hrx * 0.8, hy - hry * 0.66, hrx * 0.3, hrx * 0.2, A.mul(fur, 0.88), { rot: s * 0.55 });
    D.part({ line: false, shadow: false }); D.ell(hx + s * hrx * 0.8, hy - hry * 0.63, hrx * 0.18, hrx * 0.1, inreF, { rot: s * 0.55, flat: 0.5 });
  }
  if (a.oron === 'lamm') for (const s of s2) {
    D.part(); D.ell(hx + s * hrx * 1.12, hy - hry * 0.18, hrx * 0.4, hry * 0.15, a.ansikte, { rot: s * 0.3 });
    D.part({ line: false, shadow: false }); D.ell(hx + s * hrx * 1.16, hy - hry * 0.16, hrx * 0.26, hry * 0.07, inreF, { rot: s * 0.3, flat: 0.5 });
  }
  reg.ora = a.oron === 'hang' ? P(hx - hrx * 0.95, hy - hry * 0.05, hrx * 0.34)
    : a.oron === 'lang' ? P(hx - hrx * 0.4, hy - hry * 1.55, hrx * 0.4)
    : a.oron === 'rund' ? P(hx - hrx * 0.8, hy - hry * 0.66, hrx * 0.32)
    : a.oron === 'lamm' ? P(hx - hrx * 1.12, hy - hry * 0.18, hrx * 0.4)
    : a.oron === 'hast' ? P(hx - hrx * 0.62, hy - hry * 0.98, hrx * 0.34) : P(hx - hrx * 0.66, hy - hry * 0.92, hrx * 0.34);

  // ---- ansiktet i fasta färger ----
  const ey = hy + hry * 0.06, ex = hrx * 0.4, er = hrx * 0.17, ery = hry * 0.21;
  const oMin = min === 'normal' && sjuk.feber && !klar.feber ? 'trott' : min;
  oga(D, hx - ex, ey, er, ery, a.iris, oMin, false);
  oga(D, hx + ex, ey, er, ery, a.iris, sjuk.oga && !klar.oga && oMin === 'normal' ? 'trott' : oMin, sjuk.oga && !klar.oga);
  reg.oga = P(hx + ex, ey, hrx * 0.26);
  // kinder
  const rosa = sjuk.feber && !klar.feber ? 0xe85050 : 0xf28a8a;
  const kindBas = a.vitaKinder || a.nos === 'lamm' ? (a.nos === 'lamm' ? huvudFarg : a.ljus) : huvudFarg;
  for (const s of s2) D.fyll(hx + s * hrx * 0.64, hy + hry * 0.33, hrx * 0.12, hry * 0.075, () => A.mix(kindBas, rosa, 0.6), (x, y) => D.on(x, y));
  // nos
  const nosY = a.nos === 'hast' ? hy + hry * 0.48 : a.nos === 'rav' ? hy + hry * 0.34 : a.nos === 'hund' ? hy + hry * 0.3 : a.nos === 'gris' ? hy + hry * 0.42 : a.nos === 'lamm' ? hy + hry * 0.4 : hy + hry * 0.3;
  if (a.nos === 'nabb') { /* näbben har inga näsborrar här */ }
  else if (a.nos === 'hast') { for (const s of s2) D.fyll(hx + s * hrx * 0.2, nosY, hrx * 0.06, hry * 0.05, 0x5a3a30); }
  else if (a.nos === 'hund' || a.nos === 'lamm' || a.nos === 'rav') {
    D.fyll(hx, nosY, hrx * (a.nos === 'hund' ? 0.15 : 0.11), hrx * (a.nos === 'hund' ? 0.1 : 0.075), (dx, dy) => dy < -0.25 && dx < -0.1 && dx > -0.7 ? 0x9a8484 : a.nosfarg);
  } else if (a.nos === 'gris') {
    for (const s of s2) D.fyll(hx + s * hrx * 0.12, nosY, hrx * 0.055, hry * 0.09, 0x9a4a4a);
  } else {
    D.fyll(hx, nosY - hry * 0.02, hrx * 0.09, hrx * 0.06, (dx, dy) => dy > 0.2 && Math.abs(dx) > 0.5 ? -1 : a.nosfarg);
  }
  // mun
  const mY = (a.nos === 'nabb' ? hy + hry * 0.66 : a.nos === 'hast' ? hy + hry * 0.7 : a.nos === 'gris' ? hy + hry * 0.74 : a.nos === 'lamm' ? hy + hry * 0.62 : a.nos === 'rav' ? hy + hry * 0.56 : hy + hry * 0.5) * k, mX = hx * k, mw = Math.max(2, Math.round(hrx * k * 0.14));
  const munF = 0x4a2a30;
  if (a.nos === 'nabb') { /* näbben är munnen */ }
  else if (min === 'glad' || min === 'ont') {
    const ow = Math.max(2, Math.round(hrx * k * 0.14)), oh = Math.max(2, Math.round(hrx * k * (min === 'ont' ? 0.07 : 0.13)));
    for (let y = 0; y < oh; y++) for (let x = -ow; x <= ow; x++) { if (Math.abs(x) > ow - (y === oh - 1 ? 1 : 0)) continue; F.px(Math.round(mX + x), Math.round(mY + y), y >= oh - Math.ceil(oh / 2) && min === 'glad' ? 0xe86a78 : munF); }
  } else {
    // en liten «w»-mun
    F.px(Math.round(mX), Math.round(mY) - 1, munF); if (k > 0.45 && a.nos !== 'gris' && a.nos !== 'hast') F.px(Math.round(mX), Math.round(mY) - 2, munF);
    for (let i = 1; i <= mw; i++) { const dy = i === mw ? -1 : 0; for (let q = 0; q < (k > 0.8 ? 2 : 1); q++) { F.px(Math.round(mX - i), Math.round(mY) + dy + q, munF); F.px(Math.round(mX + i), Math.round(mY) + dy + q, munF); } }
  }
  if (a.tander && min !== 'ont') { for (let j = 1; j <= (k > 0.5 ? 2 : 1); j++) { F.px(Math.round(mX) - 1, Math.round(mY) + j, j > 1 ? 0xf0e4cc : 0xfff8ec); F.px(Math.round(mX), Math.round(mY) + j, j > 1 ? 0xf0e4cc : 0xfff8ec); } }
  reg.mun = { x: mX, y: a.nos === 'nabb' ? (hy + hry * (sjuk.nabb && !klar.nabb ? 0.7 : 0.5)) * k : mY, r: hrx * k * 0.3 };
  // morrhår
  // (morrhåren ritas efter konturen, se nedan)

  // ---- kroppsdelarna spelet pekar på ----
  const sar = lar ? { x: CX + lx + 2, y: ly - 3 } : { x: CX + krx * 0.62, y: ky };
  reg.kropp = P(CX, ky + kry * 0.25, krx);
  reg.rygg = a.skal ? P(CX + krx * 0.8, ky - kry * 0.02, 16) : P(CX + krx * 0.7, ky - kry * 0.15, 12);
  reg.sida = P(sar.x, sar.y, lar ? lar[1] * 0.75 : 14);
  reg.brost = P(CX, ky + kry * 0.02, 12);
  reg.mage = P(CX, ky + kry * 0.55, 12);
  reg.sar = P(sar.x, sar.y, 13);
  reg.bakben = lar ? P(CX - lx, ly, lar[1]) : P(CX - lx, G - 10, 12);
  reg.tass_bak = P(CX - fotX, G - fry, 12);
  reg.tagg = P(CX - fotX - 6, G - 10, 10);
  const fast = { x: hx - hrx * 0.5, y: hy - hry * 0.62 };
  reg.nacke = P(fast.x, fast.y, 11);

  // ---- det som är fel ----
  // tagg i baktassen
  if (sjuk.tagg && !klar.tagg) { D.part(); D.poly([[CX - fotX - 2, G - 5], [CX - fotX - 13, G - 17], [CX - fotX + 2, G - 8]], 0x8a6430, { l: 0.3 }); }
  // sår på låret
  const stygn = [];
  if (sjuk.sar) {
    const sydd = o.stygn ?? (klar.sar ? 99 : 0);
    for (let i = 0; i < 4; i++) stygn.push({ x: (sar.x - 8 + i * 5.3) * k, y: (sar.y - 4 + i * 2.6) * k });
    if (!klar.sar || o.visaSar) {
      D.part({ line: false, shadow: false }); F.clip = pa;
      D.cap(sar.x - 10, sar.y - 5, sar.x + 10, sar.y + 5, 2.4, 2.4, 0xd84a4a);
      F.clip = null;
      if (o.tvattat !== true && !klar.sar) D.fyll(sar.x - 3, sar.y + 7, 2.6, 2, 0xa83038);
    }
    for (let i = 0; i < Math.min(4, sydd); i++) { const s = stygn[i]; for (const [dx, dy] of [[0, -1], [0, 0], [0, 1], [-1, 0], [1, 0]]) D.F.px(s.x + dx, s.y + dy, 0x2a2440); }
    // a8: förbandet är en lindning runt låret – tre snedställda varv som bara syns på låret och följer dess form
    if (klar.sar) {
      const ex = lar ? CX + lx : sar.x, rx = lar ? lar[0] * 0.95 : 14, ry = 9;
      const runt = (x, y) => pa(x, y) && ((x / k - ex) ** 2) / (rx * rx) + ((y / k - sar.y) ** 2) / (ry * ry) <= 1;
      for (let i = -1; i <= 1; i++) { D.part(); F.clip = runt; D.cap(ex - rx - 2, sar.y + i * 5.5 + 3, ex + rx + 2, sar.y + i * 5.5 - 3, 2.9, 2.9, i === 0 ? 0xfbf8f0 : 0xece4d4, { flat: 0.3 }); F.clip = null; }
    }
  }
  // s1: spricka i skalet (sköldpaddan) och ett löv som fastnat i taggarna (igelkotten)
  const rx2 = CX + krx * (a.skal ? 0.8 : 0.62), ry2 = ky - kry * (a.skal ? 0.02 : 0.2);
  if (sjuk.skal && !klar.skal) { D.part({ line: false, shadow: false }); F.clip = pa; D.kedja([[rx2 - 4, ry2 - 14, 1.9], [rx2 + 3, ry2 - 6, 1.9], [rx2 - 3, ry2 + 1, 1.8], [rx2 + 4, ry2 + 8, 1.7], [rx2 + 1, ry2 + 15, 1.5]], 0x3a2418, { flat: 0.9 }); F.clip = null; }
  if (sjuk.skal && klar.skal) { D.part({ line: false, shadow: false }); F.clip = pa; D.ell(rx2, ry2, 8, 15, 0xc8eca8, { flat: 0.6 }); F.clip = null; }
  if (sjuk.taggar && !klar.taggar) { D.part(); D.ell(rx2, ry2 - 4, 9, 5, 0x7ab840, { rot: -0.6 }); D.part({ line: false, shadow: false }); D.cap(rx2 - 7, ry2 + 1, rx2 + 6, ry2 - 9, 0.6, 0.5, 0x4a7a28); }
  // fästing i pälsen ovanför ögat
  if (sjuk.fasting && !klar.fasting) {
    D.part(); D.ell(fast.x, fast.y, 4.4, 3.6, 0x5a4a50, { rot: 0.4 }); D.ell(fast.x + 3, fast.y - 2, 1.8, 1.6, 0x2a2030);
    for (const s of s2) for (const j of [-1, 1]) D.cap(fast.x + s * 3, fast.y + j * 1.5, fast.x + s * 6, fast.y + j * 3, 0.6, 0.6, 0x3a2a30);
  }
  // lera: stänk som tvättas bort
  if (sjuk.smuts && !klar.smuts) {
    const n = Math.ceil(10 * (o.smuts ?? 1));
    D.part({ line: false, shadow: false }); F.clip = pa;
    const fl = [[CX - krx * 0.4, ky + kry * 0.35, 10, 6], [CX - lx, ly - 4, 9, 7], [CX + lx + 4, ly + 6, 8, 6], [CX + fx, G - 22, 6, 7], [CX + krx * 0.35, ky + kry * 0.7, 8, 5], [CX - fx, G - 26, 6, 6], [CX + fotX, G - 5, 7, 4], [CX - lx - 8, ly + 8, 7, 5], [CX + lx - 4, ly - 14, 7, 5], [CX, ky + kry * 0.85, 7, 4]];
    for (let i = 0; i < n && i < fl.length; i++) {
      const [x, y, w2, h2] = fl[i], s = i % 2 ? 1 : -1;
      // platt, blött stänk: en fläck, en rinnande droppe nedåt och små stänk runt
      D.ell(x, y, w2 * 0.85, h2 * 0.8, 0x7a5230, { tex: 0.15, seed: i, rot: s * 0.3, flat: 0.8 });
      D.cap(x + s * w2 * 0.3, y + h2 * 0.5, x + s * w2 * 0.35, y + h2 + 4, 2, 1.4, 0x7a5230, { flat: 0.8 });
      D.ell(x + s * (w2 + 3), y - h2 * 0.5, 1.8, 1.6, 0x7a5230, { flat: 0.8 }); D.ell(x - s * (w2 * 0.9), y + h2 * 0.2, 1.5, 1.5, 0x7a5230, { flat: 0.8 });
    }
    F.clip = null;
  }

  // ---- skelettet (för röntgen) ----
  const skel = [];
  const b = (x0, y0, x1, y1, r) => skel.push({ x0: x0 * k, y0: y0 * k, x1: x1 * k, y1: y1 * k, r: Math.max(1, r * k) });
  b(CX, hy + hry * 0.6, CX, G - 16, 3);                                                  // ryggrad
  for (let i = 0; i < 4; i++) { const y = ky - kry * 0.25 + i * kry * 0.2, bw2 = krx * (0.62 - i * 0.06); b(CX - bw2, y + 3, CX + bw2, y + 3, 1.3); }   // revben
  for (const s of s2) {
    const x = CX + s * fx, lyft = s < 0 && brutet ? 9 : 0;
    b(x, framTop, x - (lyft ? 2 : 0), benMitt, br0 * 0.36); b(x - (lyft ? 2 : 0), benMitt + 1, x + (lyft ? 3 : 0), G - fry - 2 - lyft, br1 * 0.32);
    if (lar) b(CX + s * lx * 0.5, ly - lar[1] * 0.5, CX + s * fotX, G - fry - 2, 2.4);   // lårben
  }
  const bryt = { x: (CX - fx - (brutet ? 0.5 : 0)) * k, y: (benMitt + (G - fry - 2 - (brutet ? 9 : 0) - benMitt) * 0.4) * k };

  const Pp = F.bake({ outline: false });
  Pp.kontur();
  if (a.morrhar && k > 0.35) for (const s of s2) for (let i = 0; i < 2; i++) {   // ljusa på pälsen, bruna utanför
    const x0 = (hx + s * hrx * 0.42) * k, y0 = (hy + hry * (0.4 + i * 0.13)) * k, L = Math.round(hrx * k * 0.78);
    for (let j = 0; j < L; j++) { const x = Math.round(x0 + s * j), y = Math.round(y0 + (j / L) * (i ? 3 : -2.5) * k * 2.4); Pp.px(x, y, Pp.get(x, y) < 0 ? 0x8a6a5c : A.mix(Pp.get(x, y), 0xfffaf0, 0.62)); }
  }
  const c = Pp.canvas();
  // ytterkanterna av det som ritats (för att placera djuret). Golvet räknas från tassarna, så att långa klor inte lyfter djuret.
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Pp.d[y * w + x] >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  y1 = Math.min(y1, Math.round(G * k) + 1);
  return { c, w, h, bbox: { x0, y0, x1, y1 }, reg, klor, stygn, skel, bryt, huvud: { x: hx * k, y: hy * k, r: hrx * k }, fot: { x: CX * k, y: G * k }, sk: { x: CX * k, rx: (krx + 14) * k } };
}


// röntgenbild: djurets siluett i blått + skelettet, brottet syns som en spricka
export function ritaRontgen(r, sjukt) {
  const c = document.createElement('canvas'); c.width = r.w; c.height = r.h;
  const g = c.getContext('2d'); g.drawImage(r.c, 0, 0);
  const im = g.getImageData(0, 0, r.w, r.h), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255;
    d[i] = 36 + l * 26; d[i + 1] = 62 + l * 36; d[i + 2] = 104 + l * 40; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // allt ritas punkt för punkt (ingen utjämning), med en mörkare kant runt benen
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const ellipse = (cx, cy, rx, ry, col) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) px(x, y, col); } };
  const KANT = '#5a86b0', BEN = '#e8f4ff', MARG = '#b8d4f0';
  const brott = (x, y) => sjukt && Math.hypot(x - r.bryt.x, y - r.bryt.y) < Math.max(2, r.huvud.r * 0.05);
  const ben = (b, ytter) => {
    const n = Math.ceil(Math.hypot(b.x1 - b.x0, b.y1 - b.y0)), rr = b.r + (ytter ? 1 : 0), col = ytter ? KANT : BEN;
    for (let i = 0; i <= n; i++) {
      const t = i / Math.max(1, n), x = b.x0 + (b.x1 - b.x0) * t, y = b.y0 + (b.y1 - b.y0) * t;
      if (brott(x, y)) continue;   // sprickan
      ellipse(x, y, rr, rr, col);
    }
    if (b.r >= 1.5) for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y1]]) if (!brott(x, y)) ellipse(x, y, rr * 1.35, rr * 1.35, col);   // lederna
    if (!ytter && b.r >= 2) { const n2 = Math.ceil(n * 0.7); for (let i = Math.floor(n * 0.15); i <= n2; i++) { const t = i / Math.max(1, n), x = b.x0 + (b.x1 - b.x0) * t, y = b.y0 + (b.y1 - b.y0) * t; if (!brott(x, y)) px(x, y, MARG); } }   // märgen
  };
  for (const b of r.skel) ben(b, true);
  for (const b of r.skel) ben(b, false);
  // ryggraden får kotor
  const rg = r.skel[0]; if (rg) { const n = Math.floor(Math.hypot(rg.x1 - rg.x0, rg.y1 - rg.y0) / Math.max(3, rg.r * 2.2)); for (let i = 1; i < n; i++) { const y = rg.y0 + (rg.y1 - rg.y0) * i / n; for (let x = -rg.r; x <= rg.r; x++) px(rg.x0 + x, y, KANT); } }
  // skallen: rund skalle, ögonhålor och käke
  const hu = r.huvud, sx = hu.r * 0.66, sy = hu.r * 0.56;
  ellipse(hu.x, hu.y, sx + 1, sy + 1, KANT); ellipse(hu.x, hu.y + sy * 0.55, sx * 0.55 + 1, sy * 0.55 + 1, KANT);
  ellipse(hu.x, hu.y, sx, sy, BEN); ellipse(hu.x, hu.y + sy * 0.55, sx * 0.55, sy * 0.55, BEN);
  ellipse(hu.x - sx * 0.2, hu.y - sy * 0.3, sx * 0.4, sy * 0.3, '#ffffff');
  for (const s of [-1, 1]) { ellipse(hu.x + s * sx * 0.42, hu.y + sy * 0.05, sx * 0.24, sy * 0.3, '#3a5a88'); }
  ellipse(hu.x, hu.y + sy * 0.55, sx * 0.1, sy * 0.1, '#3a5a88');
  for (let x = -sx * 0.4; x <= sx * 0.4; x += 2) px(hu.x + x, hu.y + sy * 0.95, KANT);   // tänderna
  // brottet: en röd ring och en sicksack
  if (sjukt) {
    const x = Math.round(r.bryt.x), y = Math.round(r.bryt.y), R = Math.max(4, r.huvud.r * 0.14);
    for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2; if (a % 4 < 3) px(x + Math.cos(t) * R, y + Math.sin(t) * R, '#ff5a5a'); }
    for (let i = -3; i <= 3; i++) px(x + i, y + (i & 1 ? 1 : -1), '#ff7a6a');
  }
  return c;
}
