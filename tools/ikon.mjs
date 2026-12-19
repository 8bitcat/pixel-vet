// node tools/ikon.mjs → ikon/appikon-1024.png (128×128 bildpunkter ×8, utan genomskinlighet)
import { chromium } from 'file:///D:/GamesProjects/pixel-heroes/node_modules/playwright/index.mjs';
import { spawn } from 'child_process'; import fs from 'fs';
const PORT = +(process.env.PORT || 8994);
const srv = spawn(process.execPath, ['tools/serve.mjs', String(PORT)], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 600));
const b = await chromium.launch(); const p = await b.newPage();
await p.goto(`http://127.0.0.1:${PORT}/tools/ikon.html`); await p.waitForFunction(() => window.klar);
const url = await p.evaluate(() => { const s = document.getElementById('c'), o = document.createElement('canvas'); o.width = o.height = 1024; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#9ad4cc'; g.fillRect(0, 0, 1024, 1024); g.drawImage(s, 0, 0, 1024, 1024); return o.toDataURL('image/png'); });
fs.mkdirSync('ikon', { recursive: true }); fs.writeFileSync('ikon/appikon-1024.png', Buffer.from(url.split(',')[1], 'base64'));
await b.close(); srv.kill(); console.log('ikon/appikon-1024.png');
