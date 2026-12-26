try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Pixel Vet köp i App Store Connect via App Store Connect API (nyckeln "Codemagic", App Manager) – kopierad från
// santa-surfer/app/tools/asc-iap.mjs. Priser i USD med USA som basland (Apple räknar om övriga länder), priserna
// ur apprapporten (p2, p5) och grundregel G3. Alla länder utom Kina. Spelets sida: js/kop.js (PRODUCTS) + js/main.js (butiken).
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut. Verktyget skickar aldrig in något
// (köpen följer med 1.0 i samma reviewSubmission: node app/tools/asc-app.mjs skicka).
//   node app/tools/asc-iap.mjs lista            vad som finns: produkter, språk, pris, länder, bild
//   node app/tools/asc-iap.mjs allt             skapa det som saknas: produkter, språk, pris, länder, bild, Review Notes
//   node app/tools/asc-iap.mjs bild <fil> [del av produkt-id]   byt/lägg granskningsbild (JPEG 1242×2208)
//   node app/tools/asc-iap.mjs not "<text>"     Review Notes på alla köp (ersätter)
//   node app/tools/asc-iap.mjs versioner        köpens versioner och läge
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const HAR = path.dirname(fileURLToPath(import.meta.url)), STORE = path.join(HAR, '..', 'store');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6849600421';   // Pixel Vet
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const BILD = path.join(STORE, 'iap', 'granskning.jpg');   // butiken i spelet, 1242×2208 (node tools/tur.mjs --en --size iap --only butik)
const REVIEW = 'Open the shop with the green Build button in the waiting room (bottom right), or tap the blue Starter Pack button under the result box after a healed patient. Each purchase starts with a grown-up question (a simple addition). Starter Pack (non-consumable) gives the bathtub, the X-ray machine and 300 coins. All-in-one (non-consumable) gives every machine and decoration in the clinic, everything added later and 500 coins. Farm Pack and Wild Animals (non-consumables, further down in the shop list) each make three animal species visit the clinic right away (pig, lamb and foal / fox, hedgehog and owl); without them these animals arrive at later levels, and All-in-one includes both. Coin Pouch (consumable) gives 250 coins and Coin Chest (consumable) 8,000 coins; coins build machines and decorations. Non-consumables can be restored in Menu (top right) > Restore purchases. Everything can be built by playing; no ads, no account needed.';
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
// 429 (för många anrop): vänta och försök igen
async function call(method, p, body) {
  for (let n = 0; ; n++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    if (r.status === 429 && n < 8) { const w = 60 + 30 * n; console.log(`(429, väntar ${w} s)`); await new Promise((res) => setTimeout(res, w * 1000)); continue; }
    let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });

// ---------- köpen (1.0, betalplanen i KONCEPT.md; innehållet som i js/kop.js PRODUCTS). Namn ≤ 30, beskrivning ≤ 45 tecken. ----------
const PFX = 'io.eightbitcat.pixelvet.';
const PRODUKTER = [
  { sku: PFX + 'starter', typ: 'NON_CONSUMABLE', usd: 1.99, loc: {
    'en-US': ['Starter Pack', 'Bathtub, X-ray and 300 coins'], sv: ['Startpaketet', 'Badkar, röntgen och 300 mynt'],
    'de-DE': ['Starterpaket', 'Badewanne, Röntgen und 300 Münzen'], 'fr-FR': ['Pack de départ', 'Baignoire, radio et 300 pièces'], 'es-ES': ['Pack inicial', 'Bañera, rayos X y 300 monedas'],
    it: ['Pacchetto iniziale', 'Vasca, raggi X e 300 monete'], 'pt-BR': ['Pacote inicial', 'Banheira, raio-X e 300 moedas'], 'nl-NL': ['Startpakket', 'Bad, röntgen en 300 munten'],
    no: ['Startpakken', 'Badekar, røntgen og 300 mynter'], da: ['Startpakken', 'Badekar, røntgen og 300 mønter'], fi: ['Aloituspaketti', 'Kylpyamme, röntgen ja 300 kolikkoa'],
    pl: ['Pakiet startowy', 'Wanna, rentgen i 300 monet'], tr: ['Başlangıç paketi', 'Küvet, röntgen ve 300 altın'], id: ['Paket awal', 'Bak mandi, rontgen, dan 300 koin'], cs: ['Startovní balíček', 'Vana, rentgen a 300 mincí'] } },
  { sku: PFX + 'bondgard', typ: 'NON_CONSUMABLE', usd: 2.99, bild: 'granskning-paket.jpg', loc: {
    'en-US': ['Farm Pack', 'Pig, lamb and foal right away'], sv: ['Bondgårdspaketet', 'Gris, lamm och föl direkt'], 'de-DE': ['Bauernhof-Paket', 'Schwein, Lamm und Fohlen sofort'], 'fr-FR': ['Pack ferme', 'Cochon, agneau et poulain tout de suite'], 'es-ES': ['Pack granja', 'Cerdo, cordero y potro desde ya'], it: ['Pacchetto fattoria', 'Maiale, agnello e puledro subito'], 'pt-BR': ['Pacote fazenda', 'Porco, cordeiro e potro na hora'], 'nl-NL': ['Boerderijpakket', 'Varken, lam en veulen meteen'], no: ['Gårdspakken', 'Gris, lam og føll med en gang'], da: ['Bondegårdspakken', 'Gris, lam og føl med det samme'], fi: ['Maatilapaketti', 'Possu, karitsa ja varsa heti'], pl: ['Pakiet farma', 'Świnka, owieczka i źrebak od razu'], tr: ['Çiftlik paketi', 'Domuz, kuzu ve tay hemen'], id: ['Paket peternakan', 'Babi, domba, dan anak kuda langsung'], cs: ['Balíček statek', 'Prasátko, jehně a hříbě hned'] } },
  { sku: PFX + 'vilda', typ: 'NON_CONSUMABLE', usd: 2.99, bild: 'granskning-paket.jpg', loc: {
    'en-US': ['Wild Animals', 'Fox, hedgehog and owl right away'], sv: ['Vilda djur', 'Räv, igelkott och uggla direkt'], 'de-DE': ['Wildtiere', 'Fuchs, Igel und Eule sofort'], 'fr-FR': ['Animaux sauvages', 'Renard, hérisson et chouette direct'], 'es-ES': ['Animales salvajes', 'Zorro, erizo y búho desde ya'], it: ['Animali selvatici', 'Volpe, riccio e gufo subito'], 'pt-BR': ['Animais selvagens', 'Raposa, ouriço e coruja na hora'], 'nl-NL': ['Wilde dieren', 'Vos, egel en uil meteen'], no: ['Ville dyr', 'Rev, pinnsvin og ugle med en gang'], da: ['Vilde dyr', 'Ræv, pindsvin og ugle med det samme'], fi: ['Villieläimet', 'Kettu, siili ja pöllö heti'], pl: ['Dzikie zwierzęta', 'Lis, jeż i sowa od razu'], tr: ['Vahşi hayvanlar', 'Tilki, kirpi ve baykuş hemen'], id: ['Hewan liar', 'Rubah, landak, dan burung hantu langsung'], cs: ['Divoká zvířata', 'Liška, ježek a sova hned'] } },
  { sku: PFX + 'allt', typ: 'NON_CONSUMABLE', usd: 9.99, loc: {
    'en-US': ['All-in-one', 'Every machine and decor, and 500 coins'], sv: ['Allt-i-ett', 'Alla maskiner, all inredning, 500 mynt'],
    'de-DE': ['Alles in einem', 'Alle Geräte und Deko, 500 Münzen'], 'fr-FR': ['Tout en un', 'Machines, déco et 500 pièces'], 'es-ES': ['Todo en uno', 'Máquinas, decoración y 500 monedas'],
    it: ['Tutto in uno', 'Macchine, arredi e 500 monete'], 'pt-BR': ['Tudo em um', 'Máquinas, decoração e 500 moedas'], 'nl-NL': ['Alles-in-één', 'Alle machines, decor en 500 munten'],
    no: ['Alt-i-ett', 'Alle maskiner, interiør og 500 mynter'], da: ['Alt-i-én', 'Alle maskiner, indretning, 500 mønter'], fi: ['Kaikki yhdessä', 'Kaikki laitteet, sisustus, 500 kolikkoa'],
    pl: ['Wszystko w jednym', 'Maszyny, wystrój i 500 monet'], tr: ['Hepsi bir arada', 'Tüm makineler, dekor ve 500 altın'], id: ['Semua dalam satu', 'Semua mesin, dekorasi, dan 500 koin'], cs: ['Vše v jednom', 'Přístroje, vybavení a 500 mincí'] } },
  { sku: PFX + 'mynt1', typ: 'CONSUMABLE', usd: 0.99, loc: {
    'en-US': ['Coin Pouch', '250 coins for your clinic'], sv: ['Myntpung', '250 mynt till mottagningen'],
    'de-DE': ['Münzbeutel', '250 Münzen für deine Praxis'], 'fr-FR': ['Bourse', '250 pièces pour ta clinique'], 'es-ES': ['Monedero', '250 monedas para tu clínica'],
    it: ['Borsellino', '250 monete per la tua clinica'], 'pt-BR': ['Bolsinha de moedas', '250 moedas para sua clínica'], 'nl-NL': ['Muntbuidel', '250 munten voor je kliniek'],
    no: ['Myntpung', '250 mynter til klinikken'], da: ['Møntpung', '250 mønter til klinikken'], fi: ['Kolikkopussi', '250 kolikkoa klinikallesi'],
    pl: ['Sakiewka', '250 monet na twoją klinikę'], tr: ['Altın kesesi', 'Kliniğin için 250 altın'], id: ['Kantong koin', '250 koin untuk klinikmu'], cs: ['Měšec mincí', '250 mincí pro tvou kliniku'] } },
  { sku: PFX + 'mynt3', typ: 'CONSUMABLE', usd: 19.99, loc: {
    'en-US': ['Coin Chest', '8,000 coins for your clinic'], sv: ['Myntkista', '8 000 mynt till mottagningen'],
    'de-DE': ['Münztruhe', '8.000 Münzen für deine Praxis'], 'fr-FR': ['Coffre de pièces', '8 000 pièces pour ta clinique'], 'es-ES': ['Cofre de monedas', '8.000 monedas para tu clínica'],
    it: ['Forziere di monete', '8.000 monete per la tua clinica'], 'pt-BR': ['Baú de moedas', '8.000 moedas para sua clínica'], 'nl-NL': ['Muntkist', '8.000 munten voor je kliniek'],
    no: ['Myntkiste', '8 000 mynter til klinikken'], da: ['Møntkiste', '8.000 mønter til klinikken'], fi: ['Kolikkoarkku', '8 000 kolikkoa klinikallesi'],
    pl: ['Skrzynia monet', '8000 monet na twoją klinikę'], tr: ['Altın sandığı', 'Kliniğin için 8.000 altın'], id: ['Peti koin', '8.000 koin untuk klinikmu'], cs: ['Truhla mincí', '8 000 mincí pro tvou kliniku'] } },
];
for (const P of PRODUKTER) {
  P.namn = P.loc['en-US'][0];   // referensnamnet i App Store Connect
  for (const [l, [n, d]] of Object.entries(P.loc)) if (!n || !d || n.length > 30 || d.length > 45) throw new Error(`fel längd (${P.sku} ${l}): "${n}" ${n?.length}/30, "${d}" ${d?.length}/45`);
}

const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint,territory&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '') + (t.some((x) => x.id === 'CHN') ? ' MED KINA' : ' utan Kina');
  }
  return { sku: iap.attributes.productId, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till ett köp och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga köp än)');
}
if (cmd === 'versioner') {
  for (const iap of await befintliga()) {
    const v = await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`).catch((e) => [{ attributes: { state: 'FEL ' + e.status } }]);
    console.log(iap.attributes.productId, iap.attributes.state, v.map((x) => x.attributes.state).join(' | '));
  }
}
if (cmd === 'bild') {
  const fil = process.argv[3], filt = process.argv[4] || '';
  if (!fil || !fs.existsSync(fil)) throw new Error('ange bilden: node app/tools/asc-iap.mjs bild <fil.jpg> [del av produkt-id]');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
if (cmd === 'not') {
  const text = process.argv[3];
  if (!text) throw new Error('ange texten: node app/tools/asc-iap.mjs not "…"');
  for (const iap of await befintliga()) {
    await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: text } } });
    console.log(`✓ Review Notes: ${iap.attributes.productId}`);
  }
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se APPSTORE-AUTOMATION.md)
  for (const P of PRODUKTER) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const attributes = { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, ...(REVIEW ? { reviewNote: REVIEW } : {}) };
      iap = (await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      console.log(`+ skapad: ${P.sku} (${iap.id}, ${P.typ})`);
    } else console.log(`✓ finns: ${P.sku} (${iap.id})`);
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [locale, [name, description]] of Object.entries(P.loc)) {
      const fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name} – ${description}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: USA som basland, exakt Apple-prispunkt i USD
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const pts = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=USA&limit=200`);
      const pt = pts.find((p) => Math.abs(+p.attributes.customerPrice - P.usd) < 0.001);
      if (!pt) throw new Error(`ingen prispunkt $${P.usd} för ${P.sku}`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris $${P.usd} (basland USA)`);
    }
    // alla länder utom Kina, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder (inte Kina)`); }
    // granskningsbilden, när den finns
    const bildFil = P.bild ? path.join(STORE, 'iap', P.bild) : BILD;
    if (fs.existsSync(bildFil)) {
      const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
      if (!bild?.data) console.log('  + granskningsbild:', await laddaUppBild(id, bildFil));
    }
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
  if (!fs.existsSync(BILD)) console.log(`(ingen granskningsbild än: lägg ${path.relative(process.cwd(), BILD)} och kör allt igen, eller bild <fil>)`);
}
