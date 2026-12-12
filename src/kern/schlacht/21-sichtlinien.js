/* Autobattler · Nebel des Krieges mit Sichtlinien (Florens, 12.12.: „alle Einheiten können unbegrenzt weit gucken.
   Andere Einheiten, Hügel etc halten das auf.“) – Doc claude/sichtlinien.md

   Regel (SICHT.on = 1):
   • Jedes Regiment sieht rundum und unbegrenzt weit. Die Sicht ist je Seite geteilt (CTX.V wie bisher).
   • Was dazwischen steht, verdeckt: Hügel, Wald, Dorf, Ruinen und andere Regimenter (eigene wie feindliche).
     Gerechnet wird in 2½ D: Auge und Ziel haben eine Höhe (Boden + Körper), ein Hindernis verdeckt nur, wenn es
     über die Linie zwischen beiden ragt. Wer auf dem Hügel steht, sieht über Regimenter hinweg; Reiter und Kolosse
     ragen über Fußvolk; Flieger sieht man immer und sie sehen alles.
   • Versteckt wie bisher: im Wald und im Dorf erst ab 8 Schritt, im Kornfeld ab 15, Schattenläufer im Wald ab 3.
     Die Sicht-Werte der Einheiten (vis) zählen jetzt hier: je Punkt über 2 sieht man 2 Schritt weiter ins Versteck.
   • Wetter Nebel: die Sichtweite ist begrenzt (der alte Kegel visC: 36–95 Schritt nach Sicht-Wert und Hügel).
   • Nahkontakt (NEAR) sieht man immer.
   SICHT.on = 0: alte Sichtkegel (21-moral.js, computeV), Schlachten bitgleich zum Stand vor diesem Modul.

   Schnittstelle für KI und Aufstellung:
     sichtbar(seite, ziel)           sieht diese Seite das Regiment gerade? (nach dem letzten Sichtschritt)
     sichtFrei(a, b)                 freie Sichtlinie zwischen zwei Regimentern (ohne Versteck-Regeln)
     sichtPunkt(seite, x, y, h)      sieht irgendein Regiment der Seite den Punkt (Höhe h über Boden, Standard 1)?
     sichtStrahlen(o, blk, opt)      Sichtfeld eines Regiments, scharf an Hindernissen (Nebelmaske, 41-sicht.js)
*/
const SICHT = {
  on: 1,
  /* Körperhöhe je Klasse (Schritt) = Oberkante; Lager zählt als Einzelstück und verdeckt nicht */
  koerper: { foot: 1, heavy: 1.1, cav: 1.8, siege: 1.4, beast: 1.2, giant: 3.5, fly: 12, camp: 2 },
  /* Augenhöhe als Anteil der Körperhöhe */
  auge: 0.8,
  /* Hügel: Höhe = hgt × huegel, aber nur innerhalb der Höhenlinie (hgt > 0,5); flache Bodenwellen zählen nicht */
  huegel: 5,
  /* Deckung über dem Boden je Geländecode (TC): Wald, Dorf, Ruinen */
  decke: { 1: 4, 7: 3, 6: 1.5 },
  /* Regimenter verdecken mit diesem Anteil ihrer Breite (Lücken zwischen den Rotten) */
  dicht: 0.85,
  /* Abstand der Prüfpunkte entlang einer Sichtlinie (Schritt) */
  schritt: 1.5,
  /* Strahlen je Regiment für die Nebelmaske; ihr Prüfabstand wächst mit der Entfernung (fern um weit × Abstand) */
  strahlen: 40,
  weit: 0.04,
  /* Kanten: zwischen Nachbarstrahlen, die mehr als kante Schritt (fern: kanteRel × Abstand) verschieden weit reichen,
     bis zu tiefe mal teilen */
  kante: 1.5,
  kanteRel: 0.03,
  tiefe: 5,
  /* je Sicht-Punkt über 2: so viele Schritt weiter ins Versteck */
  spaeher: 2
};
const SICHTDECKE = (() => {
  const a = new Float32Array(16);
  for (const k in SICHT.decke) a[k] = SICHT.decke[k];
  return a;
})();
const sichtKoerper = o => SICHT.koerper[o.cls || UB(o).cls] || 1;
/* Bodenhöhe an einer Stelle (nur Hügel innerhalb der Höhenlinie) */
function sichtBoden(x, y, R) {
  R = R || (RX() ? CTX.R : null);
  if (!R) return 0;
  const h = R.hgt[ci(x, y)];
  return h > 0.5 ? h * SICHT.huegel : 0;
}
/* Oberkante eines Regiments (so hoch verdeckt es, bis dahin sieht man es) und seine Augenhöhe (SICHT.auge der Körperhöhe):
   gleich große Regimenter verdecken einander, Größere ragen darüber */
const sichtKopf = (o, R) => sichtBoden(o.x, o.y, R) + sichtKoerper(o),
  sichtAuge = (o, R) => sichtBoden(o.x, o.y, R) + sichtKoerper(o) * SICHT.auge;
/* Wer verdeckt: lebende Regimenter am Boden; Einzelkämpfer, Plänkler und Flieger nicht */
function sichtBlocker(us, R) {
  const B = [];
  for (const o of us) {
    if (o.hp <= 0 || o.sg || o.cls === 'fly' || UB(o).fly || UB(o).skir) continue;
    const w = (o.w || 2 * o.r || 2) * SICHT.dicht,
      d = o.d || w;
    B.push({ o, x: o.x, y: o.y, ax: Math.cos(o.fa || 0), ay: Math.sin(o.fa || 0), hw: w / 2, hd: d / 2, rr: Math.hypot(w, d) / 2, top: sichtKopf(o, R) });
  }
  return B;
}
/* Strecke E + t·D (t in 0..1) gegen das gedrehte Rechteck eines Blockers: [t0, t1] oder null (Liang-Barsky) */
function sichtKlipp(b, ex, ey, dx, dy) {
  const rx = ex - b.x,
    ry = ey - b.y;
  let t0 = 0,
    t1 = 1;
  /* zwei Plattenpaare: entlang der Blickrichtung (halbe Tiefe hd) und quer (halbe Breite hw) */
  for (let k = 0; k < 2; k++) {
    const p0 = k ? -rx * b.ay + ry * b.ax : rx * b.ax + ry * b.ay,
      pD = k ? -dx * b.ay + dy * b.ax : dx * b.ax + dy * b.ay,
      h = k ? b.hw : b.hd;
    if (Math.abs(pD) < 1e-9) {
      if (Math.abs(p0) > h) return null;
      continue;
    }
    let a = (-h - p0) / pD,
      c = (h - p0) / pD;
    if (a > c) {
      const z = a;
      a = c;
      c = z;
    }
    if (a > t0) t0 = a;
    if (c < t1) t1 = c;
    if (t0 > t1) return null;
  }
  return [t0, t1];
}
/* Abstand Punkt–Strecke (zum Vorsortieren der Blocker) */
function sichtAbst(px, py, ex, ey, dx, dy, L2) {
  const t = L2 > 0 ? Math.max(0, Math.min(1, ((px - ex) * dx + (py - ey) * dy) / L2)) : 0;
  return Math.hypot(px - ex - t * dx, py - ey - t * dy);
}
/* freie Linie von (ex, ey, eh) nach (tx, ty, th)? nahE/nahT: Gelände so nah an Auge/Ziel zählt nicht;
   a, b: diese Regimenter verdecken nicht (Auge und Ziel selbst) */
function sichtLinie(ex, ey, eh, tx, ty, th, nahE, nahT, blk, a, b) {
  const dx = tx - ex,
    dy = ty - ey,
    L2 = dx * dx + dy * dy,
    L = Math.sqrt(L2);
  if (L < 1e-6) return true;
  /* Regimenter zuerst (meist schneller entschieden) */
  if (blk)
    for (const q of blk) {
      if (q.o === a || q.o === b) continue;
      if (sichtAbst(q.x, q.y, ex, ey, dx, dy, L2) > q.rr) continue;
      const k = sichtKlipp(q, ex, ey, dx, dy);
      if (!k) continue;
      /* die Linie steigt oder fällt gleichmäßig: tiefster Punkt über dem Rechteck an einem der Enden */
      const lo = Math.min(eh + (th - eh) * k[0], eh + (th - eh) * k[1]);
      if (q.top > lo) return false;
    }
  if (!RX()) return true;
  const n = Math.ceil(L / SICHT.schritt);
  /* wer selbst im Wald oder Dorf steht, sieht aus seiner Deckung hinaus: Deckung zählt erst nach ihrem Rand */
  let raus = SICHTDECKE[CTX.R.ter[ci(ex, ey)]] > 0;
  for (let j = 1; j < n; j++) {
    const s = j / n,
      dE = s * L,
      i = ci(ex + dx * s, ey + dy * s),
      dk = SICHTDECKE[CTX.R.ter[i]];
    if (raus && !dk) raus = false;
    if (dE < nahE || L - dE < nahT) continue;
    const h = CTX.R.hgt[i],
      g = (h > 0.5 ? h * SICHT.huegel : 0) + (raus ? 0 : dk);
    if (g > eh + (th - eh) * s) return false;
  }
  return true;
}
/* freie Sichtlinie zwischen zwei Regimentern (ohne Versteck, Wetter und Nahkontakt) */
function sichtFrei(w, o, blk, nahT) {
  if (UB(w).fly || UB(o).fly || w.cls === 'fly' || o.cls === 'fly') return true;
  return sichtLinie(w.x, w.y, sichtAuge(w), o.x, o.y, sichtKopf(o), w.r * 0.6, nahT === undefined ? o.r + 1 : nahT, blk || SL.blk, w, o);
}
/* Zustand des letzten Sichtschritts: Blocker und wer zuletzt wen gesehen hat (dieses Auge zuerst prüfen) */
const SL = { blk: null, seer: [new Map(), new Map()] };
/* Ersatz für computeV (21-moral.js) bei SICHT.on */
function sichtV(us) {
  const al = us.filter(o => o.hp > 0),
    blk = sichtBlocker(al),
    nebel = CTX && CTX.w === 'nebel';
  SL.blk = blk;
  if (CTX.t === 0 || !SL.ctx || SL.ctx !== CTX) {
    SL.ctx = CTX;
    SL.seer = [new Map(), new Map()];
  }
  for (const s of [0, 1]) {
    const V = new Set(),
      eyes = al.filter(o => o.side === s),
      seer = SL.seer[s];
    for (const o of al) {
      if (o.side === s) continue;
      const fo = inForest(o),
        lim = fo && UB(o).stealth ? 3 : fo || inVillage(o) ? 8 : inField(o) ? 15 : 0,
        last = seer.get(o.id),
        order = last ? [last, ...eyes.filter(w => w !== last)] : eyes;
      for (const w of order) {
        if (w.hp <= 0 || w.side !== s) continue;
        const d = dist(w, o),
          near = d <= NEAR + o.r + w.r,
          spae = Math.max(0, (UB(w).vis || 2) + (w.vx || 0) - 2) * SICHT.spaeher;
        if (lim && d > lim + spae + o.r + w.r) continue;
        if (o.shade && d > 15 + spae + o.r + w.r) continue;
        if (!near) {
          if (nebel && d > visC(w) + o.r) continue;
          /* im Versteck: die Deckung um das Ziel selbst verdeckt nicht (die Versteck-Regel oben entscheidet) */
          if (!sichtFrei(w, o, blk, o.r + 1 + (lim ? Math.min(d, lim + spae) : 0))) continue;
        }
        V.add(o.id);
        seer.set(o.id, w);
        break;
      }
    }
    CTX.V[s] = V;
    for (const o of al)
      if (o.side !== s && V.has(o.id)) CTX.mem[s].set(o.id, { x: o.x, y: o.y, t: CTX.t, k: !!UB(o).king });
  }
}
/* sieht die Seite das Regiment gerade? */
const sichtbar = (seite, ziel) => !!(CTX && CTX.V && CTX.V[seite] && ziel && CTX.V[seite].has(ziel.id));
/* sieht irgendein Regiment der Seite den Punkt (x, y) in Höhe h über dem Boden? (für KI: Deckung suchen, Späher) */
function sichtPunkt(seite, x, y, h) {
  const th = sichtBoden(x, y) + (h === undefined ? 1 : h),
    us = (CTX && CTX.us) || [],
    blk = SL.blk || sichtBlocker(us.filter(o => o.hp > 0));
  for (const w of us) {
    if (w.hp <= 0 || w.side !== seite) continue;
    if (UB(w).fly || w.cls === 'fly') return true;
    if (Math.hypot(w.x - x, w.y - y) <= NEAR + w.r) return true;
    if (CTX.w === 'nebel' && Math.hypot(w.x - x, w.y - y) > visC(w)) continue;
    if (sichtLinie(w.x, w.y, sichtAuge(w), x, y, th, w.r * 0.6, 0.5, blk, w, null)) return true;
  }
  return false;
}
/* Sichtfeld eines Regiments für die Nebelmaske (41-sicht.js): Strahlen rundum, Winkel relativ zur Blickrichtung.
   Je Strahl die Länge, bis zu der ein stehender Mann (Höhe 1) noch zu sehen wäre. Scharfe Kanten (Florens, 12.12.:
   „Die Sichtlinie sollte scharf an den Hindernissen gezeichnet sein.“): Wo zwei Nachbarstrahlen verschieden weit reichen
   und die Mitte nicht auf der geraden Kante dazwischen liegt, wird geteilt (SICHT.tiefe mal), bis die Schattengrenze auf
   Bruchteile eines Grads sitzt. Ergebnis { a: Winkel aufsteigend, l: Längen }.
   Gerechnet wird beim Abspielen, nur für den gezeigten Schritt (nicht in der Simulation): opt.R = Gelände dieses
   Schritts (frameR), opt.neb = Sichtweite bei Nebelwetter. Ohne opt: Gelände und Wetter der laufenden Schlacht (CTX). */
function sichtStrahlen(o, blk, opt) {
  /* Felder des Regiments einmal lesen: Regimenter haben viele Formen, Zugriffe in der Schleife wären langsam */
  const K = SICHT.strahlen,
    ox = o.x,
    oy = o.y,
    fa = o.fa || 0,
    fly = UB(o).fly || o.cls === 'fly',
    R0 = (opt && opt.R) || (RX() ? CTX.R : null),
    eh = sichtAuge(o, R0),
    neb = opt ? opt.neb || 1e9 : CTX && CTX.w === 'nebel' ? visC(o) : 1e9,
    s0 = Math.max(1, o.r * 0.6),
    near = (blk || []).filter(q => q.o !== o),
    R = fly ? null : R0,
    BO = R ? sichtBloecke(R) : null,
    BWs = (GW + 3) >> 2,
    raus = R ? SICHTDECKE[R.ter[ci(ox, oy)]] > 0 : false,
    PI2 = 2 * Math.PI;
  /* ein Strahl im Winkel rel (zur Blickrichtung) */
  const strahl = rel => {
    const a = fa + rel,
      cx = Math.cos(a),
      cy = Math.sin(a);
    /* bis zum Kartenrand (im Nebelwetter höchstens visC) */
    const Lm = Math.max(0, Math.min(cx > 1e-9 ? (GW - ox) / cx : cx < -1e-9 ? -ox / cx : 1e9, cy > 1e-9 ? (GH - oy) / cy : cy < -1e-9 ? -oy / cy : 1e9, neb));
    if (!R) return Lm;
    /* Regimenter auf diesem Strahl: [Anfang, Ende, Steigung des Schattens] */
    const iv = [];
    for (const q of near) {
      const rx = q.x - ox,
        ry = q.y - oy,
        along = rx * cx + ry * cy;
      if (along < -q.rr || along > Lm + q.rr || Math.abs(-rx * cy + ry * cx) > q.rr) continue;
      const kk = sichtKlipp(q, ox, oy, cx * Lm, cy * Lm);
      if (!kk) continue;
      const a0 = Math.max(s0, kk[0] * Lm),
        a1 = Math.max(a0 + 0.01, kk[1] * Lm),
        dz = q.top - eh;
      iv.push([a0, a1, dz > 0 ? dz / a0 : dz / a1]);
    }
    if (iv.length > 1) iv.sort((p, q) => p[0] - q[0]);
    return sichtMarsch(R.hgt, R.ter, BO, BWs, GW, GH, ox, oy, cx, cy, s0, Lm, eh, iv, raus);
  };
  const A = [],
    L = [];
  for (let k = 0; k < K; k++) {
    A.push((k * PI2) / K);
    L.push(strahl(A[k]));
  }
  /* Kanten verfeinern: teilen, solange die Mitte nicht auf der Geraden zwischen den Nachbarn liegt */
  const kante = SICHT.kante,
    VA = [],
    VL = [];
  const teile = (a, la, b, lb, t) => {
    const tol = Math.max(kante, SICHT.kanteRel * Math.min(la, lb));
    if (t <= 0 || Math.abs(la - lb) <= tol) return;
    const m = (a + b) / 2,
      lm = strahl(m);
    /* glatt: die Mitte liegt (fast) auf der geraden Kante zwischen den Nachbarecken – Waldrand, Hügelkante */
    const px = Math.cos(a) * la,
      py = Math.sin(a) * la,
      ex = Math.cos(b) * lb - px,
      ey = Math.sin(b) * lb - py,
      dx = Math.cos(m),
      dy = Math.sin(m),
      den = dx * ey - dy * ex,
      sehne = Math.abs(den) > 1e-9 ? (px * ey - py * ex) / den : (la + lb) / 2,
      glatt = Math.abs(lm - sehne) <= tol;
    if (!glatt) teile(a, la, m, lm, t - 1);
    VA.push(m);
    VL.push(lm);
    if (!glatt) teile(m, lm, b, lb, t - 1);
  };
  for (let k = 0; k < K; k++) {
    VA.push(A[k]);
    VL.push(L[k]);
    teile(A[k], L[k], k + 1 < K ? A[k + 1] : PI2, L[(k + 1) % K], SICHT.tiefe);
  }
  return { a: Float32Array.from(VA), l: Float32Array.from(VL) };
}
/* ein Strahl der Nebelmaske (aus sichtStrahlen): nur Zahlen und Felder, damit die Schleife schnell übersetzt bleibt.
   Horizont-Verfahren: m = steilster Blockwinkel bisher; ein stehender Mann (Höhe 1) ist sichtbar, solange sein
   Winkel nicht darunter liegt. iv = Regimenter auf dem Strahl [Anfang, Ende, Steigung ihres Schattens]. */
function sichtMarsch(HG, TR, BO, BWs, gw, gh, ox, oy, cx, cy, s0, Lm, eh, iv, raus) {
  const st = SICHT.schritt,
    weit = SICHT.weit,
    hu = SICHT.huegel,
    D = SICHTDECKE,
    nv = iv.length;
  let m = -1e9,
    vi = 0,
    sPrev = s0;
  for (let s = s0; s < Lm; ) {
    while (vi < nv && iv[vi][1] <= s) {
      if (iv[vi][2] > m) m = iv[vi][2];
      if (iv[vi][1] > sPrev) sPrev = iv[vi][1]; /* Schatten beginnt frühestens am Ende des Regiments */
      vi++;
    }
    const auf = vi < nv && iv[vi][0] <= s; /* auf dem Regiment selbst: sichtbar */
    /* innerhalb der Karte (Lm endet am Rand): Zellindex direkt statt ci() */
    const X = ox + cx * s,
      Y = oy + cy * s,
      xi = X < gw ? (X > 0 ? X | 0 : 0) : gw - 1,
      yi = Y < gh ? (Y > 0 ? Y | 0 : 0) : gh - 1,
      i = yi * gw + xi,
      hg = HG[i],
      g = hg > 0.5 ? hg * hu : 0;
    if (!auf && (g + 1 - eh) / s < m - 1e-6) return sichtGenau(HG, TR, gw, gh, ox, oy, cx, cy, sPrev, s, eh, m, hu);
    const dk = D[TR[i]];
    if (raus && dk === 0) raus = false;
    if (!auf) {
      const q = (g + (raus ? 0 : dk) - eh) / s;
      if (q > m) m = q;
    }
    let nx = s + (s * weit > st ? s * weit : st);
    /* Block ohne Hügel und Deckung: flacher Boden wirft keinen Schatten auf flachen Boden – bis zum Blockrand
       springen, aber nicht über Anfang oder Ende des nächsten Regiments hinweg */
    if (BO[(yi >> 2) * BWs + (xi >> 2)] === 0) {
      const ex = cx > 1e-9 ? (((xi >> 2) + 1) * 4 - X) / cx : cx < -1e-9 ? (X - (xi >> 2) * 4) / -cx : 1e9,
        ey = cy > 1e-9 ? (((yi >> 2) + 1) * 4 - Y) / cy : cy < -1e-9 ? (Y - (yi >> 2) * 4) / -cy : 1e9,
        j = s + (ex < ey ? ex : ey) + 0.05;
      if (j > nx) nx = j;
      if (vi < nv) {
        const lim = auf ? iv[vi][1] : iv[vi][0],
          l2 = lim > s + 0.05 ? lim : s + 0.05;
        if (l2 < nx) nx = l2;
      }
    }
    sPrev = s;
    s = nx;
  }
  return Lm;
}
/* Schattenanfang zwischen zwei Prüfpunkten genauer suchen (Halbieren, 4 Schritte): ab wo ist ein stehender Mann bei
   gleichem Blockwinkel m nicht mehr zu sehen? Ohne das sprang die Grenze mit dem Prüfabstand (bis 4 Schritt). */
function sichtGenau(HG, TR, gw, gh, ox, oy, cx, cy, a, b, eh, m, hu) {
  for (let k = 0; k < 4; k++) {
    const s = (a + b) / 2,
      X = ox + cx * s,
      Y = oy + cy * s,
      xi = X < gw ? (X > 0 ? X | 0 : 0) : gw - 1,
      yi = Y < gh ? (Y > 0 ? Y | 0 : 0) : gh - 1,
      hg = HG[yi * gw + xi],
      g = hg > 0.5 ? hg * hu : 0;
    if ((g + 1 - eh) / s < m - 1e-6) b = s;
    else a = s;
  }
  return b;
}
/* Blöcke 4 × 4 Zellen: 1 = darin liegt Hügel oder Deckung. Je Karte einmal, neu, wenn sich das Gelände in der
   Schlacht ändert (CTX.mods: Wald wächst, Hügel entsteht; beim Abspielen hat jeder Geländestand sein eigenes R) */
function sichtBloecke(R) {
  const key = (CTX && CTX.R === R && CTX.mods ? CTX.mods.length : 0) + ':' + GW + 'x' + GH;
  if (R._sb && R._sbk === key) return R._sb;
  const bw = (GW + 3) >> 2,
    bh = (GH + 3) >> 2,
    B = new Uint8Array(bw * bh);
  for (let y = 0; y < GH; y++)
    for (let x = 0; x < GW; x++) {
      const i = y * GW + x;
      if (R.hgt[i] > 0.5 || SICHTDECKE[R.ter[i]]) B[(y >> 2) * bw + (x >> 2)] = 1;
    }
  Object.defineProperty(R, '_sb', { value: B, writable: true, configurable: true, enumerable: false });
  Object.defineProperty(R, '_sbk', { value: key, writable: true, configurable: true, enumerable: false });
  return B;
}
/* Sichtweite bei Nebelwetter beim Abspielen (wie visC, ohne Schlachtzustand: Sicht-Wert minus Nebel, ohne Hügel) */
const sichtNebelW = o => Math.min(95, Math.round(Math.max(8, ((U[o.t] && U[o.t].vis) || 2) * 10 - 10) * 1.8));
