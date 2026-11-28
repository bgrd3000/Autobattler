/* Autobattler · Magie: Schlachtfeldzauber der Elementar-Charaktere und magische Geschosse
   · SPL: je Zauber Name, Abklingzeit (s), Radius, Farbe, Beschreibung und Wirkung. Ein Elementar-Charakter (nur über
     die Alchemie zu bekommen) trägt fx.spell und wirkt den Zauber aus seinem Regiment heraus (castSpell, aus act()).
   · MAGU: Regimenter, die magische Geschosse verschießen (dazu alle Elementarwesen), mit der Farbe ihres Zaubers.
   Läuft auch auf dem Server (keine DOM-Zugriffe); die Darstellung steht in 38-gfx-magic.js. */

/* Zielpunkt: der sichtbare Feind, um den im Radius die meisten Feinde stehen (höchstens 45 Schritt vom Zaubernden) */
function splTarget(u, foes, r) {
  const inR = foes.filter(o => !UB(o).king && Math.hypot(o.x - u.x, o.y - u.y) <= 45);
  let best = null,
    bn = 0;
  for (const o of inR) {
    const n = inR.filter(p => Math.hypot(p.x - o.x, p.y - o.y) <= r + p.r).length;
    if (n > bn) (bn = n), (best = o);
  }
  return best;
}
const splArea = (list, c, r) => list.filter(o => o.hp > 0 && !UB(o).king && Math.hypot(o.x - c.x, o.y - c.y) <= r + o.r);

const SPL = {
  sun: {
    n: 'Sonnenlanze',
    cd: 9,
    r: 7,
    col: '#ffe27a',
    d: lv => `alle 9 s: Lichtsäule auf die dichteste Feindgruppe – ${7 * lv} Schaden ohne Rüstung im Umkreis von 7, Verbündete dort heilen ${3 * lv}`,
    run(u, lv, S) {
      const c = splTarget(u, S.foes, this.r);
      if (!c) return;
      const hits = splArea(S.foesA, c, this.r).map(o => (S.hurt(o, 7 * lv), [o.x, o.y, 7 * lv]));
      splArea(S.al.concat([u]), c, 12).forEach(o => (o.hp = Math.min(o.max, o.hp + 3 * lv)));
      return { c, hits };
    }
  },
  storm: {
    n: 'Kettengewitter',
    cd: 8,
    r: 0,
    col: '#b8a7ff',
    d: lv => `alle 8 s: Blitze in bis zu 4 Feinde im Umkreis von 45 – je ${5 * lv} Schaden ohne Rüstung, betäubt 1,2 s`,
    run(u, lv, S) {
      const tg = S.foes
        .filter(o => !UB(o).king && Math.hypot(o.x - u.x, o.y - u.y) <= 45)
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
      if (!tg.length) return;
      const hits = tg.map(o => {
        S.hurt(o, 5 * lv);
        o.frz = Math.max(o.frz || 0, S.t + 1.2);
        return [o.x, o.y, 5 * lv];
      });
      return { c: tg[0], hits, chain: 1 };
    }
  },
  grow: {
    n: 'Wildwuchs',
    cd: 12,
    r: 9,
    col: '#6fdc7a',
    d: lv => `alle 12 s: Ranken fesseln alle Feinde im Umkreis von 9 für 3 s; Verbündete im Umkreis von 15 heilen ${5 * lv}`,
    run(u, lv, S) {
      const c = splTarget(u, S.foes, this.r);
      if (!c) return;
      const hits = splArea(S.foesA, c, this.r).map(o => ((o.root = Math.max(o.root || 0, S.t + 3)), [o.x, o.y, 0]));
      splArea(S.al.concat([u]), u, 15).forEach(o => (o.hp = Math.min(o.max, o.hp + 5 * lv)));
      return { c, hits };
    }
  },
  reap: {
    n: 'Seelenernte',
    cd: 12,
    r: 8,
    col: '#b9b3a6',
    d: lv => `alle 12 s: ${4 * lv} Schaden ohne Rüstung im Umkreis von 8, jeder Getroffene muss eine Mutprobe bestehen`,
    run(u, lv, S) {
      const c = splTarget(u, S.foes, this.r);
      if (!c) return;
      const hits = splArea(S.foesA, c, this.r).map(o => {
        S.hurt(o, 4 * lv);
        S.mor(o, 'fear');
        return [o.x, o.y, 4 * lv];
      });
      return { c, hits };
    }
  },
  haunt: {
    n: 'Geisterflut',
    cd: 11,
    r: 11,
    col: '#a6f0ef',
    d: lv => `alle 11 s: Geister fluten den Umkreis von 11 – ${2 * lv} Schaden, Mutprobe, die Moral des Gegners sinkt um ${4 * lv}`,
    run(u, lv, S) {
      const c = splTarget(u, S.foes, this.r);
      if (!c) return;
      const hits = splArea(S.foesA, c, this.r).map(o => {
        S.hurt(o, 2 * lv);
        S.mor(o, 'fear');
        return [o.x, o.y, 2 * lv];
      });
      CTX.mor[1 - u.side] = Math.max(0, CTX.mor[1 - u.side] - 4 * lv);
      return { c, hits };
    }
  },
  quake: {
    n: 'Erdriss',
    cd: 12,
    r: 8,
    col: '#c08a4f',
    d: lv => `alle 12 s: Der Boden bricht im Umkreis von 8 – ${5 * lv} Schaden, 1,5 s stillgelegt, −1 Rüstung (bis −3)`,
    run(u, lv, S) {
      const c = splTarget(u, S.foes, this.r);
      if (!c) return;
      const hits = splArea(S.foesA, c, this.r).map(o => {
        S.hurt(o, 5 * lv);
        o.frz = Math.max(o.frz || 0, S.t + 1.5);
        if ((o.qkA || 0) < 3) (o.qkA = (o.qkA || 0) + 1), (o.arm = Math.max(0, o.arm - 1));
        return [o.x, o.y, 5 * lv];
      });
      return { c, hits };
    }
  },
  rift: {
    n: 'Leerenriss',
    cd: 13,
    r: 3,
    col: '#8a6bb8',
    d: lv => `alle 13 s: Ein Riss verschlingt den stärksten Feind im Umkreis von 45 – ${12 * lv} Schaden ohne Rüstung, −1 Angriff (bis −3)`,
    run(u, lv, S) {
      const c = S.foes
        .filter(o => !UB(o).king && Math.hypot(o.x - u.x, o.y - u.y) <= 45)
        .sort((p, q) => q.hp - p.hp)[0];
      if (!c) return;
      S.hurt(c, 12 * lv);
      if ((c.rfA || 0) < 3) (c.rfA = (c.rfA || 0) + 1), (c.atk = Math.max(0, c.atk - 1));
      return { c, hits: [[c.x, c.y, 12 * lv]] };
    }
  },
  stop: {
    n: 'Zeitstillstand',
    cd: 15,
    r: 12,
    col: '#d8b07a',
    d: lv => `alle 15 s: Die Zeit steht im Umkreis von 12 still – Feinde dort erstarren ${1.5 + lv * 0.5} s`.replace('.', ','),
    run(u, lv, S) {
      const c = splTarget(u, S.foes, this.r);
      if (!c) return;
      const hits = splArea(S.foesA, c, this.r).map(o => ((o.frz = Math.max(o.frz || 0, S.t + 1.5 + lv * 0.5)), [o.x, o.y, 0]));
      return { c, hits };
    }
  },
  blood: {
    n: 'Blutregen',
    cd: 10,
    r: 8,
    col: '#c2303e',
    d: lv => `alle 10 s: ${3 * lv} Schaden ohne Rüstung im Umkreis von 8; das eigene Regiment heilt die Hälfte davon`,
    run(u, lv, S) {
      const c = splTarget(u, S.foes, this.r);
      if (!c) return;
      let sum = 0;
      const hits = splArea(S.foesA, c, this.r).map(o => {
        sum += Math.min(o.hp, 3 * lv);
        S.hurt(o, 3 * lv);
        return [o.x, o.y, 3 * lv];
      });
      u.hp = Math.min(u.max, u.hp + Math.round(sum / 2));
      return { c, hits };
    }
  }
};

/* Zauber wirken: aus act() im Kampf aufgerufen, sobald die Abklingzeit um ist (erster Zauber nach 4–6 s) */
function castSpell(u, us, ev, foesA, foes, al) {
  const P = SPL[u.spell],
    t = CTX.t;
  if (!P) return;
  if (u.spT == null) u.spT = t + 4 + Math.random() * 2;
  if (t < u.spT || !foes.length) return;
  const lv = u.chl || 1,
    R = P.run(u, lv, { t, foes, foesA, al, hurt: (o, v) => hurt(o, v, us, u), mor: (o, w) => morTest(o, us, w) });
  if (!R) return;
  u.spT = t + P.cd;
  ev.push({
    k: 'spell',
    s: u.spell,
    a: [u.x, u.y],
    b: [R.c.x, R.c.y],
    r: P.r,
    hits: R.hits,
    chain: R.chain || 0,
    id: u.id,
    tid: R.c.id,
    side: u.side,
    n: u.t,
    tn: R.c.t
  });
}
/* Zauber im Charakter-Text */
FXN.spell = k => (SPL[k] ? `Zauber ${SPL[k].n}: ${SPL[k].d(1)} (Werte × Stufe)` : '');

/* ── Magische Geschosse ─────────────────────────────────────────────────────────────────────── */
const MAGU = {
  bGR: '#a6f0ef',
  bAR: '#a6f0ef',
  bAG: '#cdfaf8',
  eAK: '#c08aff',
  eSI: '#5ab4ff',
  eSF: '#ffe27a',
  eHK: '#dfe8ff',
  eSV: '#8a6bb8',
  eGG: '#6fdc7a',
  eTR: '#c08a4f',
  zGB: '#a6f0ef',
  oTB: '#9be38f',
  hMA: '#ffe27a',
  hHM: '#fff3a0'
};
/* Farbe des Geschosses, wenn das Regiment magisch schießt (sonst leer): Liste oder Elementarwesen in Elementfarbe */
const magCol = t => MAGU[t] || (U[t] && U[t].cre && U[t].el && EL[U[t].el[0]] ? EL[U[t].el[0]].c : '');
