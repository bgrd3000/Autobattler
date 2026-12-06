/* Autobattler · Rufe in der Schlacht (Florens, 3.12., 05:08 – Vorschlag 4 der zweiten Runde). Doc: claude/reaktionen-2.md
   Während der Wiedergabe rufen Regimenter etwas – kurze Sprechblasen über dem Feld (eigene unten, Gegner oben):
   Ansturm, erstes Blut, Feinde brechen, Flucht und Sammeln, ein Anführer fällt; Regimenter mit Namen (Taten, Ruhm)
   rufen mit Namen, Fliehende mit Schande murren, der feindliche General höhnt, wenn er ein Regiment mit Namen
   vernichtet. Gegen den General einer Blutfehde (33-fehde.js) ruft das Heer zu Beginn nach Rache.
   - Ausgerechnet wird alles einmal nach der Schlacht (Haken 'battle', vor der Wiedergabe) aus den Bildern
     (r.frames, Ereignisse e.k/e.kill/e.charge) und dem Bericht (r.rep: bid = Nummer in der Schlacht → Regiment):
     S.rufe = [{ fi, side, who, t }]. Höchstens RFQ.max Rufe je Schlacht, mindestens RFQ.gap Sekunden Abstand;
     wichtigere Anlässe (RFT[k].pr) gehen vor.
   - Angezeigt im Haken 'fx' (jedes neue Bild der Wiedergabe), Element #rufQ.
   Neuer Anlass: Eintrag in RFT und eine Zeile in rfCands. */

const RFQ = { max: 6, gap: 5, t0: 1, foeT0: 7 };
/* Anlässe: pr = Vorrang, L = Sätze (n = Name des Rufers oder Ziels) */
const RFT = {
  rache: { pr: 9, L: [n => `${gross(prUN('für', n, 'a', 1))}! Rache!`, n => `Denkt ${prUN('an', n, 'a', 1)}!`] },
  chfoe: { pr: 8, L: [() => 'Ihr Anführer liegt im Staub!', () => 'Ihr General ist gefallen!'] },
  brk: { pr: 7, L: [() => 'Sie brechen! Hinterher!', () => 'Seht, wie sie laufen!'] },
  chme: { pr: 7, L: [n => `${n} ist gefallen!`, n => `Nein – ${n}!`] },
  hohn: { pr: 6, L: [n => `Seht ${uNameFall(n, 'a', 1)} im Staub!`, n => `So viel ${prUN('zu', n, 'd', 1)}.`] },
  first: { pr: 5, L: [() => 'Erstes Blut!', () => 'Der erste fällt!'] },
  schande: { pr: 5, L: [() => 'Nicht schon wieder …', () => 'Wir sind verflucht!'] },
  halt: { pr: 5, L: [() => 'Wir weichen nicht!', () => 'Hier stehen wir!'] },
  kill: { pr: 4, L: [() => 'Wieder einer!', () => 'Der nächste!'] },
  rally: { pr: 3, L: [() => 'Zurück in die Reihen!', () => 'Sammeln! Sammeln!'] },
  flee: { pr: 3, L: [() => 'Rückzug! Rettet euch!', () => 'Wir können nicht halten!'] },
  charge: { pr: 2, L: [() => 'Ansturm!', () => 'Lanzen nieder!', () => 'Für das Banner!'] },
  cry: { pr: 1, L: [] } /* Schlachtruf des eigenen Volks (FOEV[S.fac].taunt, 33-foe-rede.js) */
};
const rfSay = (k, n) => {
  if (k === 'cry') {
    const V = typeof foeVoice === 'function' ? foeVoice(S.fac).taunt : ['Vorwärts!'];
    return V[rnd(V.length)];
  }
  const L = RFT[k].L;
  return L[rnd(L.length)](n || '');
};
/* Anlässe aus den Bildern der Schlacht */
function rfCands(r) {
  const F = r.frames || [],
    mine = new Map(),
    C = [],
    gn = S.opp && S.opp.gn ? S.opp.gn : '',
    /* Stand der Blutfehde vor dieser Schlacht (33-fehde.js schreibt sie im selben Haken schon fort) */
    feh = S.rfFeh || null;
  (r.rep || []).forEach(o => {
    if (o.side !== 0 || o.bid == null || o.id == null) return;
    const u = S.units.find(x => x.uid === o.id);
    /* Namen von vor dieser Schlacht (Taten aus dieser Schlacht zählen erst ab der nächsten) */
    if (u) mine.set(o.bid, { u, n: u.tat && u.tat.r !== S.round ? u.tat.n : u.gn || '', named: !!((u.tat && u.tat.r !== S.round) || u.gn) });
  });
  const who = id => {
      const m = mine.get(id);
      return m ? (m.named ? m.n : U[m.u.t].n) : '';
    },
    add = (k, i, side, w, n) => C.push({ k, fi: i, t: F[i].t, side, who: w, txt: rfSay(k, n), pr: RFT[k].pr });
  let first = false,
    fled = 0;
  const lastU = [...mine.entries()].find(([, m]) => m.u.tat && m.u.tat.k === 'last' && m.u.tat.r !== S.round);
  /* Beginn: Rache oder Schlachtruf */
  const i0 = F.findIndex(f => f.t >= RFQ.t0);
  if (i0 >= 0) {
    const named = [...mine.values()].find(m => m.named);
    if (feh) add('rache', i0, 0, named ? named.n : 'Dein Heer', feh.fall[feh.fall.length - 1].n);
    else add('cry', i0, 0, named ? named.n : 'Dein Heer');
  }
  F.forEach((f, i) => {
    for (const e of f.ev || []) {
      if (e.kill && e.side === 0) {
        const m = mine.get(e.id);
        if (!first) {
          first = true;
          add('first', i, 0, who(e.id) || 'Dein Heer');
        } else if (m && m.named) add('kill', i, 0, m.n);
      }
      if (e.kill && e.side === 1 && gn && f.t >= RFQ.foeT0) {
        const m = mine.get(e.tid);
        if (m && m.named) add('hohn', i, 1, gn, regBare(m.n));
      }
      if (e.charge && e.side === 0 && mine.has(e.id)) add('charge', i, 0, who(e.id));
      if (e.k === 'flee' && e.side === 0) {
        fled++;
        const m = mine.get(e.id);
        if (m && m.u.sham) add('schande', i, 0, who(e.id));
        else if (m) add('flee', i, 0, who(e.id));
        if (lastU && lastU[0] !== e.id && fled >= 2) add('halt', i, 0, lastU[1].n);
      }
      if (e.k === 'rally' && e.side === 0 && mine.has(e.id)) add('rally', i, 0, who(e.id));
      if (e.k === 'brk' && e.side === 1) add('brk', i, 0, 'Dein Heer');
      if (e.k === 'chfall') {
        const c = e.c && CHR[e.c] ? CHR[e.c] : null;
        if (e.side === 1 && c && c.gen) add('chfoe', i, 0, 'Dein Heer');
        if (e.side === 0 && c && c.hero) add('chme', i, 0, who(e.id) || 'Dein Heer', c.n.split(' ')[0]);
      }
    }
  });
  return C;
}
/* Auswahl: wichtige zuerst, Abstand halten */
function rfPlan(r) {
  const C = rfCands(r).sort((a, b) => b.pr - a.pr || a.t - b.t),
    P = [];
  for (const c of C) {
    if (P.length >= RFQ.max) break;
    if (c.side === 1 && c.t < RFQ.foeT0) continue;
    if (P.some(p => Math.abs(p.t - c.t) < RFQ.gap)) continue;
    P.push(c);
  }
  return P.sort((a, b) => a.fi - b.fi).map(({ fi, side, who, txt, k }) => ({ fi, side, who, t: txt, k }));
}
hookOn('battle', r => {
  if (!S || mpOff('rufe') || !S.fac || !r || !r.frames) return;
  S.rufe = rfPlan(r);
});
{
  fight = huelle('fight', fight, function (weiter) {
    const F = typeof fehNow === 'function' ? fehNow() : null;
    if (S && !mpOff('rufe')) S.rfFeh = F ? { ...F, fall: F.fall.slice() } : null;
    return weiter.apply(this, arguments);
  });
}
hookOn('newRun', () => {
  S.rufe = [];
});
/* Wiedergabe: Sprechblase zum passenden Bild */
hookOn('fx', () => {
  if (!S || !S.rufe || !S.rufe.length || S.phase !== 'battle' || typeof document === 'undefined' || !document.getElementById) return;
  const R = S.rufe.find(x => x.fi === S.fi);
  if (!R) return;
  let Q = document.getElementById('rufQ');
  if (!Q) {
    const host = document.getElementById('board');
    if (!host || !host.parentNode || !document.createElement) return;
    Q = document.createElement('div');
    Q.id = 'rufQ';
    host.parentNode.insertBefore(Q, host);
  }
  const B = document.getElementById('board'),
    rc = B && B.getBoundingClientRect ? B.getBoundingClientRect() : null;
  if (rc && rc.height) Q.style.top = `${Math.max(8, Math.round(R.side ? rc.top + 10 : rc.bottom - 64))}px`;
  /* Animation neu starten */
  Q.className = '';
  void Q.offsetWidth;
  Q.className = `on ${R.side ? 'foe' : 'me'}`;
  Q.innerHTML = `<b>${R.who}:</b> „${R.t}“`;
});
REAKX.push(
  () =>
    `<b>Rufe in der Schlacht:</b> Während der Schlacht rufen deine Regimenter – beim Ansturm, beim ersten Blut, wenn der Feind bricht oder sie selbst fliehen. Regimenter mit Namen rufen mit Namen, und der feindliche General höhnt, wenn er eines von ihnen vernichtet.`
);
