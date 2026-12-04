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

const MOOD = {
  /* Hain des Schwertes: tiefer Schatten, ein einziger Lichtstrahl von oben links auf das Schwert */
  sword: {
    dk: (g, W, H, X, Y, u) => moodDark(g, W, H, X, Y, 2 * u, 7 * u, '6,12,10', 0.66),
    lt: (g, W, H, X, Y, u) => {
      /* Strahl: schmal am Schwert, breiter zur Lichtquelle außerhalb des Feldes */
      const sx = X - 0.62 * H,
        sy = Y - 0.78 * H,
        a = Math.atan2(Y - sy, X - sx) + Math.PI / 2,
        c = Math.cos(a),
        s = Math.sin(a),
        w0 = 1.6 * u,
        w1 = 9 * u;
      const gr = g.createLinearGradient(sx, sy, X, Y);
      gr.addColorStop(0, 'rgba(255,240,190,0)');
      gr.addColorStop(0.55, 'rgba(255,236,180,0.16)');
      gr.addColorStop(1, 'rgba(255,240,200,0.42)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(sx - c * w1, sy - s * w1);
      g.lineTo(sx + c * w1, sy + s * w1);
      g.lineTo(X + c * w0, Y + s * w0);
      g.lineTo(X - c * w0, Y - s * w0);
      g.closePath();
      g.fill();
      /* Lichtfleck am Boden und Staub im Strahl */
      moodGlow(g, X, Y, 5 * u, '255,236,170', 0.42);
      const r = moodRnd(7);
      for (let i = 0; i < 40; i++) {
        const t = 0.35 + r() * 0.65,
          o = (r() - 0.5) * 2 * (w1 + (w0 - w1) * t),
          x = sx + (X - sx) * t + c * o,
          y = sy + (Y - sy) * t + s * o;
        g.fillStyle = `rgba(255,246,210,${0.25 + r() * 0.5})`;
        g.fillRect(x, y, 0.22 * u, 0.22 * u);
      }
    }
  },
  /* Wachtturm im Abendrot: warmes Licht von links oben, Schatten nach rechts unten, Feuerschein am Lager */
  hero: {
    dk: (g, W, H) => {
      const gr = g.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, 'rgba(80,20,30,0.2)');
      gr.addColorStop(0.5, 'rgba(70,20,44,0.42)');
      gr.addColorStop(1, 'rgba(26,10,40,0.66)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    },
    lt: (g, W, H, X, Y, u) => {
      const gr = g.createLinearGradient(0, 0, W * 0.8, H * 0.8);
      gr.addColorStop(0, 'rgba(255,96,40,0.26)');
      gr.addColorStop(0.6, 'rgba(255,80,40,0.08)');
      gr.addColorStop(1, 'rgba(255,110,50,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      moodGlow(g, X + 1.8 * u, Y + 1.2 * u, 7 * u, '255,150,60', 0.6);
    }
  },
  /* Gruftfeld: kaltes Blau, Bodennebel, fahles Leuchten aus der Gruft */
  crown: {
    dk: (g, W, H, X, Y, u) => {
      moodDark(g, W, H, X, Y, 1 * u, 6 * u, '14,24,52', 0.48);
      const r = moodRnd(11);
      for (let i = 0; i < 26; i++) {
        const x = r() * W,
          y = r() * H,
          rr = (5 + r() * 9) * u;
        const gr = g.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, 'rgba(200,214,232,0.2)');
        gr.addColorStop(1, 'rgba(200,214,232,0)');
        g.fillStyle = gr;
        g.save();
        g.translate(x, y);
        g.scale(1.8, 1);
        g.translate(-x, -y);
        g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
        g.restore();
      }
    },
    lt: (g, W, H, X, Y, u) => {
      moodGlow(g, X, Y, 6 * u, '150,255,190', 0.4);
      moodGlow(g, X, Y - 0.6 * u, 2.5 * u, '255,224,120', 0.5);
    }
  },
  /* Hügelgrab: Dämmerung (violett zum Rand, Bernstein am Horizont), das Horn glüht auf der Kuppe */
  horn: {
    dk: (g, W, H, X, Y, u) => moodDark(g, W, H, X, Y, 3 * u, 0.55 * H, '40,24,64', 0.42),
    lt: (g, W, H, X, Y, u) => {
      const gr = g.createLinearGradient(0, 0, 0, H * 0.45);
      gr.addColorStop(0, 'rgba(255,170,80,0.26)');
      gr.addColorStop(1, 'rgba(255,170,80,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      moodGlow(g, X + 2 * u, Y - 1 * u, 3.5 * u, '255,206,110', 0.32);
    }
  },
  /* Sternenkrater: Nacht, der Krater glüht, Splitter funkeln über das Feld */
  stones: {
    dk: (g, W, H, X, Y, u) => moodDark(g, W, H, X, Y, 3 * u, 12 * u, '6,10,34', 0.62),
    lt: (g, W, H, X, Y, u) => {
      moodGlow(g, X, Y, 9 * u, '150,140,255', 0.45);
      moodGlow(g, X, Y, 4 * u, '200,240,255', 0.6);
      const r = moodRnd(23),
        C = ['200,160,255', '130,210,255', '255,224,120', '255,140,160'];
      for (let i = 0; i < 70; i++) {
        const a = r() * 7,
          d = (4 + r() * r() * 40) * u,
          x = X + Math.cos(a) * d * 0.9,
          y = Y + Math.sin(a) * d * 1.1;
        moodGlow(g, x, y, (0.5 + r() * 0.9) * u, C[i % 4], 0.7);
      }
    }
  }
};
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
