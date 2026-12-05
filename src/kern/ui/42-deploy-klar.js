/* Autobattler · Aufstellen übersichtlicher und schärfer (Florens, 4.12., 20:59: „Beim Aufstellen ist die Auflösung der
   Einheiten schlecht. Beim Einheiten per Touch ziehen ‚hinken' sie etwas hinterher. Wenn viele Einheiten stehen, wird es
   sehr unübersichtlich, weil so viele Symbole nah beieinander stehen, und die Einheiten verdecken.“
   Multiple-Choice: Feldzeichen „Kleiner, nur Zahl“; Auflösung schlecht „auch ohne Zoom“).
     1. Schärfe: beim Aufstellen zeichnet die Bühne mit der vollen Bildschirmauflösung (bis ×3 statt ×2) und beim Zoomen
        entsprechend höher – sonst wird das Bild nur vergrößert. Obergrenze DK.px Bildpunkte je Seite. Nur in der
        Aufstellung (ruhendes Bild); in der Schlacht gilt weiter der Grafik-Schalter (47-grafik.js).
     2. Ziehen: die Figuren des gezogenen Regiments gehen mit dem Finger mit (vorher folgte nur das Feldzeichen, die
        Figuren liefen nach dem Loslassen hinterher). Aufruf aus dem Ziehen in 41-board.js.
     3. Feldzeichen: beim Aufstellen zeigt ein nicht gewähltes Regiment nur ein kleines Zeichen mit Zahl (Klasse dpk am
        Rahmen, style.css); das gewählte und das gezogene zeigen die volle Fahne. */
const DK = { px: 4096, maxRes: 3, t: 0, on: false, drag: null };
const dkOn = () => typeof S !== 'undefined' && S && S.phase === 'build' && S.step === 'deploy';
/* Auflösung der Bühne: in der Aufstellung volle Gerätedichte mal Zoomstufe, begrenzt auf DK.px je Seite */
GRAF.adj = base => {
  if (!dkOn() || grafNow() !== 'scharf') return base;
  const dpr = (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1,
    z = typeof DZ !== 'undefined' && DZ.s > 1.001 ? DZ.s : 1,
    bd = typeof document !== 'undefined' && document.getElementById('board'),
    side = bd ? Math.max(bd.clientWidth, bd.clientHeight, 1) : 400,
    want = Math.min(DK.maxRes, dpr) * z;
  return Math.max(base, Math.min(want, DK.px / side));
};
/* nach dem Zoomen erst kurz warten, damit beim Ziehen mit zwei Fingern nicht bei jedem Bild neu angelegt wird */
function dkRes(now) {
  if (typeof clearTimeout === 'function') clearTimeout(DK.t);
  if (now || typeof setTimeout !== 'function') return grafApply();
  DK.t = setTimeout(grafApply, 160);
}
hookOn('render', () => {
  const on = dkOn();
  /* nach dem Loslassen: gezogenes Regiment wieder normal */
  if (DK.drag) {
    const el = TK.get('p' + DK.drag.uid);
    if (el) el.classList.remove('drg');
    DK.drag = null;
  }
  /* Rahmen um das Feld (42-deploy-zoom.js legt ihn beim Anbinden fest) */
  const bw = typeof DZ !== 'undefined' && DZ.bw;
  if (bw && bw.classList) bw.classList.toggle('dpk', on);
  if (on !== DK.on) {
    DK.on = on;
    dkRes(true);
  }
});
if (typeof dzApply === 'function') {
  dzApply = huelle('dzApply', dzApply, function (weiter) {
    const r = weiter.apply(this, arguments);
    if (dkOn()) dkRes(false);
    return r;
  });
}
/* Figuren des gezogenen Regiments mitnehmen. u = null: neues Ziehen beginnt. (dx, dy) = Mitte in Anzeige-Koordinaten. */
function dkDrag(u, dx, dy) {
  if (!u) return void (DK.drag = null);
  if (typeof GU === 'undefined' || !u.pos) return;
  if (!DK.drag || DK.drag.uid !== u.uid) {
    const [sx, sy] = latOn() ? toDisp(u.pos.x, u.pos.y) : [u.pos.x, u.pos.y],
      pre = 'p' + u.uid + '|',
      M = [];
    for (const [k, m] of GU.M) if (k.startsWith(pre)) M.push([m, m.tx, m.ty]);
    DK.drag = { uid: u.uid, sx, sy, M };
    const el = TK.get('p' + u.uid);
    if (el) el.classList.add('drg');
  }
  const D = DK.drag,
    ox = dx - D.sx,
    oy = dy - D.sy;
  /* Anfang = Ziel = jetzt: kein Gleiten, keine Spuren */
  for (const [m, bx, by] of D.M) {
    m.x = m.fx = m.tx = bx + ox;
    m.y = m.fy = m.ty = by + oy;
  }
}
