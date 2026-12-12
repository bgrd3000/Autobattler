/* Autobattler · Teil von 21-combat.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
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
      /* Reiterei bricht in den Block ein (21-kollision.js) */
      kollEinbruch(u, t, B, ck, ev);
    }
  }
  if (B.warcry && !ranged && !u.wcU) {
    u.wcU = 1;
    if (!t.flee) t.mtq = t.mtq || 'fear';
  }
  if (CTX && CTX.form[u.side] === 'sturm' && CTX.t < 20) a += 1;
  /* Flanke ×1,5 (Hammer und Amboss ×1,75), Rücken ×2 – Werte in TAKT (21-taktik.js) */
  if (!ranged && !T.king && t.fm !== 'square' && angD(Math.atan2(u.y - t.y, u.x - t.x), t.fa) > 1.4) {
    const rear = angD(Math.atan2(u.y - t.y, u.x - t.x), t.fa) > 2.4;
    a = Math.round(
      a * (rear ? TAKT.ruecken : CTX && CTX.form[u.side] === 'amboss' ? TAKT.amboss : TAKT.flanke) * (t.fm === 'wedge' ? 1.25 : 1)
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
  if (t.flee) v = Math.round(v * MORALQ.fleeDmg);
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
  if (B.ls || u.rls) u.hp = Math.min(u.max, u.hp + Math.ceil(v * (B.lsF || 1 / 3))); /* lsF: Anteil aus der Schmiede */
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
  /* Überzahl (21-taktik.js): mehrere Regimenter auf einem Gegner treffen härter */
  if (!ranged && TAKT.ueber && !T.king) mult = (mult || 1) * (1 + TAKT.ueber * taktUeber(u, t, us));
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
