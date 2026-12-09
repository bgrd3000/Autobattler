/* Autobattler · Ereignisse für seltene Einheiten (Florens 5.12., Ideenliste Prio 13 – MC: „Seltene Einheiten“).
   Messung (tools/selten.js, claude/selten-messung.md): in 14 Feldzügen kein einziges seltenes Regiment – sie entstehen
   nur beim Bau ab Güte 7 mit 5–20 % (18-rare.js). Zwei Karten rücken sie in den Blick:
   · sMeister „Der Steinmeister“: ein Regiment, aus dem eine seltene Einheit werden kann, wird gegen Rohstoffe dazu
     ausgebildet – oder der nächste Bau dieser Einheit ab Güte SELTEN.tipQ wird sicher selten (S.rareTip, Hülle um rareOf).
   · sRezept „Das verbotene Rezeptbuch“: wer eine seltene Einheit hat, bekommt den Partner für die nächste Stufe
     ihres Strangs (19-rare-combo.js) in die Reserve.
   · sLegende „Eine Legende zieht durchs Land“ (selten, Gewicht 1, ab Schlacht 5): eine seltene Einheit des eigenen
     Volkes schließt sich an – oder hinterlässt einen Gegenstand.
   Aufbau einer Karte: siehe 33-events.js. */
const SELTEN = { w: 3, ab: 3 /* ab Runde */, preis: 2 /* Rohstoffe für die Ausbildung */, tipQ: 5, legende: 1 /* Gewicht: selten */, legAb: 5 };
/* seltene Einheiten, die aus Regiment u werden können (noch nicht im Heer) */
const seltWird = u => (RSRC[u.t] || []).filter(c => U[c] && !S.units.some(o => o.t === c));
/* Strang einer seltenen Einheit r, Stufe 2: [Einheit, Partner] – Partner = der andere Elternteil der Kombination */
function seltAbarten(r) {
  const L = [];
  for (const [code, V] of Object.entries(typeof RCV !== 'undefined' ? RCV : {})) {
    /* nur Stufe 2: sie entsteht direkt aus der seltenen Einheit und ihrem Partner (par = [r, Partner]) */
    if (V.r !== r || !U[code] || U[code].tier !== 2 || !U[code].par || U[code].par[0] !== r) continue;
    const p = U[code].par[1];
    if (p && U[p] && !U[p].king && !U[p].rare) L.push([code, p]);
  }
  return L;
}
/* seltene Einheiten des eigenen Volkes (Stufe 1), die noch nicht im Heer sind */
const seltVolk = () => Object.keys(RARE).filter(r => U[r] && U[r].tier === 1 && U[r].fac === S.fac && !S.units.some(u => u.t === r));
Object.assign(EVT, {
  /* selten (Florens 5.12.: „Seltene Einheiten auch über seltene Events bekommen“): eine seltene Einheit bietet sich an */
  sLegende: {
    n: 'Eine Legende zieht durchs Land',
    when: 'any',
    w: SELTEN.legende,
    need: () => S.round >= SELTEN.legAb && seltVolk().length > 0,
    why: () => 'Seltenes Ereignis',
    prep: E => {
      const L = seltVolk();
      E.r = L[rnd(L.length)];
    },
    t: E => `Am Lagerfeuer erscheinen Fremde, von denen man nur in Liedern hört: ${U[E.r].n}. Sie suchen einen Feldherrn, der ihrer würdig ist.`,
    o: [
      { n: 'Aufnehmen', d: E => `${U[E.r].n} (seltene Einheit) kommen in die Reserve.`, go: E => `${evNeuSatz(E.r, 'schließt')} sich eurem Heer an.` },
      {
        n: 'Ehren und ziehen lassen',
        d: () => 'Ein Gegenstand der Güte 4 als Abschiedsgeschenk.',
        go: () => `Zum Abschied lassen sie euch ${evGiveRel(evRel('', 4), 4)}.`
      }
    ]
  },
  sMeister: {
    n: 'Der Steinmeister',
    when: 'any',
    w: SELTEN.w,
    need: X => S.round >= SELTEN.ab && !X.rare.length && evRegs().some(u => seltWird(u).length),
    why: () => 'Seltene Einheiten',
    prep: E => {
      const u = evPickU(evRegs().filter(o => seltWird(o).length));
      E.u = u.uid;
      E.r = seltWird(u)[rnd(seltWird(u).length)];
    },
    t: E =>
      `Ein alter Steinmeister betrachtet ${evDer(E.u, 'a')}. „Aus solchen Regimentern werden manchmal Legenden – ${U[E.r].n}. Meist braucht es dafür Steine der Güte 7 und Glück. Mit mir braucht es nur Zeit.“`,
    o: [
      {
        n: 'Ausbilden lassen',
        d: E => `Gib ${SELTEN.preis} Rohstoffe: ${gross(evDer(E.u))} ${evV(E.u, 'wird', 'werden')} ${prU('zu', E.r)} (seltene Einheit).`,
        ok: E => evRawN() >= SELTEN.preis && !!evU(E.u),
        go: E => {
          evPayAny(SELTEN.preis);
          const u = evU(E.u);
          u.t = E.r;
          ewLog('heer', `${U[E.r].n}: seltene Einheit`);
          return `Nach Wochen harter Übung tragen sie ein neues Zeichen: ${U[E.r].n}.`;
        }
      },
      {
        n: 'Das Geheimnis lernen',
        d: E => `Der nächste Bau ${evU(E.u) && U[evU(E.u).t] ? prU('von', evU(E.u).t) : 'von diesem Regiment'} ab Güte ${SELTEN.tipQ} wird sicher selten.`,
        go: E => {
          S.rareTip = { t: evU(E.u) ? evU(E.u).t : '', r: E.r };
          ewLog('heer', `Nächster Bau ab Güte ${SELTEN.tipQ}: ${U[E.r].n}`);
          return 'Er zeigt euch, wie man den Stein liest. „Beim nächsten Mal wird es gelingen.“';
        }
      },
      { n: 'Ablehnen', d: () => 'Nichts geschieht.', go: () => 'Der Alte zuckt mit den Schultern und geht.' }
    ]
  },
  sRezept: {
    n: 'Das verbotene Rezeptbuch',
    when: 'any',
    w: SELTEN.w,
    need: X => X.rare.some(u => seltAbarten(u.t).length),
    why: () => 'Seltene Einheit im Heer',
    prep: (E, X) => {
      const u = evPickU(X.rare.filter(o => seltAbarten(o.t).length)),
        L = seltAbarten(u.t),
        [code, p] = L[rnd(L.length)];
      E.u = u.uid;
      E.a = code;
      E.p = p;
    },
    t: E => `In einer Ruine findet ihr ein Buch voller Zeichnungen. Eine Seite zeigt ${evDer(E.u, 'a')} – zusammen ${prU('mit', E.p)}. Darunter steht: ${U[E.a].n}.`,
    o: [
      { n: 'Dem Rezept folgen', d: E => `Ein Regiment ${U[E.p].n} in die Reserve – zusammen ${evU(E.u) ? prU('mit', evU(E.u).t) : 'mit dem Regiment'} ergibt es ${U[E.a].n}, die nächste Stufe ihres Strangs.`, go: E => `${evNeuSatz(E.p, 'schließt')} sich an. Jetzt fehlt nur noch die Hand des Alchemisten.` },
      { n: 'Das Buch verkaufen', d: () => '2 Rohstoffe der Güte 3.', go: () => `Ein Sammler zahlt gut: ${evGain(2, null, 3)}.` }
    ]
  }
});
/* Gelerntes Geheimnis: der nächste eigene Bau dieser Einheit ab Güte tipQ wird selten (die KI bleibt beim Würfel) */
{
  rareOf = huelle('rareOf', rareOf, function (weiter, t, q, units) {
    const T = S && S.rareTip;
    if (T && units === S.units && t === T.t && (q || 0) >= SELTEN.tipQ && U[T.r] && !units.some(u => u.t === T.r)) {
      S.rareTip = null;
      return T.r;
    }
    return weiter(t, q, units);
  });
}
hookOn('newRun', () => S && (S.rareTip = null));
