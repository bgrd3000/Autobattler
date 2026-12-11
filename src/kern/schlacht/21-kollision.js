/* Autobattler · Kollision der Regimenter (Florens, 11.12.2026: „reiter sollten wirklich in regimenter reinstoßen können.
   fußvolk sich vermischen, piken andere auf distanz halten, kanonenkugeln durch regimenter brechen“; claude/kollision.md).
   Die Simulation rechnet weiter mit Blöcken (Rechtecken). Bisher hielt separate() (21-marsch.js) Feinde fast genau
   auf Kante: mehr als 0,15 Schritt Überlappung wurde sofort auseinandergeschoben. Dieses Modul sagt separate() je Paar,
   wie viel Überlappung erlaubt ist bzw. wie viel Abstand gehalten wird:
   1. Einbruch (KOLL.reiter): Reiterei (und Tiere mit Ansturm) mit spürbarem Anlauf stößt beim Sturmangriff bis zu
      KOLL.kbTief der Tiefe in den Block (höchstens KOLL.kbMax Schritt), steckt KOLL.kbT s drin und löst sich in
      KOLL.kbLos s wieder. Nicht in Speere von vorn (Lanzenwall), nicht ins Karree.
   2. Gedränge (KOLL.misch): Fußvolk im Nahkampf rückt mit der Zeit ineinander, bis KOLL.mischMax Schritt.
   3. Piken (KOLL.piken): Pikenblöcke (Waffe pike) stechen von vorn schon auf KOLL.pikR Schritt und halten Feinde ohne
      Piken vor ihrer Front auf KOLL.pikD Abstand – die kommen mit 1,2 Schritt Reichweite nicht heran. Nach KOLL.pikHalt
      s Druck (Monster, Riesen und Tiere schneller) arbeitet sich der Feind hinein.
   4. Kugelbahn (KOLL.kugel): Geschütze mit Durchschlag (line + thru) treffen auf ihrer Bahn das Ziel und alles dahinter;
      Schaden je Block nach der Strecke durch ihn (tiefe Blöcke und Kolonnen mehr), jeder Block bremst die Kugel.
   Pikenabstand ist aus (KOLL.piken = 0, Balance). Alles aus (KOLL.reiter = KOLL.misch = KOLL.piken = KOLL.kugel = 0) = Verhalten wie vorher, Schlachten bitgleich.
   Darstellung (Figuren weichen, mischen sich, fallen entlang der Bahn): 48-gfx-gedraenge.js. */
const KOLL = {
  reiter: 1,
  misch: 1,
  /* Pikenabstand aus (Florens, 11.12., 22:05: „Pikenabstand ganz aus“) – Hochelfen, Orks und Zwerge wurden damit um
     10–16 Punkte stärker (claude/kollision.md); der Teil bleibt zum Einschalten im Code */
  piken: 0,
  kugel: 1,
  /* Einbruch: ab diesem Anteil des vollen Anlaufs (chgK), Anteil der Zieltiefe, Höchsttiefe, Dauer, Lösen, Tempo */
  kbAb: 0.5,
  kbTief: 0.45,
  kbMax: 3.5,
  kbMin: 0.4,
  kbT: 3,
  kbLos: 2,
  kbV: 0.6,
  kbKeil: 1.3,
  /* Gedränge: höchste Überlappung, Zunahme je Sekunde Nahkampf, Zug je Prüfung (separate prüft dreimal je Takt) */
  mischMax: 1.6,
  mischV: 0.2,
  mischZug: 0.05,
  /* Piken: Reichweite nach vorn, gehaltener Abstand, Haltezeit, Faktor für große Feinde, Frontkegel (Bogenmaß) */
  pikR: 2.8,
  pikD: 2.2,
  pikHalt: 3,
  pikGross: 0.35,
  pikKegel: 0.9,
  /* Kugel: Bezugsstrecke im Block, Grenzen des Faktors, Bremsung je Schritt im Block, Rest, unter dem sie liegen bleibt */
  kugRef: 3,
  kugMin: 0.6,
  kugMax: 1.3,
  kugZaeh: 0.1,
  kugRest: 0.15
};
/* Nahkampf-Reichweite in Schritt (Abstand der Blöcke): sonst 1,2 */
const NAHR = 1.2;

/* Dauer des laufenden Kontakts zweier Regimenter (s); nach 1,5 s ohne Kontakt beginnt er neu */
function kollPaar(p, q) {
  const M = CTX.kp || (CTX.kp = new Map()),
    k = p.id < q.id ? p.id * 65536 + q.id : q.id * 65536 + p.id;
  let P = M.get(k);
  if (!P || CTX.t - P.l > 1.5) M.set(k, (P = { t0: CTX.t, l: CTX.t }));
  P.l = CTX.t;
  return CTX.t - P.t0;
}

/* ---------- Piken ---------- */
/* Pikenblock in Ordnung: Waffe pike, nicht in Kolonne, nicht lose, nicht auf der Flucht */
function pikWand(u) {
  if (u._pw == null) u._pw = !u.sg && wpnOf(u.t) === 'pike' ? 1 : 0;
  return u._pw === 1 && !u.flee && !u.col && u.fm !== 'skirm' && u.fm !== 'horde';
}
const pikVorn = (u, o) => angD(Math.atan2(o.y - u.y, o.x - u.x), u.fa) <= KOLL.pikKegel;
/* hält der Pikenblock pk den Feind f auf Abstand? */
const pikHaelt = (pk, f) => KOLL.piken && pikWand(pk) && !pikWand(f) && !UB(f).king && pikVorn(pk, f);
/* Haltezeit: große Feinde (Monster, Riesen, Tiere, Einzelmodelle) drücken sich schneller hinein */
const pikDauer = f => KOLL.pikHalt * (f.sg || f.cls === 'beast' || f.cls === 'giant' ? KOLL.pikGross : 1);
/* Reichweite im Nahkampf: Piken stechen nach vorn weiter */
function nahR(u, o) {
  return KOLL.piken && pikWand(u) && pikVorn(u, o) ? KOLL.pikR : NAHR;
}

/* ---------- Einbruch ---------- */
/* Sturmangriff traf (aus hitMods, 21-treffer.js): bricht u in t ein? ck = Anteil des vollen Anlaufs */
function kollEinbruch(u, t, B, ck, ev) {
  if (!KOLL.reiter || !CTX || ck < KOLL.kbAb || u.sg || t.sg || !t.w || t.fm === 'square' || UB(t).king) return;
  if (!(B.cls === 'cav' || ((B.cls === 'beast' || B.cls === 'giant') && B.charge))) return;
  const denF = Math.max(0.5, Math.min(1, ((u.den || 2) + 1) / ((t.den || 2) + 1))),
    d = Math.min(t.d * KOLL.kbTief, KOLL.kbMax) * ck * denF * (u.fm === 'wedge' ? KOLL.kbKeil : 1);
  if (d < KOLL.kbMin) return;
  u.kb = { z: t.id, d, e: CTX.t + KOLL.kbT };
  if (ev) ev.einb = 1;
}
/* erlaubte Tiefe, mit der c gerade in t steckt (0 = keine) */
function kbTiefe(c, t) {
  const kb = c.kb;
  if (!kb || kb.z !== t.id) return 0;
  if (CTX.t < kb.e) return kb.d;
  const r = kb.d * (1 - (CTX.t - kb.e) / KOLL.kbLos);
  if (r <= 0) c.kb = null;
  return Math.max(0, r);
}
/* Vorstoß: wer eingebrochen ist, reitet bis zur erlaubten Tiefe hinein (einmal je Takt, vor dem Auseinanderschieben) */
function kollVorstoss(a) {
  if (!KOLL.reiter) return;
  for (const u of a) {
    const kb = u.kb;
    if (!kb || CTX.t >= kb.e) continue;
    const t = a.find(o => o.id === kb.z);
    if (!t || u.flee || (u.disT || 0) > CTX.t) {
      kb.e = Math.min(kb.e, CTX.t); /* lösen statt herausspringen */
      continue;
    }
    const g = satGap(u, t);
    if (g <= -kb.d) continue;
    const dx = t.x - u.x,
      dy = t.y - u.y,
      L = Math.hypot(dx, dy) || 1,
      ca = u.ca ?? Math.cos(u.fa),
      sa = u.sa ?? Math.sin(u.fa),
      /* in Blickrichtung hinein; steht das Ziel zu weit seitlich, auf seine Mitte zu */
      vorn = (ca * dx + sa * dy) / L > 0.3,
      mx = vorn ? ca : dx / L,
      my = vorn ? sa : dy / L,
      s = Math.min(g + kb.d, Math.max(0.2, u.spd * spF(u) * DT * KOLL.kbV)),
      nx = Math.max(u.r, Math.min(GW - u.r, u.x + mx * s)),
      ny = Math.max(u.r, Math.min(GH - u.r, u.y + my * s));
    if (canStand(u.cls, nx, ny)) {
      u.x = nx;
      u.y = ny;
    }
  }
}

/* ---------- Gedränge ---------- */
const kollFuss = o => !o.sg && (o.cls === 'foot' || o.cls === 'heavy') && o.fm !== 'skirm';
/* beide ein Stück aufeinander zu (nur wenn der Boden trägt) */
function kollZiehen(p, q, S2, s) {
  const zieh = (w, k) => {
    const nx = Math.max(w.r, Math.min(GW - w.r, w.x + S2.mx * s * k)),
      ny = Math.max(w.r, Math.min(GH - w.r, w.y + S2.my * s * k));
    if (canStand(w.cls, nx, ny)) {
      w.x = nx;
      w.y = ny;
    }
  };
  zieh(p, 1);
  zieh(q, -1);
}

/* ---------- Schnittstelle für separate() (21-marsch.js) ---------- */
/* Feinde p, q mit Abstand S2 (sat): Grenze für den Abstand (negativ = so viel Überlappung erlaubt, positiv = so viel
   Abstand gehalten) oder null = wie bisher (−0,15). separate schiebt bei Unterschreiten genau bis zur Grenze. */
function kollLim(p, q, S2) {
  if (!(KOLL.reiter || KOLL.misch || KOLL.piken) || p.flee || q.flee || UB(p).king || UB(q).king) return null;
  /* Piken halten auf Abstand, bis die Haltezeit um ist */
  if (KOLL.piken && S2.gap < KOLL.pikD) {
    const f = pikHaelt(p, q) ? q : pikHaelt(q, p) ? p : null;
    if (f && kollPaar(p, q) < pikDauer(f)) return KOLL.pikD;
  }
  /* Einbruch */
  if (KOLL.reiter && (p.kb || q.kb)) {
    const d = Math.max(kbTiefe(p, q), kbTiefe(q, p));
    if (d > 0.15) return -d;
  }
  /* Gedränge: im Nahkampf mit der Zeit ineinander */
  if (KOLL.misch && S2.gap <= NAHR && kollFuss(p) && kollFuss(q) && !pikWand(p) && !pikWand(q)) {
    const d = Math.min(KOLL.mischMax, KOLL.mischV * kollPaar(p, q));
    if (d <= 0.15) return null;
    if (S2.gap > -d) kollZiehen(p, q, S2, Math.min(KOLL.mischZug, (S2.gap + d) / 2));
    return -d;
  }
  return null;
}

/* ---------- Kugelbahn ---------- */
/* Strecke der Geraden (Start x0, y0, Richtung cs, sn) durch den Block o: [Eintritt, Austritt] in Schritt ab dem Start,
   oder null. Rechteck im eigenen Rahmen des Blocks (Tiefe entlang fa, Breite quer) */
function kugStrecke(o, x0, y0, cs, sn) {
  const ca = o.ca ?? Math.cos(o.fa),
    sa = o.sa ?? Math.sin(o.fa),
    rx = x0 - o.x,
    ry = y0 - o.y,
    /* Start und Richtung im Rahmen des Blocks: u entlang der Tiefe, v quer */
    pu = rx * ca + ry * sa,
    pv = -rx * sa + ry * ca,
    du = cs * ca + sn * sa,
    dv = -cs * sa + sn * ca,
    hu = (o.w ? o.d : o.r * 2) / 2,
    hv = (o.w ? o.w : o.r * 2) / 2;
  let t0 = -1e9,
    t1 = 1e9;
  for (const [p, d, h] of [
    [pu, du, hu],
    [pv, dv, hv]
  ]) {
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(p) > h) return null;
      continue;
    }
    let a = (-h - p) / d,
      b = (h - p) / d;
    if (a > b) [a, b] = [b, a];
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    if (t0 > t1) return null;
  }
  return t1 > 0 ? [Math.max(0, t0), t1] : null;
}
/* Schuss mit Durchschlag (aus actRanged, 21-handeln.js): trifft das Ziel tt und jeden Feind dahinter auf der Bahn.
   shoot(tt, pierce, mult) feuert den Hauptschuss; gibt das Ereignis zurück (mit extra, ln, lid für die Darstellung). */
function kugelSchuss(u, us, tt, foes, LR, mult, shoot) {
  const an = Math.atan2(tt.y - u.y, tt.x - u.x),
    cs = Math.cos(an),
    sn = Math.sin(an),
    s0 = (kugStrecke(tt, u.x, u.y, cs, sn) || [Math.max(0, Math.hypot(tt.x - u.x, tt.y - u.y) - tt.r)])[0],
    bahn = [];
  for (const o of foes) {
    if (o.hp <= 0 || UB(o).king) continue;
    const S = o === tt ? kugStrecke(o, u.x, u.y, cs, sn) || [s0, s0 + 1] : kugStrecke(o, u.x, u.y, cs, sn);
    /* die Kugel fliegt im flachen Bogen über die Blöcke vor dem Ziel hinweg und springt dahinter weiter */
    if (S && S[0] >= s0 - 0.01 && S[0] <= LR + 10) bahn.push({ o, a: S[0], b: S[1] });
  }
  bahn.sort((p, q) => p.a - q.a);
  let w = 1,
    e = null,
    end = s0;
  const extra = [],
    lid = [];
  for (const h of bahn) {
    if (w < KOLL.kugRest) break;
    const len = Math.max(0.5, h.b - h.a),
      k = w * Math.max(KOLL.kugMin, Math.min(KOLL.kugMax, len / KOLL.kugRef));
    if (h.o === tt) e = shoot(tt, 1, mult * k);
    else extra.push([h.o.x, h.o.y, hit(u, h.o, us, 1, null, 1, k)]);
    lid.push([h.o.id, +(u.x + cs * h.a).toFixed(2), +(u.y + sn * h.a).toFixed(2)]);
    w -= KOLL.kugZaeh * len;
    end = h.b;
  }
  if (!e) e = shoot(tt, 1, mult);
  /* Auslauf: mit dem Rest der Wucht noch ein Stück über den Boden */
  end += Math.max(0, w) * 8;
  e.extra = extra.length ? extra : undefined;
  if (!e.extra) delete e.extra;
  e.ln = [+u.x.toFixed(2), +u.y.toFixed(2), +Math.max(0, Math.min(GW, u.x + cs * end)).toFixed(2), +Math.max(0, Math.min(GH, u.y + sn * end)).toFixed(2)];
  e.lid = lid;
  return e;
}

/* Regeltext (43-rules.js, Abschnitt Kampf) */
function kollRegel() {
  const T = [];
  if (KOLL.reiter) T.push(`Reiterei mit mindestens halber Wucht bricht beim Sturmangriff in den Block ein (bis ${Math.round(KOLL.kbTief * 100)} % seiner Tiefe, höchstens ${KOLL.kbMax} Schritt), steckt ${KOLL.kbT} s darin und löst sich dann wieder – nicht in Speere von vorn und nicht ins Karree`);
  if (KOLL.misch) T.push(`Fußvolk im Nahkampf rückt mit der Zeit ineinander (bis ${KOLL.mischMax} Schritt)`);
  if (KOLL.piken) T.push(`Piken stechen nach vorn schon auf ${KOLL.pikR} Schritt (sonst ${NAHR}) und halten Feinde ohne Piken ${KOLL.pikHalt} s lang auf ${KOLL.pikD} Schritt Abstand, Monster, Riesen und Tiere kürzer`);
  if (KOLL.kugel) T.push('Kanonenkugeln und Speerschleudern mit Durchschlag fliegen über Blöcke vor dem Ziel hinweg und treffen das Ziel und alles dahinter auf ihrer Bahn; der Schaden richtet sich nach der Strecke durch den Block (tiefe Blöcke und Kolonnen leiden mehr), jeder Block bremst die Kugel');
  return T.length ? `<b>Gedränge:</b> ${T.join('. ')}.` : '';
}
