/* Autobattler · Kluger Feldherr (Florens, 12.12.: „Heere sollen besser aufeinander reagieren, Generäle schlauer
   ihre Einheiten einsetzen“; Doc claude/general-ki.md)
   plan() in 22-command.js verteilt Aufgaben nach Strategie und Rolle. Dieser Baustein legt danach den Blick des
   Generals auf die Lage – nur auf Feinde, die seine Seite sieht (CTX.V):
   1. Reserve: Bei genug Fußvolk bleibt ein Regiment (ab GKI.res[1] zwei) hinter der Mitte zurück ('res').
   2. Krise: Ein eigenes Regiment ist im Nahkampf gebunden und unterliegt (wenig Leben oder Feind deutlich stärker)
      → die Reserve, sonst ein freier Nachbar, fällt dem Gegner in die Flanke ('hilf').
   3. Entscheidung: Dauert der Nahkampf schon GKI.spaet s, wirft der General die Reserve in das größte Gefecht
      ('hilf', in die Flanke des Feindes, an dem die meisten eigenen Kräfte hängen).
   4. Drohung: Feindliche Reiterei, Ungeheuer oder Flieger halten frei auf eigene Schützen, Geschütze oder Heiler zu
      → ein freies Regiment (Speere zuerst) stellt sich dazwischen ('abw').
   5. Im Feuer unterlegen: Schießt der Feind deutlich stärker (GKI.feuer), heben die Befehle zu Halten und Abwarten
      sich auf – wer steht, wird nur abgeschossen ('line').
   7. Paarung (Warhammer: wer steht wem gegenüber): Vor dem Zusammenstoß verlegt der General die Spuren seines Fußvolks
      (u.lx, 23-lines.js), damit starke Blöcke auf schwache treffen, schwache nicht auf die Elite des Feindes laufen und
      zwei auf einen gehen, wo es sich lohnt. Reihenfolge von links nach rechts bleibt (niemand kreuzt), seitwärts
      höchstens GKI.paarMax Schritt. Kräfteverhältnis aus Angriff, Rüstung, Tempo der Schläge und Leben (gkiDuell).
   6. Schneller nachsteuern: Alle GKI.blick s prüft der General Krisen und Drohungen; ist etwas neu, plant er nach
      kurzer Bedenkzeit (GKI.denk, je Stufe schneller) neu statt erst zur nächsten Runde.
   Befehle laufen wie alle anderen über die Befehlskette (befWeg) und brauchen Zeit.
   GKI.on = 0: alles wie vorher – bitgleich. GKI.seite[s] = 0 schaltet eine Seite ab (Vergleich: tools/feldherr.js).
   Test: t_feldherr. */
const GKI = {
  on: 1,
  seite: [1, 1],
  /* Reserve: ab so vielen Nahkampf-Regimentern eins, ab dem zweiten Wert zwei; nicht bei diesen Strategien */
  res: [5, 9],
  resNie: ['sturm'],
  /* Reserve bleibt so weit hinter der eigenen Front */
  resAbst: 14,
  /* Krise: gebundenes Regiment mit weniger als diesem Anteil Leben – oder Feind im Kontakt so viel stärker */
  krise: 0.5,
  ueber: 1.4,
  /* Reserve spätestens so lange nach dem ersten Nahkampf einsetzen */
  spaet: 22,
  /* Helfer: freie Regimenter höchstens so weit von der Krise; je Krise höchstens so viele Helfer */
  hilfR: 34,
  hilfN: 1,
  /* ein Nachbar hilft nur, wenn vor ihm so weit kein Feind steht (sonst reißt er ein Loch in die eigene Linie) */
  hilfFrei: 20,
  /* Drohung: Feind so nah an einem weichen Ziel; Abfänger höchstens so weit davon */
  drohR: 34,
  abwR: 40,
  /* Abfänger braucht mindestens diesen Anteil der Kampfkraft des Feindes */
  abwKraft: 0.8,
  /* Feuer: Fernkampfstärke des Feindes mehr als dieses Vielfache der eigenen */
  feuer: 1.6,
  /* Paarung: Spuren des Fußvolks so legen, dass starke Blöcke auf schwache treffen (bis zu paar Schritt seitwärts);
     Wert eines Gefechts = ln(Kräfteverhältnis), begrenzt auf paarW; ungedeckter Feind kostet paarOffen, Seitwärts je
     Schritt paarWeg; höchstens paarN eigene auf einen Feind */
  paar: 1,
  paarMax: 30,
  paarW: [-1.2, 0.8],
  paarOffen: 0.3,
  paarWeg: 0.02,
  paarN: 2,
  /* nur Regimenter, vor denen noch kein Feind näher als so viele Schritt steht */
  paarNah: 24,
  /* Lage prüfen alle blick s; Bedenkzeit bis zum neuen Plan: denk[0] − denk[1] × Stufe (mindestens 0,2 s) */
  blick: 0.5,
  denk: [0.9, 0.2]
};
/* neue Aufgaben in Seitenleiste und Vorschau */
Object.assign(TASKN, { res: 'Reserve', hilf: 'Eilt zu Hilfe', abw: 'Fängt ab' });
Object.assign(TASKG, { res: ['◇', 'h'], hilf: ['↷', 'f'], abw: ['■', 'a'] });

const gkiAn = s => GKI.on && GKI.seite[s] && CTX && CTX.cmd && CTX.cmd[s];
/* Aufgaben, die der General umwidmen darf (Volksstrategien, Reiterei, Schützen behalten ihre) */
const GKI_FREI = ['line', 'pike', 'hold', 'wait', 'slow', 'brk', 'guard', 'res'];
const gkiNah = o => ['line', 'stoss', 'wall', 'pike', 'mon'].includes(kindOf(o));
const gkiWeich = o => (isRanged(o.t) && !UB(o).king) || kindOf(o) === 'heil';
/* Feinde im Nahkampf mit o */
const gkiGegner = (o, foes) => foes.filter(f => gapAB(o, f) <= 1.5);
/* frei = nicht gebunden, kein Feind dicht vor der Nase */
const gkiFrei = (o, foes, d) => !o.pin && !o.flee && !foes.some(f => gapAB(o, f) <= (d || 10));
const gkiFern = L => L.filter(o => isRanged(o.t) && !UB(o).king && roleOf(o) !== 'line').reduce((a, o) => a + o.hp * (o.atk || 1), 0);

/* Reserve wählen */
function gkiReserve(own, s, fu) {
  const st = (CTX.form && CTX.form[s]) || 'linie';
  if (GKI.resNie.includes(st)) return [];
  const m = own.filter(o => gkiNah(o) && o.ord === 'auto' && o.task && GKI_FREI.includes(o.task.k));
  const n = m.length >= GKI.res[1] ? 2 : m.length >= GKI.res[0] ? 1 : 0;
  if (!n) return [];
  const cx = m.reduce((a, o) => a + o.x, 0) / m.length,
    hinten = o => (s ? -o.y : o.y),
    /* hinten, in der Mitte und nah beim Befehlshaber (dann kommt der Einsatzbefehl schnell an) */
    wert = o => hinten(o) - 0.4 * Math.abs(o.x - cx) - (fu ? 0.3 * dist(o, fu) : 0);
  return m
    .slice()
    .sort((a, b) => wert(b) - wert(a) || a.id - b.id)
    .slice(0, n)
    .map(o => o.id);
}
/* Krisen: eigene Regimenter, die im Nahkampf unterliegen – [{ a, f, w }] (f = stärkster Gegner, w = Gewicht) */
function gkiKrisen(own, foes) {
  const L = [];
  for (const a of own) {
    if (!a.pin) continue;
    const g = gkiGegner(a, foes);
    if (!g.length) continue;
    const pf = g.reduce((x, f) => x + powerOf(f), 0),
      pa = powerOf(a) || 1;
    if (a.hp / a.max < GKI.krise || pf > pa * GKI.ueber)
      L.push({ a, f: g.slice().sort((p, q) => powerOf(q) - powerOf(p) || p.id - q.id)[0], w: pf / pa + (1 - a.hp / a.max) });
  }
  return L.sort((p, q) => q.w - p.w || p.a.id - q.a.id);
}
/* Schwerpunkt: der Feind, an dem die meisten eigenen Kräfte hängen (dort fällt die Entscheidung) */
function gkiSchwerpunkt(own, foes) {
  let best = null,
    bw = 0;
  for (const f of foes) {
    if (!f.pin || f.flee) continue;
    const w = gkiGegner(f, own).reduce((a, o) => a + powerOf(o), 0) + powerOf(f) * 0.5;
    if (w > bw) (bw = w), (best = f);
  }
  return best;
}
/* Drohungen: schnelle Feinde frei auf dem Weg zu weichen eigenen Zielen – [{ z, f }] */
function gkiDrohungen(own, foes) {
  const weich = own.filter(gkiWeich),
    L = [];
  for (const f of foes) {
    if (f.pin || f.flee || isRanged(f.t)) continue;
    const r = roleOf(f);
    if (r !== 'cav' && r !== 'mon') continue;
    const z = weich.filter(o => dist(o, f) <= GKI.drohR).sort((p, q) => dist(p, f) - dist(q, f))[0];
    if (!z) continue;
    /* steht schon ein eigener Nahkämpfer dazwischen oder dran, ist es keine Drohung */
    if (own.some(o => gkiNah(o) && o !== z && dist(o, f) < Math.min(12, dist(z, f)))) continue;
    L.push({ z, f });
  }
  return L;
}
/* Kräfteverhältnis im Zweikampf: Zeit, bis f die Regimenter L besiegt, geteilt durch die Zeit, bis L f besiegen
   (> 1 = L gewinnt). Schaden je Schlag wie hitDamage (mindestens die Hälfte), Takt wie actGoal (Initiative). */
const gkiTakt = o => (1.2 + (8 - effIni(o)) * 0.15) * (1 - Math.min(0.5, UB(o).haste || 0));
const gkiSchlag = (a, d) => Math.max(Math.ceil(a.atk / 2), a.atk - (d.arm || 0)) / gkiTakt(a);
function gkiDuell(L, f) {
  const aus = L.reduce((x, o) => x + gkiSchlag(o, f), 0) * (L.length > 1 ? 1 + Math.max(0.25, TAKT.ueber) * (L.length - 1) : 1),
    ein = gkiSchlag(f, L[0]);
  return (L.reduce((x, o) => x + o.hp, 0) / L.length / Math.max(0.1, ein)) / (f.hp / Math.max(0.1, aus));
}
/* Paarung der Spuren: monotone Zuordnung eigener Blöcke (links → rechts) zu feindlichen Blöcken, dynamische Programmierung.
   Ein Feind darf ungedeckt bleiben, ein eigener Block nur am Flügel außerhalb der feindlichen Front (behält seine Spur);
   je Feind höchstens GKI.paarN eigene. Geht es nicht auf (mehr eigene, als hineinpassen), bleibt alles, wie es ist. */
function gkiPaarung(own, foes) {
  if (!GKI.paar || !LANE.on) return;
  const vorn = o => foes.some(f => gapAB(o, f) <= GKI.paarNah);
  const L = own.filter(o => laneUnit(o) && o.ord === 'auto' && o.inCmd && o.task && !o.pin && o.lx != null && !vorn(o) && !['res', 'hilf', 'abw'].includes(o.task.k)).sort((a, b) => a.lx - b.lx || a.id - b.id),
    E = foes.filter(f => !isRanged(f.t) && roleOf(f) !== 'cav' && !f.flee && !f.sg).sort((a, b) => a.x - b.x || a.id - b.id);
  const n = L.length,
    m = E.length;
  if (n < 2 || !m) return;
  const W = r => Math.max(GKI.paarW[0], Math.min(GKI.paarW[1], Math.log(Math.max(1e-3, r)))),
    weg = (o, x) => Math.abs(x - o.lx),
    lage = (B, f) => B.map((o, k) => f.x + (k - (B.length - 1) / 2) * (o.w + 1)),
    aussen = o => o.lx < E[0].x - E[0].w / 2 || o.lx > E[m - 1].x + E[m - 1].w / 2;
  /* f[j][i]: bester Wert mit den ersten j Feinden und den ersten i eigenen; z = Rückweg */
  const f = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(-1e9)),
    z = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(null));
  f[0][0] = 0;
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const v = f[j][i];
      if (v <= -1e9) continue;
      const tr = (jj, ii, w, how) => {
        if (w > f[jj][ii] + 1e-9) (f[jj][ii] = w), (z[jj][ii] = { j, i, how });
      };
      /* eigener Block bleibt in seiner Spur – nur am Flügel, wo ihm kein Feind gegenübersteht (er umfasst dann) */
      if (i < n && aussen(L[i])) tr(j, i + 1, v, 0);
      if (j < m) {
        /* Feind bleibt ungedeckt */
        tr(j + 1, i, v - GKI.paarOffen, -1);
        for (let b = 1; b <= GKI.paarN && i + b <= n; b++) {
          const B = L.slice(i, i + b),
            xs = lage(B, E[j]);
          if (B.some((o, k) => weg(o, xs[k]) > GKI.paarMax)) continue;
          tr(j + 1, i + b, v + W(gkiDuell(B, E[j])) - GKI.paarWeg * B.reduce((a, o, k) => a + weg(o, xs[k]), 0), b);
        }
      }
    }
  /* Rückweg: neue Spuren */
  if (f[m][n] <= -1e9) return;
  let j = m,
    i = n;
  while (j > 0 || i > 0) {
    const st = z[j][i];
    if (!st) break;
    if (st.how > 0) {
      const B = L.slice(st.i, st.i + st.how),
        xs = lage(B, E[st.j]);
      B.forEach((o, k) => (o.lx = Math.max(o.w / 2 + 1, Math.min(GW - o.w / 2 - 1, xs[k]))));
    }
    (j = st.j), (i = st.i);
  }
}
/* Aufgabe setzen wie plan(): gleiche Aufgabe gilt sofort weiter, neue braucht den Weg über die Befehlskette */
function gkiSetze(u, k, tg, vor, fu, cms, us) {
  const prev = vor.get(u.id),
    same = prev && prev.k === k,
    weg = befWeg(fu, cms, u, us);
  u.task = { k, tid: tg.id, at: same ? prev.at : CTX.t + weg.dt, t0: same ? prev.t0 : CTX.t, via: weg.via };
  u.tkLast = null;
}
/* Der Blick auf die Lage nach dem Plan */
function gkiLage(us, s, vor) {
  const C = CTX.cmd[s],
    G = C.gk || (C.gk = { res: null, ein: new Map(), kontakt: null }),
    V = CTX.V[s],
    cms = commanders(us, s),
    fu = BEFK.on ? befFuehrer(us, s, cms) : cms.find(c => c.gen),
    foes = us.filter(o => o.hp > 0 && o.side !== s && V.has(o.id) && !U[o.t].king),
    own = us.filter(o => o.hp > 0 && o.side === s && !U[o.t].king && !o.flee);
  if (!fu || !foes.length) return;
  const mein = o => o.ord === 'auto' && o.inCmd && o.task;
  if (G.res == null) G.res = gkiReserve(own, s, fu);
  G.res = G.res.filter(id => own.some(o => o.id === id));
  /* laufende Einsätze: gelten, solange das Ziel steht und (bei Hilfe) noch kämpft */
  for (const [id, e] of G.ein) {
    const u = own.find(o => o.id === id),
      f = foes.find(o => o.id === e.tid);
    if (!u || !f || f.flee || (e.k === 'abw' && dist(f, u) > GKI.abwR * 1.5)) G.ein.delete(id);
  }
  const frei = o => mein(o) && !G.ein.has(o.id) && GKI_FREI.includes(o.task.k) && gkiFrei(o, foes);
  const setz = (u, k, f) => {
    G.ein.set(u.id, { k, tid: f.id });
    G.res = G.res.filter(id => id !== u.id);
  };
  /* 4. Drohungen zuerst – Schützen und Geschütze sind schnell verloren */
  for (const { z, f } of gkiDrohungen(own, foes)) {
    if ([...G.ein.values()].some(e => e.k === 'abw' && e.tid === f.id)) continue;
    /* nur wer dem Feind gewachsen ist – einzeln verheizte Regimenter helfen niemandem (Speere gegen Reiter zählen doppelt) */
    const kraft = o => powerOf(o) * (kindOf(o) === 'pike' && roleOf(f) === 'cav' ? 2 : 1);
    const c = own
      .filter(o => frei(o) && gkiNah(o) && dist(o, z) <= GKI.abwR && kraft(o) >= GKI.abwKraft * powerOf(f))
      .map(o => ({ o, v: dist(o, f) - (kindOf(o) === 'pike' && roleOf(f) === 'cav' ? 15 : 0) - (G.res.includes(o.id) ? 8 : 0) }))
      .sort((p, q) => p.v - q.v || p.o.id - q.o.id)[0];
    if (c) setz(c.o, 'abw', f);
  }
  /* 2. Krisen: Reserve zuerst, sonst ein freier Nachbar */
  for (const { a, f } of gkiKrisen(own, foes)) {
    const schon = [...G.ein.values()].filter(e => e.k === 'hilf' && e.tid === f.id).length;
    if (schon >= GKI.hilfN) continue;
    const rs = own.filter(o => G.res.includes(o.id) && frei(o)).sort((p, q) => dist(p, a) - dist(q, a) || p.id - q.id)[0],
      nb = own.filter(o => o !== a && frei(o) && gkiFrei(o, foes, GKI.hilfFrei) && gkiNah(o) && dist(o, a) <= GKI.hilfR).sort((p, q) => dist(p, a) - dist(q, a) || p.id - q.id)[0],
      h = rs || nb;
    if (h) setz(h, 'hilf', f);
  }
  /* 3. Später Einsatz: dauert der Nahkampf GKI.spaet s, sucht die Reserve die Entscheidung – im größten Gefecht */
  if (G.kontakt == null && own.some(o => o.pin)) G.kontakt = CTX.t;
  if (G.res.length && G.kontakt != null && CTX.t - G.kontakt >= GKI.spaet) {
    const f = gkiSchwerpunkt(own, foes);
    const rs = f && own.filter(o => G.res.includes(o.id) && frei(o)).sort((p, q) => dist(p, f) - dist(q, f) || p.id - q.id)[0];
    if (rs) setz(rs, 'hilf', f);
  }
  /* Befehle schreiben */
  const near1 = u => foes.slice().sort((a, b) => dist(u, a) - dist(u, b) || a.id - b.id)[0];
  for (const u of own) {
    if (!mein(u)) continue;
    const e = G.ein.get(u.id);
    if (e) gkiSetze(u, e.k, foes.find(o => o.id === e.tid), vor, fu, cms, us);
    else if (G.res.includes(u.id)) gkiSetze(u, 'res', near1(u), vor, fu, cms, us);
  }
  /* 5. Im Feuer unterlegen: Halten und Abwarten aufheben */
  /* 7. Paarung der Spuren vor dem Zusammenstoß */
  gkiPaarung(own, foes);
  /* einmal entschieden, gilt es: kein Hin und Her zwischen Halten und Vorrücken */
  if (!G.vor && !own.some(o => o.pin) && gkiFern(foes) > GKI.feuer * Math.max(1, gkiFern(own))) G.vor = true;
  if (G.vor)
    for (const u of own) if (mein(u) && (u.task.k === 'hold' || u.task.k === 'wait')) gkiSetze(u, 'line', near1(u), vor, fu, cms, us);
}
/* Schlüssel der Lage: was neu ist, löst einen neuen Plan aus */
function gkiLageKey(us, s) {
  const V = CTX.V[s],
    foes = us.filter(o => o.hp > 0 && o.side !== s && V.has(o.id) && !U[o.t].king),
    own = us.filter(o => o.hp > 0 && o.side === s && !U[o.t].king && !o.flee);
  return [...gkiKrisen(own, foes).map(k => 'k' + k.a.id), ...gkiDrohungen(own, foes).map(d => 'd' + d.f.id)];
}

/* Ziele der neuen Aufgaben */
function gkiZiel(u, foesA) {
  const T = u.task,
    g = foesA.find(o => o.id === T.tid && o.hp > 0);
  if (!g && T.k !== 'res') return null;
  const us = CTX.us || [],
    nahe = foesA.filter(o => !U[o.t].king && o.hp > 0 && gapAB(u, o) <= 6).sort((a, b) => gapAB(u, a) - gapAB(u, b) || a.id - b.id)[0];
  if (T.k === 'res') {
    /* Reserve: hinter der eigenen Front in der Mitte mitgehen; wer angegriffen wird, wehrt sich */
    if (nahe) return nahe;
    const f = frontY(u.side, us);
    if (f == null) return STAY;
    const al = us.filter(o => o.side === u.side && o.hp > 0 && !U[o.t].king && o !== u && gkiNah(o)),
      cx = al.length ? al.reduce((a, o) => a + o.x, 0) / al.length : u.x,
      y = f + (u.side ? -GKI.resAbst : GKI.resAbst);
    return arrive(u, { x: Math.max(6, Math.min(GW - 6, cx)), y: Math.max(6, Math.min(GH - 6, y)) }, 4);
  }
  if (T.k === 'abw') {
    /* zwischen Feind und bedrohtes Ziel stellen; ist er da, angreifen */
    if (nahe || g.pin || dist(u, g) < 14) return nahe || g;
    const z = us
      .filter(o => o.side === u.side && o.hp > 0 && gkiWeich(o))
      .sort((a, b) => dist(a, g) - dist(b, g) || a.id - b.id)[0];
    if (!z) return g;
    return { x: z.x + (g.x - z.x) * 0.4, y: z.y + (g.y - z.y) * 0.4 };
  }
  /* hilf: in die Flanke des Gegners, nicht hinter den eigenen Kameraden anstellen */
  if (nahe && nahe.id !== g.id && gapAB(u, nahe) <= 1.5) return nahe;
  if (g.fa != null && dist(u, g) > 16 && !u.pin) {
    const nx = -Math.sin(g.fa),
      ny = Math.cos(g.fa),
      sd = Math.sign((u.x - g.x) * nx + (u.y - g.y) * ny) || 1;
    return {
      x: Math.max(4, Math.min(GW - 4, g.x + nx * sd * 12)),
      y: Math.max(4, Math.min(GH - 4, g.y + ny * sd * 12))
    };
  }
  return g;
}

{
  plan = huelle('plan', plan, function (weiter, us, s, ev) {
    if (!gkiAn(s)) return weiter(us, s, ev);
    const vor = new Map(us.filter(o => o.side === s).map(o => [o.id, o.task || o.tkLast]));
    weiter(us, s, ev);
    gkiLage(us, s, vor);
  });
  commandTick = huelle('commandTick', commandTick, function (weiter, us, ev) {
    weiter(us, ev);
    if (!GKI.on) return;
    for (const s of [0, 1]) {
      const C = gkiAn(s);
      if (!C || !C.gen || !C.had || CTX.t < (C.gkT || 0)) continue;
      C.gkT = CTX.t + GKI.blick;
      const key = gkiLageKey(us, s),
        alt = C.gkK || new Set();
      C.gkK = new Set(key);
      if (key.some(k => !alt.has(k)) && C.due < 0) C.due = CTX.t + Math.max(0.2, GKI.denk[0] - GKI.denk[1] * (C.lv || 1));
    }
  });
  taskGoal = huelle('taskGoal', taskGoal, function (weiter, u, foesA) {
    const T = u.task;
    if (GKI.on && T && (T.k === 'res' || T.k === 'hilf' || T.k === 'abw') && CTX.t >= T.at) {
      const g = gkiZiel(u, foesA);
      if (g) return g;
    }
    return weiter(u, foesA);
  });
  /* die Spur der Schlachtlinie (23-lines.js) gilt nicht für Reserve, Helfer und Abfänger */
  laneGoal = huelle('laneGoal', laneGoal, function (weiter, u, goal, foes, foesA) {
    if (GKI.on && u.task && (u.task.k === 'res' || u.task.k === 'hilf' || u.task.k === 'abw')) return goal;
    return weiter(u, goal, foes, foesA);
  });
  /* die Reserve marschiert nicht mit der Linie mit */
  lineGo = huelle('lineGo', lineGo, function (weiter, u, foes) {
    if (GKI.on && u.task && u.task.k === 'res') return null;
    return weiter(u, foes);
  });
}
