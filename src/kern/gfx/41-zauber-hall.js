/* Autobattler · Zauber sind auf dem Feld nicht zu übersehen und klingen nach (Florens, 12.12., 16:50: „Ich hätte gerne,
   dass Zaubersprüche sehr auffällig sind, und evtl. kurz nach klingen, so dass man sie sieht.“; Doc claude/zauber-hall.md).
   Nur Darstellung: liest die Ereignisse 'zaub' (21-magie-wirken.js, 21-zauber.js, Wanderer) und 'spell' (16-magic.js)
   im Hook 'fx' und legt sich über die Bilder je Zauber (KZFX in 41-gfx-kraeuter.js/42-magie.js, MGX in 41-gfx-magic.js):
   1. Vorzeichen am Zauberer: Lichtsäule und ein Runenkreis, der sich dreht.
   2. Einschlag am Ziel: weißer Blitz und eine große Druckwelle in der Farbe des Zaubers.
   3. Nachhall: zwei Echo-Ringe kurz danach; Brandmal, Glut und ein pulsierender Runenkreis am Boden, aus dem in
      Wellen Funken steigen, dazu glühen die Getroffenen – steht ZH_K.hall Sekunden und verblasst dann (zhHall/zhTick).
   4. Spruchband oben im Feld (DOM, auch ohne Grafik-Engine): Name des Spruchs (ev.nm, also auch die eigenen Namen aus
      18-magie-namen.js) mit Zauberer darunter, Rand in der Farbe des Zaubers und der Farbe der Seite.
   5. Das ganze Feld blitzt kurz in der Farbe des Zaubers auf (nicht bei „Bewegung reduzieren“).
   Würfelt nur mit zufallBild – die Schlacht selbst bleibt bitgleich (tools/golden.js). Stil: css/stil/17-zauber-hall.css.
   Stellschrauben in ZH_K. */
const ZH_K = {
  hall: 4 /* s: so lange glüht der Runenkreis am Boden nach (steht bis 55 %, verblasst dann) */,
  band: 3200 /* ms: so lange steht das Spruchband */,
  rMin: 5 /* Mindestgröße des Nachhalls (Einzelziel-Sprüche wie Blitz haben r 3) */,
  baender: 3 /* höchstens so viele Spruchbänder zugleich */,
  proBild: 3 /* höchstens so viele Zauber je Kampfbild */,
  funken: 4 /* aufsteigende Funken je Welle (alle 0,35 s) */,
  getroffen: 8 /* höchstens so viele nachglühende Getroffene */,
  echo: [550, 1150] /* ms: Echo-Ringe nach dem Einschlag */,
  blitz: 0.3 /* Deckkraft des Feld-Aufblitzens */
};
const ZH = { band: null, blitzT: 0, hall: [] };

/* Farbe als Zahl aus '#rrggbb' oder Zahl */
const zhZahl = c => (typeof c === 'number' ? c : parseInt(String(c || '#b48cff').replace('#', ''), 16) || 0xb48cff);
const zhR = (a, b) => a + zufallBild() * (b - a);
const zhHex = c => '#' + zhZahl(c).toString(16).padStart(6, '0');

/* Zauber-Ereignis → gemeinsame Beschreibung { nm, wer, c, r, p: Ziel, q: Zauberer, H: Getroffene, side } oder null */
function zhVon(ev, f) {
  if (ev.k === 'zaub' && typeof KZFX !== 'undefined' && KZFX[ev.z]) {
    const Z = KZFX[ev.z],
      src = (f.us || []).find(o => o.id === ev.id);
    return { nm: ev.nm || 'Zauber', wer: ev.n, c: Z.c, r: Z.r, p: ev.b, q: src ? [src.x, src.y] : null, H: ev.area || [], side: ev.side };
  }
  if (ev.k === 'spell' && typeof SPL !== 'undefined' && SPL[ev.s]) {
    const P = SPL[ev.s];
    return { nm: P.n, wer: ev.n, c: zhZahl(P.col), r: Math.max(4, ev.r || 4), p: ev.b, q: ev.a, H: ev.hits || [], side: ev.side };
  }
  return null;
}

/* ---------- Texturen (Pixel, weiß – Farbe über tint) ---------- */
function zhTexturen() {
  if (typeof GX === 'undefined' || GX.tex.zhRune) return;
  gxTextures();
  const pix = t => {
    if (t && t.source) t.source.scaleMode = 'nearest';
    return t;
  };
  /* Runenkreis: zwei Ringe aus Pixeln, dazwischen acht Runen aus Strichen */
  GX.tex.zhRune = pix(
    gxCanvas(48, 48, (g, w) => {
      g.fillStyle = '#fff';
      const m = w / 2,
        punkt = (x, y) => g.fillRect(Math.round(x), Math.round(y), 1, 1);
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * 6.2832;
        punkt(m + Math.cos(a) * 22.5 - 0.5, m + Math.sin(a) * 22.5 - 0.5);
        if (i % 2 === 0) punkt(m + Math.cos(a) * 15.5 - 0.5, m + Math.sin(a) * 15.5 - 0.5);
      }
      const RUNEN = [
        [[0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [1, -1], [-1, 1]],
        [[-1, -2], [-1, -1], [-1, 0], [-1, 1], [-1, 2], [0, 0], [1, -1], [1, 1]],
        [[0, -2], [-1, -1], [1, -1], [0, 0], [0, 1], [0, 2]],
        [[-1, -2], [1, -2], [0, -1], [0, 0], [0, 1], [-1, 2], [1, 2]]
      ];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.2832,
          cx = m + Math.cos(a) * 19,
          cy = m + Math.sin(a) * 19;
        RUNEN[i % 4].forEach(([dx, dy]) => punkt(cx + dx - 0.5, cy + dy - 0.5));
      }
    })
  );
  /* Lichtsäule: unten hell, nach oben und zu den Seiten auslaufend, in Pixelstufen */
  GX.tex.zhSaeule = pix(
    gxCanvas(8, 32, (g, w, h) => {
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const sx = 1 - Math.abs(x + 0.5 - w / 2) / (w / 2),
            a = Math.round(sx * sx * (0.25 + (0.75 * y) / h) * 4) / 4;
          if (a > 0) {
            g.fillStyle = `rgba(255,255,255,${a})`;
            g.fillRect(x, y, 1, 1);
          }
        }
    })
  );
}

/* ---------- Nachhall: Bilder, die eine Weile stehen bleiben, pulsieren und erst am Ende verblassen ---------- */
/* tex, s Größe, asp Höhe/Breite, c Farbe, a Deckkraft, add leuchtend, vr Drehung/s → Eintrag (funken = { r, c } lässt
   in Wellen Funken aufsteigen) */
function zhHall(x, y, tex, s, asp, c, a, add, vr) {
  if (!GFX.L.fx || ZH.hall.length > 60) return {};
  const sp = new PIXI.Sprite(GX.tex[tex]);
  sp.anchor.set(0.5);
  sp.tint = c;
  if (add) sp.blendMode = 'add';
  Object.assign(sp, { x, y, width: s, height: s * asp, alpha: a });
  /* Bodenbilder unter die Teilchen */
  GFX.L.fx.addChildAt(sp, 0);
  const h = { sp, a, vr: vr || 0, t: 0, life: ZH_K.hall, fw: 0 };
  ZH.hall.push(h);
  return h;
}
function zhTick(tk) {
  if (!ZH.hall.length) return;
  const dt = Math.min(0.1, tk.deltaMS / 1000);
  for (let i = ZH.hall.length - 1; i >= 0; i--) {
    const h = ZH.hall[i];
    h.t += dt;
    if (h.t >= h.life || h.sp.destroyed) {
      if (!h.sp.destroyed) h.sp.destroy();
      ZH.hall.splice(i, 1);
      continue;
    }
    const k = h.t / h.life,
      /* steht bis 55 %, verblasst dann; pulsiert dabei langsamer werdend nach („Nachklingen“) */
      stehen = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45,
      puls = 0.8 + 0.2 * Math.cos(h.t * 7 * (1 - k * 0.6));
    h.sp.alpha = h.a * stehen * puls;
    h.sp.rotation += h.vr * dt;
    if (h.funken && (h.fw += dt) >= 0.35 && k < 0.8) {
      h.fw = 0;
      const { r, c } = h.funken;
      for (let j = 0; j < ZH_K.funken; j++)
        gxSpawn({ tex: 'spark', add: true, x: h.sp.x + zhR(-r, r), y: h.sp.y + zhR(-r, r) * 0.8, z: zhR(0, 2), vz: zhR(3, 7), life: zhR(0.8, 1.4), s0: zhR(1, 1.8), s1: 0.3, a0: 1, a1: 0, tint: j % 3 ? c : 0xffffff });
    }
  }
}
if (typeof hookOn === 'function') {
  hookOn('gfxReady', () => GFX.app.ticker.add(zhTick));
  /* neue Schlacht oder neues Feld: Nachhall weg */
  hookOn('paint', (cv, R, part) => {
    if (part) return;
    ZH.hall.forEach(h => h.sp.destroyed || h.sp.destroy());
    ZH.hall = [];
  });
}

/* ---------- Bild mit Grafik-Engine ---------- */
function zhBild(Z) {
  zhTexturen();
  const [x, y] = Z.p,
    c = Z.c,
    r = Z.r;
  /* 1. Vorzeichen am Zauberer */
  if (Z.q) {
    const [qx, qy] = Z.q;
    gxSpawn({ tex: 'zhSaeule', add: true, x: qx, y: qy, z: 9, life: 1.3, s0: 5, s1: 3, asp: 4, a0: 0.95, a1: 0, tint: c, rot: 1e-6 });
    gxSpawn({ tex: 'zhRune', add: true, x: qx, y: qy, life: 1.4, s0: 9, s1: 12, a0: 1, a1: 0, tint: c, vr: 2.4 });
  }
  /* 2. Einschlag */
  gxFlash(x, y, r * 2.4, 0xffffff);
  gxSpawn({ tex: 'ring', add: true, x, y, life: 0.7, s0: r * 0.5, s1: r * 4.2, a0: 1, a1: 0, tint: c });
  gxSpawn({ tex: 'ring', x, y, life: 0.5, s0: r * 0.3, s1: r * 3, a0: 0.9, a1: 0, tint: 0xffffff });
  /* 3. Nachhall: Brandmal, Runenkreis und Glut am Boden, Funken in Wellen, Getroffene glühen nach */
  const rh = Math.max(r, ZH_K.rMin);
  zhHall(x, y, 'mark', rh * 3.4, 0.8, 0x0a0608, 0.55, false);
  zhHall(x, y, 'puff', rh * 3.4, 0.8, c, 0.7, true);
  zhHall(x, y, 'zhRune', rh * 3, 1, c, 1, true, 0.6).funken = { r: rh, c };
  Z.H.slice(0, ZH_K.getroffen).forEach(([hx, hy]) => zhHall(hx, hy, 'puff', 7, 0.8, c, 0.8, true));
  ZH_K.echo.forEach((ms, i) =>
    setTimeout(() => {
      if (!gfxFxOn()) return;
      gxSpawn({ tex: 'ring', add: true, x, y, life: 0.8, s0: r * 0.8, s1: r * 3.2, a0: 0.6 - i * 0.2, a1: 0, tint: c });
      gxFlash(x, y, r * (1.4 - i * 0.4), c);
    }, ms)
  );
}

/* ---------- ohne Grafik-Engine: Ringe, die nachhallen ---------- */
function zhRinge(Z) {
  const col = zhHex(Z.c),
    [x, y] = Z.p;
  if (Z.q) fxRing(Z.q[0], Z.q[1], 3, col);
  [0, ...ZH_K.echo].forEach((ms, i) => setTimeout(() => fxRing(x, y, Z.r * (1.8 - i * 0.3), col), ms));
}

/* ---------- Spruchband und Aufblitzen (DOM) ---------- */
function zhBuehne() {
  if (ZH.band && ZH.band.isConnected) return ZH.band;
  /* Rahmen des Schlachtfelds (Eltern von #layer) – nicht #layer selbst, das zoomt mit der Kamera */
  const L = typeof document !== 'undefined' && document.getElementById('layer'),
    w = L && L.parentNode;
  if (!w) return null;
  ZH.band = document.createElement('div');
  ZH.band.className = 'zhbaender';
  ZH.band.setAttribute('aria-live', 'polite');
  w.appendChild(ZH.band);
  return ZH.band;
}
function zhBand(Z) {
  const B = zhBuehne();
  if (!B) return;
  while (B.children.length >= ZH_K.baender) B.firstChild.remove();
  const d = document.createElement('div'),
    wer = Z.wer && typeof U !== 'undefined' && U[Z.wer] ? U[Z.wer].n : '',
    seite = typeof armF === 'function' ? armF(Z.side).fl : Z.side ? '#b0303a' : '#2f5fa8';
  d.className = 'zhband' + (Z.side ? ' feind' : '');
  d.style.setProperty('--zc', zhHex(Z.c));
  d.style.setProperty('--zs', seite);
  d.style.animationDuration = ZH_K.band + 'ms';
  d.innerHTML = `<b>${esc(Z.nm)}</b>${wer ? `<small>${esc(wer)}</small>` : ''}`;
  B.appendChild(d);
  setTimeout(() => d.remove(), ZH_K.band);
}
function zhBlitz(Z) {
  const now = Date.now();
  if (now - ZH.blitzT < 400 || (typeof pulseCalm === 'function' && pulseCalm())) return;
  ZH.blitzT = now;
  const B = zhBuehne();
  if (!B) return;
  const d = document.createElement('div');
  d.className = 'zhblitz';
  d.style.setProperty('--zc', zhHex(Z.c));
  d.style.setProperty('--za', ZH_K.blitz);
  B.parentNode.appendChild(d);
  setTimeout(() => d.remove(), 520);
}

if (typeof hookOn === 'function')
  hookOn('fx', f => {
    (f.ev || [])
      .filter(ev => ev.k === 'zaub' || ev.k === 'spell')
      .slice(0, ZH_K.proBild)
      .forEach(ev => {
        const Z = zhVon(ev, f);
        if (!Z || !Z.p) return;
        try {
          if (gfxFxOn()) zhBild(Z);
          else zhRinge(Z);
          zhBand(Z);
          zhBlitz(Z);
        } catch (e) {
          /* Darstellung darf die Schlacht nie anhalten */
        }
      });
  });
