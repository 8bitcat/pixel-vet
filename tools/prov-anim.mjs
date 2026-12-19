// a1, a6, a7 som bildremsor: node tools/prov-anim.mjs  → shots/anim/*.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const UT = 'shots/anim'; fs.mkdirSync(UT, { recursive: true });
const PORT = +(process.env.PORT || 8996), srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, bypassCSP: true });
p.on('pageerror', (e) => fel.push(e.message));
await p.addInitScript(() => { localStorage.setItem('pixelvet_v1', JSON.stringify({ mynt: 900, xp: 0, niva: 3, agt: {}, botade: 5, tut: 99, settV: {}, ko: [{ id: 1, art: 'hund', namn: 'Bella', sjuk: ['klor'] }, { id: 2, art: 'katt', namn: 'Sigge', sjuk: ['tagg'] }, { id: 3, art: 'kanin', namn: 'Fia', sjuk: ['tagg'] }] })); localStorage.setItem('pixelvet.notis', '{"fragad":true}'); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=sv&notch`);
await p.waitForFunction(() => window.KLAR); await p.waitForTimeout(400);
const V = await p.evaluate(() => ({ ...window.__pv.V })), f = 390 / V.W, mus = (x, y) => [x * f, y * f];
const rk = (id) => p.evaluate((id) => window.__pv.RK()[id], id);
const tryck = async (id) => { const r = await rk(id); if (!r) throw new Error('ingen ruta ' + id); await p.mouse.click(...mus(r.x + r.w / 2, r.y + r.h / 2)); };
const remsa = async (namn, n, ms) => { for (let i = 0; i < n; i++) { await p.screenshot({ path: `${UT}/${namn}-${i}.png` }); await p.waitForTimeout(ms); } };
// a1: ta emot → djuret går in och hoppar upp
await tryck('ta_emot'); await remsa('a1', 6, 110);
// a7: tillbaka till väntrummet (lämna) → Sigge flyttar fram, en ny kommer in genom dörren
await p.evaluate(() => { const pv = window.__pv; pv.L.ko.shift(); pv.L.ko.push({ id: 9, art: 'rav', namn: 'Rocky', sjuk: ['tagg'] }); pv.satModal(null); });
await p.evaluate(() => window.__pv.tillbaka());
await remsa('a7', 6, 160);
// a6: köp badkaret i butiken
await p.waitForTimeout(1200);
await tryck('bygg'); await p.waitForTimeout(300);
await tryck('bu_badkar'); await remsa('a6', 6, 180); await p.waitForTimeout(300); await p.screenshot({ path: `${UT}/a6-slut.png` });
await tryck('bygge_ok'); await p.waitForTimeout(300);
console.log('läge', JSON.stringify(await p.evaluate(() => ({ scen: window.__pv.scen(), agt: window.__pv.L.agt, mynt: window.__pv.L.mynt }))));
console.log('fel:', fel.length ? fel : 'inga');
await b.close(); srv.close();
