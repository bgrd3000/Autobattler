/* Autobattler · Teil von 21-combat.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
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
    w,
    mor: (opt.mor ? [...opt.mor] : [100, 100]).map((v, s) => v + ((opt.form || [])[s] === 'linie' ? 10 : 0)),
    form: opt.form || ['', ''],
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
    Math.max(4, Math.round((72 * MORALQ.mlF) / Math.max(1, us.filter(o => o.side === s && !UB(o).king).length)))
  );
  us.forEach(o => fixPos(o, us));
  separate(us);
  separate(us);
  laneInit(us);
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
  const sb = SICHT.on ? sichtBlocker(us.filter(o => o.hp > 0)) : null;
  return {
    t: CTX.t,
    us: us
      .filter(o => o.hp > 0)
      .map(o => ({
        id: o.id,
        /* nur für Messwerkzeuge (tools/fuzz.js STEH=1): Befehl und Lage des Regiments */
        ...(typeof SNAPDBG !== 'undefined' && SNAPDBG ? { dbg: [o.ord || '', o.task ? 'task:' + o.task.k : 'kein Befehl', CTX.form ? 'plan:' + (CTX.form[o.side] || '-') : '', CTX.V && CTX.V[o.side] ? 'sieht:' + us.filter(f => f.hp > 0 && f.side !== o.side && CTX.V[o.side].has(f.id)).length : '', o.stl ? 'stl' : '', o.pin ? 'pin' : '', o.root ? 'root' : '', o.byp ? 'byp' : '', o.qcol ? 'qcol' : '', o.why ? 'z' + o.why : ''].filter(Boolean).join(',') } : {}),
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
        ere: o.ere || undefined /* nur wenn gesetzt (Prüfstand) */,
        nld: o.nld || 0,
        tac: o.chHP > 0 ? o.tac || '' : '',
        /* nur wenn gesetzt: hält die Bilder der Schlacht ohne Helden-Element unverändert (Prüfstand) */
        che: o.chHP > 0 && o.che ? o.che : undefined,
        chp: o.chMax ? Math.round((100 * Math.max(0, o.chHP)) / o.chMax) : -1,
        bn: o.ban || '',
        au: UB(o).aura || o.raura || o.ban || (inChain(o, us) && chainOf(us, o.side).aura) ? 1 : 0,
        kt: inChain(o, us) ? 1 : 0,
        vr: UB(o).king ? visR(o) : visC(o),
        /* Sichtfeld der eigenen Regimenter für die Nebelmaske (21-sichtlinien.js); nur wenn an */
        sl: SICHT.on && o.side === 0 ? sichtStrahlen(o, sb) : undefined,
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
      /* Moral im Bericht: Fluchten, Sammeln, Heeresmoral am Ende je Seite (21-moral.js, MORALQ) */
      mz: { f: CTX.mzF || [0, 0], r: CTX.mzR || [0, 0], m: CTX.mor.map(v => Math.max(0, Math.round(v))) },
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
          /* Heeresbuch (33-heeresbuch.js): Vernichtete je Einheitentyp, erschlagene Krieger, Helden gefällt / gefallen */
          kt: o.klL || null,
          km: o.kmd || 0,
          chk: o.chk || 0,
          chf: o.chF ? 1 : 0,
          /* Regiment im Heer (Taten, Chronik) */
          id: o.src && o.src.uid != null ? o.src.uid : null,
          /* Nummer in der Schlacht (Bilder der Wiedergabe, Rufe in 33-rufe.js) */
          bid: o.id,
          fl: o.flc || 0,
          /* Gegenstände: Ausrüstung des Regiments und seines Charakters, dazu gemessene/geschätzte Wirkung */
          gi: eqList(o.src || {}).map(([sl, r, q]) => [sl, r, q]),
          cgi: o.src && o.src.ch ? eqList(o.src.ch).map(([sl, r, q]) => [sl, r, q]) : [],
          gx: { w: Math.round(o.gxW || 0), r: Math.round(o.gxR || 0), u: o.gu || null },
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
const SIMLIM = { takte: 600, t0: 60 };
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
  /* Ereignisse aus simSetup (Volksregeln: Morast, Kaltblüter …) stehen im ersten Bild */
  const frames = noFrames ? null : [simSnap(us, CTX.ev || [])];
  let lastD = 0;
  /* Grenzen: höchstens 600 Takte, Abbruch bei Stillstand erst nach 60 s. Test „Karten 4×“: längerer Anmarsch (KGR.sim) */
  const LIM = kgrAn() && Math.max(GW, GH) > 200 ? KGR.sim : SIMLIM;
  for (let k = 0; k < LIM.takte && simAlive(us, 0) && simAlive(us, 1); k++) {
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
    if (CTX.t > LIM.t0 && CTX.t - lastD > STALL_T + 30) break;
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
    yc = (y0 + y1) / 2;
  /* Leistung (Runde 3): beide Prüfungen hängen nur an der Zelle – einmal je Zelle rechnen (0 = offen, 1 = ja) statt
     für jeden der vielen Prüfpunkte neu; Reihenfolge und Ergebnis wie vorher */
  const N = GW * GH,
    zuB = new Int8Array(N).fill(-1),
    anB = new Int8Array(N).fill(-1),
    belegt = i => {
      if (zuB[i] < 0) {
        const t = R ? R.ter[i] : 0;
        zuB[i] = (R ? (R.ice[i] ? 0 : R.dep[i]) : 0) > 0.05 || (t && t !== TC.field) ? 1 : 0;
      }
      return zuB[i];
    },
    anlehnung = i => {
      if (anB[i] < 0) {
        const t = R ? R.ter[i] : 0;
        anB[i] = t === TC.forest || t === TC.village || t === TC.ruins || t === TC.hedge || (R && R.hgt[i] > 0.3) ? 1 : 0;
      }
      return anB[i];
    };
  /* frei: Grundfläche samt Rand von 2 Schritt trocken und ohne Geländestück */
  const free = (x, y) => {
    for (let yy = y - F.d / 2 - 2; yy <= y + F.d / 2 + 2; yy += 1) {
      const zeile = ciK(Y(yy), GH) * GW; /* = ci(xx, Y(yy)) ohne den Spaltenteil */
      for (let xx = x - F.w / 2 - 2; xx <= x + F.w / 2 + 2; xx += 1) if (belegt(zeile + ciK(xx, GW))) return false;
    }
    return spotRect(R, 'camp', x, Y(y), F.w, F.d);
  };
  /* angelehnt: Wald, Dorf, Ruinen, Hecken oder Anhöhe im Ring 3–9 Schritt um die Grundfläche */
  const lean = (x, y) => {
    let n = 0;
    for (let a = 0; a < 16; a++)
      for (const r of [3, 6, 9]) {
        const xx = x + Math.cos((a / 16) * 6.283) * (F.w / 2 + r),
          yy = y + Math.sin((a / 16) * 6.283) * (F.d / 2 + r);
        if (anlehnung(ci(xx, Y(yy)))) n++;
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
