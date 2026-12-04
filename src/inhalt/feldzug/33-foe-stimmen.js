/* Autobattler · Mehr Stimme für die feindlichen Generäle (Florens, 3.12., 21:56: „Die Reden der Generäle vielfältiger
   gestalten.“). Ergänzt 33-foe-rede.js, ohne es zu ändern:
   - FOEX: je Volk weitere Anreden, Prahlsätze (Truppen, Gegenstände), Rückblicke, Spott und ein Schlusswort (bye).
     Prahlsätze und Rückblicke werden je Rede neu gewürfelt.
   - Stimmen für die neutralen Heere (Banditen, Renegaten, Raubritter, Monster; 19-neutral.js).
   - Die Rede bekommt höchstens einen Satz zur Lage dazu (FOESIT): über dein Volk, dein Heer (viele Reiter, Schützen,
     Ungeheuer, wenige oder viele Regimenter, Artefakte), das Wetter oder die Landschaft – und oft ein Schlusswort.
   - Hält in einer Runde ein neutrales Heer das Feld (33-neutral.js), spricht dessen Anführer.
   Neuer Satz: in FOEX[Volk] (Listen) oder FOESIT (Liste von ai → Text oder ''). Lädt nach 33-foe-echo.js und 33-neutral.js. */
const FOESQ = { sit: 0.75, bye: 0.6 };
const FOEX = {
  _: {
    hi: ['Noch ein Heer, das glaubt, es könne siegen. Ich zähle sie nicht mehr.', 'Ich habe von euch gehört. Nichts davon hat mich beunruhigt.'],
    unit: [(n, v) => `Meine ${n} ${v}, wie sie es immer tun.`, (n, v) => `Ihr werdet meine ${n} kennenlernen – sie ${v}.`],
    it: [n => `Seht her: ${n}. Damit sind schon mehr Feldherren gefallen, als ihr Schlachten geschlagen habt.`],
    won: ['Ich habe euch schon einmal laufen sehen. Ihr lauft schlecht.'],
    lost: ['Ich habe euch einmal unterschätzt. Das passiert mir nicht zweimal.'],
    taunt: ['Vorwärts!', 'Keiner entkommt!'],
    bye: ['Wir sehen uns auf dem Feld.', 'Betet, wenn ihr einen Gott habt.', 'Geht. Bereitet euch vor. Es wird nicht reichen.']
  },
  ba: {
    hi: ['Ich rieche euch seit drei Tagen. Ihr stinkt nach Angst und Stadt.', 'Meine Krieger haben gewettet, wie lange ihr steht. Keiner hat mehr als bis Mittag gesetzt.'],
    unit: [(n, v) => `Meine ${n} ${v}. Danach trinken wir aus euren Schädeln.`, (n, v) => `Wenn meine ${n} kommen, zittert der Boden – sie ${v}.`],
    it: [n => `Seht ihr ${n}? Noch warm vom Blut des letzten Mannes, der mir drohte.`],
    won: ['Euer letzter Feldherr hat um Gnade gefleht. Hat ihm nichts genützt.'],
    lost: ['Seit eurem Sieg trage ich keinen Bart mehr. Ich habe geschworen, ihn erst mit eurem Blut wachsen zu lassen.'],
    taunt: ['Für die Ahnen!', 'Schädel für den Thron!'],
    bye: ['Die Hörner rufen. Kommt, wenn ihr euch traut.', 'Esst gut heute Abend. Es ist euer letztes Mahl.']
  },
  de: {
    hi: ['Ah. Frisches Fleisch für die Sklavenmärkte.', 'Ich habe Gift in eure Brunnen geben lassen. Scherz. Vielleicht.'],
    unit: [(n, v) => `Meine ${n} ${v} – und flüstern dabei eure Namen.`, (n, v) => `Habt ihr je ${n} gesehen? Sie ${v}. Lautlos.`],
    it: [n => `${n} – geschmiedet in der Dunkelheit, gekühlt in Tränen.`],
    won: ['Eure Gefangenen vom letzten Mal dienen mir noch. Einige singen sogar.'],
    lost: ['Euer letzter Sieg hat mich drei Offiziere gekostet. Ich habe sie selbst hingerichtet.'],
    taunt: ['Ketten für alle!', 'Lasst einige leben.'],
    bye: ['Schlaft gut. Solange ihr noch könnt.', 'Ich freue mich auf eure Schreie.']
  },
  zw: {
    hi: ['Wir haben Tunnel unter euren Füßen gegraben. Vielleicht. Wer weiß.', 'Ein Zwerg vergisst nie. Und ich habe ein sehr langes Gedächtnis.'],
    unit: [(n, v) => `Meine ${n} ${v}. Ohne Murren, ohne Rast.`, (n, v) => `Ihr kennt ${n}? Sie ${v} – mit Bart und Eisen.`],
    it: [n => `${n} – sieben Runen, neun Winter Arbeit. Und ihr habt nur Holz.`],
    won: ['Ihr seid letztes Mal gerannt. Zwerge rennen nicht. Wir gehen bestimmt.'],
    lost: ['Unser letzter Groll steht im Buch – mit Tinte aus meinem eigenen Blut.'],
    taunt: ['Khazuk!', 'Schilde hoch!'],
    bye: ['Das Bier ist kalt gestellt. Für nach der Schlacht.', 'Wir halten. Wie immer.']
  },
  or: {
    hi: ['Ich hab mich extra hübsch gemacht. Für euch. Mit Blut.', 'Boss sagt, ich darf heute alle hauen. Boss bin ich.'],
    unit: [(n, v) => `Meine ${n} ${v}. Und schreien laut dabei!`, (n, v) => `Wartet nur, bis meine ${n} kommen – die ${v}!`],
    it: [n => `${n}! Glänzt! Hab ich! Ihr nich!`],
    won: ['Letztes Mal war so lustig, ich hab drei Tage gelacht.'],
    lost: ['Ihr habt mich verhauen. Hab ich den Jungs nicht erzählt. Und ihr erzählt das auch keinem!'],
    taunt: ['Mehr Blut!', 'Haut drauf!'],
    bye: ['Bis gleich, Futter!', 'Lauft ruhig. Laufen macht Spaß. Fangen macht mehr Spaß.']
  },
  he: {
    hi: ['Eure Fahnen sind schief, eure Reihen krumm. Wir werden das ordnen.', 'Die Sterne haben euren Fall vorhergesagt. Wir sind nur ihr Werkzeug.'],
    unit: [(n, v) => `Unsere ${n} ${v}, wie es seit Zeitaltern geschrieben steht.`, (n, v) => `Seht unsere ${n} – sie ${v}, ohne einen Schritt Unordnung.`],
    it: [n => `${n} trug schon ein Prinz, als eure Ahnen das Feuer entdeckten.`],
    won: ['Unser letzter Sieg über euch wurde in Versen festgehalten. Kurzen Versen.'],
    lost: ['Unsere Niederlage gegen euch war ein Missklang. Heute stimmen wir neu.'],
    taunt: ['Für die Flamme Asurs!', 'Ordnung halten!'],
    bye: ['Möge euer Ende würdevoller sein als euer Marsch.', 'Wir erwarten euch. Geduldig, wie immer.']
  },
  gr: {
    hi: ['Jeder Baum, den ihr gefällt habt, hat einen Namen. Wir kennen sie alle.', 'Das Moos wächst schon auf euren Stiefeln. Ihr merkt es nur nicht.'],
    unit: [(n, v) => `Unsere ${n} ${v}, langsam wie die Jahreszeiten und ebenso sicher.`, (n, v) => `Wenn unsere ${n} kommen – sie ${v}, und Ranken wachsen über die Gefallenen.`],
    it: [n => `Was ich trage – ${n} – hat kein Schmied berührt. Es ist gewachsen.`],
    won: ['Eure Gefallenen sind zu Erde geworden. Gute Erde.'],
    lost: ['Ihr habt uns verbrannt. Aus Asche wächst der Wald dichter.'],
    taunt: ['Zurück in die Erde!', 'Der Wald nimmt alles.'],
    bye: ['Der Herbst kommt. Für euch.', 'Wir warten. Wie die Wurzeln.']
  },
  mb: {
    hi: ['Hihi! Ein Heer! Ein großes Heer! Großes Futter!', 'Wir haben eure Spuren gerochen, ja. Und eure Vorräte. Und eure Angst.'],
    unit: [(n, v) => `Unsere ${n} ${v}, ja, und dann fressen sie, fressen!`, (n, v) => `Kennt ihr ${n}? Nein? Sie ${v}! Viele, viele!`],
    it: [n => `${n}, ja, gefunden im Schlamm. Riecht noch nach dem letzten Besitzer.`],
    won: ['Ihr habt so lustig gequiekt beim letzten Mal!'],
    lost: ['Ihr habt uns zertreten. Wir sind zurückgekrochen. Immer. Immer!'],
    taunt: ['Beißt sie!', 'Keine Pause!'],
    bye: ['Bis bald, ja, bis sehr bald!', 'Das Moor wartet auf euch.']
  },
  /* neutrale Heere */
  nb: {
    hi: ['Hübsche Wagen habt ihr da. Wär doch schade, wenn ihnen was passiert.', 'Das hier ist unser Wald. Wer durch will, zahlt – oder blutet.', 'Ihr seid weit weg von zu Hause, Herrschaften.'],
    unit: [(n, v) => `Meine ${n} ${v} – und nehmen sich, was übrig bleibt.`],
    it: [n => `${n}? Hab ich einem Kaufmann abgenommen. Er braucht's nicht mehr.`],
    won: ['Ihr habt uns schon einmal eure Wagen geschenkt. Danke noch mal.'],
    lost: ['Letztes Mal hattet ihr Glück. Diesmal sind wir mehr.'],
    taunt: ['Holt euch die Wagen!', 'Keine Zeugen!'],
    bye: ['Legt das Gold auf den Weg und wir vergessen euch.', 'Die Krähen warten schon.']
  },
  nr: {
    hi: ['Wir haben einmal unter einem Banner gekämpft. Es hat uns verraten. Euch wird keins retten.', 'Kein Sold, kein Herr, keine Gnade. So ist das jetzt.'],
    unit: [(n, v) => `Meine ${n} ${v} – gedrillt in zwanzig Feldzügen.`],
    it: [n => `${n} – Lohn für zehn Jahre Dienst, den uns keiner gezahlt hat.`],
    won: ['Wir haben euch schon einmal gezeigt, was Drill bedeutet.'],
    lost: ['Ihr habt uns geschlagen. Wir haben gelernt. Soldaten lernen.'],
    taunt: ['Haltet die Reihe!', 'Für keinen König!'],
    bye: ['Zahlt, oder wir holen uns den Sold selbst.']
  },
  nk: {
    hi: ['Ihr betretet das Land derer von meinem Haus. Das kostet Zoll.', 'Ein Ritter fordert Wegegeld. Ihr zahlt in Gold oder in Blut.', 'Mein Großvater hat diese Furt schon gehalten. Ich halte sie noch.'],
    unit: [(n, v) => `Meine ${n} ${v} – in Eisen von Kopf bis Huf.`],
    it: [n => `${n} – Erbstück meines Hauses. Es hat Grafen gefällt.`],
    won: ['Euer Zoll vom letzten Mal war großzügig. Ich nehme heute mehr.'],
    lost: ['Ihr habt meine Ehre beschmutzt. Das wird gesühnt.'],
    taunt: ['Lanzen fällt!', 'Für Burg und Banner!'],
    bye: ['Meine Herolde werden eure Niederlage verkünden.']
  },
  nm: {
    hi: ['*Ein tiefes Grollen rollt aus dem Wald.*', '*Etwas Großes bricht durchs Unterholz. Die Pferde scheuen.*', '*Geheul, erst eines, dann viele.*'],
    unit: [(n, v) => `*Zwischen den Bäumen bewegen sich ${n}. Sie ${v}.*`],
    it: [n => `*Zwischen den Knochen vor der Höhle glänzt etwas: ${n}.*`],
    won: ['*Die Spuren vom letzten Mal sind noch frisch. Sie erinnern sich an euren Geruch.*'],
    lost: ['*Eine Narbe im Fell, von eurer letzten Begegnung. Es hat nicht vergessen.*'],
    taunt: ['*Gebrüll!*', '*Knurren von allen Seiten.*'],
    bye: ['*Stille. Dann bricht ein Ast.*']
  }
};
/* Sätze über dein Volk (wer spricht, ist egal – es geht um dich) */
const FOEVS = {
  ba: ['Barbaren. Viel Gebrüll, wenig Verstand.', 'Ich habe gehört, ihr Wilden zählt nur bis zehn. Mein Heer ist größer.'],
  de: ['Dunkelelfen. Ich halte meinen Rücken frei, wenn ihr in der Nähe seid.', 'Eure Grausamkeit ist berühmt. Meine Geduld nicht.'],
  zw: ['Zwerge! Ich dachte, ihr wärt größer.', 'Habt ihr eure Berge verlassen, um hier im Schlamm zu sterben?'],
  or: ['Grünhäute. Ich habe genug von euch erschlagen, um ein Fass Hauer zu füllen.', 'Orks, die Ritter spielen. Wie niedlich.'],
  he: ['Elfen. Schön anzusehen, schnell zu zerbrechen.', 'Ihr seid alt, Hochelfen. Und das Alter fällt.'],
  gr: ['Ein wandelnder Wald. Ich habe genug Äxte mitgebracht.', 'Holz brennt. Auch Holz, das sich bewegt.'],
  mb: ['Ratten. Viele Ratten. Ich habe Katzen mitgebracht.', 'Ihr riecht nach Moor und Seuche. Bleibt auf Abstand.']
};
/* Wetter und Landschaft */
const FOEWX = {
  regen: ['Der Regen macht eure Sehnen weich. Gut für uns.', 'Bei diesem Regen sieht keiner, wer zuerst flieht.'],
  nebel: ['Im Nebel seht ihr meine Leute erst, wenn es zu spät ist.', 'Nebel. Mein Lieblingswetter.'],
  sturm: ['Hört ihr den Sturm? Er heult für euch.', 'Bei diesem Wind fliegen eure Pfeile überall hin, nur nicht zu uns.'],
  frost: ['Das Eis trägt uns. Euch auch – bis es bricht.', 'Kalte Finger halten schlecht ein Schwert.']
};
const FOEBIO = {
  winter: 'Der Schnee wird rot sein, bevor die Sonne untergeht.',
  asche: 'In diesem Aschenland wächst nichts. Auch eure Hoffnung nicht.',
  wueste: 'Die Sonne wird euch ausdörren, bevor wir es tun.',
  heide: 'Das Moor hier hat schon ganze Heere verschluckt.',
  steppe: 'Auf offener Steppe gibt es kein Versteck.',
  herbst: 'Die Blätter fallen. Ihr auch.',
  bluete: 'Ein schöner Ort zum Sterben, findet ihr nicht?'
};
/* Lage: ein Satz über dich, dein Heer, das Wetter oder das Land */
const myRegs = () => (S.units || []).filter(u => U[u.t] && !isK(u));
const FOESIT = [
  () => (FOEVS[S.fac] ? foePick(FOEVS[S.fac]) : ''),
  () => (myRegs().filter(u => U[u.t].cls === 'cav').length >= 3 ? 'Viele Pferde habt ihr. Meine Speerträger freuen sich schon.' : ''),
  () => (myRegs().filter(u => (U[u.t].rng || 0) > 0).length >= 3 ? 'Ihr versteckt euch hinter Bogenschützen? Feiglinge schießen aus der Ferne.' : ''),
  () => (myRegs().filter(u => ['monster', 'beast'].includes(U[u.t].cls) || roleKey(u.t) === 'monster').length >= 2 ? 'Ihr bringt Ungeheuer mit? Wir haben Jagdspeere.' : ''),
  () => (myRegs().length <= 3 && S.round > 2 ? 'Ist das alles? Ich hatte ein Heer erwartet, keinen Spähtrupp.' : ''),
  () => (myRegs().length >= 9 ? 'So viele Banner. Umso mehr Beute.' : ''),
  () => (typeof allCh === 'function' && allCh().some(ch => (ch.mk || []).length >= 2) ? 'Eure Offiziere haben Narben. Gut. Ich mag Gegner, die wissen, wie Schmerz sich anfühlt.' : ''),
  () => ((S.units || []).some(u => eqList(u).some(([, r]) => RELI[r] && RELI[r].leg)) ? 'Ihr tragt ein Artefakt. Es wird mir gut stehen.' : ''),
  () => (S.wx && FOEWX[S.wx] ? foePick(FOEWX[S.wx]) : ''),
  () => (S.map && FOEBIO[bioOf(S.map.i)] ? FOEBIO[bioOf(S.map.i)] : ''),
  () => (S.round >= 12 ? 'Euer Feldzug war lang. Lang genug.' : S.round <= 2 ? 'Euer Feldzug hat kaum begonnen. Er endet früh.' : '')
];
/* Stimmen zusammenführen: Listen verlängern, Prahlen und Rückblicke je Rede würfeln */
{
  for (const f in FOEX) {
    /* neutrale Heere haben nur ihre eigenen Sätze (Monster sprechen nicht wie Generäle) */
    const X = FOEX[f],
      neu = typeof NEUF !== 'undefined' && !!NEUF[f],
      V = (FOEV[f] = FOEV[f] || {}),
      own = k => (neu || !V[k] ? [] : [V[k]]);
    V.hi = [...(neu ? [] : V.hi || []), ...X.hi];
    V.taunt = [...(neu ? [] : V.taunt || []), ...X.taunt];
    V.bye = X.bye || FOEX._.bye;
    const U0 = [...own('unit'), ...X.unit],
      I0 = [...own('it'), ...X.it],
      W0 = [...(typeof V.won === 'string' ? own('won') : []), ...X.won],
      L0 = [...(typeof V.lost === 'string' ? own('lost') : []), ...X.lost];
    V.unit = (n, v) => foePick(U0)(n, v);
    V.it = n => foePick(I0)(n);
    Object.defineProperty(V, 'won', { get: () => foePick(W0), configurable: true });
    Object.defineProperty(V, 'lost', { get: () => foePick(L0), configurable: true });
  }
  /* Namen der Anführer neutraler Heere (19-neutral.js: V.nem) */
  if (typeof NEUF !== 'undefined') for (const f in NEUF) if (!NEMN[f] && VOLK[f] && VOLK[f].nem) NEMN[f] = VOLK[f].nem;
  const sp0 = foeSpeech;
  foeSpeech = function (ai) {
    const R = sp0(ai),
      V = foeVoice(ai.fac);
    if (!R || !R.P) return R;
    /* ein Satz zur Lage vor der Zahl der Regimenter, dazu oft ein Schlusswort */
    if (ai.fac !== 'nm' && Math.random() < FOESQ.sit) {
      const L = FOESIT.map(f => {
        try {
          return f(ai) || '';
        } catch (e) {
          return '';
        }
      }).filter(Boolean);
      if (L.length) R.P.splice(Math.max(1, R.P.length - 1), 0, foePick(L));
    }
    if (V.bye && Math.random() < FOESQ.bye) R.P.push(foePick(V.bye));
    /* Monster zählen nicht */
    if (ai.fac === 'nm') R.P = R.P.map(t => (/^\d+ Regiment/.test(t) ? `*${t.split(' ')[0]} Schatten bewegen sich zwischen den Bäumen.*` : t));
    return R;
  };
}
/* neutrales Heer als Gegner dieser Runde (33-neutral.js tauscht nach der Rede): Rede neu */
hookOn('round', () => {
  if (!S || S.mp || !S.fac || !S.opp || !S.opp.neu) return;
  /* Anführer neutraler Heere: Name ohne Beinamen (VOLK[f].nem) */
  const N = VOLK[S.opp.fac] && VOLK[S.opp.fac].nem;
  if (N && !N.includes(S.opp.gn)) S.opp.gn = foePick(N);
  if (typeof foeRound === 'function') foeRound();
});
