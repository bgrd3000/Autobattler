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
  /* Leistung (Runde 3): Richtung und halbe Maße beider Blöcke einmal lesen statt in jedem ext() neu (dieselbe Rechnung
     wie ext, in derselben Reihenfolge – gleiche Zahlen) */
  const dx = b.x - a.x,
    dy = b.y - a.y,
    ac = a.ca ?? Math.cos(a.fa),
    as = a.sa ?? Math.sin(a.fa),
    bc = b.ca ?? Math.cos(b.fa),
    bs = b.sa ?? Math.sin(b.fa),
    ad = a.d / 2,
    aw = a.w / 2,
    bd = b.d / 2,
    bw = b.w / 2;
  let gap = -1e9,
    ov = 1e9,
    mx = 0,
    my = 0;
  for (let q = 0; q < 2; q++) {
    const c = q ? bc : ac,
      s = q ? bs : as;
    for (let k = 0; k < 2; k++) {
      const nx = k ? -s : c,
        ny = k ? c : s,
        p = dx * nx + dy * ny,
        sep =
          Math.abs(p) -
          (ad * Math.abs(ac * nx + as * ny) + aw * Math.abs(-as * nx + ac * ny)) -
          (bd * Math.abs(bc * nx + bs * ny) + bw * Math.abs(-bs * nx + bc * ny));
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
/* nur der Abstand aus sat() – ohne Überlappungsrichtung und ohne neues Objekt; gapAB läuft in jeder Schlacht
   hunderttausendfach (Leistung, Runde 3). Gleiche Rechnung wie sat, gleiches Ergebnis. */
function satGap(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    ac = a.ca ?? Math.cos(a.fa),
    as = a.sa ?? Math.sin(a.fa),
    bc = b.ca ?? Math.cos(b.fa),
    bs = b.sa ?? Math.sin(b.fa),
    ad = a.d / 2,
    aw = a.w / 2,
    bd = b.d / 2,
    bw = b.w / 2;
  let gap = -1e9;
  for (let q = 0; q < 2; q++) {
    const c = q ? bc : ac,
      s = q ? bs : as;
    for (let k = 0; k < 2; k++) {
      const nx = k ? -s : c,
        ny = k ? c : s,
        sep =
          Math.abs(dx * nx + dy * ny) -
          (ad * Math.abs(ac * nx + as * ny) + aw * Math.abs(-as * nx + ac * ny)) -
          (bd * Math.abs(bc * nx + bs * ny) + bw * Math.abs(-bs * nx + bc * ny));
      if (sep > gap) gap = sep;
    }
  }
  return gap;
}
/* Fähigkeiten eines Regiments im Kampf: angeboren (U) plus Essenz (o.B, aus bu) */
const UB = o => o.B || U[o.t];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  gapAB = (a, b) => (a.w ? satGap(a, b) : dist(a, b) - a.r - b.r),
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
    const g = satGap(u, o);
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
  /* Einbruch: eingebrochene Reiterei reitet bis zur erlaubten Tiefe hinein (21-kollision.js) */
  kollVorstoss(a);
  for (let it = 0; it < 3; it++)
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j < a.length; j++) {
        const p = a[i],
          q = a[j];
        if (dist(p, q) > p.r + q.r || flyPast(p, q)) continue;
        const S2 = sat(p, q),
          /* Feinde: Einbruch, Gedränge und Pikenabstand verschieben die Grenze (21-kollision.js); null = wie bisher */
          lim = p.side === q.side ? null : kollLim(p, q, S2);
        if (S2.gap >= (lim ?? (p.side === q.side ? -0.05 : -0.15))) continue;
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
          o = lim == null ? S2.ov + 0.05 : lim - S2.gap,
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
