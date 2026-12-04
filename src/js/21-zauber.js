/* Autobattler · Zauber der Kräuter-Rezepte in der Schlacht (Daten und Wahl: 17-kraeuter.js).
   Der Held eines Regiments wirkt den Zauber seines Tranks, sobald die Bedingung erfüllt ist; useIt (21-combat.js) zählt die
   Würfe (use.x) und hält die Pause dazwischen (KZ.cd). Aufruf aus actTurn (21-combat.js) über zbCast. */

/* nächster Feind (ohne Lager) in Reichweite r */
const zbZiel = (u, us, r) =>
  us
    .filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, u) <= r)
    .sort((p, q) => dist(p, u) - dist(q, u))[0];
/* Feinde im Umkreis r um einen Punkt */
const zbUm = (u, us, p, r) => us.filter(o => o.hp > 0 && o.side !== u.side && !UB(o).king && dist(o, p) <= r);
/* eigene im Umkreis r */
const zbEigene = (u, us, r) => us.filter(o => o.hp > 0 && o.side === u.side && !UB(o).king && (o === u || dist(o, u) <= r));
/* Ereignis für Wiedergabe und Bericht: Ring am Ziel, Zahlen über den Getroffenen */
function zbEv(u, ev, tg, hl, v) {
  ev.push({ k: 'zaub', a: [tg.x, tg.y], b: [tg.x, tg.y], id: u.id, tid: tg.id, side: u.side, n: u.t, nm: u.use.n, z: u.use.use, v, area: v ? hl.map(o => [o.x, o.y, v]) : [] });
}
/* Schaden an allen Getroffenen, dazu eine Wirkung je Ziel */
function zbTreffer(u, us, ev, tg, hl, v, fx) {
  useIt(u, () => {
    hl.forEach(o => {
      if (v) hurt(o, v, us, u);
      /* Unberührbar (Fähigkeit imm) schützt vor den Zuständen, nicht vor dem Schaden */
      if (fx && o.hp > 0 && !UB(o).imm) fx(o);
    });
    zbEv(u, ev, tg, hl, v);
  });
  return true;
}
/* Flächenzauber auf das erste Ziel in Reichweite R: Umkreis r, Schaden v, Wirkung fx */
const zbFlaeche = (R, r, dmg, fx) => (u, us, ev, v) => {
  const tg = zbZiel(u, us, R);
  return tg ? zbTreffer(u, us, ev, tg, zbUm(u, us, tg, r), dmg ? v : 0, fx && (o => fx(o, v, u))) : false;
};

const ZB = {
  licht: zbFlaeche(30, 6, true, o => ((o.feV = Math.max(o.feT > CTX.t ? o.feV || 0 : 0, 0.3)), (o.feT = CTX.t + 4))),
  blitz: (u, us, ev, v) => {
    const tg = zbZiel(u, us, 30);
    if (!tg) return false;
    const hl = [tg];
    let last = tg;
    for (let k = 0; k < 4; k++) {
      const o = zbUm(u, us, last, 15).filter(o => !hl.includes(o)).sort((p, q) => dist(p, last) - dist(q, last))[0];
      if (!o) break;
      hl.push(o);
      last = o;
    }
    return zbTreffer(u, us, ev, tg, hl, v);
  },
  leben: (u, us, ev, v) => {
    const L = zbEigene(u, us, 15);
    if (!L.some(o => o.hp < o.max * 0.5)) return false;
    useIt(u, () => {
      L.forEach(o => {
        const h = Math.min(o.max - o.hp, (o.max * v) / 100);
        if (h <= 0) return;
        o.hp += h;
        if (o !== u) u.zbH = (u.zbH || 0) + Math.round(h);
        ev.push({ k: 'heal', a: [u.x, u.y], b: [o.x, o.y], id: u.id, tid: o.id, side: u.side, n: u.t, v: Math.round(h) });
      });
      zbEv(u, ev, u, [], 0);
    });
    return true;
  },
  tod: zbFlaeche(30, 0, false, (o, v, u) => ((o.plT = CTX.t + 6), (o.plV = v), (o.plS = u))),
  geist: (u, us, ev, v) => {
    const tg = zbZiel(u, us, 30);
    return tg ? zbTreffer(u, us, ev, tg, zbUm(u, us, tg, 10), 0, o => morTest(o, us, 'fear', Math.round(v))) : false;
  },
  tiefe: zbFlaeche(30, 7, true, o => (o.root = CTX.t + 3)),
  leere: (u, us, ev, v) => {
    const tg = zbZiel(u, us, 30);
    if (!tg) return false;
    /* Verzauberte zuerst (Fähigkeiten aus Gegenständen und Steinen, o.B), dann die stärksten */
    const hl = zbUm(u, us, tg, 10)
      .sort((p, q) => !!q.B - !!p.B || q.hp - p.hp)
      .slice(0, Math.max(1, Math.round(v)));
    return zbTreffer(u, us, ev, tg, hl, 0, o => {
      if (o.B) (o.B = undefined), (o.ess = '');
      o.feV = Math.max(o.feT > CTX.t ? o.feV || 0 : 0, 0.25);
      o.feT = CTX.t + 6;
    });
  },
  zeit: zbFlaeche(30, 6, false, (o, v) => (o.frz = CTX.t + v)),
  blut: (u, us, ev, v) => {
    if (!zbZiel(u, us, 8)) return false;
    useIt(u, () => {
      u.hp = Math.max(1, u.hp - u.max * 0.1);
      const L = zbEigene(u, us, 12);
      L.forEach(o => ((o.rageV = Math.max(o.rageT > CTX.t ? o.rageV || 0 : 0, v)), (o.rageT = CTX.t + 8)));
      zbEv(u, ev, u, [], 0);
    });
    return true;
  },
  sturmfeuer: zbFlaeche(30, 8, true, (o, v) => ((o.burnT = 3), (o.burnV = Math.max(o.burnV || 0, Math.max(1, Math.round(v / 3)))))),
  dampf: zbFlaeche(30, 8, false, (o, v) => ((o.feV = Math.max(o.feT > CTX.t ? o.feV || 0 : 0, v)), (o.feT = CTX.t + 5))),
  lava: zbFlaeche(30, 5, true, (o, v) => ((o.root = CTX.t + 3), (o.burnT = 2), (o.burnV = Math.max(o.burnV || 0, Math.max(1, Math.round(v / 4)))))),
  hoellenfeuer: zbFlaeche(35, 6, true),
  eissturm: zbFlaeche(30, 7, true, o => (o.frz = CTX.t + 2)),
  sumpf: zbFlaeche(30, 8, false, (o, v) => (o.root = CTX.t + v)),
  gift: zbFlaeche(30, 6, false, (o, v, u) => ((o.plT = CTX.t + 5), (o.plV = v), (o.plS = u))),
  steinhagel: (u, us, ev, v) => {
    const hl = zbUm(u, us, u, 35)
      .sort((p, q) => dist(p, u) - dist(q, u))
      .slice(0, 3);
    return hl.length ? zbTreffer(u, us, ev, hl[0], hl, v) : false;
  },
  sturmwind: (u, us, ev, v) => {
    if (!zbZiel(u, us, 40)) return false;
    useIt(u, () => {
      zbEigene(u, us, 12)
        .filter(o => o.spd && !o.hasteT)
        .forEach(o => ((o.hasteT = CTX.t + 8), (o.spd0 = o.spd), (o.spd *= 1 + v / 100)));
      zbEv(u, ev, u, [], 0);
    });
    return true;
  },
  beben: (u, us, ev, v) => {
    const hl = zbUm(u, us, u, 10);
    return hl.length ? zbTreffer(u, us, ev, u, hl, v, o => (o.root = Math.max(o.root || 0, CTX.t + 1.5))) : false;
  }
};

/* einen Zauber wirken, wenn seine Bedingung erfüllt ist */
function zbCast(u, us, ev) {
  const Z = ZB[u.use.use];
  return Z ? Z(u, us, ev, u.use.v) : false;
}

/* Text im Schlachtbericht und in der Wiedergabe (VTXT, 19-volk.js) */
if (typeof VTXT !== 'undefined') VTXT.zaub = (e, who, n) => `${who}: ${n} wirkt ${e.nm || 'einen Zauber'}${e.v ? ` (−${e.v})` : ''}.`;
