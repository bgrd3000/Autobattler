/* Autobattler · Befehlsführung: General und Offiziere geben Befehle, sobald neue Feinde sichtbar werden.
   Regimenter im Befehlsradius eines Befehlshabers bekommen eine Aufgabe nach ihrer Rolle.
   Alle anderen handeln selbst: sie reagieren später, wählen nur alle 2,5 s ein Ziel (meist den nächsten Feind)
   und marschieren etwas langsamer. Ohne General gibt es keinen Plan – dann handelt jeder selbst. */

/* Befehlsradius: General 30, Held/Spezialist 20, Unteroffizier 15 – je Stufe +5 */
const CMDR = { 3: 30, 2: 20, 1: 15 },
  /* Aufgaben, wie sie in der Seitenleiste stehen */
  TASKN = {
    line: 'Linie',
    pike: 'Speere vor',
    flank: 'Flanke',
    hunt: 'Jagt Schützen',
    fire: 'Feuerstellung',
    screen: 'Plänkelt vor',
    back: 'Bleibt zurück',
    brk: 'Durchbruch',
    hold: 'Hält Stellung',
    wait: 'Wartet ab',
    kite: 'Hält Abstand',
    slow: 'Bindet langsam',
    wing: 'Umfasst',
    self: 'Eigenständig',
    prey: 'Hetzt Beute',
    heal: 'Heilt hinter der Front',
    deep: 'Fliegt ins Hinterland',
    guard: 'Deckt die Schützen',
    lurk: 'Lauert am Flügel'
  };
/* Jäger: schnelle Regimenter mit Hetzjagd (Bonus gegen Verwundete). Sie rennen nicht in frische Blöcke,
   sondern suchen Fliehende, Verwundete, Vereinzelte und Schützen – und lauern sonst am Flügel. */
const isHunter = u =>
    !!U[u.t].hunt && ROLE[u.t] !== 'flieger' && (['beast', 'cav', 'fly'].includes(U[u.t].cls) || ROLE[u.t] === 'leicht'),
  alone = (o, us) =>
    !us.some(
      a => a !== o && a.side === o.side && a.hp > 0 && !U[a.t].king && dist(a, o) <= 20
    );
function preyScore(u, f, us) {
  let s = dist(u, f);
  if (f.flee) s -= 60;
  s -= (1 - f.hp / f.max) * 60;
  if (isRanged(f.t)) s -= 25;
  if (alone(f, us)) s -= 20;
  if (f.pin) s -= 15;
  if (U[f.t].pike) s += 50;
  if (f.hp / f.max > 0.85 && !f.pin && !f.flee && !isRanged(f.t)) s += 30;
  return s;
}
const bestPrey = (u, foes, us) => foes.slice().sort((a, b) => preyScore(u, a, us) - preyScore(u, b, us))[0];
/* lohnt sich die Beute sofort, oder lieber am Flügel warten? */
const ripe = (f, us) =>
  !!f && (f.flee || f.pin || f.hp / f.max < 0.6 || isRanged(f.t) || alone(f, us) || CTX.t > 75);
/* Geduld beim Lauern (Sekunden seit dem ersten Lauern): danach greift Reiterei erst Schützen und Geschütze an (soft),
   später auch frische Blöcke (hard). Unter Beschuss ist die Geduld sofort vorbei – wer steht, wird nur abgeschossen. */
/* wing: ohne Feindsicht hält Reiterei ihren Flügel auf Höhe der Front (wingPt); false = sie sucht den Feind wie alle anderen */
const LURK = { soft: 8, hard: 25, shot: true, wing: true };
/* Lauern oder zuschlagen? Liefert das Ziel für den Angriff oder null (= weiter lauern). p = bisheriges Ziel */
function lurkStrike(u, p, foes) {
  if (u.lk0 == null) u.lk0 = CTX.t;
  const waited = CTX.t - u.lk0,
    shot = LURK.shot && CTX.t - (u.rhT ?? -99) < 3;
  if (!shot && waited <= LURK.soft) return null;
  const soft = foes
    .filter(f => f.hp > 0 && !U[f.t].king && isRanged(f.t))
    .sort((a, b) => dist(u, a) - dist(u, b))[0];
  if (soft) return soft;
  return shot || waited > LURK.hard ? p || foes.filter(f => f.hp > 0 && !U[f.t].king).sort((a, b) => dist(u, a) - dist(u, b))[0] || null : null;
}
/* Lauerstellung: seitlich hinter der eigenen Front, außer Reichweite des Ziels */
function lurkPt(u, g) {
  /* einmal gewählt, bleibt der Lauerplatz 5 s stehen – sonst pendelt die Reiterei mit jeder Bewegung des Ziels */
  if (u.lkP && CTX.t < u.lkT && u.lkG === (g && g.id)) return arrive(u, u.lkP, 4);
  const own = (CTX.us || []).filter(
      o => o.side === u.side && o.hp > 0 && !U[o.t].king && o !== u
    ),
    fy = own.length ? own.reduce((a, o) => a + o.y, 0) / own.length : u.y,
    back = u.side ? -8 : 8,
    /* auf der Seite des Ziels bleiben, auf der das Regiment schon steht – nicht quer vor ihm vorbei */
    sd = (g ? Math.sign(u.x - g.x) : 0) || (u.x < GW / 2 ? -1 : 1),
    x = Math.max(6, Math.min(GW - 6, (g ? g.x : u.x) + sd * 22)),
    y = Math.max(6, Math.min(GH - 6, fy + back));
  u.lkP = { x, y };
  u.lkG = g && g.id;
  u.lkT = CTX.t + 5;
  return arrive(u, u.lkP, 4);
}
/* Ohne Feindsicht: Reiterei hält ihren Flügel auf Höhe der eigenen Front (wie in einer Feldschlacht) –
   sie prescht nicht allein vor und reitet keinen alten Sichtungen hinterher */
function wingPt(u) {
  const us = CTX.us || [],
    f = frontY(u.side, us);
  /* kurz nach dem Lauern: am Lauerplatz bleiben, bis der Feind wieder auftaucht */
  if (u.lkP && CTX.t < u.lkT + 3) return arrive(u, u.lkP, 4);
  if (f == null) return null;
  const ahead = u.side ? u.y - f : f - u.y;
  /* weit vor der Front: stehen bleiben und warten statt umkehren */
  if (ahead > 9 || (u.wWait && ahead > 4)) {
    u.wWait = true;
    return STAY;
  }
  u.wWait = false;
  /* sonst gleichmäßig mit der Front mitreiten – das Tempo regelt cohesion() */
  u.wingT = CTX.t + 1;
  return { x: u.x, y: Math.max(6, Math.min(GH - 6, f + (u.side ? 14 : -14))) };
}
/* Reiterei und Jäger gegenüber einer nahen Bedrohung: Speere meiden, alles andere angreifen */
function cavThreat(u, foesA) {
  const n = foesA
    .filter(o => !U[o.t].king && o.hp > 0 && dist(u, o) <= 14)
    .sort((a, b) => dist(u, a) - dist(u, b))[0];
  if (!n) return null;
  if (U[n.t].pike && !n.pin) {
    const L = dist(u, n) || 1;
    return { x: u.x + ((u.x - n.x) / L) * 10, y: u.y + ((u.y - n.y) / L) * 10 };
  }
  return n;
}
/* Zeichen je Aufgabe (am Feldzeichen, in der Vorschau) und Art des Pfeils in der Plan-Vorschau:
   a = Angriff geradeaus, f = Flanke (Bogen außen herum), h = halten (Querbalken), s = langsam nach, r = schießen */
const TASKG = {
  line: ['⚔', 'a'],
  pike: ['⚔', 'a'],
  brk: ['»', 'a'],
  prey: ['»', 'a'],
  deep: ['»', 'f'],
  hunt: ['↷', 'f'],
  flank: ['↷', 'f'],
  wing: ['↷', 'f'],
  hold: ['■', 'h'],
  guard: ['■', 'h'],
  wait: ['…', 'h'],
  back: ['■', 'h'],
  heal: ['✚', 'h'],
  fire: ['◎', 'r'],
  kite: ['◎', 'r'],
  screen: ['∴', 'a'],
  slow: ['›', 's'],
  self: ['?', '']
};
/* Verhalten der neuen Völker (19-volk-*.js, Feld tasks: Zeichen, Art, Text) */
for (const f in VOLK)
  for (const k in VOLK[f].tasks || {}) {
    const [g, a, n] = VOLK[f].tasks[k];
    TASKG['v' + k] = [g, a];
    TASKN['v' + k] = n;
  }
/* Welche Aufgabe die Strategie einem Regiment gibt – Vorschau vor der Schlacht. Spiegelt die Verteilung in plan()
   (dort hängt sie zusätzlich von den gesichteten Feinden ab; hier gilt: der Feind hat Linie, Reiter und Schützen).
   wing = 'L' | 'C' | 'R', strong = stärkerer Flügel, ownRng = eigenes Heer hat Schützen. Test: t_camp „Plan-Vorschau“. */
function planKind(st, u, wing, strong, ownRng) {
  const r = roleOf(u),
    melee = r === 'line' || r === 'pike' || r === 'mon',
    kd = kindOf(u);
  /* Volksstrategien (22-strat-volk.js) verteilen ihre Aufgaben selbst */
  const vk = typeof svTask === 'function' ? svTask(st, u, wing, strong) : null;
  if (vk) return vk;
  if (st === 'sturm') return r === 'cav' ? 'brk' : 'line';
  if (st === 'stellung' && r !== 'siege') return r === 'shoot' ? 'fire' : 'hold';
  if (isHunter(u)) return 'prey';
  if (st === 'amboss' && melee) return 'hold';
  if (st === 'amboss' && r === 'cav') return 'flank';
  if (st === 'schief' && wing !== strong && wing !== 'C' && r !== 'shoot' && r !== 'siege') return 'slow';
  if (st === 'umfassung' && melee && wing === 'C') return 'slow';
  if (st === 'umfassung' && (melee || r === 'cav')) return 'flank';
  if (st === 'zermuerben' && r === 'shoot') return 'kite';
  if (st === 'zermuerben' && melee) return 'wait';
  if (kd === 'heil') return 'heal';
  if (kd === 'flieger') return 'deep';
  if (kd === 'stoss') return 'brk';
  if (kd === 'wall' && ownRng) return 'guard';
  if (r === 'pike') return 'pike';
  if (r === 'line') return 'line';
  if (r === 'cav') return 'hunt';
  if (r === 'mon') return 'brk';
  if (r === 'skir') return 'screen';
  return r === 'siege' ? 'back' : 'fire';
}
/* Vorschau für ein aufgestelltes Heer: [{ u, k, wing }] */
function planPreview(st, units) {
  const own = units.filter(u => u.pos && !U[u.t].king);
  if (!own.length || !STRAT[st]) return [];
  const cx = own.reduce((a, u) => a + u.pos.x, 0) / own.length,
    wg = u => (u.pos.x < cx - 8 ? 'L' : u.pos.x > cx + 8 ? 'R' : 'C'),
    pw = w => own.filter(u => wg(u) === w).reduce((a, u) => a + U[u.t].hp * (U[u.t].atk + 0.5 * (U[u.t].arm || 0)), 0),
    strong = pw('L') >= pw('R') ? 'L' : 'R',
    rng = own.some(u => isRanged(u.t) && roleOf(u) !== 'siege');
  return own.map(u => ({ u, wing: wg(u), k: planKind(st, u, wg(u), strong, rng) }));
}
/* Platzhalter-Ziel „stehen bleiben“ */
const STAY = { stay: 1 };

/* Grobe Rolle im Kampf (Zielwahl, Pläne, Symbol) aus der festen Rolle der Einheit (18-roles.js) */
const ROLEC = {
  linie: 'line',
  schwer: 'line',
  horde: 'line',
  speere: 'pike',
  karree: 'pike',
  schuetzen: 'shoot',
  plaenkler: 'skir',
  reiter: 'cav',
  flieger: 'cav',
  artillerie: 'siege',
  monster: 'mon'
};
/* Rolle eines Regiments: aus der festen Rolle, sonst aus seinen Eigenschaften */
function roleOf(o) {
  const B = U[o.t],
    c = B.cls,
    R = ROLE[o.t];
  /* Munition verschossen: Schützen werden zur Linie, reine Fernkämpfer bleiben zurück */
  if (o.am0 && o.am <= 0 && isRanged(o.t)) return B.nomelee ? 'siege' : 'line';
  if (R === 'leicht') return isRanged(o.t) ? 'skir' : 'cav';
  if (R === 'magier') return isRanged(o.t) ? 'shoot' : 'line';
  if (R) return ROLEC[R];
  if (B.skir) return 'skir';
  if (c === 'siege') return 'siege';
  if (isRanged(o.t) && !B.king) return 'shoot';
  if (c === 'cav' || c === 'fly') return 'cav';
  if (c === 'beast' || c === 'giant') return 'mon';
  if (B.pike) return 'pike';
  return 'line';
}

/* Befehlshaber einer Seite: Regimenter mit Charakter; ein General ohne Regiment führt vom Lager aus */
function commanders(us, s) {
  const L = [];
  for (const o of us) {
    if (o.hp <= 0 || o.side !== s) continue;
    /* Befehlskette: ein gefallener Held (Regiment lebt weiter) führt nicht mehr */
    if (BEFK.on && o.chHP === 0) continue;
    if (o.ch && CHR[o.ch]) {
      const C = CHR[o.ch];
      L.push({ x: o.x, y: o.y, id: o.id, gen: !!C.gen, lv: o.chl || 1, r: (CMDR[C.rk] || 15) + 5 * ((o.chl || 1) - 1) });
    }
  }
  const fg = (CTX.genFree || [0, 0])[s],
    camp = us.find(o => o.side === s && U[o.t].king && o.hp > 0);
  if (fg && camp) L.push({ x: camp.x, y: camp.y, id: camp.id, gen: true, lv: fg, r: CMDR[3] + 5 * (fg - 1) });
  return L;
}
const hasGeneral = (us, s) => commanders(us, s).some(c => c.gen);

const powerOf = o => o.hp * (o.atk + 0.5 * (o.arm || 0));
function cmdInit(us) {
  CTX.cmd = [0, 1].map(s => {
    const own = us.filter(o => o.side === s && !U[o.t].king),
      cx = own.reduce((a, o) => a + o.x, 0) / (own.length || 1);
    own.forEach(o => (o.wing = o.x < cx - 8 ? 'L' : o.x > cx + 8 ? 'R' : 'C'));
    const cms = commanders(us, s);
    const g0 = cms.find(c => c.gen);
    own.forEach(o => (o.inCmd = !!g0 || cms.some(c => c.id === o.id || dist(c, o) <= c.r)));
    const pw = w => own.filter(o => o.wing === w).reduce((a, o) => a + powerOf(o), 0);
    return {
      seen: new Set(),
      due: -1,
      next: 0,
      gen: hasGeneral(us, s),
      /* Befehlskette (22-befehlskette.js): genA = hatte einen General, lead = wer führt, nf = Nachfolger */
      genA: hasGeneral(us, s),
      lead: null,
      nf: null,
      /* had: es gab je einen Plan – fällt der General, gelten die letzten Befehle weiter; lv = Stufe des Generals */
      had: false,
      lv: 1,
      log: { t0: null, flank: null, genT: null },
      strong: pw('L') >= pw('R') ? 'L' : 'R',
      str0: own.reduce((a, o) => a + o.hp, 0) || 1
    };
  });
}
/* aktuelle Stärke einer Seite im Verhältnis zum Beginn (für „Zermürben“) */
const strengthOf = (us, s) =>
  us.filter(o => o.side === s && o.hp > 0 && !U[o.t].king).reduce((a, o) => a + o.hp, 0) /
  CTX.cmd[s].str0;

/* jede Runde: neue Feinde gesichtet → nach kurzer Bedenkzeit neuer Plan; sonst alle 6 s nachsteuern */
function commandTick(us, ev) {
  if (!CTX.cmd) cmdInit(us);
  for (const s of [0, 1]) {
    const C = CTX.cmd[s];
    const was = C.gen,
      cms = commanders(us, s),
      gen = BEFK.on ? befFuehrer(us, s, cms) : cms.find(c => c.gen);
    C.gen = !!gen;
    if (gen) C.lv = gen.lv || 1;
    if (gen && !gen.nf) C.genA = true;
    /* Befehlskette: der ranghöchste Offizier übernimmt und plant nach kurzer Übergabe neu */
    if (gen && gen.nf && C.lead !== gen.id) {
      const o = us.find(x => x.id === gen.id),
        erst = C.log.genT == null;
      if (C.had && erst) C.log.genT = CTX.t;
      if (C.had && ev) ev.push({ k: 'plan', side: s, w: erst ? 'gen' : 'nf', a: [o.x, o.y], b: [o.x, o.y], id: o.id, n: o.t, c: o.ch });
      C.due = CTX.t + BEFK.uebergabe;
    }
    if (gen) C.lead = gen.id;
    /* General gefallen (und kein Offizier übrig): keine neuen Befehle mehr, die letzten gelten weiter */
    if (was && !C.gen && C.had && C.log.genT == null) {
      C.log.genT = CTX.t;
      const cp = us.find(o => o.side === s && U[o.t].king) || { x: 0, y: 0 };
      if (ev) ev.push({ k: 'plan', side: s, w: 'gen', a: [cp.x, cp.y], b: [cp.x, cp.y] });
    }
    planWatch(us, s, ev);
    let fresh = 0;
    for (const id of CTX.V[s])
      if (!C.seen.has(id)) {
        C.seen.add(id);
        fresh++;
      }
    if (!C.gen) continue;
    if (fresh && C.due < 0) C.due = CTX.t + 0.5;
    if ((C.due >= 0 && CTX.t >= C.due) || (C.next && CTX.t >= C.next)) {
      C.due = -1;
      /* ein besserer General steuert schneller nach: alle 6,5 / 5 / 3,5 s */
      C.next = CTX.t + Math.max(3, 8 - 1.5 * C.lv);
      plan(us, s, ev);
    }
  }
}

/* Der Plan: jedes Regiment in Befehlsweite bekommt Aufgabe und Ziel nach seiner Rolle.
   Höchstens zwei eigene Regimenter auf dasselbe Ziel, damit nicht alle das erste sichtbare jagen. */
function plan(us, s, ev) {
  const cms = commanders(us, s),
    fu = BEFK.on ? befFuehrer(us, s, cms) : cms.find(c => c.gen),
    V = CTX.V[s],
    foes = us.filter(o => o.hp > 0 && o.side !== s && V.has(o.id) && !U[o.t].king),
    own = us.filter(o => o.hp > 0 && o.side === s && !U[o.t].king && !o.flee);
  if (!foes.length) return;
  const by = r => foes.filter(f => roleOf(f) === r),
    eRng = [...by('shoot'), ...by('siege'), ...by('skir')],
    eCav = by('cav'),
    eLine = [...by('line'), ...by('pike'), ...by('mon')],
    load = new Map(),
    pick = (u, L) => {
      const c = (L.length ? L : foes)
        .filter(f => (load.get(f.id) || 0) < 2)
        .sort((a, b) => dist(u, a) - dist(u, b))[0];
      const g = c || (L.length ? L : foes).sort((a, b) => dist(u, a) - dist(u, b))[0];
      load.set(g.id, (load.get(g.id) || 0) + 1);
      return g;
    };
  let n = 0;
  const st = (CTX.form && CTX.form[s]) || 'linie',
    near1 = u => foes.slice().sort((a, b) => dist(u, a) - dist(u, b))[0],
    I = { foes, us, pick, near1, eLine, eCav, eRng };
  for (const u of own) {
    /* der General führt das ganze Heer; ohne ihn nur, wer nah bei einem Befehlshaber steht */
    const cmd = fu || cms.find(c => c.id === u.id || dist(c, u) <= c.r);
    u.inCmd = !!cmd;
    if (!cmd || u.ord !== 'auto') continue;
    const r = roleOf(u),
      melee = r === 'line' || r === 'pike' || r === 'mon';
    let k, tg;
    /* Strategie zuerst; was sie offen lässt, regelt die Schlachtreihe. Volksstrategien: 22-strat-volk.js */
    const vk = typeof svTask === 'function' ? svTask(st, u, u.wing, CTX.cmd[s].strong) : null;
    if (vk) [k, tg] = [vk, svTarget(vk, u, I)];
    else if (st === 'sturm') [k, tg] = [r === 'cav' ? 'brk' : 'line', near1(u)];
    else if (st === 'stellung' && r !== 'siege') [k, tg] = [r === 'shoot' ? 'fire' : 'hold', near1(u)];
    else if (isHunter(u)) [k, tg] = ['prey', bestPrey(u, foes, us)];
    else if (st === 'amboss' && melee) [k, tg] = ['hold', pick(u, eLine)];
    else if (st === 'amboss' && r === 'cav')
      [k, tg] = [
        'flank',
        pick(
          u,
          eLine.filter(f => !U[f.t].pike)
        )
      ];
    else if (
      st === 'schief' &&
      u.wing !== CTX.cmd[s].strong &&
      u.wing !== 'C' &&
      r !== 'shoot' &&
      r !== 'siege'
    )
      /* versagter Flügel: rückt gestaffelt und langsam nach */
      [k, tg] = ['slow', pick(u, eLine.length ? eLine : foes)];
    else if (st === 'umfassung' && melee && u.wing === 'C') [k, tg] = ['slow', pick(u, eLine)];
    else if (st === 'umfassung' && (melee || r === 'cav'))
      [k, tg] = ['flank', pick(u, eLine.length ? eLine : foes)];
    else if (st === 'zermuerben' && r === 'shoot') [k, tg] = ['kite', near1(u)];
    else if (st === 'zermuerben' && melee) [k, tg] = ['wait', pick(u, eLine)];
    else if (kindOf(u) === 'heil') [k, tg] = ['heal', near1(u)];
    else if (kindOf(u) === 'flieger') [k, tg] = ['deep', kindTarget(u, foes, us)];
    else if (kindOf(u) === 'stoss') [k, tg] = ['brk', kindTarget(u, foes, us)];
    else if (kindOf(u) === 'wall' && own.some(o => isRanged(o.t) && roleOf(o) !== 'siege'))
      [k, tg] = ['guard', kindTarget(u, foes, us)];
    else if (r === 'pike' && eCav.length) [k, tg] = ['pike', pick(u, eCav)];
    else if (r === 'line' || r === 'pike') [k, tg] = ['line', pick(u, eLine)];
    else if (r === 'cav')
      /* Reiterei: zuerst Schützen und Gerät, sonst in die Flanke – nie frontal in Speere */
      [k, tg] = eRng.length
        ? ['hunt', pick(u, eRng)]
        : [
            'flank',
            pick(
              u,
              eLine.filter(f => !U[f.t].pike)
            )
          ];
    else if (r === 'mon') [k, tg] = ['brk', kindTarget(u, foes, us) || pick(u, eLine)];
    else if (r === 'skir') [k, tg] = ['screen', pick(u, eRng)];
    else if (r === 'siege') [k, tg] = ['back', pick(u, [...eLine, ...eCav])];
    else [k, tg] = ['fire', pick(u, [...eCav, ...eLine])];
    if (!tg) continue;
    /* Befehle brauchen Zeit: je weiter vom Befehlshaber, desto später */
    /* derselbe Befehl erneut (nur anderes Ziel): gilt sofort weiter – sonst stand das Regiment bei jeder Wiederholung
       wieder „wartet auf Befehl“ (STAY) und begann die Haltezeit von vorn (HOLD_T): ein Regiment in Fester Stellung
       stand so eine ganze Schlacht, obwohl sie verloren ging (3.12., gefunden mit t_camp). Fiel nur das Ziel,
       merkt sich tkLast den alten Befehl. */
    const prev = u.task || u.tkLast,
      same = prev && prev.k === k;
    /* Befehlskette (22-befehlskette.js): über den schnellsten Weg – Zuruf, Offizier oder Melder */
    const weg = befWeg(cmd, cms, u, us);
    u.task = { k, tid: tg.id, at: same ? prev.at : CTX.t + weg.dt, t0: same ? prev.t0 : CTX.t, via: weg.via };
    u.tkLast = null;
    u.ledF = 1; /* für planReport: bekam in dieser Schlacht einen Befehl (task selbst fällt weg, wenn das Ziel vernichtet ist) */
    n++;
  }
  if (n) {
    CTX.cmd[s].had = true;
    if (CTX.cmd[s].log.t0 == null) CTX.cmd[s].log.t0 = CTX.t;
  }
  if (n && ev) {
    const g = fu || cms[0];
    ev.push({ k: 'cmd', a: [g.x, g.y], b: [g.x, g.y], side: s, n });
  }
}

/* ── Verhalten nach Einheitentyp ──────────────────────────────────────────────────────────────
   Die Strategie des Generals sagt, WAS ein Regiment tun soll; der Typ bestimmt, WIE es das tut –
   und was es ohne Befehl tut. */
/* Verhalten aus der festen Rolle (18-roles.js): Unterstützer ohne Fernwaffe (Banner) bleiben wie Heiler
   hinter der Front; Karree bewacht die Schützen wie ein Schildwall */
const KINDR = { speere: 'pike', karree: 'wall', schuetzen: 'shoot', plaenkler: 'skir', reiter: 'cav', flieger: 'flieger', artillerie: 'siege', monster: 'mon' };
function kindOf(u) {
  const B = U[u.t],
    R = ROLE[u.t];
  if (R) {
    if (isHunter(u)) return 'jaeger';
    if (R === 'magier') return B.heal || !isRanged(u.t) ? 'heil' : 'shoot';
    if (R === 'leicht') return isRanged(u.t) ? 'skir' : 'cav';
    if (KINDR[R]) return KINDR[R];
    if (B.br) return 'stoss';
    if (R === 'schwer' && B.ward) return 'wall';
    return 'line';
  }
  const r = roleOf(u);
  if (isHunter(u)) return 'jaeger';
  if (B.heal && !B.king) return 'heil';
  if (B.cls === 'fly' && r !== 'shoot' && r !== 'skir') return 'flieger';
  if (r === 'line' && B.br) return 'stoss';
  if (r === 'line' && B.ward) return 'wall';
  return r;
}
/* Punkt erreicht? Mit Spielraum, damit niemand an der Grenze stehen-gehen-stehen pendelt */
function arrive(u, p, a) {
  const d = Math.hypot(p.x - u.x, p.y - u.y);
  if (d < a || (u.atP && d < a * 2.5)) {
    u.atP = true;
    return STAY;
  }
  u.atP = false;
  return p;
}
const meleeKind = k => k === 'line' || k === 'stoss' || k === 'wall' || k === 'pike' || k === 'mon';
/* eigene Front: wie weit die Nahkämpfer im Schnitt vorgerückt sind (y; Seite 0 rückt nach oben vor) */
function frontY(s, us) {
  const m = us.filter(o => o.side === s && o.hp > 0 && !U[o.t].king && meleeKind(kindOf(o)));
  if (!m.length) return null;
  const ys = m.map(o => o.y).sort((a, b) => (s ? b - a : a - b));
  return (
    ys.slice(0, Math.max(1, Math.ceil(ys.length / 2))).reduce((a, y) => a + y, 0) / Math.ceil(ys.length / 2)
  );
}
/* hinter der eigenen Front bleiben (Abstand d) */
const behind = (u, y, d, us) => {
  const f = frontY(u.side, us);
  if (f == null) return y;
  return u.side ? Math.min(y, f - d) : Math.max(y, f + d);
};
const live = (L, u) => L.filter(o => o.hp > 0 && o.side !== u.side && !U[o.t].king);
/* Zielwahl nach Typ (aus sichtbaren Feinden) */
function kindTarget(u, foes, us) {
  const k = kindOf(u),
    F = foes.filter(o => !U[o.t].king),
    noFlee = F.filter(o => !o.flee),
    near = L => L.slice().sort((a, b) => dist(u, a) - dist(u, b))[0],
    best = (L, f) => L.slice().sort((a, b) => f(a) - f(b))[0];
  if (!F.length) return null;
  switch (k) {
    case 'jaeger':
      return bestPrey(u, F, us);
    case 'stoss':
      /* wo der Gegner schon wankt: verwundet, gebunden */
      return best(noFlee.length ? noFlee : F, o => dist(u, o) - (1 - o.hp / o.max) * 40 - (o.pin ? 15 : 0));
    case 'mon':
      /* in den dichtesten Block, Speerwälle nicht frontal */
      return best(
        noFlee.length ? noFlee : F,
        o => dist(u, o) - (o.n || 1) * 0.8 + (U[o.t].pike && !o.pin ? 40 : 0)
      );
    case 'flieger': {
      const deep = F.filter(o => roleOf(o) === 'siege' || isRanged(o.t));
      return deep.length ? best(deep, o => dist(u, o) - (roleOf(o) === 'siege' ? 20 : 0)) : near(F);
    }
    case 'pike': {
      const cav = noFlee.filter(o => roleOf(o) === 'cav' && dist(u, o) < 70);
      return near(cav.length ? cav : noFlee.length ? noFlee : F);
    }
    case 'siege':
      /* dichte Blöcke und Ungeheuer */
      return best(F, o => dist(u, o) * 0.3 - (o.n || 1) - (roleOf(o) === 'mon' ? 15 : 0));
    case 'skir': {
      const rng = F.filter(o => isRanged(o.t));
      return near(rng.length ? rng : F);
    }
    case 'cav': {
      const fl = F.filter(o => o.flee && dist(u, o) < 35);
      if (fl.length) return near(fl);
      return near(noFlee.filter(o => !U[o.t].pike).length ? noFlee.filter(o => !U[o.t].pike) : F);
    }
    default:
      /* Linie, Schildwall, Schützen, Heiler: Fliehenden nicht hinterherlaufen */
      return near(noFlee.length ? noFlee : F);
  }
}
/* Ziel (Punkt oder Einheit) nach Typ, ausgehend vom Gegner g */
function kindGoal(u, g, foesA) {
  const k = kindOf(u),
    us = CTX.us || [],
    al = us.filter(o => o.side === u.side && o.hp > 0 && o !== u && !U[o.t].king),
    melee = live(foesA, u).filter(o => !isRanged(o.t) && !U[o.t].nomelee),
    th = melee.filter(o => !o.flee).sort((a, b) => gapAB(u, a) - gapAB(u, b))[0],
    toCamp = d => {
      const c = us.find(o => o.side === u.side && U[o.t].king && o.hp > 0) || CTX.camp[u.side],
        L = Math.hypot(c.x - u.x, c.y - u.y) || 1;
      return { x: u.x + ((c.x - u.x) / L) * d, y: u.y + ((c.y - u.y) / L) * d };
    };
  u.lurk = false;
  if (!g) return g;
  switch (k) {
    case 'skir':
      /* Plänkler weichen jedem Nahkampf aus und ziehen sich hinter die eigene Linie zurück */
      if (th && !u.pin && gapAB(u, th) < 16) {
        const p = toCamp(12);
        return { x: p.x, y: behind(u, p.y, 6, us) };
      }
      return g;
    case 'shoot': {
      if (th && !u.pin && gapAB(u, th) < 8) return toCamp(8);
      const y = behind(u, g.y, 6, us);
      if (Math.abs(y - g.y) < 0.5) return g;
      const p = { x: u.x + (g.x - u.x) * 0.5, y };
      return arrive(u, p, 2);
    }
    case 'siege': {
      const y = behind(u, g.y, 15, us);
      if (Math.abs(y - g.y) < 0.5) return g;
      const p = { x: u.x, y };
      return arrive(u, p, 2);
    }
    case 'heil': {
      /* zum am schwersten verwundeten Freund, dort hinter der Front bleiben */
      if (th && !u.pin && gapAB(u, th) < 8) return toCamp(8);
      const w = al.filter(o => o.hp < o.max * 0.9 && !UB(o).king).sort((a, b) => a.hp / a.max - b.hp / b.max)[0],
        f = w || al.filter(o => meleeKind(kindOf(o))).sort((a, b) => dist(u, a) - dist(u, b))[0];
      if (!f) return g;
      const y = behind(u, f.y + (u.side ? -6 : 6), 4, us),
        p = { x: f.x, y };
      return arrive(u, p, 3);
    }
    case 'wall': {
      /* Schildwall stellt sich vor die eigenen Schützen, solange kein Feind nah ist */
      const sh = al.filter(o => isRanged(o.t) && roleOf(o) !== 'siege');
      if (!sh.length || (th && gapAB(u, th) < 25)) return th && gapAB(u, th) < 25 ? th : g;
      const cx = sh.reduce((a, o) => a + o.x, 0) / sh.length,
        cy = sh.reduce((a, o) => a + o.y, 0) / sh.length,
        L = Math.hypot(g.x - cx, g.y - cy) || 1,
        p = { x: cx + ((g.x - cx) / L) * 9, y: cy + ((g.y - cy) / L) * 9 };
      return arrive(u, p, 3);
    }
    case 'pike': {
      /* sich der Reiterei in den Weg stellen: zwischen sie und den bedrohten Freund */
      if (roleOf(g) !== 'cav' || g.pin) return g;
      const f = al.filter(o => !U[o.t].pike).sort((a, b) => dist(g, a) - dist(g, b))[0];
      if (!f || dist(u, g) < 14) return g;
      return { x: f.x + (g.x - f.x) * 0.35, y: f.y + (g.y - f.y) * 0.35 };
    }
    case 'mon':
      return g;
    default: {
      if (!meleeKind(k)) return g;
      /* Umfassung: seitlich am Ende der feindlichen Linie vorbei, dann einschwenken */
      const of = outflank(u, foesA);
      if (of && !u.pin) {
        const p = { x: of.o.x + of.sd * (of.o.r * 0.5 + u.w * 0.5 + 2), y: of.o.y };
        if (dist(u, of.o) > of.o.r + u.r + 4) return p;
        return of.o;
      }
      return g;
    }
  }
}
/* Geschlossen vorrücken: Linien laufen dem Nachbarn nicht davon (bis Feindkontakt) */
/* Umfassung möglich? Das Regiment steht seitlich über das Ende der feindlichen Linie hinaus */
function outflank(u, foesA) {
  const e = foesA.filter(
    o => o.hp > 0 && !U[o.t].king && !o.flee && !isRanged(o.t) && dist(u, o) < 70
  );
  if (e.length < 2) return null;
  const L = e.reduce((a, o) => (o.x - o.r * 0.5 < a.x - a.r * 0.5 ? o : a)),
    R = e.reduce((a, o) => (o.x + o.r * 0.5 > a.x + a.r * 0.5 ? o : a));
  /* Schlachtlinie (23-lines.js, LINEX.wrap): erst umfassen, wenn der Flügelmann des Gegners schon im Nahkampf
     gebunden ist – vorher rückt der überstehende Flügel mit der Linie vor */
  const held = o => !LINEX.on || !LINEX.wrap || (CTX.us || []).some(a => a.side !== o.side && a.hp > 0 && !UB(a).king && gapAB(a, o) <= 1.5);
  if (u.x - u.w * 0.3 > R.x + R.r * 0.5 && held(R)) return { o: R, sd: 1 };
  if (u.x + u.w * 0.3 < L.x - L.r * 0.5 && held(L)) return { o: L, sd: -1 };
  return null;
}
function cohesion(u, foesA) {
  const k = kindOf(u);
  /* Reiterei (22-reiter.js): Tempo der Front beim Vorrücken, voll beim Ansturm */
  const rv = rtTempo(u);
  if (rv != null) return rv;
  /* Reiterei am Flügel ohne Feindsicht: im Schritt der Front, etwas voraus */
  if (u.wingT > CTX.t) {
    const f = frontY(u.side, CTX.us || []);
    if (f == null) return 1;
    const ahead = u.side ? u.y - f : f - u.y;
    return ahead > 3 ? 0.3 : ahead > 0 ? 0.6 : 1;
  }
  if (!meleeKind(k) || k === 'mon' || u.flee) return 1;
  /* Gelegenheit zur Umfassung: erst jetzt aus der Linie lösen und Tempo machen */
  if (outflank(u, foesA)) return 1.15;
  if (foesA.some(o => o.hp > 0 && !U[o.t].king && gapAB(u, o) <= 12)) return 1;
  const nb = (CTX.us || []).filter(
    o =>
      o !== u &&
      o.side === u.side &&
      o.hp > 0 &&
      !o.flee &&
      !U[o.t].king &&
      meleeKind(kindOf(o)) &&
      dist(u, o) <= 30
  );
  if (!nb.length) return 1;
  const prog = o => (u.side ? o.y : -o.y),
    ahead = prog(u) - nb.reduce((a, o) => a + prog(o), 0) / nb.length;
  const slow = Math.min(...nb.map(o => (o.spd || 1) * spF(o))) / Math.max(0.1, (u.spd || 1) * spF(u));
  /* Nachzügler holen auf (23-lines) */
  if (ahead < -4) return laneCatch(ahead);
  /* Kampflinie halten: wer vorn liegt, wartet; die Linie rückt im Tempo des Langsamsten vor */
  if (!MVX.coh) return Math.max(0.25, Math.min(1, slow, ahead > 4 ? 0.4 : 1));
  return Math.max(0.2, Math.min(1, slow, ahead > 4 ? 0.25 : ahead > 1.5 ? 0.6 : 1));
}

/* Ziel für ein Regiment mit Befehl; null = kein (gültiger) Befehl */
function taskGoal(u, foesA) {
  const T = u.task;
  if (!T || CTX.t < T.at) return preGoal(u);
  const g = foesA.find(o => o.id === T.tid);
  if (!g) {
    u.tkLast = T;
    u.task = null;
    return preGoal(u);
  }
  /* Halten mit Nachlauf: wer einmal angreift, bleibt 3 s dabei – kein Stop-and-go an der 18-Schritt-Grenze */
  const close = foesA.filter(o => !U[o.t].king && dist(u, o) <= 18 + (o.r || 0) + (u.r || 0));
  if (close.length) {
    u.engT = CTX.t + 3;
    u.engId = close[0].id;
  }
  const eng = !close.length && u.engT > CTX.t ? foesA.find(o => o.id === u.engId) : null;
  u.lurk = false;
  if (T.k === 'prey') {
    /* Beute alle 2 s neu wählen; frische Blöcke nicht anrennen, sondern lauern */
    const vis = foesA.filter(o => !U[o.t].king && CTX.V[u.side].has(o.id));
    if (CTX.t >= (u.pT || 0) && vis.length) {
      T.tid = bestPrey(u, vis, CTX.us || []).id;
      u.pT = CTX.t + 2;
    }
    const p = foesA.find(o => o.id === T.tid) || g,
      th = cavThreat(u, foesA);
    if (th) return th;
    if (ripe(p, CTX.us || [])) return p;
    const hit = lurkStrike(u, p, vis);
    if (hit) return hit;
    u.lurk = true;
    return lurkPt(u, p);
  }
  /* Reiterei (22-reiter.js): im Schritt der Front vorrücken, dann Ansturm – Keil frontal, leichte über den Flügel */
  if ((T.k === 'hunt' || T.k === 'flank' || T.k === 'brk' || T.k === 'wing') && rtStyle(u)) {
    const rg = rtGoal(u, foesA);
    if (rg) return rg;
    return wingPt(u) || g;
  }
  if (T.k === 'flank' && roleOf(u) === 'cav') {
    /* Reiterei wartet, bis das Ziel im Nahkampf gebunden ist – dann in Flanke oder Rücken */
    const th = cavThreat(u, foesA);
    if (th) return th;
    if (!g.pin && !ripe(g, CTX.us || []) && dist(u, g) > 18) {
      const hit = lurkStrike(u, g, foesA.filter(o => CTX.V[u.side].has(o.id)));
      if (hit) return hit;
      u.lurk = true;
      return lurkPt(u, g);
    }
  }
  if (T.k === 'hold') return close.length ? close[0] : eng || holdFree(u, T, g) || STAY;
  if (T.k === 'wait')
    return close.length ? close[0] : eng || (strengthOf(CTX.us || [], 1 - u.side) < 0.75 ? g : holdFree(u, T, g) || STAY);
  if (T.k === 'kite') {
    /* Abstand halten: vor Nahkämpfern zum eigenen Lager zurückweichen */
    const m = foesA.find(o => !isRanged(o.t) && !U[o.t].king && dist(u, o) <= 22);
    /* keine Gefahr: bis knapp in Schussweite an das Ziel heran, dann stehen und schießen */
    if (!m) return dist(u, g) > (U[u.t].rng || U[u.t].line || 3) * 10 * 0.9 ? g : STAY;
    const camp = (CTX.us || []).find(o => o.side === u.side && U[o.t].king);
    const ax = camp ? camp.x - u.x : u.x - m.x,
      ay = camp ? camp.y - u.y : u.y - m.y,
      L = Math.hypot(ax, ay) || 1;
    return { x: u.x + (ax / L) * 10, y: u.y + (ay / L) * 10 };
  }
  if (T.k === 'flank' && g.fa != null && dist(u, g) > 16) {
    /* seitlich an das Ziel heran: Punkt 18 Schritt neben seiner Front */
    const nx = -Math.sin(g.fa),
      ny = Math.cos(g.fa),
      sd = Math.sign((u.x - g.x) * nx + (u.y - g.y) * ny) || 1;
    return {
      x: Math.max(4, Math.min(GW - 4, g.x + nx * sd * 18)),
      y: Math.max(4, Math.min(GH - 4, g.y + ny * sd * 18))
    };
  }
  return kindGoal(u, g, foesA);
}

/* Halten heißt nicht zusehen: Wer hält oder abwartet, greift ein, sobald ein Nachbar im Nahkampf steht
   (Ziel: dessen Gegner) oder der Feind HOLD_T Sekunden lang nicht gekommen ist (Ziel: das befohlene). */
const HOLD_T = 18,
  HOLD_R = 26;
function holdFree(u, T, g) {
  const us = CTX.us || [],
    ally = us.find(o => o.side === u.side && o.id !== u.id && o.hp > 0 && !U[o.t].king && o.pin && dist(u, o) <= HOLD_R);
  if (ally) {
    const foe = us.filter(o => o.side !== u.side && o.hp > 0 && !U[o.t].king && CTX.V[u.side].has(o.id)).sort((a, b) => dist(ally, a) - dist(ally, b))[0];
    if (foe) return foe;
  }
  return CTX.t - (T.t0 == null ? T.at : T.t0) > HOLD_T ? g : null;
}
/* Wendepunkte des Plans fürs Kampflog und die Auswertung: erster Flankenangriff, der steht */
function planWatch(us, s, ev) {
  const C = CTX.cmd[s];
  if (!C.had || C.log.flank != null) return;
  const f = us.find(o => o.side === s && o.hp > 0 && o.task && (o.task.k === 'flank' || o.task.k === 'wing' || o.task.k === 'hunt') && o.pin);
  if (!f) return;
  C.log.flank = CTX.t;
  if (ev) ev.push({ k: 'plan', side: s, w: 'flank', a: [f.x, f.y], b: [f.x, f.y] });
}
/* Auswertung des Plans einer Seite (für das Ergebnis-Fenster): wie viele Regimenter einen Befehl bekamen,
   wie viele davon gekämpft haben (Schaden ausgeteilt), wann die Flanke stand, ob der General fiel */
function planReport(us, s) {
  const C = CTX.cmd && CTX.cmd[s];
  if (!C || !C.had) return null;
  const own = us.filter(o => o.side === s && !U[o.t].king && !o.sg),
    led = own.filter(o => o.task || o.ledF);
  return {
    form: (CTX.form && CTX.form[s]) || 'linie',
    n: own.length,
    led: led.length,
    done: led.filter(o => (o.dmgD || 0) > 0).length,
    flank: C.log.flank == null ? null : +(C.log.flank - (C.log.t0 || 0)).toFixed(0),
    gen: C.log.genT == null ? null : +C.log.genT.toFixed(0)
  };
}

/* Vor dem ersten Befehl: was die Strategie bis zur Feindsichtung vorsieht (null = vorrücken) */
function preGoal(u) {
  if (!CTX.cmd || !CTX.cmd[u.side].gen) return null;
  const st = (CTX.form && CTX.form[u.side]) || 'linie',
    r = roleOf(u),
    melee = r === 'line' || r === 'pike' || r === 'mon';
  /* Abwartende Pläne halten nur, solange es etwas abzuwarten gibt: sieht das Heer 12 s lang keinen
     Feind, rückt es vor (Florens, 9.12.: Regimenter standen in „Fester Stellung“ bis zum Ende, Feind unsichtbar) */
  const blind = CTX.V && CTX.V[u.side] && !(CTX.us || []).some(o => o.hp > 0 && o.side !== u.side && CTX.V[u.side].has(o.id));
  if (!blind) CTX.sahT = CTX.sahT || [0, 0], (CTX.sahT[u.side] = CTX.t);
  if (blind && CTX.t - ((CTX.sahT && CTX.sahT[u.side]) || 0) >= 12) return null;
  if (st === 'stellung') return STAY;
  if (st === 'amboss' && melee) return STAY;
  if (st === 'zermuerben' && (melee || r === 'shoot')) return STAY;
  return null;
}
/* Ohne Befehl: Ziel nur alle 2,5 s neu wählen – der nächste sichtbare Feind, sonst das zuletzt gewählte */
function selfGoal(u, foes, foesA) {
  if (CTX.t < (u.aT || 0)) {
    const g = foesA.find(o => o.id === u.aG);
    if (g) return kindGoal(u, g, foesA);
  }
  u.aT = CTX.t + 2.5;
  u.lurk = false;
  /* auch ohne Befehl nach Art kämpfen: Jäger hetzen Beute, Reiterei lauert auf gebundene Gegner */
  const r = roleOf(u);
  if (LURK.wing && !foes.length && (isHunter(u) || r === 'cav')) return wingPt(u);
  if (foes.length && rtStyle(u)) {
    const rg = rtGoal(u, foesA);
    if (rg) {
      u.aT = CTX.t + 0.5;
      u.aG = null;
      return rg;
    }
  }
  if (foes.length && (isHunter(u) || r === 'cav')) {
    const th = cavThreat(u, foesA);
    if (th) {
      u.aT = CTX.t + 0.5;
      return th;
    }
    const p = isHunter(u)
      ? bestPrey(u, foes, CTX.us || [])
      : foes.filter(f => !U[f.t].pike).sort((a, b) => dist(u, a) - dist(u, b))[0];
    if (p && ripe(p, CTX.us || [])) {
      u.aG = p.id;
      return p;
    }
    const hit = lurkStrike(u, p, foes);
    if (hit) {
      u.aG = hit.id;
      return hit;
    }
    u.aT = CTX.t + 1;
    u.aG = null;
    u.lurk = true;
    return lurkPt(u, p || foes[0]);
  }
  const g = kindTarget(u, foes, CTX.us || []);
  u.aG = g ? g.id : null;
  return kindGoal(u, g, foesA);
}
const taskName = o =>
  rtName(o) ||
  (o.lurk
    ? TASKN.lurk
    : o.task && CTX.t >= o.task.at
      ? TASKN[o.task.k]
      : CTX.cmd && !o.inCmd
        ? TASKN.self
        : '');
