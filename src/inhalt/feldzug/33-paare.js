/* Autobattler · Interaktionen zwischen Charakteren (Florens, 6.12., Ideenliste Prio 16). Doc: claude/paare.md
   Entschieden: feste Paare (Vorschlag der Sitzung), Lager-Ereignisse, Boni/Mali im selben Heer, Sprüche in der
   Schlacht; „Charaktere können auch im freundlichen Heer sein“.
   - PAARE: zehn feste Paare aus Gefährten und Wanderern, je Freunde oder Rivalen.
   - Beide dienen dir: ihre Regimenter bekommen den Paar-Bonus (PAARQ.freund / PAARQ.rival), Kopfzeile am Regiment.
   - Einer dient dir, der andere führt ein Heer eines Volks, das dir freundlich oder verbündet ist (Völker-Ruf,
     33-voelker-ruf.js): halber Bonus (PAARQ.fern) – Freunde grüßen sich über die Heere hinweg, Rivalen wollen
     sich übertreffen.
   - Lager-Ereignis je Paar (EVT paar_*), wenn beide dir dienen; die Wahl bewegt Treue und Gesinnung (33-gesinnung.js).
   - In der Schlacht rufen sich die beiden etwas zu (Rufe, 33-rufe.js).
   Neues Paar: Eintrag in PAARE (a, b, k, n, rufe) und eine Karte in PAARK. */

const PAARQ = {
  freund: { ld: 1, arm: 1 },
  rival: { atk: 2, ld: -1 },
  fern: { freund: { ld: 1 }, rival: { atk: 1 } },
  ruf: 1
};
const PAARE = [
  { a: 'wMH', b: 'wMT', k: 'rival', n: 'Wer zuerst am Feind ist', rufe: ['Malte, du bist zu langsam!', 'Ich war schon dort, Mathis!'] },
  { a: 'wPL', b: 'wMH', k: 'rival', n: 'Zwei Klingen, ein Ruhm', rufe: ['Zähl mit, Mathis – das war meiner!', 'Klein und laut, Pierre. Wie immer.'] },
  { a: 'wLR', b: 'wBE', k: 'rival', n: 'Das Licht und das schwarze Buch', rufe: ['Berthold, lass das Buch zu!', 'Eure Kerze blendet, Ranke.'] },
  { a: 'wKV', b: 'wFL', k: 'rival', n: 'Wer die Regeln macht', rufe: ['Seite 47, Florens! Das war so nicht gedacht!', 'Ich habe die Seite eben neu geschrieben, Kevin.'] },
  { a: 'wGU', b: 'wPH', k: 'rival', n: 'Der Plan und die Idee', rufe: ['Philipp, ich hab eine bessere Idee!', 'Gurkolf, nein. Nein!'] },
  { a: 'wRS', b: 'wIL', k: 'freund', n: 'Das ungleiche Zwergenpaar', rufe: ['Iltis, wo steckst du?', 'Hinter ihnen, Raffax. Wie immer.'] },
  { a: 'wSI', b: 'wGE', k: 'freund', n: 'Bild und Chronik', rufe: ['Georg, schreib das auf – ich male es!', 'Steht schon drin, Silvia.'] },
  { a: 'wPH', b: 'wMC', k: 'freund', n: 'Die Denker', rufe: ['Marcus, siehst du die Lücke?', 'Linke Flanke, Philipp. Wie berechnet.'] },
  { a: 'wRE', b: 'wQU', k: 'freund', n: 'Glück und Geschick', rufe: ['Quarto, ich setze auf uns!', 'Dann flicke ich, was du verspielst!'] },
  { a: 'wFR', b: 'wNI', k: 'freund', n: 'Die Unermüdlichen', rufe: ['Nils, schneller!', 'Ich war schon zweimal da, Frederick!'] }
];
const paarVor = c => (HERO[c] ? (HERO[c].n.startsWith('Der ') ? HERO[c].n : HERO[c].n.split(' ')[0]) : c),
  paarMeine = () => (typeof allCh === 'function' ? allCh() : []).map(ch => ch.c),
  /* KI-Heer, in dem c dient oder das c führt */
  paarAi = c =>
    (S.ai || []).find(
      a =>
        (a.gef && typeof GEFN !== 'undefined' && GEFN[a.gef] === c) ||
        (a.chr || []).some(ch => ch && ch.c === c) ||
        (a.units || []).some(u => u && u.ch && u.ch.c === c)
    ),
  /* wo steht c: 'me' (dein Heer), 'freund' (Heer eines freundlichen/verbündeten Volks) oder '' */
  paarWo = c => {
    if (!S) return '';
    if (paarMeine().includes(c)) return 'me';
    const a = paarAi(c);
    return a && typeof vrLv === 'function' && vrLv(a.fac) >= 1 ? 'freund' : '';
  },
  /* Paare, in denen c dir dient, mit dem Ort des Partners */
  paarVon = c =>
    PAARE.filter(P => P.a === c || P.b === c)
      .map(P => ({ P, o: P.a === c ? P.b : P.a }))
      .map(x => ({ ...x, wo: paarWo(x.o) }))
      .filter(x => x.wo),
  paarU = c => (S.units || []).find(u => u.ch && u.ch.c === c),
  paarBeide = P => paarWo(P.a) === 'me' && paarWo(P.b) === 'me',
  /* Treue eines Gefährten ändern (Wanderer haben keine) */
  paarTreu = (c, d) => {
    if (typeof GEFM === 'undefined' || !GEFM[c] || !d) return '';
    const T = (S.gefT = S.gefT || {});
    T[c] = Math.max(GEFMQ.min, Math.min(GEFMQ.max, (T[c] || 0) + d));
    if (T[c] <= GEFMQ.go && GEFM[c].h) (S.gefGo = S.gefGo || []).includes(c) || S.gefGo.push(c);
    return ewLog('gef', `${paarVor(c)}: Treue ${d > 0 ? '+' : '−'}${Math.abs(d)}`);
  },
  paarGes = (a, d) => (typeof gesAdd === 'function' ? gesAdd(a, d, 'Wahl') : '');

/* in der Schlacht: Bonus am Regiment des Charakters */
EVB.push((u, b, side) => {
  if (side !== 0 || !S || mpOff('paare') || !u || !u.ch || !S.units || !S.units.includes(u)) return;
  for (const x of paarVon(u.ch.c)) evBuf(b, x.wo === 'me' ? PAARQ[x.P.k] : PAARQ.fern[x.P.k]);
});
const PAARZ = { freund: 'Freund', rival: 'Rivale' };
UNITTAGS.push(u => {
  if (!u || !u.ch || !S || mpOff('paare')) return '';
  return paarVon(u.ch.c)
    .map(x => ` <span class="tag paar ${x.P.k}">${PAARZ[x.P.k]}: ${paarVor(x.o)}${x.wo === 'freund' ? ' (befreundetes Heer)' : ''}</span>`)
    .join('');
});
/* Sprüche: nach dem Plan der Rufe (33-rufe.js) einen Wechselruf je Paar einschieben, wo Platz ist */
hookOn('battle', r => {
  if (!S || mpOff('paare') || !S.fac || !r || !r.frames || !S.rufe) return;
  const F = r.frames,
    P = PAARE.filter(paarBeide).slice(0, PAARQ.ruf);
  for (const p of P) {
    if (!paarU(p.a) && !paarU(p.b)) continue;
    const frei = t => !S.rufe.some(x => F[x.fi] && Math.abs(F[x.fi].t - t) < RFQ.gap);
    const i = F.findIndex(f => f.t >= RFQ.t0 + 2 && frei(f.t));
    if (i < 0) continue;
    const j = F.findIndex((f, k) => k > i && f.t >= F[i].t + RFQ.gap && frei(f.t));
    S.rufe.push({ fi: i, side: 0, who: paarVor(p.a), t: p.rufe[0], k: 'paar' });
    if (j >= 0) S.rufe.push({ fi: j, side: 0, who: paarVor(p.b), t: p.rufe[1], k: 'paar' });
    S.rufe.sort((x, y) => x.fi - y.fi);
  }
});

/* ── Lager-Ereignisse: je Paar eine Karte, wenn beide dienen ── */
const paarKarte = (id, P, K) => ({
  n: K.n,
  when: 'any',
  w: 5,
  need: () => paarBeide(P),
  why: () => `${paarVor(P.a)} und ${paarVor(P.b)} – ${P.k === 'freund' ? 'Freunde' : 'Rivalen'}`,
  t: () => K.t,
  o: K.o
});
const PAARK = {
  paar_MH_MT: {
    n: 'Das Wettrennen',
    t: 'Mathis wirft Malte den Handschuh vor die Hufe: „Ein Rennen bis zum Feind. Wer verliert, trägt das Banner des anderen.“',
    o: [
      { n: 'Das Rennen erlauben', d: () => `Beide preschen vor: ${ewD.big([], 'atk', 3, 'ihre Regimenter')}, aber sie beginnen erschöpft (−15 % LP). Ehre +1.`, go: () => (ew.big(['wMH', 'wMT'].map(paarU).filter(Boolean), 'atk', 3), ew.wnd(['wMH', 'wMT'].map(paarU).filter(Boolean), 15), paarGes('eh', 1), 'Staub, Gebrüll – und keiner will verloren haben.') },
      { n: 'Es verbieten', d: () => 'Treue beider −1. Ordnung +1.', go: () => (paarTreu('wMH', -1), paarTreu('wMT', -1), paarGes('or', 1), 'Beide murren. Aber sie gehorchen.') }
    ]
  },
  paar_PL_MH: {
    n: 'Ein Duell unter Freunden?',
    t: 'Pierre und Mathis streiten, wer die bessere Klinge führt. Das ganze Lager wartet auf ein Duell.',
    o: [
      { n: 'Das Duell zulassen', d: () => `Ein Schaukampf: ${ewD.big([], 'ini', 3, 'beide Regimenter')}. Ehre +2.`, go: () => (ew.big(['wPL', 'wMH'].map(paarU).filter(Boolean), 'ini', 3), paarGes('eh', 2), 'Pierre ist schneller, Mathis stärker. Beide behaupten, gewonnen zu haben.') },
      { n: 'Einen Preis stiften', d: () => '2 Rohstoffe: der Sieger bekommt einen Gegenstand der Güte 3. Großzügigkeit +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), paarGes('gi', 1), `Der Preis: ${evGiveRel(evRel('w', 3), 3)}.`) }
    ]
  },
  paar_LR_BE: {
    n: 'Licht gegen Schatten',
    t: 'Leopold Ranke verlangt, dass Berthold sein schwarzes Buch verbrennt. Berthold lächelt nur.',
    o: [
      { n: 'Das Buch verbrennen', d: () => 'Berthold: Treue −2. Leopold: sein Regiment verbreitet Furcht. Glaube +2.', go: () => (paarTreu('wBE', -2), paarU('wLR') && ew.fear([paarU('wLR')]), paarGes('gl', 2), 'Das Buch brennt mit grüner Flamme. Berthold sieht lange zu.') },
      { n: 'Das Buch studieren', d: () => `Berthold: Treue +1. ${ewD.big(evFoe(), 'ld', -2, 'alle Regimenter des Gegners')}. Wissen +2.`, ok: () => evFoe().length > 0, go: () => (paarTreu('wBE', 1), ew.big(evFoe(), 'ld', -2), paarGes('gl', -2), 'Leopold betet die ganze Nacht. Berthold liest.') }
    ]
  },
  paar_KV_FL: {
    n: 'Einspruch gegen den Weltenbauer',
    t: 'Kevin hält Florens ein Regelbuch unter die Nase: „Das hast du so geschrieben. Und jetzt änderst du es?“',
    o: [
      { n: 'Kevin recht geben', d: () => 'Florens: Treue −1. Alle Regimenter fliehen in der nächsten Schlacht nicht. Ordnung +2.', go: () => (paarTreu('wFL', -1), ew.calm(evRegs()), paarGes('or', 2), 'Florens seufzt und streicht die Änderung.') },
      { n: 'Florens recht geben', d: () => `Kevin: Treue −1. ${ewD.route('four')}. Freiheit +2.`, go: () => (paarTreu('wKV', -1), ew.route('four'), paarGes('or', -2), 'Über Nacht verlegt Florens einen Fluss. Kevin legt Einspruch ein.') }
    ]
  },
  paar_GU_PH: {
    n: 'Gurkolfs bessere Idee',
    t: 'Philipp hat einen Schlachtplan, sorgfältig gezeichnet. Gurkolf hat ihn aufgegessen – und eine bessere Idee.',
    o: [
      { n: 'Gurkolfs Idee', d: () => 'Halb und halb: der Gegner beginnt angeschlagen (−25 % LP) – oder dein Heer. Freiheit +2.', go: () => (paarGes('or', -2), pct(0.5) ? (ew.wnd(evFoe(), 25), 'Es klappt. Niemand weiß, warum.') : (ew.wnd(evRegs(), 25), 'Es klappt nicht. Gurkolf ist trotzdem zufrieden.')) },
      { n: 'Philipps Plan', d: () => `Philipp zeichnet ihn neu: ${ewD.terr('hill', 'me')}. Ordnung +1.`, go: () => (ew.terr('hill', 'me'), paarGes('or', 1), 'Philipp zeichnet. Gurkolf schmollt.') }
    ]
  },
  paar_RS_IL: {
    n: 'Zwei Zwerge am Feuer',
    t: 'Raffax erzählt zum zehnten Mal, wie er den Troll gespalten hat. Der Iltis behauptet, er habe ihn vorher festgehalten.',
    o: [
      { n: 'Gemeinsam auf Jagd schicken', d: () => `${ewD.out(1)}. List +1.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), paarGes('eh', -1), 'Am Morgen fehlt dem Feind ein Regiment. Beide behaupten, es allein gewesen zu sein.') },
      { n: 'Ein Fass aufmachen', d: () => '1 Rohstoff: beide Regimenter fliehen in der nächsten Schlacht nicht. Großzügigkeit +1.', ok: () => evRawN() > 0, go: () => (evPayAny(1), ew.calm(['wRS', 'wIL'].map(paarU).filter(Boolean)), paarGes('gi', 1), 'Das Fass ist leer, die Geschichte länger.') }
    ]
  },
  paar_SI_GE: {
    n: 'Das Bild in der Chronik',
    t: 'Silvia will ein Bild in Georgs Chronik malen. Georg sagt, in seine Chronik kommt nur, was wahr ist.',
    o: [
      { n: 'Das Bild malen lassen', d: () => `Beide Treue +1. ${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}.`, go: () => (paarTreu('wSI', 1), paarTreu('wGE', 1), ew.big(evRegs(), 'ld', 2), 'Das Bild ist düsterer und prächtiger als die Wahrheit. Georg schreibt es trotzdem ab.') },
      { n: 'Nur die Wahrheit', d: () => 'Silvia: Treue −1. Georg: Treue +1. Ordnung +1.', go: () => (paarTreu('wSI', -1), paarTreu('wGE', 1), paarGes('or', 1), 'Die Chronik bleibt schmucklos und wahr.') }
    ]
  },
  paar_PH_MC: {
    n: 'Die Nacht der Denker',
    t: 'Philipp und Marcus sitzen die Nacht über einer Karte des Schlachtfelds und streiten über jede Linie.',
    o: [
      { n: 'Sie rechnen lassen', d: () => `${ewD.big(ewTop(evRegs(), 2), 'atk', 3, 'Deine zwei besten Regimenter')}. Wissen +1.`, go: () => (ew.big(ewTop(evRegs(), 2), 'atk', 3), paarGes('gl', -1), 'Am Morgen gibt es einen Plan, den nur die beiden verstehen.') },
      { n: 'Sie schlafen schicken', d: () => 'Beide Treue +1.', go: () => (paarTreu('wPH', 1), paarTreu('wMC', 1), 'Sie schlafen. Philipp träumt von Linien.') }
    ]
  },
  paar_RE_QU: {
    n: 'Die Wette',
    t: 'René wettet mit Quarto, dass dein Heer die nächste Schlacht gewinnt. Quarto wettet dagegen – und flickt vorsorglich die Zelte.',
    o: [
      { n: 'Mitwetten', d: () => '2 Rohstoffe als Einsatz: halb und halb 5 zurück – oder nichts. Gier +1.', ok: () => evRawN() >= 2, go: () => (evPayAny(2), paarGes('gi', -1), pct(0.5) ? `René zahlt aus: ${evGain(5)}.` : 'Quarto streicht ein und kauft Flickzeug.') },
      { n: 'Quarto helfen lassen', d: () => `${ewD.big(evRegs(), 'arm', 1, 'Alle Regimenter')} (geflickte Ausrüstung).`, go: () => (ew.big(evRegs(), 'arm', 1), 'Quarto flickt die ganze Nacht. René zählt mit.') }
    ]
  },
  paar_FR_NI: {
    n: 'Der Nachtmarsch',
    t: 'Frederick will die Nacht durchmarschieren. Nils war schon dreimal am Ziel und wieder zurück.',
    o: [
      { n: 'Durchmarschieren', d: () => `${ewD.route('four')}; alle Regimenter beginnen müde (−10 % LP). Freiheit +1.`, go: () => (ew.route('four'), ew.wnd(evRegs(), 10), paarGes('or', -1), 'Am Morgen steht ihr, wo der Feind euch nicht erwartet.') },
      { n: 'Rasten lassen', d: () => 'Beide Treue −1. Ordnung +1.', go: () => (paarTreu('wFR', -1), paarTreu('wNI', -1), paarGes('or', 1), 'Frederick läuft trotzdem eine Runde ums Lager. Nils zwei.') }
    ]
  }
};
for (const id in PAARK) {
  const [, a, b] = id.split('_'),
    P = PAARE.find(p => p.a === 'w' + a && p.b === 'w' + b);
  if (P) EVT[id] = paarKarte(id, P, PAARK[id]);
}
/* Freunde über die Heere hinweg: ein Gruß aus dem befreundeten Heer */
const paarGrussP = () =>
  PAARE.find(p => p.k === 'freund' && ((paarWo(p.a) === 'me' && paarWo(p.b) === 'freund') || (paarWo(p.a) === 'freund' && paarWo(p.b) === 'me')));
EVT.paarGruss = {
  n: 'Ein Gruß über die Heere',
  when: 'any',
  w: 3,
  need: () => !!paarGrussP(),
  prep: E => {
    const P = paarGrussP();
    E.me = paarWo(P.a) === 'me' ? P.a : P.b;
    E.fr = E.me === P.a ? P.b : P.a;
  },
  why: () => 'Freund in einem befreundeten Heer',
  t: E => `Ein Bote aus einem befreundeten Heer: ${paarVor(E.fr)} grüßt ${paarVor(E.me)} – und schickt etwas mit.`,
  o: [
    { n: 'Den Gruß erwidern', d: E => `${paarVor(E.me)}: Treue +1; das Volk des Freundes: Ruf +1.`, go: E => (paarTreu(E.me, 1), typeof vrAdd === 'function' && paarAi(E.fr) && vrAdd(paarAi(E.fr).fac, 1, 'Freundschaft'), 'Der Bote reitet mit einem Brief zurück.') },
    { n: 'Um Hilfe bitten', d: () => `Ein Regiment Söldner kämpft eine Schlacht mit.`, go: E => (ew.merc(evBasic((paarAi(E.fr) || {}).fac || S.fac) || evBasic(S.fac)), 'Am Abend stehen fremde Banner neben euren.') }
  ]
};
REAKX.push(
  () =>
    `<b>Freunde und Rivalen:</b> Manche Gefährten und Wanderer sind Freunde (${PAARE.filter(p => p.k === 'freund')
      .map(p => `${paarVor(p.a)} und ${paarVor(p.b)}`)
      .join(', ')}) oder Rivalen (${PAARE.filter(p => p.k === 'rival')
      .map(p => `${paarVor(p.a)} und ${paarVor(p.b)}`)
      .join(', ')}). Dienen beide in deinem Heer, kämpfen Freunde fester (+1 Mut, +1 Rüstung) und Rivalen wilder (+2 Angriff, −1 Mut); im Lager gibt es eigene Ereignisse, in der Schlacht rufen sie sich etwas zu. Führt einer ein Heer eines dir freundlichen Volks, wirkt der halbe Bonus.`
);
