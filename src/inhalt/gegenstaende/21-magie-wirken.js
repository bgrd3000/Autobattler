/* Autobattler · Magie in der Schlacht (Regeln und Gegenstände: 18-magie.js, Doc claude/magie-reiter.md).
   Ein Magier (Charakter der Klasse Magier oder Regiment mit Rolle Magier) trägt Spruchrolle oder Bannstein auf dem Platz
   „Zauber“. In der Schlacht (Hülle um turnFx):
   · Spruch: frühestens nach MAGIE.start s, sobald ein Ziel da ist; so oft wie die Güte des Arkans erlaubt (MAGIE.wurf), mit Pause MAGIE.pause.
   · Bannstein: nach MAGIE.ruf s erscheint das Wesen neben dem Magier und kämpft bis zum Ende der Schlacht.
   Trägt ein Charakter den Gegenstand, wirkt er nur, solange der Charakter lebt (chHP), wie die Tränke.
   Wirkungen je Element: MGFX; Meistersprüche: frühere Kräuter-Zauber über ZB (21-zauber.js), neue in MZB.
   Bild auf dem Feld: Ereignis „zaub“ mit z = Effekt aus KZFX (41-gfx-kraeuter.js, ergänzt in 42-magie.js). */

/* Magie-Gegenstände eines Regiments aus der Armee (Regiment selbst, dann sein Charakter) → Liste für die Schlacht */
function mgVon(u) {
  const L = [];
  const add = (e, ch) => {
    const R = e && RELI[e.r];
    if (R && R.mag) L.push(Object.assign({}, R.mag, { n: R.n, ch, left: R.mag.x, cdT: 0 }));
  };
  add(u && u.eq && u.eq.m, false);
  add(u && u.ch && u.ch.eq && u.ch.eq.m, true);
  return L.length ? L : null;
}

/* Effekt auf dem Feld je Kern (KZFX-Schlüssel) */
const MGBILD = { f: 'sturmfeuer', i: 'eissturm', b: 'geist', r: 'steinhagel', d: 'leere', l: 'licht', z: 'blitz', y: 'mgHeil', x: 'tod', g: 'geist', t: 'tiefe', v: 'leere', c: 'mgEile', a: 'mgBlut' };

/* Wirkung je Element auf ein Ziel o (v = Stärke, u = Zauberer, us = alle) */
const MGFX = {
  brand: (o, v) => ((o.burnT = Math.max(o.burnT || 0, 3)), (o.burnV = Math.max(o.burnV || 0, Math.max(1, Math.round(v / 3))))),
  frost: o => (o.frz = Math.max(o.frz || 0, CTX.t + 2)),
  weit: () => {},
  fessel: o => (o.root = Math.max(o.root || 0, CTX.t + 3)),
  furcht: (o, v, u, us) => morTest(o, us, 'fear', 0),
  blend: o => ((o.feV = Math.max(o.feT > CTX.t ? o.feV || 0 : 0, 0.3)), (o.feT = CTX.t + 4)),
  kette: () => {},
  heil: (o, v, u, us, ev) => {
    const h = Math.min(o.max - o.hp, (o.max * mgHeil(v)) / 100);
    if (h <= 0) return;
    o.hp += h;
    ev.push({ k: 'heal', a: [u.x, u.y], b: [o.x, o.y], id: u.id, tid: o.id, side: u.side, n: u.t, v: Math.round(h) });
  },
  fluch: (o, v, u) => ((o.plT = CTX.t + 6), (o.plV = Math.max(1, Math.round(v / 4))), (o.plS = u)),
  spuk: (o, v, u, us) => morTest(o, us, 'fear', 1 + Math.round(v / 10)),
  sog: o => (o.root = Math.max(o.root || 0, CTX.t + 2)),
  bann: o => {
    if (o.B) (o.B = undefined), (o.ess = '');
    o.feV = Math.max(o.feT > CTX.t ? o.feV || 0 : 0, 0.25);
    o.feT = CTX.t + 6;
  },
  eile: o => {
    if (!o.spd || o.hasteT > CTX.t) return;
    o.hasteT = CTX.t + 6;
    o.spd0 = o.spd;
    o.spd *= 1.3;
  },
  rausch: (o, v) => ((o.rageV = Math.max(o.rageT > CTX.t ? o.rageV || 0 : 0, Math.max(1, Math.round(v / 5)))), (o.rageT = CTX.t + 8))
};

/* Helfer: Feinde/Eigene (ohne Lager) im Umkreis r um p */
const mgFeinde = (u, us, p, r) => us.filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, p) <= r);
const mgEigene = (u, us, p, r) => us.filter(o => o.hp > 0 && o.side === u.side && !UB(o).king && dist(o, p) <= r);
const mgNah = (u, L) => L.sort((p, q) => dist(p, u) - dist(q, u))[0];
/* Blitz: von Getroffenem zu Getroffenem auf n weitere Feinde */
function mgKette(u, us, hl, n) {
  let last = hl[hl.length - 1];
  for (let k = 0; k < n && last; k++) {
    const o = mgNah(last, mgFeinde(u, us, last, 15).filter(o => !hl.includes(o)));
    if (!o) break;
    hl.push(o);
    last = o;
  }
}
/* Ereignis für Wiedergabe und Bericht */
function mgEv(u, ev, M, tg, hl, v, z) {
  ev.push({ k: 'zaub', a: [tg.x, tg.y], b: [tg.x, tg.y], id: u.id, tid: tg.id, side: u.side, n: u.t, nm: M.n, z, v, area: hl.map(o => [o.x, o.y, v]) });
}

/* Gewöhnlicher Spruch: Kern, Beiwirkung, Größe (18-magie.js mgTeile) → gewirkt? */
function mgSpruch(u, us, ev, M) {
  const K = MKERN[M.kern],
    Bw = M.bei ? MKERN[M.bei] : null,
    weit = (M.kern === 'b' ? 1.4 : 1) * (M.bei === 'b' ? 1.4 : 1),
    r = MAGIE.radius[Math.min(5, M.gr) - 1] * weit,
    v = M.v,
    vb = v * MAGIE.bei;
  let tg, hl;
  if (K.ziel === 'feind') {
    tg = mgNah(u, mgFeinde(u, us, u, MAGIE.reich * (M.kern === 'b' ? 1.2 : 1)));
    if (!tg) return false;
    hl = M.gr === 1 ? [tg] : mgFeinde(u, us, tg, r);
    if (M.kern === 'z') mgKette(u, us, hl, 2);
    if (M.bei === 'z') mgKette(u, us, hl, 1);
  } else {
    const L = mgEigene(u, us, u, M.gr === 1 ? MAGIE.reich : Math.max(6, r));
    /* Heilen erst, wenn jemand verwundet ist; Eile und Blut erst, wenn ein Feind nahe ist */
    if (M.kern === 'y') {
      const w = L.filter(o => o.hp < o.max * 0.7).sort((p, q) => p.hp / p.max - q.hp / q.max);
      if (!w.length) return false;
      hl = M.gr === 1 ? [w[0]] : L;
    } else {
      if (!mgFeinde(u, us, u, 40).length) return false;
      hl = M.gr === 1 ? [mgNah(u, L) || u] : L;
    }
    tg = hl[0] || u;
  }
  const dmg = Math.round(v * K.dmg * (M.gr === 1 ? MAGIE.pfeil : 1));
  hl.forEach(o => {
    if (dmg) hurt(o, dmg, us, u);
    if (o.hp > 0 && !(K.ziel === 'feind' && UB(o).imm)) MGFX[K.fx](o, v, u, us, ev);
  });
  if (K.fx === 'rausch') u.hp = Math.max(1, u.hp - u.max * 0.05);
  /* Beiwirkung: gleiche Seite → dieselben Ziele; andere Seite → beim Zauberer */
  if (Bw && Bw.fx !== 'weit' && Bw.fx !== 'kette') {
    const gl = Bw.ziel === K.ziel ? hl : Bw.ziel === 'eigen' ? mgEigene(u, us, u, 6) : mgFeinde(u, us, u, 8);
    const bd = Math.round(vb * Bw.dmg);
    gl.forEach(o => {
      if (bd && Bw.ziel === 'feind') hurt(o, bd, us, u);
      if (o.hp > 0 && !(Bw.ziel === 'feind' && UB(o).imm)) MGFX[Bw.fx](o, vb, u, us, ev);
    });
    if (Bw.fx === 'rausch') u.hp = Math.max(1, u.hp - u.max * 0.05);
  }
  mgEv(u, ev, M, tg, hl, dmg, MGBILD[M.kern]);
  return true;
}

/* Meistersprüche mit eigener Wirkung (Schlüssel wie MEISTER, 18-magie.js) */
const MZB = {
  /* Schattenfeuer (bis 11.12. Trank der Dunkelheit): Kugel aus schwarzem Feuer, Umkreis 5 */
  fdd: (u, us, ev, M) => {
    const tg = mgNah(u, mgFeinde(u, us, u, 30));
    if (!tg) return false;
    const hl = mgFeinde(u, us, tg, 5);
    hl.forEach(o => hurt(o, M.v, us, u));
    mgEv(u, ev, M, tg, hl, M.v, 'hoellenfeuer');
    return true;
  },
  /* Wurzelgriff: alles im Umkreis 10 um das erste Ziel steckt 4 s fest, auch eigene */
  rry: (u, us, ev, M) => {
    const tg = mgNah(u, mgFeinde(u, us, u, MAGIE.reich));
    if (!tg) return false;
    const hl = us.filter(o => o.hp > 0 && !UB(o).king && dist(o, tg) <= 10 && !UB(o).fly);
    hl.forEach(o => (o.root = Math.max(o.root || 0, CTX.t + 4)));
    mgEv(u, ev, M, tg, hl, 0, 'lava');
    return true;
  },
  /* Umkehr: der nächste Feind tauscht den Platz mit dem fernsten Regiment seiner Seite */
  bvc: (u, us, ev, M) => {
    const F = mgFeinde(u, us, u, 200),
      a = mgNah(u, F.filter(o => dist(o, u) <= 40));
    if (!a) return false;
    const b = F.filter(o => o !== a).sort((p, q) => dist(q, u) - dist(p, u))[0];
    if (!b) return false;
    const [ax, ay] = [a.x, a.y];
    Object.assign(a, { x: b.x, y: b.y, tx: undefined, ty: undefined });
    Object.assign(b, { x: ax, y: ay, tx: undefined, ty: undefined });
    mgEv(u, ev, M, a, [a, b], 0, 'leere');
    return true;
  },
  /* Vergessen: das stärkste Feindregiment in 40 Schritt steht still */
  gv: (u, us, ev, M) => {
    const tg = mgFeinde(u, us, u, 40).sort((p, q) => q.hp - p.hp)[0];
    if (!tg) return false;
    tg.frz = Math.max(tg.frz || 0, CTX.t + Math.min(8, 3 + Math.round(M.v / 10)));
    mgEv(u, ev, M, tg, [tg], 0, 'geist');
    return true;
  },
  /* Totenglocke: ein eigenes Regiment in 15 Schritt kämpft doppelt und fällt danach (nicht der Zauberer selbst, kein Lager) */
  xca: (u, us, ev, M) => {
    if (!mgFeinde(u, us, u, 25).length) return false;
    const o = mgNah(u, mgEigene(u, us, u, 15).filter(o => o !== u && !o.mgTod && o.atk > 0));
    if (!o) return false;
    const d = Math.min(20, 8 + Math.round(M.v / 3));
    o.rageV = Math.max(o.rageT > CTX.t ? o.rageV || 0 : 0, Math.round(o.atk));
    o.rageT = CTX.t + d;
    o.mgTod = CTX.t + d;
    mgEv(u, ev, M, o, [o], 0, 'tod');
    return true;
  },
  /* Bluteid: Zauberer und das am schwersten verwundete eigene Regiment in 20 Schritt teilen 15 s jeden Schaden */
  yaa: (u, us, ev, M) => {
    const o = mgEigene(u, us, u, 20)
      .filter(o => o !== u && o.hp < o.max * 0.8)
      .sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
    if (!o) return false;
    u.mgEid = o;
    o.mgEid = u;
    u.mgEidT = o.mgEidT = CTX.t + 15;
    mgEv(u, ev, M, o, [u, o], 0, 'mgBlut');
    return true;
  },
  /* Spiegelheer: Spiegelbilder der drei nächsten Feinde in 40 Schritt kämpfen eine Weile für den Zauberer, dann zerspringen sie */
  ilgg: (u, us, ev, M) => {
    const F = mgFeinde(u, us, u, 40)
      .filter(o => U[o.t] && !o.mgEnde)
      .sort((p, q) => dist(p, u) - dist(q, u))
      .slice(0, 3);
    if (!F.length) return false;
    const ende = CTX.t + mgSpiegelS(M.v),
      neu = F.map((o, i) => {
        const a = { uid: null, t: o.t, s: 1, b: zero(), f: 0, el: '', q: 0, pos: { x: u.x + (i - 1) * 5, y: u.y + (u.side ? -4 : 4) } };
        const b = bu(a, u.side);
        Object.assign(b, { x: a.pos.x, y: a.pos.y, mgRuf: 1, mgEnde: ende, ord: 'auto' });
        b.hp = Math.max(1, Math.round(b.max * MAGIE.spiegel));
        us.push(b);
        return b;
      });
    mgEv(u, ev, M, neu[0], neu, 0, 'mgRuf');
    return true;
  },
  /* Ruf der Toten: Gefallene beider Seiten in 60 Schritt schlagen je einmal auf den nächsten Feind des Zauberers */
  xxgg: (u, us, ev, M) => {
    const tote = us.filter(o => o.hp <= 0 && !UB(o).king && dist(o, u) <= 60).slice(0, 12),
      v = mgTotS(M.v),
      hl = [];
    for (const o of tote) {
      const tg = mgNah(o, mgFeinde(u, us, o, 15));
      if (!tg) continue;
      hurt(tg, v, us, u);
      hl.push(tg);
    }
    if (!hl.length) return false;
    mgEv(u, ev, M, hl[0], hl, v, 'tod');
    return true;
  }
};

/* Früherer Kräuter-Zauber (ZB, 21-zauber.js): dort zählen u.use und die Würfe des Tranks – kurz die eigenen einsetzen */
function mgKz(u, us, ev, M) {
  const k = MEISTER[M.k].kz,
    keep = { use: u.use, useN: u.useN, useU: u.useU, useCd: u.useCd, gu: u.gu };
  Object.assign(u, { use: { use: k, v: M.v, n: M.n, x: 99 }, useN: 99, useU: 0, useCd: 0, gu: u.mgGu });
  let ok = false;
  try {
    ok = !!(ZB[k] && ZB[k](u, us, ev, M.v));
  } finally {
    u.mgGu = u.gu;
    Object.assign(u, keep);
  }
  return ok;
}

/* Bannstein: das Wesen erscheint neben dem Magier (eine Schlacht lang) */
function mgRuf(u, us, ev, M) {
  if (CTX.t < MAGIE.ruf || !U[M.t]) return false;
  /* wie mk (30-state.js), aber ohne S.uid zu verbrauchen: das Wesen gehört nur zu dieser Schlacht */
  const a = { uid: null, t: M.t, s: 1, b: zero(), f: 0, el: U[M.t].el || '', q: M.v, pos: { x: u.x + (u.side ? -1 : 1) * 4, y: u.y + (u.side ? -3 : 3) } };
  const o = bu(a, u.side);
  Object.assign(o, { x: a.pos.x, y: a.pos.y, mgRuf: 1, ord: 'auto' });
  us.push(o);
  ev.push({ k: 'zaub', a: [o.x, o.y], b: [o.x, o.y], id: u.id, tid: o.id, side: u.side, n: u.t, nm: M.n.replace(/^Bannstein: /, ''), z: 'mgRuf', v: 0, area: [] });
  return true;
}

/* einen Magie-Gegenstand wirken, wenn er dran ist */
function mgWirk(u, us, ev, M) {
  if (M.left <= 0 || CTX.t < Math.max(MAGIE.start, M.cdT) || (M.ch && !(u.chHP > 0))) return;
  const ok = M.art === 'wesen' ? mgRuf(u, us, ev, M) : M.art === 'meister' ? (MZB[M.k] ? MZB[M.k](u, us, ev, M) : mgKz(u, us, ev, M)) : mgSpruch(u, us, ev, M);
  if (!ok) return;
  M.left--;
  M.cdT = CTX.t + MAGIE.pause(M);
  /* Schlachtbericht: wie oft gewirkt */
  u.mgN = (u.mgN || 0) + 1;
}

{
  /* Magie-Gegenstände mit in die Schlacht nehmen */
  bu = huelle('bu', bu, function (weiter, u, side, bn) {
    const b = weiter(u, side, bn),
      L = u && mgVon(u);
    if (L) b.mags = L;
    return b;
  });
  /* je Zug: Totenglocke läuft ab, dann wirken */
  turnFx = huelle('turnFx', turnFx, function (weiter, u, us, ev) {
    weiter(u, us, ev);
    if (!CTX || u.hp <= 0) return;
    /* Spiegelbild: Zeit um – es zerspringt */
    if (u.mgEnde && CTX.t >= u.mgEnde) {
      u.mgEnde = 0;
      hurt(u, u.hp + 1, us);
      return;
    }
    if (u.mgTod && CTX.t >= u.mgTod) {
      u.mgTod = 0;
      hurt(u, u.hp + 1, us);
      return;
    }
    if (u.mags) for (const M of u.mags) mgWirk(u, us, ev, M);
  });
  /* Bluteid: Schaden je zur Hälfte auf beide */
  hurt = huelle('hurt', hurt, function (weiter, t, v, us, src) {
    const p = CTX && v > 0 && t.mgEid && t.mgEidT > CTX.t && t.mgEid.hp > 0 && !t.mgEidIn ? t.mgEid : null;
    if (!p) return weiter(t, v, us, src);
    t.mgEidIn = p.mgEidIn = 1;
    try {
      weiter(p, v / 2, us, src);
      return weiter(t, v / 2, us, src);
    } finally {
      t.mgEidIn = p.mgEidIn = 0;
    }
  });
}
