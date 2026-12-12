/* Autobattler · Bildstreifen des Reiters „Magie“: die Turmstube der Magier (Florens, 12.12.: „Mit schöner Bildleiste“).
   Nachts im Turm: Säulen, Bogenfenster mit Mond, Sternen und fernem Wetterleuchten, Regale voller Bücher (einige
   glimmen), Kristalle an Ketten, Kerzen. Der Raum ist in Abschnitte zu ABS Einheiten geteilt und wird nach rechts
   fortgesetzt (am PC breiter Streifen); der erste Abschnitt zeigt immer den Bannkreis mit dem Beschwörer, die
   folgenden wechseln: Lesepult mit Himmelsuhr und Eule · Tisch mit Kristallkugel, Rollen und Spiegel · Kessel,
   Runenstein und Fernrohr · wieder ein Bannkreis. Dazu Sternkarten-Teppiche und Spinnweben.
   Kleinigkeiten (ev): eine Eule fliegt durch, ein Irrlicht schwebt vorbei, ein Buch flattert von Regal zu Regal.
   Feines Detail (tfd) nur im Feinraster wie die übrigen Streifen (42-tabscene.js). Eintrag: TABSC.magie. */
const MGB = {
  abs: 110,
  wand: ['#17131f', '#1f1a2a', '#241e30'],
  stein: '#2e2840',
  buecher: ['#6b2a2a', '#2a4a6b', '#3a5a2a', '#6b5a2a', '#4a2a6b', '#2a5a5a', '#7a4a1a'],
  licht: '#b48cff'
};

/* Säule mit Kapitell und Sockel */
function mgbSaeule(g, x, H, gy) {
  tpx(g, x, 2, 4, gy - 2, '#2b2538');
  tpx(g, x - 1, 2, 6, 2, '#3a3350');
  tpx(g, x - 1, gy - 2, 6, 2, '#3a3350');
  tfd(g, x, 4, 0.5, gy - 6, '#3e3654');
  tfd(g, x + 3.5, 4, 0.5, gy - 6, '#1c1828');
}
/* Bogenfenster: Nachthimmel, Sterne funkeln, der Mond nur im ersten Fenster; ab und zu Wetterleuchten */
function mgbFenster(g, x, t, mond, k) {
  const blitz = (t * 0.37 + k * 0.29) % 9 < 0.12;
  tpx(g, x, 6, 10, 14, blitz ? '#3a3a6a' : '#0c0f24');
  tpx(g, x + 1, 5, 8, 1, blitz ? '#3a3a6a' : '#0c0f24');
  tpx(g, x + 2, 4, 6, 1, '#2e2840');
  for (let i = 0; i < 5; i++) {
    const sx = x + 1 + Math.floor(bhash(i, k + 3) * 8),
      sy = 6 + Math.floor(bhash(k + 7, i) * 9);
    if (Math.floor(t * 1.5 + i * 1.7) % 4) tfd(g, sx, sy, 0.5, 0.5, i % 2 ? '#e8e2ff' : '#b8b0e0');
  }
  if (mond) {
    tpx(g, x + 6, 8, 3, 3, '#f0ead0');
    tfd(g, x + 6, 8, 1, 1, '#0c0f24');
    tfd(g, x + 7.5, 10, 0.5, 0.5, '#d8d0b0');
  }
  /* Sprossen und Bank */
  tpx(g, x + 4, 5, 1, 15, '#3a3350');
  tpx(g, x, 12, 10, 1, '#3a3350');
  tpx(g, x - 1, 20, 12, 1, '#3a3350');
  tfd(g, x - 1, 20, 12, 0.5, '#4a4266');
}
/* Regal mit Büchern, manche glimmen im Takt */
function mgbRegal(g, x, gy, t, k) {
  const h = Math.min(20, gy - 6);
  tpx(g, x, gy - h, 18, h, '#2e2218');
  for (let r = 0; r * 6 < h - 2; r++) {
    const y = gy - h + 1 + r * 6;
    tpx(g, x, y + 5, 18, 1, '#4a3626');
    for (let b = 0; b < 8; b++) {
      const c = MGB.buecher[Math.floor(bhash(b + r * 9, k) * MGB.buecher.length)],
        hb = 4 + (bhash(r, b + k) < 0.4 ? 0 : 1);
      tpx(g, x + 1 + b * 2, y + 5 - hb, 2, hb, c);
      tfd(g, x + 1 + b * 2, y + 5 - hb + 1, 2, 0.5, '#d9a441');
      if (bhash(b, r + k * 3) < 0.12 && Math.sin(t * 2 + b) > 0.3) tfd(g, x + 1 + b * 2, y + 5 - hb, 2, hb, '#b48cff');
    }
  }
  /* Schädel und Kerze oben */
  tpx(g, x + 2, gy - h - 2, 2, 2, '#d8d0b8');
  tfd(g, x + 2.5, gy - h - 1.5, 0.5, 0.5, '#1a1614');
  tpx(g, x + 14, gy - h - 3, 1, 3, '#e8e2d0');
  bflame(g, x + 14, gy - h - 4, t, k);
}
/* Kristall an einer Kette, pendelt leicht */
function mgbKristall(g, x, t, k, c) {
  const dx = Math.round(Math.sin(t * 0.9 + k) * 1);
  for (let y = 0; y < 7; y++) tfd(g, x + dx * (y / 7), y, 0.5, 0.5, '#5a5468');
  tpx(g, x + dx, 7, 2, 3, c);
  tfd(g, x + dx, 7, 0.5, 1, '#ffffff');
  bglow(g, x + dx + 1, 9, 5, 0.18 + 0.1 * Math.sin(t * 2 + k));
}
/* Bannkreis am Boden mit kreisenden Steinen und Beschwörer */
function mgbBannkreis(g, cx, gy, t) {
  const p = 0.5 + 0.5 * Math.sin(t * 2.2);
  bglow(g, cx, gy - 2, 18, 0.3 + 0.3 * p);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283;
    tpx(g, Math.round(cx + Math.cos(a) * 14), Math.round(gy - 1 + Math.sin(a) * 2), 1, 1, i % 4 === Math.floor(t * 4) % 4 ? '#e0ccff' : '#7a58b8');
  }
  /* innerer Ring und aufsteigende Funken */
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283 - t * 0.5;
    tfd(g, cx + Math.cos(a) * 8, gy - 1 + Math.sin(a) * 1.2, 0.5, 0.5, '#c8a8ff');
  }
  for (let i = 0; i < 6; i++) {
    const p2 = (t * 0.45 + i / 6) % 1;
    tfd(g, cx + Math.sin(i * 2.4 + p2 * 4) * (10 - p2 * 6), gy - 2 - p2 * 18, 0.5, 0.5, p2 < 0.6 ? '#e0ccff' : '#7a58b8');
  }
  /* fünf Steine kreisen über dem Kreis, in den Farben der Elemente */
  ['#e8742c', '#3a8ae0', '#c8ccd8', '#6b8a3a', '#4a2e78'].forEach((c, i) => {
    const a = t * 0.8 + (i / 5) * 6.283,
      x = cx + Math.cos(a) * 9,
      y = gy - 11 + Math.sin(a) * 2;
    tpx(g, Math.round(x), Math.round(y), 2, 2, c);
    tfd(g, Math.round(x), Math.round(y), 0.5, 0.5, '#ffffff');
  });
  /* Arkan in der Mitte, schwebt */
  const ay = Math.round(gy - 14 + Math.sin(t * 1.7) * 1.5);
  tpx(g, cx - 1, ay, 3, 3, '#9a62d1');
  tfd(g, cx - 0.5, ay, 1, 1, '#e0ccff');
  bglow(g, cx, ay + 1, 7, 0.35 + 0.2 * p);
  /* Beschwörer links vom Kreis, die Hände gehoben */
  const mx = cx - 20,
    f = Math.floor(t * 1.2) % 2;
  tsMan(g, mx, gy, '#4a2a6b', 0, '#2a1a40');
  tpx(g, mx - 1, gy - 7 - f, 1, 2, '#d9a67a');
  tpx(g, mx + 3, gy - 7 - (1 - f), 1, 2, '#d9a67a');
  tfd(g, mx + 3.5, gy - 8.5 - (1 - f), 0.5, 0.5, '#e0ccff');
  /* Stab rechts vom Kreis an der Wand */
  tpx(g, cx + 19, gy - 14, 1, 14, '#5a4030');
  tpx(g, cx + 18, gy - 16, 3, 2, '#9a62d1');
}
/* Lesepult mit offenem Buch, Leser, Himmelsuhr (Planeten kreisen) */
function mgbPult(g, x, gy, t, k) {
  tpx(g, x + 5, gy - 6, 2, 6, '#3a2a1c');
  tpx(g, x + 3, gy - 7, 6, 1, '#5a4030');
  tpx(g, x + 3, gy - 8, 3, 1, '#e6d3a3');
  tpx(g, x + 6, gy - 8, 3, 1, '#d6c393');
  if (Math.floor(t * 0.5 + k) % 3 === 0) tfd(g, x + 5.5, gy - 9, 1, 0.5, '#e6d3a3'); /* Seite wird umgeblättert */
  tsMan(g, x, gy, '#2a3a6b', Math.floor(t * 0.6 + k) % 2, '#1a2440');
  /* Himmelsuhr */
  const ox = x + 22,
    oy = gy - 12;
  tpx(g, ox, oy + 4, 1, 8, '#6b5433');
  tpx(g, ox - 2, gy - 1, 5, 1, '#6b5433');
  tpx(g, ox - 1, oy + 3, 3, 1, '#d9a441');
  tpx(g, ox, oy, 1, 1, '#ffd060');
  bglow(g, ox, oy, 4, 0.25);
  for (let i = 0; i < 3; i++) {
    const a = t * (0.6 + i * 0.35) + i * 2,
      r = 3 + i * 2;
    tfd(g, ox + Math.cos(a) * r, oy + Math.sin(a) * r * 0.4, 1, 1, ['#8ab8e8', '#e8742c', '#c8ccd8'][i]);
  }
}
/* Tisch mit Kristallkugel, Rollen und Tintenfass */
function mgbTisch(g, x, gy, t, k) {
  tpx(g, x, gy - 6, 16, 1, '#5a4030');
  tpx(g, x + 1, gy - 5, 1, 5, '#3a2a1c');
  tpx(g, x + 14, gy - 5, 1, 5, '#3a2a1c');
  const p = 0.5 + 0.5 * Math.sin(t * 1.6 + k);
  tpx(g, x + 3, gy - 10, 4, 4, p > 0.6 ? '#8a6ad8' : '#6a4ab8');
  tfd(g, x + 3.5, gy - 9.5, 1, 1, '#e0ccff');
  tpx(g, x + 3, gy - 7, 4, 1, '#d9a441');
  bglow(g, x + 5, gy - 8, 7, 0.2 + 0.25 * p);
  tpx(g, x + 9, gy - 8, 4, 2, '#e6d3a3');
  tfd(g, x + 9, gy - 8, 0.5, 2, '#9c2f2c');
  tpx(g, x + 12, gy - 9, 2, 3, '#e6d3a3');
  tpx(g, x + 8, gy - 7, 1, 1, '#1a1614');
  tfd(g, x + 8.5, gy - 9, 0.5, 2, '#e8e2d0'); /* Feder */
  /* Rollenständer daneben */
  tpx(g, x + 18, gy - 12, 8, 12, '#2e2218');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tpx(g, x + 19 + c * 2, gy - 11 + r * 4, 2, 2, bhash(r, c + k) < 0.5 ? '#e6d3a3' : '#c4ac78');
}

/* Wandteppich mit Sternkarte */
function mgbTeppich(g, x, t, k) {
  tpx(g, x, 4, 8, 12, '#2a1a40');
  tpx(g, x - 1, 3, 10, 1, '#5a4030');
  for (let i = 0; i < 6; i++) tfd(g, x + 1 + bhash(i, k) * 6, 5 + bhash(k, i + 2) * 9, 0.5, 0.5, Math.floor(t + i) % 3 ? '#d9a441' : '#fff4d0');
  tfd(g, x + 1, 9, 6, 0.5, '#4a2e78');
  tpx(g, x + 3, 9, 2, 2, '#d9a441');
  for (let i = 0; i < 4; i++) tfd(g, x + 0.5 + i * 2, 16, 0.5, 1, '#d9a441'); /* Fransen */
}
/* Spinnweben in der Ecke unter der Decke */
function mgbNetz(g, x, flip) {
  for (let i = 0; i < 4; i++) {
    tfd(g, x + (flip ? -i : i), 2 + i, 0.5, 0.5, '#4a4458');
    tfd(g, x + (flip ? -i * 0.5 : i * 0.5), 2 + i * 1.5, 0.5, 0.5, '#3a3448');
  }
}
/* Eule auf der Stange, blinzelt ab und zu */
function mgbEule(g, x, gy, t, k) {
  tpx(g, x, gy - 12, 1, 12, '#3a2a1c');
  tpx(g, x - 3, gy - 12, 7, 1, '#5a4030');
  const zu = (t * 0.7 + k) % 5 < 0.15;
  bspr(g, ['.b.b.', 'bwbwb', zu ? 'bbbbb' : 'bobob', 'bbbbb', '.bbb.'], x - 2, gy - 17, { b: '#6b5440', w: '#8a7258', o: '#ffd060' });
}
/* Spiegel: der Rahmen glänzt, im Glas zieht ein Schimmer vorbei */
function mgbSpiegel(g, x, gy, t) {
  tpx(g, x, gy - 16, 7, 16, '#6b5433');
  tpx(g, x + 1, gy - 15, 5, 13, '#2a3a4a');
  const sy = gy - 15 + ((t * 4) % 13);
  tfd(g, x + 1, sy, 5, 0.5, '#8ab8e8');
  tfd(g, x + 1.5, gy - 14, 0.5, 4, '#c8e0f0');
  tpx(g, x + 2, gy - 17, 3, 1, '#d9a441');
}
/* Kessel mit violetten Blasen */
function mgbKessel(g, x, gy, t, k) {
  bglow(g, x + 4, gy - 1, 7, 0.4);
  tpx(g, x + 1, gy - 1, 7, 1, '#e8742c');
  tpx(g, x, gy - 6, 9, 5, '#2a2a30');
  tpx(g, x - 1, gy - 7, 11, 1, '#3a3a44');
  tpx(g, x + 1, gy - 7, 7, 1, '#7a4ab8');
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.6 + i / 3 + k * 0.1) % 1;
    tfd(g, x + 2 + i * 2.5 + Math.sin(p * 9) * 0.5, gy - 8 - p * 9, 1, 1, p < 0.7 ? '#b48cff' : '#5a4a70');
  }
}
/* Runenstein auf einem Sockel, die Rune glimmt */
function mgbRune(g, x, gy, t, k) {
  tpx(g, x, gy - 4, 6, 4, '#3a3350');
  tpx(g, x + 1, gy - 10, 4, 6, '#5d5a62');
  const a = 0.5 + 0.5 * Math.sin(t * 1.8 + k);
  tpx(g, x + 2, gy - 9, 1, 4, a > 0.5 ? '#c8a8ff' : '#7a58b8');
  tfd(g, x + 1.5, gy - 8, 2, 0.5, a > 0.5 ? '#c8a8ff' : '#7a58b8');
  bglow(g, x + 3, gy - 7, 5, 0.15 + 0.2 * a);
}
/* Fernrohr auf Dreibein, zum Fenster gerichtet */
function mgbFernrohr(g, x, gy) {
  tpx(g, x, gy - 7, 1, 7, '#3a2a1c');
  tpx(g, x + 3, gy - 7, 1, 7, '#3a2a1c');
  tpx(g, x + 1, gy - 9, 2, 2, '#6b5433');
  for (let i = 0; i < 6; i++) tpx(g, x - 1 - i, gy - 10 - Math.round(i * 0.6), 2, 1, i > 3 ? '#d9a441' : '#8a6a3a');
}

if (typeof TABSC !== 'undefined') {
  TABSC.magie = {
    n: 'Turmstube',
    draw(g, W, H, t) {
      const gy = H - 4,
        A = MGB.abs;
      tsWall(g, W, H, MGB.wand[0], MGB.wand[1], MGB.wand[2], 6, 4);
      /* Decke mit Balken */
      tpx(g, 0, 0, W, 2, '#120f1a');
      for (let x = 0; x < W; x += 12) tpx(g, x, 0, 2, 3, '#2a2018');
      tsFloor(g, W, H, '#241d2e', '#3a3248');
      for (let i = 0; i * A < W + A; i++) {
        const x0 = i * A,
          art = i === 0 ? 0 : i % 4;
        mgbSaeule(g, x0 + 2, H, gy);
        mgbNetz(g, x0 + 7, false);
        mgbFenster(g, x0 + 11, t, i === 0, i);
        mgbRegal(g, x0 + 25, gy, t, i);
        mgbTeppich(g, x0 + 46, t, i);
        mgbKristall(g, x0 + 58, t, i, ['#9a62d1', '#3a8ae0', '#e8742c'][i % 3]);
        mgbKristall(g, x0 + 96, t, i + 5, ['#6b8a3a', '#d9a441', '#c8ccd8'][i % 3]);
        if (art === 0) mgbBannkreis(g, x0 + 78, gy, t);
        else if (art === 1) {
          mgbPult(g, x0 + 58, gy, t, i);
          mgbEule(g, x0 + 98, gy, t, i);
        } else if (art === 2) {
          mgbTisch(g, x0 + 58, gy, t, i);
          mgbSpiegel(g, x0 + 92, gy, t);
        } else {
          mgbKessel(g, x0 + 60, gy, t, i);
          mgbRune(g, x0 + 76, gy, t, i);
          mgbFernrohr(g, x0 + 98, gy);
        }
        /* Kerzen am Boden */
        [x0 + 46, x0 + 106].forEach((x, j) => {
          tpx(g, x, gy - 3, 1, 3, '#e8e2d0');
          bflame(g, x, gy - 4, t, i * 2 + j);
          bglow(g, x, gy - 5, 5, 0.35);
        });
      }
    },
    ev: [
      {
        /* eine Eule fliegt durch die Stube */
        dur: 6,
        draw(g, W, H, p, s) {
          if (s.d == null) s.d = brand() < 0.5 ? 1 : -1;
          const x = s.d > 0 ? -6 + p * (W + 12) : W + 6 - p * (W + 12),
            y = 8 + Math.sin(p * 12) * 2,
            auf = Math.floor(p * 40) % 2;
          bspr(g, auf ? ['w...w', 'wbbbw', '.bob.', '..b..'] : ['.....', 'wbbbw', 'wbobw', '..b..'], x, y, { w: '#8a7258', b: '#6b5440', o: '#ffd060' }, s.d < 0);
        }
      },
      {
        /* ein Irrlicht schwebt langsam vorbei */
        dur: 10,
        draw(g, W, H, p, s) {
          if (s.y == null) s.y = 10 + brand() * (H - 22);
          const x = p * (W + 8) - 4,
            y = s.y + Math.sin(p * 18) * 3;
          bglow(g, x, y, 6, 0.5);
          tpx(g, Math.round(x), Math.round(y), 1, 1, '#cfe8a0');
        }
      },
      {
        /* ein Buch flattert von einem Regal zum nächsten */
        dur: 5,
        draw(g, W, H, p, s) {
          if (s.x0 == null) s.x0 = 30 + Math.floor(brand() * Math.max(1, W / MGB.abs)) * MGB.abs;
          const x = s.x0 + p * 40,
            y = 8 + Math.sin(p * 3.14) * -4 + 6,
            auf = Math.floor(p * 30) % 2;
          bspr(g, auf ? ['r.r', 'rpr'] : ['...', 'rpr', '.r.'], x, y, { r: '#6b2a2a', p: '#e6d3a3' });
        }
      }
    ]
  };
}
