/* Autobattler · Werkstätten der Burg: jeder Reiter des Bauens hat seinen Ort (Florens, 1.12.).
   Unter den Reitern liegt ein schmaler, grob gepixelter Bildstreifen (#tabScene), der zum Reiter passt und lebt:
     Truppen    – Musterplatz: zwei Soldaten üben den Schwertkampf, ein Schütze schießt auf die Scheibe, die Fahne weht
     Charaktere – Halle: Kaminfeuer, Kartentisch mit Kerze, jemand geht auf und ab, Banner an der Wand
     Alchemie   – Schmiede und Labor: Esse glüht, der Schmied schlägt Funken, in den Kolben steigen Blasen
     Armeelager – Heerlager bei Nacht (42-tabscene-volk.js ersetzt die alte Rüstkammer; dort auch Figuren und Farben je Volk)
   Ab und zu eine Kleinigkeit je Ort (Takt, Regeln und Zeichen-Werkzeug aus 47-burg.js: bpx, bspr, bflame, bglow).
   Neuer Reiter oder neue Kleinigkeit: Eintrag in TABSC ergänzen ({ n: Name, draw(g, W, H, t), ev: [...] }).
   Die Farben der Tafeln je Reiter stehen in css/stil/ (body[data-bt]). Aufruf: tabScene() aus renderTabs. */
const TSC = { cv: null, key: '' };
/* Pixel in den Farben des gespielten Volkes: die Farbtafel (tsMap, 42-tabscene-volk.js) tauscht Banner, Kleidung,
   Helme, Holz und Himmel; ohne das Modul oder ohne Volk bleibt die Grundfarbe */
const tpx = (g, x, y, w, h, c) =>
  bpx(g, x, y, w, h, (typeof tsMap === 'function' && typeof S !== 'undefined' && S && S.fac && tsMap(S.fac)[c]) || c);
/* feines Detail (halbe Einheiten) im Feinraster (seit 10.12. auch am Handy); ohne Feinraster entfällt es */
const tsFein = g => ((g && g.getTransform && g.getTransform().a) || 1) >= 2;
const tfd = (g, x, y, w, h, c) =>
  tsFein(g) && bfein(g, x, y, w, h, (typeof tsMap === 'function' && typeof S !== 'undefined' && S && S.fac && tsMap(S.fac)[c]) || c);
/* Kulisse des gespielten Volkes (inhalt/voelker/alle/42-kulissen.js); false = keine, dann gilt die alte Zeichnung */
const tsKulisse = (ort, g, W, H, t) => typeof kulZeichne === 'function' && kulZeichne(ort, g, W, H, t);
const TS_SKIN = '#d9a67a',
  TS_DARK = '#1a1614';
/* kleine Figur, 3 breit und 10 hoch; (x, y) = Fußpunkt links, c = Kleidung, f = Schritt 0/1, hat = Helm/Kapuze */
function tsMan(g, x, y, c, f, hat) {
  /* Gestalt und Hautfarbe des gespielten Volkes (42-tabscene-volk.js) */
  if (typeof tsManFolk === 'function') return tsManFolk(g, tpx, tsFolk(), x, y, c, f, hat);
  tpx(g, x, y - 9, 3, 3, TS_SKIN);
  if (hat) tpx(g, x, y - 10, 3, 2, hat);
  tpx(g, x, y - 6, 3, 4, c);
  tpx(g, x, y - 2, 1, f ? 1 : 2, TS_DARK);
  tpx(g, x + 2, y - 2, 1, f ? 2 : 1, TS_DARK);
}
/* Mauer aus Quadern (innen) bzw. Bohlenwand; fester Zufall je Stein */
function tsWall(g, W, H, a, b, c, bw, bh) {
  tpx(g, 0, 0, W, H, a);
  for (let r = 0; r * bh < H; r++)
    for (let k = -1; k * bw < W; k++)
      tpx(g, k * bw + (r % 2 ? bw / 2 : 0) + 1, r * bh + 1, bw - 1, bh - 1, bhash(r, k + 40) < 0.5 ? b : c);
}
const tsFloor = (g, W, H, c, d) => {
  tpx(g, 0, H - 4, W, 4, c);
  tpx(g, 0, H - 4, W, 1, d);
};

const TABSC = {
  /* ── Truppen: Musterplatz vor der Palisade ── */
  units: {
    n: 'Musterplatz',
    draw(g, W, H, t) {
      const gy = H - 4;
      if (!tsKulisse('platz', g, W, H, t)) {
        for (let y = 0; y < gy; y += 3) tpx(g, 0, y, W, 3, ['#1c2038', '#252845', '#33304f', '#4a3a52', '#6b4a4c', '#8a5a44'][Math.min(5, Math.floor(y / 4))]);
        /* Palisade: spitze Pfähle */
        for (let x = 0; x < W; x += 4) {
          tpx(g, x, gy - 11, 3, 11, bhash(x, 5) < 0.5 ? '#3a2a1c' : '#44311f');
          tpx(g, x + 1, gy - 12, 1, 1, '#44311f');
        }
        tsFloor(g, W, H, '#4a3b28', '#5c4a30');
      }
      /* hintere Schicht (nur im Feinraster): eine Rotte marschiert klein und in die Ferne getönt über den Platz */
      if (tsFein(g) && typeof tsFigurFern === 'function') {
        const F = tsFolk(),
          span = W + 60,
          x0 = ((t * 2.2) % span) - 30;
        for (let i = 0; i < 6; i++) {
          const x = x0 - i * 4.5;
          if (x < -4 || x > W + 2) continue;
          tsFigurFern(g, F, x, gy - 1.5, F.cloth[i % 2], Math.floor(t * 4 + i) % 2, F.helm);
          bfein(g, x + 2, gy - 9, 0.5, 7, '#3a3428'); /* Speer */
          bfein(g, x + 2, gy - 9.5, 0.5, 0.5, '#8a8e98');
        }
      }
      /* Fahne links, weht */
      tpx(g, 6, gy - 20, 1, 20, '#2a2018');
      tfd(g, 6, gy - 20, 0.5, 20, '#4a3a28');
      tfd(g, 5.5, gy - 21, 2, 1, '#d9a441'); /* Knauf */
      for (let j = 0; j < 8; j++) {
        const yy = gy - 20 + Math.round(Math.sin(t * 5 - j * 0.8) * (j / 5));
        tpx(g, 7 + j, yy, 1, 4, j % 4 === 1 ? '#d9a441' : '#9c2f2c');
        tfd(g, 7 + j, yy, 1, 0.5, j % 4 === 1 ? '#f0c860' : '#c0443a'); /* Licht am oberen Saum */
        tfd(g, 7 + j, yy + 3.5, 1, 0.5, '#5a1a18'); /* Schatten am unteren Saum */
      }
      /* Waffenständer: Querbalken mit Speeren */
      const rx = 20;
      tpx(g, rx, gy - 6, 12, 1, '#2a2018');
      tpx(g, rx, gy - 6, 1, 6, '#2a2018');
      tpx(g, rx + 11, gy - 6, 1, 6, '#2a2018');
      tfd(g, rx, gy - 6, 12, 0.5, '#5a4428');
      for (let i = 0; i < 4; i++) {
        tpx(g, rx + 2 + i * 3, gy - 13, 1, 13, '#6b5433');
        tpx(g, rx + 2 + i * 3, gy - 15, 1, 2, '#c9ccd6');
        if (tsFein(g)) {
          /* blattförmige Spitze, Lederwicklung, Holzmaserung */
          tfd(g, rx + 2.5 + i * 3, gy - 13, 0.5, 13, '#4a3a22');
          tfd(g, rx + 2 + i * 3, gy - 16, 0.5, 1, '#c9ccd6');
          tfd(g, rx + 2.5 + i * 3, gy - 15, 0.5, 2, '#8f949e');
          tfd(g, rx + 1.5 + i * 3, gy - 14, 2, 0.5, '#6b6e78');
          tfd(g, rx + 2 + i * 3, gy - 10, 1, 1.5, '#3a2a1c');
        }
      }
      if (tsFein(g)) {
        /* Rundschild lehnt am Ständer */
        tfd(g, rx + 8, gy - 4.5, 4, 4.5, '#2a3f7d');
        tfd(g, rx + 7.5, gy - 3.5, 5, 2.5, '#2a3f7d');
        tfd(g, rx + 9.5, gy - 3, 1, 1, '#d9a441');
        tfd(g, rx + 8, gy - 4.5, 4, 0.5, '#4a6aa8');
        tfd(g, rx + 11.5, gy - 3.5, 0.5, 2.5, '#18264a');
      }
      /* zwei Soldaten üben: Schwerter kreuzen sich im Takt, beim Treffen ein Funke */
      const cx = Math.round(W * 0.46),
        f = Math.floor(t * 2.6) % 2;
      tsMan(g, cx - 6, gy, '#7a2e2c', f, '#8f949e');
      tsMan(g, cx + 4, gy, '#2e4a7a', 1 - f, '#8f949e');
      if (tsFein(g)) {
        /* feine Klingen: schmal, mit Parierstange und Griff; beim Treffen kreuzen sie sich, ein Funke springt */
        const klinge = (x, y, dx, dy, n) => {
          for (let i = 0; i < n; i++) tfd(g, x + dx * i * 0.5, y + dy * i * 0.5, 0.5, 0.5, i < 2 ? '#6b5433' : i === 2 ? '#d9a441' : i === n - 1 ? '#ffffff' : '#d8dbe4');
        };
        if (f) {
          klinge(cx - 2.5, gy - 7, 1, -0.6, 9);
          klinge(cx + 3, gy - 7, -1, -0.6, 9);
          tfd(g, cx + 0.5, gy - 10, 0.5, 0.5, '#ffe08a');
          tfd(g, cx, gy - 10.5, 0.5, 0.5, '#ffffff');
          tfd(g, cx + 1, gy - 9.5, 0.5, 0.5, '#ff9a3c');
        } else {
          klinge(cx - 2.5, gy - 6.5, 0.15, -1, 10);
          klinge(cx + 3, gy - 6.5, -0.15, -1, 10);
        }
      } else if (f) {
        tpx(g, cx - 3, gy - 8, 3, 1, '#d8dbe4');
        tpx(g, cx + 1, gy - 8, 3, 1, '#d8dbe4');
        tpx(g, cx, gy - 9, 1, 1, '#ffe08a');
      } else {
        tpx(g, cx - 3, gy - 11, 1, 4, '#d8dbe4');
        tpx(g, cx + 3, gy - 11, 1, 4, '#d8dbe4');
      }
      /* Schütze und Scheibe rechts: alle vier Sekunden fliegt ein Pfeil */
      const ax = Math.round(W * 0.68),
        tx = W - 9,
        p = (t % 4) / 4;
      tsMan(g, ax, gy, '#35603a', 0, '#4a3520');
      if (tsFein(g)) {
        /* Bogen als Bogen: gekrümmtes Holz, straffe Sehne; Scheibe aus Stroh mit Ringen auf einem Dreibein */
        for (let i = 0; i < 13; i++) tfd(g, ax + 4 + Math.round(Math.sin((i / 12) * Math.PI) * 2.5) / 2 + 0.5, gy - 10 + i * 0.5, 0.5, 0.5, '#6b5433');
        tfd(g, ax + 4.5, gy - 10, 0.5, 6.5, '#e8e2d0');
        tfd(g, tx - 2.5, gy - 7, 0.5, 7, '#2a2018');
        tfd(g, tx + 2.5, gy - 7, 0.5, 7, '#2a2018');
        tfd(g, tx, gy - 7, 0.5, 7, '#2a2018');
        tfd(g, tx - 3, gy - 13, 6, 6, '#c9b07a');
        tfd(g, tx - 3.5, gy - 12, 7, 4, '#c9b07a');
        tfd(g, tx - 2.5, gy - 12.5, 5, 5, '#e8e2d0');
        tfd(g, tx - 1.5, gy - 11.5, 3, 3, '#9c2f2c');
        tfd(g, tx - 1, gy - 11, 2, 2, '#e8e2d0');
        tfd(g, tx - 0.5, gy - 10.5, 1, 1, '#d9a441');
        tfd(g, tx - 3.5, gy - 9, 7, 0.5, '#8a7040'); /* Strohband */
        if (p < 0.12) {
          const q = p / 0.12,
            x = ax + 5 + q * (tx - ax - 8),
            y = gy - 8 - Math.sin(q * Math.PI) * 2;
          tfd(g, x, y, 2.5, 0.5, '#c9b28a');
          tfd(g, x + 2.5, y, 0.5, 0.5, '#d8dbe4');
          tfd(g, x - 0.5, y - 0.5, 0.5, 1.5, '#e8e2d0');
        } else {
          tfd(g, tx - 4, gy - 10.5, 3, 0.5, '#c9b28a'); /* steckt */
          tfd(g, tx - 4.5, gy - 11, 0.5, 1.5, '#e8e2d0');
        }
      } else {
        tpx(g, ax + 4, gy - 9, 1, 6, '#6b5433'); /* Bogen */
        tpx(g, tx, gy - 10, 1, 10, '#2a2018');
        tpx(g, tx - 2, gy - 12, 5, 5, '#e8e2d0');
        tpx(g, tx - 1, gy - 11, 3, 3, '#9c2f2c');
        tpx(g, tx, gy - 10, 1, 1, '#e8e2d0');
        if (p < 0.12) tpx(g, ax + 5 + (p / 0.12) * (tx - ax - 8), gy - 8 - Math.sin((p / 0.12) * Math.PI) * 2, 3, 1, '#e8e2d0');
        else tpx(g, tx - 4, gy - 10, 3, 1, '#c9b28a'); /* steckt */
      }
    },
    ev: [
      {
        /* ein Huhn pickt sich über den Platz */
        dur: 9,
        draw(g, W, H, p, s) {
          if (s.d == null) s.d = brand() < 0.5 ? 1 : -1;
          const x = s.d > 0 ? -4 + p * (W + 8) : W + 4 - p * (W + 8),
            peck = Math.floor(p * 30) % 5 === 0;
          bspr(g, peck ? ['....', 'www.', 'wwwr', '.o..'] : ['..wr', 'www.', 'www.', '.o..'], x, H - 8, { w: '#e8e2d0', r: '#c0392b', o: '#d9a441' }, s.d < 0);
        }
      },
      {
        /* der Feldwebel geht mit der Fackel die Reihe ab */
        dur: 10,
        draw(g, W, H, p) {
          const x = Math.round(-4 + p * (W + 8));
          bglow(g, x + 4, H - 14, 9, 0.6);
          tsMan(g, x, H - 4, '#5a4a2a', Math.floor(p * 40) % 2, '#b9a25a');
          tpx(g, x + 4, H - 12, 1, 5, '#4a3520');
          bflame(g, x + 4, H - 12, p * 10, 0);
        }
      }
    ]
  },
  /* ── Charaktere: Halle mit Kamin und Kartentisch ── */
  off: {
    n: 'Halle',
    draw(g, W, H, t) {
      const gy = H - 4;
      tsWall(g, W, H, '#1f1917', '#2a2220', '#2f2623', 10, 5);
      tsFloor(g, W, H, '#3a2a1c', '#4a3624');
      /* Kamin links */
      bglow(g, 12, gy - 4, 22, 0.7 + 0.3 * Math.sin(t * 7) * Math.sin(t * 2.3));
      tpx(g, 4, gy - 13, 17, 13, '#3d3836');
      tpx(g, 3, gy - 14, 19, 2, '#4a4441');
      tpx(g, 7, gy - 9, 11, 9, '#0d0a09');
      tpx(g, 8, gy - 1, 9, 1, '#4a2a16'); /* Scheite */
      bflame(g, 10, gy - 1, t, 0);
      bflame(g, 14, gy - 1, t, 1);
      /* zwei Wandbanner, schwingen leicht */
      [
        [Math.round(W * 0.34), '#7d2a2a'],
        [Math.round(W * 0.8), '#2a3f7d']
      ].forEach(([x, c], i) => {
        const o = Math.round(Math.sin(t * 0.9 + i) * 0.6);
        tpx(g, x - 4, 2, 9, 1, '#4a3b28');
        tpx(g, x - 3 + o, 3, 7, 9, c);
        tpx(g, x - 2 + o, 12, 5, 1, c);
        tpx(g, x - 1 + o, 13, 3, 1, c);
        tpx(g, x - 1 + o, 6, 3, 3, '#d9a441');
      });
      /* Kartentisch mit Kerze und Karte */
      const tx = Math.round(W * 0.48);
      tpx(g, tx - 12, gy - 6, 26, 2, '#5a3d22');
      tpx(g, tx - 10, gy - 4, 2, 4, '#3d2a18');
      tpx(g, tx + 10, gy - 4, 2, 4, '#3d2a18');
      tpx(g, tx - 6, gy - 7, 9, 1, '#e3d3a8'); /* Karte */
      tpx(g, tx + 7, gy - 9, 1, 3, '#e8e2d0'); /* Kerze */
      bglow(g, tx + 7, gy - 11, 7, 0.5 + 0.2 * Math.sin(t * 9));
      bflame(g, tx + 7, gy - 9, t, 2);
      /* eine sitzt und liest, einer geht auf und ab */
      tsMan(g, tx - 16, gy, '#4a2f5a', 0, '#2a1a36');
      const pace = (Math.sin(t * 0.45) + 1) / 2,
        px2 = Math.round(tx + 18 + pace * (W - tx - 30));
      tsMan(g, px2, gy, '#6a5a2a', Math.floor(t * 3) % 2, null);
      /* Thron ganz rechts */
      tpx(g, W - 9, gy - 13, 6, 13, '#4a2a16');
      tpx(g, W - 10, gy - 5, 8, 2, '#7d2a2a');
      tpx(g, W - 7, gy - 15, 2, 2, '#d9a441');
    },
    ev: [
      {
        /* ein Hund trottet durch die Halle */
        dur: 8,
        draw(g, W, H, p, s) {
          if (s.d == null) s.d = brand() < 0.5 ? 1 : -1;
          const x = s.d > 0 ? -7 + p * (W + 14) : W + 7 - p * (W + 14);
          bspr(g, ['t....hh', '.bbbbbh', '.bbbbb.', Math.floor(p * 36) % 2 ? '.l...l.' : '..l.l..'], x, H - 8, { b: '#6b4a2a', h: '#7a5632', t: '#6b4a2a', l: '#3d2a18' }, s.d < 0);
        }
      },
      {
        /* ein Rabe landet auf der Thronlehne und fliegt wieder */
        dur: 9,
        draw(g, W, H, p) {
          const x = W - 9,
            y = H - 4 - 21;
          if (p < 0.15) bspr(g, BSPR.rav[Math.floor(p * 90) % 2], x - (1 - p / 0.15) * 30, y - (1 - p / 0.15) * 8, BPAL);
          else if (p < 0.85) bspr(g, BSPR.sit[Math.floor(p * 9) % 3 === 1 ? 1 : 0], x, y, BPAL, true);
          else bspr(g, BSPR.rav[Math.floor(p * 90) % 2], x - ((p - 0.85) / 0.15) * 34, y - ((p - 0.85) / 0.15) * 10, BPAL);
        }
      }
    ]
  },
  /* ── Alchemie: Schmiede (links) und Labor (rechts) ── */
  ench: {
    n: 'Schmiede',
    draw(g, W, H, t) {
      const gy = H - 4;
      if (!tsKulisse('werk', g, W, H, t)) {
        tsWall(g, W, H, '#141211', '#1d1a19', '#211d1b', 9, 5);
        tsFloor(g, W, H, '#2a2421', '#3a322d');
      }
      /* Kessel, Destille, Werkbank, Regale, Kräuter, Gehilfen (42-werkstatt.js) */
      if (typeof werkstatt === 'function') werkstatt(g, W, H, t);
      /* Esse: gemauerter Ofen, die Öffnung glüht im Takt des Blasebalgs */
      const pulse = 0.65 + 0.35 * Math.sin(t * 2.6);
      bglow(g, 14, gy - 6, 26, pulse);
      tpx(g, 4, gy - 15, 20, 15, '#3d3836');
      tpx(g, 9, gy - 26, 9, 12, '#35302e'); /* Kamin */
      tpx(g, 3, gy - 16, 22, 2, '#4a4441');
      tpx(g, 8, gy - 10, 12, 8, '#3a1408');
      tpx(g, 9, gy - 8, 10, 6, pulse > 0.8 ? '#ffb347' : '#e8742c');
      tpx(g, 11, gy - 6, 6, 3, pulse > 0.8 ? '#ffe08a' : '#ffb347');
      if (tsFein(g)) {
        /* Ziegel der Esse und des Kamins, Kohlen in der Glut */
        for (let r = 0; r < 15; r += 2)
          for (let c = (r / 2) % 2 ? 1 : 0; c < 20; c += 3) if (!(r >= 5 && r < 14 && c >= 4 && c < 16)) tfd(g, 4 + c, gy - 15 + r, 2.5, 0.5, '#2e2a28');
        for (let r = 0; r < 11; r += 2) tfd(g, 9 + ((r / 2) % 2 ? 1.5 : 0), gy - 26 + r, 6, 0.5, '#2a2624');
        tfd(g, 3, gy - 16, 22, 0.5, '#5c5652');
        tfd(g, 8, gy - 10, 12, 0.5, '#5a2410');
        for (let i = 0; i < 6; i++) tfd(g, 10 + i * 1.5, gy - 3 + (i % 2) * 0.5, 1, 0.5, i % 2 ? '#3a1408' : '#8a2a0c');
      }
      /* Blasebalg */
      tpx(g, 26, gy - 5 - Math.round(pulse * 2), 7, 3 + Math.round(pulse * 2), '#5a3d22');
      if (tsFein(g)) for (let i = 0; i < 3; i++) tfd(g, 26.5 + i * 2, gy - 4.5 - Math.round(pulse * 2), 0.5, 2 + Math.round(pulse * 2), '#3a2a18'); /* Falten */
      tpx(g, 25, gy - 2, 3, 1, '#2a2018');
      /* Amboss auf dem Stamm, Schmied mit Hammer: hebt, schlägt – beim Schlag stieben Funken */
      const ax = Math.round(W * 0.36),
        cyc = (t * 1.25) % 1,
        hit = cyc < 0.18;
      tpx(g, ax, gy - 4, 6, 4, '#4a3520');
      tpx(g, ax - 2, gy - 7, 10, 2, '#5d626e');
      tpx(g, ax, gy - 5, 6, 1, '#474b55');
      tpx(g, ax + 2, gy - 8, 4, 1, hit ? '#ffe08a' : '#e8742c'); /* Werkstück */
      if (tsFein(g)) {
        /* Amboss mit Horn, Taille und Fuß; Stamm mit Jahresringen */
        tfd(g, ax - 4, gy - 7, 2, 1, '#5d626e');
        tfd(g, ax - 5, gy - 7, 1, 0.5, '#5d626e');
        tfd(g, ax - 2, gy - 7, 10, 0.5, '#9aa0ac');
        tfd(g, ax + 1, gy - 5, 4, 1, '#474b55');
        tfd(g, ax, gy - 4.5, 6, 0.5, '#3a3d46');
        tfd(g, ax + 0.5, gy - 3, 0.5, 3, '#6b5433');
        tfd(g, ax + 3, gy - 2, 1.5, 0.5, '#2a1c12');
      }
      tsMan(g, ax - 7, gy, '#4a3a2a', 0, null);
      tpx(g, ax - 7, gy - 5, 3, 3, '#6b4a2a'); /* Schürze */
      if (hit) {
        tpx(g, ax - 4, gy - 8, 4, 1, '#6b5433');
        tpx(g, ax, gy - 10, 3, 2, '#8f949e');
        for (let i = 0; i < 5; i++) {
          const a = cyc / 0.18,
            vx = (bhash(i, Math.floor(t * 1.25)) - 0.4) * 12,
            vy = 3 + bhash(i + 9, Math.floor(t * 1.25)) * 6;
          tpx(g, ax + 3 + vx * a, gy - 8 - vy * a + a * a * 6, 1, 1, i % 2 ? '#ffe08a' : '#ff9a3c');
        }
      } else {
        tpx(g, ax - 5, gy - 13, 1, 5, '#6b5433');
        tpx(g, ax - 6, gy - 15, 3, 2, '#8f949e');
      }
      /* Löschtrog */
      tpx(g, ax + 13, gy - 4, 8, 4, '#3d2a18');
      tpx(g, ax + 14, gy - 4, 6, 1, '#3f6a8a');
      tfd(g, ax + 15, gy - 4, 2, 0.5, '#8ab8d8'); /* Glanz auf dem Wasser */
      tfd(g, ax + 13, gy - 2.5, 8, 0.5, '#2a1c10'); /* Reif um den Trog */
      /* Labor: Tisch mit drei Kolben, in denen Blasen steigen; Regal mit Gläsern; Kräuterbund */
      const lx = Math.round(W * 0.72);
      tpx(g, lx - 6, gy - 6, W - lx + 2, 2, '#5a3d22');
      tpx(g, lx - 4, gy - 4, 2, 4, '#3d2a18');
      tpx(g, W - 8, gy - 4, 2, 4, '#3d2a18');
      [
        ['#6bd66b', 0],
        ['#b07cff', 9],
        ['#5fb8ff', 18]
      ].forEach(([c, dx], i) => {
        const x = lx + dx;
        if (x > W - 8) return;
        tpx(g, x + 1, gy - 11, 1, 2, '#c8d4d8'); /* Hals */
        tpx(g, x, gy - 9, 3, 3, c);
        tpx(g, x - 1, gy - 8, 5, 2, c);
        if (tsFein(g)) {
          /* Glas: oben leer und hell, Spiegelung links, Korken */
          tfd(g, x, gy - 9, 3, 1, '#c8d4d8');
          tfd(g, x - 0.5, gy - 8, 0.5, 1.5, '#ffffff');
          tfd(g, x + 1, gy - 11.5, 1, 0.5, '#8a6a44');
          tfd(g, x + 3.5, gy - 8, 0.5, 2, '#00000040');
        }
        const b = (t * 0.9 + i * 0.37) % 1;
        g.globalAlpha = 1 - b;
        tpx(g, x + 1 + Math.round(Math.sin(b * 6 + i)), gy - 12 - b * 7, 1, 1, c);
        g.globalAlpha = 1;
      });
      tpx(g, lx - 2, 5, W - lx - 2, 1, '#4a3520'); /* Regal */
      tfd(g, lx - 2, 5, W - lx - 2, 0.5, '#6b5433');
      tfd(g, lx - 6, gy - 6, W - lx + 2, 0.5, '#7a5632'); /* Tischkante */
      for (let i = 0; lx + i * 5 < W - 6; i++) {
        tpx(g, lx + i * 5, 2, 3, 3, ['#8a5a44', '#4a7a5a', '#7a6a2a', '#5a4a7a'][i % 4]);
        tfd(g, lx + i * 5 + 0.5, 1.5, 2, 0.5, '#c8b890'); /* Deckel */
        tfd(g, lx + i * 5, 2.5, 0.5, 1.5, '#ffffff60');
      }
      for (let i = 0; i < 3; i++) tpx(g, Math.round(W * 0.6) + i * 2, 1, 1, 4 + (i % 2), '#4f7a3a'); /* Kräuter */
    },
    ev: [
      {
        /* das Werkstück zischt im Löschtrog: Dampf steigt auf */
        dur: 4,
        draw(g, W, H, p) {
          const x = Math.round(W * 0.36) + 16;
          for (let i = 0; i < 6; i++) {
            const a = (p * 1.6 + i / 6) % 1;
            g.globalAlpha = 0.5 * (1 - a) * (1 - p);
            tpx(g, x + Math.sin(a * 5 + i) * 3, H - 9 - a * 16, 2, 2, '#c8d4d8');
          }
          g.globalAlpha = 1;
        }
      },
      {
        /* ein Kolben verpufft in bunter Wolke */
        dur: 3,
        draw(g, W, H, p, s) {
          if (s.i == null) s.i = Math.floor(brand() * 2);
          const x = Math.round(W * 0.72) + s.i * 9 + 1,
            c = ['#6bd66b', '#b07cff'][s.i],
            r = 2 + p * 7;
          g.globalAlpha = 0.7 * (1 - p);
          for (let i = 0; i < 8; i++) tpx(g, x + Math.cos(i * 0.8) * r, H - 15 - p * 6 + Math.sin(i * 0.8) * r * 0.6, 2, 2, c);
          g.globalAlpha = 1;
        }
      },
      {
        /* die Esse spuckt einen Funkenregen */
        dur: 2.5,
        draw(g, W, H, p) {
          for (let i = 0; i < 12; i++) {
            const vx = (bhash(i, 77) - 0.3) * 30,
              vy = 8 + bhash(i, 78) * 12;
            g.globalAlpha = 1 - p;
            tpx(g, 14 + vx * p, H - 12 - vy * p + p * p * 22, 1, 1, i % 3 ? '#ff9a3c' : '#ffe08a');
          }
          g.globalAlpha = 1;
        }
      }
    ]
  },
  /* ── Ausrüsten: Rüstkammer ── */
  gear: {
    n: 'Rüstkammer',
    draw(g, W, H, t) {
      const gy = H - 4;
      /* Bohlenwand */
      tpx(g, 0, 0, W, H, '#2a1f17');
      for (let x = 0; x < W; x += 6) tpx(g, x, 0, 1, H, '#211810');
      tsFloor(g, W, H, '#3a2a1c', '#4a3624');
      /* Laterne, pendelt ganz leicht */
      const lx = Math.round(W * 0.5) + Math.round(Math.sin(t * 1.1) * 1);
      bglow(g, lx, 6, 18, 0.55 + 0.1 * Math.sin(t * 8));
      tpx(g, Math.round(W * 0.5), 0, 1, 3, '#3b3f4a');
      tpx(g, lx - 1, 3, 3, 4, '#3b3f4a');
      tpx(g, lx, 4, 1, 2, '#ffe08a');
      /* Rüstungsständer links: Helm und Harnisch, ein Glanzlicht wandert darüber */
      const ax = 8;
      tpx(g, ax + 2, gy - 4, 1, 4, '#3d2a18');
      tpx(g, ax, gy - 12, 5, 8, '#8f949e');
      tpx(g, ax - 1, gy - 11, 7, 2, '#a9aeb9');
      tpx(g, ax + 1, gy - 16, 3, 3, '#8f949e');
      tpx(g, ax + 1, gy - 15, 3, 1, '#2a2d36');
      const gl = (t % 5) / 5;
      if (gl < 0.25) tpx(g, ax + Math.round((gl / 0.25) * 4), gy - 12 + Math.round((gl / 0.25) * 6), 1, 2, '#ffffff');
      /* Schilde an der Wand */
      [
        ['#9c2f2c', 0.2],
        ['#2a3f7d', 0.44],
        ['#35603a', 0.62],
        ['#6a5a2a', 0.74]
      ].forEach(([c, fx]) => {
        const x = Math.round(W * fx);
        tpx(g, x - 2, 1, 5, 6, c);
        tpx(g, x - 1, 7, 3, 1, c);
        tpx(g, x, 8, 1, 1, c);
        tpx(g, x, 3, 1, 2, '#d9a441');
      });
      /* Speerständer */
      const sx = Math.round(W * 0.84);
      tpx(g, sx - 1, gy - 5, 11, 1, '#2a2018');
      for (let i = 0; i < 4; i++) {
        tpx(g, sx + i * 3, gy - 15, 1, 15, '#6b5433');
        tpx(g, sx + i * 3, gy - 17, 1, 2, '#c9ccd6');
      }
      /* Werkbank: der Knappe poliert einen Helm, der Arm geht hin und her */
      const bx = Math.round(W * 0.3);
      tpx(g, bx, gy - 6, 16, 2, '#5a3d22');
      tpx(g, bx + 1, gy - 4, 2, 4, '#3d2a18');
      tpx(g, bx + 13, gy - 4, 2, 4, '#3d2a18');
      tpx(g, bx + 8, gy - 9, 4, 3, '#a9aeb9');
      tsMan(g, bx + 3, gy, '#4a5a6a', 0, null);
      tpx(g, bx + 6 + (Math.floor(t * 3) % 2), gy - 8, 2, 1, '#e8e2d0'); /* Tuch */
      /* Truhe, darauf schläft die Katze: der Schwanz zuckt ab und zu */
      const cx = Math.round(W * 0.6);
      tpx(g, cx, gy - 5, 12, 5, '#5a3d22');
      tpx(g, cx, gy - 5, 12, 1, '#7a5632');
      tpx(g, cx + 5, gy - 3, 2, 2, '#d9a441');
      tpx(g, cx + 2, gy - 7, 6, 2, '#3a3a3e');
      tpx(g, cx + 1, gy - 8, 2, 2, '#3a3a3e');
      tpx(g, cx + 8, gy - (Math.floor(t * 0.7) % 4 === 0 ? 8 : 7), 2, 1, '#3a3a3e');
    },
    ev: [
      {
        /* eine Maus huscht vorbei – die Katze schläft weiter */
        dur: 5,
        draw(g, W, H, p, s) {
          if (s.d == null) s.d = brand() < 0.5 ? 1 : -1;
          const x = s.d > 0 ? -6 + p * (W + 12) : W + 6 - p * (W + 12);
          bspr(g, BSPR.mouse[Math.floor(p * 40) % 2], x, H - 4, BPAL, s.d < 0);
        }
      },
      {
        /* die Katze träumt: ein „z“ steigt auf */
        dur: 5,
        draw(g, W, H, p) {
          const x = Math.round(W * 0.6) + 1 + p * 4,
            y = H - 15 - p * 9;
          g.globalAlpha = Math.sin(p * Math.PI);
          bspr(g, ['zzz', '.z.', 'zzz'], x, y, { z: '#e8e2d0' });
          g.globalAlpha = 1;
        }
      }
    ]
  }
};

/* Die Reiter bleiben beim Scrollen unter der Schritt-Leiste stehen (Florens, 6.12.: „Im Menü verliere ich die Reiter“).
   CSS: .flow > .btabs ist sticky mit top = --stepsh; hier wird die Höhe der Schritt-Leiste gemessen. */
function tabFest() {
  if (typeof document === 'undefined' || !document.getElementById || !document.documentElement || !document.documentElement.style) return;
  const st = document.getElementById('steps'),
    kopf = document.querySelector && document.querySelector('.top'),
    set = (k, v) => document.documentElement.style.setProperty && document.documentElement.style.setProperty(k, v);
  if (st && st.offsetHeight) set('--stepsh', st.offsetHeight + 'px');
  /* Kopfzeile: klebt sie oben (überall außer PC-Aufstellen/-Schlacht), stehen Schritte und Reiter darunter */
  if (kopf && typeof getComputedStyle === 'function') set('--toph', (getComputedStyle(kopf).position === 'sticky' ? kopf.offsetHeight : 0) + 'px');
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', tabFest);
/* Bildstreifen von Rand zu Rand: aus der Spalte (.flow) bis an beide Bildschirmränder ziehen, ohne Bildlaufleiste */
function tsBreit() {
  const c = TSC.cv,
    f = c && c.parentElement,
    w = document.documentElement && document.documentElement.clientWidth;
  if (!c || !f || !f.getBoundingClientRect || !w) return;
  const x = Math.round(f.getBoundingClientRect().left);
  c.style.width = w + 'px';
  c.style.marginLeft = -x + 'px';
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => TSC.cv && tsBreit());
/* nach jedem Zeichnen der Reiter (renderTabs): Reiter am body vermerken (Farben in css/stil/), Bild anstoßen */
function tabScene() {
  if (typeof document === 'undefined' || !document.body || !document.body.dataset) return;
  const on = S.phase === 'build' && S.step === 'build' && TABSC[S.btab];
  document.body.dataset.bt = on ? S.btab : '';
  tabFest();
  /* Draft: eigener Streifen „Steinbruch und Markt“ (42-markt.js) */
  if (typeof draftScene === 'function') draftScene();
  if (typeof burgLayer !== 'function' || typeof document.createElement !== 'function') return;
  if (!TSC.cv) {
    /* Bildstreifen direkt unter der Reiter-Leiste, über die ganze Bildschirmbreite (Florens, 12.12.: „Bildleiste in allen
       Reitern bildschirmbreit“; vorher erstes Kind der Tafel #resP und so breit wie sie – je Reiter verschieden) */
    const reiter = document.getElementById('btabs');
    if (!reiter || !reiter.after) return;
    const c = document.createElement('canvas');
    if (!c.getContext) return;
    c.id = 'tabScene';
    c.className = 'tabsc';
    c.setAttribute('aria-hidden', 'true');
    reiter.after(c);
    TSC.cv = c;
    burgLayer({
      /* erst die billige Prüfung (nur beim Rüsten), dann offsetParent: das zwingt den Browser, die Seite zu vermessen –
         in der Schlacht lief das bei jedem Bild und malte den unsichtbaren Streifen weiter (Haker-Protokoll 3.12.) */
      cv: () => (TSC.cv && S.phase === 'build' && S.step === 'build' && TABSC[S.btab] && TSC.cv.offsetParent ? TSC.cv : null),
      /* zwei Bildschirmpunkte je Pixel; am PC ist der Streifen höher (css/stil/) – dort Feinraster: die Szenen zeichnen
         in Einheiten zu 2 × 2 Pixeln, die Kulissen (42-kulissen.js) mit Einzelpixeln dazwischen (Florens, 10.12.:
         „etwas detailreicher, etwas hochauflösender. trotzdem pixel grafik“) */
      /* Handy (Streifen unter 120 CSS-Pixel hoch): 1 Bildschirmpunkt je Pixel, Einheiten zu 2 – gleich groß wie vorher,
         aber mit den feinen Teilen wie am PC (Florens, 10.12.: „Einige der Grafiken dazwischen sind noch im alten lowfi
         Pixelstil“, claude/pixel-menues.md) */
      px: () => (TSC.cv && TSC.cv.clientHeight >= 120 ? 2 : 1),
      k: () => 2,
      draw(g, W, H, t, L) {
        /* Reiter gewechselt: andere Kleinigkeiten, laufende bricht ab */
        if (TSC.key !== S.btab) {
          TSC.key = S.btab;
          L.ev = TABSC[S.btab].ev;
          L.cur = null;
          L.next = 0;
        }
        /* Midjourney-Bild des Ortes (42-streifen-bild.js); sonst die gezeichnete Szene mit ihren Kleinigkeiten */
        const bild = typeof sbZeichne === 'function' && sbZeichne(SB_ORT[S.btab], g, W, H, t);
        L.ev = bild ? [] : TABSC[S.btab].ev;
        if (bild) L.cur = null; /* Kleinigkeiten passen zur Zeichnung, nicht zum Bild */
        if (!bild) TABSC[S.btab].draw(g, W, H, t);
      },
      /* vordere Schicht der Kulisse vor Figuren und Kleinigkeiten (42-kulissen.js kulVorn) */
      after(g, W, H, t) {
        const ort = { units: 'platz', ench: 'werk', gear: 'lager' }[S.btab];
        if (ort && typeof kulVorn === 'function' && !(typeof SBLD !== 'undefined' && SBLD.gezeichnet)) kulVorn(ort, g, W, H, t);
      },
      ev: []
    });
  }
  TSC.cv.title = on ? TABSC[S.btab].n : '';
  if (on) tsBreit();
  if (on && typeof burgKick === 'function') burgKick();
}
