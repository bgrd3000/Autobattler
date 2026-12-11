/* Autobattler · Nebensagen über mehrere Feldzüge (Florens, 11.12., 17:43: „ereignisse, die längere geschichten
   erzählen. Über mehrere runs hinweg“). Doc: claude/hauptstory.md
   Je Feldzug ein Kapitel jeder Sage (kern/regeln/33-saga.js); was das Heer entschied, prägt das nächste Kapitel im
   nächsten Feldzug. Sie spielen in der Welt der Hauptstory (Wrack und seine Nachbarn), hängen aber nicht von ihr ab.
   Neue Nebensage: Eintrag in SAGA (kap mit neu: 1 → ein Kapitel je Feldzug) und die Karten in EVT (sagaKarte). */

const NSAGQ = { ab: 3, kindQ: 4, klingeQ: 4, schuld: 4, zins: 6 };
const nebKap = ids => ids.map(id => ({ id, neu: 1, ab: NSAGQ.ab }));
Object.assign(SAGA, {
  kind: { n: 'Das Findelkind', kap: nebKap(['kind1', 'kind2', 'kind3']) },
  schuld: { n: 'Der Schuldschein', kap: nebKap(['schuld1', 'schuld2', 'schuld3']) },
  klinge: { n: 'Die namenlose Klinge', kap: nebKap(['klinge1', 'klinge2', 'klinge3']) }
});
const kindF = (f, v) => sagaF('kind', f, v),
  schuldF = (f, v) => sagaF('schuld', f, v),
  klingeF = (f, v) => sagaF('klinge', f, v),
  /* bester Magier des eigenen Volks (sonst eines fremden) */
  nebMagier = () => evBasic(S.fac, 'magier') || ewMercT('magier');

const nebK = sagaKarte;
Object.assign(EVT, {
  /* ── Das Findelkind ── */
  kind1: nebK({
    n: 'Das Kind mit den Silberaugen',
    t: () => 'In einem verbrannten Dorf sitzt ein Mädchen auf einem Brunnenrand, unversehrt. Um sie herum liegt Asche, aber auf ihr nicht ein Körnchen. Ihre Augen sind silbern wie Münzen.',
    o: [
      { n: 'Sie mitnehmen', d: () => 'Sie zieht mit dem Tross. Großzügigkeit +1.', go: () => (kindF('weg', 'auf'), sagaG('kind', 'gi', 1), sagaWeiter('kind'), 'Die Köchinnen nehmen sie unter ihre Fittiche. Sie spricht kein Wort.') },
      { n: 'Den Priestern übergeben', d: () => '1 Arkan als Dank des Tempels. Glaube +1.', go: () => (kindF('weg', 'priester'), sagaG('kind', 'gl', 1), sagaWeiter('kind'), `Die Priester danken: ${evGain(1, 'a')}. Das Mädchen sieht euch nach.`) },
      { n: 'Sie zurücklassen', d: () => 'Ein Kind im Krieg ist eine Last.', go: () => (kindF('weg', 'allein'), sagaWeiter('kind'), 'Als ihr euch umdreht, ist der Brunnen leer.') }
    ]
  }),
  kind2: nebK({
    n: 'Die Silberäugige',
    t: () =>
      ({
        auf: 'Das Mädchen aus dem verbrannten Dorf ist gewachsen. Nachts spricht sie im Schlaf – und am Morgen geschieht, was sie gesagt hat.',
        priester: 'Die Priester schicken Nachricht: Das Mädchen, das ihr ihnen gabt, liest in den Sternen wie andere in Büchern. Sie fürchten sich vor ihr.',
        allein: 'Man erzählt von einem Mädchen mit Silberaugen, das mit den Wölfen zieht. Wo sie war, wächst kein Gras.'
      })[kindF('weg')] || 'Man erzählt von einem Mädchen mit Silberaugen.',
    o: [
      { n: 'Einen Lehrmeister suchen', d: () => '1 Arkan (oder 2 Rohstoffe). Ihre Gabe soll ihr dienen, nicht sie beherrschen. Wissen +1.', ok: () => evStone('a').length > 0 || evRawN() >= 2, go: () => (evStone('a').length ? evPay('a') : evPayAny(2), kindF('lehre', 1), sagaG('kind', 'gl', -1), sagaWeiter('kind'), 'Ein alter Magier willigt ein. Er sagt, er habe so etwas zuletzt in Korsval gesehen.') },
      { n: 'Ihre Gabe nutzen', d: () => `${ewD.big(evRegs(), 'ini', 3, 'Alle Regimenter')} – sie sagt, woher der Feind kommt.`, go: () => (ew.big(evRegs(), 'ini', 3), kindF('nutz', 1), sagaWeiter('kind'), 'Sie zeigt auf die Karte. Sie hat recht.') },
      { n: 'Sich fernhalten', d: () => 'Manche Gaben sind Flüche.', go: () => (kindF('furcht', 1), sagaWeiter('kind'), 'Ihr lasst sie ziehen. Ihre Augen folgen euch lange.') }
    ]
  }),
  kind3: nebK({
    n: 'Die Seherin von Silber',
    t: () =>
      kindF('lehre') || (kindF('weg') === 'auf' && !kindF('furcht'))
        ? 'Eine junge Frau mit Silberaugen tritt in euer Lager. „Ihr habt mich aus der Asche geholt“, sagt sie. „Jetzt hole ich euch aus eurer.“'
        : 'Ein feindliches Heer zieht heran, und an seiner Spitze reitet eine Frau mit Silberaugen. Die Bruderschaft des Lächelns hat sie gefunden, bevor ihr es tatet.',
    o: [
      {
        n: 'Sie willkommen heißen',
        d: () => `Ein Regiment ${evTN(nebMagier())} zieht mit ihr zu euch, dazu ein Gegenstand der Güte ${NSAGQ.kindQ}.`,
        ok: () => !!(kindF('lehre') || (kindF('weg') === 'auf' && !kindF('furcht'))),
        go: () => {
          const t = nebMagier();
          sagaEnde('kind', 'Die Silberäugige kehrte zurück und zog mit dem Heer.');
          return `${t ? evNeuSatz(t, 'folgt') + ' ihr. ' : ''}Sie bringt ${stRel(NSAGQ.kindQ)}.`;
        }
      },
      {
        n: 'Sich ihr stellen',
        d: () => `${ewD.big(evFoe(), 'atk', 3, 'Der Gegner')} – sie sieht jeden eurer Schritte. Sieg in dieser Schlacht: ein Gegenstand der Güte ${NSAGQ.kindQ + 1}.`,
        ok: () => !(kindF('lehre') || (kindF('weg') === 'auf' && !kindF('furcht'))),
        go: () => {
          ew.big(evFoe(), 'atk', 3);
          sagaFinale(
            'kind',
            () => (sagaEnde('kind'), `Die Silberäugige ist geschlagen und verschwindet im Nebel. Zurück bleibt ${stRel(NSAGQ.kindQ + 1)}.`),
            () => (sagaEnde('kind'), 'Die Silberäugige lacht. Ihr werdet sie wiedersehen – irgendwann.')
          );
          return 'Ihr wisst nicht, ob sie euch sieht. Ihr wisst, dass sie es tut.';
        }
      }
    ]
  }),
  /* ── Der Schuldschein ── */
  schuld1: nebK({
    n: 'Der Wechsler Ossric',
    t: () => 'Ein dicker Mann in Samt lädt eure Hauptleute zu Wein. Ossric, Wechsler aus Azurell – „das sicherste Gold der Welt“, sagt er. Er bietet Kredit an. Zurückzuzahlen „wann immer euer Banner wieder durchs Land zieht. Mit bescheidenem Zins.“',
    o: [
      { n: 'Den Schuldschein unterschreiben', d: () => `${NSAGQ.schuld} Rohstoffe – jetzt. Zurück im nächsten Feldzug: ${NSAGQ.zins}. Gier +1.`, go: () => (schuldF('offen', 1), sagaG('schuld', 'gi', -1), sagaWeiter('schuld'), `Ossric zählt euch vor: ${evGain(NSAGQ.schuld)}.`) },
      { n: 'Ablehnen', d: () => 'Kein Gold, keine Schuld.', go: () => (sagaEnde('schuld', 'Das Heer lehnte Ossrics Kredit ab.'), 'Ossric zuckt mit den Schultern. „Andere sind weniger stolz.“') }
    ]
  }),
  schuld2: nebK({
    n: 'Ossric kommt eintreiben',
    t: () => 'Euer Heer ist ein anderes als damals – aber der Schuldschein trägt euer Banner. Ossric lächelt. Hinter ihm stehen Männer mit Knüppeln.',
    o: [
      { n: 'Bezahlen', d: () => `${NSAGQ.zins} Rohstoffe. Ehre +1.`, ok: () => evRawN() >= NSAGQ.zins, go: () => (evPayAny(NSAGQ.zins), sagaG('schuld', 'eh', 1), sagaEnde('schuld', 'Das Heer zahlte Ossric auf Heller und Pfennig.'), `${typeof rufAdd === 'function' ? rufAdd(1, 'Zahlt seine Schulden') + ' ' : ''}Ossric verneigt sich tief.`) },
      { n: 'Ihn auslachen', d: () => 'Ossric vergisst nicht. List +1.', go: () => (schuldF('verweigert', 1), sagaG('schuld', 'eh', -1), sagaWeiter('schuld'), 'Ossric schreibt etwas in sein Buch. Dann geht er.') }
    ]
  }),
  schuld3: nebK({
    n: 'Die Schuldeneintreiber',
    t: () => 'Ossric hat eure Schuld verkauft – an einen Söldnerhauptmann, der sie mit Zinseszins eintreibt. Sein Heer steht zwischen euch und dem nächsten Feld.',
    o: [
      {
        n: 'Kämpfen',
        d: () => `${ewD.big(evFoe(), 'arm', 2, 'Der Gegner')} (Söldnerpanzer). Sieg in dieser Schlacht: Ossrics Truhe (5 Rohstoffe Güte 2).`,
        go: () => (
          ew.big(evFoe(), 'arm', 2),
          sagaFinale(
            'schuld',
            () => (sagaEnde('schuld'), `Die Truhe des Hauptmanns ist voll von Ossrics Silber: ${evGain(5, '', 2)}.`),
            () => {
              const n = Math.min(2, evRawN());
              if (n) evPayAny(n);
              sagaEnde('schuld');
              return `Die Söldner nehmen, was sie finden${n ? ` (${n} Rohstoffe)` : ''}. Die Schuld ist bezahlt – mit Blut.`;
            }
          ),
          'Das Gold wird mit Eisen bezahlt.'
        )
      },
      { n: 'Doch bezahlen', d: () => `${NSAGQ.zins + 2} Rohstoffe.`, ok: () => evRawN() >= NSAGQ.zins + 2, go: () => (evPayAny(NSAGQ.zins + 2), sagaEnde('schuld', 'Das Heer zahlte am Ende doch – teurer als nötig.'), 'Der Hauptmann steckt das Geld ein und zieht ab.') }
    ]
  }),
  /* ── Die namenlose Klinge ── */
  klinge1: nebK({
    n: 'Der letzte Schmied',
    t: () => 'Ein alter Schmied liegt im Sterben, vor ihm eine zerbrochene Klinge ohne Griff. „Sie wurde nie zu Ende geschmiedet“, flüstert er. „Wer sie trägt, dem erzählt sie von seinen Schlachten.“',
    o: [
      { n: 'Die Klinge annehmen', d: () => 'Ihr tragt die Bruchstücke mit euch. Ehre +1.', go: () => (klingeF('hat', 1), sagaG('klinge', 'eh', 1), sagaWeiter('klinge'), 'Der Schmied schließt die Augen. Die Klinge ist warm.') },
      { n: 'Ihn in Frieden lassen', d: () => 'Manche Dinge sollen unvollendet bleiben.', go: () => (sagaEnde('klinge', 'Das Heer ließ die namenlose Klinge beim toten Schmied.'), 'Ihr begrabt ihn mit seiner Klinge.') }
    ]
  }),
  klinge2: nebK({
    n: 'Ein Griff für die Klinge',
    t: () => 'Die Bruchstücke der Klinge summen, seit euer Heer wieder marschiert. Ein Zwergenschmied am Weg sagt, er könne einen Griff fertigen – aus Eisen und Silber.',
    o: [
      { n: 'Den Griff schmieden lassen', d: () => '1 Eisen und 1 Silber (oder 3 Rohstoffe).', ok: () => (evStone('e').length > 0 && evStone('s').length > 0) || evRawN() >= 3, go: () => (evStone('e').length && evStone('s').length ? (evPay('e'), evPay('s')) : evPayAny(3), klingeF('griff', 1), sagaWeiter('klinge'), 'Der Zwerg arbeitet die Nacht durch. Am Morgen hat die Klinge einen Griff – aber noch keinen Namen.') },
      { n: 'Die Bruchstücke verkaufen', d: () => '3 Rohstoffe. Die Geschichte endet. Gier +1.', go: () => (sagaG('klinge', 'gi', -1), sagaEnde('klinge', 'Das Heer verkaufte die Bruchstücke der namenlosen Klinge.'), `Der Zwerg zahlt gern: ${evGain(3)}.`) }
    ]
  }),
  klinge3: nebK({
    n: 'Die Klinge erwacht',
    t: () =>
      `Nach der Schlacht leuchtet die Klinge. Wer sie hält, hört das Klirren vergangener Kämpfe – auch jener aus früheren Feldzügen eures Banners.${sagaF('wrack', 'ende') ? ' Sie erinnert sich an den Prismatischen Turm – und dürstet nach mehr.' : ''}`,
    o: [
      {
        n: 'Ihr einen Namen geben',
        d: () => `Eine Waffe der Güte ${NSAGQ.klingeQ + (sagaF('wrack', 'ende') ? 1 : 0)} kommt ins Lager.`,
        go: () => {
          const q = NSAGQ.klingeQ + (sagaF('wrack', 'ende') ? 1 : 0);
          sagaEnde('klinge', 'Die namenlose Klinge bekam einen Namen.');
          return `Die Klinge ist vollendet: ${stRel(q, 'w')}.`;
        }
      },
      {
        n: 'Sie dem Schmied zurückgeben',
        d: () => 'Ihr legt die Klinge auf sein Grab. Ehre +2, Glaube +1.',
        go: () => (sagaG('klinge', 'eh', 2), sagaG('klinge', 'gl', 1), sagaEnde('klinge', 'Das Heer gab die vollendete Klinge ihrem Schmied zurück.'), 'Am Morgen ist das Grab mit Raureif bedeckt – mitten im Sommer.')
      }
    ]
  })
});
