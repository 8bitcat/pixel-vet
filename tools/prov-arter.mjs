// alla arter, sjuka (övre raden) och friska (nedre) → shots/arter.png
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { startServer } from './serve.mjs';
const PORT = 8982, srv = await startServer(PORT);
const b = await chromium.launch(), p = await b.newPage({ bypassCSP: true });
p.on('pageerror', (e) => console.log('fel', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('konsol', m.text()));
await p.goto(`http://127.0.0.1:${PORT}/index.html?lang=sv`); await p.waitForFunction(() => window.KLAR);
const url = await p.evaluate(async () => {
  const { ritaDjur, ARTNAMN } = await import('/js/djur.js');
  const egen = { papegoja: 'nabb', skoldpadda: 'skal', igelkott: 'taggar' };
  const ut = document.createElement('canvas'); ut.width = 170 * ARTNAMN.length; ut.height = 360; const g = ut.getContext('2d'); g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, ut.width, 360);
  ARTNAMN.forEach((art, i) => { const sj = { [egen[art] || 'klor']: 1 }; for (const [j, klar, min] of [[0, {}, 'normal'], [1, sj, 'glad']]) { const r = ritaDjur('dg', art, { k: 0.75, sjuk: sj, klar, min }); g.drawImage(r.c, i * 170, j * 180); } });
  return ut.toDataURL();
});
const fs = await import('node:fs'); fs.writeFileSync('shots/arter.png', Buffer.from(url.split(',')[1], 'base64'));
await b.close(); srv.close(); console.log('ok');
