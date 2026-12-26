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

## 2026-12-19 Djuren omritade efter förlagor på nätet
Carl: «Kolla med andra pixlade djur på nätet. Vi är inte riktigt där än.»
- **Vad jag studerade (bara som förlagor, inget kopierat):**
  - söta husdjurspaket på itch.io: sittande hundar, chibi-katter, rävar i 3/4-vy, Pixel Paws och Kasayas djur
  - Slynyrds pixelblogg om bondgårdsdjur
  - veterinärspelet Dogtor Office
- **Vad som skilde mina djur från förlagorna:**
  - Mina djur stod i profil, med rörben och kroppar som ballonger. De såg ut som släta vinylleksaker.
  - Förlagorna sitter vända mot spelaren, har stort huvud, tassar med tår, pälstofsar, bringa, teckningar och halsband.
- **Vad jag ändrade:**
  - Alla 7 djur sitter nu vända mot spelaren och har stort huvud.
  - Bröstet ligger över frambenen, låren syns på sidorna och svansen går ut åt sidan.
  - Tassarna har tår och grisen och lammet har klövar.
  - Hund, katt och lamm har halsband med bricka eller bjällra.
  - Varje art har egna teckningar:
    - hunden har bles
    - katten har tigerränder och ett M i pannan
    - räven har vita kinder, svarta strumpor och vit svanstipp
    - kaninen har holländsk teckning och ett öra som hänger
    - marsvinet har en virvel
  - Drömgårdens skugga ligger nu bara i kanten (`dl` 0.2), så att ansiktet inte delas på mitten.
- **Spelet:**
  - En hund med brutet ben håller upp tassen.
  - Klorna sitter på framtassarna, och en tagg sitter i baktassen.
  - Fästingen sitter ovanför ögat och såret på låret.
  - Leran är platta stänk som rinner.
- **Röntgen** har en skalle med ögonhålor, ben med leder, ryggkotor och en röd ring kring brottet.
- **Ytan:** ett sittande djur fyller den stående skärmen bättre än ett djur i profil.
- **Bilder:** före och efter finns i `shots/fore-efter-djur.png`, och skärmarna i `shots/spel-nya-djur.png`.
  - `node tools/prov.mjs` spelar båda fallen i båda stilarna utan fel.
- **Testverktygen** använder nu port 8994 (`PORT` går att ändra). 8993 var upptagen av en annan sessions process.

## Kvar till 1.0
- Guiden: 3–6 steg där spelaren trycker på riktiga knappar.
- 15 språk och AI-ljud.
- Fler arter (papegoja, sköldpadda, häst) och ultraljud.
- Köp i appen: startpaket och fler rum.
- Server och notiser (`pixelvet.8bitcat.io`), stats8 och Fler spel.
- Reservera namnet i App Store, bygg hemma, TestFlight och inskick.

## 2026-12-19 – Drömgården-stilen och apprapporten
- Pixel Heroes-varianten är borttagen. Bara Drömgården-stilen är kvar (Carl via App Store-läget: «uppdatera grafiken till Drömgården-grafiken») (db316c4).
- Luppen och röntgenplattan visas 1:1 ovanför fingret, utan förstoring, så att pixelstorlekarna inte blandas.
- Hjärtana är ritade punkt för punkt (976816b). Appikonen ligger i `ikon/appikon-1024.png`.
- Likhetskollen gav exit 0, högst 25 % (form.js + font.js som delas med pixel-heroes).
- Rättat direkt efter rapporten: Ny nivå skrev namnen med olika stor bokstav (9a1e9ce), och butiksikonerna för matta, soffa och akvarium var samma pensel (d7adbfa).
- Apprapporten: https://kingensdator.taildec823.ts.net/rapport/pixel-vet/. 35 förslag, som byggs när Carl kryssar i dem.
- Inskick väntar på 1.0-skalet (förslag p1).

## 2026-12-19 – Carls 35 val ur rapporten, 1.0 på väg till App Store
- u1–u8, m1–m4 (8d82dbd): väntrummet visar besvärets bild, dagens patienter, verktyg per nivå, «Nästa»/«Nytt!», diagnoskort, stegrad, meny och butik med skrollning.
- Rekommenderat val: under undersökningen visas bara undersökningsverktygen och under behandlingen bara behandlingens, så att namnen får plats under varje verktyg på 15 språk.
- a1, a6, a7 (5713904): djuret går in och hoppar upp på bordet, det nybyggda glider in med ett dammoln, nya patienter går in genom dörren och kön flyttar fram. a2–a5 fanns redan med u6/m4 (studsande resultat, diagnoskortet i rubriken, huvudskakning, konfetti och ny art).
- p1 (7afef73, 5713904): Capacitor-skalet, guiden i 5 steg som går vidare på riktiga tryck, menyn (ljud, musik, språk, guiden, återställ köp, betygsätt, Fler spel, integritet), 15 språk, stats8, betygsfrågan och Fler spel. Guide, meny och rutor är ritade nya för Pixel Vet. Likhetskollen: 7 % mot pixel-zoo, 19 % mot pixel-heroes (gräns 30 %).
- p2 + p5: köpen starter (1,99 USD: badkar, röntgen, 300 mynt) och allt (9,99 USD), plus myntpung (0,99) och myntkista (19,99) för prisstegen G3. Föräldrafråga (enkel addition) före varje köp. Rekommenderat val: USD-priserna motsvarar rapportens 19 kr och 99 kr.
- p4 (delvis): dagens patienter med gåva och lokala notiser kl. 16 (dag 0/1, +3, +7) och egen fråga före iOS-frågan. Servernotiser (grundregel 5, pixelvet.8bitcat.io) finns inte i 1.0, och det säger jag till Carl.
- Ljudet är syntljud och syntmusik i kod tills AI-ljud är godkänt. Game Center är inte med i 1.0.
- App Privacy: Product Interaction, Device ID, Other Diagnostic Data och Purchase History, Analytics, inte kopplat (privacy-statistik.rb).
- ASC: Games → Casual + Family, 4+, gratis, alla länder utom Kina, släpps efter godkännande.
- a8: förbandet är tre snedställda varv som bara syns på låret (provbild shots/a8.png).
- s1: fem nya arter i samma sittande stil: hamster (nivå 3), igelkott och papegoja (6), föl och sköldpadda (7). Egna besvär: papegojans för långa näbb (nytt verktyg Fil, nivå 6), igelkottens löv i taggarna (pincett + salva) och sköldpaddans spricka i skalet (sprit + salva). En art med eget besvär får det i 60 % av fallen; föl får inga klor-fall (hovar), papegoja och sköldpadda inga öron-, fästing- eller lerfall. Texter på 15 språk. Provspelat: tools/prov-s1.mjs, shots/arter.png.
- s3: dagens patienter med gåva och notisen kl. 16 fanns redan (u1/p4), så punkten räknas som klar.
- s2: djuralbumet. Ett kort per art (12) med de bästa stjärnorna, okända arter som skuggor och «Nivå N» på de som inte är upplåsta. Nås från en bokknapp i väntrummet och från menyn; resultatrutan säger «Nytt kort i albumet!». Rekommenderat val: kort per art, inte per färg, eftersom arterna inte har färgvarianter.
- s4 (ultraljud): nytt verktyg Ultraljud (nivå 6, 260 mynt i butiken). Två nya besvär: «mage» (något svalt, en randig strumpa syns i magen) och «valpar» (dräktig, två valpar med hjärtan som blinkar). Ultraljudsbilden är en solfjäder med brus i en egen ruta vid fingret. Prov: båda fallen når resultatet (tools/prov-s4.mjs).
- s6 (skötsel): efter behandlingen kommer «Ge kärlek» med Borste (borsta kroppen), Godis (tryck vid munnen) och Boll (tryck, djuret hoppar och fångar). Varje sak ger ett hjärta och 3 mynt («+9 mynt för kärleken» i resultatet). Knappen Klar går direkt till resultatet, så skötseln är frivillig. Hoppas över i guiden. Händelser skotsel_start och skotsel_0–3. Prov: tools/prov-s6.mjs.
- s7 (klä veterinären): veterinären är Drömgårdens figur (js/figur.js, kopierad enligt pixelstilen), nedskalad så att 1 bildpunkt = 1 spelpunkt som djuren. Den står mitt i väntrummet och vinkar. Ett tryck på den, eller Meny → Garderob, öppnar garderoben. Kropp, hud, frisyr och hårfärg är gratis. Rock (7 färger, 60–200 mynt), mössa (8, 40–250) och glasögon (4, 40–100) köps med mynt och går att prova gratis. «Klä mig!» syns tills garderoben öppnats en gång. Prov: tools/prov-s7.mjs (sv, de).
- s8 (akutfall): från nivå 6 kommer ungefär var femte ny patient med ambulans (den första alltid). Ambulansen kör fram i fönstret med blinkande blått ljus och en sirén, dörrens glas blinkar och patienten går in och ställer sig först i kön med en röd AKUT-lapp. Knappen Ta emot blinkar rött. Besvären är benbrott, sår, strumpa i magen eller feber. Spelaren har 80 sekunder (mätare under rubriken). I tid ger det dubbla mynt («Räddad i tid!»), för sent blir djuret ändå friskt, utan straff. Händelser akut_kommer, akut_start, akut_raddad och akut_sen. Prov: tools/prov-s8.mjs.
- s9 (vilda djur): ny art uggla (nivå 5, med örontofsar och ansiktsskiva i samma rigg). Den kommer alltid som vilt djur, och en igelkott gör det i 4 fall av 10. Vilda djur har en grön VILT-lapp. När de är friska kommer «Släpp ut genom fönstret» i stället för skötseln, och djuret flyger eller springer ut genom fönstret. Det ger 15 mynt extra («Vilt djur räddat!»). Albumet får fyra kolumner när tre inte ryms på höjden (iPhone SE med 13 arter). Händelse vild_slappt. Prov: tools/prov-s9.mjs.
- 2026-12-19 p6: App Store-förhandsvisning (20 s, 886×1920) filmad i riktiga spelet med pausad klocka (tools/film.mjs): ambulansen → röntgen → gips → godis/boll → tre stjärnor med dubbla mynt. Uppladdad till en-US (asc-app.mjs forhands), andra språk visar den. Tyst ljudspår, eftersom Apple kräver ljud i filen. 5 stående skärmbilder per storlek och språk laddas upp med asc-app.mjs bilder.
- 2026-12-19 p3: djurpaketen Bondgården (gris, lamm, föl) och Vilda djur (räv, igelkott, uggla) som engångsköp för 29 kr (2,99 USD) med föräldrafrågan som de andra köpen. Allt-i-ett öppnar båda. Köpen hämtas med produkt-id i JS, så de går ut med självuppdateringen. I App Store Connect skapas de med asc-iap.mjs och skickas med i samma inskick som 1.0.
- 2026-12-19 s5: två nya rum som byggs i Bygg-menyn och nås med fliken vid väntrummets högerkant. Vårdavdelningen (300 mynt, nivå 4) har tre sängar. Djur med brutet ben, sår, ont i magen eller operation sover där i 5 minuter och hämtas för +25 mynt, vilket ger ett skäl att komma tillbaka. Operationssalen (450 mynt, nivå 7) ger det nya fallet «svalt en boll»: ultraljud, sövning, skalpell, pincett, nål och förband, i ett eget grönt rum med hjärtmonitor. Samtidigt rättat: röntgen och ultraljud räknar siktet och inte fingret, eftersom magen på tyska och andra språk med höga verktygslådor låg för nära lådan.
- 2026-12-19 Grundregel 5 och 15: egen server pixelvet.8bitcat.io (Cloudflare Worker, gratisnivån, kopia av Toy Tycoons). Spelet skickar pushkoden när spelaren sagt ja till notiser, och servern skickar en «djuren saknar dig» dag 13–17 utan spel, klockan 16–19 lokal tid, sedan inget. Bygge 1 har redan push-rätten och pluginet, så det går ut med självuppdateringen. App Privacy: DEVICE_ID med syftet appens funktion lagt till och publicerat, integritetssidan uppdaterad. /asn räknar App Store Server Notifications.
- 2026-12-19 Inskick: 1.0 bygge 1 till App Review (AFTER_APPROVAL), inskick 75be8b72-9c9d-4a42-816d-23dd1b80b142, med köpen starter, allt, mynt1, mynt3, bondgard och vilda. Rekommenderade val: paketen 2,99 USD (= 29 kr som i spelets butik), förhandsfilmen bara på en-US, en kom-tillbaka-push från servern (dag 13–17), skärmbilderna från före s5–s9 får bytas i nästa version.
- 2026-12-19 Likhetskoll (likhetskoll.py, efter inskicket): pixel-zoo 5 %, dino-zoo 6 %, dino-zoo-tycoon-1.1 6 %, dromgarden-app 20 % (kit.js + figur.js enligt stilregeln), museum-tycoon 0 %, petmode 1 % – alla under 30 %, inskicket står kvar. Nästa gång körs den före inskicket.

## 2026-12-22 – Omritningen med Opus 5.6 (1.0.6, självuppdatering)
- Allt är omritat inom Drömgården-stilen, 1 bildpunkt = 2×2: djuren (13 arter), väntrummet, undersökningsrummet, vårdavdelningen, operationssalen, ikonerna, besvärsbilderna, paneler, knappar och mätare.
- Djuren: sex toner per färg, formföljande skugga, pälskanter, nya ögon. Tassarna sitter under kroppen på marsvin, hamster, igelkott och fåglar.
- Rekommenderade val: soffan ersätter träbänken när den köps (förut hängde den över växten), badkaret och röntgen står på en arbetsbänk så att de syns under behandlingen, och veterinären har läkarrock och stetoskop.
- På låga skärmar (iPhone SE) visas inte ultraljudets skärm och medicinskåpet när badkaret och röntgen finns, så att inget täcker fönstret.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/pixel-vet-omritning/ (45 vyer, `node tools/omritning.mjs fore|efter`).
- App Store-bilderna och förhandsfilmen visar den gamla grafiken. De tas om i nästa appversion.
- 1.0.7 (självuppdatering): pratbubblan ligger under tidsmätaren vid akutfall. Mätaren skar av texten upptill.

## 2026-12-22 – Appversion 1.1 (bygge 2) till App Review
- Inskick 34b60607-5689-4508-a9db-428eba586ac8, AFTER_APPROVAL, 174 länder (inte Kina). Bygge 2 innehåller spelversion 1.0.7.
- Nytt: appikon och startskärm med den omritade hunden, 6 skärmbilder × 3 storlekar × 15 språk (resultatet med stjärnor och vårdavdelningen är nya motiv) och förhandsfilm (en-US).
- Texterna nämner akutfall, vårdavdelning, operation och vilda djur. «Inga tidsgränser» är borttaget, eftersom akutfallen har 80 sekunder.
- Kontroller: inskickskoll 0 fel, likhetskoll högst 20 %, APPLE-FEL.md, NAMNVAL.md (spelet står inte där, namnet behålls).

## 2026-12-23 – Balansen (1.0.8, självuppdatering, grenen balans)
- Före: alla djur, besvär, maskiner och rum var öppna dag 2 (23 minuters spel) och mynten hade inget att köpas för. Nu: 14 av 14 dagar har något nytt, och allt är klart tidigast dag 21 med 20 minuter om dagen.
- Alla siffror ligger i `js/balans.js`. Nivåerna är utspridda till nivå 20 för nya spelare. De två första nivåerna och starten är som förut.
- Den som redan har botat ett djur behåller de gamla nivåerna, priserna och XP-kraven för alltid (REGLER 1, `L.regler` i sparfilen). Inget låses och inget blir dyrare.
- Nytt: fliken Verktyg i butiken. Varje verktyg förbättras i sex steg (40–850 mynt), och varje steg ger +2 mynt per patient som verktyget används på.
- Rätt diagnos ger 3 mynt direkt, en gång per patient. En ny nivå som inte öppnar något ger 50 mynt.
- Köpen: priserna är oförändrade. Startpaketet visas högst en gång per spelpass i resultatet, märket «Populärast» är borta, och «250 mynt = pris» står i butiken och garderoben. Allt-i-ett ger dessutom halva priset på förbättringarna, eftersom köpet lovar «allt som kommer».
- balans8.js skickar nivå och speltid i grova steg genom stats8.
- Prov: `tools/prov-balans.mjs` (15 språk), `tools/prov-sparfiler.mjs <mapp med gamla js>` (12 sparfiler) och de äldre proven. `node krav.mjs pixelvet` svarar I BALANS: 15 av 20 mål klaras, 5 gäller väntan och köpvaluta, som spelet inte har.
