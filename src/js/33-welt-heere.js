/* Autobattler · Lebende Welt – wandernde Heere (Doc: claude/lebende-welt.md, Baustein 1).
   Neutrale Heere (19-neutral.js, 33-neutral.js) stehen als Figuren auf der Weltkarte: S.welt.heere = [{ id, art, n, ort,
   ziel, st (Stufe 1–4), age }]. Je Takt ziehen sie einen Ort weiter über die Straßen (fzWege) zu ihrem Ziel; erreichen sie
   ein Dorf, plündern sie es und lagern dort WELTQ.rast Takte. Alle WELTQ.grow Takte ohne Kampf wird ein Heer eine Stufe stärker (+WELTQ.stX Wert je Stufe).
   Ab Schlacht WELTQ.from tauchen Heere auf (höchstens WELTQ.maxH), Art nach der Landschaft (NEUBIO).
   KAMPF: über die Kartenwahl (33-welt-wahl.js) oder den Hilferuf eines bedrohten Dorfs. Sieg: das Heer ist zerschlagen,
   das bedrohte Dorf befreit (dankt). Niederlage: das Heer wird stärker. Auch die Ereignisse der neutralen Heere
   (Überfall, Wegzoll …) holen ein passendes Heer der Karte, wenn eines in Reichweite ist. */
let WGRAPH = null;
const ortPos = i => [fzOrte()[i].x, fzOrte()[i].y],
  wGraph = () => {
    if (WGRAPH) return WGRAPH;
    const O = fzOrte(),
      G = O.map(() => []);
    for (const [a, b] of fzWege()) {
      const i = O.indexOf(a),
        j = O.indexOf(b);
      G[i].push(j);
      G[j].push(i);
    }
    return (WGRAPH = G);
  };
/* nächster Ort auf dem Weg von a nach z (Breitensuche); ohne Weg: der Nachbar, der z am nächsten liegt */
function heerSchritt(a, z) {
  if (a === z || z < 0) return a;
  const G = wGraph(),
    prev = { [a]: -1 },
    Q = [a];
  while (Q.length) {
    const x = Q.shift();
    if (x === z) break;
    for (const y of G[x]) if (!(y in prev)) (prev[y] = x), Q.push(y);
  }
  if (z in prev) {
    let x = z;
    while (prev[x] !== a) x = prev[x];
    return x;
  }
  const zp = ortPos(z);
  return G[a].slice().sort((p, q) => weltDist(ortPos(p), zp) - weltDist(ortPos(q), zp))[0] ?? a;
}
/* Ziel: das nächste Dorf, das nicht geplündert ist (Raubritter nehmen auch Burgen); Höhlen bleiben, wo sie sind */
function heerZiel(h) {
  if (h.hoehle) return -1;
  const p = ortPos(h.ort),
    belegt = new Set(S.welt.heere.filter(x => x !== h).map(x => x.ziel));
  let best = -1,
    bd = 1e9;
  fzOrte().forEach((o, i) => {
    const st = ortSt(i);
    if (i === h.ort || belegt.has(i) || (st && st.s === 'pl') || (o.t === 'burg' && h.art !== 'nk')) return;
    const d = weltDist(p, [o.x, o.y]) * (0.7 + fzHash(h.id, i) * 0.6);
    if (d < bd) (bd = d), (best = i);
  });
  return best;
}
/* neues Heer an Ort i; frei = auch über der Höchstzahl (Renegaten aus einem gefallenen Reich) */
function heerNeu(art, i, frei) {
  const W = S.welt;
  if (!W || !NEUF[art] || i < 0 || (!frei && W.heere.length >= WELTQ.maxH + 1)) return null;
  const used = new Set(W.heere.map(h => h.n)),
    L = NEUF[art].names.filter(n => !used.has(n)),
    h = { id: ++W.hid, art, n: (L.length ? L : NEUF[art].names)[rnd((L.length ? L : NEUF[art].names).length)], ort: i, ziel: -1, st: 1, age: 0 };
  h.ziel = heerZiel(h);
  W.heere.push(h);
  return h;
}
/* bedrohter Ort: das Ziel, wenn das Heer es mit dem nächsten Schritt erreicht */
const heerDroht = h => (h.ziel >= 0 && heerSchritt(h.ort, h.ziel) === h.ziel ? h.ziel : -1),
  heerReich = h => weltDist(weltPos(), ortPos(h.ort)) <= WELTQ.reach,
  /* das nächste Heer einer Art in Reichweite */
  heerNah = art =>
    (S.welt ? S.welt.heere : [])
      .filter(h => h.art === art && heerReich(h))
      .sort((a, b) => weltDist(weltPos(), ortPos(a.ort)) - weltDist(weltPos(), ortPos(b.ort)))[0] || null,
  heerTxt = h => `${h.n} (${NEUF[h.art].n}${h.hoehle ? ', in ihrer Höhle' : ''}${h.st > 1 ? `, Stufe ${h.st}` : ''})`;
/* Takt: ziehen, plündern, wachsen, neue Heere */
WELTH.takt.push(W => {
  if (S.round < WELTQ.from) return;
  for (const h of W.heere) {
    h.age++;
    if (h.age % WELTQ.grow === 0 && h.st < WELTQ.maxSt) h.st++;
    /* nach dem Plündern lagert das Heer (WELTQ.rast Takte) */
    if (h.hoehle) continue;
    if (h.rast > 0) {
      h.rast--;
      continue;
    }
    if (h.ziel < 0 || h.ziel === h.ort) h.ziel = heerZiel(h);
    h.ort = heerSchritt(h.ort, h.ziel);
    if (h.ort === h.ziel) {
      const st = ortSt(h.ort);
      if (!st || st.s !== 'pl') ortPluendern(h.ort, h.n);
      h.rast = WELTQ.rast;
      h.ziel = heerZiel(h);
    }
  }
  const want = Math.min(WELTQ.maxH, 1 + Math.floor((S.round - WELTQ.from) / 3)),
    P = weltPos();
  for (let t = 0; t < 12 && W.heere.length < want; t++) {
    /* in Sichtweite, aber nicht vor der Tür */
    const L = fzOrte()
      .map((o, i) => i)
      .filter(i => {
        const d = weltDist(P, ortPos(i));
        return d > 6 && d < WELTQ.reach * 1.3 && !W.heere.some(h => h.ort === i);
      });
    if (!L.length) break;
    const i = L[rnd(L.length)],
      h = heerNeu(wPick(NEUBIO[fzOrte()[i].k] || NEUBIO['']), i);
    if (h) weltNews(`⚔ Bei ${ortN(i)} ist ein neues Heer aufgetaucht: ${heerTxt(h)}.`);
  }
  for (const h of W.heere) {
    const z = heerDroht(h);
    if (z >= 0 && heerReich(h)) weltNews(`⚠ ${ortN(z)} ist bedroht durch ${heerTxt(h)}.`);
  }
});
/* Kampf gegen ein Heer der Karte: Stufe macht es stärker, es trägt seinen Namen */
{
  const ns0 = neuSwap;
  neuSwap = function (f) {
    const W = weltGet();
    let h = null;
    if (W) {
      if (W.fight && W.fight.r === S.round) h = W.heere.find(x => x.id === W.fight.h) || null;
      else if ((h = heerNah(f))) W.fight = { h: h.id, r: S.round, z: heerDroht(h) };
    }
    const g0 = NEUQ.grow;
    if (h) NEUQ.grow = g0 * (1 + WELTQ.stX * (h.st - 1));
    try {
      const A = ns0(f);
      if (h) {
        const alt = S.ename;
        A.n = h.n;
        A.wst = h.st;
        A.whoehle = !!h.hoehle;
        S.ename = `${h.n} · ${NEUF[f].n}${h.st > 1 ? ` (Stufe ${h.st})` : ''}`;
        S.msg0 = (S.msg0 || '').split(alt).join(S.ename);
        S.msg = (S.msg || '').split(alt).join(S.ename);
      }
      return A;
    } finally {
      NEUQ.grow = g0;
    }
  };
}
hookOn('battle', r => {
  const W = weltGet();
  if (!W || !r || !W.fight || W.fight.r !== S.round || !S.opp || !S.opp.neu) return;
  const F = W.fight,
    h = W.heere.find(x => x.id === F.h);
  W.fight = null;
  if (!h) return;
  if (r.out === 'win') {
    W.heere = W.heere.filter(x => x !== h);
    weltNews(`⚔ Sieg über ${h.n} – das Heer ist zerschlagen.`);
    const z = F.z != null && F.z >= 0 ? F.z : heerDroht(h);
    if (z >= 0) ortBefreien(z);
  } else {
    h.st = Math.min(WELTQ.maxSt, h.st + 1);
    weltNews(`⚔ Niederlage gegen ${h.n} – das Heer wird kühner (Stufe ${h.st}).`);
  }
});
/* Ereignis: ein Dorf in Reichweite ist bedroht */
const heerHilfe = () => {
  const W = S.welt;
  if (!W) return null;
  for (const h of W.heere) {
    const z = heerDroht(h);
    if (z >= 0 && heerReich(h) && fzOrte()[z].t === 'dorf') return { h, z };
  }
  return null;
};
EVT.weltHilfe = {
  n: 'Hilferuf',
  when: 'any',
  ok: () => !!weltGet() && !S.neuOpp && S.round >= NEUQ.from && !!heerHilfe(),
  t: () => {
    const H = heerHilfe();
    return H ? `Boten aus ${ortN(H.z)} erreichen das Lager: Ihr Dorf ist bedroht durch ${heerTxt(H.h)}.` : 'Boten erreichen das Lager.';
  },
  o: [
    {
      n: 'Zu Hilfe eilen',
      d: () => 'Das Heer ist dein Gegner in dieser Runde (statt des geplanten). Sieg: das Dorf ist gerettet und dankt, dazu zusätzliche Beute.',
      go: () => {
        const H = heerHilfe();
        if (!H) return 'Die Boten waren zu spät.';
        S.welt.fight = { h: H.h.id, r: S.round, z: H.z };
        return neuFight(H.h.art);
      }
    },
    {
      n: 'Nicht eingreifen',
      d: () => {
        const H = heerHilfe();
        return H ? `${ortN(H.z)} wird wohl geplündert.` : 'Das Dorf bleibt sich selbst überlassen.';
      },
      go: () => 'Die Boten ziehen enttäuscht ab.'
    }
  ]
};
