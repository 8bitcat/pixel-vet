// Texterna på 15 språk. Svenska och engelska står här; de övriga 13 ligger i js/i18n/<id>.js (export default { nyckel: text })
// med samma nycklar. Saknas en text visas engelskan. Språket väljs i menyn (sparas i 'pixelvet.lang'), annars enhetens språk.
// ?lang=de tvingar ett språk (prov och butiksbilder). Byte av språk laddar om sidan.
const SV = {
  fl_verktyg: 'Verktyg', forb_ger: '+{n} mynt per patient', titel: 'Pixel Vet', vantrum: 'Väntrummet', ta_emot: 'Ta emot', bygg: 'Bygg', stil: 'Stil', niva: 'Nivå', botade: 'botade',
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
  bu_badkar: 'Badkar – tvätta leriga djur', bu_rontgen: 'Röntgen – hitta brutna ben', bu_matta: 'Mjuk matta', bu_soffa: 'Soffa för ägarna', bu_akvarium: 'Akvarium', bu_ultraljud: 'Ultraljud – se in i magen',
  // arter
  a_hund: 'hund', a_katt: 'katt', a_kanin: 'kanin', a_marsvin: 'marsvin', a_gris: 'minigris', a_lamm: 'lamm', a_rav: 'räv',
  sym_op: '{namn} lekte med en boll. Nu är bollen borta och magen gör ont.', sk_sov: 'Söva', sk_snitt: 'Snitt', sk_ut: 'Ta ut', sk_opsy: 'Sy',
  bu_avdelning: 'Vårdavdelning – djuren sover och vilar', bu_opsal: 'Operationssal – svåra fall', avd_ger: 'Svåra fall vilar här och ger mynt', avd_ny: 'Djur med brutna ben, sår och ont i magen sover här efter behandlingen. Hämta dem när de har vilat klart: +{n} mynt!', op_ny: 'Här opereras djur som har svalt något. Hitta bollen med ultraljudet, söv djuret och operera!', op_tom: 'Ingen behöver opereras just nu. Nya patienter kommer till väntrummet.', op_ultra: 'Bygg ultraljudet så hittar du djuren som behöver opereras.', op_knapp: 'Operera {namn}', vard_ledig: 'Ledig säng', vard_hamta: 'Hämta!', vard_tom: 'Djur med brutna ben, sår och ont i magen vilar här efter behandlingen.', vard_vilar: '{namn} vilar på avdelningen', dia_op: 'Har svalt en boll', fy_op2: 'Ultraljud: en boll i magen! Den måste opereras.', st_sov: 'Söv djuret med sprutan', st_snitt: 'Gör ett litet snitt på magen', st_ut: 'Ta ut bollen med pincetten', st_opsy: 'Sy ihop snittet med nålen', v_skalpell: 'Skalpell',
  k_bondgard: 'Bondgårdspaketet', k_bondgard_t: 'Gris, lamm och föl kommer direkt', k_vilda: 'Vilda djur', k_vilda_t: 'Räv, igelkott och uggla kommer direkt',
  a_uggla: 'uggla', vild: 'VILT', rub_vild: 'Vilt djur', slapp_rub: '{namn} är frisk och längtar hem till skogen!', slapp_ut: 'Släpp ut genom fönstret', vild_tack: 'Vilt djur räddat! +{n} mynt',
  akut: 'AKUT', akut_slut: 'Tiden tog slut!', akut_raddad: 'Räddad i tid! Dubbla mynt', akut_sen: 'Tiden gick ut, men djuret är friskt',
  g_titel: 'Garderob', g_body: 'Kropp', g_skin: 'Hud', g_hair: 'Frisyr', g_hcol: 'Hårfärg', g_rock: 'Rock', g_mossa: 'Mössa', g_glas: 'Glasögon', klad_mig: 'Klä mig!', g_mynt_saknas: 'För få mynt',
  v_borste: 'Borste', v_godis: 'Godis', v_boll: 'Boll', rub_vard: 'Ge kärlek', vard_rub: '{namn} är frisk! Borsta, ge godis och lek.', vard_klar: 'Klar', vard_tack: '+{n} mynt för kärleken',
  v_ultraljud: 'Ultraljud', sym_mage: '{namn} vill inte äta och magen är hård.', sym_valpar: '{namn} är trött och äter extra mycket.', dia_mage: 'Har ätit en strumpa', dia_valpar: 'Väntar valpar', fy_mage1: 'Aj! Det gör ont i magen.', fy_mage2: 'Den har ätit en strumpa!', fy_valp1: 'Flera små hjärtan slår!', fy_valp2: 'Det är valpar i magen!', st_mage1: 'Ge medicin så strumpan kommer ut', st_mage2: 'Ge vätska med sprutan', st_valp: 'Ge vitaminer till mamman', sk_mage1: 'Medicin', sk_mage2: 'Vätska', sk_valp: 'Vitamin',
  album: 'Djuralbum', album_ny: 'Nytt kort i albumet!', album_antal: '{n} av {m} djur',
  a_hamster: 'hamster', a_igelkott: 'igelkott', a_papegoja: 'papegoja', a_fol: 'föl', a_skoldpadda: 'sköldpadda', sym_nabb: '{namn} kan inte äta fröna ordentligt.', sym_skal: '{namn} ramlade ner från en sten.', sym_taggar: '{namn} försöker nå något på ryggen.', dia_nabb: 'För lång näbb', dia_skal: 'Spricka i skalet', dia_taggar: 'Löv i taggarna', fy_nabb: 'Näbben har vuxit för lång!', fy_skal1: 'Aj! Det gör ont på skalet.', fy_skal2: 'En spricka i skalet!', fy_taggar: 'Ett löv sitter fast!', st_nabb: 'Fila näbben kortare', st_taggar: 'Ta tag i lövet och dra ut det', st_skal1: 'Tvätta sprickan', st_skal2: 'Smörj in sprickan', sk_nabb: 'Fila', sk_taggar: 'Dra ut', sk_skal1: 'Tvätta', sk_skal2: 'Smörj', v_fil: 'Fil',
  // väntrummet, menyn och guiden (apprapporten u1, u5, u8)
  meny: 'Meny', ljud: 'Ljud', musik: 'Musik', sprak: 'Språk', sa_spelar: 'Så spelar man', aterstall: 'Återställ köp', betygsatt: 'Betygsätt',
  fler_spel: 'Fler spel', integritet: 'Integritet', pa: 'På', av: 'Av', dagens: 'Dagens patienter {n}/{m}', dagens_gava: 'Dagens gåva: +{n} mynt!',
  g_ta_emot: 'Tryck på Ta emot för att ta in {namn}', g_lupp: 'Tryck på Lupp', g_lupp2: 'Håll luppen på tassarna', g_behandla: 'Tryck på Behandla!',
  g_klotang: 'Tryck på Klotång', g_klipp: 'Klipp varje lång klo', g_bygg: 'Tryck på Bygg. Mynten bygger maskiner som ger nya patienter.',
  hoppa: 'Hoppa över', nytt: 'Nytt!', nasta_v: 'Nästa', fler_niva: 'Fler verktyg på nivå {n}', rub_undersok: 'Undersök', rub_behandla: 'Behandla',
  behandla_knapp: 'Behandla!', behandling: 'Behandling', fel_antal: '{n} saker är fel – {m} hittade', lamna: 'Lämna {namn}?',
  lamna_text: '{namn} väntar kvar i väntrummet.', stanna: 'Stanna', lamna_knapp: 'Lämna', stj_rad: '3 stjärnor = högst två fel verktyg',
  oppnar: 'Ger:', nya_verktyg: 'Nya verktyg:', dra_hit: 'Dra ut', aterstallt: 'Köpen är återställda', inget_kop: 'Inga köp att återställa',
  // korta namn på behandlingsstegen (raden med bockar)
  sk_klor: 'Klipp', sk_tagg: 'Dra ut', sk_salva: 'Salva', sk_fasting: 'Dra ut', sk_sprit: 'Sprit', sk_ora1: 'Rengör', sk_ora2: 'Droppar',
  sk_medicin: 'Medicin', sk_vaccin: 'Spruta', sk_sar1: 'Tvätta', sk_bedov: 'Bedöva', sk_sy: 'Sy', sk_forband: 'Förband', sk_oga1: 'Torka',
  sk_oga2: 'Droppar', sk_schampo: 'Schampo', sk_dusch: 'Skölj', sk_handduk: 'Torka', sk_gips: 'Gipsa',
  // köp, notiser och Fler spel
  k_starter: 'Startpaketet', k_starter_t: 'Badkar + röntgen + 300 mynt', k_allt: 'Allt-i-ett', k_allt_t: 'Alla maskiner och all inredning, allt som kommer och 500 mynt',
  k_mynt1: 'Myntpung', k_mynt1_t: '250 mynt', k_mynt3: 'Myntkista', k_mynt3_t: '8 000 mynt', k_popular: 'Populärast', k_varde: 'Bäst värde',
  k_vuxen: 'Fråga en vuxen', k_fraga: 'Hur mycket är {a} + {b}?', k_tack: 'Tack för köpet!', k_webb: 'Finns i appen', k_vantar: 'Köpet väntar på godkännande.',
  k_fel: 'Köpet gick inte igenom. Försök igen senare.', k_avbrutet: 'Köpet avbröts.', fler_titel: 'Fler spel från 8bitcat',
  n_fraga: 'Vill du få en påminnelse när nya patienter väntar?', n_ja: 'Ja, gärna', n_nej: 'Inte nu',
  n_1: 'Nya patienter väntar i väntrummet!', n_2: 'En valp har ont i tassen. Kan du hjälpa?', n_3: 'Dagens patienter har kommit. Fem botade ger en gåva!',
  n_4: 'Det är kö på mottagningen i dag.', n_5: 'Någon har rullat sig i leran igen. Dags för ett bad?', n_6: 'Djuren saknar sin doktor.',
};
const EN = {
  fl_verktyg: 'Tools', forb_ger: '+{n} coins per patient', titel: 'Pixel Vet', vantrum: 'Waiting room', ta_emot: 'Next', bygg: 'Build', stil: 'Style', niva: 'Level', botade: 'healed',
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
  bu_badkar: 'Bathtub – wash muddy pets', bu_rontgen: 'X-ray – find broken bones', bu_matta: 'Soft rug', bu_soffa: 'Sofa for owners', bu_akvarium: 'Aquarium', bu_ultraljud: 'Ultrasound – look inside the tummy',
  a_hund: 'dog', a_katt: 'cat', a_kanin: 'bunny', a_marsvin: 'guinea pig', a_gris: 'mini pig', a_lamm: 'lamb', a_rav: 'fox',
  sym_op: '{namn} was playing with a ball. Now the ball is gone and the tummy hurts.', sk_sov: 'Sleep', sk_snitt: 'Cut', sk_ut: 'Take out', sk_opsy: 'Stitch',
  bu_avdelning: 'Ward – the animals sleep and rest', bu_opsal: 'Operating room – tough cases', avd_ger: 'Tough cases rest here and give coins', avd_ny: 'Animals with broken legs, wounds and tummy aches sleep here after treatment. Pick them up when they are rested: +{n} coins!', op_ny: 'Animals that swallowed something get surgery here. Find the ball with the ultrasound, put the animal to sleep and operate!', op_tom: 'Nobody needs surgery right now. New patients come to the waiting room.', op_ultra: 'Build the ultrasound to find the animals that need surgery.', op_knapp: 'Operate on {namn}', vard_ledig: 'Free bed', vard_hamta: 'Pick up!', vard_tom: 'Animals with broken legs, wounds and tummy aches rest here after treatment.', vard_vilar: '{namn} rests in the ward', dia_op: 'Swallowed a ball', fy_op2: 'Ultrasound: a ball in the tummy! It needs surgery.', st_sov: 'Put the animal to sleep with the syringe', st_snitt: 'Make a small cut on the tummy', st_ut: 'Take out the ball with the tweezers', st_opsy: 'Stitch the cut with the needle', v_skalpell: 'Scalpel',
  k_bondgard: 'Farm pack', k_bondgard_t: 'Pig, lamb and foal come right away', k_vilda: 'Wild animals', k_vilda_t: 'Fox, hedgehog and owl come right away',
  a_uggla: 'owl', vild: 'WILD', rub_vild: 'Wild animal', slapp_rub: '{namn} is healthy and wants to go home to the forest!', slapp_ut: 'Release through the window', vild_tack: 'Wild animal saved! +{n} coins',
  akut: 'URGENT', akut_slut: 'Time is up!', akut_raddad: 'Saved in time! Double coins', akut_sen: 'Time ran out, but the pet is well',
  g_titel: 'Wardrobe', g_body: 'Body', g_skin: 'Skin', g_hair: 'Hair', g_hcol: 'Hair colour', g_rock: 'Coat', g_mossa: 'Hat', g_glas: 'Glasses', klad_mig: 'Dress me!', g_mynt_saknas: 'Not enough coins',
  v_borste: 'Brush', v_godis: 'Treat', v_boll: 'Ball', rub_vard: 'Give love', vard_rub: '{namn} is healthy! Brush, give a treat and play.', vard_klar: 'Done', vard_tack: '+{n} coins for the love',
  v_ultraljud: 'Ultrasound', sym_mage: '{namn} will not eat and the tummy is hard.', sym_valpar: '{namn} is tired and eats extra much.', dia_mage: 'Swallowed a sock', dia_valpar: 'Expecting babies', fy_mage1: 'Ouch! The tummy hurts.', fy_mage2: 'It swallowed a sock!', fy_valp1: 'Several tiny hearts are beating!', fy_valp2: 'There are babies in the tummy!', st_mage1: 'Give medicine so the sock comes out', st_mage2: 'Give fluids with the syringe', st_valp: 'Give vitamins to the mom', sk_mage1: 'Medicine', sk_mage2: 'Fluids', sk_valp: 'Vitamins',
  album: 'Animal album', album_ny: 'New card in your album!', album_antal: '{n} of {m} animals',
  a_hamster: 'hamster', a_igelkott: 'hedgehog', a_papegoja: 'parrot', a_fol: 'foal', a_skoldpadda: 'turtle', sym_nabb: '{namn} has trouble eating seeds.', sym_skal: '{namn} fell off a rock.', sym_taggar: '{namn} keeps reaching for something on its back.', dia_nabb: 'Overgrown beak', dia_skal: 'Cracked shell', dia_taggar: 'Leaf in the spines', fy_nabb: 'The beak has grown too long!', fy_skal1: 'Ouch! The shell hurts.', fy_skal2: 'A crack in the shell!', fy_taggar: 'A leaf is stuck!', st_nabb: 'File the beak shorter', st_taggar: 'Grab the leaf and pull it out', st_skal1: 'Clean the crack', st_skal2: 'Rub ointment on the crack', sk_nabb: 'File', sk_taggar: 'Pull', sk_skal1: 'Clean', sk_skal2: 'Ointment', v_fil: 'File',
  meny: 'Menu', ljud: 'Sound', musik: 'Music', sprak: 'Language', sa_spelar: 'How to play', aterstall: 'Restore purchases', betygsatt: 'Rate the game',
  fler_spel: 'More games', integritet: 'Privacy', pa: 'On', av: 'Off', dagens: "Today's patients {n}/{m}", dagens_gava: "Today's gift: +{n} coins!",
  g_ta_emot: 'Tap Next to bring in {namn}', g_lupp: 'Tap Magnifier', g_lupp2: 'Hold the magnifier on the paws', g_behandla: 'Tap Treat!',
  g_klotang: 'Tap Clippers', g_klipp: 'Clip every long claw', g_bygg: 'Tap Build. Coins buy machines that bring new patients.',
  hoppa: 'Skip', nytt: 'New!', nasta_v: 'Next', fler_niva: 'More tools at level {n}', rub_undersok: 'Examine', rub_behandla: 'Treat',
  behandla_knapp: 'Treat!', behandling: 'Treatment', fel_antal: '{n} things are wrong – {m} found', lamna: 'Leave {namn}?',
  lamna_text: '{namn} will wait in the waiting room.', stanna: 'Stay', lamna_knapp: 'Leave', stj_rad: '3 stars = two wrong tools at most',
  oppnar: 'Brings:', nya_verktyg: 'New tools:', dra_hit: 'Pull out', aterstallt: 'Purchases restored', inget_kop: 'No purchases to restore',
  sk_klor: 'Clip', sk_tagg: 'Pull', sk_salva: 'Ointment', sk_fasting: 'Pull', sk_sprit: 'Alcohol', sk_ora1: 'Clean', sk_ora2: 'Drops',
  sk_medicin: 'Medicine', sk_vaccin: 'Shot', sk_sar1: 'Wash', sk_bedov: 'Numb', sk_sy: 'Stitch', sk_forband: 'Bandage', sk_oga1: 'Wipe',
  sk_oga2: 'Drops', sk_schampo: 'Shampoo', sk_dusch: 'Rinse', sk_handduk: 'Dry', sk_gips: 'Cast',
  k_starter: 'Starter pack', k_starter_t: 'Bathtub + X-ray + 300 coins', k_allt: 'All-in-one', k_allt_t: 'All machines and decor, everything that comes and 500 coins',
  k_mynt1: 'Coin pouch', k_mynt1_t: '250 coins', k_mynt3: 'Coin chest', k_mynt3_t: '8,000 coins', k_popular: 'Popular', k_varde: 'Best value',
  k_vuxen: 'Ask a grown-up', k_fraga: 'What is {a} + {b}?', k_tack: 'Thank you!', k_webb: 'In the app', k_vantar: 'The purchase is waiting for approval.',
  k_fel: 'The purchase did not go through. Please try again later.', k_avbrutet: 'The purchase was cancelled.', fler_titel: 'More games from 8bitcat',
  n_fraga: 'Would you like a reminder when new patients are waiting?', n_ja: 'Yes, please', n_nej: 'Not now',
  n_1: 'New patients are waiting in the waiting room!', n_2: 'A puppy has a sore paw. Can you help?', n_3: "Today's patients are here. Heal five for a gift!",
  n_4: 'There is a queue at the clinic today.', n_5: 'Someone rolled in the mud again. Bath time?', n_6: 'The animals miss their doctor.',
};
export const LANGS = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'],
  ['pt', 'Português'], ['nl', 'Nederlands'], ['nb', 'Norsk'], ['da', 'Dansk'], ['fi', 'Suomi'], ['pl', 'Polski'],
  ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['cs', 'Čeština'],
];
const IDS = LANGS.map((l) => l[0]), LANG_KEY = 'pixelvet.lang';
function valj() {
  try { const q = new URLSearchParams(location.search).get('lang'); if (IDS.includes(q)) return q; } catch {}
  try { const s = localStorage.getItem(LANG_KEY); if (IDS.includes(s)) return s; } catch {}
  const navs = (navigator.languages?.length ? navigator.languages : [navigator.language]) || [];
  for (const l of navs) { const b = String(l || '').toLowerCase().split('-')[0]; const id = b === 'no' || b === 'nn' ? 'nb' : b === 'in' ? 'id' : b; if (IDS.includes(id)) return id; }
  return 'en';
}
export const LANG = valj();
let D = LANG === 'sv' ? SV : EN;
if (LANG !== 'sv' && LANG !== 'en') { try { D = (await import(`./i18n/${LANG}.js`)).default || EN; } catch (e) { console.warn('språket saknas', LANG, e?.message); } }
export const SV_TEXT = SV, EN_TEXT = EN;
export function setLang(id) { try { localStorage.setItem(LANG_KEY, id); } catch {} location.reload(); }
export function T(k, v = {}) { let s = D[k] ?? EN[k] ?? k; for (const [a, b] of Object.entries(v)) s = s.replaceAll('{' + a + '}', b); return s; }
