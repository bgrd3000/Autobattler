// Besondere Schlachtfelder mit Grafik-Engine: nach der Schlacht auf eine andere Karte wechseln, ohne dass das
// Aufräumen des Ortes abbricht (doppeltes destroy) und Stimmung oder Schwert in der Folgeschlacht liegen bleiben.
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
/* Zeichenfläche: jede Eigenschaft und jeder Aufruf liefert wieder die Fläche */
const G = new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : G), apply: () => G });
const ce = document.createElement;
document.createElement = t => (t === 'canvas' ? { width: 0, height: 0, getContext: () => G } : ce(t));
/* PixiJS-8-Nachbau: Container.destroy ist einmalig, Sprite.destroy mit texture wirft beim zweiten Mal (Textur ist null) */
class Ct {
  constructor() { this.children = []; this.parent = null; this.destroyed = false; }
  addChild(c) { if (c.parent) c.parent.removeChild(c); c.parent = this; this.children.push(c); return c; }
  addChildAt(c) { return this.addChild(c); }
  removeChild(c) { this.children = this.children.filter(x => x !== c); c.parent = null; return c; }
  removeChildren() { const r = this.children; this.children = []; r.forEach(c => (c.parent = null)); return r; }
  getChildIndex() { return 0; }
  destroy() { if (this.destroyed) return; this.destroyed = true; }
}
class Sp extends Ct {
  constructor(t) { super(); this._texture = t; }
  destroy(o) { super.destroy(o); if (o && o.texture) this._texture.destroy(); this._texture = null; }
}
globalThis.PIXI = { Sprite: Sp, Container: Ct, Texture: { from: () => ({ destroy() {} }) } };
GFX.ok = true;
GFX.app = null;
GFX.world = new Ct();
GFX.L = Object.assign(GFX.L || {}, { finds: new Ct(), fx: new Ct(), clouds: { visible: true } });

for (const k of ['sword', 'stones']) {
  /* Runde auf der Karte des Ortes */
  const si = MAPS.findIndex(M => M.site === k && !M.big);
  S.map = mkMap(si);
  mapDims(S.map);
  S.map.hsite = { k, x: GWD / 2, y: GHD / 2, mood: k };
  gfxFinds(baked(S.map));
  chk(!!SMOOD.site && !!SMOOD.dk && !!SMOOD.lt && GFX.L.clouds.visible === false, k + ': Ort und Stimmung liegen auf dem Feld');
  /* Schlacht vorbei, Ort gewonnen oder verloren */
  S.map.hsite.done = 1;
  /* nächste Karte ohne Ort: Gelände wird neu gemalt (gfxTerrain → gfxFinds) */
  S.map = mkMap(MAPS.findIndex(M => !M.site));
  mapDims(S.map);
  let err = null;
  try {
    gfxFinds(baked(S.map));
  } catch (e) {
    err = e;
  }
  chk(!err, k + ': Kartenwechsel ohne Fehler' + (err ? ' (' + err.message + ')' : ''));
  chk(!SMOOD.site && !SMOOD.dk && !SMOOD.lt && GFX.L.clouds.visible === true, k + ': Ort und Stimmung sind auf der neuen Karte weg');
}
