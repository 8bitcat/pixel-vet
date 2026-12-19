// a8: förbandet på hund, katt, kanin och räv → shots/a8.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
const PORT = 8981, srv = await startServer(PORT);
const b = await chromium.launch(), p = await b.newPage({ bypassCSP: true });
p.on('pageerror', (e) => console.log('fel', e.message));
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=sv`); await p.waitForFunction(() => window.KLAR);
const url = await p.evaluate(async () => {
  const { ritaDjur, ARTNAMN } = await import('/js/djur.js');
  const ut = document.createElement('canvas'); ut.width = 1400; ut.height = 520; const g = ut.getContext('2d'); g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, 1400, 520); g.imageSmoothingEnabled = false;
  let x = 0;
  for (const art of ARTNAMN.slice(0, 7)) { for (const [j, klar] of [[0, {}], [1, { sar: 1 }]]) { const r = ritaDjur('dg', art, { k: 1, sjuk: { sar: 1 }, klar }); g.drawImage(r.c, x, j * 260, r.w, r.h); } x += 200; }
  return ut.toDataURL();
});
const fs = await import('node:fs'); fs.writeFileSync('shots/a8.png', Buffer.from(url.split(',')[1], 'base64'));
await b.close(); srv.close(); console.log('ok');
