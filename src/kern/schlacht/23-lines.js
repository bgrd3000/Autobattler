/* Autobattler · Schlachtlinien und Befehlskette (0.17)
   1. Bahnen halten (LANE): Fußvolk der Linie marschiert geradeaus in seiner Spur aus der Aufstellung und schwenkt
      erst kurz vor dem Feind auf sein Ziel ein. Nah am Feind greift es den Gegner auf seiner Höhe an (Block auf Block).
   2. Befehlskette (KETTE): Regimenter mit Unteroffizier geben die Aura des Generals weiter, wenn sie nah genug am General
      oder an einem anderen Glied der Kette stehen. Unteroffizier = angeschlossener Charakter oder fest eingebaut (hasNCO).
   3. Front halten (LINEX): Fußvolk der Linie schwenkt nicht auf schräge Ziele, sondern bleibt ausgerichtet und zieht
      seitwärts nach (lineFace, aus moveU); stehend richtet es sich wieder zur Front oder zum nahen Feind aus (lineRest).
   4. Gemeinsamer Vormarsch (lineGo, aus actGoal): marschiert die Linie, geht auch das Regiment mit Haltebefehl mit.
   Aufgerufen aus 21-combat.js (actGoal, simSetup, hitAttack, morTest, moveU) und 22-command.js (cohesion). */

const LANE = {
  on: 1,
  /* Abstand zum nächsten Feind, ab dem das Regiment aus der Spur auf sein Ziel einschwenkt */
  near: 24,
  /* nah am Feind: Gegner suchen, die bis zu so viel weiter weg sind als der nächste */
  pick: 8,
  /* Gewicht des seitlichen Versatzes bei der Wahl des Gegenübers (gegen die reine Entfernung) */
  side: 1.5,
  /* Nachzügler holen bis zu diesem Tempo auf (cohesion) */
  catchUp: 1.1
};

/* Regimenter, die in Spuren marschieren: Fußvolk der Linie (auch Stoßtrupps, Schildwall, Speere), keine Reiterei,
   keine Schützen, Plänkler, Tiere, Monster */
const laneUnit = u => {
  const k = kindOf(u);
  return (k === 'line' || k === 'stoss' || k === 'wall' || k === 'pike') && !UB(u).king && !u.sg;
};

/* Spur festhalten: x der Aufstellung (in simSetup, nach dem Zurechtrücken) */
function laneInit(us) {
  us.forEach(o => (o.lx = o.x));
}

/* Ziel in der Spur. goal = was actGoal gewählt hat; Feinde (Einheiten) und das Vorrücken ohne Sicht (adv) werden
   in die Spur gelegt, alles andere (Punkte für Aufstellung, Rückzug, Flanke) bleibt unverändert. */
function laneGoal(u, goal, foes, foesA) {
  if (!LANE.on || !goal || goal === STAY || u.flee || u.pin || u.lx == null || !laneUnit(u)) return goal;
  const isFoe = goal.id != null && goal.side != null && goal.side !== u.side;
  if (!isFoe && !goal.adv) return goal;
  /* Umfassung und Flankenbefehle haben Vorrang */
  if (u.task && (u.task.k === 'flank' || u.task.k === 'kite')) return goal;
  if (outflank(u, foesA)) return goal;
  const F = foes.filter(o => o.hp > 0 && !UB(o).king && !o.flee);
  const gapN = F.length ? Math.min(...F.map(o => gapAB(u, o))) : 1e9;
  if (gapN > LANE.near) {
    /* Vormarsch: geradeaus in der eigenen Spur bis auf die Höhe des Ziels */
    const x = Math.max(u.w / 2 + 1, Math.min(GW - u.w / 2 - 1, u.lx));
    if (Math.abs(x - u.x) < 0.5 && Math.abs(goal.y - u.y) < 0.5) return goal;
    return { x, y: goal.y, adv: 1 };
  }
  /* nah am Feind: der Gegner auf gleicher Höhe (nur wenn das Ziel ein gewöhnlicher Feind ist, nicht das Lager) */
  if (!isFoe || UB(goal).king) return goal;
  const cand = F.filter(o => gapAB(u, o) <= gapN + LANE.pick);
  if (!cand.length) return goal;
  const score = o => Math.abs(o.x - u.x) * LANE.side + gapAB(u, o);
  /* nicht ständig wechseln: das bisherige Gegenüber bleibt, solange es nicht deutlich schlechter liegt */
  const prev = cand.find(o => o.id === u.oppId),
    best = cand.reduce((a, o) => (score(o) < score(a) ? o : a));
  const pick = prev && score(prev) <= score(best) + 6 ? prev : best;
  u.oppId = pick.id;
  return pick;
}

/* ---------- Front halten (Dez 2026, claude/schlachtlinie.md) ----------
   Fußvolk der Linie bleibt mit der Front zum Feind ausgerichtet wie eine Schlachtreihe: Liegt sein Ziel schräg vorn
   (bis LINEX.cone zur Frontrichtung), schwenkt es nicht auf das Ziel, sondern rückt geradeaus vor und zieht dabei
   seitwärts nach (seitlich nur LINEX.side so schnell). Liegt das Ziel weiter seitlich (Flanke, hinten), dreht es wie
   bisher. Wirkt in moveU (21-combat.js) über lineFace. */
/* wrap: Umfassung (outflank, 22-command.js) erst, wenn der äußere Gegner im Nahkampf gebunden ist */
const LINEX = { on: 1, cone: 1.0, side: 0.5, wrap: 1 };
/* Frontrichtung einer Seite: Seite 0 steht unten und blickt nach oben */
const frontA = s => (s ? Math.PI / 2 : -Math.PI / 2);
/* null = normal schwenken; sonst Blickrichtung fa, Laufrichtung (mx, my) und Tempoanteil k */
function lineFace(u, want) {
  if (!LINEX.on || u.flee || !laneUnit(u)) return null;
  const F = frontA(u.side),
    d = Math.atan2(Math.sin(want - F), Math.cos(want - F));
  if (Math.abs(d) > LINEX.cone) return null;
  const f = Math.cos(d),
    l = Math.sin(d) * LINEX.side,
    k = Math.hypot(f, l);
  /* Vorwärts (Frontrichtung) und seitlich (quer dazu) in Spielkoordinaten */
  const mx = (Math.cos(F) * f - Math.sin(F) * l) / k,
    my = (Math.sin(F) * f + Math.cos(F) * l) / k;
  return { fa: F, mx, my, k };
}

/* Stehendes Fußvolk der Linie richtet sich wieder aus: zum nächsten sichtbaren Feind, wenn er nah (LINEX.face) und
   vorn liegt, sonst geradeaus zur Front. Dreht auf der Stelle (ohne Schwenk), aus actMove (21-combat.js). */
LINEX.face = 20;
function lineRest(u, foes) {
  if (!LINEX.on || u.sg || u.flee || u.pin || !laneUnit(u)) return;
  const F = frontA(u.side),
    near = foes
      .filter(o => o.hp > 0 && !UB(o).king && !o.flee && gapAB(u, o) <= LINEX.face)
      .sort((p, q) => gapAB(u, p) - gapAB(u, q))[0];
  let a = F;
  if (near) {
    const an = Math.atan2(near.y - u.y, near.x - u.x);
    if (Math.abs(Math.atan2(Math.sin(an - F), Math.cos(an - F))) <= Math.PI / 2) a = an;
  }
  turnTo(u, a, true);
}

/* Stehende Regimenter richten sich wieder aus (Dez 2026): Wer auf seinen Platz zurückmarschiert ist, stand bisher mit dem
   Rücken zum Feind weiter – Sichtkegel und Flanke zeigten nach hinten. Linien-Fußvolk wie lineRest; alle anderen nach
   LINEX.rest s Stillstand zum nächsten sichtbaren Feind in LINEX.look (in jeder Richtung), sonst geradeaus zur Front.
   Nicht im Nahkampf, auf der Flucht oder direkt nach einem Schuss (dann zielt das Regiment). Aus still() in 21-combat.js. */
LINEX.rest = 1;
LINEX.look = 40;
function restFace(u, foes) {
  if (!LINEX.on || u.sg || u.flee || u.pin || UB(u).king) return;
  if (CTX && u.shT != null && CTX.t - u.shT < 1) return;
  if (laneUnit(u)) return lineRest(u, foes);
  if ((u.stl || 0) < LINEX.rest) return;
  const near = foes
    .filter(o => o.hp > 0 && !UB(o).king && !o.flee && gapAB(u, o) <= LINEX.look)
    .sort((p, q) => gapAB(u, p) - gapAB(u, q))[0];
  turnTo(u, near ? Math.atan2(near.y - u.y, near.x - u.x) : frontA(u.side), true);
}

/* ---------- Gemeinsamer Vormarsch (Dez 2026, claude/schlachtlinie.md Punkt 3) ----------
   Rückt die Linie einer Seite vor (mindestens LINEX.goShare des Linien-Fußvolks marschiert), bleibt kein Regiment
   der Linie stehen, nur weil sein Befehl „halten“ sagt: es geht geradeaus in seiner Spur mit (das Tempo der Linie
   regelt cohesion in 22-command.js). Ausgenommen: Feste Stellung und Schiefe Schlachtordnung (dort steht ein Teil
   absichtlich), Leibwachen, Haltebefehl, Regimenter mit Feind in der Nähe (LANE.near). */
LINEX.go = 1;
LINEX.goShare = 0.5;
LINEX.goKeep = ['stellung', 'schief'];
/* Anteil des marschierenden Linien-Fußvolks einer Seite (einmal je Takt) */
function lineMoving(us, s) {
  const K = (CTX.lineMv = CTX.lineMv || {});
  if (K.t !== CTX.t) {
    K.t = CTX.t;
    K[0] = K[1] = null;
  }
  if (K[s] != null) return K[s];
  const L = us.filter(o => o.side === s && o.hp > 0 && !o.flee && laneUnit(o));
  return (K[s] = L.length ? L.filter(o => o.stl === 0).length / L.length : 0);
}
/* Ziel „mitgehen“ statt stehen bleiben, sonst null */
function lineGo(u, foes) {
  if (!LINEX.on || !LINEX.go || u.ord !== 'auto' || u.pin || u.flee || !laneUnit(u)) return null;
  if (CTX.form && LINEX.goKeep.includes(CTX.form[u.side])) return null;
  /* „Welle“ (Volksstrategien, 22-strat-volk.js) wartet absichtlich hinter der Front */
  if (u.task && u.task.k === 'welle') return null;
  if (foes.some(o => o.hp > 0 && !UB(o).king && gapAB(u, o) <= LANE.near)) return null;
  if (lineMoving(CTX.us || [], u.side) < LINEX.goShare) return null;
  return { x: u.lx != null ? u.lx : u.x, y: u.side ? GH - 6 : 6, adv: 1 };
}

/* Linien-Fußvolk bildet keine Marschkolonne, nur weil ein Nachbar im Weg steht (actColumn, 21-combat.js) – es wartet
   oder zieht seitwärts; Kolonnen bleiben für Wasser, Engstellen und Hindernisse */
const lineKeep = u => LINEX.on && LINEX.keep && laneUnit(u);
LINEX.keep = 1;

/* Nachzügler: liegt ein Regiment hinter seinen Nachbarn, holt es etwas auf (sonst wartet nur, wer vorn ist) */
const laneCatch = ahead => (LANE.on && ahead < -4 ? LANE.catchUp : 1);

/* ---------- Befehlskette ---------- */

const KETTE = {
  on: 1,
  /* höchstens so viel Abstand zwischen zwei Gliedern der Kette (Rand zu Rand) */
  r: 8
};
/* fest eingebauter Unteroffizier: schweres Fußvolk, dazu Ausnahmen (add) und Streichungen (drop) */
const NCOX = { add: [], drop: [] };
const hasNCO = t =>
  !!U[t] && !U[t].king && !U[t].cre && !NCOX.drop.includes(t) && (U[t].cls === 'heavy' || NCOX.add.includes(t));
/* Glied der Kette: Regiment mit Unteroffizier (eingebaut oder ein Charakter, solange er lebt) */
const nco = o => o.hp > 0 && !o.flee && (o.nco || (!!o.ch && !(o.chHP === 0)));
/* General einer Seite als Ausgangspunkt: sein Regiment, sonst (Feldhauptmann im Stab) das Lager */
function chainRoot(us, s) {
  const g = us.find(o => o.side === s && o.hp > 0 && o.ch && CHR[o.ch] && CHR[o.ch].gen && o.chHP !== 0);
  if (g) return { o: g, aura: g.gAura || 0 };
  const fg = (CTX.genFree || [0, 0])[s],
    camp = fg && us.find(o => o.side === s && UB(o).king && o.hp > 0);
  if (camp) return { o: camp, aura: 0 };
  /* Befehlskette (22-befehlskette.js): fällt der General, ist sein Nachfolger der Ausgangspunkt – ohne Aura */
  const nf = typeof befNachfolger === 'function' ? befNachfolger(us, s) : null;
  return nf ? { o: nf, aura: 0 } : null;
}
/* Glieder der Kette einer Seite (ohne den General selbst), einmal je Takt berechnet */
function chainOf(us, s) {
  if (!KETTE.on || !CTX) return null;
  const K = (CTX.kette = CTX.kette || {});
  if (K.t === CTX.t && K[s]) return K[s];
  if (K.t !== CTX.t) {
    K.t = CTX.t;
    K[0] = K[1] = null;
  }
  const root = chainRoot(us, s);
  const R = { aura: root ? root.aura : 0, root: root && root.o, set: new Set() };
  if (root) {
    const open = [root.o],
      pool = us.filter(o => o.side === s && o !== root.o && !UB(o).king && nco(o));
    while (open.length) {
      const a = open.pop();
      for (const o of pool)
        if (!R.set.has(o.id) && gapAB(a, o) <= KETTE.r) {
          R.set.add(o.id);
          open.push(o);
        }
    }
  }
  return (K[s] = R);
}
/* Aura des Generals über die Kette für u (Angriff): nur, wenn u die Aura nicht ohnehin vom General selbst bekommt */
function chainAura(u, us) {
  const R = chainOf(us, u.side);
  if (!R || !R.aura || !R.root || R.root === u) return 0;
  if (gapAB(R.root, u) <= 12) return 0;
  return us.some(o => R.set.has(o.id) && o.hp > 0 && (o === u || gapAB(o, u) <= 12)) ? R.aura : 0;
}
/* Mutprobe: General in der Nähe (15) – auch über ein Glied der Kette */
function chainMor(u, us) {
  const R = chainOf(us, u.side);
  if (!R || !R.root) return false;
  return us.some(o => R.set.has(o.id) && o.hp > 0 && (o === u || gapAB(o, u) <= 15));
}
const inChain = (u, us) => {
  const R = chainOf(us, u.side);
  return !!R && R.set.has(u.id);
};
