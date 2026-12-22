// p6: App Store-filmen (förhandsvisning), 886×1920, ~26 s, riktigt spel bildruta för bildruta med pausad klocka.
// Ambulansen kommer → hunden hoppar upp → känn och röntga benet → bedöva och gipsa → godis och boll → resultatet.
//   node tools/film.mjs [sv|en]  →  app/store/film/forhands-<lang>.mp4
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const LANG = process.argv[2] || 'en', PORT = +(process.env.PORT || 8964), UT = `app/store/film/bilder-${LANG}`;
fs.rmSync(UT, { recursive: true, force: true }); fs.mkdirSync(UT, { recursive: true });
const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 443, height: 960 }, deviceScaleFactor: 2, bypassCSP: true });
const fel = []; p.on('pageerror', (e) => fel.push(String(e)));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 460, xp: 60, niva: 6, agt: { rontgen: 1, badkar: 1, matta: 1, soffa: 1 }, botade: 40, nr: 70, tut: 99, sessions: 9, vetSett: 1, akutSett: 1, vet: { body: 1, skin: 1, hair: 4, hcol: 0, rock: 1, mossa: 3, glas: 1 },
  settV: { hand: 1, lupp: 1, rontgen: 1, spruta: 1, gips: 1, stetoskop: 1, termometer: 1, otoskop: 1, klotang: 1, pincett: 1, salva: 1, sprit: 1, bomull: 1, droppar: 1, medicin: 1, nal: 1, forband: 1, fastingtang: 1, schampo: 1, dusch: 1, handduk: 1, fil: 1 },
  ko: [{ id: 71, art: 'hund', namn: 'Bella', sjuk: ['benbrott'], akut: 1 }, { id: 72, art: 'kanin', namn: 'Molly', sjuk: ['smuts'] }, { id: 73, art: 'uggla', namn: 'Pippi', sjuk: ['oga'], vild: 1 }] }));
  localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
await p.clock.install();
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch`);
for (let i = 0; i < 50; i++) { await p.clock.runFor(100); if (await p.evaluate(() => !!window.KLAR)) break; }
await p.clock.pauseAt((await p.evaluate(() => Date.now())) + 50);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 443 / V.W;
let n = 0;
async function ta(k = 1) { for (let i = 0; i < k; i++) { await p.clock.runFor(33.334); n++; await p.screenshot({ path: `${UT}/f${String(n).padStart(5, '0')}.png` }); } }
const reg = () => p.evaluate(() => { const E = window.__pv.E(); const o = {}; for (const [k, d] of Object.entries(E.r.reg)) o[k] = { x: E.ax + d.x, y: E.ay + d.y }; return o; });
const rk = (id) => p.evaluate((id) => window.__pv.RK()[id], id);
const mitt = (r) => [(r.x + r.w / 2) * f, (r.y + r.h / 2) * f];
const tryck = async (id, efter = 8) => { const r = await rk(id); await p.mouse.move(...mitt(r)); await p.mouse.down(); await ta(3); await p.mouse.up(); await ta(efter); };
const hall = async (d, k) => { await p.mouse.move(d.x * f, d.y * f); await p.mouse.down(); await ta(k); await p.mouse.up(); };
const gnid = async (d, k, dx = 16) => { await p.mouse.move((d.x - dx) * f, d.y * f); await p.mouse.down(); for (let i = 0; i < k; i++) { await p.mouse.move((d.x + (i % 2 ? dx : -dx)) * f, (d.y + (i % 3) - 1) * f, { steps: 3 }); await ta(1); } await p.mouse.up(); };

await ta(75);                                              // väntrummet: ambulansen kör fram, hunden går in
await tryck('ta_emot', 30);                                // hunden hoppar upp på bordet
await tryck('v_hand', 4); let R = await reg(); await hall(R.framben, 22); await ta(10);
await tryck('v_rontgen', 4); R = await reg(); await hall({ x: R.framben.x, y: R.framben.y + 35 }, 40); await ta(22);
await ta(45);                                              // diagnoskortet går vidare av sig självt
await tryck('v_spruta', 4); R = await reg(); await hall(R.framben, 36); await ta(6);
await tryck('v_gips', 4); R = await reg(); await gnid(R.framben, 52, 12); await ta(55);
await tryck('v_godis', 4); R = await reg(); await hall(R.mun, 4); await ta(22);
await tryck('v_boll', 4); R = await reg(); await hall({ x: R.kropp.x + 30, y: R.kropp.y + 10 }, 3); await ta(60);
await tryck('vard_klar', 75);
console.log('bilder', n, 'läge', JSON.stringify(await p.evaluate(() => ({ fas: window.__pv.E()?.fas, modal: window.__pv.modal()?.typ, mynt: window.__pv.modal()?.mynt }))), 'fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
const mp4 = `app/store/film/forhands-${LANG}.mp4`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', `${UT}/f%05d.png`, '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-shortest',
  '-vf', 'scale=886:1920:flags=neighbor,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-r', '30', '-b:v', '10M', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', mp4]);
console.log('✓', mp4, (fs.statSync(mp4).size / 1e6).toFixed(1), 'MB');
