/* Autobattler · Kampfsimulation */
let CTX = null;
const MVX = {
  dead: 0.2,
  lp: 0.35,
  look: 2.2,
  edge: 0.3,
  ecol: 1,
  lane: 1,
  mway: 1,
  res: 0,
  coh: 1,
  tlook: 0.9,
  wcol: 0.35
};
/* tlook: Gelände nur so weit vorausprüfen, wie das Regiment in knapp 1 s marschiert (Freunde weiter: look);
   wcol: Kolonne erst ab dieser Wassertiefe (Anteil der Watgrenze) – seichte Furten durchquert der Block in Linie */
const setFa = (o, a) => {
    o.fa = a;
    o.ca = Math.cos(a);
    o.sa = Math.sin(a);
  },
  ext = (o, nx, ny) =>
    (o.d / 2) * Math.abs((o.ca ?? Math.cos(o.fa)) * nx + (o.sa ?? Math.sin(o.fa)) * ny) +
    (o.w / 2) * Math.abs(-(o.sa ?? Math.sin(o.fa)) * nx + (o.ca ?? Math.cos(o.fa)) * ny);
function sat(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  let gap = -1e9,
    ov = 1e9,
    mx = 0,
    my = 0;
  for (const o of [a, b]) {
    const c = o.ca ?? Math.cos(o.fa),
      s = o.sa ?? Math.sin(o.fa);
    for (let k = 0; k < 2; k++) {
      const nx = k ? -s : c,
        ny = k ? c : s,
        p = dx * nx + dy * ny,
        sep = Math.abs(p) - ext(a, nx, ny) - ext(b, nx, ny);
      if (sep > gap) gap = sep;
      if (-sep < ov) {
        ov = -sep;
        const g = p < 0 ? -1 : 1;
        mx = nx * g;
        my = ny * g;
      }
    }
  }
  return { gap, ov, mx, my };
}
/* Fähigkeiten eines Regiments im Kampf: angeboren (U) plus Essenz (o.B, aus bu) */
const UB = o => o.B || U[o.t];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  gapAB = (a, b) => (a.w ? sat(a, b).gap : dist(a, b) - a.r - b.r),
  angD = (a, b) => {
    let d = Math.abs(a - b) % (2 * Math.PI);
    return d > Math.PI ? 2 * Math.PI - d : d;
  },
  low = a => a.sort((p, q) => p.hp - q.hp)[0];
/* Bewegliche Truppen (Reiterei, Tiere, Flieger): rf = Faktor auf die Zeit zum Umformieren (Kehrtwende im Stand),
   ld = Zuschlag auf die Standhaftigkeit. 1 / 0 = wie alle anderen.
   Messung Nov 2026 (je 1000 gleiche Schlachten): Reiterei formierte 13 % ihrer Zeit um (Fußvolk 6 %) und floh in 17 %
   der Einsätze (Fußvolk 7 %). Mit 0,25 / +2: Flucht 6 %, Regimenter ohne jeden Schaden 17 → 12 % (Jäger 29 → 20 %). */
const MOBX = { rf: 0.25, ld: 2 };
const isMobile = u => u.cls === 'cav' || u.cls === 'beast' || u.cls === 'fly';
/* Drehen am Wasser (Dez 2026): Schwenken und Drehen prüften nur den Mittelpunkt – ein breiter Block drehte seine
   Ecken in den Fluss und blieb danach halb im Wasser stehen. Jetzt zählt der Umriss (6 Punkte wie spotRect):
   wird er nasser als vorher, rückt der Block bis zur halben Tiefe/Breite vom Wasser weg; geht das nicht, unterbleibt
   die Drehung. Wer schon in einer Furt steht, darf weiter drehen, solange es nicht schlechter wird. */
const SHORE = { on: true }; /* Schalter für Messungen (aus = Verhalten bis 0.19) */
const WETPTS = [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1]];
function wetPts(u, x, y) {
  if (u.sg || u.cls === 'fly' || u.cls === 'camp' || !CTX || !CTX.R) return [];
  const wd = CL[u.cls] ? CL[u.cls].wd : 0.8,
    out = [];
  for (const [a, b] of WETPTS) {
    const px = x + u.ca * a * u.d * 0.42 - u.sa * b * u.w * 0.42,
      py = y + u.sa * a * u.d * 0.42 + u.ca * b * u.w * 0.42;
    if (px < 0 || py < 0 || px > GW || py > GH) continue;
    if (dR(CTX.R, px, py) > wd) out.push([px, py]);
  }
  return out;
}
/* nach einer Drehung aufrufen (fa ist schon neu): true = Lage in Ordnung (evtl. verschoben), false = zurücknehmen */
function shoreOk(u, n0, ov0) {
  if (!SHORE.on || bewLoose(u)) return true;
  const W = wetPts(u, u.x, u.y);
  if (W.length <= n0) return true;
  let vx = 0,
    vy = 0;
  for (const [px, py] of W) {
    vx += u.x - px;
    vy += u.y - py;
  }
  const L = Math.hypot(vx, vy) || 1,
    ox = u.x,
    oy = u.y,
    far = Math.max(u.w, u.d) / 2;
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const x = ox + (vx / L) * far * k,
      y = oy + (vy / L) * far * k;
    if (x <= u.r || x >= GW - u.r || y <= u.r || y >= GH - u.r) continue;
    if (wetPts(u, x, y).length <= n0 && tryPos(u, x, y, ov0)) return true;
  }
  u.x = ox;
  u.y = oy;
  return false;
}
/* Drehen (Florens, 2.12.2026) – drei Arten:
   Schwenken: Drehung um die vordere Ecke; die äußere Ecke läuft auf dem Kreisbogen mit wh + whD × Disziplin des
     Höchsttempos – träge, stark abhängig von der Disziplin (Florens 2.12.: 22 % bei Disziplin 1 bis 80 % bei 10).
   Auf der Stelle drehen: die Figuren drehen sich, der Block richtet sich stufenlos neu aus – langsamer als Schwenken
     (Anteil spot der Schwenkgeschwindigkeit).
   Wende: 90° (Flanke wird Front – der Block wird zur Kolonne, so breit, wie er vorher tief war) oder 180° (Kehrt).
     Feste Zeit drill + drillD × (10 − Disziplin); gewählt, wenn sie samt Restdrehung schneller ist als Schwenken
     bzw. Drehen. Eine 90°-Wende nur im Stand (im Marsch wird geschwenkt, Florens 2.12.) und weiter als near Schritt
     vom Feind. Im Nahkampf (Gegner seitlich) wird ebenfalls die Flanke zur Front, siehe actMelee.
   Zurück aus der Wende-Kolonne in die Linie: Umformen im Stand, ref + refD × (10 − Disziplin) + Breite × refW Sekunden
     (bei Feind in der Nähe oder wenn keine Kolonne mehr gebraucht wird). Eine weitere 90°-Wende macht wieder eine Linie.
   Bewegliche Truppen (Reiterei, Tiere, Flieger) wenden und formen um MOBX.rf so schnell. on: 0 = Verhalten bis 0.19 */
const TURN = { on: 1, q: 1, wh: 0.155, whD: 0.0645, spot: 0.6, drill: 1, drillD: 1.5 / 9, cd: 3, cdD: 0.6, near: 18, ref: 1, refD: 0.5, refW: 0.05 };
const mobF = u => (isMobile(u) ? MOBX.rf : 1),
  drillT = u => (TURN.drill + TURN.drillD * (10 - (u.dis || 5))) * mobF(u),
  refT = u => (TURN.ref + TURN.refD * (10 - (u.dis || 5)) + u.w * TURN.refW) * mobF(u);
/* größte Drehung je Takt beim Schwenken: die äußere Ecke (Abstand Breite) läuft mit dem Höchsttempo (full)
   bzw. mit dem Anteil nach Disziplin */
function wheelStep(u, full) {
  const sp = Math.max(0.5, u.spd * spF(u)) * DT,
    k = full ? 1 : Math.min(1, TURN.wh + TURN.whD * (u.dis || 5));
  return Math.min((u.cls === 'cav' || u.cls === 'fly' ? 2.6 : u.cls === 'siege' ? 1 : 1.7) * DT, Math.max(0.12, sp / Math.max(1, u.w))) * k;
}
/* 90°-Wende erlaubt? Nicht im Nahkampf, nicht nahe am Feind, nicht aus einer Marschkolonne */
function quarterOK(u) {
  if (u.pin || u.flee || (u.col && !u.qcol)) return false;
  return !(CTX.us || []).some(o => o.side !== u.side && o.hp > 0 && !UB(o).king && gapAB(u, o) <= TURN.near);
}
/* Lohnt eine Wende? Liefert { a, q } (Zielblick, q = 90°-Wende) oder null */
function drillPick(u, d, mx, still) {
  const k = Math.round(Math.abs(d) / (Math.PI / 2));
  /* ruhiges Drehen (21-bewegung.js): Wende erst, wenn der Wunsch anhält; 90° im Marsch nur bei weitem Ziel */
  if (k >= 1 && !bewDrillOK(u, k, Math.sign(d), still)) return null;
  if (k < 1 || (CTX.t - (u.lastRf ?? -9) <= TURN.cd + (10 - (u.dis || 5)) * TURN.cdD)) return null;
  if (k === 1 && (!TURN.q || !still || !quarterOK(u))) return null;
  const rem = Math.abs(Math.abs(d) - k * (Math.PI / 2)),
    rate = mx / DT,
    /* eine 90°-Wende aus der Linie kostet später das Zurückformen */
    back = k === 1 && !u.qcol && u.fm !== 'square' && !bewHorde(u) ? refT(u) : 0;
  if (drillT(u) + back + rem / rate >= Math.abs(d) / rate) return null;
  return { a: u.fa + Math.sign(d) * k * (Math.PI / 2), q: k === 1 && u.fm !== 'square' && !bewHorde(u) };
}
/* Ende einer Wende bzw. eines Umformens (aus actStatus): neuer Blick, bei 90° Kolonne ↔ Linie */
function rfDone(u) {
  const n0 = wetPts(u, u.x, u.y).length,
    fa0 = u.fa,
    ov0 = friendOv(u);
  u.rfT = 0;
  setFa(u, u.rfA);
  if (u.rfQ || u.rfL) {
    const rk = u.rk;
    u.qcol = u.rfL ? false : !u.qcol;
    u.col = u.qcol;
    u.colW = u.qcol ? Math.max(2, rk) : 0;
    updForm(u);
  }
  u.rfQ = u.rfL = 0;
  if (!shoreOk(u, n0, ov0)) setFa(u, fa0);
}
/* Wende-Kolonne zurück in die Linie: Umformen im Stand */
function qcolBack(u) {
  if (!u.qcol || u.rfT || u.pin) return;
  u.rfT = CTX.t + refT(u);
  u.rfA = u.fa;
  u.rfL = 1;
}
function turnTo(u, a, noWheel) {
  if (u.sg) {
    setFa(u, a);
    return 1;
  }
  /* Karree dreht sich nur im Nahkampf (21-bewegung.js) */
  if (!u.rfT && bewKarreeFest(u)) return 1;
  const t = CTX ? CTX.t : 0;
  if (u.rfT) {
    if (t < u.rfT) return 0;
    rfDone(u);
    return 1;
  }
  let d = a - u.fa;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  if (Math.abs(d) < 0.02) return 1;
  const ds = u.dis || 5;
  const sp = Math.max(0.5, u.spd * spF(u)) * DT,
    mx = TURN.on
      ? wheelStep(u) * (noWheel ? TURN.spot : 1)
      : wheelStep(u, 1) * (noWheel ? 0.25 + 0.05 * ds : 0.5 + 0.06 * ds);
  if (TURN.on) {
    /* Wende um 90° oder 180°, wenn sie schneller ist */
    const dr = CTX && drillPick(u, d, mx, noWheel);
    if (dr) {
      u.rfT = t + drillT(u);
      u.rfA = dr.a;
      u.rfQ = dr.q ? 1 : 0;
      u.lastRf = t;
      return 0;
    }
  } else if (Math.abs(d) > 2 && t - (u.lastRf ?? -9) > 3 + (10 - ds) * 0.6) {
    /* bis 0.19: große Wendungen erzwingen ein Umformen */
    u.rfT = t + (1 + (10 - ds) * 0.5 + u.w * 0.05) * mobF(u);
    u.rfA = a;
    u.lastRf = t;
    return 0;
  }
  const ox0 = u.x,
    oy0 = u.y,
    ovT = friendOv(u),
    wet0 = wetPts(u, u.x, u.y).length;
  const dd = Math.max(-mx, Math.min(mx, d));
  if (!noWheel) {
    const sg = dd > 0 ? 1 : -1,
      fx = u.x + (u.ca * u.d) / 2,
      fy = u.y + (u.sa * u.d) / 2,
      px = fx - (u.sa * sg * u.w) / 2,
      py = fy + (u.ca * sg * u.w) / 2,
      c = Math.cos(dd),
      s = Math.sin(dd),
      rx = u.x - px,
      ry = u.y - py,
      nx = px + rx * c - ry * s,
      ny = py + rx * s + ry * c;
    if (canStand(u.cls, nx, ny) && nx > u.r && nx < GW - u.r && ny > u.r && ny < GH - u.r) {
      u.x = nx;
      u.y = ny;
    }
  }
  {
    /* Schwenken darf nicht in einen Freund hineindrehen: sonst auf der Stelle drehen, sonst gar nicht */
    const ov0 = ovT,
      fa0 = u.fa;
    setFa(u, u.fa + dd);
    if (friendOv(u) > Math.max(ov0 + 0.01, OVTOL)) {
      u.x = ox0;
      u.y = oy0;
      if (friendOv(u) > Math.max(ov0 + 0.01, OVTOL)) {
        setFa(u, fa0);
        return 0;
      }
    }
    /* nicht in den Fluss drehen (siehe shoreOk) */
    if (!shoreOk(u, wet0, ov0)) {
      u.x = ox0;
      u.y = oy0;
      setFa(u, fa0);
      return 0;
    }
  }
  return Math.max(0, 1 - (Math.abs(dd) * u.w) / sp) * Math.max(0.3, Math.cos(d - dd));
}
/* Marschieren wie echte Soldaten: Ein Regiment geht nur nach vorn (in Blickrichtung); um die Richtung zu
   ändern, schwenkt es (turnTo). Steht das Ziel schräg, geht es langsamer und biegt dabei ein – so entstehen
   Bögen statt seitlichem Rutschen. Aus dem Stand braucht es etwa eine Sekunde bis zum vollen Marschtempo. */
const ACCT = { foot: 1, heavy: 1.3, cav: 1.6, beast: 0.8, fly: 0.8, siege: 2, giant: 1.5, camp: 1 };
/* Kleine Überlappung während eines Takts ist erlaubt – separate() löst sie am Ende des Takts vollständig auf.
   So können Regimenter dicht nebeneinander noch drehen und sich vorbeischieben, statt festzustecken. */
const OVTOL = 0.6;
/* Harte Regel: eigene Regimenter überlappen nicht. Summe der Überlappung mit Freunden (ohne Lager) */
function friendOv(u) {
  if (!CTX || !CTX.us || UB(u).king) return 0;
  let s = 0;
  for (const o of CTX.us) {
    if (o === u || o.side !== u.side || o.hp <= 0 || UB(o).king || flyPast(u, o)) continue;
    if (Math.abs(o.x - u.x) > o.r + u.r || Math.abs(o.y - u.y) > o.r + u.r) continue;
    const g = sat(u, o).gap;
    if (g < -0.05) s += -g;
  }
  return s;
}
/* Marschieren am Ufer (Dez 2026): steht die Mitte an Land, darf der Umriss beim Gehen nicht nasser werden
   (sonst schob sich ein breiter Block mit einem Flügel in den Fluss). Wer durch eine Furt geht (Mitte im Wasser),
   bleibt frei – breite Regimenter waten am Furtrand, so ist die Furt gedacht. wet0 = nasse Punkte vor dem Schritt. */
const SHOREMV = { on: true, wetC: 0.05 }; /* on: false = Verhalten bis 0.19 (für Messungen) */
function shoreStep(u, x, y, wet0) {
  if (!SHOREMV.on || wet0 == null || !CTX || !CTX.R || bewLoose(u)) return true;
  if (dR(CTX.R, x, y) > SHOREMV.wetC) return true;
  return wetPts(u, x, y).length <= wet0;
}
/* Platz probieren: nur annehmen, wenn er stehbar ist und die Überlappung mit Freunden nicht wächst */
function tryPos(u, x, y, ov0, wet0) {
  if (!canStand(u.cls, x, y)) return false;
  if (!shoreStep(u, x, y, wet0)) return false;
  const ox = u.x,
    oy = u.y;
  u.x = x;
  u.y = y;
  if (friendOv(u) > Math.max(ov0 + 0.01, OVTOL)) {
    u.x = ox;
    u.y = oy;
    return false;
  }
  return true;
}
/* Entschlossen wie in Total War: ein marschierendes Regiment hält erst an, wenn „stehen bleiben“ zwei Takte
   lang gilt (sonst einen Takt weiter zum alten Ziel); ein stehendes läuft erst los, wenn das Ziel zwei Takte
   lang ruft. So verschwinden kurze Stopps und Anfahrer. */
function resolute(u, goal) {
  const moving = u.stl === 0;
  u.stayN = goal.stay ? (u.stayN || 0) + 1 : 0;
  u.goN = goal.stay ? 0 : (u.goN || 0) + 1;
  if (goal.stay && moving && u.stayN < 2 && u.lg) return u.lg;
  if (!goal.stay && !moving && u.goN < 2 && u.stl < 3) return STAY;
  if (!goal.stay) u.lg = { x: goal.x, y: goal.y };
  return goal;
}
function moveU(u, dx, dy, mult, back) {
  const L = Math.hypot(dx, dy);
  if (L < 0.05) return false;
  /* Gleichmäßig marschieren wie in Total War: die Sollrichtung wird geglättet und kleine Abweichungen
     (unter ~7°, bei weitem Ziel) werden ignoriert – kein Zucken, kein Hin-und-her-Schwenken */
  const want = Math.atan2(dy, dx);
  /* Karree marschiert in jede Richtung, ohne sich zu drehen (21-bewegung.js) */
  const sq = !back && bewKarreeMarsch(u);
  if (sq) back = 1;
  if (!back && !u.sg) {
    if (u.hd == null || CTX.t - u.hdT > DT * 1.5) u.hd = want;
    const e = Math.atan2(Math.sin(want - u.hd), Math.cos(want - u.hd));
    if (Math.abs(e) > 1.2) u.hd = want;
    else if (Math.abs(e) > (L > 6 ? MVX.dead : 0.03)) u.hd += e * MVX.lp;
    u.hdT = CTX.t;
  }
  /* Front halten (23-lines.js): Fußvolk der Linie bleibt zum Feind ausgerichtet und zieht seitwärts nach */
  u.gL = L; /* Abstand zum Ziel – für die Wende im Marsch (21-bewegung.js) */
  const lh = back || u.sg ? null : lineFace(u, want);
  const hd = back || u.sg ? want : lh ? lh.fa : u.hd;
  const al = sq ? 1 : back ? 0.6 : turnTo(u, bewSteady(u, hd));
  u.acc = Math.min(1, (u.acc || 0) + DT / (ACCT[u.cls] || 1));
  /* vorwärts: Anteil der Zielrichtung, der in Blickrichtung liegt; Einzelkämpfer drehen sofort */
  const fwd = back || u.sg ? 1 : lh ? lh.k : Math.max(0, Math.cos(hd - u.fa)),
    mvx = back || u.sg ? dx / L : lh ? lh.mx : u.ca,
    mvy = back || u.sg ? dy / L : lh ? lh.my : u.sa,
    s = Math.min(L, u.spd * spF(u) * DT * (mult || 1) * (u.gvS || 1) * al * (0.35 + 0.65 * u.acc)) * (fwd < 0.25 ? 0 : fwd),
    cx = v => Math.max(u.r, Math.min(GW - u.r, v)),
    cy = v => Math.max(u.r, Math.min(GH - u.r, v)),
    nx = cx(u.x + mvx * s),
    ny = cy(u.y + mvy * s),
    ox = u.x,
    oy = u.y;
  if (s <= 0) return true;
  const ov0 = friendOv(u),
    wet0 = SHOREMV.on ? wetPts(u, u.x, u.y).length : null;
  if (tryPos(u, nx, ny, ov0, wet0)) {
    /* frei */
  } else {
    /* Hindernis (Ufer, Furtrand): seitlich versetzt weiterlaufen statt hängenzubleiben */
    const a0 = back || u.sg ? Math.atan2(dy, dx) : u.fa;
    let ok = false;
    /* nur kleine Ausweichschritte zur Seite; größere Umwege macht der Block durch Schwenken */
    for (const da of [0.45, -0.45, 0.9, -0.9, 1.35, -1.35]) {
      const x2 = cx(u.x + Math.cos(a0 + da) * s * 0.7),
        y2 = cy(u.y + Math.sin(a0 + da) * s * 0.7);
      if (tryPos(u, x2, y2, ov0, wet0)) {
        ok = true;
        break;
      }
    }
    if (!ok) {
      /* von einem Freund blockiert: an ihm vorbei – Umgehungspunkt seitlich neben ihm, kurz warten */
      u.blkT = CTX.t + 2;
      const b = (CTX.us || [])
        .filter(o => o !== u && o.side === u.side && o.hp > 0 && !UB(o).king)
        .sort((p, q) => dist(u, p) - dist(u, q))[0];
      if (b && dist(u, b) <= u.r + b.r + 1 && !back) {
        const px = -b.sa,
          py = b.ca,
          off = b.w / 2 + u.w / 2 + 1.5,
          sd = (u.x - b.x) * px + (u.y - b.y) * py >= 0 ? 1 : -1,
          cand = [sd, -sd].map(k => ({ x: b.x + px * off * k, y: b.y + py * off * k })),
          ok2 = cand.find(p => canStand(u.cls, p.x, p.y) && p.x > u.r && p.x < GW - u.r);
        if (ok2) u.byp = { x: ok2.x, y: ok2.y, t: CTX.t + 3 };
      }
      return false;
    }
  }
  u.trav = (u.trav || 0) + Math.hypot(u.x - ox, u.y - oy);
  u.run = (u.run || 0) + Math.hypot(u.x - ox, u.y - oy);
  const B = UB(u);
  if (B.lavaT && u.trav >= 5) {
    u.trav = 0;
    addMod({ k: 'L', x: ox, y: oy, r: 2.5 });
  }
  if (B.crush && (inForest(u) || inFort(u))) {
    addMod({ k: 'C', x: u.x, y: u.y, r: 3.5 });
    CTX.ev.push({ k: 'terra', a: [u.x, u.y], b: [u.x, u.y], id: u.id, tid: u.id, side: u.side, n: u.t });
  }
  return true;
}
function separate(us) {
  const a = us.filter(o => o.hp > 0);
  for (let it = 0; it < 3; it++)
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j < a.length; j++) {
        const p = a[i],
          q = a[j];
        if (dist(p, q) > p.r + q.r || flyPast(p, q)) continue;
        const S2 = sat(p, q);
        if (S2.gap >= (p.side === q.side ? -0.05 : -0.15)) continue;
        /* eigene Regimenter überlappen nicht: wer marschiert, weicht dem Stehenden aus (sanft, damit niemand festklemmt) */
        const fr = p.side === q.side,
          pm = p.stl === 0,
          qm = q.stl === 0,
          kp = UB(p).king
            ? 0
            : UB(q).king
              ? 1
              : p.pin && !q.pin
                ? 0.15
                : q.pin && !p.pin
                  ? 0.85
                  : fr && pm !== qm
                    ? pm
                      ? 0.85
                      : 0.15
                    : 0.5,
          kq = 1 - kp,
          o = S2.ov + 0.05,
          mv = (w, s) => {
            if (!s) return false;
            const nx = Math.max(w.r, Math.min(GW - w.r, w.x + S2.mx * o * s)),
              ny = Math.max(w.r, Math.min(GH - w.r, w.y + S2.my * o * s));
            if (canStand(w.cls, nx, ny)) {
              w.x = nx;
              w.y = ny;
              return true;
            }
            return false;
          };
        const a1 = mv(p, -kp),
          b1 = mv(q, kq);
        /* eigene Regimenter: kann einer nicht weichen (Gelände, Lager), schiebt der andere den ganzen Rest */
        if (fr && !UB(p).king && !UB(q).king) {
          if (!a1 && kp) mv(q, kp);
          if (!b1 && kq) mv(p, -kq);
        }
      }
}
function updForm(o) {
  if (o.sg || UB(o).king) return;
  const n = Math.max(1, Math.ceil(o.hp / o.hpp)),
    c = o.col ? 1 : 0;
  if (n !== o.n || c !== (o.colF || 0)) {
    o.n = n;
    o.colF = c;
    const F = formOf(o.t, n, o.col ? o.colW || 4 : 16);
    o.w = F.w;
    o.d = F.d;
    o.f = F.f;
    o.rk = F.rk;
    o.r = Math.max(o.w, o.d) / 2;
  }
}
function fixPos(o, us) {
  const ok = (x, y) => (o.cls === 'camp' ? spotRect(CTX.R, 'camp', x, y, o.w, o.d) : canStand(o.cls, x, y));
  if (ok(o.x, o.y)) return;
  for (let r = 1; r < 40; r += 1)
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * 6.283,
        x = o.x + Math.cos(a) * r,
        y = o.y + Math.sin(a) * r;
      if (x > o.r && x < GW - o.r && y > o.r && y < GH - o.r && ok(x, y)) {
        o.x = x;
        o.y = y;
        return;
      }
    }
  for (let r = 1; r < 30; r += 1)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.283,
        x = o.x + Math.cos(a) * r,
        y = o.y + Math.sin(a) * r;
      if (canStand(o.cls, x, y)) {
        o.x = x;
        o.y = y;
        return;
      }
    }
}
const visR = o =>
  Math.max(
    8,
    (UB(o).vis || 2) * 10 +
      (o.vx || 0) * 10 +
      (onHill(o) ? 10 : 0) -
      (CTX && CTX.w === 'nebel' ? 10 : 0)
  );
/* Sicht: ein Kegel nach vorn (±45°, vom hinteren Rand des Blocks), Reichweite visC; dazu 8 Schritt rundum.
   Das Lager sieht rundum. Hügel verdecken, was dahinter liegt (außer man steht selbst oben oder das Ziel auf dem Hügel). */
const NEAR = 8,
  visC = o => Math.min(95, Math.round(visR(o) * 1.8)),
  apex = o => [o.x - (Math.cos(o.fa) * (o.d || 0)) / 2, o.y - (Math.sin(o.fa) * (o.d || 0)) / 2];
function seesO(w, o) {
  const d = dist(w, o);
  if (d <= NEAR + o.r + w.r) return true;
  if (UB(w).king) {
    if (d > visR(w) + o.r) return false;
  } else {
    const [ax, ay] = apex(w),
      dx = o.x - ax,
      dy = o.y - ay,
      dd = Math.hypot(dx, dy);
    if (dd > visC(w) + o.r) return false;
    if (angD(Math.atan2(dy, dx), w.fa) > Math.PI / 4 + Math.asin(Math.min(1, o.r / Math.max(dd, 1))))
      return false;
  }
  if (!RX() || onHill(w) || UB(w).fly) return true;
  const n = Math.ceil(d / 2),
    tH = onHill(o);
  for (let k = 1; k < n; k++) {
    const x = w.x + ((o.x - w.x) * k) / n,
      y = w.y + ((o.y - w.y) * k) / n;
    if (Math.hypot(x - w.x, y - w.y) < w.r * 0.6 || Math.hypot(x - o.x, y - o.y) < o.r + (tH ? 12 : 1))
      continue;
    if (CTX.R.hgt[ci(x, y)] > 0.5) return false;
  }
  return true;
}
function computeV(us) {
  const al = us.filter(o => o.hp > 0);
  for (const s of [0, 1]) {
    const V = new Set(),
      eyes = al.filter(o => o.side === s).map(o => [o, 0]);
    for (const o of al) {
      if (o.side === s) continue;
      const fo = inForest(o),
        /* versteckt: Wald und Dorf ab 8, Kornfeld ab 15, Schattenläufer im Wald ab 3 */
        lim0 = fo && UB(o).stealth ? 3 : fo || inVillage(o) ? 8 : inField(o) ? 15 : 0,
        /* Spürnase (Tross): Versteckte bemerkt man je Stufe aus größerer Entfernung (×1,5 / ×2 / ×2,5) */
        lim = lim0 * (1 + 0.5 * (CTX.scent[s] || 0));
      for (const [w] of eyes) {
        const d = dist(w, o);
        if (!seesO(w, o)) continue;
        if (lim && d > lim + o.r + w.r) continue;
        if (o.shade && d > 15 + o.r + w.r) continue;
        V.add(o.id);
        break;
      }
    }
    CTX.V[s] = V;
    for (const o of al)
      if (o.side !== s && V.has(o.id)) CTX.mem[s].set(o.id, { x: o.x, y: o.y, t: CTX.t, k: !!UB(o).king });
  }
}
/* Drill (Tross): Anteil der Moral, den ein Verlust je Stufe 0–3 kostet */
const DRILLF = [1, 0.8, 2 / 3, 0.55];
let bid = 0;
function bu(u, side, bn) {
  const st = stats(u),
    B0 = UB(u);
  let sp = B0.spd;
  /* Seitenbonus: Lagerwache (Tross) */
  if (bn && B0.king) st.hp += bn.kHp || 0;
  const C = u.ch ? chFx(u.ch) : {},
    en = enchOf(u) || C.ench || '';
  /* Fähigkeiten aus Gegenstand (Alchemie), Charakter und Einzelstein-Verzauberung wirken im Kampf wie angeborene (o.B) */
  const RR = eqStats(u),
    /* Gegenstands-Fähigkeiten verstärken angeborene gleicher Art, statt sie zu ersetzen (trAdd) */
    tr = Object.assign({}, en && ESS1[en[0]], trAdd(B0, eqTr(u)), C.tr || {}),
    B = Object.keys(tr).length ? Object.assign({}, B0, tr) : B0,
    fs = { ld: (RR.ld || 0) + (C.ld || 0), vis: (RR.vis || 0) * 10 };
  if (sp) sp += RR.spd || 0;
  if (sp && RR.spdP) sp *= 1 + RR.spdP; /* Tempo in Anteilen (Schmiede, Luft) */
  const amR = 0,
    dk = !!(u.b && u.b.dark);
  if (sp) sp += C.spd || 0;
  return {
    src: u,
    id: ++bid,
    side,
    t: u.t,
    nld: u.lead ? 1 : 0 /* Anführer eines neutralen Heeres (nur Anzeige, 48-gfx-neutral.js) */,
    st: u.s,
    ord: 'auto' /* auto | halt | guard – Befehle gibt nur der General (Strategie) */,
    ch: u.ch ? u.ch.c : '',
    chl: u.ch ? chLv(u.ch) : 0,
    /* Befehlskette (23-lines): fest eingebauter Unteroffizier, Aura des Generals zum Weitergeben */
    nco: hasNCO(u.t),
    gAura: u.ch && CHR[u.ch.c].gen ? C.aura || 0 : 0,
    /* Munition: Schüsse bzw. Salven je Schlacht; danach kämpft das Regiment im Nahkampf oder zieht sich zurück */
    am: ammoOf(u.t),
    am0: ammoOf(u.t),
    fm: fmOf(u.t),
    dis: Math.min(10, (B.dis || 5) + (u.ch ? chRk(u.ch.c) : 0)),
    den: (B.den || 2) + (fmOf(u.t) === 'tight' ? 1 : fmOf(u.t) === 'skirm' ? -2 : 0),
    ld:
      B.cre || B.king || B.unbr || B.berserk
        ? 0
        : 8 +
          (B.tier || 1) +
          (u.ch ? chRk(u.ch.c) : 0) +
          (u.s > 1 ? 1 : 0) +
          (isMobile(B) ? MOBX.ld : 0) +
          (fmOf(u.t) === 'horde' ? 1 : 0) +
          (fs.ld || 0),
    rward: C.rward || 0,
    bolt: C.bolt || 0,
    spell: C.spell || '' /* Schlachtfeldzauber eines Elementar-Charakters (16-magic.js) */,
    vx: (C.vis || 0) + (fs.vis || 0) / 10,
    el: u.el || B.el || en || '',
    ench: en,
    amR,
    ban: u.ban || '',
    B: B === B0 ? undefined : B,
    shade: !!(B.shade || dk),
    fear: !!(B.fear || dk),
    /* Ausrüstung (0.15): für die Anzeige Farben von Banner und Waffe, der magische Gegenstand für den Schein */
    rel: (eqList(u).find(([, r]) => RELI[r].alc) || [])[1] || (u.ch && (eqList(u.ch).find(([sl, r]) => sl !== 'c' && RELI[r].alc) || [])[1]) || '',
    ebc: eqCol(u, 'b'),
    ewc: eqCol(u, 'w'),
    erm: eqMat(u),
    tac: u.ch ? eqCol(u.ch, 't') : '',
    ald: C.ald || 0,
    use: u.ch ? eqUse(u.ch) : null,
    rls: eqHas(u, 'va') || !!C.ls,
    /* Schlachtbericht (Gegenstände): Zuschläge aus Waffe/Rüstung, Lebensraub und Dornen aus Gegenständen */
    giA: RR.atk || 0,
    giR: RR.arm || 0,
    giLs: eqHas(u, 'va') ? 1 : 0,
    giTh: eqHas(u, 'th') ? 2 : 0,
    rth: (eqHas(u, 'th') ? 2 : 0) + (C.th || 0),
    raura: (eqHas(u, 'ba') ? 1 : 0) + (C.aura || 0),
    /* Held im Regiment (0.15): eigene LP und eigener Angriff; fällt er, gehen seine Boni verloren */
    ...(u.ch && champOf(u.ch)
      ? (H => ({
          chHP: H.hp,
          chMax: H.hp,
          chAtk: H.atk,
          chArm: H.arm,
          chBuf: { atk: C.atk || 0, arm: C.arm || 0, raura: C.aura || 0, rward: C.rward || 0, ld: chRk(u.ch.c), ald: C.ald || 0, heal: C.heal || 0 }
        }))(champOf(u.ch))
      : {}),
    x: u.pos.x,
    y: u.pos.y,
    hp: st.hp,
    max: st.hp,
    atk: st.atkF || st.atk /* genauer Wert mit Ausrüstung (stats) */,
    arm: st.armF != null ? st.armF : st.arm,
    ini: st.ini,
    heal: Math.max(st.heal || 0, C.heal || 0),
    spd: sp ? sp * (FMSPD[fmOf(u.t)] || 1) : sp,
    cls: B.cls,
    cd: Math.random() * 0.8,
    tt: Math.random() * 2,
    stl: 0,
    frz: 0,
    root: 0,
    burnT: 0,
    burnV: 0,
    sp: 0,
    ...mkForm(u.t, troopsOf(u), st.hp, side)
  };
}
function mkForm(t, n, hp, side) {
  const F = formOf(t, n),
    fa = side ? Math.PI / 2 : -Math.PI / 2;
  return {
    sg: isSingle(t) || !!U[t].king,
    n0: n,
    n,
    hpp: hp / n,
    w: F.w,
    d: F.d,
    f: F.f,
    rk: F.rk,
    r: Math.max(F.w, F.d) / 2,
    fa,
    ca: Math.cos(fa),
    sa: Math.sin(fa)
  };
}
/* Zusammenhalt: Regimenter ohne Verbündete in 15 Schritt sind allein (Einzelkämpfer, Wesen, Kolosse, Plänkler ausgenommen) */
const isLone = (o, us) =>
  !(o.sg || UB(o).cre || UB(o).cls === 'giant' || UB(o).skir) &&
  !us.some(a => a !== o && a.side === o.side && a.hp > 0 && !UB(a).king && !a.flee && gapAB(a, o) <= 25);
/* Moral: Würfeltest 2W6 gegen Standhaftigkeit (ld), stark vom Kampfgeschehen verändert */
const d6 = () => 1 + rnd(6);
function morTest(o, us, why, xm) {
  if (!CTX || o.flee || !o.ld || o.hp <= 0) return;
  const M = CTX.mor[o.side];
  let m = 0;
  if (o.hp < o.max * 0.5) m -= 1;
  if (o.hp < o.max * 0.25) m -= 2;
  if (why === 'rear') m -= 2;
  else if (why === 'flank' || why === 'fear' || why === 'charge') m -= 1;
  if (isLone(o, us)) m -= 1;
  if (xm) m -= xm; /* Zusatz-Malus, z. B. Grauen aus der Schmiede (dM) */
  if (us.some(a => a.hp > 0 && a.side === o.side && a !== o && UB(a).banner && gapAB(a, o) <= 15)) m += 1;
  if (M < 50) m -= 1;
  if (M < 25) m -= 2;
  if (onHill(o)) m += 1;
  /* Talisman-Aura: Standhaftigkeit für Verbündete im Umkreis von 12 (der Träger selbst eingeschlossen) */
  m += us.filter(a => a.hp > 0 && a.side === o.side && a.ald && (a === o || gapAB(a, o) <= 12)).reduce((s, a) => s + a.ald, 0);
  /* Heiliger Schein: Verbündete im Umkreis von 15 bestehen jede Mutprobe */
  if (us.some(a => a.hp > 0 && a.side === o.side && UB(a).holy && (a === o || gapAB(a, o) <= 15))) m += 20;
  /* General in der Nähe – oder ein Glied seiner Befehlskette (23-lines) */
  if (us.some(a => a.hp > 0 && a.side === o.side && a.ch && CHR[a.ch].gen && gapAB(a, o) <= 15) || chainMor(o, us)) m += 1;
  let ok = d6() + d6() <= o.ld + m;
  /* Trank „Unerschütterlich" (21-zauber.js): besteht jede Mutprobe */
  if (!ok && o.mutT > CTX.t) ok = true;
  /* Mutelixier: die erste verpatzte Mutprobe gilt als bestanden */
  if (!ok && useOk(o) && (o.use.use === 'rally' || o.use.use === 'standhaft') && o.chHP > 0) {
    /* Trank der Unerschütterlichen: danach eine Weile jede Mutprobe bestanden (17-kraeuter.js) */
    useIt(o, () => o.use.use === 'standhaft' && (o.mutT = CTX.t + o.use.v));
    ok = true;
  }
  /* für die Anzeige: letzte Mutprobe (Ergebnis, Grund) */
  o.mtT = CTX.t;
  o.mtOk = ok;
  o.mtW = why;
  if (CTX.ev && why !== 'loss') CTX.ev.push({ k: 'mor', id: o.id, tid: o.id, side: o.side, n: o.t, ok: ok ? 1 : 0, why, a: [o.x, o.y], b: [o.x, o.y] });
  if (!ok) {
    o.flee = 1;
    o.pin = false;
    o.rT = CTX.t + 3;
    CTX.mor[o.side] = Math.max(0, CTX.mor[o.side] - Math.round(CTX.ml[o.side] * 0.75));
    o.flc = (o.flc || 0) + 1;
    if (CTX.ev)
      CTX.ev.push({ k: 'flee', a: [o.x, o.y], b: [o.x, o.y], id: o.id, tid: o.id, side: o.side, n: o.t });
  }
}
/* Der Held fällt: seine Boni für das Regiment gehen verloren */
function champFall(t, src) {
  t.chHP = 0;
  t.gAura = 0;
  const b = t.chBuf || {};
  t.atk = Math.max(1, t.atk - (b.atk || 0));
  t.arm = Math.max(0, t.arm - (b.arm || 0));
  t.raura = Math.max(0, (t.raura || 0) - (b.raura || 0));
  t.rward = Math.max(0, (t.rward || 0) - (b.rward || 0));
  t.ald = Math.max(0, (t.ald || 0) - (b.ald || 0));
  if (t.ld) t.ld = Math.max(1, t.ld - (b.ld || 0));
  t.heal = Math.max(0, (t.heal || 0) - (b.heal || 0));
  t.bolt = 0;
  t.spell = '';
  t.use = null;
  if (CTX && CTX.ev)
    CTX.ev.push({ k: 'chfall', a: [t.x, t.y], b: [t.x, t.y], id: t.id, tid: t.id, side: t.side, n: t.t, c: t.ch, by: src ? src.t : '' });
}
function hurt(t, v, us, src) {
  /* Trank „Zähigkeit" (21-zauber.js): weniger Schaden */
  if (CTX && t.zdT > CTX.t && v > 0) v *= 1 - t.zdV;
  /* Held im Regiment: fängt ein Viertel des Schadens ab, bis er fällt */
  if (t.chHP > 0 && v > 0) {
    const s = Math.min(t.chHP, v * 0.25);
    t.chHP -= s;
    v -= s;
    if (t.chHP <= 0.01) champFall(t, src);
  }
  /* Schlachtbericht: verursachter und erlittener Schaden, Vernichtungen */
  const real = Math.max(0, Math.min(v, t.hp));
  t.dmgT = (t.dmgT || 0) + real;
  if (src && src.side !== t.side) src.dmgD = (src.dmgD || 0) + real;
  if (src && t.hp > 0 && t.hp - v <= 0 && !UB(t).king && src.side !== t.side) {
    src.kl = (src.kl || 0) + 1;
    /* Zeitpunkt der ersten Vernichtung (Taten, 33-taten.js) */
    if (src.klT == null) src.klT = CTX.t;
  }
  t.hp -= v;
  t.dmgW = (t.dmgW || 0) + v;
  /* Wer in fester Stellung stillhält und beschossen wird, verliert Moral (30 je voller LP-Leiste) */
  if (CTX && src && isRanged(src.t) && t.holdT > CTX.t && CTX.form[t.side] === 'stellung')
    CTX.mor[t.side] = Math.max(0, CTX.mor[t.side] - (30 * real) / (t.max || 1));
  updForm(t);
  const T = UB(t);
  /* Lager gefallen: Moral-Malus, die Schlacht läuft weiter (21-lager.js) */
  if (t.hp <= 0 && T.king) campFall(t, src);
  /* Zeitschleife: einmal zurück zu den LP von vor einigen Sekunden */
  if (t.hp <= 0 && T.rewind && !t.rwU && t.hH && t.hH.length) {
    t.rwU = 1;
    t.hp = Math.max(Math.ceil(t.max / 4), t.hH[0][1]);
    if (CTX && CTX.ev) CTX.ev.push({ k: 'rewind', a: [t.x, t.y], b: [t.x, t.y], id: t.id, tid: t.id, side: t.side, n: t.t });
    updForm(t);
    return;
  }
  /* Wiederkehr: ein Verbündeter mit Lebensbaum-Saat in der Nähe holt das Regiment einmal zurück */
  if (t.hp <= 0 && !t.rvU && !T.king && us.some(o => o !== t && o.hp > 0 && o.side === t.side && UB(o).revive && gapAB(o, t) <= 15)) {
    t.rvU = 1;
    t.hp = Math.ceil(t.max / 4);
    t.flee = 0;
    if (CTX && CTX.ev) CTX.ev.push({ k: 'revive', a: [t.x, t.y], b: [t.x, t.y], id: t.id, tid: t.id, side: t.side, n: t.t });
    updForm(t);
    return;
  }
  if (t.hp <= 0 && T.rebirth && !t.reb) {
    t.reb = 1;
    t.hp = Math.ceil(t.max / 3);
    updForm(t);
    return;
  }
  if (t.hp <= 0 && !t.dd) {
    t.dd = 1;
    /* Letzter Atem (Essenz): Schaden an allen Gegnern in Berührung; Seelenraub: Moral für die Seite des Siegers */
    if (T.deathB)
      us.filter(o => o.hp > 0 && o.side !== t.side && gapAB(o, t) <= 2).forEach(o => hurt(o, T.deathB, us, t));
    if (CTX && src && src.side !== t.side && UB(src).sap) CTX.mor[src.side] = Math.min(150, CTX.mor[src.side] + 8);
    /* Blutpakt: Vernichtung macht stärker und heilt */
    if (src && src.side !== t.side && src.hp > 0 && UB(src).bloodP && !T.king) {
      src.atk += 2;
      src.hp = Math.min(src.max, src.hp + 10);
    }
    /* Seuche springt auf den nächsten Verbündeten des Gefallenen über */
    if (CTX && t.plT > CTX.t) {
      const n = us
        .filter(o => o !== t && o.hp > 0 && o.side === t.side && !UB(o).imm && gapAB(o, t) <= 6)
        .sort((p, q) => gapAB(p, t) - gapAB(q, t))[0];
      if (n) Object.assign(n, { plT: CTX.t + 5, plV: t.plV, plS: t.plS });
    }
    /* Seelenfang: das erste vernichtete Feindregiment kämpft als Geist für die andere Seite weiter */
    if (CTX && src && src.side !== t.side && src.hp > 0 && UB(src).soul && !src.soulU && !T.king && !T.cre) {
      src.soulU = 1;
      const fa = (t.fa || 0) + Math.PI;
      us.push({
        ...t,
        id: ++bid,
        side: src.side,
        hp: Math.ceil(t.max / 3),
        dd: 0,
        flee: 0,
        pin: false,
        reb: 1,
        rvU: 1,
        rwU: 1,
        plT: 0,
        burnT: 0,
        frz: 0,
        root: 0,
        ghost: 1,
        sp: 1,
        ord: 'auto',
        fa,
        ca: Math.cos(fa),
        sa: Math.sin(fa)
      });
      CTX.ev &&
        CTX.ev.push({ k: 'soul', a: [t.x, t.y], b: [t.x, t.y], id: src.id, tid: t.id, side: src.side, n: src.t, tn: t.t });
    }
    if (CTX && !T.king)
      CTX.mor[t.side] = Math.max(
        0,
        CTX.mor[t.side] - Math.round(CTX.ml[t.side] * DRILLF[(CTX.drill && CTX.drill[t.side]) || 0])
      );
  }
  if (t.hp <= 0 && T.spawn && !t.sp) {
    t.sp = 1;
    const H = U[T.spawn];
    us.push({
      id: ++bid,
      side: t.side,
      t: T.spawn,
      st: 1,
      el: '',
      x: t.x,
      y: t.y,
      hp: 5,
      max: 5,
      atk: 3,
      arm: 0,
      ini: 7,
      heal: 0,
      spd: H.spd,
      cls: H.cls,
      cd: 0.5,
      tt: 1,
      ...mkForm(T.spawn, 6, 5, t.side),
      stl: 0,
      frz: 0,
      root: 0,
      burnT: 0,
      burnV: 0,
      sp: 1,
      ord: 'auto'
    });
  }
}
const effIni = o => o.ini - (inSwamp(o) ? 2 : 0);
/* Fernkampf: bis zur halben Reichweite voller Schaden, danach fällt er bis auf RFMIN an der Grenze; RBASE dämpft allgemein */
const RBASE = 0.8,
  RFMIN = 0.4,
  rFall = (d, R) => RBASE * (1 - (1 - RFMIN) * Math.max(0, Math.min(1, (d / R - 0.5) / 0.5)));
/* Verbrauchsgut bereit: noch Würfe übrig, Pause vorbei */
const useOk = o => !!(o && o.use && !o.useU && !(CTX && o.useCd > CTX.t));
/* Verbrauchsgut einmal einsetzen und melden */
function useIt(o, fn) {
  /* Würfe je Schlacht nach Güte (use.x, 17-kraeuter.js); zwischen zwei Würfen eine Pause */
  o.useN = (o.useN == null ? o.use.x || 1 : o.useN) - 1;
  if (o.useN <= 0) o.useU = 1;
  o.useCd = (CTX ? CTX.t : 0) + (typeof KZ !== 'undefined' ? KZ.cd : 6);
  const h0 = o.hp,
    d0 = o.dmgD || 0,
    g0 = o.gu;
  fn();
  /* Schlachtbericht: wann zuerst eingesetzt, wie oft, wie viel geheilt bzw. Schaden angerichtet (über alle Würfe) */
  o.gu = {
    n: o.use.n,
    k: o.use.use,
    v: o.use.v,
    t: g0 ? g0.t : CTX ? Math.round(CTX.t) : 0,
    c: (g0 ? g0.c || 1 : 0) + 1,
    hp: (g0 ? g0.hp : 0) + Math.max(0, Math.round(o.hp - h0)) + (o.zbH || 0),
    d: (g0 ? g0.d : 0) + Math.round((o.dmgD || 0) - d0)
  };
  o.zbH = 0;
  if (CTX && CTX.ev) CTX.ev.push({ k: 'use', a: [o.x, o.y], b: [o.x, o.y], id: o.id, tid: o.id, side: o.side, n: o.t, nm: o.use.n, u: o.use.use });
}
/* Angriffswert eines Treffers: Grundangriff mit Aura, Rückenwind, Schwarm, Moral, Hügel, Wetter, Gesundheit,
   dazu Raserei, Hetzjagd, Speere gegen Reiterei, der Held im Regiment und der Wuttrank */
/* Durchbruch: Vernichtet ein Regiment mit Durchbruch im Nahkampf ein feindliches Regiment, ist es BRK.t Sekunden
   lang schneller (BRK.spd, siehe spF) und seine nächsten BRK.n Nahkampfangriffe treffen ×BRK.atk.
   Neu ausgelöst wird er erst, wenn der letzte abgelaufen ist – keine Kette mehr (Florens, 3.12., 22:40: „Meine
   Sturmschwadron reitet regelmäßig 4–5 Einheiten in Sekunden nieder. Durchbruch verändern“). Der Zuschlag wirkt
   nicht auf einen Sturmangriff (siehe brkMult): Anlauf und Durchbruch stapeln sich nicht. */
const BRK = { t: 6, spd: 0.3, n: 3, atk: 1.5 };
function breakThrough(u, ev) {
  if (u.brkT > CTX.t) return;
  u.brkT = CTX.t + BRK.t;
  u.brkN = BRK.n;
  ev.push({ k: 'brk', a: [u.x, u.y], b: [u.x, u.y], id: u.id, tid: u.id, side: u.side, n: u.t });
}
/* Zuschlag eines Nahkampfangriffs nach einem Durchbruch; verbraucht einen der BRK.n Angriffe.
   Ein Sturmangriff (Anlauf reicht, B gegeben) bekommt ihn nicht und verbraucht keinen. */
function brkMult(u, ranged, B) {
  if (ranged || !(u.brkN > 0)) return 1;
  if (B && (B.charge || B.cls === 'cav') && chgK(u, B) > 0) return 1;
  u.brkN--;
  return BRK.atk;
}
/* Kritischer Treffer (Fähigkeit crit = Chance 0…1, Nah- und Fernkampf): der Schaden zählt ×CRIT.x.
   Vergeben über crit: 0.2 in den Fähigkeiten (CRITU in 11-units.js), einem Gegenstand oder einer Essenz. */
const CRIT = { x: 2 },
  CRITM = CRIT.x; /* alter Name (Tests, Texte) */
function critMult(B, ev) {
  if (!(B.crit > 0) || Math.random() >= B.crit) return 1;
  if (ev) ev.crit = 1;
  return CRIT.x;
}
function hitAttack(u, t, us, B, T, ranged, mult) {
  const aura = us
      .filter(o => o.hp > 0 && o.side === u.side && o !== u && (UB(o).aura || o.raura) && gapAB(o, u) <= 12)
      .reduce((s, o) => s + (UB(o).aura || 0) + (o.raura || 0), 0) + chainAura(u, us),
    sw = B.swarm
      ? Math.min(2, us.filter(o => o.hp > 0 && o.side === u.side && o !== u && gapAB(o, u) <= 3).length) *
        B.swarm
      : 0;
  /* Weihe-Banner der Orks (Umkreis 12, das Regiment selbst eingeschlossen) */
  /* Rückenwind (Essenz): Fernkampf aus dem Umkreis +1, feindlicher hinein −1; Gleißen: Fernkampf auf das Ziel −2 */
  const near12 = (side, k, x) => us.some(o => o.hp > 0 && o.side === side && UB(o)[k] && (o === x || gapAB(o, x) <= 12)),
    bonA =
      (ranged && near12(u.side, 'windB', u) ? 1 : 0) -
      (ranged && near12(t.side, 'windB', t) ? 1 : 0) -
      (ranged && T.glare ? 2 : 0) +
      (ranged ? u.amR || 0 : 0);
  const allies = us.filter(o => o.hp > 0 && o.side === u.side && !UB(o).king).length,
    M = CTX ? CTX.mor[u.side] : 100,
    mo = allies <= 2 ? 2 : M < 25 ? -2 : M < 50 ? -1 : 0;
  const tf = u.sg ? 1 : 0.4 + 0.6 * Math.min(1, u.hp / u.max);
  return (
    Math.max(
      1,
      Math.round(
        (u.atk + aura + bonA + sw + mo + (onHill(u) ? 1 : 0) - (ranged && CTX && CTX.w === 'regen' ? 1 : 0)) *
          (mult || 1) *
          tf *
          (!ranged && B.cls === 'cav' && inForest(u) ? 0.7 : 1)
      )
    ) +
    (B.berserk ? Math.floor((1 - u.hp / u.max) * 4) : 0) +
    (B.hunt && t.hp < t.max ? B.hunt : 0) +
    (B.pike && !ranged && T.cls === 'cav' ? B.pike : 0) +
    /* Held im Regiment schlägt im Nahkampf mit; Wuttrank */
    (!ranged && u.chHP > 0 ? u.chAtk : 0) +
    (CTX && u.rageT > CTX.t ? u.rageV : 0)
  );
}
/* Anlauf für einen Sturmangriff in Schritt: Reiterei braucht mehr Weg als Fußvolk mit Ansturm (Florens, 2.12.).
   Die Wucht wächst mit dem Anlauf (Florens, 2.12., 20:55): ab chgRun steigend, voll beim full-fachen Weg
   (Reiterei 16 → 32 Schritt). chgK = 0 … 1 = Anteil des vollen Sturmangriffs; die Staubwolke erst ab show. */
const CHGRUN = { cav: 16, other: 8, full: 2, show: 0.5 };
/* Zuschläge des Sturmangriffs (bei voller Wucht) addieren sich statt sich zu vervielfachen, mit Deckel
   (Florens, 3.12., 22:40: „die sich addierenden Boni von Keil und Ansturm abschwächen“): Reiterei +50 %,
   mit Ansturm +100 %, Keil +25 %, Wucht je Punkt Dichte-Unterschied ±10 % (höchstens +40 %), zusammen höchstens +120 %.
   Vorher ×(1,5 + 0,4 Keil) × bis 1,6 Dichte – schwere Reiterei im Keil ×2,8, mit Ansturm bis ×3,8. */
const CHGB = { cav: 0.5, charge: 1, wedge: 0.25, den: 0.1, denMin: -0.5, denMax: 0.4, max: 1.2 };
/* Zuschlag des Sturmangriffs bei voller Wucht (0 … CHGB.max), vor Anlauf und Karree */
function chgAdd(u, B, tDen) {
  const d = Math.max(CHGB.denMin, Math.min(CHGB.denMax, CHGB.den * ((u.den || 2) - tDen)));
  return Math.min(CHGB.max, (B.charge ? CHGB.charge : CHGB.cav) + (u.fm === 'wedge' ? CHGB.wedge : 0) + d);
}
const chgRun = B => (B.cls === 'cav' ? CHGRUN.cav : CHGRUN.other);
function chgK(u, B) {
  const r0 = chgRun(B),
    run = u.run || 0;
  return run <= r0 ? 0 : Math.min(1, (run - r0) / (r0 * (CHGRUN.full - 1)));
}
/* Zuschläge auf den Angriff: Sturmangriff (mit Speeren von vorn), Schlachtruf, Sturm-Strategie, Flanke und Rücken,
   Hinterhalt. Gibt { a, chg } zurück (chg = es war ein Sturmangriff) */
function hitMods(u, t, us, B, T, ranged, ev, a) {
  /* Sturmangriff nach Anlauf: ab chgRun (Reiterei 16, sonst 8 Schritt) steigend, voll beim doppelten Weg. Reiterei immer
     (Zuschläge siehe CHGB/chgAdd), sonst nur mit Ansturm. Wucht (Dichte des Angreifers) gegen Dichte des Ziels, Mutprobe
     erst ab halbem Anlauf-Bonus; im Wald kein Sturmangriff, Lanzenwall hebt ihn auf (Schaden am Angreifer nach Wucht). */
  let chg = 0;
  /* Gelände gegen Sturmangriff: Wald, Geröll (Reiterei), Dorf (gegen Reiterei), Hecke vor dem Ziel */
  const noChg = inForest(u) || (B.cls === 'cav' && (inRubble(u) || inVillage(t))) || nearHedge(t),
    tDen = (t.den || 2) - (inRuin(t) ? 1 : 0);
  const ck = !ranged && (B.charge || B.cls === 'cav') ? chgK(u, B) : 0;
  if (ck > 0 && noChg) u.run = 0;
  if (ck > 0 && !noChg) {
    u.run = 0;
    /* Speere wirken nur von vorn: dort heben sie den Sturmangriff auf und treffen die anstürmende Reiterei */
    const pikeFront = T.pike && !t.flee && angD(Math.atan2(u.y - t.y, u.x - t.x), t.fa) <= 1.0;
    if (pikeFront && B.cls === 'cav') {
      hurt(u, Math.max(1, Math.round(T.pike * 3 * (t.st || 1) * ck)), us, t);
      if (ev) ev.pikes = 1;
    }
    if (!pikeFront) {
      let add = chgAdd(u, B, tDen);
      /* ins Karree verpufft der Sturmangriff zur Hälfte */
      if (t.fm === 'square') add /= 2;
      /* Wucht nach Anlauf: kurzer Anlauf wenig, ab dem doppelten Weg voll */
      a = Math.round(a * (1 + add * ck));
      chg = 1;
      if (ev) ev.charge = 1;
      if ((u.den || 2) > tDen && !t.flee && ck >= CHGRUN.show) t.mtq = t.mtq || 'charge';
    }
  }
  if (B.warcry && !ranged && !u.wcU) {
    u.wcU = 1;
    if (!t.flee) t.mtq = t.mtq || 'fear';
  }
  if (CTX && CTX.form[u.side] === 'sturm' && CTX.t < 20) a += 1;
  /* Flanke ×1,5 (Hammer und Amboss ×1,75), Rücken ×2 */
  if (!ranged && !T.king && t.fm !== 'square' && angD(Math.atan2(u.y - t.y, u.x - t.x), t.fa) > 1.4) {
    const rear = angD(Math.atan2(u.y - t.y, u.x - t.x), t.fa) > 2.4;
    a = Math.round(
      a * (rear ? 2 : CTX && CTX.form[u.side] === 'amboss' ? 1.75 : 1.5) * (t.fm === 'wedge' ? 1.25 : 1)
    );
    if (ev) ev[rear ? 'rear' : 'flank'] = 1;
    if (!t.flee && CTX && CTX.t >= (t.fT || 0)) {
      t.fT = CTX.t + 3;
      t.mtq = rear ? 'rear' : 'flank';
    }
  }
  if (ev && CTX && !CTX.V[t.side].has(u.id) && (!ranged || inForest(u))) {
    a = Math.round(a * 1.5);
    ev.amb = 1;
  }
  return { a, chg };
}
/* Schaden aus dem Angriff: Rüstung (Tiefendruck, Schutzbanner), Stellung, Deckung, Formation, Schild, Flucht, Ausweichen */
function hitDamage(u, t, us, T, pierce, ranged, ev, a, ward, crush) {
  let v = pierce
    ? a
    : Math.max(
        Math.ceil(a / 2),
        a -
          Math.max(0, t.arm - crush) -
          ward -
          (T.dig && t.stl >= 1 ? 2 : 0) -
          (inFort(t) ? 2 : 0) -
          (inRuin(t) || inVillage(t) ? 1 : 0) +
          (inSwamp(t) ? 1 : 0)
      );
  /* Deckung gegen Fernkampf: Wald und Dorf halb, Ruinen −⅓, Hecke −1 */
  if (ranged && (inForest(t) || inVillage(t))) v = Math.ceil(v / 2);
  else if (ranged && inRuin(t)) v = Math.ceil((v * 2) / 3);
  if (ranged && v > 1 && nearHedge(t)) v -= 1;
  if (T.dcap) v = Math.min(v, T.dcap);
  if (ranged && T.mist) v = 0;
  if (ranged && T.rhalf) v = Math.ceil(v / 2);
  if (ranged && (t.fm === 'tight' || t.fm === 'skirm')) v = Math.ceil(v * 0.6);
  if (ranged && t.fm === 'square') v = Math.round(v * 1.2);
  if (!ranged && t.fm === 'skirm') v = Math.round(v * 1.25);
  if (T.shield && !t.shU) {
    t.shU = 1;
    v = 0;
    if (ev) ev.block = 1;
  }
  if (t.flee) v *= 2;
  /* Lichtschild (Schmiede, Licht): weniger Schaden durch jeden Treffer */
  if (T.guard && v > 0) v = Math.max(1, Math.round(v * (1 - T.guard)));
  /* Wesenlos (Essenz): Nahkampftreffer gehen ins Leere */
  if (!ranged && T.dodge && v > 0 && Math.random() < T.dodge) {
    v = 0;
    if (ev) ev.block = 1;
  }
  /* merken, wer uns beschießt – für die eigenständige Taktik (Sturm auf die Schützen) */
  if (ranged && CTX && v > 0) {
    t.rhT = CTX.t;
    t.rSrc = u.id;
  }
  return v;
}
/* Wirkungen nach dem Treffer: Schmelzen, Lebensraub, Leerenschlund, Seuche, Betäuben, Wucht, Fläche, Stoß, Brand, Frost,
   Fesseln, Blitzkette, Grauen, Entzaubern, Überspringen, Beben */
function hitEffects(u, t, us, B, T, ranged, ev, v, chg) {
  const foe = o => o.hp > 0 && o.side !== u.side;
  if (B.melt && t.hp > 0) t.arm = Math.max(0, t.arm - 1);
  if (B.ls || u.rls) {
    const h0 = u.hp;
    u.hp = Math.min(u.max, u.hp + Math.ceil(v * (B.lsF || 1 / 3))); /* lsF: Anteil aus der Schmiede */
    if (u.giLs && !B.ls) u.gxL = (u.gxL || 0) + (u.hp - h0);
  }
  const imm = !!T.imm,
    now = CTX ? CTX.t : 0;
  /* Leerenschlund: stiehlt dem Ziel Angriff (höchstens 3 je Ziel) */
  if (B.drain && t.hp > 0 && !imm && (t.drN || 0) < (B.drN || 3) && t.atk > 1) {
    t.atk--;
    t.drN = (t.drN || 0) + 1;
    u.atk++;
  }
  /* Seuche: 5 s lang jeden Zug Schaden; springt beim Tod über (siehe hurt) */
  /* Trank „Klingengift" (21-zauber.js): Treffer vergiften 4 s */
  if (u.gfT > now && t.hp > 0 && !imm) {
    t.plV = Math.max(t.plT > now ? t.plV || 0 : 0, u.gfV);
    t.plT = now + 4;
    t.plS = u;
  }
  if (B.plague && t.hp > 0 && !imm) {
    t.plT = now + 5;
    t.plV = B.plague;
    t.plS = u;
  }
  if (B.stun && t.hp > 0 && !u.scd && !imm) {
    t.frz = now + 1.6;
    u.scd = 2;
  }
  if (chg && B.impact)
    us.filter(o => foe(o) && o !== t && gapAB(o, u) <= 2).forEach(o =>
      hurt(o, Math.max(1, Math.floor(v / 2)), us, u)
    );
  if (B.splash)
    us.filter(o => foe(o) && o !== t && gapAB(o, t) <= 4).forEach(o =>
      hurt(o, Math.max(1, Math.floor(v / 2)), us, u)
    );
  if (B.push && !ranged && t.hp > 0 && !imm && !T.steady) {
    const d = dist(u, t) || 1,
      ux = (t.x - u.x) / d,
      uy = (t.y - u.y) / d;
    for (let k = 0; k < 6 * B.push; k++) {
      const nx = t.x + ux,
        ny = t.y + uy;
      if (nx < t.r || nx > GW - t.r || ny < t.r || ny > GH - t.r || !canStand(t.cls, nx, ny)) break;
      t.x = nx;
      t.y = ny;
      if (ev) ev.push = 1;
    }
  }
  if (B.burn && t.hp > 0 && !imm) {
    t.burnT = 2;
    t.burnV = Math.max(t.burnV, 1 + u.st);
    if (ev) ev.fire = 1;
  }
  if (B.freeze && t.hp > 0 && !imm && !u.fcd) {
    t.frz = now + 1.6;
    u.fcd = 2;
    if (ev) ev.freeze = 1;
  }
  if (B.root && t.hp > 0 && !imm) {
    t.root = now + 2;
    if (ev) ev.root = 1;
  }
  if (B.chain) {
    let last = t;
    const hl = [t],
      ch = [];
    for (let k = 0; k < 2; k++) {
      const o = us
        .filter(o => foe(o) && !hl.includes(o) && dist(o, last) <= 15)
        .sort((p, q) => p.hp - q.hp)[0];
      if (!o) break;
      hurt(o, Math.max(1, Math.ceil(v * (B.chF || 0.6))), us, u); /* chF: Anteil aus der Schmiede */
      hl.push(o);
      ch.push([last.x, last.y, o.x, o.y]);
      last = o;
    }
    if (ev && ch.length) ev.chain = ch;
  }
  /* Essenz-Merkmale beim Treffer */
  if (B.dread && t.hp > 0 && !imm && !T.king && now >= (t.dkT || 0)) {
    t.dkT = now + (B.dcd || 3); /* dcd: Abklingzeit aus der Schmiede */
    morTest(t, us, 'fear', B.dM || 0);
  }
  /* Furcht: Getroffene machen 4 s lang weniger Schaden (dP aus der Schmiede, jeder Treffer frischt auf) */
  if (B.dP && t.hp > 0 && !imm && !T.king) {
    t.feV = Math.max(t.feT > now ? t.feV || 0 : 0, B.dP);
    t.feT = now + 4;
  }
  if (B.drain && t.hp > 0 && !T.king && now >= (t.drT || 0)) {
    t.drT = now + 3;
    t.atk = Math.max(1, t.atk - 1);
  }
  if (B.dispel && !u.dsU && t.hp > 0 && t.B) {
    u.dsU = 1;
    t.B = undefined;
    t.ess = '';
  }
  if (B.jump) {
    const o = us
      .filter(o => foe(o) && o !== t && dist(o, t) <= 12)
      .sort((p, q) => dist(p, t) - dist(q, t))[0];
    if (o) {
      hurt(o, Math.max(1, Math.ceil(v * 0.5)), us, u);
      if (ev) ev.chain = [[t.x, t.y, o.x, o.y]];
    }
  }
  if (B.quake && !ranged) {
    us.filter(o => foe(o) && o !== t && gapAB(o, u) <= 4).forEach(o => hurt(o, 1 + u.st, us, u));
    if (ev) ev.quake = 1;
  }
}
/* Ein Treffer von u auf t (Nahkampf oder Fernkampf); gibt den Schaden zurück */
function hit(u, t, us, pierce, ev, ranged, mult) {
  const B = UB(u),
    T = UB(t);
  const ward =
      us
        .filter(o => o.hp > 0 && o.side === t.side && o !== t && (UB(o).ward || o.rward) && gapAB(o, t) <= 12)
        .reduce((s, o) => s + (UB(o).ward || 0) + (o.rward || 0), 0) + (CTX && t.wardT > CTX.t ? t.wardV : 0),
    crush = us
      .filter(o => o.hp > 0 && o.side !== t.side && UB(o).crush && gapAB(o, t) <= 12)
      .reduce((s, o) => Math.max(s, UB(o).crush), 0);
  let a = hitAttack(u, t, us, B, T, ranged, (mult || 1) * brkMult(u, ranged, B));
  /* Tränke beim ersten Nahkampf: Wut (Angreifer), Steinhaut (Ziel) */
  if (!ranged && CTX) {
    if (useOk(u) && u.use.use === 'rage' && !(u.rageT > CTX.t)) useIt(u, () => ((u.rageT = CTX.t + 8), (u.rageV = u.use.v)));
    if (useOk(t) && t.use.use === 'ward' && !(t.wardT > CTX.t)) useIt(t, () => ((t.wardT = CTX.t + 8), (t.wardV = t.use.v)));
    /* Kräuter-Tränke im Nahkampf: Klingengift (Angreifer), Zähigkeit (Ziel) – 21-zauber.js */
    if (typeof zbNah === 'function') zbNah(u, t);
  }
  const m = hitMods(u, t, us, B, T, ranged, ev, a);
  a = m.a;
  if (B.pierceM && !ranged) pierce = 1;
  /* Furcht (Grauen aus der Schmiede): wer verängstigt ist, trifft schwächer */
  const v = hitDamage(u, t, us, T, pierce, ranged, ev, a, ward, crush) * critMult(B, ev) * (CTX && u.feT > CTX.t ? 1 - u.feV : 1);
  /* Schlachtbericht (≈): Waffe = ihr Anteil am Angriff; Rüstung = Schaden, der ohne sie durchgekommen wäre */
  if (v > 0 && u.giA) u.gxW = (u.gxW || 0) + v * Math.min(1, u.giA / Math.max(1, a));
  if (v > 0 && !pierce && t.giR) {
    const h = Math.ceil(a / 2);
    t.gxR = (t.gxR || 0) + Math.max(h, a - Math.max(0, t.arm - t.giR - crush) - ward) - Math.max(h, a - Math.max(0, t.arm - crush) - ward);
  }
  hurt(t, v, us, u);
  if (t.mtq) {
    const w = t.mtq;
    t.mtq = '';
    morTest(t, us, w);
  }
  hitEffects(u, t, us, B, T, ranged, ev, v, m.chg);
  /* Echo (Essenz): gleich noch ein Schlag */
  if (B.echo && !u.echoN && t.hp > 0 && Math.random() < B.echo) {
    u.echoN = 1;
    hit(u, t, us, pierce, ev, ranged, mult);
    u.echoN = 0;
  }
  return v;
}
function turnFx(u, us, ev) {
  const B = UB(u),
    E = (k, x) =>
      Object.assign({ k, a: [u.x, u.y], b: [u.x, u.y], id: u.id, tid: u.id, side: u.side, n: u.t }, x);
  if (u.burnT > 0) {
    u.burnT--;
    hurt(u, u.burnV, us);
    ev.push(E('burn', { v: u.burnV, side: 1 - u.side }));
    if (u.hp <= 0) return;
  }
  /* laufende Wirkungen der Kräuter-Tränke je Zug (21-zauber.js) */
  if (typeof zbTick === 'function') zbTick(u, us, ev);
  if (u.hp <= 0) return;
  /* Verbrauchsgüter des Helden: Heiltrank, Eiltrank, Zauberrollen */
  if (useOk(u) && u.chHP > 0) {
    const K = u.use.use;
    if (K === 'heal' && u.hp < u.max * 0.4) useIt(u, () => (u.hp = Math.min(u.max, u.hp + (u.max * u.use.v) / 100)));
    else if (K === 'haste' && u.spd && !u.hasteT) useIt(u, () => ((u.hasteT = CTX.t + 10), (u.spd0 = u.spd), (u.spd *= 1 + u.use.v / 100)));
    else if (K === 'fire' || K === 'frost') {
      const tg = us
        .filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, u) <= 30)
        .sort((p, q) => dist(p, u) - dist(q, u))[0];
      if (tg)
        useIt(u, () => {
          const hl = us.filter(o => o.hp > 0 && o.side !== u.side && dist(o, tg) <= 5);
          hl.forEach(o => {
            hurt(o, u.use.v, us, u);
            if (K === 'frost') o.frz = CTX.t + 2;
          });
          ev.push(Object.assign({ k: 'boom', a: [u.x, u.y], b: [tg.x, tg.y], id: u.id, tid: tg.id, side: u.side, n: u.t, v: u.use.v }, { area: hl.map(o => [o.x, o.y, u.use.v]) }));
        });
    }
    /* Zauber der Kräuter-Rezepte (21-zauber.js) */
    else if (typeof zbCast === 'function') zbCast(u, us, ev);
  }
  if (u.hasteT && u.hasteT <= CTX.t) {
    u.spd = u.spd0 || u.spd;
    u.hasteT = 0;
  }
  if (u.plT > CTX.t) {
    hurt(u, u.plV || 2, us, u.plS);
    ev.push(E('burn', { v: u.plV || 2, side: 1 - u.side, plague: 1 }));
    if (u.hp <= 0) return;
  }
  /* Zeitschleife: LP der letzten Sekunden merken (ältester Eintrag = Stand von vor B.rewind s) */
  if (B.rewind) {
    (u.hH = u.hH || []).push([CTX.t, u.hp]);
    while (u.hH.length > 1 && u.hH[1][0] <= CTX.t - B.rewind) u.hH.shift();
  }
  if (onLava(u) && !B.lavaT && u.cls !== 'fly') {
    hurt(u, 2, us);
    ev.push(E('burn', { v: 2, side: 1 - u.side, lava: 1 }));
    if (u.hp <= 0) return;
  }
  if (B.rg && u.hp < u.max) u.hp = Math.min(u.max, u.hp + B.rg * u.st);
  /* Tiefendruck (Schmiede): Gegner im Umkreis von 12 nehmen jeden Zug Druckschaden (crD) */
  if (B.crD)
    us.forEach(o => {
      if (o.hp > 0 && o.side !== u.side && !UB(o).king && gapAB(o, u) <= 12) hurt(o, B.crD, us, u);
    });
  /* Lebensquell (Essenz): jeden 2. Zug Verbündete im Umkreis von 12 heilen */
  if (B.mend && (u.mdN = (u.mdN || 0) + 1) % 2 === 0)
    us.forEach(o => {
      if (o.hp > 0 && o.side === u.side && o.hp < o.max && !UB(o).king && gapAB(o, u) <= 12)
      {
        o.hp = Math.min(o.max, o.hp + B.mend);
        updForm(o);
      }
    });
  const foes = us.filter(o => o.hp > 0 && o.side !== u.side);
  /* Gewitter: jeden 3. Zug ein Blitz in den nächsten Gegner im Umkreis von 40 (ohne Rüstung) */
  if (B.storm && (u.stN = (u.stN || 0) + 1) % 3 === 0) {
    const bt = foes.filter(o => !UB(o).king && dist(o, u) <= 40).sort((p, q) => dist(p, u) - dist(q, u))[0];
    if (bt) {
      hurt(bt, B.storm, us, u);
      ev.push(E('shot', { b: [bt.x, bt.y], tid: bt.id, tn: bt.t, v: B.storm, kill: bt.hp <= 0, bolt: 1 }));
    }
  }
  if (B.blaze) {
    const hl = foes.filter(o => gapAB(o, u) <= 3);
    if (hl.length) {
      const v = 1 + u.st;
      hl.forEach(o => hurt(o, v, us, u));
      ev.push(E('blaze', { v, area: hl.map(o => [o.x, o.y, v]) }));
    }
  }
  if (B.pull) {
    const o = foes
      .filter(o => dist(o, u) <= 30 && gapAB(o, u) > 2 && !UB(o).imm && !UB(o).king)
      .sort((p, q) => dist(p, u) - dist(q, u))[0];
    if (o) {
      const d = dist(o, u),
        fr = [o.x, o.y];
      for (let k = 0; k < 6 && gapAB(o, u) > 1; k++) {
        const nx = o.x + (u.x - o.x) / d,
          ny = o.y + (u.y - o.y) / d;
        if (!canStand(o.cls, nx, ny)) break;
        o.x = nx;
        o.y = ny;
      }
      ev.push({ k: 'pull', a: fr, b: [o.x, o.y], id: u.id, tid: o.id, side: u.side, n: u.t });
    }
  }
  if (!RX()) return;
  const R = CTX.R,
    find = (rad, f) => {
      let best = null,
        bd = 1e9;
      for (let y = Math.max(0, Math.floor(u.y - rad)); y <= Math.min(GH - 1, u.y + rad); y += 1)
        for (let x = Math.max(0, Math.floor(u.x - rad)); x <= Math.min(GW - 1, u.x + rad); x += 1) {
          const d = Math.hypot(x + 0.5 - u.x, y + 0.5 - u.y);
          if (d <= rad && d < bd && f(y * GW + x)) {
            bd = d;
            best = [x + 0.5, y + 0.5];
          }
        }
      return best;
    };
  let tf = 0;
  if (B.burnF && CTX.w !== 'regen') {
    const p = find(7, i => R.ter[i] === 1 || R.ter[i] === TC.field);
    if (p && addMod({ k: 'A', x: p[0], y: p[1], r: 4 })) {
      tf = 1;
      foes.filter(o => Math.hypot(o.x - p[0], o.y - p[1]) <= 4 + o.r).forEach(o => hurt(o, 2, us, u));
    }
  }
  if (B.freezeR) {
    const p = find(8, i => R.dep[i] > 0.15 && !R.ice[i]);
    if (p && addMod({ k: 'I', x: p[0], y: p[1], r: 5 })) tf = 1;
  }
  if (B.growF && (u.gc = (u.gc || 0) + 1) % 2 === 0) {
    const p = find(
      6,
      i =>
        R.dep[i] < 0.15 &&
        R.ter[i] === 0 &&
        !us.some(
          o => o.hp > 0 && Math.hypot(o.x - ((i % GW) + 0.5), o.y - (Math.floor(i / GW) + 0.5)) < o.r + 1
        )
    );
    if (p && addMod({ k: 'W', x: p[0], y: p[1], r: 3 })) tf = 1;
  }
  if (B.hillR && !onHill(u) && (u.hl = (u.hl || 0) + 1) <= 3 && addMod({ k: 'H', x: u.x, y: u.y, r: 4 }))
    tf = 1;
  if (
    B.fortB &&
    u.stl >= 2 &&
    !inFort(u) &&
    dR(R, u.x, u.y) < 0.15 &&
    addMod({ k: 'X', x: u.x, y: u.y, r: 4.5 })
  )
    tf = 1;
  if (tf) ev.push(E('terra', {}));
}
/* Sichtlinie für Schützen: Hügel dazwischen verdecken das Ziel, außer der Schütze steht selbst auf einem Hügel.
   Wurfgeschütze (Kriegsgerät mit Flächenschaden) schießen im Bogen und brauchen keine eigene Sicht. */
function los(u, o) {
  const B = UB(u);
  if (!RX() || u.sg === undefined || onHill(u) || (B.cls === 'siege' && B.splash)) return true;
  const d = dist(u, o),
    n = Math.ceil(d / 2),
    tH = onHill(o);
  for (let k = 1; k < n; k++) {
    const x = u.x + ((o.x - u.x) * k) / n,
      y = u.y + ((o.y - u.y) * k) / n;
    if (Math.hypot(x - u.x, y - u.y) < u.r * 0.6 || Math.hypot(x - o.x, y - o.y) < o.r + (tH ? 12 : 1))
      continue;
    if (CTX.R.hgt[ci(x, y)] > 0.5) return false;
  }
  return true;
}
/* Wasser im Umkreis r (16 Richtungen, zwei Abstände) */
function nearWater(u, r, th = 0.05) {
  if (!RX()) return false;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * 2 * Math.PI;
    for (const d of [r / 2, r]) if (dR(CTX.R, u.x + Math.cos(a) * d, u.y + Math.sin(a) * d) > th) return true;
  }
  return false;
}
/* Flanke suchen: Ist das Ziel schon von Verbündeten gebunden, läuft ein freies Nahkampf-Regiment um es herum
   und greift in Flanke oder Rücken an (Flanke ×1,5, Rücken ×2). Liegt der Punkt erreicht, geht es direkt hinein. */
function flankGoal(u, g, al) {
  const B = UB(u);
  if (!g || g.id == null || g.fa == null || !g.pin || UB(g).king || B.rng || B.line || B.nomelee)
    return null;
  if (u.ord === 'halt' || u.ord === 'guard' || dist(u, g) > 45) return null;
  const fx = Math.cos(g.fa),
    fy = Math.sin(g.fa),
    hw = (g.w || 2 * g.r) / 2,
    hd = (g.d || 2 * g.r) / 2,
    m = u.r + 6,
    C = [
      { k: 'l', x: g.x - fy * (hw + m), y: g.y + fx * (hw + m), p: 0 },
      { k: 'r', x: g.x + fy * (hw + m), y: g.y - fx * (hw + m), p: 0 },
      { k: 'b', x: g.x - fx * (hd + m), y: g.y - fy * (hd + m), p: -6 }
    ].filter(
      c =>
        c.x > u.r &&
        c.x < GW - u.r &&
        c.y > u.r &&
        c.y < GH - u.r &&
        canStand(u.cls, c.x, c.y) &&
        !al.some(o => o !== u && Math.hypot(o.x - c.x, o.y - c.y) < o.r + 1)
    );
  if (!C.length) return u.flk && u.flk.id === g.id && u.flk.go ? g : null;
  if (u.flk && u.flk.id === g.id && u.flk.go) return g;
  const old = u.flk && u.flk.id === g.id && C.find(c => c.k === u.flk.k),
    c = old || C.sort((a, b) => dist(u, a) + a.p - (dist(u, b) + b.p))[0];
  /* Umweg nur, wenn er sich lohnt: höchstens 35 Schritt länger als der direkte Weg */
  if (!old && dist(u, c) > dist(u, g) + 35) return null;
  /* Flankenpunkt erreicht: ab jetzt direkt hinein, nicht mehr zurück zum Punkt */
  u.flk = { id: g.id, k: c.k, go: dist(u, c) <= 4 };
  return u.flk.go ? g : c;
}
/* hat das Regiment gerade Befehlsverbindung (General auf seiner Seite und im Befehlsradius)? */
/* Befehle gelten, solange ein General führt – und nach seinem Fall weiter (had) */
const cmdOK = u => !!(CTX.cmd && (CTX.cmd[u.side].gen || CTX.cmd[u.side].had) && u.inCmd);
/* Feind am eigenen Lager: Regimenter in der Nähe (oder weiter weg, wenn das Lager schon Schaden nimmt) kehren um */
function campThreat(u, myC, foes, nearS) {
  const thr = foes.filter(o => !UB(o).king && dist(o, myC) <= 34 + myC.r),
    dc = dist(u, myC);
  return thr.length && (dc <= 60 || (myC.hp < myC.max && dc <= 95)) ? nearS(thr) : null;
}
/* Zustände vor dem eigentlichen Zug: erstarrt, umschwenken, Furcht, Regeneration, Moral, Flucht. true = Zug vorbei */
function actStatus(u, us, B, t) {
  if (u.frz > t) {
    u.stl += DT;
    return true;
  }
  if (u.rfT) {
    if (t < u.rfT) {
      u.stl += DT;
      bewTween(u, t);
      return true;
    }
    rfDone(u);
  }
  /* Moral: alle 2 s Test, wenn das Regiment mehr als ein Fünftel seiner LP verloren hat; Flucht und Sammeln */
  if (u.fear && t >= (u.fearT || 0)) {
    u.fearT = t + 4;
    us.filter(o => o.hp > 0 && o.side !== u.side && !o.flee && gapAB(o, u) <= 1.5).forEach(o =>
      morTest(o, us, 'fear')
    );
  }
  if (u.ld && t >= (u.mT || 0)) {
    u.mT = t + 2;
    /* Paniktest wie im Tabletop: erst bei schweren Verlusten (25 % in 2 s). Allein stehen kostet nur bei
       angeschlagenen Regimentern einen Test – frische Truppen, vor allem Reiterei vor der Linie, laufen nicht davon. */
    if (!u.flee && (u.dmgW || 0) > 0.25 * u.max) morTest(u, us, 'loss');
    else if (
      !u.flee &&
      u.hp < u.max * 0.5 &&
      isLone(u, us) &&
      us.some(o => o.hp > 0 && o.side !== u.side && !UB(o).king && !isRanged(o.t) && gapAB(o, u) <= 8)
    )
      morTest(u, us, 'alone');
    u.dmgW = 0;
  }
  if (u.flee) {
    const near = us.some(o => o.hp > 0 && o.side !== u.side && gapAB(o, u) <= 12);
    if (t >= u.rT) {
      u.rT = t + 2;
      const bnr = us.some(a => a.hp > 0 && a.side === u.side && UB(a).banner && gapAB(a, u) <= 15) ? 2 : 0;
      if (!near && d6() + d6() <= u.ld - 1 + bnr) {
        u.flee = 0;
        CTX.mor[u.side] = Math.min(150, CTX.mor[u.side] + Math.round(CTX.ml[u.side] / 2));
        if (CTX.ev)
          CTX.ev.push({
            k: 'rally',
            a: [u.x, u.y],
            b: [u.x, u.y],
            id: u.id,
            tid: u.id,
            side: u.side,
            n: u.t
          });
        return true;
      }
    }
    const ty = u.side ? 2 : GH - 2,
      [dx, dy] = steer(u, u.x, ty);
    if (Math.abs(u.y - ty) > 6 && moveU(u, dx, dy)) u.stl = 0;
    else u.stl += DT;
    return true;
  }
  return false;
}

/* Lage und Werkzeuge eines Zugs: Feinde (gesehen/alle), Verbündete, Bereitschaft und die kleinen Helfer
   zum Zielen, Schießen und Stehenbleiben. null = kein Feind mehr auf dem Feld */
function actCtx(u, us, ev, B, t) {
  const foesA = us.filter(o => o.hp > 0 && o.side !== u.side);
  if (!foesA.length) return null;
  const V = CTX.V[u.side],
    foes = foesA.filter(o => V.has(o.id)),
    al = us.filter(o => o.hp > 0 && o.side === u.side && o !== u);
  const intv = (1.2 + (8 - effIni(u)) * 0.15) * (1 - Math.min(0.5, B.haste || 0)),
    ready = u.cd <= 0,
    rb = (onHill(u) ? 10 : 0) - (CTX.w === 'sturm' ? 10 : 0),
    gap = o => gapAB(u, o),
    E = (k, o, x) => {
      if (k === 'shot') u.shT = CTX.t; /* für die Seitenleiste: „schießt“ */
      if (o && o.id != null && o.side !== u.side) {
        u.tgI = o.id; /* für die Anzeige: wen es gerade angreift */
        u.tgT = CTX.t;
      }
      return Object.assign(
        { k, a: [u.x, u.y], b: [o.x, o.y], id: u.id, tid: o.id, side: u.side, n: u.t, tn: o.t },
        x || {}
      );
    },
    /* Pause bis zum nächsten Schlag/Schuss. Der Takt (DT) rundet auf volle 0,5 s auf; den Rest des
       laufenden Takts trägt cd in die nächste Pause hinüber, damit im Schnitt jede Initiative-Stufe zählt.
       Wer länger als einen Takt bereit stand (Marsch, kein Ziel), fängt ohne Übertrag neu an. */
    fire = () => {
      u.cd = (u.cd > -DT ? u.cd : 0) + intv;
      if (u.scd) u.scd--;
      if (u.fcd) u.fcd--;
    },
    pickT = a => {
      if (!a.length) return;
      return (
        a.find(o => UB(o).taunt && gap(o) <= 8) ||
        (B.snipe && (a.find(o => o.ch) || a.find(o => o.sg && !UB(o).king))) ||
        /* Schützen nach Typ: anreitende Reiterei und gebundene Feinde zuerst; Artillerie auf dichte Blöcke */
        (isRanged(u.t) &&
          roleOf(u) === 'siege' &&
          a.filter(o => !UB(o).king).sort((p, q) => (q.n || 1) - (p.n || 1))[0]) ||
        (isRanged(u.t) &&
          roleOf(u) !== 'siege' &&
          (a.find(o => roleOf(o) === 'cav' && !o.pin && !o.flee && dist(u, o) < 40) ||
            low(a.filter(o => o.pin && !UB(o).king)))) ||
        a.find(o => UB(o).king) ||
        low(a.slice())
      );
    },
    /* Schützen: zuerst Ziele im Schussfeld (kein Drehen), sonst das bisherige Ziel – so pendeln sie nicht hin und her */
    pickS = a => {
      const tn = a.find(o => UB(o).taunt && gap(o) <= 8),
        arc = u.sg ? a : a.filter(o => angD(Math.atan2(o.y - u.y, o.x - u.x), u.fa) <= 1.05),
        keep = u.tId != null && a.find(o => o.id === u.tId),
        tt = tn || (arc.length ? pickT(arc) : keep || pickT(a));
      u.tId = tt ? tt.id : null;
      return tt;
    },
    aim = tt => {
      const an = Math.atan2(tt.y - u.y, tt.x - u.x);
      if (u.sg || angD(an, u.fa) <= 1.05) return true;
      turnTo(u, an, true);
      return false;
    },
    shoot = (tt, pierce, mult) => {
      if (u.sg) setFa(u, Math.atan2(tt.y - u.y, tt.x - u.x));
      const e = E('shot', tt);
      e.v = hit(u, tt, us, pierce, e, 1, mult);
      e.kill = tt.hp <= 0;
      return e;
    },
    still = () => {
      u.stl += DT;
      restFace(u, foes); /* stehend wieder zum Feind bzw. zur Front ausrichten (23-lines.js) */
      /* Schwung geht beim Anhalten nicht ganz verloren: kurzes Stocken, kein Anfahren aus dem Stand */
      u.acc = u.stl > 1.5 ? 0 : (u.acc || 0) * 0.5;
      if (u.stl > 3) u.run = 0;
    };
  const inC = B.nomelee || B.king ? [] : foesA.filter(o => gap(o) <= 1.2 && flyEngage(u, o));
  return { u, us, ev, B, t, foesA, foes, al, intv, ready, rb, gap, E, fire, pickT, pickS, aim, shoot, still, inC };
}

/* Gebunden im Nahkampf, Gasse bilden, Angriffszyklen der Reiterei. true = Zug vorbei */
function actPin(A) {
  const { u, us, B, t, foesA, gap, inC } = A;
  if (u.col && foesA.some(o => gapAB(u, o) <= ((u.blkT || 0) > CTX.t ? 8 : 18))) {
    /* Wende-Kolonne formt im Stand zurück, Marschkolonne sofort */
    if (u.qcol) qcolBack(u);
    else {
      const w0 = u.w,
        d0 = u.d;
      u.col = false;
      updForm(u);
      bewUmform(u, w0, d0);
    }
  }
  /* Nahkampf bindet: wer Feindkontakt hat, sitzt fest (kein Ausweichen, kein Schießen, kein Rückzug) */
  u.pin = inC.length > 0;
  /* Gasse bilden: steht ein Regiment einem Freund im Weg, der dahinter festhängt, tritt es langsam zur Seite */
  if (MVX.mway && !u.pin && !u.flee && !B.king && !u.sg && u.stl > 0) {
    const f = us.find(
      o =>
        o !== u &&
        o.side === u.side &&
        o.hp > 0 &&
        (o.blkT || 0) > t &&
        !o.pin &&
        !UB(o).king &&
        dist(o, u) <= o.r + u.r + 3 &&
        (u.x - o.x) * o.ca + (u.y - o.y) * o.sa > 0
    );
    if (f) {
      const px = -f.sa,
        py = f.ca,
        sd = (u.x - f.x) * px + (u.y - f.y) * py >= 0 ? 1 : -1,
        st = Math.max(0.3, (u.spd || 3) * spF(u) * DT * 0.35),
        ov = friendOv(u),
        wt = SHOREMV.on ? wetPts(u, u.x, u.y).length : null;
      if (!tryPos(u, u.x + px * sd * st, u.y + py * sd * st, ov, wt))
        tryPos(u, u.x - px * sd * st, u.y - py * sd * st, ov, wt);
    }
  }
  /* Angriffszyklen der Reiterei: nach dem Einschlag nicht festbeißen – lösen, Abstand gewinnen, neu anreiten */
  if (B.charge && roleOf(u) === 'cav') {
    if (u.pin && !inC.some(o => o.flee)) {
      u.mT = u.mT ?? t;
      if (t - u.mT > 5 && u.hp < u.max * 0.9) {
        u.disT = t + 2.5;
        u.mT = null;
      }
    } else if (!u.pin) u.mT = null;
    if (u.disT > t) {
      const e = inC[0] || foesA.filter(o => o.hp > 0).sort((p, q) => gap(p) - gap(q))[0];
      if (e && moveU(u, u.x - e.x, u.y - e.y, 1, 1)) {
        u.pin = false;
        u.stl = 0;
        return true;
      }
    }
  }
  return false;
}

/* Besondere Fähigkeiten: Blitz, Zauber, Heilung, Sprengladung, Hagel, Odem, Wurfwaffen. true = Zug vorbei */
function actAbilities(A) {
  const { u, us, ev, B, t, foesA, foes, al, ready, rb, gap, E, fire, pickT, shoot, still } = A;
  if (u.bolt && t >= (u.bT || 0)) {
    const bt = foes.filter(o => gap(o) <= 30).sort((p, q) => gap(p) - gap(q))[0];
    if (bt) {
      u.bT = t + 3;
      hurt(bt, u.bolt, us, u);
      const e = E('shot', bt, { v: u.bolt });
      e.kill = bt.hp <= 0;
      ev.push(e);
    }
  }
  if (u.spell) castSpell(u, us, ev, foesA, foes, al);
  /* Heiler heilen statt anzugreifen; Kämpfer mit Heilung (Rolle, 18-roles.js) heilen nebenbei alle HEALSIDE.t s */
  const healSide = !isRanged(u.t);
  if (u.heal && (healSide ? (u.hlT ?? -9) <= t : ready)) {
    const hr = (B.hr || 2) * 10,
      /* das Lager wird nicht geheilt (Florens, 4.12.) */
      w = al.filter(o => o.hp < o.max && !UB(o).king && gapAB(o, u) <= hr).sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
    if (w) {
      const v = Math.min(w.max - w.hp, u.heal);
      w.hp += v;
      if (healSide) u.hlT = t + HEALSIDE.t;
      else fire();
      ev.push(E('heal', w, { v }));
      /* heilt im Gehen – kein Anhalten */
    }
  }
  if (B.bomb && foes.some(o => gap(o) <= 1.5)) {
    const v = 9 + 3 * u.st,
      hl = foes.filter(o => dist(o, u) <= 7 + o.r);
    hl.forEach(o => hurt(o, v, us, u));
    u.hp = 0;
    ev.push(E('boom', u, { v, area: hl.map(o => [o.x, o.y, v]) }));
    return true;
  }
  if (B.hail && ready) {
    const tg = foesA.filter(o => dist(o, u) <= 40);
    if (tg.length) {
      const o = tg[rnd(tg.length)],
        v = 2 + u.st;
      hurt(o, v, us, u);
      fire();
      ev.push(E('hail', o, { v }));
    }
  }
  if (B.breath && ready) {
    const n = foes.filter(o => gap(o) <= 14).sort((p, q) => dist(p, u) - dist(q, u))[0];
    if (n) {
      const an = Math.atan2(n.y - u.y, n.x - u.x);
      setFa(u, an);
      const cone = foes.filter(o => gap(o) <= 14 && angD(Math.atan2(o.y - u.y, o.x - u.x), an) <= 0.61),
        t0 = pickT(cone) || n,
        e = shoot(t0, 0);
      e.extra = cone.filter(o => o !== t0).map(o => [o.x, o.y, hit(u, o, us, 0, null, 0)]);
      fire();
      ev.push(e);
      return still(), true;
    }
  }
  if (u.trng && ready) {
    const tt = pickT(foes.filter(o => gap(o) <= u.trng + rb));
    if (tt) {
      setFa(u, Math.atan2(tt.y - u.y, tt.x - u.x));
      fire();
      ev.push(shoot(tt, 0));
      return still(), true;
    }
  }
  return false;
}

/* Feuer im Anmarsch (Rolle, 18-roles.js): Reiterei mit Pistolen, Blöcke mit Wurfspeeren und Flieger schießen,
   wenn sie bereit sind und ein Feind in Reichweite ist, ohne anzuhalten – dann geht es in den Nahkampf.
   Steht schon ein Feind in Schlagweite, hat der Nahkampf Vorrang. Gibt nie das Zugende zurück. */
function actApproachFire(A) {
  const { u, ev, B, foes, ready, rb, gap, fire, pickS, shoot } = A;
  if (!ready || u.pin || !(u.am > 0) || foes.some(o => gap(o) <= 1.2)) return false;
  const RR = B.rng * 10 + rb,
    inR = foes.filter(o => gap(o) <= RR && los(u, o));
  if (!inR.length) return false;
  u.am--;
  const tt = pickS(inR),
    e = shoot(tt, B.pierce, rFall(gap(tt), RR));
  e.kill = tt.hp <= 0;
  fire();
  ev.push(e);
  A.ready = false; /* der Schuss war die Aktion dieses Zugs */
  return false;
}
/* Fernkampf: Schützen und Geschütze (Linie). true = Zug vorbei.
   Karree mit Feuerwaffen ('stand') schießt wie Schützen, weicht aber nicht zurück. */
function actRanged(A) {
  const fm = fireMode(A.u.t);
  if (fm === 'approach') return actApproachFire(A);
  const { u, us, ev, B, t, foes, ready, rb, gap, fire, pickS, aim, shoot, still } = A;
  if (B.rng && !u.pin && u.am > 0) {
    const RR = B.rng * 10 + rb,
      inR = foes.filter(o => gap(o) <= RR && los(u, o));
    if (inR.length) {
      if (ready && !aim(pickS(inR))) return still(), true;
      if (ready) {
        u.am--;
        const tt = pickS(inR),
          e = shoot(tt, B.pierce, (B.volley ? 0.55 : 1) * rFall(gap(tt), RR));
        if (B.volley) {
          const t2 = low(foes.filter(o => o.hp > 0 && gap(o) <= RR && los(u, o)));
          if (t2) {
            const v2 = hit(u, t2, us, B.pierce, null, 1, 0.55 * rFall(gap(t2), RR));
            if (t2 === tt) e.v += v2;
            else e.extra = [[t2.x, t2.y, v2]];
          }
        }
        e.kill = tt.hp <= 0;
        fire();
        ev.push(e);
        return still(), true;
      }
      const th = foes
        .filter(o => !isRanged(o.t) && !UB(o).nomelee && gap(o) <= (B.skir ? 14 : 4))
        .sort((p, q) => gap(p) - gap(q))[0];
      if (th && fm !== 'stand' && u.ord !== 'halt' && u.root <= t && !B.king) {
        if (moveU(u, u.x - th.x, u.y - th.y, B.skir ? 1 : 0.8, 1)) {
          u.stl = 0;
          /* nach dem Zurückweichen 2 s nicht wieder vorrücken – sonst pendeln Schützen vor und zurück */
          return true;
        }
      }
      return still(), true;
    }
  }
  if (B.line && !u.pin && u.am > 0) {
    const LR = B.line * 10 + rb,
      inR = foes.filter(o => gap(o) <= LR && los(u, o));
    if (inR.length) {
      if (ready && !aim(pickS(inR))) return still(), true;
      if (ready) {
        u.am--;
        const tt = pickS(inR),
          e = shoot(tt, 1, rFall(gap(tt), LR));
        if (B.thru) {
          const an = Math.atan2(tt.y - u.y, tt.x - u.x),
            cs = Math.cos(an),
            sn = Math.sin(an);
          e.extra = foes
            .filter(o => {
              if (o === tt || o.hp <= 0) return false;
              const px = o.x - u.x,
                py = o.y - u.y,
                al2 = px * cs + py * sn;
              return al2 > 0 && al2 <= LR + o.r && Math.abs(-px * sn + py * cs) <= o.r + 1;
            })
            .map(o => [o.x, o.y, hit(u, o, us, 1, null, 1)]);
        }
        fire();
        ev.push(e);
      }
      return still(), true;
    }
  }
  return false;
}

/* Nahkampf mit Feinden in Reichweite (nur nach vorn). true = Zug vorbei */
function actMelee(A) {
  const { u, us, ev, B, foes, ready, gap, E, fire, pickT, still } = A;
  if (!B.nomelee) {
    const reach = foes.filter(o => gap(o) <= 1.2 && flyEngage(u, o));
    if (reach.length) {
      /* Regimenter kämpfen nur nach vorn; steht kein Feind mehr vorn, schwenken sie in 3 s um (wehrlos) */
      const fr = o => angD(Math.atan2(o.y - u.y, o.x - u.x), u.fa) <= bewNahKegel(u),
        front = u.sg ? reach : reach.filter(fr);
      if (!front.length) {
        /* kein Flackern (21-bewegung.js): erst umschwenken, wenn vorn eine Weile niemand steht, nicht gleich wieder */
        if (!bewNahWende(u)) return still(), true;
        const n0 = reach.slice().sort((p, q) => gap(p) - gap(q))[0];
        const na0 = Math.atan2(n0.y - u.y, n0.x - u.x),
          /* Karree: in Vierteldrehungen zum Gegner (21-bewegung.js) */
          sqA = bewKarreeA(u, na0),
          na = sqA != null ? sqA : na0,
          dq = angD(na, u.fa) / (Math.PI / 2);
        /* im Nahkampf: Wende (Gegner etwa seitlich oder hinten) geht schneller; steht er seitlich, wird die Flanke
           zur Front (Wende-Kolonne, Florens 2.12.), sonst bleibt die Frontbreite */
        const drill = (TURN.on && Math.round(dq) >= 1 && Math.abs(dq - Math.round(dq)) < 0.3) || sqA != null;
        u.rfT = CTX.t + (drill ? drillT(u) : (1.5 + (10 - (u.dis || 5)) * 0.4) * mobF(u));
        u.rfA = na;
        u.rfQ = drill && TURN.q && Math.round(dq) === 1 && u.fm !== 'square' && !bewHorde(u) && !(u.col && !u.qcol) ? 1 : 0;
        return still(), true;
      }
      if (ready) {
        const tg = pickT(front),
          e = E('hit', tg);
        if (u.sg) setFa(u, Math.atan2(tg.y - u.y, tg.x - u.x));
        e.v = hit(u, tg, us, 0, e, 0);
        const th = (UB(tg).th || 0) + (tg.rth || 0);
        if (th) hurt(u, th, us, tg);
        if (th && tg.giTh) tg.gxT = (tg.gxT || 0) + Math.min(th, tg.giTh);
        e.kill = tg.hp <= 0;
        fire();
        if (e.kill && B.br) breakThrough(u, ev);
        ev.push(e);
      }
      return still(), true;
    }
  }
  return false;
}

const STALL_T = 22;
/* Wohin? Ziel nach Lage, Befehl und Rolle (auch Sprung). null = bleibt stehen oder Zug vorbei */
function actGoal(A) {
  const { u, us, ev, B, t, foesA, foes, al, ready, gap, E, fire, still } = A;
  const shotAt = !isRanged(u.t) && CTX.t - (u.rhT ?? -99) < 3;
  if (B.king || u.ord === 'halt' || u.root > t || foesA.some(o => UB(o).frostf && gap(o) <= 4))
    return still(), null;
  /* Unter Beschuss (Treffer in den letzten 3 s) und selbst kein Schütze: nicht stehen bleiben, sondern auf die Schützen */
  const shooter = shotAt ? foesA.find(o => o.id === u.rSrc) : null,
    meleeNear = foesA.some(o => !isRanged(o.t) && !UB(o).king && gap(o) <= 10);
  if (CTX.mor[u.side] < 25 && al.filter(o => !UB(o).king).length > 2 && !shooter) return still(), null;
  const myC = al.find(o => UB(o).king),
    eC = foesA.find(o => UB(o).king) || CTX.camp[1 - u.side],
    /* Ziel ohne Sicht: bekanntes Lager, sonst zuletzt gesehener Feind, sonst geradeaus vorrücken */
    known = () => {
      const M = CTX.mem[u.side];
      if (eC.id != null && M.has(eC.id)) return eC;
      let b = null,
        bd = 1e9;
      for (const [id, m] of M) {
        const o = foesA.find(x => x.id === id);
        if (!o || CTX.t - m.t > 25) continue;
        /* alte Sichtung weit hinter dem Regiment: nicht umkehren, das erledigen andere */
        if ((u.side ? u.y - m.y : m.y - u.y) > 12 && CTX.t - m.t > 4) continue;
        const dd = (m.x - u.x) ** 2 + (m.y - u.y) ** 2;
        if (dd < bd) {
          bd = dd;
          b = { x: m.x, y: m.y };
        }
      }
      if (b && bd > 9) return { ...b, adv: 1 };
      return {
        adv: 1,
        x: u.x * 0.85 + (GW / 2) * 0.15,
        y: u.side ? Math.min(GH - 6, u.y + 30) : Math.max(6, u.y - 30)
      };
    },
    near = a => a.slice().sort((p, q) => dist(p, u) - dist(q, u))[0],
    /* Ziel halten: nur wechseln, wenn ein anderer Feind deutlich näher ist (verhindert ständiges Umdrehen) */
    nearS = a => {
      const n = near(a),
        prev = u.gId != null && a.find(o => o.id === u.gId),
        g = prev && prev !== n && dist(u, prev) <= dist(u, n) * 1.35 + 4 ? prev : n;
      u.gId = g ? g.id : null;
      return g;
    };
  if (B.blink && t >= (u.bcd || 0) && foes.length && u.ord !== 'guard') {
    const w = foes.find(o => UB(o).king) || low(foes.slice());
    for (let k = 0; k < 10; k++) {
      const an = Math.random() * 6.283,
        rr = w.r + u.r + 0.5,
        x = w.x + Math.cos(an) * rr,
        y = w.y + Math.sin(an) * rr;
      if (
        canStand(u.cls, x, y) &&
        x > u.r &&
        x < GW - u.r &&
        y > u.r &&
        y < GH - u.r &&
        !us.some(o => o.hp > 0 && o !== u && o !== w && Math.hypot(o.x - x, o.y - y) < o.r + u.r - 0.5)
      ) {
        u.bcd = t + 7;
        const fr = [u.x, u.y];
        u.x = x;
        u.y = y;
        u.stl = 0;
        ev.push({ k: 'blink', a: fr, b: [x, y], id: u.id, tid: u.id, side: u.side, n: u.t });
        if (ready) {
          const e = E('hit', w);
          setFa(u, Math.atan2(w.y - u.y, w.x - u.x));
          e.v = hit(u, w, us, 0, e, 0);
          e.kill = w.hp <= 0;
          fire();
          ev.push(e);
        }
        return null;
      }
    }
  }
  let goal = null,
    campFoe = null;
  /* Lage der eigenen Seite: ausgeschossen (CTX.ag) → Leibwachen geben das Lager frei und alle rücken vor */
  const ag = CTX.ag[u.side];
  /* Feste Stellung: diszipliniert – die Regimenter brechen nicht aus, um Schützen zu jagen (dafür kostet Beschuss Moral) */
  const dug = CTX.form && CTX.form[u.side] === 'stellung' && cmdOK(u);
  /* Stillstand: fällt STALL_T Sekunden lang nirgends ein Schlag (lauernde Reiterei, wartende Flügel, zwei Heere in
     fester Stellung), suchen alle außer den Leibwachen den Feind – keine Schlacht endet kampflos durch Abwarten */
  const stall = t > STALL_T && t - (CTX.lastD || 0) > STALL_T && u.ord !== 'guard';
  if (shooter && !meleeNear && !dug) goal = shooter;
  else if (stall) {
    const p = foes.filter(o => !UB(o).king);
    u.lurk = false;
    goal = p.length ? nearS(p) : foes.length ? nearS(foes) : known();
  } else if (
    u.ord === 'guard' &&
    !ag &&
    myC &&
    al.some(o => !UB(o).king && o.ord !== 'guard' && o.ord !== 'halt')
  ) {
    /* Leibwache: zurück zum Lager erst ab 45 Schritt Abstand, wieder frei ab 22 – sonst pendelt sie hin und her */
    const dc = dist(u, myC);
    if (dc > 45) u.gRet = true;
    else if (dc < 22) u.gRet = false;
    if (u.gRet) goal = myC;
    else {
      const th = foes.filter(o => dist(o, myC) <= 50);
      if (!th.length && !shooter && isRanged(u.t)) {
        /* Schützen als Lagerwache: bis 35 Schritt vor das Lager in Richtung Feind, damit sie mitschießen */
        const f = foes.length ? near(foes) : known();
        if (!f) return still(), null;
        const d = dist(myC, f) || 1,
          k = Math.min(35, d) / d,
          pt = { x: myC.x + (f.x - myC.x) * k, y: myC.y + (f.y - myC.y) * k };
        if (Math.hypot(u.x - pt.x, u.y - pt.y) < 4) return still(), null;
        goal = pt;
      } else if (!th.length && !shooter) return still(), null;
      else goal = th.length ? nearS(th) : shooter;
    }
  } else if ((campFoe = myC && campThreat(u, myC, foes, nearS))) {
    /* Lagerwache: Feind am eigenen Lager geht vor */
    goal = campFoe;
  } else if (u.ord === 'auto' && cmdOK(u) && taskGoal(u, foesA)) {
    /* Befehl vom General oder Offizier (nach der Strategie) */
    goal = taskGoal(u, foesA);
    /* Entschlossen wie in Total War: ein marschierendes Regiment hält erst an, wenn der Haltebefehl
       zwei Takte lang gilt (sonst einen Takt weiter zum alten Ziel); ein stehendes läuft erst los,
       wenn das Ziel zwei Takte lang ruft. So verschwinden kurze Stopps und Anfahrer. */
    goal = resolute(u, goal);
    /* gemeinsamer Vormarsch (23-lines.js): marschiert die Linie, geht das Regiment mit */
    if (goal.stay) goal = lineGo(u, foes) || goal;
    u.holdT = goal.stay ? t + 0.6 : 0;
    if (goal.stay) return still(), null;
  } else if (u.ord === 'auto' && !cmdOK(u)) {
    /* ohne Befehl: eigenständig, nur für sich */
    goal = selfGoal(u, foes, foesA) || known();
    if (goal) goal = resolute(u, goal);
    if (goal && goal.stay) goal = lineGo(u, foes) || goal;
    if (goal && goal.stay) return still(), null;
  } else {
    let pool = foes;
    const rf = foes.filter(o => isRanged(o.t) && !UB(o).king);
    /* ausgeschossen: Nahkämpfer suchen die Schützen, wenn sie nicht viel weiter weg sind als der nächste Feind */
    if (ag && !isRanged(u.t) && rf.length && foes.length) {
      const nA = near(foes),
        nR = near(rf);
      if (dist(u, nR) <= dist(u, nA) * 1.6 + 6) pool = rf;
    }
    if (LURK.wing && !pool.length && u.ord === 'auto' && (roleOf(u) === 'cav' || isHunter(u))) {
      goal = resolute(u, wingPt(u) || known());
      if (goal.stay) return still(), null;
    } else {
      goal = pool.length ? nearS(pool) : known();
      goal = flankGoal(u, goal, al) || goal;
    }
  }
  /* Schlachtlinie (23-lines): Fußvolk marschiert in seiner Spur und greift das Gegenüber an */
  if (goal && goal !== shooter && u.ord !== 'guard' && !campFoe) goal = laneGoal(u, goal, foes, foesA);
  if (!goal || (u.bkT > t && isRanged(u.t))) return still(), null;
  return goal;
}

/* Marsch zum Ziel: ausweichen, Gasse suchen, Kolonne bilden, bewegen */
/* Ausweichen auf dem Marsch: eigenen Regimentern voraus seitlich ausweichen, an Geländekanten früh zur Seite,
   bei verstelltem Weg die nächste freie Gasse wählen. Gibt die neue Richtung [dx, dy] zurück. */
function actAvoid(A, dx, dy) {
  const { u, al } = A;
  const L0 = Math.hypot(dx, dy) || 1,
    ux = dx / L0,
    uy = dy / L0;
  let sx = 0;
  /* vorausschauen: so weit, wie das Regiment in gut 2 s marschiert – früh ausweichen statt auflaufen */
  const look = 6 + Math.max(4, (u.spd || 3) * spF(u) * MVX.look),
    tlook = 4 + Math.max(2, (u.spd || 3) * spF(u) * MVX.tlook);
  for (const o of al) {
    if (o === u || UB(o).king || o.hp <= 0) continue;
    const rx = o.x - u.x,
      ry = o.y - u.y,
      ahead = rx * ux + ry * uy,
      lat = -rx * uy + ry * ux,
      need = (u.r + o.r) * 0.85;
    if (ahead <= 0 || ahead > need + look || Math.abs(lat) >= need) continue;
    sx += (lat >= 0 ? -1 : 1) * (1 - Math.abs(lat) / need) * (1 - ahead / (need + look));
  }
  /* Gelände: die Ränder des Blocks prüfen, nicht nur die Mitte – stößt eine Seite bald an, rechtzeitig zur anderen ziehen */
  if (!u.sg && !UB(u).king && RX()) {
    const hw = u.w / 2,
      lx = -uy * hw,
      ly = ux * hw,
      reach = Math.min(L0, tlook),
      ok = (ox, oy, rc) => clearLine(u.cls, u.x + ox, u.y + oy, u.x + ox + ux * rc, u.y + oy + uy * rc),
      okL = ok(-lx, -ly, reach),
      okR = ok(lx, ly, reach);
    if (okL !== okR) sx += okL ? -MVX.edge : MVX.edge;
    /* schmal werden nur, wenn das Hindernis wirklich nah ist */
    u.edgeB = !ok(-lx, -ly, reach * 0.5) || !ok(lx, ly, reach * 0.5);
  }
  /* Ausweichen geglättet, damit der Block nicht von Takt zu Takt hin und her pendelt */
  u.avk = (u.avk || 0) * 0.5 + Math.max(-1.2, Math.min(1.2, sx * 1.5)) * 0.5;
  if (Math.abs(u.avk) < 0.05) u.avk = 0;
  if (u.avk) {
    const k = u.avk;
    dx = ux - uy * k;
    dy = uy + ux * k;
    const L1 = Math.hypot(dx, dy);
    dx = (dx / L1) * L0;
    dy = (dy / L1) * L0;
  }
  /* Gasse suchen: ist der eigene Weg (so breit wie der Block, gut 2 s voraus) von Freunden verstellt,
     wählt das Regiment früh die nächste freie Gasse daneben, statt aufzulaufen und zu warten */
  if (MVX.lane && !u.sg && !UB(u).king) {
    const busy = a => {
      const cx = Math.cos(a),
        cy = Math.sin(a);
      for (const o of al) {
        if (o === u || UB(o).king || o.hp <= 0) continue;
        const rx = o.x - u.x,
          ry = o.y - u.y,
          ah = rx * cx + ry * cy,
          la = -rx * cy + ry * cx;
        if (ah > 0 && ah < look + u.d && Math.abs(la) < u.w / 2 + o.r * 0.6) return true;
      }
      const ex = -cy * (u.w / 2),
        ey = cx * (u.w / 2),
        rc = Math.min(L0, tlook);
      return (
        RX() &&
        (!clearLine(u.cls, u.x + ex, u.y + ey, u.x + ex + cx * rc, u.y + ey + cy * rc) ||
          !clearLine(u.cls, u.x - ex, u.y - ey, u.x - ex + cx * rc, u.y - ey + cy * rc))
      );
    };
    const a0 = Math.atan2(dy, dx);
    if (busy(a0)) {
      const pref = u.laneS || 1;
      for (const d of [0.26, 0.52, 0.79, 1.05]) {
        const hit = [pref, -pref].find(sg => !busy(a0 + sg * d));
        if (hit) {
          u.laneS = hit;
          dx = Math.cos(a0 + hit * d) * L0;
          dy = Math.sin(a0 + hit * d) * L0;
          break;
        }
      }
    }
  }
  return [dx, dy];
}
function actColumn(A, goal, dx, dy) {
  const { u, foesA } = A;
  /* Marschkolonne (4 Mann breit) nur, wenn Wasser oder ein Hindernis direkt voraus liegt; Wechsel mit Verzögerung,
     damit Regimenter nicht ständig umformen: in Kolonne nach 1 s Bedarf, zurück in Linie nach 3 s ohne Bedarf */
  if (!u.sg) {
    const L = Math.hypot(dx, dy) || 1,
      wet = RX() && dR(CTX.R, u.x, u.y) > CL[u.cls].wd * MVX.wcol,
      /* enges Gelände: Wasser, Hindernis voraus, Rand läuft auf, Weg übers Wasser */
      terr =
        !foesA.some(o => gapAB(u, o) <= 25) &&
        (wet ||
          !clearLine(u.cls, u.x, u.y, u.x + (dx / L) * 12, u.y + (dy / L) * 12) ||
          /* ein Rand des breiten Blocks läuft bald auf: früh schmal werden */
          (MVX.ecol && u.edgeB && u.w > 8) ||
          (!clearLine(u.cls, u.x, u.y, goal.x, goal.y) && nearWater(u, 16, CL[u.cls].wd * 0.8))),
      /* festgefahren am Hindernis (21-bewegung.js) */
      stuck = bewColHold(u) && !foesA.some(o => gapAB(u, o) <= 8),
      /* blockiert (Freund, Turm, Engstelle): schmal werden und vorbeifließen – auch nahe am Feind,
         solange kein Feind direkt dran ist */
      jam = (u.blkT || 0) > CTX.t && !u.pin && !foesA.some(o => gapAB(u, o) <= 8) && !lineKeep(u),
      /* Horde: nie Kolonne; Karree: nur für enges Gelände, nicht im Gedränge (21-bewegung.js) */
      wantF = bewHorde(u) ? false : BEWX.on && BEWX.formen && u.fm === 'square' ? terr || stuck : terr || jam || stuck;
    u.cw = wantF ? Math.max(0, u.cw || 0) + DT : Math.min(0, u.cw || 0) - DT;
    let col = !!u.col;
    if (!col && u.cw >= 0.5 + (10 - (u.dis || 5)) * 0.15) col = true;
    else if (col && u.cw <= -(2 + (10 - (u.dis || 5)) * 0.3) && !wet) col = false;
    if (u.qcol) {
      /* Wende-Kolonne: wird keine Kolonne mehr gebraucht, zurück in die Linie (Umformen im Stand);
         wird eine gebraucht (Wasser, Engstelle), bleibt sie und gilt als Marschkolonne */
      if (!col && bewQcolFree(u, foesA)) qcolBack(u);
      else if (u.cw > 0) u.qcol = false;
    } else if (!!u.col !== col) {
      const w0 = u.w,
        d0 = u.d;
      u.col = col;
      u.colW = 0;
      updForm(u);
      /* Umformen kostet Zeit (21-bewegung.js) */
      bewUmform(u, w0, d0);
    }
  }
}
function actMove(A, goal) {
  const { u, us, ev, B, t, foesA, foes, gap, E, still } = A;
  /* Umgehung eines blockierenden Freundes hat kurz Vorrang */
  if (u.byp && (CTX.t > u.byp.t || Math.hypot(u.byp.x - u.x, u.byp.y - u.y) < 2)) u.byp = null;
  if (u.byp && !foesA.some(o => o.hp > 0 && !UB(o).king && gapAB(u, o) <= 3)) goal = u.byp;
  /* soll zurück in die Reihe: lieber warten, bis die Linie herankommt (21-bewegung.js) */
  if (goal !== u.byp && bewWarten(A, goal)) return A.still();
  let [dx, dy] = steer(u, goal.x, goal.y);
  [dx, dy] = actAvoid(A, dx, dy);
  actColumn(A, goal, dx, dy);
  const ox = u.x,
    oy = u.y;
  const mvd =
    moveU(
      u,
      dx,
      dy,
      (u.ord === 'auto' && !cmdOK(u) ? 0.88 : u.task && u.task.k === 'slow' ? 0.6 : 1) * cohesion(u, foesA),
      /* kurzer Weg nach hinten: rückwärts gehen statt Kehrt (21-bewegung.js) */
      bewRueck(u, goal, dx, dy)
    );
  /* festgefahren am Wasser oder Hindernis? (21-bewegung.js) */
  bewHang(A, goal, ox, oy);
  if (mvd) {
    u.stl = 0;
    /* Sturmangriff sichtbar machen: genug Anlauf und ein Feind kurz voraus */
    if ((B.charge || B.cls === 'cav') && chgK(u, B) >= CHGRUN.show && foes.some(o => gap(o) <= 14))
      u.cgT = t + 0.8;
    if (B.thunder && t >= (u.thc || 0)) {
      const hl = foesA.filter(o => gapAB(o, u) <= 3);
      if (hl.length) {
        u.thc = t + 2;
        hl.forEach(o => hurt(o, 1 + u.st, us, u));
        ev.push(E('blaze', u, { v: 1 + u.st, area: hl.map(o => [o.x, o.y, 1 + u.st]) }));
      }
    }
  } else still();
}
/* Ein Zug eines Regiments (alle DT = 0,5 s) */
function act(u, us, ev) {
  const B = UB(u),
    t = CTX.t;
  u.cd -= DT;
  /* Schwere (Essenz): in Berührung mit einem solchen Gegner nur halbes Tempo */
  u.gvS = us.some(o => o.hp > 0 && o.side !== u.side && o.B && o.B.gravity && gapAB(o, u) <= 2) ? 0.5 : 1;
  if (actStatus(u, us, B, t)) return;
  const A = actCtx(u, us, ev, B, t);
  if (!A || actPin(A) || actAbilities(A) || actRanged(A) || actMelee(A)) return;
  const goal = actGoal(A);
  if (goal) actMove(A, goal);
}
/* Lagebeurteilung je Seite (alle 2 s): Feuerkraft der Schützen beider Seiten vergleichen.
   Ist der Gegner deutlich stärker im Fernkampf (×1,3), wartet man nicht ab, sondern greift an (CTX.ag). */
function assess(us) {
  const fp = s =>
    us
      .filter(o => o.hp > 0 && o.side === s && !UB(o).king && (isRanged(o.t) || o.trng))
      .reduce((a, o) => a + o.atk * (o.hp / o.max) * (UB(o).volley ? 1.4 : 1) + (o.trng ? 2 : 0), 0);
  const f = [fp(0), fp(1)];
  for (const s of [0, 1]) CTX.ag[s] = f[1 - s] > 0 && f[1 - s] > f[s] * 1.3 + 1;
}
/* Kampf-Kontext einer Schlacht (global CTX, solange simulate läuft) */
function simCtx(m, w, opt) {
  return {
    R: m ? cloneR(baked(m, w === 'frost')) : null,
    drill: opt.drill || [0, 0],
    w,
    mor: (opt.mor ? [...opt.mor] : [100, 100]).map((v, s) => v + ((opt.form || [])[s] === 'linie' ? 10 : 0)),
    form: opt.form || ['', ''],
    scent: opt.scent || [0, 0],
    /* selbst gepflanzte Haine je Seite (Welkender Hain, 42-hain.js): dann kein Wäldchen zu Beginn */
    hain: opt.hain || [0, 0],
    /* Stufe eines Generals ohne Regiment (führt vom Lager aus) */
    genFree: opt.genFree || [0, 0],
    cmd: null,
    ag: [false, false],
    t: 0,
    ff: new Map(),
    mods: [],
    V: [new Set(), new Set()],
    mem: [new Map(), new Map()],
    ev: []
  };
}
/* Vor dem ersten Takt: Mannstärke merken, Moralverlust je Regiment, Positionen, Vorwissen, Lager */
function simSetup(us, opt) {
  us.forEach(o => {
    o.n1 = o.sg ? 0 : Math.ceil(o.hp / o.hpp);
  });
  CTX.us = us;
  CTX.ml = [0, 1].map(s =>
    Math.max(4, Math.round(72 / Math.max(1, us.filter(o => o.side === s && !UB(o).king).length)))
  );
  us.forEach(o => fixPos(o, us));
  separate(us);
  separate(us);
  laneInit(us);
  [0, 1].forEach(s => {
    if ((opt.know || [])[s])
      us.filter(o => o.side !== s).forEach(o =>
        CTX.mem[s].set(o.id, { x: o.x, y: o.y, t: 0, k: !!UB(o).king })
      );
  });
  CTX.camp = [0, 1].map(s => {
    const c = us.find(o => o.side === s && UB(o).king);
    return c ? { x: c.x, y: c.y } : { x: GW / 2, y: s ? 12 : GH - 12 };
  });
}
  /* Zustand für die Seitenleiste: f flieht, m Nahkampf, s schießt, w marschiert, h steht */
function actOf(o) {
    const mv = o._sx != null && Math.hypot(o.x - o._sx, o.y - o._sy) > 0.05;
    o._sx = o.x;
    o._sy = o.y;
    return o.flee ? 'f' : o.pin ? 'm' : CTX.t - (o.shT ?? -9) <= 2.5 ? 's' : mv ? 'w' : 'h';
  }
/* Lager gefallen? (nur noch für Bericht und Score – die Schlacht endet dadurch nicht, siehe 21-lager.js)
   Seite noch kampffähig (Moral > 0, mindestens ein Regiment)? */
const simKd = (us, s) => us.some(o => o.side === s && UB(o).king && o.hp <= 0),
  simAlive = (us, s) => CTX.mor[s] > 0 && us.some(o => o.side === s && o.hp > 0 && !UB(o).king);
/* Bild eines Takts für die Wiedergabe und die Seitenleiste */
function simSnap(us, ev) {
  return {
    t: CTX.t,
    us: us
      .filter(o => o.hp > 0)
      .map(o => ({
        id: o.id,
        t: o.t,
        side: o.side,
        st: o.st,
        el: o.el,
        x: +o.x.toFixed(2),
        y: +o.y.toFixed(2),
        hp: o.hp,
        max: o.max,
        r: o.r,
        w: +o.w.toFixed(2),
        d: +o.d.toFixed(2),
        fa: +o.fa.toFixed(3),
        n: o.sg ? 0 : o.n,
        f: o.f,
        rk: o.rk,
        fm: o.colF ? 'line' : o.fm,
        sg: o.sg ? 1 : 0,
        ch: o.ch || '',
        fl: o.flee ? 1 : 0,
        en: o.ench || '',
        rl: o.rel && RELI[o.rel] && RELI[o.rel].alc ? o.rel : '',
        ebc: o.ebc || '',
        ewc: o.ewc || '',
        erm: o.erm || '',
        nld: o.nld || 0,
        tac: o.chHP > 0 ? o.tac || '' : '',
        chp: o.chMax ? Math.round((100 * Math.max(0, o.chHP)) / o.chMax) : -1,
        bn: o.ban || '',
        au: UB(o).aura || o.raura || o.ban || (inChain(o, us) && chainOf(us, o.side).aura) ? 1 : 0,
        kt: inChain(o, us) ? 1 : 0,
        vr: UB(o).king ? visR(o) : visC(o),
        n0: o.sg ? 0 : o.n0,
        ld: o.ld,
        atk: o.atk,
        arm: o.arm,
        ac: actOf(o),
        tk: UB(o).king ? '' : taskName(o),
        /* Aufgabe als Kürzel fürs Zeichen am Feldzeichen ('' = keine, 'self' = ohne Befehl) */
        /* Volks-KI (24-volk-kampf.js): eigenes Verhalten der neuen Völker als Zeichen am Feldzeichen */
        tkk: UB(o).king ? '' : o.vk && TASKG['v' + o.vk] ? 'v' + o.vk : o.task && CTX.t >= o.task.at ? o.task.k : CTX.cmd && CTX.cmd[o.side].had && !o.inCmd ? 'self' : '',
        am: o.am0 ? o.am : -1,
        am0: o.am0,
        cg: o.cgT > CTX.t ? 1 : 0,
        sx: (o.burnT > 0 ? 'b' : '') + (o.frz > CTX.t ? 'z' : '') + (o.root > CTX.t ? 'r' : ''),
        /* Schlachtinfo: Schaden ausgeteilt/erhalten, Vernichtungen, letzte Mutprobe, aktuelles Ziel */
        dd: Math.round(o.dmgD || 0),
        dt: Math.round(o.dmgT || 0),
        kl: o.kl || 0,
        mt: CTX.t - (o.mtT ?? -99) < 4 ? (o.mtOk ? 1 : -1) : 0,
        mw: o.mtW || '',
        tg: CTX.t - (o.tgT ?? -9) < 2.5 ? o.tgI : -1
      })),
    ev,
    v0: [...CTX.V[0]],
    v1: [...CTX.V[1]],
    mor: [...CTX.mor],
    mi: CTX.mods.length
  };
}
/* Ausgang: Sieg/Niederlage; ohne klaren Ausgang entscheiden Kampfkraft, Schaden, Moral, zuletzt das Los */
function simOutcome(us) {
  const a0 = simAlive(us, 0),
    a1 = simAlive(us, 1);
  let out,
    timeout = 0,
    tb = 0;
  if (a0 && !a1) out = 'win';
  else if (!a0 && a1) out = 'loss';
  else {
    /* kein Unentschieden: bei Zeitablauf oder gleichzeitigem Fall entscheidet die verbliebene Kampfkraft,
       dann der angerichtete Schaden, dann die Moral, zuletzt das Los */
    timeout = a0 ? 1 : 0;
    tb = 1;
    const sc = s => {
        const g = us.filter(o => o.side === s);
        return g.reduce((t, o) => t + Math.max(0, o.hp), 0) / g.reduce((t, o) => t + o.max, 0);
      },
      dmg = s => us.filter(o => o.side === s).reduce((t, o) => t + (o.dmgD || 0), 0),
      keys = [sc, dmg, s => CTX.mor[s]];
    for (const f of keys) {
      const p = f(0),
        q = f(1);
      if (Math.abs(p - q) > 1e-9) {
        out = p > q ? 'win' : 'loss';
        break;
      }
    }
    if (!out) out = Math.random() < 0.5 ? 'win' : 'loss';
  }
  return { out, timeout, tb };
}
/* Ergebnis: Verluste, Bericht, Moral, Ereignisse */
function simResult(us, frames, o) {
  const { out, timeout, tb } = o;
  const casN = sd =>
      us
        .filter(o => o.side === sd && !o.sg && o.n1)
        .reduce((s, o) => s + o.n1 - (o.hp > 0 ? Math.ceil(o.hp / o.hpp) : 0), 0),
    ecas = casN(1),
    ecas0 = casN(0),
    cas = us
      .filter(o => o.side === 0 && o.src && !o.sg)
      .map(o => [o.src, Math.max(0, o.n1 - (o.hp > 0 ? Math.ceil(o.hp / o.hpp) : 0))]),
    /* Verluste beider Seiten nach Einheiten-Nummer (für den Mehrspieler-Server) */
    casU = us
      .filter(o => o.src && !o.sg && o.src.uid != null)
      .map(o => [o.side, o.src.uid, Math.max(0, o.n1 - (o.hp > 0 ? Math.ceil(o.hp / o.hpp) : 0))]),
    all = CTX.mods,
    res = {
      cas,
      casU,
      ecas,
      ecas0,
      frames,
      out,
      timeout,
      tb,
      kd: simKd(us, 0) ? 0 : simKd(us, 1) ? 1 : -1,
      brk: CTX.mor[0] <= 0 ? 0 : CTX.mor[1] <= 0 ? 1 : -1,
      rep: us
        .filter(o => !UB(o).king)
        .map(o => ({
          t: o.t,
          side: o.side,
          ch: o.ch || '',
          st: o.st,
          el: o.el || '',
          dd: Math.round(o.dmgD || 0),
          dt: Math.round(o.dmgT || 0),
          kl: o.kl || 0,
          klT: o.klT == null ? -1 : Math.round(o.klT),
          /* Regiment im Heer (Taten, Chronik) */
          id: o.src && o.src.uid != null ? o.src.uid : null,
          /* Nummer in der Schlacht (Bilder der Wiedergabe, Rufe in 33-rufe.js) */
          bid: o.id,
          fl: o.flc || 0,
          /* Gegenstände: Ausrüstung des Regiments und seines Charakters, dazu gemessene/geschätzte Wirkung */
          gi: eqList(o.src || {}).map(([sl, r, q]) => [sl, r, q]),
          cgi: o.src && o.src.ch ? eqList(o.src.ch).map(([sl, r, q]) => [sl, r, q]) : [],
          gx: { w: Math.round(o.gxW || 0), r: Math.round(o.gxR || 0), l: Math.round(o.gxL || 0), th: Math.round(o.gxT || 0), u: o.gu || null },
          n0: o.n1 || o.n || 0,
          n: o.hp > 0 ? Math.ceil(o.hp / (o.hpp || 1)) : 0,
          sg: !!o.sg,
          alive: o.hp > 0,
          flee: !!o.flee
        })),
      mor: CTX.mor.slice(),
      mods: all.filter(o => o.k !== 'I'),
      all,
      dur: CTX.t,
      /* Auswertung der Schlachtpläne beider Seiten (22-command.js) */
      plan: [planReport(us, 0), planReport(us, 1)]
    };
  return res;
}
/* Eine Schlacht ausrechnen (Takt DT = 0,5 s); frames = Bilder für die Wiedergabe */
function simulate(pl, en, noFrames, b0, b1, opt) {
  if (opt && opt.map && !LATF.on) mapDims(opt.map);
  /* seitliche Aufstellung: im gedrehten Rahmen rechnen (Positionen kommen schon im Rahmen), Ergebnis zurückdrehen */
  if (opt && isLat(opt.map) && !LATF.on) return latRun(opt.map, () => simulate(pl, en, noFrames, b0, b1, opt));
  opt = opt || {};
  const m = opt.map || null,
    w = opt.w || 'klar';
  CTX = simCtx(m, w, opt);
  const us = [...pl.map(u => bu(u, 0, b0)), ...en.map(u => bu(u, 1, b1))];
  simSetup(us, opt);
  computeV(us);
  const frames = noFrames ? null : [simSnap(us, [])];
  let lastD = 0;
  for (let k = 0; k < 600 && simAlive(us, 0) && simAlive(us, 1); k++) {
    CTX.t += DT;
    computeV(us);
    if (k % 4 === 0) assess(us);
    const ev = [];
    CTX.ev = ev;
    commandTick(us, ev);
    const hp0 = us.reduce((s, o) => s + Math.max(0, o.hp), 0);
    for (const u of us.filter(o => o.hp > 0).sort(() => Math.random() - 0.5)) {
      if (u.hp <= 0) continue;
      u.tt += DT;
      if (u.tt >= 2) {
        u.tt -= 2;
        turnFx(u, us, ev);
      }
      if (u.hp > 0) act(u, us, ev);
      if (!simAlive(us, 0) || !simAlive(us, 1)) break;
    }
    separate(us);
    if (us.reduce((s, o) => s + Math.max(0, o.hp), 0) < hp0) lastD = CTX.t;
    CTX.lastD = lastD;
    if (frames) frames.push(simSnap(us, ev));
    /* Abbruch erst deutlich nach dem Stillstands-Vorstoß (STALL_T), sonst käme er nie an */
    if (CTX.t > 60 && CTX.t - lastD > STALL_T + 30) break;
  }
  const res = simResult(us, frames, simOutcome(us));
  CTX = null;
  return res;
}
function rectHit(a, b, g) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + g && Math.abs(a.y - b.y) < (a.d + b.d) / 2 + g;
}
/* Lager: fester Platz je Karte und Seite (nicht versetzbar) – hinten im Lagerstreifen auf offenem, trockenem Boden,
   möglichst mittig und gern an Wald, Dorf, Ruinen oder einen Hügel angelehnt. Ohne Zufall: Spieler, KI, Mehrspieler und
   das Geländebild (41-camp.js) finden denselben Ort. Koordinaten im aktuellen Rahmen (wie place). */
function campSpot(m, side) {
  if (isLat(m) && !LATF.on) return withFrame(m, () => campSpot(m, side));
  const R = m ? baked(m) : null,
    F = uForm({ t: 'KNG', s: 1 }),
    k = side + (LATF.on ? 'L' : '') + (m ? (m.v || 0) + (m.flip ? 'r' : '') + (m.mods || []).length : '');
  if (m && m._cs && m._cs[k]) return m._cs[k];
  const Y = y => (side ? GH - y : y),
    y0 = ZC + F.d / 2 + 0.3,
    y1 = GH - 0.8 - F.d / 2,
    yc = (y0 + y1) / 2,
    T = (x, y) => (R ? R.ter[ci(x, y)] : 0),
    D = (x, y) => (R ? dR(R, x, y) : 0);
  /* frei: Grundfläche samt Rand von 2 Schritt trocken und ohne Geländestück */
  const free = (x, y) => {
    for (let yy = y - F.d / 2 - 2; yy <= y + F.d / 2 + 2; yy += 1)
      for (let xx = x - F.w / 2 - 2; xx <= x + F.w / 2 + 2; xx += 1) {
        const t = T(xx, Y(yy));
        if (D(xx, Y(yy)) > 0.05 || (t && t !== TC.field)) return false;
      }
    return spotRect(R, 'camp', x, Y(y), F.w, F.d);
  };
  /* angelehnt: Wald, Dorf, Ruinen, Hecken oder Anhöhe im Ring 3–9 Schritt um die Grundfläche */
  const lean = (x, y) => {
    let n = 0;
    for (let a = 0; a < 16; a++)
      for (const r of [3, 6, 9]) {
        const xx = x + Math.cos((a / 16) * 6.283) * (F.w / 2 + r),
          yy = y + Math.sin((a / 16) * 6.283) * (F.d / 2 + r),
          t = T(xx, Y(yy));
        if (t === TC.forest || t === TC.village || t === TC.ruins || t === TC.hedge || (R && R.hgt[ci(xx, Y(yy))] > 0.3)) n++;
      }
    return n;
  };
  let best = null;
  for (let y = y0; y <= y1; y += 1)
    for (let x = F.w / 2 + 2; x <= GW - F.w / 2 - 2; x += 1) {
      if (!free(x, y)) continue;
      const sc = Math.abs(x - GW / 2) * 0.6 + Math.abs(y - yc) * 0.4 - Math.min(10, lean(x, y)) * 1.2;
      if (!best || sc < best.sc) best = { x, y, sc };
    }
  /* nichts ganz frei: erster begehbarer Platz von der Mitte aus */
  if (!best)
    for (let r = 0; r < GW / 2 && !best; r += 1)
      for (const x of [GW / 2 - r, GW / 2 + r])
        for (let y = y0; y <= y1 && !best; y += 1) if (spotRect(R, 'camp', x, Y(y), F.w, F.d)) best = { x, y };
  const p = best ? { x: +best.x.toFixed(1), y: +Y(best.y).toFixed(1) } : { x: GW / 2, y: Y(yc) };
  if (m) {
    if (!m._cs) Object.defineProperty(m, '_cs', { value: {}, writable: true, configurable: true, enumerable: false });
    m._cs[k] = p;
  }
  return p;
}
function place(us, side, m) {
  if (isLat(m) && !LATF.on) return withFrame(m, () => place(us, side, m));
  const R = m ? baked(m) : null,
    used = [],
    Y = y => (side ? GH - y : y);
  [...us]
    .sort(
      (a, b) =>
        (UB(b).king ? 1e3 : 0) - (UB(a).king ? 1e3 : 0) + uForm(b).w * uForm(b).d - uForm(a).w * uForm(a).d
    )
    .forEach(u => {
      const P = UB(u),
        cls = P.cls,
        F = uForm(u),
        y0 = (P.king ? ZC : ZY) + F.d / 2 + 0.3,
        y1 = GH - 0.5 - F.d / 2,
        band = P.king
          ? [y0, y1]
          : isRanged(u.t)
            ? [Math.max(y0, ZY + 16), y1]
            : [y0, Math.min(y1, Math.max(y0, ZY + 22))];
      let pos = P.king ? campSpot(m, side) : null;
      const ok = (x, y) =>
        x >= F.w / 2 &&
        x <= GW - F.w / 2 &&
        spotRect(R, cls, x, y, F.w, F.d) &&
        !used.some(o => rectHit(o, { x, y, w: F.w, d: F.d }, 0.6));
      for (let k = 0; k < 300 && !pos; k++) {
        const x = P.king
            ? GW / 2 + (Math.random() - 0.5) * (8 + k * 0.3)
            : F.w / 2 + Math.random() * (GW - F.w),
          y = Y(band[0] + Math.random() * Math.max(0, band[1] - band[0]));
        if (ok(x, y)) pos = { x, y };
      }
      for (let yy = y0; yy <= y1 && !pos; yy += 1)
        for (let x = F.w / 2; x <= GW - F.w / 2 && !pos; x += 1) {
          if (ok(x, Y(yy))) pos = { x, y: Y(yy) };
        }
      if (!pos) pos = { x: F.w / 2 + Math.random() * (GW - F.w), y: Y(band[0]) };
      u.pos = { x: +pos.x.toFixed(1), y: +pos.y.toFixed(1) };
      used.push({ x: pos.x, y: pos.y, w: F.w, d: F.d });
    });
}
