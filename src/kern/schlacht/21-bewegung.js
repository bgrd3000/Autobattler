/* Autobattler · Bewegung: ruhiges Drehen, Wasser und andere Hindernisse (Florens, 2.12.2026, claude/bewegung-reiter-wasser.md)
   Wird aus 21-combat.js (turnTo/drillPick, actStatus, actColumn, actMove, shoreStep, shoreOk) und 20-world.js (flow,
   steer) aufgerufen. Schalter BEWX.on = 0 → Verhalten bis 0.19.1 (für Messungen mit tools/bewegung.js).

   Drehen – „Flickern, plötzliches mehrfaches Umformen“:
     • Eine Wende (90°/180° als Drill) im Marsch erst, wenn der Wunsch dazu drehHalt Sekunden anhält – kurze
       Zielwechsel lösen keine Wende mehr aus.
     • Die 90°-Wende im Marsch (Block wird Kolonne) nur bei weitem Ziel (qZiel Schritt); bei nahem Ziel wird geschwenkt.
     • Eine Wende-Kolonne bleibt mindestens qHalt Sekunden stehen, bevor sie zurück in die Linie formt
       (vorher: Wende → sofort zurück → wieder Wende).
     • Horden bilden keine Kolonne und quetschen sich durch; Karrees drehen nur im Nahkampf, in Vierteldrehungen,
       und lösen sich nur für Wasser und Hindernisse auf (bewHorde, bewKarree).
     • Umformen Linie ↔ Marschkolonne dauert so lange, wie die Männer zu ihren neuen Plätzen laufen (bewUmform).
     • Linien-Fußvolk, das zurück in die Reihe soll, wartet, bis die Linie herankommt (bewWarten).
     • Kurze Wege nach hinten (bis rueckMax Schritt, kein Feind als Ziel) geht ein Regiment rückwärts, statt Kehrt zu machen.
     • Im Nahkampf erst umschwenken, wenn vorn eine Weile niemand steht, nicht gleich wieder (bewNahWende, bewNahKegel);
       sichtbares Drehen höchstens drehMax rad/s.
     • Wende und Umformen im Stand laufen sichtbar ab: der Block dreht sich über die ganze Dauer statt am Ende
       mit einem Ruck (nicht bei der 90°-Wende zur Kolonne: dort bleibt die Fläche, die Männer drehen sich).
   Wasser und Hindernisse – „bleiben hängen, Umweg zu spät, Stau an der Furt, Formation zerfällt“:
     • Wegfindung hält Abstand vom Ufer und anderen unpassierbaren Stellen (Zusatzkosten nahe am Rand), und der
       angepeilte Wegpunkt muss für die Breite des Blocks frei sein, nicht nur für seine Mitte – Ecken werden nicht
       mehr abgeschnitten, der Umweg beginnt früher.
     • Festgefahren (will marschieren, kommt nicht vom Fleck): nach colT s schmal werden (Kolonne), nach looseT s darf
       der Rand kurz nass werden (Drehen und Gehen am Ufer), nach backT s ein paar Schritte vom Hindernis weg und
       den Weg neu suchen. */
const BEWX = {
  on: 1,
  /* Warten statt Umdrehen höchstens so lange (s), dann 6 s nicht mehr (Florens, 9.12.: „teilweise blieben Einheiten
     immer noch stehen“ – ein Regiment wartete 32 s auf seine Linie) */
  warteMax: 4,
  drehHalt: 1,
  qZiel: 30,
  qHalt: 6,
  tween: 1,
  steadyA: 0.35,
  steadyT: 1.2,
  rueckMax: 14,
  umform: 1,
  formen: 1,
  umK: 1,
  umMax: 6,
  nahHalt: 0.8,
  nahCd: 3,
  nahKegel: 1.5,
  drehMax: 1,
  warten: 1,
  warteW: 2.1,
  warteFeind: 12,
  rueckW: 2.1,
  /* Abstand vom Rand in der Wegfindung: Zusatzkosten je Zelle (2,5 Schritt) mit 1, 2, 3 Zellen Abstand */
  clr: [12, 6, 2],
  colT: 1,
  colH: 6,
  looseT: 2,
  looseD: 1.5,
  backT: 3.5,
  backD: 7,
  /* Festfahren an Furten (10.12., claude/furten.md): das Umformen zur Kolonne zählt nicht als „frei“ – die Zeit bis
     zum nassen Rand und zum Ausweichen läuft weiter, und die Kolonne hält colH s ab dem Ende des Umformens. Vorher
     lief am Furtrand eine Schleife Linie → Kolonne → Linie (je ~4,5 s Umformen), ohne dass looseT je erreicht wurde:
     bewHang machte eine Kolonne, actPin (21-handeln.js) löste sie bei Feind ≤ kolFeind Schritt wieder auf. */
  furtFest: 1,
  kolFeind: 18
};

/* ── Drehen ───────────────────────────────────────────────────────────────────────────────────── */
/* Wende im Marsch erlaubt? k = Vierteldrehungen, sg = Richtung. Merkt sich, seit wann der Wunsch besteht. */
function bewDrillOK(u, k, sg) {
  if (!BEWX.on) return true;
  const t = CTX.t,
    key = k * sg;
  if (u.dwK !== key || t - (u.dwL ?? -9) > DT * 1.5) u.dwS = t;
  u.dwK = key;
  u.dwL = t;
  if (t - u.dwS < BEWX.drehHalt) return false;
  /* 90°-Wende zur Kolonne nur bei weitem Ziel (gL: Abstand zum Ziel aus moveU) */
  if (k === 1 && (u.gL ?? 99) < BEWX.qZiel) return false;
  return true;
}
/* Wende-Kolonne zurück in die Linie erst nach qHalt Sekunden (außer der Feind ist nah) */
function bewQcolFree(u, foesA) {
  if (!BEWX.on || !u.qcol) return true;
  if (CTX.t - (u.lastRf ?? -99) >= BEWX.qHalt + drillT(u)) return true;
  return foesA.some(o => o.hp > 0 && !UB(o).king && gapAB(u, o) <= 18);
}
/* Kein Pendeln im Marsch: dreht das Regiment gerade in die eine Richtung, wird eine kleine Gegendrehung
   (unter steadyA) innerhalb von steadyT Sekunden ausgesetzt – erst wenn sie anhält oder größer ist, dreht es zurück */
function bewSteady(u, hd) {
  if (!BEWX.on || u.sg) return hd;
  const t = CTX.t,
    e = Math.atan2(Math.sin(hd - u.fa), Math.cos(hd - u.fa)),
    sg = Math.abs(e) < 0.02 ? 0 : Math.sign(e);
  if (sg && u.stS && sg !== u.stS && Math.abs(e) < BEWX.steadyA && t - u.stT < BEWX.steadyT) return u.fa;
  if (sg) {
    if (sg !== u.stS) u.stS = sg;
    u.stT = t;
  }
  return hd;
}
/* Nahkampf ohne Flackern (Florens, 2.12., 23:34: „Einige Einheiten flackern noch, weil sie sehr schnell die Richtung
   wechseln. Vor allem im Nahkampf“): Ein Regiment im Nahkampf schwenkt erst zum Gegner an Flanke oder Rücken um,
   wenn vorn nahHalt Sekunden lang niemand mehr steht, und frühestens nahCd Sekunden nach dem letzten Umschwenken.
   Nach einem Umschwenken zählt eine Weile ein breiterer Kegel als „vorn“ (nahKegel) – sonst schwenkt es wieder,
   sobald der Gegner ein Stück zur Seite rückt. */
function bewNahWende(u) {
  if (!BEWX.on || u.sg) return true;
  const t = CTX.t;
  if (t - (u.nwL ?? -9) > DT * 1.5) u.nwS = t;
  u.nwL = t;
  if (t - u.nwS < BEWX.nahHalt) return false;
  if (t - (u.nwE ?? -99) < BEWX.nahCd) return false;
  u.nwE = t;
  return true;
}
const bewNahKegel = u => (BEWX.on && !u.sg && CTX.t - (u.nwE ?? -99) < BEWX.nahCd + 3 ? BEWX.nahKegel : 1.1);
/* Warten statt zurück in die Reihe (Florens, 2.12., 23:14: „Ein Regiment, was wieder in die Reihe soll, kann auch
   warten“): Linien-Fußvolk, dessen Punkt-Ziel (kein Feind) hinter ihm liegt (> warteW), bleibt stehen und wartet,
   bis die Linie herankommt – kein Kehrt, kein Rückwärtsgehen. Nicht bei Feind in der Nähe, nicht auf der Flucht. */
function bewWarten(A, goal) {
  const { u, foesA } = A;
  if (!BEWX.on || !BEWX.warten || !goal || goal.stay || u.flee || u.pin || u.sg || !laneUnit(u)) return false;
  if (goal.id != null && goal.hp != null) return false;
  if (u.task && u.task.k === 'back') return false;
  if (Math.hypot(goal.x - u.x, goal.y - u.y) < 2) return false;
  const a = Math.atan2(goal.y - u.y, goal.x - u.x),
    e = Math.abs(Math.atan2(Math.sin(a - u.fa), Math.cos(a - u.fa)));
  if (e <= BEWX.warteW) return false;
  if (CTX.t < (u.wartAus || 0)) return false;
  const w = !foesA.some(o => o.hp > 0 && !UB(o).king && gapAB(u, o) <= BEWX.warteFeind);
  if (!w) return (u.wart0 = null), false;
  if (u.wart0 == null) u.wart0 = CTX.t;
  if (CTX.t - u.wart0 > BEWX.warteMax) return (u.wart0 = null), (u.wartAus = CTX.t + 6), false;
  return true;
}
/* Umformen kostet Zeit (Florens, 3.12., 06:54: „Einheiten sollten dadurch länger brauchen, um sich umzuformen“ –
   dadurch: die Männer laufen in ihrem Tempo an die neue Stelle, 48-gfx-wende.js). Wechselt ein Regiment zwischen
   Linie und Marschkolonne (actColumn, actPin, bewHang), steht es so lange, wie die äußeren Männer zu ihrem neuen Platz
   brauchen: halbe Breitenänderung plus Tiefenänderung durch das Tempo, höchstens umMax s. Wie bei einer Wende ist es
   in der Zeit wehrlos (rfT). w0, d0: Breite und Tiefe vorher. */
function bewUmform(u, w0, d0) {
  if (!BEWX.on || !BEWX.umform || u.sg || u.rfT || !CTX || bewHorde(u)) return;
  const way = Math.abs(u.w - w0) / 2 + Math.abs(u.d - d0),
    v = Math.max(0.5, u.spd * spF(u)),
    tt = Math.min(BEWX.umMax, (way / v) * BEWX.umK);
  if (tt < DT) return;
  u.rfT = CTX.t + tt;
  u.rfA = u.fa;
  u.rfQ = u.rfL = 0;
}
/* ── Horden und Karrees (Florens, 3.12., 08:03: „Für Horden muss etwas anderes gelten. Für Karrees auch“) ──────────
   Horde (Multiple-Choice „1 und 3“): bildet nie eine Marschkolonne und braucht keine Umformzeit – sie quetscht sich
   als Masse durch Engstellen: ihr Rand darf über Wasser und an Hindernissen vorbei (bewLoose), und der Weg muss nur
   für ihre Mitte frei sein (bewWideLine).
   Karree (Florens: „Karrees schwenken nur bei Feindkontakt. Lösen auch nur auf, um durch enges Gelände zu kommen.
   Drehen über 90°-Drehung“): marschiert in jede Richtung, ohne sich zu drehen (Blick bleibt); gedreht wird nur im
   Nahkampf, und dann in Vierteldrehungen (Wende um 90°/180° zum Gegner); Marschkolonne nur an Wasser und Hindernissen,
   nicht im Gedränge unter Freunden. */
const bewHorde = u => BEWX.on && BEWX.formen && u.fm === 'horde' && !u.sg;
const bewKarree = u => BEWX.on && BEWX.formen && u.fm === 'square' && !u.sg && !u.col;
/* Karree marschiert ohne zu drehen (aus moveU): true = Blick halten, in Zielrichtung gehen */
const bewKarreeMarsch = u => bewKarree(u) && !u.pin;
/* Karree dreht sich außerhalb des Nahkampfs nicht (aus turnTo) */
const bewKarreeFest = u => bewKarree(u) && !u.pin && !(CTX.us || []).some(o => o.side !== u.side && o.hp > 0 && !UB(o).king && gapAB(u, o) <= 1.5);
/* Karree im Nahkampf: Blick in Vierteldrehungen zum Gegner (aus actMelee); null = kein Karree */
function bewKarreeA(u, na) {
  if (!bewKarree(u)) return null;
  const d = Math.atan2(Math.sin(na - u.fa), Math.cos(na - u.fa)),
    k = Math.round(d / (Math.PI / 2));
  return k ? u.fa + k * (Math.PI / 2) : null;
}
/* Rückwärts statt Kehrt: liegt ein Punkt-Ziel (kein Feind) schräg hinter dem Regiment und höchstens rueckMax Schritt
   entfernt, geht es mit Blick nach vorn rückwärts (langsamer) – vorher: Kehrt, ein paar Schritte, wieder Kehrt
   (vor allem Geschütze, die sich hinter die Linie zurückziehen, und Blöcke, die in ihre Linie zurückrücken) */
function bewRueck(u, goal, dx, dy) {
  if (!BEWX.on || u.sg || u.flee || u.cls === 'fly' || u.rfT) return 0;
  if (goal.id != null && goal.side !== u.side && goal.hp != null) return 0;
  const L = Math.hypot(goal.x - u.x, goal.y - u.y);
  if (L > BEWX.rueckMax || Math.hypot(dx, dy) < 0.05) return 0;
  const e = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - u.fa), Math.cos(Math.atan2(dy, dx) - u.fa)));
  return e > BEWX.rueckW ? 1 : 0;
}
/* sichtbares Drehen während einer Wende/eines Umformens im Stand (aus actStatus, solange t < rfT) */
function bewTween(u, t) {
  if (!BEWX.on || !BEWX.tween || u.rfQ || u.rfL || u.sg || u.rfA == null) return;
  if (u.twA !== u.rfT) {
    u.twF = u.fa;
    u.twS = t - DT;
    /* höchstens drehMax rad/s: eine große Drehung dauert entsprechend länger */
    const d0 = Math.abs(Math.atan2(Math.sin(u.rfA - u.fa), Math.cos(u.rfA - u.fa)));
    if (BEWX.drehMax) u.rfT = Math.max(u.rfT, u.twS + d0 / BEWX.drehMax);
    u.twA = u.rfT;
  }
  let d = u.rfA - u.twF;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  const p = Math.min(1, (t - u.twS) / Math.max(DT, u.rfT - u.twS)),
    fa0 = u.fa,
    n0 = wetPts(u, u.x, u.y).length;
  setFa(u, u.twF + d * p);
  /* nicht in den Fluss drehen: dann diesen Takt nicht weiter */
  if (wetPts(u, u.x, u.y).length > n0) setFa(u, fa0);
}

/* ── Wasser und Hindernisse ───────────────────────────────────────────────────────────────────── */
/* festgefahren schmal geworden: Kolonne eine Weile halten (aus actColumn) */
const bewColHold = u => BEWX.on && (u.colH || 0) > CTX.t;
/* Rand kurz nass erlaubt (festgefahren am Ufer) */
const bewLoose = u => BEWX.on && CTX && ((u.looseT || 0) > CTX.t || (BEWX.formen && u.fm === 'horde' && !u.sg));
/* Nach jedem Marschzug (aus actMove): festgefahren? ox/oy = Lage vor dem Zug */
function bewHang(A, goal, ox, oy) {
  const { u, foesA } = A;
  if (!BEWX.on || u.sg || u.cls === 'fly' || UB(u).king) return;
  const moved = Math.hypot(u.x - ox, u.y - oy),
    far = Math.hypot(goal.x - u.x, goal.y - u.y) > 3,
    foeNear = foesA.some(o => o.hp > 0 && !UB(o).king && gapAB(u, o) <= 10);
  /* Umformen, das das Festfahren selbst ausgelöst hat: Zähler anhalten statt abbauen */
  if (BEWX.furtFest && u.rfT && u.hgUm && far && !foeNear && !u.pin) return;
  u.hgUm = 0;
  if (!far || foeNear || u.pin || u.rfT || moved >= Math.max(0.15, u.spd * DT * 0.12)) {
    u.hgT = Math.max(0, (u.hgT || 0) - DT * 2);
    return;
  }
  /* nur Hindernisse aus Gelände (Wasser, Felsen, Mauern) – Stau unter Freunden regelt actMove (u.byp) */
  const fx = u.x + u.ca * (u.d / 2 + 3),
    fy = u.y + u.sa * (u.d / 2 + 3);
  if (!(u.edgeB || nearWater(u, u.r + 3, 0.3) || !canStand(u.cls, fx, fy))) {
    u.hgT = Math.max(0, (u.hgT || 0) - DT);
    return;
  }
  u.hgT = (u.hgT || 0) + DT;
  /* 1) schmal werden */
  /* nicht, wenn der Feind so nah ist, dass actPin die Kolonne gleich wieder auflöst (sonst Schleife Kolonne ↔ Linie) */
  const kolOk = !BEWX.furtFest || !foesA.some(o => o.hp > 0 && !UB(o).king && gapAB(u, o) <= BEWX.kolFeind);
  if (u.hgT >= BEWX.colT && kolOk && !u.col && !u.qcol && u.w > 6 && !bewHorde(u)) {
    const w0 = u.w,
      d0 = u.d;
    u.col = true;
    u.colW = 0;
    u.cw = 2;
    u.colH = CTX.t + BEWX.colH;
    updForm(u);
    bewUmform(u, w0, d0);
    if (BEWX.furtFest && u.rfT) {
      u.hgUm = 1;
      u.colH = u.rfT + BEWX.colH;
    }
  }
  /* 2) Rand darf kurz nass werden */
  if (u.hgT >= BEWX.looseT && !bewLoose(u)) u.looseT = CTX.t + BEWX.looseD;
  /* 3) zurück vom Hindernis, Weg neu suchen */
  if (u.hgT >= BEWX.backT) {
    u.hgT = 0;
    u.wp = null;
    const p = bewBackPt(u, goal);
    if (p) u.byp = { x: p.x, y: p.y, t: CTX.t + 2 };
  }
}
/* Ausweichpunkt: in der Richtung, in der im Umkreis backD am meisten freier Boden ist (bevorzugt weg vom Hindernis
   voraus, nicht zurück zum Start) */
function bewBackPt(u, goal) {
  const D = BEWX.backD,
    ga = Math.atan2(goal.y - u.y, goal.x - u.x);
  let best = null,
    bs = -1e9;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * 2 * Math.PI,
      x = u.x + Math.cos(a) * D,
      y = u.y + Math.sin(a) * D;
    if (x <= u.r || x >= GW - u.r || y <= u.r || y >= GH - u.r) continue;
    if (!clearLine(u.cls, u.x, u.y, x, y)) continue;
    /* freier Boden um den Punkt (8 Richtungen, halbe Breite) */
    let fr = 0;
    for (let q = 0; q < 8; q++) {
      const b = (q / 8) * 2 * Math.PI,
        r = Math.max(3, u.w / 2);
      if (canStand(u.cls, x + Math.cos(b) * r, y + Math.sin(b) * r) && (!RX() || dR(CTX.R, x + Math.cos(b) * r, y + Math.sin(b) * r) <= 0.05)) fr++;
    }
    /* nicht in Freunde laufen */
    const blk = (CTX.us || []).some(o => o !== u && o.side === u.side && o.hp > 0 && Math.hypot(o.x - x, o.y - y) < o.r + 1);
    const s = fr * 2 + Math.cos(a - ga) * 1.5 - (blk ? 10 : 0) + Math.random() * 0.5;
    if (s > bs) {
      bs = s;
      best = { x, y };
    }
  }
  return best;
}
/* Abstand jeder Navigationszelle zum nächsten unpassierbaren Feld (in Zellen, höchstens 4) – für die Wegfindung */
function bewClr(cls) {
  const k = 'c' + cls;
  if (CTX.ff.has(k)) return CTX.ff.get(k);
  const P = passArr(cls),
    N = NX * NY,
    C = new Uint8Array(N).fill(4);
  let fr = [];
  for (let i = 0; i < N; i++)
    if (!P[i]) {
      C[i] = 0;
      fr.push(i);
    }
  for (let d = 1; d < 4 && fr.length; d++) {
    const nx = [];
    for (const i of fr) {
      const x = i % NX,
        y = (i - x) / NX;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const c = x + dx,
            r = y + dy;
          if (c < 0 || r < 0 || c >= NX || r >= NY) continue;
          const j = r * NX + c;
          if (C[j] > d) {
            C[j] = d;
            nx.push(j);
          }
        }
    }
    fr = nx;
  }
  CTX.ff.set(k, C);
  return C;
}
/* Zusatzkosten einer Zelle in flow() (20-world.js): nahe am Rand teurer */
function bewEdgeCost(cls) {
  if (!BEWX.on || cls === 'fly') return null;
  const C = bewClr(cls),
    out = new Uint8Array(C.length);
  for (let i = 0; i < C.length; i++) out[i] = C[i] >= 1 && C[i] <= 3 ? BEWX.clr[C[i] - 1] : 0;
  return out;
}
/* Gerade Linie für die ganze Breite des Blocks frei? (für steer: Wegpunkt nicht über eine Ecke anpeilen).
   Seitenlinien im Abstand der halben Breite (höchstens 4 Schritt), nur wenn der Block selbst dort steht. */
function bewWideLine(u, px, py) {
  if (!clearLine(u.cls, u.x, u.y, px, py)) return false;
  if (!BEWX.on || u.sg || u.cls === 'fly' || bewHorde(u)) return true;
  const L = Math.hypot(px - u.x, py - u.y) || 1,
    h = Math.min(4, (u.col ? Math.min(u.w, u.d) : u.w) / 2),
    nx = (-(py - u.y) / L) * h,
    ny = ((px - u.x) / L) * h;
  for (const s of [1, -1]) {
    const ax = u.x + nx * s,
      ay = u.y + ny * s;
    if (!canStand(u.cls, ax, ay)) continue;
    if (!clearLine(u.cls, ax, ay, px + nx * s, py + ny * s)) return false;
  }
  return true;
}
