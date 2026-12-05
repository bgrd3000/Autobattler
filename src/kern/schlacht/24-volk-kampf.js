/* Autobattler · Volksregeln und Volks-KI in der Schlacht (neue Völker, 19-volk.js)
   Hängt sich an sieben Stellen des Kampfes (21-combat.js, 20-world.js), ohne sie zu ändern:
     simSetup  → V.battle.setup(us, side)      einmal vor dem ersten Takt, für das Volk eines Heeres
     turnFx    → V.battle.fx(u, us, ev)        alle 2 s je Regiment (Heilen, Zerfall, Ansteckung …)
     hurt      → V.battle.death(t, us, src)    wenn ein Regiment fällt (beide Seiten)
     morTest   → V.battle.mor(o, us, why)      Zu- oder Abschlag auf die Standhaftigkeit bei einer Mutprobe
     actGoal   → V.battle.goal(A, goal)        KI: Ziel eines Regiments des eigenen Volkes ändern
     hitEffects→ V.battle.hit(u, t, us, ranged, ev, v)  nach einem Treffer eines Regiments des eigenen Volkes
     spFT      → V.battle.speed(u, f)          Tempo im Gelände
   fx, death und mor gelten für alle Regimenter, solange das Volk in der Schlacht steht (z. B. verlieren Feinde im
   Totholz Mut); goal, hit und speed nur für die Regimenter des Volkes selbst. */

/* Völker in dieser Schlacht: je Seite das Volk, das die meisten Regimenter stellt (main), dazu jedes andere neue Volk,
   von dem ein Regiment mitkämpft */
function vbInit(us) {
  const L = [];
  for (const s of [0, 1]) {
    const n = {};
    us.forEach(o => {
      const T = U[o.t];
      if (o.side === s && T && !T.king && !T.cre) n[T.fac] = (n[T.fac] || 0) + 1;
    });
    const main = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
    for (const f in n) if (VOLK[f]) L.push({ f, s, V: VOLK[f], main: f === main });
  }
  CTX.vb = L;
  CTX.vbV = [...new Set(L.map(b => b.V))];
}
const vbVs = () => (CTX && CTX.vbV) || [];
/* hat Seite s ein Heer dieses Volkes? */
const vbMain = (f, s) => !!(CTX && CTX.vb && CTX.vb.some(b => b.f === f && b.s === s && b.main));

{
  simSetup = huelle('simSetup', simSetup, function (weiter, us, opt) {
    weiter(us, opt);
    vbInit(us);
    for (const b of CTX.vb) if (b.main && b.V.battle && b.V.battle.setup) b.V.battle.setup(us, b.s);
  });
  turnFx = huelle('turnFx', turnFx, function (weiter, u, us, ev) {
    weiter(u, us, ev);
    for (const V of vbVs()) if (V.battle && V.battle.fx && u.hp > 0) V.battle.fx(u, us, ev);
  });
  hurt = huelle('hurt', hurt, function (weiter, t, v, us, src) {
    const alive = t.hp > 0,
      r = weiter(t, v, us, src);
    if (alive && t.hp <= 0 && CTX) for (const V of vbVs()) if (V.battle && V.battle.death) V.battle.death(t, us, src);
    return r;
  });
  morTest = huelle('morTest', morTest, function (weiter, o, us, why, xm) {
    let d = 0;
    if (CTX && o.ld) for (const V of vbVs()) if (V.battle && V.battle.mor) d += V.battle.mor(o, us, why) || 0;
    if (!d) return weiter(o, us, why, xm);
    o.ld += d;
    try {
      return weiter(o, us, why, xm);
    } finally {
      o.ld -= d;
    }
  });
  /* Zeichen der Volks-KI gilt nur für den laufenden Takt (goal setzt es neu) */
  act = huelle('act', act, function (weiter, u, us, ev) {
    if (u.vk) u.vk = '';
    return weiter(u, us, ev);
  });
  actGoal = huelle('actGoal', actGoal, function (weiter, A) {
    const g = weiter(A),
      V = volkOfU(A.u);
    return g && V && V.battle && V.battle.goal ? V.battle.goal(A, g) : g;
  });
  hitEffects = huelle('hitEffects', hitEffects, function (weiter, u, t, us, B, T, ranged, ev, v, chg) {
    const r = weiter(u, t, us, B, T, ranged, ev, v, chg),
      V = volkOfU(u);
    if (V && V.battle && V.battle.hit) V.battle.hit(u, t, us, ranged, ev, v);
    return r;
  });
  spFT = huelle('spFT', spFT, function (weiter, u) {
    const f = weiter(u),
      V = CTX && volkOfU(u);
    return V && V.battle && V.battle.speed ? V.battle.speed(u, f) : f;
  });
}

/* ── Hilfen für die Volksregeln ── */
/* Ereignis für Wiedergabe und Schlachtbericht (Text in VTXT, 19-volk.js) */
const vbEv = (k, u, x) =>
  Object.assign({ k, a: [u.x, u.y], b: [u.x, u.y], id: u.id, tid: u.id, side: u.side, n: u.t, tn: u.t }, x || {});
/* heilen um v (höchstens bis zum Höchstwert), mit Anzeige */
function vbHeal(u, v, ev) {
  const h = Math.min(u.max - u.hp, v);
  if (h < 0.5) return 0;
  u.hp += h;
  updForm(u);
  if (ev) ev.push(vbEv('heal', u, { v: Math.round(h) }));
  return h;
}
/* nächster Punkt im Umkreis rad, an dem f(Zelle) gilt – grob in Schritten von 2 */
function vbFind(u, rad, f) {
  if (!RX()) return null;
  let best = null,
    bd = 1e9;
  for (let y = Math.max(1, Math.floor(u.y - rad)); y <= Math.min(GH - 2, u.y + rad); y += 2)
    for (let x = Math.max(1, Math.floor(u.x - rad)); x <= Math.min(GW - 2, u.x + rad); x += 2) {
      const d = Math.hypot(x + 0.5 - u.x, y + 0.5 - u.y);
      if (d <= rad && d < bd && f(ci(x, y))) {
        bd = d;
        best = { x: x + 0.5, y: y + 0.5 };
      }
    }
  return best;
}
/* Richtung des Feindes für Seite s (Seite 0 steht unten und blickt nach oben) */
const vbFwd = s => (s ? 1 : -1);
