/* Autobattler · Klare Wirkungen der Ereignisse (Florens, 2.12., 19:45: „Es gibt zu viele Events mit −1 Mut etc. Die
   Auswirkungen lassen sich kaum spüren. Die Events müssen klare Auswirkungen auf dem Schlachtfeld haben, oder für die
   Auswahl der nächsten Schlachtfelder.“ Entschieden: neue Wirkungsarten, ±1-Werte fallen weg).

   Jede Wirkung gilt für die NÄCHSTE Schlacht (oder die nächste Kartenwahl) und ist dort zu sehen:
     wx      Wetter festlegen                                   (Wetteranzeige, Regen, Nebel, Sturm, Frost)
     terr    Gelände: Palisaden, Wald, Hügel, Sumpf vor einer Front (auf der Karte)
     out     Regimenter des Gegners fehlen                      (Gegnerliste, Feld)
     wnd     Regimenter beginnen angeschlagen (−x % LP)          (weniger Figuren, LP-Balken)
     calm    eigene Regimenter fliehen nicht                     (Schild am Regiment)
     fear    eigene Regimenter verbreiten Furcht
     big     große Werte für eine Gruppe (±3 Angriff, ±2 Rüstung, ±3 Initiative)
     merc    Söldner kämpfen eine Schlacht mit (Reserve, Schild „nur nächste Schlacht“)
     route   Kartenwahl: ein besonderer Ort, vier Felder, Weg in eine bestimmte Landschaft, in der Landschaft bleiben
   Für Karten: ewD.x(…) beschreibt (Text für d), ew.x(…) wirkt und gibt den Text der Wirkung zurück (für go); jede
   Wirkung schreibt sich ins Protokoll der Wahl (ewLog in 33-events) – das zweite Fenster zeigt sie.
   Neue Wirkung = ein Eintrag in EW: { k: Bereich, t: (…) → Text, go: (…) → Wirkung (gibt optional eigenen Text) }. */

const EWQ = { wnd: 35, big: 3 };
/* Gelände an einer Front: Lage im Rahmen (eigene Seite unten) als Anteile [x, Abstand vor der Front, Radius] */
const EWT = {
  fort: { n: 'Palisaden', k: 'X', at: [[0.3, 4, 4.5], [0.5, 4, 4.5], [0.7, 4, 4.5]] },
  wood: { n: 'Wald an den Flanken', k: 'W', at: [[0.12, 10, 9], [0.88, 10, 9]] },
  hill: { n: 'ein Hügel', k: 'H', at: [[0.5, 9, 10], [0.5, 9, 7]] },
  swamp: { n: 'Sumpf', k: 'M', at: [[0.32, 8, 7], [0.68, 8, 7]] },
  clear: { n: 'gerodeter Wald', k: 'C', at: [[0.25, 14, 16], [0.75, 14, 16], [0.5, 22, 16]] }
};
const ewSide = s => (s === 'foe' ? 'vor der feindlichen Front' : 'vor deiner Front');
const ewNames = L => {
  const N = [...new Set(L.filter(Boolean).map(u => U[u.t].n))];
  return N.length > 3 ? `${L.length} Regimenter` : N.join(', ') || 'niemand';
};
/* Verbform zur Liste: ein einzelnes Regiment mit Einzahl-Namen („Burgwache: beginnt …“), sonst Mehrzahl; mit
   eigenem Subjekt (who, z. B. „alle Regimenter“) immer Mehrzahl */
function ewV(L, who, ez, mz) {
  return !who && Array.isArray(L) && L.length === 1 && L[0] && U[L[0].t] && !uPl(L[0].t) ? ez : mz;
}
/* die stärksten Regimenter des Gegners – bevorzugt die, die zuletzt auf dem Feld standen */
function ewFoeTop(n) {
  const L = evFoe(),
    on = new Set(((S.opp && S.opp.army) || []).map(u => u.uid));
  return L.filter(u => !(u.ev && u.ev.out))
    .sort((a, b) => (on.has(b.uid) ? 1 : 0) - (on.has(a.uid) ? 1 : 0) || evVal(b) - evVal(a))
    .slice(0, n);
}
const EW = {
  wx: {
    k: 'feld',
    t: k => `Wetter in der nächsten Schlacht: <b>${WX[k].n}</b> (${WX[k].d})`,
    go: k => {
      if (!WX[k]) return;
      const old = S.wx;
      S.wx = k;
      /* Rundenmeldung nachziehen */
      const r = (t = '') => t.replace(`Wetter: ${WX[old].n} (${WX[old].d})`, `Wetter: ${WX[k].n} (${WX[k].d})`);
      S.msg0 = r(S.msg0);
    }
  },
  terr: {
    k: 'feld',
    t: (kind, side) => `<b>${EWT[kind].n}</b> ${ewSide(side)}`,
    go: (kind, side) => {
      const T = EWT[kind];
      if (!T || !S.map) return;
      S.map.mods = S.map.mods || [];
      withFrame(S.map, () => {
        /* Rahmen: eigene Front bei ZY, feindliche bei GH − ZY */
        for (const [fx, d, r] of T.at) {
          let x = GW * fx,
            y = side === 'foe' ? GH - ZY + d : ZY - d;
          if (LATF.on) [x, y] = toDisp(x, y);
          S.map.mods.push({ k: T.k, x: +x.toFixed(1), y: +y.toFixed(1), r });
        }
      });
    }
  },
  out: {
    k: 'feind',
    t: n => `${n > 1 ? `Die ${n} stärksten Regimenter` : 'Das stärkste Regiment'} des Gegners <b>fehlt in der Schlacht</b>`,
    go: n => {
      const L = ewFoeTop(n);
      /* mindestens ein Regiment bleibt ihm */
      if (evFoe().length - L.length < 1) L.pop();
      L.forEach(u => evAdd0(u, 'out', 1));
      return L.length ? `${ewNames(L)} des Gegners <b>${ewV(L, '', 'fehlt', 'fehlen')} in der Schlacht</b>` : 'Der Gegner hat niemanden, den er entbehren könnte.';
    }
  },
  wnd: {
    k: 'feind',
    t: (L, p = EWQ.wnd, who) => `${who || ewNames(L)}: <b>${ewV(L, who, 'beginnt', 'beginnen')} angeschlagen</b> (−${p} % LP)`,
    go: (L, p = EWQ.wnd) => {
      [...new Set(L)].filter(Boolean).forEach(u => evAdd0(u, 'wnd', p));
      return `${ewNames(L)}: <b>${ewV(L, '', 'beginnt', 'beginnen')} angeschlagen</b> (−${p} % LP)`;
    }
  },
  calm: {
    k: 'heer',
    t: (L, who) => `${who || ewNames(L)}: <b>${ewV(L, who, 'flieht', 'fliehen')} nicht</b> in der nächsten Schlacht`,
    go: L => (L.forEach(u => evAdd0(u, 'calm', 1)), `${ewNames(L)}: <b>${ewV(L, '', 'flieht', 'fliehen')} nicht</b> in der nächsten Schlacht`)
  },
  fear: {
    k: 'heer',
    t: (L, who) => `${who || ewNames(L)}: <b>${ewV(L, who, 'verbreitet', 'verbreiten')} Furcht</b> in der nächsten Schlacht`,
    go: L => (L.forEach(u => evAdd0(u, 'fear', 1)), `${ewNames(L)}: <b>${ewV(L, '', 'verbreitet', 'verbreiten')} Furcht</b> in der nächsten Schlacht`)
  },
  big: {
    k: 'heer',
    t: (L, st, v, who) => `${who || ewNames(L)}: <b>${v > 0 ? '+' : ''}${v}${EVTN[st]}</b> in der nächsten Schlacht`,
    go: (L, st, v) => {
      L = [...new Set(L)].filter(Boolean);
      L.forEach(u => evAdd0(u, st, v));
      return `${ewNames(L)}: <b>${v > 0 ? '+' : ''}${v}${EVTN[st]}</b> in der nächsten Schlacht`;
    }
  },
  merc: {
    k: 'heer',
    t: t => `<b>${evTN(t)}</b> ${U[t] && !uPl(t) ? 'kämpft' : 'kämpfen'} eine Schlacht für dich (Reserve – aufstellen!)`,
    go: t => {
      if (!U[t]) return;
      const u = mk(t);
      u.tmp = S.round;
      S.units.push(u);
    }
  },
  route: {
    k: 'karte',
    t: (kind, b) =>
      kind === 'site'
        ? 'Nächste Kartenwahl: <b>ein besonderer Ort</b> ist dabei'
        : kind === 'four'
          ? 'Nächste Kartenwahl: <b>vier Felder</b> statt drei'
          : kind === 'stay'
            ? `Nächste Kartenwahl: alle Felder <b>${prBio('in', bioOf(S.map ? S.map.i : 0), 'd')}</b>`
            : `Nächste Kartenwahl: ein Weg <b>${prBio('in', b, 'a')}</b>`,
    go: (kind, b) => {
      S.evRoute = S.evRoute || {};
      S.evRoute[kind] = kind === 'bio' ? b : 1;
    }
  }
};
/* ew.x(…): wirken; ewD.x(…): nur beschreiben */
const ew = {},
  ewD = {};
for (const id in EW) {
  ewD[id] = (...a) => EW[id].t(...a);
  ew[id] = (...a) => {
    const t = EW[id].go(...a);
    /* „Gegner“ oder „Heer“: wnd/big wirken auf beide Seiten – der Bereich folgt der Liste */
    let k = EW[id].k;
    if ((id === 'wnd' || id === 'big') && Array.isArray(a[0]) && a[0].length && !evFoe().includes(a[0][0])) k = 'heer';
    if (id === 'big' && Array.isArray(a[0]) && a[0].length && evFoe().includes(a[0][0])) k = 'feind';
    return ewLog(k, typeof t === 'string' ? t : EW[id].t(...a));
  };
}
/* Landschaft, die vom jetzigen Feld aus erreichbar ist (für „Weg nach …“) */
const ewNb = () => {
  const b = bioOf(S.map ? S.map.i : 0);
  return (BIOM[b] || BIOM['']).nb;
};
/* gute Söldner: einfache Einheit eines fremden Volks mit Rolle r (sonst irgendeine) */
const ewMercT = r => {
  const F = FK.filter(f => f !== S.fac);
  for (let i = 0; i < 6; i++) {
    const f = F[rnd(F.length)],
      t = evBasic(f, r) || evBasic(f);
    if (t) return t;
  }
  return evBasic(S.fac);
};

/* ── im Kampf: Wirkungen am Regiment (u.ev) ── */
EVB.push((u, b) => {
  const e = u.ev;
  if (!e) return;
  if (e.wnd) b.hp = Math.max(1, Math.round(b.max * (1 - Math.min(80, e.wnd) / 100)));
  if (e.calm) b.ld = 0;
  if (e.fear) b.fear = true;
});
/* fehlende Regimenter des Gegners: nicht auf dem Feld (eins bleibt immer) */
{
  aiSide = huelle('aiSide', aiSide, function (weiter, ai) {
    const B = weiter(ai);
    if (ai === S.opp && !S.mp) {
      const k = B.us.filter(u => !(u.ev && u.ev.out));
      if (k.length) B.us = k;
    }
    return B;
  });
}
/* Söldner gehen nach ihrer Schlacht (zu Beginn der nächsten Runde) */
hookOn('round', () => {
  if (!S || !S.units) return;
  const gone = S.units.filter(u => u.tmp && u.tmp < S.round);
  if (!gone.length) return;
  gone.forEach(u => {
    if (u.ch) S.chr.push(u.ch);
    Object.values(u.eq || {}).forEach(e => e && e.r && S.stash.push({ type: 'rel', r: e.r, q: e.q || 2 }));
  });
  S.units = S.units.filter(u => !gone.includes(u));
  S.msg = (S.msg || '') + ` Die Söldner (${ewNames(gone)}) ziehen weiter.`;
});
hookOn('newRun', () => {
  S.evRoute = null;
});
/* Schilder am Regiment */
UNITTAGS.push(u => {
  const e = u && u.ev,
    L = [];
  if (u && u.tmp) L.push('Söldner, nur nächste Schlacht');
  if (e && e.out) L.push('fehlt in der nächsten Schlacht');
  if (e && e.wnd) L.push(`beginnt angeschlagen (−${e.wnd} % LP)`);
  if (e && e.calm) L.push('flieht nicht');
  if (e && e.fear) L.push('verbreitet Furcht');
  return L.length ? ` <span class="tag evtag">${L.join(' · ')}</span>` : '';
});
/* Kartenwahl: Wünsche aus den Ereignissen (S.evRoute) – vier Felder, Landschaft, bleiben. Den besonderen Ort setzt
   33-sites2 (dort liegt die Quote). */
{
  mapRoute = huelle('mapRoute', mapRoute, function (weiter, cur, r, nb) {
    let out = weiter(cur, r, nb);
    const W = S && S.evRoute;
    if (!W) return out;
    const pool = mapPool(r, nb).filter(i => i !== cur && !out.includes(i)),
      b0 = bioOf(cur);
    if (W.stay) {
      const same = pool.filter(i => bioOf(i) === b0);
      out = out.map(i => (bioOf(i) === b0 || !same.length ? i : same.shift()));
    }
    if (W.bio && !out.some(i => bioOf(i) === W.bio)) {
      const L = pool.filter(i => bioOf(i) === W.bio);
      if (L.length) out[out.length - 1] = L[rnd(L.length)];
    }
    if (W.four) {
      const L = pool.filter(i => !out.includes(i) && bioDist(b0, bioOf(i)) <= 1);
      if (L.length) out.push(L[rnd(L.length)]);
    }
    return out;
  });
}
/* Auswahl für Karten: stärkste / schwächste n Regimenter einer Liste */
const ewTop = (L, n) => L.slice().sort((a, b) => evVal(b) - evVal(a)).slice(0, n),
  ewLow = (L, n) => L.slice().sort((a, b) => evVal(a) - evVal(b)).slice(0, n);
