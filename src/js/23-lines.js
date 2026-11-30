/* Autobattler · Schlachtlinien und Befehlskette (0.17)
   1. Bahnen halten (LANE): Fußvolk der Linie marschiert geradeaus in seiner Spur aus der Aufstellung und schwenkt
      erst kurz vor dem Feind auf sein Ziel ein. Nah am Feind greift es den Gegner auf seiner Höhe an (Block auf Block).
   2. Befehlskette (KETTE): Regimenter mit Unteroffizier geben die Aura des Generals weiter, wenn sie nah genug am General
      oder an einem anderen Glied der Kette stehen. Unteroffizier = angeschlossener Charakter oder fest eingebaut (hasNCO).
   Aufgerufen aus 21-combat.js (actGoal, simSetup, hitAttack, morTest) und 22-command.js (cohesion). */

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

/* Nachzügler: liegt ein Regiment hinter seinen Nachbarn, holt es etwas auf (sonst wartet nur, wer vorn ist) */
const laneCatch = ahead => (LANE.on && ahead < -4 ? LANE.catchUp : 1);

/* ---------- Befehlskette ---------- */

const KETTE = {
  on: 1,
  /* höchstens so viel Abstand zwischen zwei Gliedern der Kette (Rand zu Rand) */
  r: 8
};
/* fest eingebauter Unteroffizier: schweres Fußvolk, dazu Ausnahmen (add) und Streichungen (drop) */
const NCOX = { add: ['hFK'], drop: [] };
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
  return camp ? { o: camp, aura: 0 } : null;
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
