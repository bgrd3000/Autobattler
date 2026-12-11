/* Autobattler · Gestalt der Tränke und Zauber aus Kräutern: Name und Sprüche passen zum Bild (Florens, 11.12., 16:36:
   „die tränke und Sprüche müssen ja nach art des gegenstandes anders heißen. ein buch, das einen zauber wirkt, und so
   aussieht, muss ein buch sein. die kommentare der charaktere entsprechend anpassen.“)
   Jede Wirkung (KZS bzw. FORGE.potion, 17-kraeuter.js) hat ein Bild in css/ui/kraeuter.png (KZSPR, 40-kraeuterspr.js) –
   KZART sagt, welche Gestalt dieses Bild zeigt (Buch, Schriftrolle, Runenstein, Trank, Gift, Krug). Die Gestalt gibt:
     fn      Grundname je Güte des Werkstoffs 1–6 mit Geschlecht (wie GRUPPEN.c.schmiede.fn) – daraus nameMod wie bisher,
             z. B. „Glühender Foliant der Gezeiten“ statt „Glühendes Elixier der Gezeiten“
     stimmen Sätze des Trägers beim Ausrüsten (42-stimmen.js, kzStimmen)
   Neue Wirkung: Bild im Zuordner, dann hier eine Zeile in KZART (t_kraeuter_form prüft, dass keine fehlt).
   Neue Gestalt: Block in KZFORM. Der Name wird nach forgeDef gesetzt (Hülle) – Rezept-Artefakte behalten ihren Namen. */
const KZFORM = {
  trank: {
    n: 'Trank',
    fn: GRUPPEN.c.schmiede.fn,
    stimmen: [...GRUPPEN.c.stimmen, 'Ein Schluck im richtigen Moment.']
  },
  gift: {
    n: 'Gift',
    fn: [['Giftfläschchen', 'n'], ['Giftphiole', 'f'], ['Schlangengift', 'n'], ['Basiliskengift', 'n'], ['Drachengift', 'n'], ['Mantikorgift', 'n']],
    stimmen: ['Auf die Klinge damit – nicht in den Becher!', 'Vorsicht, das frisst sich durch Leder.', 'Ein Tropfen, und sie spüren es lange.']
  },
  krug: {
    n: 'Krug',
    fn: [['Krug', 'm'], ['Steinkrug', 'm'], ['Kriegskrug', 'm'], ['Ahnenkrug', 'm'], ['Heldenkrug', 'm'], ['Götterkrug', 'm']],
    stimmen: ['Ein kräftiger Schluck vor dem Sturm.', 'Wer daraus trinkt, weicht nicht.', 'Schwer – aber was drin ist, wärmt.']
  },
  buch: {
    n: 'Buch',
    fn: [['Büchlein', 'n'], ['Zauberbuch', 'n'], ['Foliant', 'm'], ['Grimoire', 'n'], ['Kodex', 'm'], ['Weltenbuch', 'n']],
    stimmen: ['Ein Buch voller Macht – heute Nacht lese ich darin.', 'Die Seiten sind warm. Seltsam.', 'Wer hat das geschrieben? Und mit welcher Tinte?']
  },
  rolle: {
    n: 'Schriftrolle',
    fn: [['Schriftrolle', 'f'], ['Zauberrolle', 'f'], ['Runenrolle', 'f'], ['Bannrolle', 'f'], ['Siegelrolle', 'f'], ['Himmelsrolle', 'f']],
    stimmen: ['Einmal laut verlesen – mehr braucht es nicht.', 'Vorsichtig entrollen, das Siegel ist alt.', 'Die Worte glühen fast auf dem Pergament.']
  },
  rune: {
    n: 'Runenstein',
    fn: [['Runenstein', 'm'], ['Zauberrune', 'f'], ['Bannrune', 'f'], ['Meisterrune', 'f'], ['Ahnenrune', 'f'], ['Urrune', 'f']],
    stimmen: ['Ein Runenstein. Er summt in der Hand.', 'Zerbrich ihn, und der Sturm bricht los.', 'Die Zeichen glühen schon.']
  }
};
/* Gestalt je Wirkung – so, wie ihr Bild in css/ui/kraeuter.png aussieht */
const KZART = {
  /* Zauber */
  sturmfeuer: 'rune',
  lava: 'rolle',
  tiefe: 'rolle',
  eissturm: 'rolle',
  blitz: 'rolle',
  fire: 'buch',
  hoellenfeuer: 'buch',
  licht: 'buch',
  steinhagel: 'buch',
  leere: 'buch',
  geist: 'buch',
  tod: 'buch',
  /* Tränke */
  klingengift: 'gift',
  standhaft: 'krug',
  rage: 'trank',
  blut: 'trank',
  heal: 'trank',
  haste: 'trank',
  regen: 'trank',
  zaeh: 'trank',
  leben: 'trank',
  zeit: 'trank',
  sturmlauf: 'trank',
  ward: 'trank'
};
/* Gestalt eines Gegenstands (Kennung) bzw. einer Wirkung; ohne Eintrag: Trank */
const kzFormK = k => KZART[k] || 'trank';
const kzFormVon = r => {
  const R = RELI[r];
  return R && R.use ? KZFORM[kzFormK(R.use.k)] : null;
};
/* Sätze beim Ausrüsten (42-stimmen.js): null = keine eigenen, dann die der Gruppe */
const kzStimmen = r => {
  const F = kzFormVon(r);
  return F ? F.stimmen : null;
};
/* Name nach Gestalt: nach dem Anlegen in forgeDef (17-forge.js) den Grundnamen tauschen */
forgeDef = huelle('forgeDef', forgeDef, function (weiter, id) {
  const neu = !Object.prototype.hasOwnProperty.call(RELI, id),
    r = weiter(id),
    R = r && RELI[r];
  if (!neu || !R || R.sl !== 'c' || !R.use || R.fx.art) return r;
  const P = fgParse(r),
    F = KZFORM[kzFormK(R.use.k)],
    [base, g] = F.fn[Math.min(F.fn.length, Math.max(1, P.wq)) - 1];
  R.n = nameMod(base, g, R.fx.top);
  R.form = kzFormK(R.use.k);
  return r;
});
