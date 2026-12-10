/* Autobattler · Beziehungen zwischen Charakteren (Florens, 6.12., Ideenliste Prio 16). Doc: claude/rollenspiel-16-22.md
   Entschieden: keine festen Paare – Freundschaften und Rivalitäten entstehen im Feldzug (Florens, 04:18), aus
   gemeinsamen Schlachten, gegensätzlicher Haltung, Lager-Ereignissen mit Wahl und Rettung in der Schlacht. Dazu
   Boni/Mali im selben Heer, Sprüche in der Schlacht; „Charaktere können auch im feindlichen Heer sein“ (04:21).
   - Zwischen zwei benannten Charakteren (HERO: Gefährten, Wanderer, Volkshelden) läuft ein Wert S.bez['a|b']
     (BEZQ.min … BEZQ.max). Ab BEZQ.freund sind sie Freunde, ab −BEZQ.rival Rivalen.
       gemeinsame Schlacht (beide Regimenter im Feld)      +BEZQ.schlacht
       Rettung: einer hält bis zum Sieg, der andere floh   +BEZQ.rettung
       gegensätzliche Haltung (GESH, 33-gesinnung.js) zu einer Gesinnung, die sich bewegt   −BEZQ.haltung
       Lager-Ereignisse (bezStreit, bezKamerad, bezBund, bezBruch) nach Wahl
   - Freunde im selben Heer: ihre Regimenter +1 Mut, +1 Rüstung; Rivalen: +2 Angriff, −1 Mut (BEZQ.fx).
   - Feindliches Heer: Steht der Partner im Heer deines nächsten Gegners (als General, Held oder Abtrünniger), wirkt
     BEZQ.feind auf beide Seiten – Freunde zögern (−1 Angriff), Rivalen wollen die Rechnung begleichen (+1 Angriff,
     +1 Mut). Wer gegeneinander im Feld steht, entfernt sich (−BEZQ.gegner) – so entstehen auch Rivalen beim Feind.
     Karten: bezFeindFreund (ein Freund führt das nächste feindliche Heer), bezFeindRival (ein Rivale).
   - Schild am Regiment, Wechselruf in der Schlacht (S.rufe, 33-rufe.js), Chronik bei neuer Freundschaft/Rivalität.
   Neue Quelle: bezAdd(a, b, d, Grund) aufrufen. */

const BEZQ = {
  min: -10,
  max: 10,
  freund: 5,
  rival: 5,
  schlacht: 1,
  rettung: 3,
  haltung: 1,
  streit: -3,
  kamerad: 3,
  ruf: 1,
  fx: { freund: { ld: 1, arm: 1 }, rival: { atk: 2, ld: -1 } },
  gegner: 1,
  feind: { freund: { atk: -1 }, rival: { atk: 1, ld: 1 } }
};
const BEZR = {
  freund: [(a, b) => `${b}, ich halte dir den Rücken!`, (a, b) => `Immer, ${a}!`],
  rival: [(a, b) => `Zähl mit, ${b} – der war meiner!`, (a, b) => `Träum weiter, ${a}!`]
};
const bezVor = c => (HERO[c] ? (HERO[c].n.startsWith('Der ') ? HERO[c].n : HERO[c].n.split(' ')[0]) : c),
  bezK = (a, b) => [a, b].sort().join('|'),
  bezV = (a, b) => ((S && S.bez) || {})[bezK(a, b)] || 0,
  bezArt = (a, b) => (bezV(a, b) >= BEZQ.freund ? 'freund' : bezV(a, b) <= -BEZQ.rival ? 'rival' : ''),
  /* benannte Charaktere in deinem Heer */
  bezMeine = () => [...new Set((typeof allCh === 'function' ? allCh() : []).map(ch => ch.c).filter(c => HERO[c]))],
  /* KI-Heer, in dem c dient oder das c führt */
  bezAi = c =>
    (S.ai || []).find(
      a =>
        (a.gef && typeof GEFN !== 'undefined' && GEFN[a.gef] === c) ||
        (a.chr || []).some(ch => ch && ch.c === c) ||
        (a.units || []).some(u => u && u.ch && u.ch.c === c)
    ),
  /* Charaktere im Heer des nächsten Gegners */
  bezOpp = () =>
    !S || !S.opp
      ? []
      : [...new Set([...(S.opp.chr || []), ...[...(S.opp.units || []), ...(S.opp.army || [])].map(u => u && u.ch)].filter(ch => ch && HERO[ch.c]).map(ch => ch.c).concat(S.opp.gef && typeof GEFN !== 'undefined' && GEFN[S.opp.gef] ? [GEFN[S.opp.gef]] : []))],
  /* wo steht c: 'me' (dein Heer), 'feind' (Heer des nächsten Gegners), 'fern' (ein anderes KI-Heer) oder '' */
  bezWo = c => {
    if (!S) return '';
    if (bezMeine().includes(c)) return 'me';
    if (bezOpp().includes(c)) return 'feind';
    return bezAi(c) ? 'fern' : '';
  },
  /* Beziehungen von c (Freund/Rivale) mit dem Ort des Partners (dein Heer oder nächster Gegner) */
  bezVon = c =>
    Object.keys((S && S.bez) || {})
      .map(k => k.split('|'))
      .filter(([a, b]) => a === c || b === c)
      .map(([a, b]) => ({ o: a === c ? b : a, art: bezArt(a, b) }))
      .filter(x => x.art)
      .map(x => ({ ...x, wo: bezWo(x.o) }))
      .filter(x => x.wo === 'me' || x.wo === 'feind'),
  bezU = c => (S.units || []).find(u => u.ch && u.ch.c === c),
  /* Treue eines Gefährten ändern (Wanderer und Volkshelden haben keine). Die Karte nennt die Treue ausdrücklich –
     die Gesinnung derselben Wahl bewegt sie nicht noch einmal (GEFEIN, 33-gef-meinung.js: „Nicht doppelt“) */
  paarTreu = (c, d) => {
    if (typeof GEFM === 'undefined' || !GEFM[c] || !d) return '';
    if (typeof GEFEIN !== 'undefined') {
      if (!GEFEIN.on) GEFEIN.c.clear();
      GEFEIN.on = true;
      GEFEIN.c.add(c);
    }
    const T = (S.gefT = S.gefT || {});
    T[c] = Math.max(GEFMQ.min, Math.min(GEFMQ.max, (T[c] || 0) + d));
    if (T[c] <= GEFMQ.go && GEFM[c].h) (S.gefGo = S.gefGo || []).includes(c) || S.gefGo.push(c);
    return ewLog('gef', `${bezVor(c)}: Treue ${d > 0 ? '+' : '−'}${Math.abs(d)}`);
  },
  bezGes = (a, d) => (typeof gesAdd === 'function' ? gesAdd(a, d, 'Wahl') : '');
/* Beziehung ändern; neue Freundschaft/Rivalität oder ihr Ende in Rundenmeldung und Chronik */
function bezAdd(a, b, d, why) {
  if (!S || mpOff('paare') || !a || !b || a === b || !HERO[a] || !HERO[b] || !d) return '';
  const k = bezK(a, b),
    B = (S.bez = S.bez || {}),
    A0 = bezArt(a, b);
  B[k] = Math.max(BEZQ.min, Math.min(BEZQ.max, (B[k] || 0) + d));
  const A = bezArt(a, b),
    n = `${bezVor(a)} und ${bezVor(b)}`;
  if (why) ewLog('gef', `${n}: ${d > 0 ? 'näher' : 'ferner'} (${why})`);
  if (A !== A0) {
    const m = A === 'freund' ? `${n} sind jetzt <b>Freunde</b>.` : A === 'rival' ? `${n} sind jetzt <b>Rivalen</b>.` : `${n} sind ${A0 === 'freund' ? 'keine Freunde mehr' : 'keine Rivalen mehr'}.`;
    S.bezMsg = `${S.bezMsg || ''} ${m}`;
    if (A && typeof chronAdd === 'function') chronAdd('held', m.replace(/<\/?b>/g, ''));
    /* neue Beziehung: eine Karte in der nächsten Runde */
    if (A) S.bezNeu = { a, b, art: A };
  }
  return '';
}
/* gegensätzliche Haltung: bewegt sich eine Gesinnung, entfernen sich die, die dazu entgegengesetzt stehen */
hookOn('gesAdd', G => {
  if (!S || mpOff('paare') || typeof GESH === 'undefined') return;
  const L = bezMeine().filter(c => GESH[c] && GESH[c][G.a]);
  for (let i = 0; i < L.length; i++)
    for (let j = i + 1; j < L.length; j++) if (Math.sign(GESH[L[i]][G.a]) !== Math.sign(GESH[L[j]][G.a])) bezAdd(L[i], L[j], -BEZQ.haltung, 'Streit um die Gesinnung');
});
/* nach der Schlacht: gemeinsam gekämpft, Rettung; danach die Sprüche */
hookOn('battle', r => {
  if (!S || mpOff('paare') || !S.fac || !r || S.bezR === S.round) return;
  S.bezR = S.round;
  const byBid = new Map();
  (r.rep || []).forEach(o => {
    if (o.side !== 0 || o.bid == null) return;
    const u = S.units.find(x => x.uid === o.id);
    if (u && u.ch && HERO[u.ch.c]) byBid.set(o.bid, { c: u.ch.c, alive: !!o.alive });
  });
  const C = [...byBid.values()],
    fled = new Set();
  /* gegeneinander im Feld: deine benannten Charaktere gegen die des Gegners */
  const OU = S.opp ? [...(S.opp.units || []), ...(S.opp.army || [])] : [],
    foeC = [...new Set((r.rep || []).filter(o => o.side === 1).map(o => OU.find(x => x && x.uid === o.id)).filter(u => u && u.ch && HERO[u.ch.c]).map(u => u.ch.c))];
  C.forEach(x => foeC.forEach(f => bezAdd(x.c, f, -BEZQ.gegner)));
  (r.frames || []).forEach(f => (f.ev || []).forEach(e => e.k === 'flee' && e.side === 0 && byBid.has(e.id) && fled.add(byBid.get(e.id).c)));
  for (let i = 0; i < C.length; i++)
    for (let j = i + 1; j < C.length; j++) {
      const [x, y] = [C[i], C[j]];
      bezAdd(x.c, y.c, BEZQ.schlacht);
      if (r.out === 'win') {
        if (fled.has(x.c) && !fled.has(y.c) && y.alive) bezAdd(x.c, y.c, BEZQ.rettung);
        else if (fled.has(y.c) && !fled.has(x.c) && x.alive) bezAdd(x.c, y.c, BEZQ.rettung);
      }
    }
  /* Wechselruf eines Paares mit Regimentern im Feld, wo in den Rufen Platz ist */
  if (!r.frames || !S.rufe) return;
  const F = r.frames;
  let n = 0;
  for (let i = 0; i < C.length && n < BEZQ.ruf; i++)
    for (let j = i + 1; j < C.length && n < BEZQ.ruf; j++) {
      const a = C[i].c,
        b = C[j].c,
        A = bezArt(a, b);
      if (!A) continue;
      const frei = t => !S.rufe.some(x => F[x.fi] && Math.abs(F[x.fi].t - t) < RFQ.gap),
        p = F.findIndex(f => f.t >= RFQ.t0 + 2 && frei(f.t));
      if (p < 0) continue;
      const q = F.findIndex((f, k) => k > p && f.t >= F[p].t + RFQ.gap && frei(f.t));
      S.rufe.push({ fi: p, side: 0, who: bezVor(a), t: BEZR[A][0](bezVor(a), bezVor(b)), k: 'paar' });
      if (q >= 0) S.rufe.push({ fi: q, side: 0, who: bezVor(b), t: BEZR[A][1](bezVor(a), bezVor(b)), k: 'paar' });
      S.rufe.sort((x, y) => x.fi - y.fi);
      n++;
    }
});
hookOn('round', () => {
  if (!S || mpOff('paare') || !S.fac) return;
  const m = (S.bezMsg || '').trim();
  S.bezMsg = '';
  if (m) {
    S.msg0 = (S.msg0 || '') + ' ' + m;
    S.msg = (S.msg || '') + ' ' + m;
  }
});
hookOn('newRun', () => {
  S.bez = {};
  S.bezMsg = '';
  S.bezNeu = null;
});
/* in der Schlacht: Bonus am Regiment des Charakters (je Art höchstens einmal) */
EVB.push((u, b, side) => {
  if (side !== 0 || !S || mpOff('paare') || !u || !u.ch || !S.units || !S.units.includes(u)) return;
  const L = bezVon(u.ch.c);
  for (const art of ['freund', 'rival']) {
    const x = L.filter(y => y.art === art);
    if (x.some(y => y.wo === 'me')) evBuf(b, BEZQ.fx[art]);
    if (x.some(y => y.wo === 'feind')) evBuf(b, BEZQ.feind[art]);
  }
});
/* die andere Seite: Charakter im feindlichen Heer, dessen Freund oder Rivale dir dient */
EVB.push((u, b, side) => {
  if (side !== 1 || !S || S.mp || mpOff('paare') || !u || !u.ch || !HERO[u.ch.c] || !S.opp) return;
  if (!(S.opp.units || []).includes(u) && !(S.opp.army || []).includes(u)) return;
  const M = bezMeine();
  for (const art of ['freund', 'rival']) if (M.some(c => bezArt(c, u.ch.c) === art)) evBuf(b, BEZQ.feind[art]);
});
const BEZZ = { freund: 'Freund', rival: 'Rivale' };
UNITTAGS.push(u => {
  if (!u || !u.ch || !S || mpOff('paare')) return '';
  return bezVon(u.ch.c)
    .map(x => ` <span class="tag paar ${x.art}">${BEZZ[x.art]}: ${bezVor(x.o)}${x.wo === 'feind' ? ' (beim Feind)' : ''}</span>`)
    .join('');
});

/* ── Lager-Ereignisse mit Wahl ── */
/* zwei Charaktere deines Heeres, deren Wert die Bedingung f erfüllt (stärkster zuerst) */
const bezPaar = f => {
  const M = bezMeine(),
    L = [];
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) if (f(bezV(M[i], M[j]))) L.push([M[i], M[j]]);
  return L.sort((x, y) => Math.abs(bezV(y[0], y[1])) - Math.abs(bezV(x[0], x[1])))[0] || null;
};
/* dein Charakter mit Freund/Rivale im Heer des nächsten Gegners */
const bezFeindP = art => {
  const O = bezOpp();
  for (const me of bezMeine()) {
    const fr = O.find(c => bezArt(me, c) === art);
    if (fr) return { me, fr };
  }
  return null;
};
const bezPrep = f => E => {
  const P = bezPaar(f);
  if (P) [E.a, E.b] = P;
};
Object.assign(EVT, {
  /* die Spannung wächst – noch keine Rivalen */
  bezStreit: {
    n: 'Streit im Lager',
    when: 'any',
    w: 4,
    need: () => !!bezPaar(v => v <= -2 && v > -BEZQ.rival),
    prep: bezPrep(v => v <= -2 && v > -BEZQ.rival),
    why: () => 'Zwei deiner Charaktere geraten aneinander',
    t: E => `${bezVor(E.a)} und ${bezVor(E.b)} stehen sich am Feuer gegenüber, die Hände an den Waffen. Das ganze Lager sieht zu.`,
    o: [
      { n: 'Schlichten', d: E => `${bezVor(E.a)} und ${bezVor(E.b)}: näher (+${-BEZQ.streit}). Ordnung +1.`, go: E => (bezAdd(E.a, E.b, -BEZQ.streit, 'geschlichtet'), bezGes('or', 1), 'Ein Händedruck, widerwillig.') },
      { n: 'Austragen lassen', d: E => `Ein Faustkampf: ${bezVor(E.a)} und ${bezVor(E.b)} ferner (${BEZQ.streit}) – aber ihre Regimenter brennen auf die Schlacht (+2 Angriff). Freiheit +1.`, go: E => (bezAdd(E.a, E.b, BEZQ.streit, 'Faustkampf'), ew.big([bezU(E.a), bezU(E.b)].filter(Boolean), 'atk', 2), bezGes('or', -1), 'Blaue Augen. Keiner gibt nach.') }
    ]
  },
  /* die Nähe wächst – noch keine Freunde */
  bezKamerad: {
    n: 'Kameraden',
    when: 'any',
    w: 4,
    need: () => !!bezPaar(v => v >= 2 && v < BEZQ.freund),
    prep: bezPrep(v => v >= 2 && v < BEZQ.freund),
    why: () => 'Zwei deiner Charaktere kommen sich näher',
    t: E => `${bezVor(E.a)} und ${bezVor(E.b)} teilen sich seit Tagen das Feuer. Heute Abend lachen sie über etwas, das nur sie verstehen.`,
    o: [
      { n: 'Ein Fass aufmachen', d: E => `1 Rohstoff: ${bezVor(E.a)} und ${bezVor(E.b)} näher (+${BEZQ.kamerad}). Großzügigkeit +1.`, ok: () => evRawN() > 0, go: E => (evPayAny(1), bezAdd(E.a, E.b, BEZQ.kamerad, 'ein Abend am Feuer'), bezGes('gi', 1), 'Das Fass ist leer, die Geschichten länger.') },
      { n: 'Sie trennen', d: E => `Sie führen getrennte Flügel: ${bezVor(E.a)} und ${bezVor(E.b)} ferner (−2); beide Regimenter fliehen in der nächsten Schlacht nicht. Ordnung +1.`, go: E => (bezAdd(E.a, E.b, -2, 'getrennt'), ew.calm([bezU(E.a), bezU(E.b)].filter(Boolean)), bezGes('or', 1), 'Jeder an seinen Platz.') }
    ]
  },
  /* eben Freunde geworden */
  bezBund: {
    n: 'Ein Bund fürs Leben',
    when: 'any',
    w: 30,
    need: () => !!(S.bezNeu && S.bezNeu.art === 'freund' && bezWo(S.bezNeu.a) === 'me' && bezWo(S.bezNeu.b) === 'me'),
    prep: E => {
      [E.a, E.b] = [S.bezNeu.a, S.bezNeu.b];
      S.bezNeu = null;
    },
    why: () => 'Freundschaft',
    t: E => `${bezVor(E.a)} und ${bezVor(E.b)} schwören sich am Feuer Treue – sie wollen Seite an Seite kämpfen.`,
    o: [
      { n: 'Den Schwur bezeugen', d: () => 'Treue beider +1. Ehre +1.', go: E => (paarTreu(E.a, 1), paarTreu(E.b, 1), bezGes('eh', 1), 'Ein Schwur unter Freunden.') },
      { n: 'Ein Banner stiften', d: () => `1 Rohstoff: ${ewD.fear([], 'ihre Regimenter')}. Glaube +1.`, ok: () => evRawN() > 0, go: E => (evPayAny(1), ew.fear([bezU(E.a), bezU(E.b)].filter(Boolean)), bezGes('gl', 1), 'Ein gemeinsames Banner weht über ihren Regimentern.') }
    ]
  },
  /* eben Rivalen geworden */
  bezBruch: {
    n: 'Offene Rivalität',
    when: 'any',
    w: 30,
    need: () => !!(S.bezNeu && S.bezNeu.art === 'rival' && bezWo(S.bezNeu.a) === 'me' && bezWo(S.bezNeu.b) === 'me'),
    prep: E => {
      [E.a, E.b] = [S.bezNeu.a, S.bezNeu.b];
      S.bezNeu = null;
    },
    why: () => 'Rivalität',
    t: E => `${bezVor(E.a)} und ${bezVor(E.b)} reden nicht mehr miteinander. Jeder will beweisen, dass er der Bessere ist.`,
    o: [
      { n: 'Den Wettstreit anfeuern', d: () => `${ewD.big([], 'atk', 2, 'Ihre Regimenter')} zusätzlich. Ehre +1.`, go: E => (ew.big([bezU(E.a), bezU(E.b)].filter(Boolean), 'atk', 2), bezGes('eh', 1), 'Wer mehr Feinde fällt, bekommt den besseren Platz am Feuer.') },
      { n: 'Ein Machtwort sprechen', d: E => `${bezVor(E.a)} und ${bezVor(E.b)}: näher (+2), Treue beider −1. Ordnung +1.`, go: E => (bezAdd(E.a, E.b, 2, 'Machtwort'), paarTreu(E.a, -1), paarTreu(E.b, -1), bezGes('or', 1), 'Sie schweigen – vorerst.') }
    ]
  },
  /* ein Freund führt (oder dient in) dem nächsten feindlichen Heer */
  bezFeindFreund: {
    n: 'Ein Freund auf der anderen Seite',
    when: 'any',
    w: 20,
    need: () => !!bezFeindP('freund'),
    prep: E => Object.assign(E, bezFeindP('freund')),
    why: () => 'Freund im feindlichen Heer',
    t: E => `Im Lager des Gegners weht ein Banner, das ${bezVor(E.me)} kennt: ${bezVor(E.fr)} steht auf der anderen Seite.`,
    o: [
      { n: 'Eine Botschaft schicken', d: () => `${ewD.big(evFoe(), 'ld', -2, 'Alle Regimenter des Gegners')} – sein Heer weiß, dass ein Freund gegenübersteht.`, ok: () => evFoe().length > 0, go: E => (ew.big(evFoe(), 'ld', -2), `${bezVor(E.fr)} antwortet nicht. Aber im feindlichen Lager wird geflüstert.`) },
      { n: 'Keine Gnade', d: E => `${bezVor(E.me)}s Regiment: +3 Angriff. Die Freundschaft zerbricht (−${BEZQ.freund}). Ehre +1.`, go: E => (bezU(E.me) && ew.big([bezU(E.me)], 'atk', 3), bezAdd(E.me, E.fr, -BEZQ.freund, 'keine Gnade'), bezGes('eh', 1), `${bezVor(E.me)} schärft die Klinge und schweigt.`) }
    ]
  },
  /* ein Rivale steht im nächsten feindlichen Heer */
  bezFeindRival: {
    n: 'Eine alte Rechnung',
    when: 'any',
    w: 20,
    need: () => !!bezFeindP('rival'),
    prep: E => Object.assign(E, bezFeindP('rival')),
    why: () => 'Rivale im feindlichen Heer',
    t: E => `${bezVor(E.fr)} führt Truppen im Heer des Gegners. ${bezVor(E.me)} hat davon gehört – und will die Rechnung begleichen.`,
    o: [
      { n: 'Das Duell erlauben', d: E => `${bezVor(E.me)}s Regiment: +2 Angriff und verbreitet Furcht. Ehre +1.`, go: E => (bezU(E.me) && (ew.big([bezU(E.me)], 'atk', 2), ew.fear([bezU(E.me)])), bezGes('eh', 1), 'Heute wird abgerechnet.') },
      { n: 'In der Reihe bleiben', d: E => `${bezVor(E.me)}: Treue −1; sein Regiment flieht in der nächsten Schlacht nicht. Ordnung +1.`, go: E => (paarTreu(E.me, -1), bezU(E.me) && ew.calm([bezU(E.me)]), bezGes('or', 1), 'Zähneknirschend bleibt er in der Reihe.') }
    ]
  }
});
REAKX.push(
  () =>
    '<b>Freunde und Rivalen:</b> Zwischen deinen benannten Charakteren wachsen Beziehungen – aus gemeinsamen Schlachten, aus Rettung (einer hält, während der andere flieht), aus Streit um die Gesinnung und aus deinen Entscheidungen im Lager. Freunde kämpfen fester (+1 Mut, +1 Rüstung), Rivalen wilder (+2 Angriff, −1 Mut), und in der Schlacht rufen sie sich etwas zu. Auch gegen das feindliche Heer: Wer gegeneinander kämpft, wird zum Rivalen; steht ein Freund auf der anderen Seite, zögern beide (−1 Angriff), ein Rivale beim Feind spornt an (+1 Angriff, +1 Mut).'
);
