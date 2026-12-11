/* Autobattler · Gegenstandsgruppen als Pakete (regGruppe, 12-gruppen-register.js): je Gruppe ein Block mit allem, was sie
   ausmacht. Der Schlüssel ist der Platz, den der Gegenstand belegt.
   n Name · zeichen = Symbol in Listen · traeger = 'regiment' (Banner, Rüstung, Waffe) oder 'charakter' (Talisman,
   Artefakt, Trank/Zauber) · stimmen = Sprüche beim Ausrüsten
   Schmiede (nur Gruppen, die aus einem Werkstoff entstehen): werkstoff = Rohstoff, aus dem die Gruppe geschmiedet wird;
     schmiede = Hauptwert (main), Symbol (ic), Güte-6-Fähigkeit (g6), x2 = was bei Güte 6 doppelt wirkt, fn = Name je Güte
     1–6 mit Geschlecht; ziffer = Zeichen des Werkstoffs (Güte 1–3, Güte 4–6; früher in den Rezeptschlüsseln, heute
     nur noch das Merkmal „wird geschmiedet“, isGearRes);
     bilder = Bild je Element im Sammelbild der Schmiede (_ = Grundbild)
   kraefte = Fähigkeiten, an denen man den Platz eines Gegenstands ohne festen Platz erkennt (slotOf)
   bildform = Werkstoff, dessen Bilder die Gruppe zeigt, wenn sie keinen eigenen hat
   traeger 'magier' (Zauber, 18-magie.js): nur Magier-Charaktere und Magier-Regimenter haben diesen Platz (magSlot)
   Neue Gruppe: Block anhängen – die Reihenfolge hier ist die Reihenfolge der Plätze im Spiel. */
regGruppe('b', {
  n: 'Banner', zeichen: '⚑', traeger: 'regiment',
  werkstoff: 's', ziffer: ['4', '9'],
  schmiede: {
    main: 'ld', ic: 'GE', g6: { banner: 1, aura: 1 },
    fn: [['Wimpel', 'm'], ['Fähnlein', 'n'], ['Banner', 'n'], ['Standarte', 'f'], ['Heerbanner', 'n'], ['Kriegsstandarte', 'f']]
  },
  bilder: { _: 71 },
  kraefte: ['fear', 'dread', 'sap', 'pull', 'dispel', 'blink', 'aura', 'ward', 'banner'],
  stimmen: ['Unter diesem Banner weichen wir nicht!', 'Hoch die Fahne!', 'Seht, wie es weht!']
});
regGruppe('r', {
  n: 'Rüstung', zeichen: '⛨', traeger: 'regiment',
  werkstoff: 't', ziffer: ['5', '0'],
  schmiede: {
    main: 'hp', ic: 'SI', g6: { rhalf: 1 },
    fn: [['Steppröcke', 'pl'], ['Kettenhemden', 'pl'], ['Schuppenpanzer', 'pl'], ['Plattenpanzer', 'pl'], ['Prunkharnische', 'pl'], ['Drachenharnische', 'pl']]
  },
  bilder: { _: 104, f: 136, i: 134, r: 159, b: 69, d: 90, l: 137, z: 65, y: 122, x: 151, g: 185, t: 168, v: 98, c: 115, a: 169 },
  kraefte: ['rhalf', 'shield', 'rg', 'dodge', 'imm', 'rebirth', 'mist', 'shade', 'steady', 'glare', 'gravity', 'deathB', 'mend'],
  stimmen: ['Endlich Schutz!', 'Das hält was aus.', 'Jetzt soll mal einer durchkommen.']
});
regGruppe('w', {
  n: 'Waffe', zeichen: '⚔', traeger: 'regiment',
  werkstoff: 'k', ziffer: ['1', '6'],
  schmiede: {
    main: 'atk', ic: 'LI', g6: { crit: 0.2 },
    fn: [['Kurzschwerter', 'pl'], ['Breitschwerter', 'pl'], ['Kriegsklingen', 'pl'], ['Meisterklingen', 'pl'], ['Heldenklingen', 'pl'], ['Königsklingen', 'pl']]
  },
  bilder: { _: 37, f: 80, i: 135, r: 116, b: 61, d: 87, l: 78, z: 92, y: 114, x: 72, g: 117, t: 183, v: 100, c: 188, a: 172 },
  kraefte: ['burn', 'freeze', 'jump', 'chain', 'stun', 'splash', 'pierceM', 'hunt', 'ls', 'berserk', 'echo', 'haste', 'root', 'crit'],
  stimmen: ['Eine gute Klinge!', 'Damit schlagen wir doppelt so hart.', 'Endlich anständige Waffen.']
});
regGruppe('t', {
  n: 'Talisman', zeichen: '✧', traeger: 'charakter',
  /* aus Knochen seit 12.12. (Florens, Karte: „Nein, Talisman aus Knochen“) – Arkan gehört dem Reiter Magie (18-magie.js) */
  werkstoff: 'c', ziffer: ['2', '7'],
  schmiede: {
    main: 'atk', ic: 'u-star', g6: {  }, x2: 'aura',
    fn: [['Glücksbringer', 'm'], ['Amulett', 'n'], ['Talisman', 'm'], ['Zauberreif', 'm'], ['Seherauge', 'n'], ['Weisenkrone', 'f']]
  },
  bilder: { _: 10, f: 176, i: 141, r: 108, b: 7, d: 47, l: 120, z: 60, y: 41, x: 77, g: 126, t: 57, v: 30, c: 74, a: 139 },
  stimmen: ['Ich spüre seine Kraft.', 'Ein guter Glücksbringer.']
});
regGruppe('a', {
  n: 'Artefakt', zeichen: '✦', traeger: 'charakter',
  bildform: 'a',
  kraefte: ['holy', 'storm', 'revive', 'plague', 'soul', 'crush', 'drain', 'rewind', 'bloodP'],
  stimmen: ['Davon werden Lieder singen.', 'Ich spüre, wie es zu mir spricht.']
});
regGruppe('c', {
  n: 'Trank/Zauber', zeichen: '⚗', traeger: 'charakter',
  werkstoff: 'u', ziffer: ['3', '8'],
  schmiede: {
    main: 'heal', ic: 'KL', g6: {  }, x2: 'use',
    fn: [['Tinktur', 'f'], ['Trank', 'm'], ['Elixier', 'n'], ['Wundertrank', 'm'], ['Zaubersud', 'm'], ['Götternektar', 'm']]
  },
  bilder: { _: 0 },
  stimmen: ['Hoffentlich schmeckt es nicht so, wie es riecht.', 'Für den Notfall.']
});
regGruppe('m', {
  n: 'Zauber', zeichen: '✶', traeger: 'magier',
  stimmen: ['Die Worte sitzen. Jetzt brauche ich nur noch einen Feind.', 'Ich habe die Zeichen dreimal geprüft.', 'Wehe dem, der als Erster vor mir steht.']
});
