/* Autobattler · Aufklärung entscheidet, wer zuerst aufstellt (Florens, 12.12., 16:48: „Beim Aufstellen stellt immer eine
   Seite zuerst auf. Abhängig von verschiedenen Faktoren … Dadurch sieht man die Aufstellung des Feindes und kann darauf
   reagieren.“; 16:51: „Wie vorgeschlagen, aber Kundschafter müssen klar gekennzeichnet werden“). Doc:
   claude/aufstell-reihe.md.

   Jede Seite hat einen Aufklärungswert aus ihrem ganzen Heer (nicht nur dem Feld – die Reihenfolge steht vor dem
   Aufstellen fest):
     Kundschafter (Merkmal recon, isScout)   je AUFK.kund, höchstens AUFK.kundMax (Nebel: je AUFK.kundNebel)
     schnelle leichte Reiter / Flieger        je AUFK.schnell, höchstens AUFK.schnellMax
     bester Charakter                         + sein Rang (CHR.rk, 1–3; General 3)
     Ereignisse vor der Schlacht              S.evAufk (ew.aufk, inhalt/ereignisse/33-ev-aufklaerung.js)
   Höherer Wert stellt als ZWEITER auf und sieht die feindliche Aufstellung. Gleichstand: Münze, fest je Schlacht
   (Runde und Karte) – Neuladen ändert nichts, Server und Browser werfen gleich.
   Kein DOM: läuft auch auf dem Mehrspieler-Server (35-mpcore.js). Schalter AUFK.on = 0 → wie vorher (Feind verdeckt,
   KI stellt vor dir auf und antwortet nicht). */
const AUFK = { on: 1, kund: 2, kundMax: 6, kundNebel: 1, schnell: 1, schnellMax: 2, max: 20 };

/* schnell genug zum Aufklären: leichte Reiterei (ohne Fernwaffe zählt sie als Reiter) und Flieger */
const aufkSchnell = t => !!U[t] && !U[t].king && !isScout(t) && (ROLE[t] === 'leicht' || ROLE[t] === 'flieger' || U[t].cls === 'fly');

/* Wert einer Seite: us = Regimenter (ganzes Heer), chr = Charaktere ohne Regiment, ev = Bonus aus Ereignissen, wx = Wetter.
   Gibt { v, teile: [[Text, Zahl]] } zurück – teile erklärt den Wert in der Oberfläche. */
function aufkWert(us, chr, ev, wx) {
  const L = (us || []).filter(u => u && U[u.t] && !isK(u)),
    nK = L.filter(u => isScout(u.t)).length,
    nS = L.filter(u => aufkSchnell(u.t)).length,
    nebel = wx === 'nebel',
    teile = [];
  if (nK) teile.push([`Kundschafter${nebel ? ' im Nebel' : ''}`, Math.min(AUFK.kundMax, nK * (nebel ? AUFK.kundNebel : AUFK.kund))]);
  if (nS) teile.push(['Reiter/Flieger', Math.min(AUFK.schnellMax, nS * AUFK.schnell)]);
  const C = [...L.filter(u => u.ch).map(u => u.ch), ...(chr || [])].filter(c => c && CHR[c.c]),
    best = C.sort((a, b) => (CHR[b.c].rk || 0) - (CHR[a.c].rk || 0))[0];
  if (best && CHR[best.c].rk) teile.push([CHR[best.c].gen ? 'General' : 'Anführer', CHR[best.c].rk]);
  if (ev) teile.push(['Ereignis', ev]);
  const v = Math.max(0, Math.min(AUFK.max, teile.reduce((a, x) => a + x[1], 0)));
  return { v, teile };
}
/* Münze bei Gleichstand: true = Seite 0 (Heim/Spieler) stellt zuerst auf. Fest je Runde und Karte. */
function aufkMuenze(r, mi) {
  let h = ((r | 0) * 2654435761 + (mi | 0) * 40503 + 0x9e37) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) & 1) === 0;
}
/* Wer stellt zuerst auf? a = Wert Seite 0, b = Wert Seite 1 → true: Seite 0 zuerst (sieht nichts) */
const aufkErster0 = (a, b, r, mi) => (a !== b ? a < b : aufkMuenze(r, mi));

/* Einzelspiel und Mehrspieler gegen KI: Werte beider Seiten und die Reihenfolge */
function aufkSpieler() {
  return aufkWert(S.units || [], S.chr || [], S.evAufk || 0, S.wx);
}
function aufkKI(ai, wx) {
  return aufkWert(ai && (ai.army || ai.units), ai && ai.chr, 0, wx === undefined ? S.wx : wx);
}
/* { ich, feind, ichZuerst } oder null (Regel aus, kein Gegner) */
function aufkLage() {
  if (!AUFK.on || !S || !S.opp) return null;
  const ich = aufkSpieler();
  /* Mensch gegen Mensch: der Server entscheidet (er kennt den Wert des anderen) – siehe 46-mp-aufstellung.js */
  if (S.mp && S.opp.human) return typeof mpAufkLage === 'function' ? mpAufkLage(ich) : null;
  const feind = aufkKI(S.opp);
  return { ich, feind, ichZuerst: aufkErster0(ich.v, feind.v, S.round, S.map ? S.map.i : 0) };
}

/* Sichtlinien beim Aufstellen (Florens, 12.12., 19:09: „Man sieht den Feind nur über Sichtlinie aufgestellter
   Einheiten“): welche Regimenter der anderen Seite sieht Seite s mit ihren aufgestellten Regimentern? Gerechnet wie
   im ersten Takt der Schlacht (computeV: Sichtlinien 21-sichtlinien.js mit Hügeln, Wald, Dorf, Regimentern, Verstecken,
   Nebel). eigene/andere: Einheiten mit pos (absolute Lage, Seite 0 unten). Gibt die uids der gesehenen zurück.
   Berührt den Zustand der Schlacht nicht (CTX und Regiment-Nummern werden zurückgesetzt). */
function aufkSicht(eigene, andere, m, wx, s) {
  if (m && isLat(m) && !LATF.on) return withFrame(m, () => aufkSicht(eigene, andere, m, wx, s));
  const alt = CTX,
    b0 = bid,
    zu = (L, side) =>
      (L || [])
        .filter(u => u && u.pos && U[u.t])
        .map(u => Object.assign(bu(u, side, null), { uid: u.uid }));
  try {
    CTX = simCtx(m, wx || 'klar', {});
    const us = [...zu(eigene, s), ...zu(andere, 1 - s)];
    CTX.us = us;
    computeV(us);
    return new Set(us.filter(o => o.side !== s && CTX.V[s].has(o.id)).map(o => o.uid));
  } finally {
    CTX = alt;
    bid = b0;
  }
}
