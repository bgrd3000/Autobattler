/* Autobattler · Das Lager wächst mit dem Heer (Florens, 2.12.: „Die Grafik des eigenen Lagers wächst mit der Armee,
   dem Ruhm und den Regimentern“; Skizze claude/rekruten-belohnungen.md).
   Lagerstufe aus Regimentern, Veteranen, ruhmreichen Regimentern und gefallenen Erzfeinden (lgPts, LGST):
     Feuerstelle → Zeltlager → Palisadenlager → Feldlager → Heerlager
   Sichtbar an zwei Stellen:
     · Bildstreifen im Reiter „Armeelager“ (ersetzt TABSC.gear aus 42-tabscene-volk.js): ein Zelt je zwei Regimenter,
       Banner je ruhmreichem Regiment, Palisade, Ausguck, Trophäen der Erzfeinde, Lazarettzelt bei Verwundeten
       (Narben oder fehlende Mann), Rekruten beim Drill (Spieloption Rekruten). Der Streifen ist hier höher.
     · Lager auf dem Schlachtfeld (campObjSVG, eigene Seite): Palisadenring und Banner je Stufe.
   Steigt die Stufe, meldet die nächste Runde es. Lädt nach 42-tabscene-volk.js und 41-board.js. */
const LGST = [
  { n: 'Feuerstelle', p: 0 },
  { n: 'Zeltlager', p: 5 },
  { n: 'Palisadenlager', p: 10 },
  { n: 'Feldlager', p: 16 },
  { n: 'Heerlager', p: 24 }
];
const lgRegs = h => ((h && h.units) || []).filter(u => U[u.t] && !U[u.t].king),
  lgVet = u => (typeof glLv === 'function' ? glLv(u) : 0),
  /* Punkte: 1 je Regiment, +1 je Veteran, +2 je ruhmreichem Regiment, +2 je gefallenem Erzfeind */
  lgPts = h => {
    const R = lgRegs(h);
    return R.length + R.reduce((a, u) => a + (lgVet(u) === 2 ? 2 : lgVet(u)), 0) + 2 * ((h && h.nemDone) || []).length;
  },
  lgStage = h => LGST.reduce((s, x, i) => (lgPts(h) >= x.p ? i : s), 0);

/* ── Bildstreifen „Heerlager“ ── */
/* Pfahl der Palisade */
const lgStake = (g, x, gy, h, F) => {
  bpx(g, x, gy - h, 2, h, F.wood[1]);
  bpx(g, x, gy - h - 1, 1, 1, F.wood[1]);
  bpx(g, x + 1, gy - h, 1, h, F.wood[0]);
};
/* kleines Banner an einer Stange; c = [Tuch, Zeichen] */
const lgFlag = (g, x, gy, h, c, t) => {
  bpx(g, x, gy - h, 1, h, '#2a2018');
  for (let j = 0; j < 5; j++) bpx(g, x + 1 + j, gy - h + 1 + Math.round(Math.sin(t * 4 - j * 0.8 + x) * (j / 4)), 1, 3, j === 2 ? c[1] : c[0]);
};
/* Lazarett: helles Zelt mit rotem Kreuz */
const lgSick = (g, x, gy) => {
  for (let r = 0; r < 7; r++) bpx(g, x - 7 + r, gy - 1 - r, (7 - r) * 2, 1, r % 3 === 1 ? '#c9c2b0' : '#e2dccb');
  bpx(g, x - 1, gy - 6, 2, 4, '#b02a2a');
  bpx(g, x - 2, gy - 5, 4, 2, '#b02a2a');
};
/* Trophäe: Pfahl mit Schädel und gekreuzten Klingen */
const lgTroph = (g, x, gy) => {
  bpx(g, x, gy - 12, 1, 12, '#3a2a1c');
  bpx(g, x - 1, gy - 14, 3, 3, '#e8e0c8');
  bpx(g, x - 1, gy - 13, 1, 1, '#1a1614');
  bpx(g, x + 1, gy - 13, 1, 1, '#1a1614');
  for (let i = 0; i < 5; i++) {
    bpx(g, x - 3 + i, gy - 9 + i, 1, 1, '#c9ccd6');
    bpx(g, x + 3 - i, gy - 9 + i, 1, 1, '#c9ccd6');
  }
};
/* Wachturm aus Holz */
const lgTower = (g, x, gy, F, t) => {
  bpx(g, x, gy - 20, 1, 20, F.wood[1]);
  bpx(g, x + 7, gy - 20, 1, 20, F.wood[1]);
  for (let y = gy - 18; y < gy; y += 6) for (let i = 0; i < 7; i++) bpx(g, x + i, y + Math.round(i * 0.6), 1, 1, F.wood[0]);
  bpx(g, x - 1, gy - 22, 10, 2, F.wood[0]);
  bpx(g, x - 1, gy - 26, 1, 4, F.wood[0]);
  bpx(g, x + 8, gy - 26, 1, 4, F.wood[0]);
  bpx(g, x - 1, gy - 27, 10, 1, F.wood[1]);
  bglow(g, x + 4, gy - 24, 6, 0.4 + 0.2 * Math.sin(t * 7));
};
const TS_CAMP2 = {
  n: 'Heerlager',
  draw(g, W, H, t) {
    const F = tsFolk(),
      gy = H - 4,
      px = typeof tpx === 'function' ? tpx : bpx,
      st = lgStage(S),
      R = lgRegs(S),
      fame = R.filter(u => lgVet(u) === 2),
      hurt = R.some(u => (u.sc || 0) > 0 || (u.lost || 0) > 0),
      troph = Math.min(3, (S.nemDone || []).length),
      drill = typeof rekOn === 'function' && rekOn() ? Math.min(5, Math.ceil((S.rek || 0) / 150)) : 0;
    const tt = `${LGST[st].n} – ${R.length} Regimenter`;
    if (TSC.cv && TSC.cv.title !== tt) TSC.cv.title = tt;
    /* Nachthimmel, Sterne, Mond */
    const kul = typeof kulZeichne === 'function' && kulZeichne('lager', g, W, H, t); /* der Ort des Volkes bei Nacht */
    if (!kul) for (let y = 0; y < gy; y += 3) bpx(g, 0, y, W, 3, F.sky[Math.min(5, Math.floor((y / gy) * 6))]);
    for (let i = 0; i < 22; i++) {
      const sx = Math.floor(bhash(i, 3) * W),
        sy = Math.floor(bhash(i, 7) * gy * 0.45);
      if (Math.sin(t * (1 + bhash(i, 1) * 2) + i) > -0.5) bpx(g, sx, sy, 1, 1, '#e8e2d0');
    }
    bpx(g, W - 16, 2, 4, 4, '#e8e2d0');
    bpx(g, W - 15, 2, 3, 3, F.sky[0]);
    /* ferne Hügel, Boden */
    if (!kul) for (let x = 0; x < W; x += 2) bpx(g, x, gy - 3 - Math.round(2 + 2 * Math.sin(x * 0.07) + 1.5 * Math.sin(x * 0.19)), 2, 8, F.wood[0]);
    bpx(g, 0, gy, W, 4, F.wood[0]);
    bpx(g, 0, gy, W, 1, F.wood[1]);
    const by = gy - 6; /* hintere Reihe */
    /* Palisade hinten (ab Palisadenlager) */
    if (st >= 2) for (let x = 2; x < W - 2; x += 3) lgStake(g, x, by - 1, 7 + (bhash(x, 9) < 0.3 ? 1 : 0), F);
    /* hintere Reihe: weitere Zelte und Banner der ruhmreichen Regimenter */
    const nT = Math.max(1, Math.ceil(R.length / 2)),
      back = Math.max(0, nT - 3);
    g.globalAlpha = 0.8;
    for (let i = 0; i < back; i++) tsTent(g, F, Math.round(W * (0.08 + ((i + 0.5) / Math.max(back, 1)) * 0.6)), by, 0, t);
    g.globalAlpha = 1;
    fame.slice(0, 6).forEach((u, i) => lgFlag(g, Math.round(W * (0.12 + i * 0.1)), by, 11, F.flag, t));
    /* hintere Schicht (Feinraster): kleine Gestalten zwischen den hinteren Zelten, eine geht Streife */
    /* hat das Volk eine Rotte in Seitenansicht (Sprites), marschiert sie hinten entlang, sonst stehen kleine Gestalten */
    const rotte = typeof tsRotte === 'function' && tsRotte(g, S.fac, W, by + 4, t, 8); /* auf dem Weg vor den hinteren Zelten */
    if (!rotte && typeof tsFigurFern === 'function')
      for (let i = 0; i < Math.min(4, 1 + back); i++) {
        const x = Math.round(W * (0.1 + bhash(i, 21) * 0.7)),
          geht = i === 0;
        tsFigurFern(g, F, geht ? ((x + t * 1.5) % W) : x, by - 0.5, F.cloth[i % 4], geht ? Math.floor(t * 4) % 2 : 0, i % 2 ? F.helm : null, '#0c0e1c');
      }
    /* Wachturm (ab Feldlager) */
    if (st >= 3) lgTower(g, Math.round(W * 0.02), gy, F, t);
    /* vordere Reihe: bis zu drei Zelte, das große des Feldherrn ab Zeltlager */
    const front = Math.min(3, nT);
    if (front >= 1) tsTent(g, F, Math.round(W * 0.16), gy, 0, t);
    if (front >= 2 && st >= 1) tsTent(g, F, Math.round(W * 0.3), gy, 1, t);
    else if (front >= 2) tsTent(g, F, Math.round(W * 0.3), gy, 0, t);
    if (front >= 3) tsTent(g, F, Math.round(W * 0.92), gy, 0, t);
    /* Banner des Feldherrn */
    if (st >= 1) {
      const bx = Math.round(W * 0.4);
      bpx(g, bx, gy - 16, 1, 16, '#2a2018');
      for (let j = 0; j < 9; j++) bpx(g, bx + 1 + j, gy - 15 + Math.round(Math.sin(t * 4 - j * 0.7) * (j / 5)), 1, 5, j % 4 === 2 ? F.flag[1] : F.flag[0]);
    }
    /* Lagerfeuer, Kessel, Funken; im Heerlager ein zweites */
    const fire = fx => {
      bglow(g, fx, gy - 3, 22, 0.7 + 0.2 * Math.sin(t * 9 + fx));
      bpx(g, fx - 3, gy - 1, 7, 1, '#2a2018');
      bflame(g, fx, gy - 1, t, 1);
      bflame(g, fx - 2, gy - 1, t, 2);
      if (typeof tsFeuerFein === 'function') tsFeuerFein(g, fx, gy, t);
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.6 + i / 3) % 1;
        bpx(g, fx + Math.sin(p * 9 + i * 2) * 3, gy - 8 - p * 12, 1, 1, p < 0.6 ? '#ffb347' : '#b8431c');
      }
    };
    const fx = Math.round(W * 0.56);
    fire(fx);
    if (st >= 4) fire(Math.round(W * 0.06));
    tsManFolk(g, px, F, fx - 9, gy, F.cloth[0], 0, null);
    if (st >= 1) tsManFolk(g, px, F, fx + 8, gy, F.cloth[1], 0, F.helm);
    /* Lazarett, Trophäen */
    if (hurt) lgSick(g, Math.round(W * 0.47), gy);
    for (let i = 0; i < troph; i++) lgTroph(g, Math.round(W * (0.66 + i * 0.035)), gy);
    /* Rekruten beim Drill: eine Reihe, die im Takt den Speer hebt */
    for (let i = 0; i < drill; i++) {
      const x = Math.round(W * 0.74) + i * 4,
        up = Math.floor(t * 2) % 2;
      tsManFolk(g, px, F, x, gy, F.cloth[2], 0, null);
      bpx(g, x + 3, gy - 11 - up, 1, 9, '#6b5433');
    }
    /* Wache geht auf und ab (ab Zeltlager), Palisade vorn an den Rändern (ab Palisadenlager) */
    if (st >= 1) {
      const span = W * 0.08,
        ph = (t * 0.12) % 2,
        wx = Math.round(W * 0.82 + (ph < 1 ? ph : 2 - ph) * span);
      tsManFolk(g, px, F, wx, gy, F.cloth[3], Math.floor(t * 3) % 2, F.helm);
      bpx(g, wx + 3, gy - 13, 1, 12, '#6b5433');
    }
    if (st >= 2)
      for (const x0 of [0, W - 7]) for (let x = x0; x < x0 + 7; x += 3) lgStake(g, x, gy + 1, 9, F);
  },
  ev: typeof TS_CAMP !== 'undefined' ? TS_CAMP.ev : []
};
if (typeof TABSC !== 'undefined') TABSC.gear = TS_CAMP2;

/* ── Lager auf dem Schlachtfeld: eigene Seite bekommt Palisade und Banner je Stufe ── */
{
  campObjSVG = huelle('campObjSVG', campObjSVG, function (weiter, fac, side) {
    const s0 = weiter(fac, side);
    if (side || !S || S.mp) return s0;
    const st = lgStage(S);
    if (!st) return s0;
    let add = '';
    /* Palisadenring (ab Palisadenlager), Stufe 4: doppelt */
    if (st >= 2) add += `<circle cx="20" cy="20" r="18" fill="none" stroke="#6b4a2a" stroke-width="1.6" stroke-dasharray="1.3 .9"/>`;
    if (st >= 4) add += `<circle cx="20" cy="20" r="15.6" fill="none" stroke="#5a3d22" stroke-width="1.1" stroke-dasharray="1.1 .9"/>`;
    /* je Stufe ein kleines Banner am Rand */
    const fl = (TS_FOLK[fac] || TS_FOLK.ba).flag;
    for (let i = 0; i < st; i++) {
      const a = Math.PI * (0.8 + i * 0.47),
        x = 20 + Math.cos(a) * 15,
        y = 20 + Math.sin(a) * 15;
      add += `<path d="M${x.toFixed(1)} ${(y + 3).toFixed(1)}V${(y - 4).toFixed(1)}" stroke="#2a2018" stroke-width=".6"/><path d="M${x.toFixed(1)} ${(y - 4).toFixed(1)}h3l-.8 1.2.8 1.2h-3z" fill="${fl[0]}" stroke="#000" stroke-width=".25"/>`;
    }
    return s0.replace(/<\/svg>$/, `<g class="lgw">${add}</g></svg>`);
  });
}
/* Meldung, wenn die Stufe steigt */
hookOn('round', () => {
  if (!S || S.mp || !S.fac) return;
  const st = lgStage(S);
  if (S.lgSt != null && st > S.lgSt) {
    const t = ` <b>Das Lager wächst:</b> ${LGST[st].n}.`;
    S.msg0 = (S.msg0 || '') + t;
    S.msg = (S.msg || '') + t;
  }
  S.lgSt = st;
});
/* Funktion statt Konstante: die Regeln werden schon beim Laden gebaut (43-rules), vor diesem Modul */
function lgRules(ul) {
  if (!lgReady) return ul([]);
  return ul([
    `<b>Das Lager wächst</b> mit dem Heer: 1 Punkt je Regiment, +1 je Veteran, +2 je ruhmreichem Regiment, +2 je gefallenem Erzfeind. Stufen: ${LGST.map(x => `${x.n} (${x.p})`).join(', ')}. Zu sehen im Reiter Armeelager – Zelte, Banner der ruhmreichen Regimenter, Palisade, Ausguck, Trophäen, ein Lazarett, wenn Regimenter verwundet sind${typeof REKO !== 'undefined' ? ', Rekruten beim Drill' : ''} – und am eigenen Lager auf dem Schlachtfeld.`
  ]);
}
/* erst ab hier gibt es LGST – die Regeln, die 43-rules.js schon beim Laden baut, kommen beim nächsten Neuzeichnen */
var lgReady = true;
