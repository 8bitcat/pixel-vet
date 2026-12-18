// Texterna. Svenska och engelska nu; de övriga 13 språken läggs till med samma nycklar innan 1.0.
const SV = {
  titel: 'Pixel Vet', vantrum: 'Väntrummet', ta_emot: 'Ta emot', bygg: 'Bygg', stil: 'Stil', niva: 'Nivå', botade: 'botade',
  hej: 'Hej! Det här är {namn}.', nasta: 'Nästa patient', undersok: 'Undersök {namn}', hitta: 'Hitta felet: välj ett verktyg och håll det på djuret',
  inget: 'Inget konstigt här', fel_verktyg: 'Prova ett annat verktyg', diagnos: 'Diagnos', behandla: 'Behandla',
  botad: '{namn} är frisk!', tack: 'Tack, doktorn!', fortsatt: 'Fortsätt', mynt: 'mynt', ny_niva: 'Ny nivå!', oppnat: 'Nu kan du ta emot:',
  butik: 'Bygg din mottagning', kop: 'Köp', agd: 'Klar', last: 'Nivå {n}', stang: 'Stäng', maskin: 'Maskin', dekor: 'Inredning',
  // symptom (ägaren berättar)
  sym_klor: '{namn} halkar på golvet och klorna klickar.', sym_tagg: '{namn} haltar på bakbenet.', sym_fasting: '{namn} kliar sig hela tiden på halsen.',
  sym_ora: '{namn} skakar på huvudet och kliar örat.', sym_feber: '{namn} är trött och varm och vill inte äta.', sym_sar: '{namn} har skurit sig på ett staket.',
  sym_oga: '{namn} kisar och blinkar hela tiden.', sym_smuts: '{namn} har rullat sig i en lerpöl!', sym_benbrott: '{namn} ramlade och vill inte stå på frambenet.',
  // diagnoser
  dia_klor: 'För långa klor', dia_tagg: 'Tagg i tassen', dia_fasting: 'Fästing', dia_ora: 'Öroninflammation', dia_feber: 'Förkylning med feber', dia_sar: 'Sår', dia_oga: 'Ögoninfektion', dia_smuts: 'Lerig päls', dia_benbrott: 'Brutet ben',
  // fynd
  fy_klor: 'Klorna är jättelånga!', fy_tagg1: 'Aj! Det gör ont i tassen.', fy_tagg2: 'En tagg sitter fast!', fy_fasting: 'En fästing!', fy_ora: 'Örat är rött och svullet.',
  fy_feber: '40,2° – feber!', fy_rossel: 'Det rosslar i lungorna.', fy_sar: 'Ett djupt sår.', fy_oga: 'Ögat är rött och kladdigt.', fy_smuts: 'Lera överallt!',
  fy_ben1: 'Aj! Benet är svullet.', fy_ben2: 'Röntgen: benet är brutet!',
  // steg
  st_klor: 'Klipp varje lång klo', st_tagg: 'Ta tag i taggen och dra ut den', st_salva: 'Gnid på salva', st_fasting: 'Ta tag i fästingen och dra ut den', st_sprit: 'Tvätta med sprit',
  st_ora1: 'Rengör örat', st_ora2: 'Ge örondroppar', st_medicin: 'Ge medicin i munnen', st_vaccin: 'Ge en spruta i nacken', st_sar1: 'Tvätta såret', st_bedov: 'Ge bedövning',
  st_sy: 'Sy ihop såret – tryck på prickarna', st_forband: 'Sätt på förband', st_oga1: 'Torka ögat rent', st_oga2: 'Ge ögondroppar', st_schampo: 'Schamponera pälsen',
  st_dusch: 'Skölj av med duschen', st_handduk: 'Torka med handduken', st_gips: 'Linda gips runt benet',
  // verktyg
  v_hand: 'Känn', v_lupp: 'Lupp', v_stetoskop: 'Stetoskop', v_termometer: 'Termometer', v_otoskop: 'Öronlampa', v_rontgen: 'Röntgen', v_klotang: 'Klotång', v_pincett: 'Pincett',
  v_fastingtang: 'Fästingtång', v_salva: 'Salva', v_sprit: 'Sprit', v_bomull: 'Bomull', v_droppar: 'Droppar', v_medicin: 'Medicin', v_spruta: 'Spruta', v_nal: 'Nål och tråd',
  v_forband: 'Förband', v_gips: 'Gips', v_schampo: 'Schampo', v_dusch: 'Dusch', v_handduk: 'Handduk',
  // butiken
  bu_badkar: 'Badkar – tvätta leriga djur', bu_rontgen: 'Röntgen – hitta brutna ben', bu_matta: 'Mjuk matta', bu_soffa: 'Soffa för ägarna', bu_akvarium: 'Akvarium', bu_ultraljud: 'Ultraljud – snart',
  // arter
  a_hund: 'hund', a_katt: 'katt', a_kanin: 'kanin', a_marsvin: 'marsvin', a_gris: 'minigris', a_lamm: 'lamm', a_rav: 'räv',
};
const EN = {
  titel: 'Pixel Vet', vantrum: 'Waiting room', ta_emot: 'Next', bygg: 'Build', stil: 'Style', niva: 'Level', botade: 'healed',
  hej: 'Hi! This is {namn}.', nasta: 'Next patient', undersok: 'Examine {namn}', hitta: 'Find the problem: pick a tool and hold it on the animal',
  inget: 'Nothing wrong here', fel_verktyg: 'Try another tool', diagnos: 'Diagnosis', behandla: 'Treat',
  botad: '{namn} is healthy!', tack: 'Thank you, doctor!', fortsatt: 'Continue', mynt: 'coins', ny_niva: 'Level up!', oppnat: 'New patients:',
  butik: 'Build your clinic', kop: 'Buy', agd: 'Done', last: 'Level {n}', stang: 'Close', maskin: 'Machine', dekor: 'Decor',
  sym_klor: '{namn} slips on the floor and the claws click.', sym_tagg: '{namn} is limping on a back leg.', sym_fasting: '{namn} keeps scratching the neck.',
  sym_ora: '{namn} shakes the head and scratches an ear.', sym_feber: '{namn} is tired, warm and will not eat.', sym_sar: '{namn} got cut on a fence.',
  sym_oga: '{namn} keeps squinting and blinking.', sym_smuts: '{namn} rolled around in a mud puddle!', sym_benbrott: '{namn} fell and will not stand on the front leg.',
  dia_klor: 'Overgrown claws', dia_tagg: 'Thorn in the paw', dia_fasting: 'Tick', dia_ora: 'Ear infection', dia_feber: 'Cold with fever', dia_sar: 'Wound', dia_oga: 'Eye infection', dia_smuts: 'Muddy fur', dia_benbrott: 'Broken leg',
  fy_klor: 'The claws are way too long!', fy_tagg1: 'Ouch! The paw hurts.', fy_tagg2: 'A thorn is stuck!', fy_fasting: 'A tick!', fy_ora: 'The ear is red and swollen.',
  fy_feber: '104.4°F – fever!', fy_rossel: 'The lungs sound rattly.', fy_sar: 'A deep cut.', fy_oga: 'The eye is red and sticky.', fy_smuts: 'Mud everywhere!',
  fy_ben1: 'Ouch! The leg is swollen.', fy_ben2: 'X-ray: the leg is broken!',
  st_klor: 'Clip every long claw', st_tagg: 'Grab the thorn and pull it out', st_salva: 'Rub on some ointment', st_fasting: 'Grab the tick and pull it out', st_sprit: 'Clean with alcohol',
  st_ora1: 'Clean the ear', st_ora2: 'Give ear drops', st_medicin: 'Give medicine by mouth', st_vaccin: 'Give a shot in the neck', st_sar1: 'Clean the wound', st_bedov: 'Give anesthesia',
  st_sy: 'Stitch the wound – tap the dots', st_forband: 'Put on a bandage', st_oga1: 'Wipe the eye clean', st_oga2: 'Give eye drops', st_schampo: 'Shampoo the fur',
  st_dusch: 'Rinse with the shower', st_handduk: 'Dry with the towel', st_gips: 'Wrap a cast around the leg',
  v_hand: 'Feel', v_lupp: 'Magnifier', v_stetoskop: 'Stethoscope', v_termometer: 'Thermometer', v_otoskop: 'Ear light', v_rontgen: 'X-ray', v_klotang: 'Clippers', v_pincett: 'Tweezers',
  v_fastingtang: 'Tick hook', v_salva: 'Ointment', v_sprit: 'Alcohol', v_bomull: 'Cotton', v_droppar: 'Drops', v_medicin: 'Medicine', v_spruta: 'Syringe', v_nal: 'Needle',
  v_forband: 'Bandage', v_gips: 'Cast', v_schampo: 'Shampoo', v_dusch: 'Shower', v_handduk: 'Towel',
  bu_badkar: 'Bathtub – wash muddy pets', bu_rontgen: 'X-ray – find broken bones', bu_matta: 'Soft rug', bu_soffa: 'Sofa for owners', bu_akvarium: 'Aquarium', bu_ultraljud: 'Ultrasound – soon',
  a_hund: 'dog', a_katt: 'cat', a_kanin: 'bunny', a_marsvin: 'guinea pig', a_gris: 'mini pig', a_lamm: 'lamb', a_rav: 'fox',
};
const SPRAK = { sv: SV, en: EN };
const lang = (new URLSearchParams(location.search).get('lang') || navigator.language || 'en').slice(0, 2);
const D = SPRAK[lang] || EN;
export function T(k, v = {}) { let s = D[k] ?? EN[k] ?? k; for (const [a, b] of Object.entries(v)) s = s.replaceAll('{' + a + '}', b); return s; }
