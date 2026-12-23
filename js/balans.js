// Balansen: allt som styr tempot står här (nivåer, priser, belöningar). Mäts med C:/GamesProjects/balansagenten (node agent.mjs pixelvet).
// Två uppsättningar regler: 1 = de som gällde till och med 1.0.7, 2 = från 1.0.8. Den som redan har botat ett djur behåller 1 för alltid,
// så att inget som är upplåst låses, ingen påbörjad nivå blir längre och inget pris höjs. Nya spelare får 2.
export const REGLER = {
  1: {
    art: { hund: 1, katt: 1, kanin: 1, marsvin: 2, gris: 3, hamster: 3, lamm: 4, rav: 5, uggla: 5, igelkott: 6, papegoja: 6, fol: 7, skoldpadda: 7 },
    verktyg: { hand: 1, lupp: 1, klotang: 1, pincett: 1, salva: 1, rontgen: 1, gips: 1, schampo: 1, dusch: 1, handduk: 1, fastingtang: 2, sprit: 2, spruta: 2, otoskop: 3, bomull: 3, droppar: 3, stetoskop: 4, termometer: 4, medicin: 4, nal: 5, forband: 5, fil: 6, ultraljud: 6, skalpell: 7 },
    sjuk: { klor: 1, tagg: 1, smuts: 1, fasting: 2, benbrott: 2, ora: 3, feber: 4, sar: 5, oga: 5, mage: 6, valpar: 6, nabb: 6, taggar: 6, skal: 7, op: 7 },
    butik: { badkar: [80, 1], rontgen: [200, 2], matta: [60, 1], soffa: [110, 2], akvarium: [160, 3], ultraljud: [260, 6], avdelning: [300, 4], opsal: [450, 7] },   // [mynt, nivå]
    akut: 6, tvaFel: 4, treFel: 7,
    xp: (n) => 30 + (n - 1) * 25,
  },
  // ungefär en ny nivå om dagen med 20 minuter om dagen: varje nivå öppnar ett djur, ett besvär, en maskin eller ett rum, det sista runt dag 21
  2: {
    art: { hund: 1, katt: 1, kanin: 1, marsvin: 2, gris: 3, hamster: 4, lamm: 5, rav: 7, uggla: 9, igelkott: 12, papegoja: 15, fol: 17, skoldpadda: 18 },
    verktyg: { hand: 1, lupp: 1, klotang: 1, pincett: 1, salva: 1, rontgen: 1, gips: 1, schampo: 1, dusch: 1, handduk: 1, fastingtang: 2, sprit: 2, spruta: 2, otoskop: 3, bomull: 3, droppar: 3, stetoskop: 4, termometer: 4, medicin: 4, nal: 6, forband: 6, ultraljud: 8, fil: 16, skalpell: 20 },
    sjuk: { klor: 1, tagg: 1, smuts: 1, fasting: 2, benbrott: 2, ora: 3, feber: 4, sar: 6, mage: 8, oga: 10, taggar: 13, valpar: 14, nabb: 16, skal: 19, op: 20 },
    butik: { badkar: [80, 1], rontgen: [200, 2], matta: [60, 1], soffa: [110, 2], avdelning: [300, 5], ultraljud: [260, 8], akvarium: [160, 10], opsal: [450, 20] },
    akut: 11, tvaFel: 5, treFel: 12,
    xp: (n) => [30, 55, 120, 350][n - 1] || (n < 18 ? 540 : n === 18 ? 1400 : n === 19 ? 2600 : 800),
  },
};
// Bättre verktyg: varje verktyg förbättras i sex steg med mynt, och varje steg ger mer betalt för varje patient det används på
export const FORB_PRIS = [40, 130, 280, 450, 650, 850], FORB_MYNT = 2;
export const DIAG_MYNT = 3;     // direkt när hela diagnosen är hittad (en gång per patient)
export const NIVA_GAVA = 50;    // en ny nivå som inte öppnar något nytt ger mynt
export const ALLT_RABATT = 0.5; // Allt-i-ett: förbättringarna kostar hälften
