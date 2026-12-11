/* Autobattler · Kollision sichtbar (Florens, 11.12.2026; claude/kollision.md). Nur Grafik, die Regeln stehen in
   21-kollision.js. Je Kampfbild werden die Feinde gesucht, deren Blöcke sich überlappen (GD.Z):
   - Einbruch: steckt Reiterei (oder ein Tier) in einem Block, weichen dessen Figuren aus der Bahn der Reiter zur
     Seite – es entsteht eine Gasse, in der die Reiter stehen.
   - Gedränge: überlappen sich zwei Fußvolk-Blöcke, rücken die Figuren in der Überlappung um eine Viertelzelle
     auseinander (die einen nach links, die anderen nach rechts) – sie stehen zwischeneinander statt aufeinander.
   - Kugelbahn: trifft eine Kugel mit Durchschlag einen Block (Ereignis mit ln/lid), fallen dort die Figuren, die der
     Bahn am nächsten stehen, statt der hintersten (Hülle um guRear, 48-gfx-wende.js); die Kugel fliegt sichtbar
     weiter, Erdfontänen an jedem getroffenen Block, eine Furche hinter dem Ziel.
   Eingehängt: gfxModels (48-gfx-units.js, eine Zeile: gdSchieb), Hüllen um drawLayer und guRear, Haken fx.
   GD.on = 0 → Bild wie vorher. */
const GD = { on: 1, n: 0, Z: new Map(), lin: new Map(), x: 0, y: 0, rand: 0.35, fi: -1 };
const gdGross = o => {
  const c = U[o.t] && U[o.t].cls;
  return c === 'cav' || c === 'beast' || c === 'giant';
};
/* Zonen eines Kampfbilds: je Regiment die Blöcke, in die es hineinragt bzw. die in es hineinragen */
function gdZonen(list) {
  GD.Z.clear();
  GD.lin.clear();
  GD.n = 0;
  if (!GD.on || typeof S === 'undefined' || S.phase !== 'battle' || !gfxUnitsOn()) return;
  const B = list.filter(o => o.w && !o.sg && o.k[0] === 'b' && !o.fl),
    zu = (k, z) => {
      const a = GD.Z.get(k);
      if (a) a.push(z);
      else GD.Z.set(k, [z]);
      GD.n++;
    };
  for (let i = 0; i < B.length; i++)
    for (let j = i + 1; j < B.length; j++) {
      const p = B[i],
        q = B[j];
      if (p.side === q.side) continue;
      if (Math.hypot(p.x - q.x, p.y - q.y) > (Math.hypot(p.w, p.d) + Math.hypot(q.w, q.d)) / 2) continue;
      const g = sat(p, q).gap;
      if (g > -0.25) continue;
      const gp = gdGross(p),
        gq = gdGross(q);
      /* Einbruch: die Figuren des Fußvolks weichen den Reitern; Gedränge: beide schieben sich zwischeneinander */
      if (gp && !gq) zu(q.k, { t: 'e', o: p });
      else if (gq && !gp) zu(p.k, { t: 'e', o: q });
      else {
        zu(p.k, { t: 'm', o: q, s: 1 });
        zu(q.k, { t: 'm', o: p, s: -1 });
      }
    }
  /* Kugelbahnen seit dem zuletzt gezeichneten Bild (ein langsames Gerät überspringt Bilder, 33-campaign.js tickShow):
     getroffene Regimenter → Bahn */
  const F = S.frames || [],
    von = S.fi > GD.fi && S.fi - GD.fi <= 8 ? GD.fi + 1 : S.fi;
  for (let i = Math.max(0, von); i <= S.fi; i++)
    for (const e of (F[i] && F[i].ev) || []) if (e.ln && e.lid) for (const [id] of e.lid) GD.lin.set('b' + id, e.ln);
  GD.fi = S.fi;
}
/* Versatz einer Figur (Lage gx, gy) des Regiments o; true = GD.x, GD.y gelten */
function gdSchieb(o, gx, gy) {
  const Z = GD.Z.get(o.k);
  if (!Z) return false;
  let x = gx,
    y = gy,
    hit = false;
  for (const z of Z) {
    const R = z.o,
      ca = Math.cos(R.fa),
      sa = Math.sin(R.fa),
      dx = x - R.x,
      dy = y - R.y,
      u = dx * ca + dy * sa,
      v = -dx * sa + dy * ca,
      hu = R.d / 2 + GD.rand,
      hv = R.w / 2 + GD.rand;
    if (Math.abs(u) >= hu || Math.abs(v) >= hv) continue;
    let dv;
    if (z.t === 'e') {
      /* aus der Bahn: zur näheren Seite bis an den Rand der Reiter */
      dv = (v >= 0 ? 1 : -1) * hv - v;
    } else {
      /* zwischeneinander: eine Viertelzelle des anderen Blocks quer */
      dv = z.s * (R.w / Math.max(1, R.f || 1)) * 0.25;
    }
    x += -dv * sa;
    y += dv * ca;
    hit = true;
  }
  if (hit) {
    GD.x = x;
    GD.y = y;
  }
  return hit;
}
{
  drawLayer = huelle('drawLayer', drawLayer, function (weiter, list) {
    gdZonen(list);
    return weiter(list);
  });
  /* Verluste durch eine Kugel: zuerst fallen die Figuren nahe der Bahn */
  guRear = huelle('guRear', guRear, function (weiter, o, st, ids) {
    const R = weiter(o, st, ids),
      L = GD.lin.get(o.k);
    if (!R || !L) return R;
    const [x0, y0, x1, y1] = L,
      dx = x1 - x0,
      dy = y1 - y0,
      LL = Math.hypot(dx, dy) || 1,
      D = new Map();
    for (const i of R) {
      const m = GU.M.get(guKey(o, ids, i));
      D.set(i, Math.abs((m.tx - x0) * dy - (m.ty - y0) * dx) / LL);
    }
    return R.slice().sort((a, b) => D.get(a) - D.get(b));
  });
  /* Kugel fliegt nach dem Ziel weiter: Flug, Erdfontänen an jedem getroffenen Block, Furche */
  hookOn('fx', f => {
    if (!GD.on || typeof gfxFxOn !== 'function' || !gfxFxOn()) return;
    for (const e of f.ev || []) {
      if (!e.ln || !e.lid || !e.lid.length) continue;
      const [x0, y0, x1, y1] = e.ln,
        [bx, by] = e.b,
        L1 = Math.hypot(bx - x0, by - y0),
        L2 = Math.hypot(x1 - bx, y1 - by),
        t1 = (260 + L1 * 3) / 1000; /* Flugzeit bis zum Ziel wie in gxShot ('ball') */
      if (L2 > 1) gxShot([bx, by], [x1, y1], 'ball', 0xffffff, t1);
      const t2 = t1 + (260 + L2 * 3) / 1000;
      setTimeout(() => {
        if (!gfxFxOn()) return;
        for (const [, px, py] of e.lid) gxDust(px, py, 3, 2, 0x9a8468, 0.5);
        /* Furche: Spuren entlang der Bahn hinter dem Ziel */
        const n = Math.min(12, Math.floor(L2 / 2));
        for (let i = 1; i <= n; i++) gxMark(bx + ((x1 - bx) * i) / (n + 1), by + ((y1 - by) * i) / (n + 1), 1.4, 0x2a2018);
      }, t1 * 1000);
      setTimeout(() => gfxFxOn() && gxDust(x1, y1, 2, 1.6, 0x9a8468, 0.4), t2 * 1000);
    }
  });
}
