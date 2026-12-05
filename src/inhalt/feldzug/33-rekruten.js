/* Autobattler · Rekruten (Spieloption, Florens 3.12.2026: „als eigene Option, mit Option a und b“)
   Aus (Standard): Regimenter sind vor jeder Schlacht wieder voll – wie seit dem 26.11.
   An: Jedes Regiment kostet so viele Rekruten, wie es Mann hat (Wesen nichts). Reicht der Vorrat nicht,
   steht es unterbesetzt im Heer. Von den Gefallenen kehrt die Hälfte verwundet zurück, die andere Hälfte fehlt
   und wird zu Beginn jeder Runde aus dem Vorrat aufgefüllt (teuerste Regimenter zuerst).
   Zulauf: je Runde REKO.inc, nach einem Sieg ein Teil der gefallenen Gegner, nach einer Niederlage Trost-Rekruten
   (gegen die Abwärtsspirale, Messung in claude/rekruten-belohnungen.md). Die KI-Heere folgen denselben Regeln.
   Stand je Regiment: u.lost = fehlende Mann, u.rkN = Mann, für die schon bezahlt ist (Sollstärke).
   Stand je Heer: rek = Vorrat, rkM = {uid: Mann} (für die Rückgabe, wenn ein Regiment verschwindet).
   Nur im Einzelspiel; der Mehrspieler bleibt ohne Rekruten. */
const REKO = {
    /* Wert der Spieloption: 0 = aus, 1 = großzügig, 2 = spürbar */
    lv: [
      { n: 'Aus', d: 'Regimenter sind vor jeder Schlacht wieder voll.' },
      { n: 'Großzügig', start: 1000, d: 'Start 1000 Rekruten – reicht auch nach einer Pechsträhne.' },
      { n: 'Spürbar', start: 600, d: 'Start 600 Rekruten – nach zwei, drei Niederlagen wird es knapp.' }
    ],
    inc: 80 /* je Runde */,
    loss: 60 /* Trost nach einer Niederlage */,
    prey: 0.15 /* Anteil der gefallenen Gegner nach einem Sieg */,
    back: 0.5 /* Anteil der eigenen Gefallenen, der verwundet zurückkehrt */
  },
  REKOPT = [0, 1, 2],
  rekLv = () => (S && !S.mp && S.cfg && REKOPT.includes(S.cfg.rek) ? S.cfg.rek : 0),
  rekOn = () => rekLv() > 0,
  /* kostet Rekruten? Wesen (beschworen) und König nicht */
  rekPay = u => !!u && !!U[u.t] && !U[u.t].king && !U[u.t].cre,
  /* Mann jetzt (Sollstärke minus Fehlende) */
  menNow = u => Math.max(0, troopsOf(u) - (rekOn() && rekPay(u) ? u.lost || 0 : 0)),
  /* nicht aufstellbar: alle Mann fehlen */
  rekEmpty = u => rekOn() && rekPay(u) && menNow(u) <= 0,
  /* Heere: der Spieler (S) und die KI-Heere */
  rekArmies = () => [S, ...(S.ai || [])],
  rekUnits = h => (h === S ? S.units : h.units || []);

/* Kosten der neuen und gewachsenen Regimenter abbuchen, verschwundene zurückgeben */
function rekSync(h) {
  if (!rekOn() || !h) return;
  const us = rekUnits(h).filter(rekPay),
    M = (h.rkM = h.rkM || {}),
    ids = new Set(us.map(u => String(u.uid)));
  if (h.rek == null) h.rek = 0;
  /* verschwunden (entlassen, verschmolzen, verwandelt): die vorhandenen Mann kommen in den Vorrat */
  for (const k in M)
    if (!ids.has(k)) {
      h.rek += M[k];
      delete M[k];
    }
  for (const u of us) {
    const full = troopsOf(u);
    if (u.rkN == null) {
      /* neu ausgehoben */
      const pay = Math.min(h.rek, full);
      h.rek -= pay;
      u.lost = full - pay;
    } else if (full > u.rkN) {
      /* gewachsen (Sterne): die zusätzlichen Mann kosten */
      const pay = Math.min(h.rek, full - u.rkN);
      h.rek -= pay;
      u.lost = (u.lost || 0) + full - u.rkN - pay;
    } else if (full < u.rkN) u.lost = Math.min(u.lost || 0, full);
    u.rkN = full;
    M[u.uid] = full - (u.lost || 0);
  }
}
/* Lücken aus dem Vorrat füllen: teuerste Regimenter zuerst */
function rekFill(h) {
  if (!rekOn() || !h) return 0;
  rekSync(h);
  let n = 0;
  rekUnits(h)
    .filter(u => rekPay(u) && u.lost > 0)
    .sort((a, b) => U[b.t].val * MULT[b.s] - U[a.t].val * MULT[a.s])
    .forEach(u => {
      const k = Math.min(u.lost, h.rek);
      u.lost -= k;
      h.rek -= k;
      n += k;
      h.rkM[u.uid] = troopsOf(u) - u.lost;
    });
  return n;
}
/* Verluste einer Schlacht eintragen. cas: [[Seite, uid, Gefallene], …]; arm[s] = Heer der Seite s; out aus Sicht von Seite 0 */
function rekBattle(cas, arm, out) {
  if (!rekOn()) return;
  const own = {},
    dead = [0, 0];
  (cas || []).forEach(([s, id, d]) => {
    dead[s] += d;
    (own[s] = own[s] || {})[id] = (own[s][id] || 0) + d;
  });
  [0, 1].forEach(s => {
    const h = arm[s];
    if (!h) return;
    rekSync(h);
    const win = (out === 'win') === (s === 0),
      draw = out === 'draw',
      D = own[s] || {};
    let gone = 0;
    for (const u of rekUnits(h)) {
      if (!rekPay(u) || !D[u.uid]) continue;
      const k = Math.min(Math.round(D[u.uid] * (1 - REKO.back)), troopsOf(u) - (u.lost || 0));
      u.lost = (u.lost || 0) + k;
      h.rkM[u.uid] = troopsOf(u) - u.lost;
      gone += k;
    }
    const inc = draw ? 0 : win ? Math.round(dead[1 - s] * REKO.prey) : REKO.loss;
    h.rek += inc;
    h.rkLast = { gone, inc, win: !draw && win };
  });
}

/* ── Anschlüsse ── */
/* Kampf: unterbesetzte Regimenter mit weniger Mann (LP anteilig), leere bleiben im Lager */
{
  bu = huelle('bu', bu, function (weiter, u, side, bn) {
    const b = weiter(u, side, bn);
    if (!rekOn() || !rekPay(u) || !(u.lost > 0)) return b;
    const full = troopsOf(u),
      m = Math.max(1, full - u.lost);
    if (m >= full) return b;
    b.hp = b.max = Math.max(1, Math.round((b.hp * m) / full));
    b.n = b.n0 = m;
    return b;
  });
  simulate = huelle('simulate', simulate, function (weiter, pl, en, ...a) {
    if (rekOn()) {
      pl = pl.filter(u => !rekEmpty(u));
      en = en.filter(u => !rekEmpty(u));
    }
    return weiter(pl, en, ...a);
  });
}
hookOn('round', () => {
  if (!rekOn()) return;
  let fill = 0;
  rekArmies().forEach(h => {
    if (h.rek == null) h.rek = REKO.lv[rekLv()].start;
    if (S.round > 1) h.rek += REKO.inc;
    const n = rekFill(h);
    if (h === S) fill = n;
  });
  const L = S.rkLast,
    t =
      (L && L.gone ? `${L.gone} Gefallene sind dauerhaft verloren, die übrigen kehren verwundet zurück. ` : '') +
      (S.round > 1 ? `Zulauf: +${REKO.inc}${L && L.inc ? ` und +${L.inc} ${L.win ? 'aus den Gefangenen' : 'Freiwillige nach der Niederlage'}` : ''} Rekruten. ` : '') +
      (fill ? `${fill} Rekruten füllen die Lücken. ` : '');
  S.rkLast = null;
  if (t) {
    S.msg0 = t + S.msg0;
    S.msg = t + S.msg;
  }
});
/* eigene Schlacht: Spieler gegen S.opp (das Ergebnis kann zweimal ankommen – nur einmal je Runde zählen) */
hookOn('battle', r => {
  if (!rekOn() || !r || S.rkR === S.round) return;
  S.rkR = S.round;
  rekBattle(r.casU, [S, S.opp], r.out);
});
/* Schlacht zweier KI-Heere (33-campaign, aiDuel) */
hookOn('duel', (a, b, z) => rekBattle(z.cas, [a, b], z.out));
/* KI: nach dem Bauen bezahlen; leere Regimenter nicht aufstellen, solange noch volle im Lager stehen */
{
  aiBuild = huelle('aiBuild', aiBuild, function (weiter, ai, r) {
    weiter(ai, r);
    if (!rekOn() || !ai.army) return;
    rekSync(ai);
    const k = ai.army.filter(isK),
      on = ai.army.filter(u => !isK(u)),
      spare = ai.units.filter(u => !on.includes(u) && !rekEmpty(u));
    ai.army = [
      ...on.map(u => {
        if (!rekEmpty(u) || !spare.length) return u;
        /* das volle Regiment übernimmt den Platz des leeren */
        const x = spare.shift();
        x.pos = u.pos;
        x.kip = u.kip;
        x.ord = u.ord;
        if (u.ch && !x.ch) [x.ch, u.ch] = [u.ch, null];
        u.pos = null;
        return x;
      }),
      ...k
    ];
  });
}
/* Anzeige */
const rekHead = () => {
    if (!rekOn()) return '';
    if (S.rek == null) S.rek = REKO.lv[rekLv()].start;
    if (S.fac) rekSync(S);
    return `<span>Rekruten <b>${S.rek}</b></span>`;
  },
  /* „12 Mann“ bzw. „9/12 Mann“ bei Lücken */
  menTxt = u => {
    const f = troopsOf(u),
      m = menNow(u);
    return m < f ? `${m}/${f}` : `${f}`;
  };
