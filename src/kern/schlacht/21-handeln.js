/* Autobattler · Teil von 21-combat.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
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
    const near = us.some(o => o.hp > 0 && o.side !== u.side && gapAB(o, u) <= MORALQ.rallyR);
    if (t >= u.rT) {
      u.rT = t + 2;
      const bnr =
        (us.some(a => a.hp > 0 && a.side === u.side && UB(a).banner && gapAB(a, u) <= 15) ? 2 : 0) +
        (us.some(a => a.hp > 0 && a.side === u.side && a.ch && CHR[a.ch] && CHR[a.ch].gen && gapAB(a, u) <= 15) || chainMor(u, us) ? MORALQ.rallyFhr : 0);
      if (!near && d6() + d6() <= u.ld - 1 + bnr) {
        u.flee = 0;
        CTX.mzR = CTX.mzR || [0, 0];
        CTX.mzR[u.side]++;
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
      /* nur Messwerkzeug (SNAPDBG): wo das Stehenbleiben herkommt */
      if (typeof SNAPDBG !== 'undefined' && SNAPDBG) u.why = String(new Error().stack).split('\n')[2].replace(/^.*?:(\d+):\d+\)?$/, '$1');
      u.stl += DT;
      restFace(u, foes); /* stehend wieder zum Feind bzw. zur Front ausrichten (23-lines.js) */
      /* Schwung geht beim Anhalten nicht ganz verloren: kurzes Stocken, kein Anfahren aus dem Stand */
      u.acc = u.stl > 1.5 ? 0 : (u.acc || 0) * 0.5;
      if (u.stl > 3) u.run = 0;
    };
  const inC = B.nomelee || B.king ? [] : foesA.filter(o => gap(o) <= nahR(u, o) && flyEngage(u, o));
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
  /* Wehrgang: Schützen auf der Plattform schießen nebenbei (21-wehrgang.js) */
  actWehr(A);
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
          /* Kugelbahn (21-kollision.js): Ziel und alles dahinter, Schaden nach der Strecke durch jeden Block */
          e = B.thru && KOLL.kugel ? kugelSchuss(u, us, tt, foes, LR, rFall(gap(tt), LR), shoot) : shoot(tt, 1, rFall(gap(tt), LR));
        if (B.thru && !KOLL.kugel) {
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
    /* Reichweite 1,2 Schritt, Piken nach vorn weiter (nahR, 21-kollision.js) */
    const reach = foes.filter(o => gap(o) <= nahR(u, o) && flyEngage(u, o));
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
      stuck = bewColHold(u) && !foesA.some(o => gapAB(u, o) <= (BEWX.furtFest ? BEWX.kolFeind : 8)),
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
