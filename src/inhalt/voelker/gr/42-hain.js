/* Autobattler · Welkender Hain: Haine pflanzen und Moder (Florens, 4.12.: „Da der Spieler keinen Einfluss auf die
   Totholz-Felder hat, ist das keine interessante Mechanik“ – gewählt: Haine selbst pflanzen, Totholz als Vorrat;
   claude/hain-pflanzen.md)
   · Haine pflanzen: Beim Aufstellen setzt der Spieler seine Haine selbst (Totholz, Gelände-Art 'T'), auch ins
     Niemandsland. Anzahl: HAIN.base, +1 je Baumwesen-Regiment im Heer, +1 mit dem Grabgärtner (höchstens HAIN.max),
     dazu gekaufte. Setzt er keinen, wächst wie bisher ein Wäldchen unter dem Heer (19-volk-gr.js, battle.setup).
     Die Haine stehen als Geländeänderung in S.map.mods (mit hain: 1) – so zeigt das Aufstellen sie sofort und die
     Schlacht übernimmt sie; mySide meldet sie (hain), damit das Wäldchen dann wegfällt (CTX.hain, 21-combat.js).
   · Moder: Nach jeder Schlacht wird jeder Totholz-Fleck, der noch steht, zu 1 Moder (höchstens HAIN.cap im Lager).
     Ausgeben beim Aufstellen: ein Hain mehr (HAIN.more) oder größere Haine (HAIN.big) für diese Schlacht.
   · Nur im Einzelspiel; im Mehrspieler wächst das Wäldchen wie bisher.
   Eingehängt in: dpGround und dpBar (42-deploy.js), Ereignis „battle“ (applyRes, 33-campaign.js). */
const HAIN = { base: 2, max: 5, r: 5, rBig: 7.5, gap: 6, front: 0.4, cap: 12, more: 3, big: 2 };
const hainOn = () => S.fac === 'gr' && !S.mp && typeof dpOn === 'function' && dpOn();
/* Haine dieser Karte (Geländeänderungen mit hain: 1) */
const hainMods = () => ((S.map && S.map.mods) || []).filter(o => o.hain);
/* Käufe gelten für die Schlacht dieser Runde */
const hainBuy = () => {
  if (!S.hainB || S.hainB.r !== S.round) S.hainB = { r: S.round, n: 0, big: 0 };
  return S.hainB;
};
function hainMax() {
  const own = (S.units || []).filter(u => U[u.t] && !U[u.t].king),
    trees = own.filter(u => U[u.t].tree).length,
    gard = own.some(u => u.ch && (u.ch.c === 'gGG' || (typeof HERO !== 'undefined' && HERO[u.ch.c] && HERO[u.ch.c].base === 'gGG'))) ? 1 : 0;
  return Math.min(HAIN.max, HAIN.base + trees) + gard + hainBuy().n;
}
const hainR = () => (hainBuy().big ? HAIN.rBig : HAIN.r);
/* Gelände neu backen und malen (Zwischenspeicher hängen an der Zahl der Änderungen, siehe baked in 20-world.js) */
function hainDirty() {
  delete S.map._c;
  delete S.map._cl;
  if (typeof paintKey !== 'undefined') paintKey = '';
}
/* Tipp auf die Karte im Pflanz-Modus (Koordinaten im Rahmen, wie dpGround) */
function hainTap(x, y) {
  const [dx, dy] = LATF.on ? toDisp(x, y) : [x, y],
    L = hainMods(),
    hit = L.find(o => Math.hypot(o.x - dx, o.y - dy) < o.r * 0.8);
  if (hit) {
    S.map.mods.splice(S.map.mods.indexOf(hit), 1);
    hainDirty();
    S.msg = `Hain entfernt (${L.length - 1}/${hainMax()}).`;
    return;
  }
  if (L.length >= hainMax()) {
    S.msg = `Alle ${hainMax()} Haine stehen – tippe einen an, um ihn zu versetzen.`;
    return;
  }
  if (y < GH * HAIN.front) {
    S.msg = 'So weit reichen die Wurzeln nicht – höchstens ein Stück über die Mitte hinaus.';
    return;
  }
  /* im Rahmen backen und prüfen (seitliche Karten: baked liefert das gedrehte Gelände) */
  if (baked(S.map).dep[ci(x, y)] >= 0.15) {
    S.msg = 'Im Wasser wächst kein Hain.';
    return;
  }
  if (L.some(o => Math.hypot(o.x - dx, o.y - dy) < HAIN.gap)) {
    S.msg = 'Zu nah am nächsten Hain.';
    return;
  }
  S.map.mods.push({ k: 'T', x: +dx.toFixed(1), y: +dy.toFixed(1), r: hainR(), hain: 1 });
  hainDirty();
  S.msg = `Hain gepflanzt (${L.length + 1}/${hainMax()}).`;
}
/* Leiste über der Heerliste */
function hainBar() {
  const n = hainMods().length,
    mx = hainMax(),
    b = hainBuy(),
    m = S.moder || 0;
  return `<div class="hainb"><button class="btn sm${S.hainMode ? ' on' : ''}" data-a="hainMode">🌳 Haine ${n}/${mx}</button><span class="hainm" title="Moder: aus Totholz, das nach der Schlacht noch steht">Moder ${m}</span><button class="btn sm" data-a="hainMore"${m < HAIN.more ? ' disabled' : ''}>+ Hain (${HAIN.more})</button><button class="btn sm${b.big ? ' on' : ''}" data-a="hainBig"${b.big || m < HAIN.big ? ' disabled' : ''}>Größer (${HAIN.big})</button>${S.hainMode ? '<small>Tippe auf die Karte, um einen Hain zu pflanzen; einen Hain antippen nimmt ihn weg.</small>' : n ? '' : '<small>Setzt du keinen Hain, wächst das Wäldchen wie sonst unter dem Heer.</small>'}</div>`;
}
regAct({
  hainMode: () => {
    S.hainMode = !S.hainMode;
    S.selU = [];
    S.msg = S.hainMode ? 'Haine pflanzen: tippe auf die Karte.' : '';
  },
  hainMore: () => {
    if ((S.moder || 0) < HAIN.more) return;
    S.moder -= HAIN.more;
    hainBuy().n++;
    S.msg = `Ein Hain mehr für diese Schlacht (−${HAIN.more} Moder).`;
  },
  hainBig: () => {
    const b = hainBuy();
    if (b.big || (S.moder || 0) < HAIN.big) return;
    S.moder -= HAIN.big;
    b.big = 1;
    hainMods().forEach(o => (o.r = HAIN.rBig));
    hainDirty();
    S.msg = `Die Haine dieser Schlacht wachsen größer (−${HAIN.big} Moder).`;
  }
});
/* Einhängen ins Aufstellen */
{
  dpGround = huelle('dpGround', dpGround, function (weiter, x, y) {
    if (S.hainMode && hainOn()) return hainTap(x, y);
    return weiter(x, y);
  });
  dpBar = huelle('dpBar', dpBar, function (weiter) {
    const h = weiter();
    if (!hainOn()) {
      S.hainMode = false;
      return h;
    }
    return hainBar() + h;
  });
}
/* Moder nach der Schlacht: jeder Totholz-Fleck, der noch steht (Mitte ist noch Totholz) */
function hainModer(map) {
  const R = baked(map);
  if (!R.dead) return 0;
  return (map.mods || []).filter(o => o.k === 'T' && R.dead[ci(o.x, o.y)] === 1 && R.ter[ci(o.x, o.y)] === 1).length;
}
hookOn('battle', () => {
  if (S.fac !== 'gr' || S.mp || !S.map) return;
  const n = hainModer(S.map);
  S.moderN = n;
  S.moder = Math.min(HAIN.cap, (S.moder || 0) + n);
  S.hainMode = false;
});
