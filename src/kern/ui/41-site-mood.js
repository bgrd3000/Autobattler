/* Autobattler · Besondere Schlachtfelder: Ort und Stimmung ins Bild bringen.
   Der Ort (S.map.hsite, 33-heroes) kommt als eigenes Bild in die Fundstück-Ebene. Liegt er auf seiner eigenen Karte
   (hsite.mood), legt sich zusätzlich eine Stimmung über das ganze Feld – über Truppen und Wolken, unter den Zaubern:
   eine dunkle Schicht (normal gemischt) und eine Lichtschicht (addiert), die sanft pulsiert.
   Ohne Grafik-Engine wird beides grob ins Kartenbild gemalt.
   Neue Stimmung: Eintrag in MOOD mit dk (Dunkel malen) und lt (Licht malen); beide bekommen (g, W, H, X, Y, u). */

/* Hilfen: weicher Lichtfleck, Verlauf über das Feld */
const moodGlow = (g, x, y, r, col, a) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${col},${a})`);
  gr.addColorStop(0.5, `rgba(${col},${a * 0.4})`);
  gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
};
/* Dunkel mit weichem Loch um den Ort (r0 innen frei, r1 voll dunkel) */
const moodDark = (g, W, H, X, Y, r0, r1, col, a) => {
  g.fillStyle = `rgba(${col},${a})`;
  g.fillRect(0, 0, W, H);
  g.save();
  g.globalCompositeOperation = 'destination-out';
  const gr = g.createRadialGradient(X, Y, r0, X, Y, r1);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(X - r1, Y - r1, 2 * r1, 2 * r1);
  g.restore();
};
/* feste Zufallsfolge, damit Nebel und Funken bei jedem Neumalen gleich liegen */
const moodRnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* Stimmung der ersten fünf Orte: steht in ihrem Paket (ort-<art>.js); 41-site-mood2.js hängt die neuen an */
const MOOD = ortTeil('stimmung', false);
const MOODQ = { PX: 4, pulse: 0.18, speed: 1.1 };

/* Stimmung in zwei Zeichenflächen malen (dunkel, hell); Maße in Schritten der Bildschirm-Karte */
function moodCanvases(s, W, H, P) {
  const M = MOOD[s.mood];
  if (!M) return null;
  const mk = fn => {
    const c = document.createElement('canvas');
    c.width = Math.round(W * P);
    c.height = Math.round(H * P);
    const g = c.getContext && c.getContext('2d');
    if (g && fn) fn(g, c.width, c.height, s.x * P, s.y * P, P);
    return c;
  };
  return [mk(M.dk), mk(M.lt)];
}

/* ---------- mit Grafik-Engine ---------- */
const SMOOD = { site: null, dk: null, lt: null, L: null, t: 0, tick: false };
/* Abräumen darf nie abbrechen: ein Fehler hier riss früher das ganze Neuzeichnen mit (Kartenwahl hing, Stimmung
   und Schwert blieben in der Folgeschlacht liegen). Schon zerstörte Bilder (destroyed) nicht noch einmal zerstören. */
function siteGfxClear() {
  for (const k of ['site', 'dk', 'lt'])
    if (SMOOD[k]) {
      const sp = SMOOD[k];
      SMOOD[k] = null;
      if (sp.parent) sp.parent.removeChild(sp);
      if (!sp.destroyed) sp.destroy({ texture: true, textureSource: true });
    }
  if (GFX.L.clouds) GFX.L.clouds.visible = true;
}
function siteGfx() {
  siteGfxClear();
  const s = typeof S !== 'undefined' && S && S.map && S.map.hsite;
  if (!s) return;
  /* der Ort selbst (verschwindet, sobald er gewonnen ist) */
  if (!s.done) {
    const B = 10,
      P = FIND_PX,
      c = document.createElement('canvas');
    c.width = c.height = Math.round(2 * B * P);
    const g = c.getContext('2d');
    g.translate((B - s.x) * P, (B - s.y) * P);
    heroSiteDraw(g, s, P);
    const sp = new PIXI.Sprite(PIXI.Texture.from(c));
    sp.x = s.x - B;
    sp.y = s.y - B;
    sp.width = sp.height = 2 * B;
    GFX.L.finds.addChild(sp);
    SMOOD.site = sp;
  }
  /* Stimmung der eigenen Karte – bleibt auch nach dem Sieg, sie gehört zum Ort */
  const cs = s.mood && moodCanvases(s, GWD, GHD, MOODQ.PX);
  if (!cs) return;
  if (!SMOOD.L) {
    SMOOD.L = new PIXI.Container();
    GFX.world.addChildAt(SMOOD.L, GFX.world.getChildIndex(GFX.L.fx));
  }
  cs.forEach((c, i) => {
    const sp = new PIXI.Sprite(PIXI.Texture.from(c));
    sp.width = GWD;
    sp.height = GHD;
    if (i) sp.blendMode = 'add';
    SMOOD.L.addChild(sp);
    SMOOD[i ? 'lt' : 'dk'] = sp;
  });
  /* Wolken passen nicht unter Blätterdach, Nacht und Nebel */
  if (GFX.L.clouds) GFX.L.clouds.visible = false;
  if (!SMOOD.tick && GFX.app) {
    SMOOD.tick = true;
    GFX.app.ticker.add(t => {
      if (!SMOOD.lt || GFX.calm) return;
      SMOOD.t += (t.deltaMS || 16) / 1000;
      SMOOD.lt.alpha = 1 - MOODQ.pulse * (0.5 + 0.5 * Math.sin(SMOOD.t * MOODQ.speed));
    });
  }
}
/* gfxTerrain malt nach dem Gelände die Fundstücke neu (und leert dabei deren Ebene) – danach den Ort dazulegen.
   So kommt er auch dann ins Bild, wenn die Engine erst nach dem ersten Malen fertig wird. */
if (typeof gfxFinds === 'function') {
  const gfxFinds0 = gfxFinds;
  gfxFinds = R => {
    /* den Ort zuerst selbst abräumen – gfxFinds0 leert die Ebene und hätte sein Bild sonst schon zerstört */
    if (gfxFindsOn()) siteGfxClear();
    gfxFinds0(R);
    if (gfxFindsOn()) siteGfx();
  };
}

/* ---------- ohne Grafik-Engine: ins Kartenbild ---------- */
hookOn('paint', (cv, R, part) => {
  const s = typeof S !== 'undefined' && S && S.map && S.map.hsite;
  if (!s || part || !cv || !cv.getContext) return;
  /* mit Engine (auch wenn sie noch lädt) übernimmt siteGfx */
  if (typeof GFX !== 'undefined' && (GFX.ok || (GFX.wait && !GFX.dead))) return;
  const g = cv.getContext('2d'),
    P = cv.width / GWD;
  if (!g) return;
  const cs = s.mood && moodCanvases(s, GWD, GHD, P);
  if (cs) g.drawImage(cs[0], 0, 0);
  if (!s.done) heroSiteDraw(g, s, P);
  if (cs) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.drawImage(cs[1], 0, 0);
    g.restore();
  }
});
/* Engine ging nicht an: beim nächsten Malen ins Kartenbild */
if (typeof GFX !== 'undefined' && typeof gfxInit === 'function')
  hookOn('paint', () => {
    if (GFX.wait && !GFX.ok && !GFX.deadSet) {
      GFX.deadSet = true;
      GFX.wait.then(ok => {
        if (!ok) GFX.dead = true;
      });
    }
  });
