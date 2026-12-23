# Pixel Vet – överlämning (22 dec 2026)

Omritningen med Opus 5.6 är klar och ute som självuppdatering (1.0.6, rättning 1.0.7). Appversion 1.1 (bygge 2) väntar på granskning sedan 22 dec. Före och efter:
https://kingensdator.taildec823.ts.net/rapport/pixel-vet-omritning/

Rapportvalen från tornet (35 st: u1–u8, m1–m4, a1–a8, s1–s9, p1–p6) är byggda och rapporterade (35/35).
Detaljer per del står i [BESLUT.md](BESLUT.md).

## Läget

| Vad | Läge |
|---|---|
| Spelet (självuppdatering) | 1.0.7 på https://8bitcat.github.io/pixel-vet/ (version.json + zip) |
| iOS-bygge | 1.0 (1) ute i App Store. 1.1 (2) WAITING_FOR_REVIEW, inskick 34b60607, även i TestFlight. Har push-rätten och pluginet. |
| Server | https://pixelvet.8bitcat.io (Cloudflare Worker, gratisnivån): pushkoder, kom-tillbaka-push dag 13–17, /asn |
| App Privacy | DEVICE_ID (statistik + push), produktinteraktion, diagnostik, köphistorik – inte kopplat, ingen spårning |
| Köp | starter, allt, mynt1, mynt3 (READY_TO_SUBMIT) + bondgard, vilda (29 kr / 2,99 USD) skapas med `asc-iap.mjs allt` |
| Produktsidan | 15 språk, 6 skärmbilder × 3 storlekar per språk, förhandsfilm 20 s (en-US) |

## Verktyg

- `node tools/slapp.mjs <ver> "<titel>"` – självuppdatering (bygger zip, version.json, commit, tagg, push).
- `node app/tools/asc-app.mjs koll|info|version|bilder|forhands <mp4>|granskning|pris|bygge|skicka|push`.
- `node app/tools/asc-iap.mjs lista|allt|bild|not`.
- `node tools/storebilder.mjs [--iap]` – skärmbilderna; `node tools/film.mjs [en]` – förhandsfilmen.
- `bash tools/server-deploy.sh [--secrets]` – servern; `ruby tools/privacy-push.rb io.eightbitcat.pixelvet visa`.
- Prov: `tools/prov-guide.mjs`, `prov-lang.mjs`, `prov-s4…s9.mjs`, `prov-p3.mjs`, `prov-s5.mjs [sv|de]` (egen PORT var).

## Kvar / att veta

- Medan 1.1 granskas går ingen självuppdatering ut. Bygg i stället ett nytt bygge till TestFlight.
- ASC-nyckeln delas med andra sessioner och får ofta 429. Verktygen väntar själva. Pausfilen är
  `D:\GamesProjects\_lock\asc-paus.json`.
- Bonuspunkterna (In-App Event, Game Center, PPO) görs när appen är ute.

## Nästa steg (22 dec, kväll)

1. Vänta på Apples svar om 1.1 (bygge 2, inskick 34b60607). Den går ut av sig själv efter godkännande. Inget bygge eller uppladdning pågår.
2. Avslag: läs skälet, rätta, för in det i `D:\GamesProjects\APPLE-FEL.md` och skicka in igen.
3. Godkänd: kolla att butiken visar den nya ikonen, bilderna och filmen. Sedan får självuppdateringar gå ut igen.

## Balansen (23 dec)

1.0.8 ligger klar på grenen `balans` (worktree C:/GamesProjects/_balans/pixelvet) och väntar på släpp. 1.1 är ute i App Store sedan 23 dec.
Alla siffror för tempot står i `js/balans.js`. Mät med `node agent.mjs pixelvet --fron 3 --samtidigt 2` och `node krav.mjs pixelvet` i C:/GamesProjects/balansagenten efter varje ändring av priser, nivåer eller belöningar.
