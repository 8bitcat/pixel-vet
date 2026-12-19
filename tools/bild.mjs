// Ta en skärmbild av en sida: node tools/bild.mjs <url-sökväg> <ut.png> [bredd] [höjd] [dpr]
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
const [, , sida, ut, bw = '1400', bh = '700', dpr = '1'] = process.argv;
const PORT = +(process.env.PORT || 8994);
const srv = await startServer(PORT);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +bw, height: +bh }, deviceScaleFactor: +dpr });
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('KONSOL:', m.text()); });
p.on('pageerror', (e) => console.log('FEL:', e.message));
await p.goto(`http://127.0.0.1:${PORT}/` + sida);
await p.waitForFunction('window.KLAR', null, { timeout: 15000 }).catch(() => console.log('KLAR kom aldrig'));
await p.waitForTimeout(300);
await p.screenshot({ path: ut, fullPage: true });
await b.close(); srv.close();
console.log('sparad', ut);
