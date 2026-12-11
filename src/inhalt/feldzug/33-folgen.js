/* Autobattler · Späte Folgen deiner Entscheidungen (Florens, 2.12., 23:02 – Vorschlag 1). Doc: claude/reaktionen.md
   Manche Ereignis-Wahlen säen eine Folge (FOLS, Schlüssel 'karte:Wahl'). Nach FOLQ.min … FOLQ.max Runden ist sie
   fällig: Zu Beginn dieser Runde kommt sicher ein Ereignis – die Folge-Karte (FOLK). Oben im Fenster steht, woher sie
   kommt („Folge von: Gefangene – Freilassen“).
   Neue Folge: Eintrag in FOLS (Saat) und eine Karte 'fol_<k>' in EVT mit need: folNeed('<k>'). */

const FOLQ = { min: 2, max: 4 };
/* Saat: Wahl → Art der Folge */
const FOLS = {
  'gefangene:Freilassen': 'frei',
  'gefangene:Anwerben': 'treue',
  'fluechtlinge:Aufnehmen': 'dank',
  'holzfaeller:Schutz geben': 'holz',
  'bote:Ablehnen': 'bote',
  'ruhm:Tribut fordern': 'aufstand',
  'dorf:Requirieren': 'rache',
  'muehle:Mehl requirieren': 'rache',
  'grab:Plündern': 'rache',
  'horde:Lass sie': 'rache'
};
/* fällige Folge der Art k (die älteste) */
const folDue = k => (S.fol || []).find(f => f.k === k && f.at <= S.round),
  folNeed = k => () => !!folDue(k),
  folWhy = k => () => {
    const f = folDue(k);
    return f ? `Folge von: ${f.src} (Schlacht ${f.r})` : '';
  },
  /* Folge verbraucht: aus der Liste nehmen; Daten der Saat für die Karte in E.f */
  folPrep = k => E => {
    const f = folDue(k);
    if (!f) return;
    E.f = f;
    S.fol = S.fol.filter(x => x !== f);
  };
hookOn('evtPick', P => {
  if (P.id.startsWith('fol_')) return;
  const k = FOLS[`${P.id}:${P.n}`];
  if (!k) return;
  const at = S.round + FOLQ.min + rnd(FOLQ.max - FOLQ.min + 1),
    T = EVT[P.id],
    f = { k, at, r: S.round, src: `${T.n} – ${P.n}`, fac: (P.E && P.E.f) || (S.opp && S.opp.fac) || '', map: (S.map && S.map.n) || '' };
  /* Anwerben: das übergelaufene Regiment merken */
  if (k === 'treue') f.uid = (S.units[S.units.length - 1] || {}).uid;
  (S.fol = S.fol || []).push(f);
  ewLog('folge', 'Diese Entscheidung wird Folgen haben …');
});
EWK.folge = 'Später';
/* Runde: ist eine Folge fällig und kein Ereignis gezogen, kommt sie sicher (Mehrspieler: nach dem Draft, 46-mp-feld.js) */
hookOn('round', () => {
  if (S && !S.mp) folRound();
});
function folRound() {
  if (!S || mpOff('events') || !S.fac || S.round < 2 || S.evt) return;
  const f = (S.fol || []).filter(x => x.at <= S.round).sort((a, b) => a.at - b.at)[0];
  if (!f) return;
  const id = `fol_${f.k}`,
    T = EVT[id];
  if (!T) return void (S.fol = S.fol.filter(x => x !== f));
  const X = evCtx();
  try {
    if (T.ok && !T.ok(X)) return void (f.at = S.round + 1);
  } catch (e) {
    return;
  }
  const E = { id, why: T.why ? T.why(X) : '' };
  if (T.prep) T.prep(E, X);
  S.evt = E;
  /* der Bote führt jetzt das Heer: Rede neu (33-foe-rede.js lief in dieser Runde schon) */
  if (f.k === 'bote' && S.foeTalk && S.opp && typeof foeSpeech === 'function') S.foeTalk = foeSpeech(S.opp);
}
hookOn('newRun', () => {
  S.fol = [];
});
/* Volk der Saat (Gefangene, Bote) */
const folFac = E => (E.f && FAC[E.f.fac] ? E.f.fac : S.opp ? S.opp.fac : S.fac);
/* Folge-Karten: Gewicht 0 bei der normalen Ziehung (sie kommen nur über die Runde oben) */
const FOLC = {
  frei: {
    n: 'Die Freigelassenen',
    t: E => `Die Gefangenen, die ihr nach eurem Sieg habt ziehen lassen, stehen vor dem Lager – Krieger ${volkFall(folFac(E), 'g')}. „Wir schulden euch ein Leben“, sagt ihr Anführer.`,
    o: [
      { n: 'Für eine Schlacht aufnehmen', d: E => ewD.merc(evBasic(folFac(E)) || ewMercT()), go: E => (ew.merc(evBasic(folFac(E)) || ewMercT()), 'Sie reihen sich ein.') },
      { n: 'Sie spähen lassen', d: () => `Sie kennen die Lager ihres Volkes: ${ewD.out(1)}.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), 'Sie verschwinden im Dunkeln und kommen mit Nachrichten zurück.') }
    ]
  },
  treue: {
    n: 'Alte Treue',
    ok: () => true,
    t: E => `${gross(evDer(E.f && E.f.uid))} – einst beim Feind, jetzt in eurem Dienst – ${evV(E.f && E.f.uid, 'steht', 'stehen')} am Feuer und ${evV(E.f && E.f.uid, 'flüstert', 'flüstern')}. Der alte Herr hat Boten geschickt.`,
    o: [
      { n: 'Ihnen vertrauen', d: E => `Halb und halb: ${ewD.big([evU(E.f && E.f.uid)].filter(Boolean), 'atk', 3, evUN(E.f && E.f.uid))} und Furcht – oder sie laufen zurück zum Feind.`, ok: E => !!evU(E.f && E.f.uid), go: E => {
        const u = evU(E.f.uid);
        if (pct(0.5)) return ew.big([u], 'atk', 3), ew.fear([u]), 'Sie bleiben – und wollen es beweisen.';
        S.units = S.units.filter(x => x !== u);
        if (u.ch) S.chr.push(u.ch);
        ewLog('heer', `${uSatz(u.t, 'ist')} zum Feind übergelaufen`);
        if (typeof chronAdd === 'function') chronAdd('folge', `${uSubj(u.t)} ${uPl(u.t) ? 'liefen' : 'lief'} zurück zum alten Herrn.`);
        return 'Am Morgen sind ihre Zelte leer.';
      } },
      { n: 'Den Boten abfangen', d: () => `Ihr lest die Botschaft: ${ewD.terr('hill', 'me')}; ${ewD.big(evFoe(), 'ini', -3, 'seine Regimenter')}.`, go: () => (ew.terr('hill', 'me'), ew.big(evFoe(), 'ini', -3), 'Der Bote hing am nächsten Baum. Die Botschaft verrät den Plan des Feindes.') }
    ]
  },
  dank: {
    n: 'Der Dank der Flüchtlinge',
    t: () => 'Die Flüchtlinge, die ihr aufgenommen habt, haben ihre Verwandten gefunden. Sie kommen mit Geschenken – und mit einem Geheimnis.',
    o: [
      { n: 'Den geheimen Pfad nehmen', d: () => `${ewD.route('site')}.`, go: () => (ew.route('site'), 'Ein alter Hirte führt euch.') },
      { n: 'Ihre Vorräte annehmen', d: () => `${ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter')}; dazu 1 Rohstoff der Güte 2.`, go: () => (ew.big(evRegs(), 'hpP', 20), `Brot, Bier und ${evGain(1, null, 2)}.`) }
    ]
  },
  holz: {
    n: 'Die Holzfäller kommen',
    t: () => 'Die Holzfäller, die ihr beschützt habt, kommen mit Äxten und Sägen. „Wo soll es hin?“',
    o: [
      { n: 'Schanzen bauen', d: () => `${ewD.terr('fort', 'me')}; ${ewD.terr('wood', 'me')}.`, go: () => (ew.terr('fort', 'me'), ew.terr('wood', 'me'), 'Bis zum Abend steht die Stellung.') },
      { n: 'Den Wald vor dem Feind roden', d: () => `${ewD.terr('clear', 'foe')} – seine Deckung ist weg; dazu 2 Holz.`, go: () => (ew.terr('clear', 'foe'), `Kahlschlag. Übrig: ${evGain(2, 'h')}.`) }
    ]
  },
  bote: {
    n: 'Der abgewiesene Bote',
    ok: () => !!(S.opp && S.opp.fac) && !(S.nem && S.nem.ai === S.opp.n),
    prep: E => {
      E.gn = `${feindVorname(S.opp.fac)} der Abgewiesene`;
      /* ein Gefährte als Feldherr bleibt im Heer, führt aber nicht mehr (33-feldherren.js) */
      if (S.opp) feldherrAbloesen(S.opp, E.gn);
    },
    t: E => `Der Bote, dem ihr den Tribut verweigert habt, ist zurück – an der Spitze ${S.opp ? prName('von', S.opp.n) : 'von einem Heer'}. ${E.gn} hat geschworen, euch für die Schmach zahlen zu lassen.`,
    o: [
      { n: 'Ihn verhöhnen', d: () => `Seine Wut macht ihn blind: ${ewD.big(evFoe(), 'atk', 2, 'seine Regimenter')}, aber ${ewD.big(evFoe(), 'arm', -2, 'seine Regimenter')}.`, go: () => (ew.big(evFoe(), 'atk', 2), ew.big(evFoe(), 'arm', -2), 'Er schäumt vor Zorn.') },
      { n: 'Seine Offiziere bestechen', d: () => `2 Silber: ${ewD.out(2)}.`, ok: () => evStone('s').length >= 2 && evFoe().length > 2, go: () => (evPay('s', 2), ew.out(2), 'Nicht jeder in seinem Heer teilt seinen Groll.') }
    ]
  },
  aufstand: {
    n: 'Aufstand der Dörfer',
    t: () => 'Die Dörfer, von denen ihr Tribut gefordert habt, haben sich bewaffnet. Sie blockieren die Straße.',
    o: [
      { n: 'Niederschlagen', d: () => `${ewD.wnd(ewLow(evRegs(), 2), 30)}; danach 2 Rohstoffe. Ruf −2.`, go: () => (ew.wnd(ewLow(evRegs(), 2), 30), rufAdd(-2, 'Blutbad'), `Der Aufstand ist vorbei. Beute: ${evGain(2)}.`) },
      { n: 'Den Tribut zurückgeben', d: () => 'Gib 2 Rohstoffe ab. Ruf +2.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), rufAdd(2, 'Einsicht'), 'Die Bauern senken die Mistgabeln.') }
    ]
  },
  rache: {
    n: 'Die Rächer',
    t: E => `Die Leute ${E.f && E.f.map ? kartVon(E.f.map) : 'vom Ort'}, die ihr beraubt habt, sind dem Feind zugelaufen. Sie kennen euer Lager – und sie wollen Blut.`,
    o: [
      { n: 'Wiedergutmachung', d: () => 'Gib 2 Rohstoffe ab. Ruf +1. Die Rächer gehen nach Hause.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), rufAdd(1, 'Wiedergutmachung'), 'Die Rächer nehmen das Gold und gehen.') },
      { n: 'Sollen sie kommen', d: () => `Sie bauen dem Feind Stellungen: ${ewD.terr('fort', 'foe')}; ${ewD.big(evFoe(), 'atk', 2, 'seine Regimenter')}.`, go: () => (ew.terr('fort', 'foe'), ew.big(evFoe(), 'atk', 2), 'Am Horizont wachsen Palisaden.') }
    ]
  }
};
for (const k in FOLC) {
  const C = FOLC[k];
  EVT[`fol_${k}`] = { when: 'any', w: 0, need: folNeed(k), why: folWhy(k), ...C, prep: E => (folPrep(k)(E), C.prep && C.prep(E)) };
}
/* Gewicht 0 heißt: in evDraw nie gezogen (die Runde oben bringt sie) */
EVWF.push((id, T, X, w) => (id.startsWith('fol_') ? 0 : undefined));
const folRules = () =>
  `<b>Späte Folgen:</b> Manche Entscheidungen kommen ${FOLQ.min}–${FOLQ.max} Schlachten später zurück: freigelassene Gefangene stehen als Hilfstruppe vor dem Lager, übergelaufene Regimenter werden von ihrem alten Herrn umworben, beraubte Dörfer laufen zum Feind, der abgewiesene Bote führt ein feindliches Heer, beschützte Holzfäller bauen euch Schanzen. Das Fenster sagt, welche Entscheidung die Folge ausgelöst hat.`;
