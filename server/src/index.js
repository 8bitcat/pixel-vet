// Pixel Vet – servern (Cloudflare Worker + en SQLite-Durable Object + larm varje timme, gratisnivån). Kopia av Toy Tycoons.
// Kom-tillbaka-push (grundregel 15): spelet (js/notify.js) skickar telefonens pushkod hit vid start och när appen kommer
// fram. Har en telefon inte hörts av på 13 dagar skickas EN «djuren saknar dig»-push, klockan 16–19 i telefonens egen
// tid. Sedan är det tyst. Inget konto, inget namn: bara pushkoden, språket, tidszonen och när appen senast öppnades.
//
//   POST /token {token, lang, tz, on}      → sparar/uppdaterar koden, sedd = nu; on: false → koden tas bort
//   POST /av {token}                       → tar bort koden
//   POST /asn {signedPayload}              → App Store Server Notifications V2 (köp och återbetalningar), räknas bara
//   POST /test/plan {nyckel, nu?}          → vilka koder larmet skulle skicka till vid tiden `nu` (skickar inget)
//   POST /test/skicka {nyckel, token}      → skickar en push till en kod och svarar med Apples svar
//   POST /test/stada {nyckel, tokens:[]}   → tar bort testkoder
//   GET  /                                 → {ok, tjanst, koder, asn}
// Hemligheter: APNS_KEY (Apples .p8), TEST_NYCKEL. Variabler: TEAM_ID, APNS_KEY_ID, TOPIC.
import { DurableObject } from 'cloudflare:workers';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });
const TOKEN_RE = /^[0-9a-f]{64,200}$/i;
const H = 3600e3, DAG = 24 * H;
const TYST = 13 * DAG, MELLAN = 30 * DAG, SLUTA = 17 * DAG;   // en push dag 13–17, sedan tyst

const TEXT = {
  sv: 'Djuren på mottagningen saknar dig! Nya patienter väntar 🐾',
  en: 'The animals at your clinic miss you! New patients are waiting 🐾',
  de: 'Die Tiere in deiner Praxis vermissen dich! Neue Patienten warten 🐾',
  fr: 'Les animaux de ta clinique te manquent ! De nouveaux patients attendent 🐾',
  es: '¡Los animales de tu clínica te echan de menos! Hay pacientes nuevos esperando 🐾',
  it: 'Gli animali della tua clinica sentono la tua mancanza! Nuovi pazienti ti aspettano 🐾',
  pt: 'Os animais da sua clínica sentem sua falta! Novos pacientes estão esperando 🐾',
  nl: 'De dieren in je praktijk missen je! Er wachten nieuwe patiënten 🐾',
  nb: 'Dyrene på klinikken savner deg! Nye pasienter venter 🐾',
  da: 'Dyrene på klinikken savner dig! Nye patienter venter 🐾',
  fi: 'Klinikan eläimet kaipaavat sinua! Uudet potilaat odottavat 🐾',
  pl: 'Zwierzaki w twojej klinice tęsknią! Czekają nowi pacjenci 🐾',
  tr: 'Kliniğindeki hayvanlar seni özledi! Yeni hastalar bekliyor 🐾',
  id: 'Hewan di klinikmu rindu kamu! Pasien baru sedang menunggu 🐾',
  cs: 'Zvířátka na klinice se ti stýská! Čekají noví pacienti 🐾',
};
// telefonens lokala timme: tz = Date.getTimezoneOffset() (minuter, UTC − lokal)
const lokalTimme = (nu, tz) => new Date(nu - (tz || 0) * 60000).getUTCHours();

// ---------- APNs (samma upplägg som Santa Surfer, Knuffrakan och Earn Your Time) ----------
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
async function skickaPush(env, token, body) {
  if (!env.APNS_KEY) return { status: 0, reason: 'ingen APNS_KEY' };
  const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
    method: 'POST',
    headers: {
      authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '5',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 6 * 3600), 'apns-collapse-id': 'tillbaka', 'content-type': 'application/json',
    },
    body: JSON.stringify({ aps: { alert: { title: 'Pixel Vet', body }, sound: 'default' }, typ: 'tillbaka' }),
  });
  if (r.status === 200) return { status: 200 };
  const f = await r.json().catch(() => ({}));
  return { status: r.status, reason: f.reason || '' };
}
const borta = (r) => r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(r.reason || '');

const TIMME = 3600 * 1000;
const hubOf = (env) => env.HUB.get(env.HUB.idFromName('hub'));
async function tillbaka(env, nu = Date.now(), hub = hubOf(env)) {
  const lista = await hub.plan(nu);
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, TEXT[p.lang] || TEXT.en).catch((e) => ({ status: 0, reason: String(e) }))));
  await hub.skickat(lista.filter((p, i) => res[i].status === 200).map((p) => p.token), nu);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glom(bort);
  return { skickade: res.filter((r) => r.status === 200).length, borttagna: bort.length, fel: res.filter((r) => r.status !== 200 && !borta(r)).length };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method === 'GET' && url.pathname === '/') return svar({ ok: true, tjanst: 'Pixel Vet', koder: await hubOf(env).antal(), asn: await hubOf(env).asnAntal() });
    if (req.method !== 'POST') return svar({ ok: false, fel: 'bara POST' }, 405);
    let d;
    try { d = await req.json(); } catch { return svar({ ok: false, fel: 'trasig JSON' }, 400); }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return svar({ ok: false, fel: 'trasig JSON' }, 400);
    const hub = hubOf(env);
    // App Store Server Notifications V2: Apple vill ha 200, annars skickar den igen. Vi räknar dem bara (inga persondata).
    if (url.pathname === '/asn') { await hub.asn(String(d.signedPayload || '').length > 0); return svar({ ok: true }); }
    if (url.pathname.startsWith('/test/')) {
      if (!env.TEST_NYCKEL || String(d.nyckel || '') !== env.TEST_NYCKEL) return svar({ ok: false, fel: 'fel nyckel' }, 403);
      if (url.pathname === '/test/plan') return svar({ ok: true, plan: (await hub.plan(+d.nu || Date.now())).map((p) => p.token) });
      if (url.pathname === '/test/skicka') {
        const tok = String(d.token || '');
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        return svar({ ok: true, apple: await skickaPush(env, tok, TEXT.sv) });
      }
      if (url.pathname === '/test/stada') return svar({ ok: true, borttagna: await hub.glom((Array.isArray(d.tokens) ? d.tokens : []).map(String).filter((t) => TOKEN_RE.test(t))) });
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }
    const token = String(d.token || '');
    if (!TOKEN_RE.test(token)) return svar({ ok: false, fel: 'token' }, 400);
    if (url.pathname === '/token') {
      if (d.on === false) { await hub.glom([token]); return svar({ ok: true, av: true }); }
      const lang = TEXT[d.lang] ? d.lang : 'en';
      const tz = Math.max(-840, Math.min(720, Math.round(+d.tz || 0)));
      await hub.spara(token, lang, tz, Date.now());
      return svar({ ok: true });
    }
    if (url.pathname === '/av') { await hub.glom([token]); return svar({ ok: true }); }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(tillbaka(env, ev.scheduledTime || Date.now())); },
};

// ---------- Hubben: pushkoderna i SQLite ----------
// koder  token, lang, tz (minuter), sedd (ms, senast appen öppnades), skickat (ms, senaste kom-tillbaka-push)
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS koder (token TEXT PRIMARY KEY, lang TEXT NOT NULL, tz INTEGER NOT NULL, sedd INTEGER NOT NULL, skickat INTEGER);
      CREATE INDEX IF NOT EXISTS koder_sedd ON koder (sedd);
      CREATE TABLE IF NOT EXISTS asn (dag TEXT PRIMARY KEY, n INTEGER NOT NULL);`);
  }
  async alarm() {
    try { await tillbaka(this.env, Date.now(), this); }
    finally { if (this.antal() > 0) await this.ctx.storage.setAlarm(Date.now() + TIMME); }
  }
  antal() { return this.sql.exec('SELECT COUNT(*) AS n FROM koder').one().n; }
  asn(ok) { if (ok) this.sql.exec('INSERT INTO asn (dag, n) VALUES (?, 1) ON CONFLICT(dag) DO UPDATE SET n = n + 1', new Date().toISOString().slice(0, 10)); }
  asnAntal() { return this.sql.exec('SELECT COALESCE(SUM(n), 0) AS n FROM asn').one().n; }
  async spara(token, lang, tz, nu) {
    // Kontots fem gratis cron-triggers är slut (Cloudflare 10072, 13 dec), så hubben väcker sig själv med ett
    // Durable Object-larm varje timme i stället – gratis och utan cron. Larmet sätts när första koden kommer.
    if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + TIMME);
    this.sql.exec(`INSERT INTO koder (token, lang, tz, sedd) VALUES (?, ?, ?, ?)
      ON CONFLICT(token) DO UPDATE SET lang = excluded.lang, tz = excluded.tz, sedd = excluded.sedd`, token, lang, tz, nu);
  }
  glom(tokens) { let n = 0; for (const t of tokens) n += this.sql.exec('DELETE FROM koder WHERE token = ?', t).rowsWritten; return n; }
  skickat(tokens, nu) { for (const t of tokens) this.sql.exec('UPDATE koder SET skickat = ? WHERE token = ?', nu, t); }
  // vilka som ska få en kom-tillbaka-push nu: tysta i 13–17 dagar, ingen push tidigare, klockan 16–19 hos dem
  plan(nu) {
    // koder som varit tysta i mer än 3 veckor glöms helt (vi sparar inte mer än funktionen kräver)
    this.sql.exec('DELETE FROM koder WHERE sedd < ?', nu - SLUTA - 14 * DAG);
    return this.sql.exec('SELECT token, lang, tz FROM koder WHERE sedd < ? AND sedd > ? AND (skickat IS NULL OR skickat < ?) LIMIT 500',
      nu - TYST, nu - SLUTA, nu - MELLAN).toArray()
      .filter((r) => { const h = lokalTimme(nu, r.tz); return h >= 16 && h < 20; });
  }
}
