// Ljud och musik. Tills AI-ljuden från ljudkön är godkända är allt syntljud (WebAudio), med en lugn vals som musik.
// Ljud och musik går att stänga av i menyn (apprapporten u8); valet sparas för sig i 'pixelvet.inst'.
const KEY = 'pixelvet.inst';
export const INST = (() => { try { return { ljud: true, musik: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ljud: true, musik: true }; } })();
export function sparaInst() { try { localStorage.setItem(KEY, JSON.stringify(INST)); } catch {} }

let AC = null;
function ac() { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch { return null; } }
function ton(a, f, t0, d, typ, vol, ut) {
  const o = a.createOscillator(), v = a.createGain(); o.type = typ; o.frequency.value = f;
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(v); v.connect(ut || a.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
export function pip(f = 660, d = 0.06, typ = 'square', vol = 0.05) { if (!INST.ljud) return; const a = ac(); if (!a) return; try { ton(a, f, a.currentTime, d, typ, vol); } catch {} }
const efter = (ms, fn) => setTimeout(fn, ms);
export const ljud = {
  klick: () => pip(520, 0.05),
  fynd: () => { pip(660, 0.08); efter(80, () => pip(880, 0.1)); },
  fel: () => pip(180, 0.12, 'triangle', 0.06),
  klipp: () => pip(1400, 0.03, 'square', 0.04),
  klar: () => [523, 659, 784, 1046].forEach((f, i) => efter(i * 90, () => pip(f, 0.12, 'square', 0.05))),
  mynt: () => { pip(988, 0.06); efter(60, () => pip(1318, 0.12)); },
  stjarna: (i = 0) => { pip(784 + i * 200, 0.07, 'square', 0.05); efter(70, () => pip(1175 + i * 200, 0.12, 'triangle', 0.05)); },
  tick: () => pip(1600, 0.02, 'square', 0.025),
  pop: () => pip(440, 0.05, 'triangle', 0.06),
  siren: () => [0, 1, 2, 3, 4, 5].forEach((i) => efter(i * 280, () => pip(i % 2 ? 660 : 880, 0.26, 'triangle', 0.045))),
  niva: () => [523, 659, 784, 1046, 1318].forEach((f, i) => efter(i * 110, () => pip(f, 0.16, 'square', 0.05))),
};

// ---------- musiken: en lugn vals i C-dur, 16 slag i en slinga ----------
const N = (s) => 261.63 * Math.pow(2, s / 12);   // halvtoner från C4
const MEL = [12, 16, 19, 16, 17, 21, 19, 16, 14, 17, 16, 12, 14, 11, 12, null];
const BAS = [-24, null, -17, null, -19, null, -24, null, -17, null, -24, null, -17, null, -24, null];
const SLAG = 0.34;
let musT = null, musG = null, nasta = 0, i = 0;
export function musikStart() {
  if (!INST.musik || musT) return;
  const a = ac(); if (!a) return;
  musG = a.createGain(); musG.gain.value = 1; musG.connect(a.destination);
  nasta = a.currentTime + 0.1; i = 0;
  const lagg = () => {
    while (nasta < a.currentTime + 1.2) {
      const k = i % 16;
      if (MEL[k] != null) ton(a, N(MEL[k]), nasta, SLAG * 0.9, 'triangle', 0.018, musG);
      if (BAS[k] != null) ton(a, N(BAS[k]), nasta, SLAG * 1.8, 'triangle', 0.022, musG);
      nasta += SLAG; i++;
    }
  };
  lagg(); musT = setInterval(lagg, 300);
}
export function musikStopp() {
  if (musT) clearInterval(musT); musT = null;
  if (musG) { try { musG.gain.setValueAtTime(0, AC.currentTime); musG.disconnect(); } catch {} musG = null; }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) musikStopp(); });
