/* Autobattler · Teil von 21-combat.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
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
  if (SICHT.on) return sichtV(us); /* Sichtlinien statt Kegel (21-sichtlinien.js) */
  const al = us.filter(o => o.hp > 0);
  for (const s of [0, 1]) {
    const V = new Set(),
      eyes = al.filter(o => o.side === s).map(o => [o, 0]);
    for (const o of al) {
      if (o.side === s) continue;
      const fo = inForest(o),
        /* versteckt: Wald und Dorf ab 8, Kornfeld ab 15, Schattenläufer im Wald ab 3 */
        lim = fo && UB(o).stealth ? 3 : fo || inVillage(o) ? 8 : inField(o) ? 15 : 0;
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
    ere: eqEl(u, 'r'),
    tac: u.ch ? eqCol(u.ch, 't') : '',
    che: chEl(u.ch) /* Element am Helden: Zauberschein (48-gfx-zauberschein.js) */,
    ald: C.ald || 0,
    use: u.ch ? eqUse(u.ch) : null,
    rls: !!C.ls,
    /* Schlachtbericht (Gegenstände): Zuschläge aus Waffe/Rüstung */
    giA: RR.atk || 0,
    giR: RR.arm || 0,
    rth: C.th || 0,
    raura: C.aura || 0,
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
/* Moral wichtiger (Florens, 5.12., Ideenliste Punkt 13, Multiple-Choice „A: Moral wichtiger machen“; Messung in
   claude/moral-pruefung.md: 80 % der Schlachten endeten mit Vernichtung, 81 % der Fliehenden fielen):
     panR/panM/panTief – Panik-Kette: flieht oder fällt ein Regiment, testen Verbündete in panR Schritt (−panM),
                         höchstens panTief Glieder tief je Auslöser
     fleeDmg           – Schaden an Fliehenden (vorher ×2: Flucht war fast sicher der Tod)
     rallyR/rallyFhr   – Sammeln, wenn kein Feind in rallyR Schritt ist (vorher 12); General/Befehlskette in 15: +rallyFhr
     mlF               – Heeresmoral je gefallenem Regiment: 72 × mlF / Armeegröße (vorher × 1) – das Heer bricht früher */
/* Stellschrauben der Moral. Werte = Stand 0.22.0 (Florens 5.12.: „Moral erstmal lassen wie es war“). Erprobt: panTief 2, panM 1, fleeDmg 1.25, rallyR 8, rallyFhr 1, mlF 1.3 → siehe claude/moral-pruefung.md */
const MORALQ = { panR: 6, panM: 1, panTief: 0, fleeDmg: 2, rallyR: 12, rallyFhr: 0, mlF: 1 };
/* Panik-Kette: Verbündete nahe einem fliehenden oder gefallenen Regiment legen eine Mutprobe ab („Flucht in der Nähe“) */
function panik(o, us) {
  if (!CTX || (CTX.panD || 0) >= MORALQ.panTief) return;
  CTX.panD = (CTX.panD || 0) + 1;
  for (const a of us)
    if (a !== o && a.side === o.side && a.hp > 0 && !a.flee && a.ld && !UB(a).king && gapAB(a, o) <= MORALQ.panR) morTest(a, us, 'rout', MORALQ.panM);
  CTX.panD--;
}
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
    CTX.mzF = CTX.mzF || [0, 0];
    CTX.mzF[o.side]++;
    if (CTX.ev)
      CTX.ev.push({ k: 'flee', a: [o.x, o.y], b: [o.x, o.y], id: o.id, tid: o.id, side: o.side, n: o.t });
    panik(o, us);
  }
}
/* Der Held fällt: seine Boni für das Regiment gehen verloren */
function champFall(t, src) {
  t.chHP = 0;
  /* Heeresbuch: Held gefallen bzw. feindlichen Helden gefällt */
  t.chF = 1;
  if (src && src.side !== t.side) src.chk = (src.chk || 0) + 1;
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
  /* Heeresbuch (33-heeresbuch.js): erschlagene Krieger und vernichtete Regimenter je Einheitentyp */
  if (src && t.hp > 0 && src.side !== t.side && !UB(t).king && t.hpp > 0)
    src.kmd = (src.kmd || 0) + Math.ceil(t.hp / t.hpp) - Math.ceil(Math.max(0, t.hp - v) / t.hpp);
  if (src && t.hp > 0 && t.hp - v <= 0 && !UB(t).king && src.side !== t.side) {
    src.kl = (src.kl || 0) + 1;
    (src.klL = src.klL || {})[t.t] = (src.klL[t.t] || 0) + 1;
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
    if (CTX && !T.king) {
      CTX.mor[t.side] = Math.max(
        0,
        CTX.mor[t.side] - Math.round(CTX.ml[t.side])
      );
      panik(t, us);
    }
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
