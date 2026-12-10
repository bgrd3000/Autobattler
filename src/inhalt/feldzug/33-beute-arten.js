/* Autobattler · Weitere Beute je Schlachtfeld (Florens, 9.12.2026: „Ich hätte gerne, dass die Auswahl der nächsten Karte
   vielfältigere Belohnungen gibt“; Multiple-Choice: „Leben und Veredeln“, dazu in eigenen Worten: „Es wird ein neuer
   Strang Einheiten freigeschaltet oder weitere Informationen über feindliche Heere oder eine Einheit, die nur für die
   nächste Schlacht dabei ist, oder Übergang in ein anderes Biom, oder besondere Verzierung für's Lager oder eventuell
   für die Bestenliste“; Form „1 und 2“: je Feld eine Beute aus mehr Arten, dazu Wagnis-Felder, 33-beute-wagnis.js).
   Doc: claude/beute-vielfalt.md
   Jede Art steht im Register BEUTE.k (33-belohnung.js) mit Gewicht, Bedingung, Inhalt, Text und Vergabe:
     leben  – ein verlorenes Leben zurück (nur, wenn eines fehlt; selten)
     ved    – Drillmeister: ein Regiment (großes Feld: zwei) eine Güte ◆ besser
     strang – eine seltene Einheit des eigenen Volks schließt sich an und öffnet ihren Strang (19-rare-combo.js)
     kund   – Kundschafter: in der nächsten Runde nach dem Draft ein Bericht über das gegnerische Heer (Tafel: 42-beute-bild.js)
     merc   – Söldner: ein Regiment eines fremden Volks kämpft die nächste Schlacht mit (u.tmp, 33-ev-wirkung.js)
     pass   – ein Weg in eine ferne Landschaft: die nächste Kartenwahl bietet ein Feld dort
     zier   – Trophäe: steht im Lager (42-beute-bild.js) und als Zeichen hinter dem Titel in der Bestenliste
   Alles nur im Einzelspiel (bxOn). Die KI-Heere bekommen weiter nur Beute, die ins Lager geht. */
const BXQ = {
  rang: 3 /* Drillmeister: unter den so vielen stärksten Regimentern */,
  passAb: 2 /* Weg: Landschaft mindestens so weit entfernt */,
  stAb: 3 /* seltene Einheit erst ab dieser Schlacht */
};
/* Trophäen: Name (mit Artikel für den Satz) und Zeichen für die Bestenliste */
const ZIER = {
  schaedel: { n: 'ein Drachenschädel', ic: '☠' },
  fahne: { n: 'eine erbeutete Fahne', ic: '⚑' },
  statue: { n: 'eine goldene Statue', ic: '♛' },
  trommel: { n: 'eine Kriegstrommel', ic: '◉' },
  stein: { n: 'ein Runenstein', ic: 'ᛟ' },
  horn: { n: 'ein Kriegshorn', ic: '♪' }
};
/* Regimenter, die man veredeln kann (keine Söldner, nicht das Lager, Güte unter 10) */
const bxVedL = () =>
    (S.units || [])
      .filter(u => U[u.t] && !U[u.t].king && !u.tmp && (u.q || 0) < 10)
      .sort((a, b) => (b.s || 1) - (a.s || 1) || (U[b.t].tier || 1) - (U[a.t].tier || 1)),
  /* seltene Einheiten des eigenen Volks, die das Heer noch nicht hat */
  bxStrL = () =>
    Object.keys(RARE).filter(c => U[c] && U[c].rare && U[c].fac === S.fac && !(S.units || []).some(u => u.t === c)),
  /* ferne Landschaften mit Feldern (vom Feld i aus) */
  bxPassL = i =>
    Object.keys(BIOM).filter(
      b => bioDist(bioOf(i), b) >= BXQ.passAb && MAPS.some((M, j) => !M.site && bioOf(j) === b)
    ),
  bxZierL = () => Object.keys(ZIER).filter(k => !(S.zier || []).includes(k));

Object.assign(BEUTE.k, {
  leben: {
    n: 'Leben',
    ic: '❤',
    w: 0.6,
    ok: () => endless() && S.tab && S.tab[''] && (S.tab[''].l || 0) > 0,
    roll: () => ({}),
    txt: () => 'ein Leben zurück',
    give: () => (S.tab[''].l > 0 ? (S.tab[''].l--, 'ein Leben zurück') : '')
  },
  ved: {
    n: 'Drillmeister',
    ic: '◆',
    w: 1.2,
    ok: () => bxVedL().length > 0,
    roll: (i, X) => ({ n: X.big ? 2 : 1 }),
    txt: b => `Drillmeister: ${b.n > 1 ? 'zwei Regimenter' : 'ein Regiment'} +1 Güte ◆`,
    give: b => {
      const L = bxVedL().slice(0, BXQ.rang).sort(() => Math.random() - 0.5).slice(0, b.n);
      L.forEach(u => (u.q = Math.min(10, (u.q || 0) + 1)));
      return L.length ? `+1 Güte ◆ ${L.map(u => prU('für', u.t, 'a', 1)).join(' und ')}` : '';
    }
  },
  strang: {
    n: 'Neuer Strang',
    ic: '✧',
    w: 0.7,
    ok: () => S.round + 1 >= BXQ.stAb && bxStrL().length > 0,
    roll: () => {
      const L = bxStrL();
      return { t: L[rnd(L.length)] };
    },
    txt: b => `Neuer Strang: ${U[b.t] ? U[b.t].n : 'seltene Einheit'} (seltene Einheit)`,
    give: b => {
      const L = bxStrL(),
        t = L.includes(b.t) ? b.t : L[rnd(L.length)];
      if (!t) return '';
      S.units.push(mk(t));
      return `Neuer Strang: ${U[t].n} (seltene Einheit, in der Reserve)`;
    }
  },
  kund: {
    n: 'Kundschafter',
    ic: '👁',
    w: 1,
    ok: () => (S.ai || []).some(a => !a.aus),
    roll: () => ({}),
    txt: () => 'Kundschafter: Bericht über das nächste feindliche Heer',
    give: () => ((S.kund = S.round + 1), 'Kundschafter ziehen voraus')
  },
  merc: {
    n: 'Söldner',
    ic: '⚔',
    w: 1.2,
    roll: () => ({ t: ewMercT() }),
    ok: () => !!ewMercT(),
    txt: b => `Söldner für eine Schlacht: ${evTN(b.t)}`,
    give: b => {
      if (!U[b.t]) return '';
      const u = mk(b.t);
      u.tmp = S.round + 1; /* kämpft die nächste Schlacht, geht danach (33-ev-wirkung.js) */
      S.units.push(u);
      return `Söldner für eine Schlacht: ${evTN(b.t)} (in der Reserve)`;
    }
  },
  pass: {
    n: 'Weg',
    ic: '➶',
    w: 0.8,
    ok: i => bxPassL(i).length > 0,
    roll: i => {
      const L = bxPassL(i);
      return { b: L[rnd(L.length)] };
    },
    txt: b => `Weg ${prBio('in', b.b, 'a')}: die nächste Wahl bietet ein Feld dort`,
    give: b => ((S.bxPass = b.b), `ein Weg ${prBio('in', b.b, 'a')}`)
  },
  zier: {
    n: 'Trophäe',
    ic: '🏆',
    w: 0.7,
    ok: () => bxZierL().length > 0,
    roll: () => {
      const L = bxZierL();
      return { z: L[rnd(L.length)] };
    },
    txt: b => `Trophäe: ${ZIER[b.z].n} für dein Lager`,
    give: b => {
      const L = bxZierL(),
        z = L.includes(b.z) ? b.z : L[0];
      if (!z) return '';
      (S.zier = S.zier || []).push(z);
      return `Trophäe: ${ZIER[z].n} (im Lager und in der Bestenliste)`;
    }
  }
});
/* Gelände: Dörfer geben eher Söldner und Drillmeister, Ruinen eher seltene Einheiten und Trophäen, Hügel Kundschafter */
Object.assign(BEUTE.feat.village, { merc: 1, ved: 1 });
Object.assign(BEUTE.feat.ruins, { strang: 1, zier: 1 });
Object.assign(BEUTE.feat.hills, { kund: 1 });
Object.assign(BEUTE.big, { strang: 1, zier: 1 });

/* Weg in eine ferne Landschaft: vor dem Würfeln ein Feld der Wahl gegen eines dort tauschen */
BEUTE.vor.push(L => {
  const b = S.bxPass;
  S.bxPass = null;
  if (b == null || !L || !L.length) return;
  const r = S.round + 1,
    frei = j => !(S.rspec && S.rspec.i === L[j]) && S.hort !== L[j] && !MAPS[L[j]].site,
    j = [...L.keys()].reverse().find(frei);
  if (j == null) return;
  const von = mapPool(r, mapNb()).filter(i => bioOf(i) === b && !L.includes(i)),
    alle = MAPS.map((_, i) => i).filter(i => !MAPS[i].site && bioOf(i) === b && !L.includes(i)),
    P = von.length ? von : alle;
  if (P.length) (L[j] = P[rnd(P.length)]), (S.bxWeg = L[j]);
});
ROUTETAGS.push(i => (bxOn() && S.bxWeg === i ? `<span class="rwd weg">➶ <b>Weg vom letzten Sieg:</b> ${prBio('in', bioOf(i), 'a')}</span>` : ''));
hookOn('round', () => S && (S.bxWeg = null));

/* Kundschafter: nach dem Draft der nächsten Runde ein Bericht über den Gegner (Regimenter, Sterne, Güte, Charaktere) */
function kundHTML(o) {
  const A = (o && o.army) || [],
    R = A.filter(u => U[u.t] && !U[u.t].king),
    C = R.filter(u => u.ch && CHR[u.ch.c]).map(u => CHR[u.ch.c].n),
    sum = R.reduce((a, u) => a + (u.s || 1), 0);
  if (!R.length) return '';
  return `<b>👁 Kundschafter melden:</b> ${esc(o.n || 'Der Gegner')}${o.fac && FAC[o.fac] ? ` (${FAC[o.fac].n})` : ''} – ${R.length} Regimenter, ${sum} Sterne: ${R.map(u => `${U[u.t].n} ${'★'.repeat(u.s || 1)}${qStr(u)}`).join(', ')}${C.length ? `. Charaktere: ${C.join(', ')}` : ''}.`;
}
{
  draftDone = huelle('draftDone', draftDone, function (weiter, ...a) {
    const r = weiter(...a);
    if (bxOn() && S.kund === S.round && S.enemy && S.opp) {
      S.kundTxt = kundHTML(S.opp);
    }
    return r;
  });
}
hookOn('round', () => {
  if (!S) return;
  if (S.kund && S.kund < S.round) S.kund = 0;
  if (S.kund !== S.round) S.kundTxt = '';
});
hookOn('newRun', () => {
  S.kund = 0;
  S.kundTxt = '';
  S.bxPass = null;
  S.bxWeg = null;
  S.zier = [];
});
/* Bestenliste: Zeichen der Trophäen vor dem Titel (server.js kürzt den Titel auf 60 Zeichen) */
{
  chronTitle = huelle('chronTitle', chronTitle, function (weiter, ...a) {
    const t = weiter(...a),
      z = (S && !S.mp && S.zier) || [];
    /* vorn, damit die Zeichen auch bei einem langen Titel stehen bleiben */
    return z.length ? `${z.map(k => (ZIER[k] ? ZIER[k].ic : '')).join('')} ${t}` : t;
  });
}
/* Regeln (Funktion: 43-rules.js baut die Regeln schon beim Laden) */
function bxRules2(ul) {
  return ul([
    '<b>Weitere Beute:</b> ein verlorenes Leben zurück (selten), Drillmeister (ein Regiment +1 Güte ◆, auf großen Feldern zwei), eine seltene Einheit deines Volks (öffnet ihren Strang), Kundschafter (in der nächsten Runde nach dem Draft ein Bericht über das gegnerische Heer), Söldner für eine Schlacht, ein Weg in eine ferne Landschaft (die nächste Kartenwahl bietet ein Feld dort) und Trophäen für dein Lager, die auch in der Bestenliste vor deinem Titel stehen.'
  ]);
}
