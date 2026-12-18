# Pixel Vet – beslut

## 2026-12-19 Konceptet
- Du är veterinär. Djuren kommer till väntrummet och den främsta står stor framme.
  - Tryck på djuret eller på «Ta emot».
  - Undersökningen tar hela skärmen: djuret står stort på bordet och verktygslådan har 21 verktyg nere.
- **Undersök:** välj ett verktyg och håll det på en kroppsdel, till exempel känn, lupp, stetoskop, termometer, öronlampa eller röntgen. Varje fynd får en pratbubbla. När alla fynd är gjorda kommer diagnosen.
- **Behandla** steg för steg:
  - klipp varje klo
  - dra ut tagg eller fästing
  - gnid på salva, schampo, gips eller dusch
  - håll still med spruta eller droppar
  - sy genom att trycka på prickarna
- **Belöning:** stjärnor efter hur få felgrepp du gjorde, sedan mynt och XP. Du går upp i nivå.
- **Svårare fall:** nya arter och sjukdomar öppnas per nivå. Från nivå 4 kan ett djur ha 2 sjukdomar, från nivå 7 kan det ha 3.
- **Butiken «Bygg din mottagning»:**
  - Maskiner öppnar nya fall: badkaret ger leriga djur och röntgen ger brutna ben.
  - Inredning gör väntrummet finare.
- **Arterna i dag:** hund, katt, kanin, marsvin, minigris, lamm och räv.
- **Sjukdomarna:** långa klor, tagg, fästing, öroninflammation, feber, sår, ögoninfektion, lera och brutet ben.

## 2026-12-19 Stilprov
- Allt ritas i kod. Varje djur beskrivs en gång och ritas i båda stilarna, så ett stilbyte kostar ingenting nu.
- Knappen under skylten i väntrummet byter stil. `?stil=dg|ph` fungerar också.
- `node tools/prov.mjs` spelar två fall i iPhone-storlek i båda stilarna.
  - Bilderna hamnar i `shots/prov/`, och jämförelsen är `shots/jamforelse.png`.
- **Rekommendation: Drömgården-stilen.** Den har stora mjuka former, varma färger och stora ögon, och den läses tydligast på en telefon för barn.
  - Pixel Heroes ger mer detalj i pälsen men blir grynigare och mörkare i menyerna.
- **Väntar på Carls stilval.** Därefter ritas allt i en stil, och skalet från Pixel Zoo kopieras in: guide, 15 språk, köp, notiser, statistik, Fler spel och betyg.

## Kvar till 1.0
- Guiden: 3–6 steg där spelaren trycker på riktiga knappar.
- 15 språk och AI-ljud.
- Fler arter (papegoja, sköldpadda, häst) och ultraljud.
- Köp i appen: startpaket och fler rum.
- Server och notiser (`pixelvet.8bitcat.io`), stats8 och Fler spel.
- Reservera namnet i App Store, bygg hemma, TestFlight och inskick.
