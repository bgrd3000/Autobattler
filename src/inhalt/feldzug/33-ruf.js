/* Autobattler · Ruf des Heeres (Florens, 2.12., 23:02: „Ich hätte gerne, dass das Spiel noch mehr auf Aktionen des
   Spielers reagiert.“ – Vorschlag 4). Doc: claude/reaktionen.md
   Deine Entscheidungen verschieben einen Ruf zwischen Gnadenlos (−) und Ehrenhaft (+), RUFQ.min … RUFQ.max:
   - Ereignis-Wahlen (Tabelle RUFS, Schlüssel 'karte:Wahl'), vernichtende Siege (RUFQ.crush) und späte Folgen.
   - Ab ±RUFQ.lv1 gilt eine Stufe, ab ±RUFQ.lv2 die starke Stufe (RUFL).
     Gnadenlos: die Regimenter des Gegners haben −1 Mut (stark −2); Söldner- und Beute-Karten kommen öfter.
     Ehrenhaft: Dörfer schicken zu Beginn einer Runde manchmal einen Rohstoff (stark: immer), eigene Regimenter
     stark +1 Mut; die Begegnungen mit Helden und Gefährten kommen öfter.
   - Der feindliche General spricht dich auf deinen Ruf an (33-foe-echo.js), die Chronik erzählt davon.
   Neue Ruf-Wahl: Eintrag in RUFS. Andere Module rufen rufAdd(d, Grund). */

const RUFQ = { min: -10, max: 10, lv1: 4, lv2: 8, crush: -1, gift: 0.4 };
/* Ereignis-Wahl → Ruf (+ ehrenhaft, − gnadenlos) */
const RUFS = {
  'fluechtlinge:Aufnehmen': 2,
  'fluechtlinge:Weiterschicken': -1,
  'grab:Bestatten': 1,
  'grab:Plündern': -2,
  'gefangene:Freilassen': 2,
  'gefangene:Lösegeld': -1,
  'ruhm:Herold vorausschicken': 1,
  'ruhm:Tribut fordern': -2,
  'bote:Ablehnen': -1,
  'dorf:Palisaden kaufen': 1,
  'dorf:Requirieren': -2,
  'muehle:Helfen': 2,
  'muehle:Mehl requirieren': -2,
  'holzfaeller:Schutz geben': 1,
  'holzfaeller:Wölfe jagen': 1,
  'horde:Lass sie': -2,
  'horde:Zügeln': 1,
  'friedhof:Gräber weihen': 1,
  'friedhof:Die Toten befragen': -1,
  'koloss:Gaben bringen': 1,
  'koloss:Gaben nehmen': -1,
  'bote1:Pflegen': 2,
  'bote1:Ausrauben': -3,
  'bote1:Liegen lassen': -1
};
/* Stufen: Name, Beschreibung der Wirkung */
const RUFL = {
  '-2': { n: 'Gefürchtet', d: 'Gegner −2 Mut; Söldner und Beute kommen öfter' },
  '-1': { n: 'Gnadenlos', d: 'Gegner −1 Mut; Söldner und Beute kommen öfter' },
  0: { n: 'Unbeschrieben', d: 'noch kein Ruf' },
  1: { n: 'Ehrenhaft', d: 'Dörfer schicken manchmal einen Rohstoff; Helden kommen öfter' },
  2: { n: 'Gerühmt', d: 'Dörfer schicken jede Runde einen Rohstoff; eigene Regimenter +1 Mut; Helden kommen öfter' }
};
const rufV = () => (S && S.ruf) || 0,
  rufLv = (v = rufV()) => (v <= -RUFQ.lv2 ? -2 : v <= -RUFQ.lv1 ? -1 : v >= RUFQ.lv2 ? 2 : v >= RUFQ.lv1 ? 1 : 0),
  rufName = (v = rufV()) => RUFL[rufLv(v)].n,
  /* Ruf ändern; schreibt ins Protokoll der Ereignis-Wahl (falls offen) und merkt Stufenwechsel */
  rufAdd = (d, why) => {
    if (!S || mpOff('ruf') || !d) return '';
    const v0 = rufV(),
      v = Math.max(RUFQ.min, Math.min(RUFQ.max, v0 + d));
    S.ruf = v;
    const t = `Ruf ${d > 0 ? '+' : ''}${d}${why ? ` (${why})` : ''} → <b>${rufName(v)}</b> (${v > 0 ? '+' : ''}${v})`;
    ewLog('ruf', t);
    if (rufLv(v) !== rufLv(v0)) {
      const m = `Euer Heer gilt jetzt als <b>${rufName(v)}</b>: ${RUFL[rufLv(v)].d}.`;
      S.rufMsg = m;
      if (typeof chronAdd === 'function') chronAdd('ruf', `Das Heer gilt nun als ${rufName(v)}.`);
    }
    return t;
  };
EWK.ruf = 'Ruf deines Heeres';

/* Ereignis-Wahl → Ruf */
hookOn('evtPick', P => {
  const d = RUFS[`${P.id}:${P.n}`];
  if (d) rufAdd(d, d > 0 ? 'Gnade' : 'Härte');
});
/* vernichtender Sieg: kein feindliches Regiment überlebt */
hookOn('battle', r => {
  if (!S || mpOff('ruf') || !S.fac || !r || r.out !== 'win' || S.rufR === S.round) return;
  S.rufR = S.round;
  const foe = (r.rep || []).filter(o => o.side === 1 && !o.sg);
  if (foe.length && foe.every(o => !o.alive)) rufAdd(RUFQ.crush, 'niemand verschont');
});
/* Runde: Meldung zum Stufenwechsel, Gaben der Dörfer */
hookOn('round', () => {
  if (!S || mpOff('ruf') || !S.fac) return;
  const L = rufLv(),
    T = [];
  if (S.rufMsg) T.push(S.rufMsg);
  S.rufMsg = '';
  if (L >= 1 && S.round > 1 && (L >= 2 || Math.random() < RUFQ.gift)) {
    const st = { type: 'st', k: typeof rollRK === 'function' ? rollRK() : RK[rnd(RK.length)], q: 1 };
    S.stash.push(st);
    T.push(`Ein Dorf schickt euch aus Dankbarkeit ${stName(st)}.`);
  }
  if (T.length) S.msg = (S.msg || '') + ' ' + T.join(' ');
});
hookOn('newRun', () => {
  S.ruf = 0;
  S.rufMsg = '';
});
/* in der Schlacht: Gegner zittern vor Gnadenlosen; Gerühmte stehen fester */
EVB.push((u, b, side) => {
  if (!S || mpOff('ruf') || !S.fac) return;
  const L = rufLv();
  if (!L) return;
  /* Gegner zittern: wirkt auf das fremde Heer – im Mehrspieler nicht (gegen Menschen nur eigene Wirkungen) */
  if (L < 0 && side === 1 && !S.mp && S.opp && ((S.opp.units || []).includes(u) || (S.opp.army || []).includes(u))) evBuf(b, { ld: L });
  if (L >= 2 && side === 0 && S.units && S.units.includes(u)) evBuf(b, { ld: 1 });
});
/* Karten: Söldner und Beute bei Gnadenlosen, Helden und Gefährten bei Ehrenhaften öfter */
const RUFW = { foul: ['soeldner', 'horde', 'leichte', 'turm', 'ruinen'], fair: ['gefMT', 'gefRE', 'gefMH', 'gefPH', 'gefKV', 'gefSI', 'gefMC', 'gefFR', 'fluechtlinge', 'holzfaeller', 'muehle'] };
EVWF.push((id, T, X, w) => {
  const L = rufLv();
  if (L < 0 && RUFW.foul.includes(id)) return w * 2;
  if (L > 0 && RUFW.fair.includes(id)) return w * 2;
});
/* zwei Karten, die nur ein Ruf auslöst */
Object.assign(EVT, {
  rufBitte: {
    n: 'Bittsteller am Lagertor',
    when: 'any',
    need: () => rufLv() >= 1,
    why: () => `Ruf: ${rufName()}`,
    t: () => 'Euer Ruf ist euch vorausgeeilt: Ein Dorfältester bittet um Hilfe gegen Räuber – und bietet an, was das Dorf hat.',
    o: [
      { n: 'Helfen', d: () => `${ewD.wnd(ewLow(evRegs(), 1), 20)}; dafür zeigen euch die Dörfler Wege: ${ewD.route('four')}. Ruf +1.`, go: () => (ew.wnd(ewLow(evRegs(), 1), 20), ew.route('four'), rufAdd(1, 'Hilfe'), 'Die Räuber sind vertrieben. Das Dorf feiert euch.') },
      { n: 'Ihre Söhne nehmen', d: () => `Ein Regiment ${evTN(evBasic(S.fac))} kommt in die Reserve. Ruf −1.`, ok: () => !!evBasic(S.fac), go: () => (rufAdd(-1, 'Zwang'), `${evNeuSatz(evBasic(S.fac), 'marschiert')} mit – nicht ganz freiwillig.`) }
    ]
  },
  rufFurcht: {
    n: 'Weiße Fahnen',
    when: 'any',
    need: () => rufLv() <= -1,
    why: () => `Ruf: ${rufName()}`,
    t: () => 'Als euer Heer naht, hängen die Bauern weiße Tücher aus den Fenstern. Man hat gehört, was ihr mit Dörfern macht.',
    o: [
      { n: 'Alles nehmen', d: () => '3 Rohstoffe. Ruf −1.', go: () => (rufAdd(-1, 'Plünderung'), `Die Wagen sind voll: ${evGain(3)}.`) },
      { n: 'Angst verbreiten lassen', d: () => `Die Bauern laufen zum Feind und erzählen: ${ewD.big(evFoe(), 'ld', -2, 'alle seine Regimenter')}.`, ok: () => evFoe().length > 0, go: () => (ew.big(evFoe(), 'ld', -2), 'Im feindlichen Lager geht die Furcht um.') },
      { n: 'Schonen', d: () => 'Nichts nehmen. Ruf +2.', go: () => (rufAdd(2, 'Schonung'), 'Ihr zieht weiter. Hinter euch wird geflüstert.') }
    ]
  }
});
const rufRules = () =>
  `<b>Ruf deines Heeres:</b> Deine Entscheidungen verschieben deinen Ruf zwischen <b>Gnadenlos</b> und <b>Ehrenhaft</b> (${RUFQ.min} bis +${RUFQ.max}): Gnade (Gefangene freilassen, Flüchtlinge aufnehmen, Dörfern helfen) zählt nach oben, Härte (requirieren, plündern, Tribut fordern) und Siege ohne Überlebende nach unten. Ab ±${RUFQ.lv1}: <b>Gnadenlos</b> – Gegner −1 Mut, Söldner- und Beute-Karten öfter; <b>Ehrenhaft</b> – Dörfer schicken manchmal einen Rohstoff, Helden-Begegnungen öfter. Ab ±${RUFQ.lv2} wirkt es stärker (Gefürchtet: −2 Mut beim Gegner; Gerühmt: jede Runde ein Rohstoff, eigene Regimenter +1 Mut). Feindliche Generäle sprechen dich darauf an.`;
