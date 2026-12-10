/* Autobattler · Werkstatt im Bildstreifen „Alchemie“ (Florens, 10.12.: „in den bildstreifen kann viel viel mehr zu
   sehen sein. vor allem bei der alchemie“).

   Zwischen Esse, Amboss und Labortisch (42-tabscene.js, TABSC.ench) füllt sich die Werkstatt mit Stationen:
   brodelnder Kessel mit Rührer, Destille mit tropfendem Kolben, Werkbank mit Mörser, Buch und Waage, Kisten mit
   Erz, dazu ein besonderes Stück des Volkes. An der Wand hängen Regale mit Gläsern und Büchern, Kräuterbündel und
   Laternen; aus dem Kamin steigt Rauch, ein Gehilfe trägt Säcke zwischen Esse und Labor.

   Aufbau:
   - Stationen (WERK_STATION): b = Breite in Einheiten, fest(w, x) malt das Stehende (einmal in einen Puffer,
     42-kulissen.js kulStehend), leben(w, x) das Bewegte (Dampf, Blasen, Flammen, Tropfen) in jedem Bild.
     Eine neue Station = ein Eintrag hier und ihr Name in WERK_REIHE.
   - Volk: die Kulisse liefert werk.stil (Farben und das besondere Stück, inhalt/voelker/<v>/<v>-kulisse.js);
     fehlt sie, gilt WERK_STIL. Besondere Stücke stehen in WERK_BESONDER.
   - Nahes steht fest (Florens, 10.12.): nur Figuren, Rauch, Funken, Flammen und Flüssigkeiten bewegen sich.
   - Leistung: das Stehende kostet je Bild nur ein drawImage; das Bewegte sind wenige Dutzend Pixel.
   Lädt nach 42-kulissen.js (kulO, kulPuffer, kulStehend, kulVolk, kulH) und 42-tabscene.js (tsMan). */

const WERK_STIL = {
  trank: ['#6bd66b', '#3a8a3a'], /* Kessel: Oberfläche hell, Tiefe */
  dampf: '#d8e4d8',
  kessel: ['#2a2a30', '#4a4a54'], /* Metall dunkel, Glanz */
  holz: ['#3d2a18', '#6b4a2a'],
  glas: ['#6bd66b', '#b07cff', '#5fb8ff', '#e8742c', '#d84a4a', '#e8d46b'],
  buch: ['#6a1f28', '#2a4a6a', '#3a5a2a', '#6a5a2a', '#4a2a5a'],
  kraut: ['#4f7a3a', '#6a8a3a', '#7a5a8a', '#8a6a3a'],
  licht: '#ffcf6b',
  besonder: 'kristall'
};
/* Stil des gespielten Volkes: Grundstil, überschrieben von werk.stil der Kulisse */
function werkStil() {
  const K = typeof kulVolk === 'function' && kulVolk();
  return Object.assign({}, WERK_STIL, (K && K.werk && K.werk.stil) || {});
}

/* ── Stationen am Boden ── w = Zeichen-Helfer (werkW), x = linker Rand in Einheiten des Streifens ── */
const WERK_STATION = {
  /* Kessel auf dem Dreibein, darunter Feuer; im Bild: Blasen, Dampf, Flammen */
  kessel: {
    b: 18,
    fest(w, x) {
      const { P, d, gy, st } = w,
        cx = x + 9,
        py = gy - 12;
      /* Dreibein und Scheite */
      for (let i = 0; i < 12; i++) {
        P(cx - 8 + i * 0.25, gy - i, 0.5, 1, '#1a1614');
        P(cx + 7.5 - i * 0.25, gy - i, 0.5, 1, '#1a1614');
      }
      P(cx - 4, gy - 1, 8, 1, st.holz[0]);
      d(cx - 3, gy - 1, 3, 0.5, st.holz[1]);
      d(cx + 1, gy - 2, 3, 1, st.holz[0]);
      /* bauchiger Topf: Reihen nach einer Ellipse, oben Rand, Glanz links */
      for (let y = 0; y < 8; y += 0.5) {
        const hw = 6.5 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 2.5) / 6, 2)));
        P(cx - hw, py + y, hw * 2, 0.5, st.kessel[0]);
      }
      P(cx - 7, py - 0.5, 14, 1, st.kessel[1]);
      d(cx - 7, py - 0.5, 14, 0.5, '#8a8a96');
      d(cx - 5, py + 1.5, 0.5, 3, st.kessel[1]);
      d(cx - 4.5, py + 1, 0.5, 1, '#8a8a96');
      /* Henkel */
      d(cx - 8, py + 0.5, 1, 0.5, st.kessel[1]);
      d(cx + 7, py + 0.5, 1, 0.5, st.kessel[1]);
      /* Trank: Oberfläche */
      P(cx - 6, py - 1, 12, 0.5, st.trank[1]);
      d(cx - 5, py - 1, 7, 0.5, st.trank[0]);
    },
    leben(w, x) {
      const { P, t, gy, st, o } = w,
        cx = x + 9,
        py = gy - 12;
      o.schein(cx + o.R, gy - 2, 9, 0.55 + 0.25 * Math.sin(t * 7));
      o.flamme(cx - 2 + o.R, gy - 1, 1);
      o.flamme(cx + 2 + o.R, gy - 1, 2);
      /* Blasen auf der Oberfläche */
      for (let i = 0; i < 4; i++) {
        const ph = (t * 1.3 + i * 0.29) % 1,
          bx = cx - 5 + kulH(i, Math.floor(t * 1.3 + i * 0.29)) * 10;
        if (ph < 0.6) P(bx, py - 1.5 - (ph > 0.4 ? 0.5 : 0), ph > 0.3 ? 1 : 0.5, 0.5, st.trank[0]);
      }
      /* Dampf: Wölkchen steigen, treiben zur Seite und vergehen */
      for (let i = 0; i < 6; i++) {
        const a = (t * 0.35 + i / 6) % 1,
          r = 1 + a * 2;
        o.a(0.45 * (1 - a));
        P(cx - 2 + Math.sin(a * 6 + i) * 3 + a * 4, py - 2 - a * (py - 1), r, r, a < 0.3 ? st.trank[0] : st.dampf);
      }
      o.a(1);
    },
    /* Rührer: steht links am Kessel und zieht die Kelle im Kreis */
    figur: { dx: -4, ruehr: true }
  },
  /* Destille: Kolben über der Flamme, Glasrohr zur Vorlage, es tropft */
  destille: {
    b: 22,
    fest(w, x) {
      const { P, d, gy, st } = w,
        ty = gy - 7;
      /* Tisch */
      P(x, ty, 22, 1, st.holz[1]);
      d(x, ty, 22, 0.5, '#8a6a44');
      P(x + 1, ty + 1, 1, 6, st.holz[0]);
      P(x + 20, ty + 1, 1, 6, st.holz[0]);
      P(x + 1, gy - 2, 20, 0.5, st.holz[0]);
      /* Brenner und Gestell */
      P(x + 3, ty - 2, 4, 2, '#3a3a40');
      d(x + 3, ty - 2, 4, 0.5, '#6a6a74');
      d(x + 2.5, ty - 6, 0.5, 4, '#5a5a64');
      d(x + 7, ty - 6, 0.5, 4, '#5a5a64');
      /* Kolben: Kugel, darin der Trank */
      const kx = x + 5,
        ky = ty - 6;
      for (let y = -3; y <= 3; y += 0.5) {
        const hw = Math.sqrt(Math.max(0, 9 - y * y));
        P(kx - hw, ky + y, hw * 2, 0.5, y > 0 ? st.glas[1] : '#b8c8cc');
      }
      d(kx - 2, ky - 2, 0.5, 1.5, '#ffffff');
      /* Hals und Rohr schräg nach rechts unten zur Vorlage */
      P(kx, ky - 5, 1, 2.5, '#b8c8cc');
      for (let i = 0; i < 22; i++) d(kx + 0.5 + i * 0.5, ky - 5 + i * 0.25, 0.5, 0.5, '#c8d8dc');
      /* Vorlage auf dem Tisch */
      const vx = x + 16;
      P(vx, ty - 4, 4, 4, '#b8c8cc');
      P(vx + 1, ty - 5.5, 2, 1.5, '#b8c8cc');
      P(vx, ty - 2, 4, 2, st.glas[1]);
      d(vx + 0.5, ty - 3.5, 0.5, 2, '#ffffff');
      /* Gläser und ein Trichter am Tischende */
      P(x + 10, ty - 3, 2, 3, st.glas[3]);
      d(x + 10, ty - 3.5, 2, 0.5, '#8a6a44');
      P(x + 12.5, ty - 2, 1.5, 2, st.glas[5]);
    },
    leben(w, x) {
      const { P, t, gy, st, o } = w,
        ty = gy - 7,
        kx = x + 5,
        ky = ty - 6;
      o.flamme(kx + o.R, ty - 2, 3);
      /* es kocht im Kolben */
      for (let i = 0; i < 3; i++) {
        const a = (t * 1.6 + i / 3) % 1;
        P(kx - 1.5 + i * 1.5, ky + 2.5 - a * 3, 0.5, 0.5, '#ffffff');
      }
      /* Tropfen am Rohrende, fällt in die Vorlage */
      const a = (t * 0.8) % 1,
        rx = kx + 11;
      if (a < 0.6) P(rx, ky + 0.5, 0.5, 0.5 + a, st.glas[1]);
      else P(rx, ky + 1 + (a - 0.6) * 10, 0.5, 0.5, st.glas[1]);
    }
  },
  /* Werkbank: Mörser, offenes Buch, Waage, Kerze, Schriftrollen; davor reibt ein Gelehrter */
  werkbank: {
    b: 22,
    fest(w, x) {
      const { P, d, gy, st } = w,
        ty = gy - 7;
      P(x, ty, 22, 1.5, st.holz[1]);
      d(x, ty, 22, 0.5, '#8a6a44');
      P(x + 1, ty + 1.5, 1.5, 5.5, st.holz[0]);
      P(x + 19.5, ty + 1.5, 1.5, 5.5, st.holz[0]);
      /* Mörser */
      P(x + 1, ty - 2, 4, 2, '#6a6a74');
      P(x + 0.5, ty - 2.5, 5, 0.5, '#8a8a96');
      d(x + 1.5, ty - 2.5, 3, 0.5, '#2a2a30');
      /* offenes Buch mit Zeilen */
      P(x + 7, ty - 1, 6, 1, '#e8e0c8');
      d(x + 9.75, ty - 1, 0.5, 1, '#a89878');
      for (let i = 0; i < 3; i++) {
        d(x + 7.5, ty - 1 + i * 0.25, 1.5, 0.25, '#5a4a3a');
        d(x + 10.5, ty - 1 + i * 0.25, 1.5, 0.25, '#5a4a3a');
      }
      P(x + 6.5, ty - 0.5, 7, 0.5, st.buch[0]);
      /* Waage */
      d(x + 16, ty - 6, 0.5, 6, '#c8a040');
      d(x + 14, ty - 6, 4.5, 0.5, '#c8a040');
      d(x + 13.5, ty - 4, 2, 0.5, '#c8a040');
      d(x + 17.5, ty - 3.5, 2, 0.5, '#c8a040');
      d(x + 14, ty - 5.5, 0.5, 1.5, '#8a7030');
      d(x + 18, ty - 5.5, 0.5, 2, '#8a7030');
      /* Kerze und Schriftrollen */
      P(x + 20, ty - 3, 1, 3, '#e8e0c8');
      P(x + 3, gy - 3, 5, 1.5, '#d8c8a0');
      d(x + 3, gy - 3, 0.5, 1.5, '#a89060');
      P(x + 9, gy - 2, 5, 1.5, '#c8b890');
      d(x + 13.5, gy - 2, 0.5, 1.5, '#8a7a5a');
    },
    leben(w, x) {
      const { t, gy, o } = w,
        ty = gy - 7;
      o.schein(x + 20.5 + o.R, ty - 4, 6, 0.5 + 0.15 * Math.sin(t * 11));
      w.P(x + 20.25, ty - 4.5 + (Math.floor(t * 8) % 2) * 0.5, 0.5, 1, '#ffcf6b');
      /* Stößel im Mörser: auf und ab */
      const h = Math.abs(Math.sin(t * 4)) * 2;
      w.P(x + 3, ty - 5 - h, 0.5, 3.5, '#a8a8b4');
    },
    figur: { dx: -3, rufe: false }
  },
  /* Kisten, Fass und Erz: Vorrat für Esse und Labor */
  kisten: {
    b: 12,
    fest(w, x) {
      const { P, d, gy, st } = w;
      const kiste = (kx, ky, b, h) => {
        P(kx, ky, b, h, st.holz[0]);
        d(kx, ky, b, 0.5, st.holz[1]);
        d(kx, ky + h / 2, b, 0.5, '#2a1c10');
        d(kx + 0.5, ky, 0.5, h, '#2a1c10');
        d(kx + b - 1, ky, 0.5, h, '#2a1c10');
      };
      kiste(x, gy - 5, 6, 5);
      kiste(x + 1, gy - 9, 5, 4);
      /* Erz und Kristalle in der offenen Kiste */
      P(x + 6.5, gy - 4, 5, 4, st.holz[0]);
      d(x + 6.5, gy - 4, 5, 0.5, st.holz[1]);
      for (let i = 0; i < 5; i++) d(x + 7 + i, gy - 4.5 - (i % 2) * 0.5, 1, 1, i % 2 ? '#6a6a74' : st.glas[(i + 1) % st.glas.length]);
    }
  },
  /* das besondere Stück des Volkes (WERK_BESONDER) */
  besonder: {
    b: 10,
    fest(w, x) {
      const B = WERK_BESONDER[w.st.besonder];
      if (B && B.fest) B.fest(w, x);
    },
    leben(w, x) {
      const B = WERK_BESONDER[w.st.besonder];
      if (B && B.leben) B.leben(w, x);
    }
  }
};
/* Reihenfolge, in der Stationen Platz bekommen (am Handy passen nur die ersten) */
const WERK_REIHE = ['kessel', 'werkbank', 'destille', 'besonder', 'kisten'];

/* ── Geräte auf dem Labortisch (Platte bei gy − 6) ── b = Breite, fest/leben wie bei den Stationen ── */
const WERK_LABOR = {
  /* Rundkolben auf dem Dreifuß über einer kleinen Flamme */
  kolben: {
    b: 6,
    fest(w, x) {
      const { P, d, gy, st } = w,
        ty = gy - 6,
        c = st.glas[Math.floor(x) % st.glas.length];
      d(x + 0.5, ty - 3, 0.5, 3, '#5a5a64');
      d(x + 5, ty - 3, 0.5, 3, '#5a5a64');
      P(x, ty - 3.5, 6, 0.5, '#5a5a64');
      for (let y = -2.5; y <= 2.5; y += 0.5) {
        const hw = Math.sqrt(Math.max(0, 6.25 - y * y));
        P(x + 3 - hw, ty - 6.5 + y, hw * 2, 0.5, y > -0.5 ? c : '#b8c8cc');
      }
      P(x + 2.5, ty - 11, 1, 2.5, '#b8c8cc');
      d(x + 1.5, ty - 8, 0.5, 1, '#ffffff');
    },
    leben(w, x) {
      const ty = w.gy - 6,
        a = (w.t * 1.2 + x * 0.1) % 1;
      w.o.flamme(x + 3 + w.o.R, ty - 0.5, x);
      w.P(x + 2.5 + Math.sin(a * 7), ty - 5 - a * 6, 0.5, 0.5, '#ffffff');
    }
  },
  /* Bücherstapel, oben ein aufgeschlagenes */
  stapel: {
    b: 6,
    fest(w, x) {
      const { P, d, gy, st } = w,
        ty = gy - 6;
      for (let i = 0; i < 4; i++) {
        P(x + (i % 2) * 0.5, ty - 1.5 - i * 1.5, 5.5 - (i % 2), 1.5, st.buch[i % st.buch.length]);
        d(x + 4.5 - (i % 2), ty - 1.5 - i * 1.5, 0.5, 1.5, '#e8e0c8');
      }
      P(x, ty - 7, 6, 1, '#e8e0c8');
      d(x + 2.75, ty - 7, 0.5, 1, '#a89878');
    }
  },
  /* Glaskugel auf dem Ständer, Schimmer wandert */
  kugel: {
    b: 5,
    fest(w, x) {
      const { P, gy } = w,
        ty = gy - 6;
      P(x + 1, ty - 1.5, 3, 1.5, '#8a6a2a');
      for (let y = -2; y <= 2; y += 0.5) {
        const hw = Math.sqrt(Math.max(0, 4 - y * y));
        P(x + 2.5 - hw, ty - 4 + y, hw * 2, 0.5, '#5a7a9a');
      }
    },
    leben(w, x) {
      const ty = w.gy - 6,
        a = w.t * 0.9 + x;
      w.P(x + 2.5 + Math.cos(a) * 1.2, ty - 4 + Math.sin(a) * 1.2, 1, 1, w.st.glas[2]);
      w.P(x + 1.5, ty - 5.5, 0.5, 0.5, '#ffffff');
    }
  },
  /* Ständer mit Reagenzgläsern */
  reagenz: {
    b: 7,
    fest(w, x) {
      const { P, d, gy, st } = w,
        ty = gy - 6;
      P(x, ty - 1, 7, 1, w.st.holz[1]);
      P(x, ty - 4, 7, 0.5, w.st.holz[1]);
      for (let i = 0; i < 4; i++) {
        P(x + 0.5 + i * 1.75, ty - 6, 1, 5, '#b8c8cc');
        P(x + 0.5 + i * 1.75, ty - 3.5, 1, 2.5, st.glas[(i + 2) % st.glas.length]);
        d(x + 0.5 + i * 1.75, ty - 6, 0.5, 2, '#ffffff');
      }
    }
  },
  /* Totenschädel mit Kerze, Schriftrolle */
  schaedel: {
    b: 7,
    fest(w, x) {
      const { P, d, gy } = w,
        ty = gy - 6;
      P(x, ty - 3, 3.5, 3, '#d8d0b8');
      P(x + 0.5, ty - 0.5, 2.5, 0.5, '#d8d0b8');
      d(x + 0.5, ty - 2, 1, 1, '#1a1614');
      d(x + 2, ty - 2, 1, 1, '#1a1614');
      P(x + 1, ty - 5, 1, 2, '#e8e0c8');
      P(x + 4, ty - 1.5, 3, 1.5, '#d8c8a0');
      d(x + 6.5, ty - 1.5, 0.5, 1.5, '#a89060');
    },
    leben(w, x) {
      const ty = w.gy - 6;
      w.o.schein(x + 1.5 + w.o.R, ty - 6, 5, 0.4 + 0.12 * Math.sin(w.t * 10 + x));
      w.P(x + 1.25, ty - 6 + (Math.floor(w.t * 7 + x) % 2) * 0.5, 0.5, 1, '#ffcf6b');
    }
  }
};

/* ── Besondere Stücke je Volk (werk.stil.besonder) ── auf einem Sockel, b = 10 ── */
const werkSockel = (w, x) => {
  w.P(x + 2, w.gy - 4, 6, 4, '#4a4a54');
  w.d(x + 2, w.gy - 4, 6, 0.5, '#7a7a86');
  w.P(x + 1, w.gy - 1, 8, 1, '#3a3a40');
};
const WERK_BESONDER = {
  /* Hochelfen: schwebender Kristall über einem Sockel, funkelt */
  kristall: {
    fest: werkSockel,
    leben(w, x) {
      const { P, d, t, gy, o } = w,
        cy = gy - 10 + Math.sin(t * 1.5) * 0.5;
      o.schein(x + 5 + o.R, cy, 8, 0.4 + 0.2 * Math.sin(t * 2));
      P(x + 4, cy - 2, 2, 4, '#8ad8ff');
      P(x + 3.5, cy - 1, 3, 2, '#8ad8ff');
      d(x + 4.5, cy - 2, 0.5, 2, '#ffffff');
      for (let i = 0; i < 3; i++) {
        const a = (t * 0.7 + i / 3) % 1;
        o.a(1 - a);
        P(x + 5 + Math.cos(i * 2 + t) * 4, cy + Math.sin(i * 2 + t) * 2 - a * 3, 0.5, 0.5, '#ffffff');
      }
      o.a(1);
    }
  },
  /* Dunkelelfen: Käfig mit Spinne, aus einer Phiole tropft Gift */
  spinne: {
    fest(w, x) {
      const { P, d, gy } = w;
      werkSockel(w, x);
      for (let i = 0; i < 4; i++) d(x + 2.5 + i * 1.5, gy - 12, 0.5, 8, '#6a6a74');
      P(x + 2, gy - 12.5, 6, 0.5, '#6a6a74');
      d(x + 4.5, gy - 13.5, 1, 1, '#6a6a74');
    },
    leben(w, x) {
      const { P, d, t, gy } = w,
        sy = gy - 11 + Math.abs(Math.sin(t * 0.6)) * 4;
      d(x + 5, gy - 12, 0.5, sy - gy + 12, '#c8c8d8');
      P(x + 4.5, sy, 1.5, 1, '#1a1426');
      for (let i = 0; i < 4; i++) d(x + 3.5 + i * 1, sy + (i % 2 ? 1 : -0.5), 0.5, 0.5, '#1a1426');
      d(x + 5, sy, 0.5, 0.5, '#d84a4a');
    }
  },
  /* Zwerge: Zahnradwerk an der Wand, dreht sich langsam */
  zahnrad: {
    fest: werkSockel,
    leben(w, x) {
      const { P, t, gy } = w;
      const rad = (cx, cy, r, ph, c) => {
        for (let i = 0; i < 8; i++) {
          const a = ph + (i * Math.PI) / 4;
          P(cx + Math.cos(a) * r - 0.5, cy + Math.sin(a) * r - 0.5, 1, 1, c);
        }
        P(cx - r + 1, cy - 0.5, 2 * r - 2, 1, c);
        P(cx - 0.5, cy - r + 1, 1, 2 * r - 2, c);
      };
      rad(x + 4, gy - 9, 3, t * 0.8, '#c8a040');
      rad(x + 8, gy - 12, 2, -t * 1.2 + 0.4, '#a88a3a');
    }
  },
  /* Orks: Schädelhaufen mit Kerze, die Augen glimmen */
  schaedel: {
    fest(w, x) {
      const { P, d, gy } = w;
      [
        [1, 3],
        [5, 3],
        [3, 6]
      ].forEach(([dx, h]) => {
        P(x + dx, gy - h - 2, 3, 2.5, '#d8d0b8');
        P(x + dx + 0.5, gy - h + 0.5, 2, 1, '#d8d0b8');
        d(x + dx + 0.5, gy - h - 1, 0.5, 0.5, '#1a1614');
        d(x + dx + 2, gy - h - 1, 0.5, 0.5, '#1a1614');
      });
      P(x + 3.5, gy - 11, 1, 3, '#e8e0c8');
    },
    leben(w, x) {
      const { P, t, gy, o } = w;
      o.schein(x + 4 + o.R, gy - 12, 6, 0.4 + 0.15 * Math.sin(t * 9));
      P(x + 3.75, gy - 12 + (Math.floor(t * 7) % 2) * 0.5, 0.5, 1, '#ffcf6b');
      if (Math.sin(t * 1.7) > 0.3) {
        P(x + 1.5, gy - 4, 0.5, 0.5, '#d84a2a');
        P(x + 3, gy - 4, 0.5, 0.5, '#d84a2a');
      }
    }
  },
  /* Barbaren: Runenstein mit Geweih, davor raucht eine Feuerschale */
  geweih: {
    fest(w, x) {
      const { P, d, gy } = w;
      P(x + 1, gy - 11, 5, 11, '#5a5a5e');
      d(x + 1, gy - 11, 0.5, 11, '#7a7a80');
      for (let i = 0; i < 4; i++) d(x + 2.5, gy - 9.5 + i * 2.5, 2, 1, '#8ab8d8');
      for (let i = 0; i < 4; i++) {
        d(x + 0.5 - i * 0.5, gy - 12 - i, 0.5, 1, '#d8c8a0');
        d(x + 6 + i * 0.5, gy - 12 - i, 0.5, 1, '#d8c8a0');
      }
      P(x + 6.5, gy - 3, 3.5, 1.5, '#3a3a40');
      d(x + 7.5, gy - 1.5, 1, 1.5, '#3a3a40');
    },
    leben(w, x) {
      const { P, t, gy, o } = w;
      o.flamme(x + 8 + o.R, gy - 3, 4);
      for (let i = 0; i < 4; i++) {
        const a = (t * 0.3 + i / 4) % 1;
        o.a(0.4 * (1 - a));
        P(x + 7.5 + Math.sin(a * 5 + i) * 2, gy - 6 - a * 14, 1.5, 1.5, '#8a8a90');
      }
      o.a(1);
    }
  },
  /* Welkender Hain: Ring leuchtender Pilze, Sporen steigen */
  pilze: {
    fest(w, x) {
      const { P, d, gy } = w;
      for (let i = 0; i < 5; i++) {
        const px = x + 1 + i * 1.8,
          h = 1.5 + (i % 3);
        P(px + 0.5, gy - h, 0.5, h, '#c8c0a8');
        P(px - 0.5, gy - h - 1, 2, 1, '#6ae8a8');
        d(px, gy - h - 1, 0.5, 0.5, '#d8fff0');
      }
    },
    leben(w, x) {
      const { P, t, gy, o } = w;
      o.a(0.25 + 0.1 * Math.sin(t * 1.3));
      P(x, gy - 6, 10, 6, '#6ae8a8');
      o.a(1);
      for (let i = 0; i < 4; i++) {
        const a = (t * 0.25 + i / 4) % 1;
        o.a(1 - a);
        P(x + 2 + i * 2 + Math.sin(a * 6 + i), gy - 4 - a * 16, 0.5, 0.5, '#a8ffd8');
      }
      o.a(1);
    }
  },
  /* Moorbrut: großes Glas mit eingelegter Kröte, Blasen steigen */
  glas: {
    fest(w, x) {
      const { P, d, gy } = w;
      P(x + 1, gy - 9, 8, 9, '#6a8a5a');
      P(x + 1.5, gy - 10, 7, 1, '#8a6a44');
      d(x + 1.5, gy - 8, 0.5, 7, '#c8e8c8');
      P(x + 3, gy - 5, 4, 2.5, '#4a6a2a');
      d(x + 3.5, gy - 5.5, 1, 0.5, '#e8d46b');
      d(x + 5.5, gy - 5.5, 1, 0.5, '#e8d46b');
    },
    leben(w, x) {
      const { P, t, gy } = w;
      for (let i = 0; i < 3; i++) {
        const a = (t * 0.5 + i / 3) % 1;
        P(x + 3 + i * 2, gy - 1.5 - a * 6.5, 0.5, 0.5, '#c8e8c8');
      }
    }
  },
  /* Sonnenreich: goldene Sonnenscheibe auf dem Sockel, leuchtet im Takt, Weihrauch */
  sonne: {
    fest(w, x) {
      werkSockel(w, x);
      w.P(x + 4.5, w.gy - 7, 1, 3, '#a88a3a');
    },
    leben(w, x) {
      const { P, d, t, gy, o } = w,
        cy = gy - 10,
        p = 0.5 + 0.5 * Math.sin(t * 1.4);
      o.schein(x + 5 + o.R, cy, 9, 0.35 + 0.3 * p);
      for (let y = -3; y <= 3; y += 0.5) {
        const hw = Math.sqrt(Math.max(0, 9 - y * y));
        P(x + 5 - hw, cy + y, hw * 2, 0.5, '#e8b83a');
      }
      d(x + 4, cy - 1.5, 2, 3, p > 0.5 ? '#fff0a0' : '#f8d860');
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + t * 0.2;
        d(x + 5 + Math.cos(a) * 4.5, cy + Math.sin(a) * 4.5, 0.5, 0.5, '#e8b83a');
      }
    }
  }
};

/* ── Wand: Regalbretter mit Gläsern und Büchern, Kräuterbündel am Balken, Laternen ── */
function werkRegal(w, x, b, y) {
  const { P, d, st } = w;
  P(x, y, b, 1, st.holz[1]);
  d(x, y, b, 0.5, '#8a6a44');
  d(x + 1, y + 1, 0.5, 1.5, st.holz[0]);
  d(x + b - 1.5, y + 1, 0.5, 1.5, st.holz[0]);
  for (let i = 0, xx = x + 0.5; xx < x + b - 2; i++) {
    const r = kulH(Math.round(xx * 2), y),
      art = r < 0.45 ? 'glas' : r < 0.85 ? 'buch' : 'leer';
    if (art === 'glas') {
      const c = st.glas[Math.floor(r * 97) % st.glas.length],
        h = 2 + Math.floor(r * 10) % 2;
      P(xx, y - h, 1.5, h, c);
      d(xx, y - h, 1.5, 0.5, '#c8d4d8');
      d(xx + 0.25, y - h - 0.5, 1, 0.5, '#8a6a44');
      d(xx, y - h + 0.5, 0.5, h - 1, '#ffffff80');
      xx += 2;
    } else if (art === 'buch') {
      const n = 2 + Math.floor(r * 31) % 3;
      for (let k = 0; k < n; k++) {
        const h = 2.5 + kulH(k, Math.round(xx * 2)) * 1.5;
        P(xx, y - h, 1, h, st.buch[(k + Math.floor(r * 13)) % st.buch.length]);
        d(xx, y - h + 0.5, 1, 0.5, '#c8a040');
        xx += 1;
      }
      xx += 0.5;
    } else xx += 1.5;
  }
}
function werkKraut(w, x, y, i) {
  const { P, d, st } = w,
    c = st.kraut[i % st.kraut.length];
  d(x + 1, y - 2, 0.5, 2, '#8a7a5a');
  P(x, y, 2, 1, '#8a6a44');
  for (let k = 0; k < 5; k++) d(x - 0.5 + k * 0.75, y + 1, 0.5, 2.5 + (k % 2) * 1.5, c);
  d(x + 0.5, y + 3, 1, 0.5, tsMisch ? tsMisch(c, '#ffffff', 0.3) : c);
}
function werkLaterne(w, x, y) {
  const { P, d } = w;
  for (let k = 0; k < y; k += 1) d(x + 1, k, 0.5, 0.5, '#4a4a54');
  P(x, y, 2.5, 0.5, '#3a3a40');
  P(x, y + 0.5, 2.5, 2.5, '#2a2a30');
  P(x + 0.5, y + 1, 1.5, 1.5, '#ffcf6b');
  P(x, y + 3, 2.5, 0.5, '#3a3a40');
}

/* ── Plan: wo was steht (einmal je Breite) ── Lücken zwischen Esse, Amboss und Labortisch (wie in TABSC.ench) ── */
function werkPlan(Wv) {
  const ax = Math.round(Wv * 0.36),
    lx = Math.round(Wv * 0.72),
    luecken = [
      { a: 36, e: ax - 10, s: [] },
      { a: ax + 24, e: lx - 9, s: [] }
    ];
  for (const n of WERK_REIHE) {
    const b = WERK_STATION[n].b,
      frei = l => l.e - l.a - l.s.reduce((z, m) => z + WERK_STATION[m].b + 4, 0);
    const l = luecken.filter(l => frei(l) >= b).sort((p, q) => frei(q) - frei(p))[0];
    if (l) l.s.push(n);
  }
  /* in jeder Lücke gleichmäßig verteilen */
  const stellen = [];
  for (const l of luecken) {
    const summe = l.s.reduce((z, m) => z + WERK_STATION[m].b, 0),
      ab = (l.e - l.a - summe) / (l.s.length + 1);
    let x = l.a + ab;
    for (const n of l.s) {
      stellen.push({ n, x: Math.round(x) });
      x += WERK_STATION[n].b + ab;
    }
  }
  /* Wand: Regale über den Lücken, Kräuter und Laternen dazwischen (frei bleiben Kamin und Laborregal) */
  const regale = luecken.filter(l => l.e - l.a > 30).map(l => ({ x: Math.round((l.a + l.e) / 2 - 12), b: 24 })),
    kraeuter = [],
    laternen = [];
  for (let x = 30, i = 0; x < lx - 6; x += 9 + kulH(i, 4) * 8, i++) {
    if (regale.some(r => x > r.x - 3 && x < r.x + r.b + 1) || (x > Wv * 0.6 - 3 && x < Wv * 0.6 + 8)) continue;
    (i % 3 === 2 ? laternen : kraeuter).push(Math.round(x));
  }
  /* Labortisch (lx − 6 … Rand): rechts der drei Kolben aus TABSC.ench reihum Geräte */
  const labor = [],
    arten = Object.keys(WERK_LABOR);
  for (let x = lx + 26, i = 0, vor = -1; x < Wv - 10; i++) {
    /* fester Zufall, nie zweimal dasselbe Gerät nebeneinander */
    let a = Math.floor(kulH(i, 7) * arten.length);
    if (a === vor) a = (a + 1) % arten.length;
    vor = a;
    const art = arten[a];
    labor.push({ art, x: Math.round(x) });
    x += WERK_LABOR[art].b + 3 + Math.round(kulH(i, 8) * 4);
  }
  return { stellen, regale, kraeuter, laternen, labor, ax, lx };
}

/* Zeichen-Helfer: P/d in Einheiten des Streifens (der Überstand R der Kulisse ist schon eingerechnet) */
function werkW(o, st, L) {
  return {
    o,
    st,
    L,
    t: o.t,
    gy: o.gy,
    P: (x, y, w, h, c) => o.P(x + o.R, y, w, h, c),
    d: (x, y, w, h, c) => o.d(x + o.R, y, w, h, c)
  };
}
/* das Stehende in einem Zug (im Puffer) */
function werkFest(o, L, st) {
  const w = werkW(o, st, L),
    { gy } = o;
  for (const r of L.regale) {
    werkRegal(w, r.x, r.b, gy - 26);
    werkRegal(w, r.x + 2, r.b - 4, gy - 20);
  }
  /* über dem Labortisch ein Brett, darauf der Tisch voller Geräte */
  for (let x = L.lx; x < o.Wv - 26; x += 34) werkRegal(w, x, 26, gy - 19);
  for (const z of L.labor) WERK_LABOR[z.art].fest(w, z.x);
  L.kraeuter.forEach((x, i) => werkKraut(w, x, 3, i));
  for (const s of L.stellen) WERK_STATION[s.n].fest && WERK_STATION[s.n].fest(w, s.x);
}

/* Aufruf aus TABSC.ench nach der Wand der Kulisse; W, H in Einheiten des Streifens */
function werkstatt(g, W, H, t) {
  if (typeof kulO !== 'function' || typeof kulPuffer !== 'function' || !g.save || !g.setTransform) return; /* Prüfstand: Zeichenfläche ohne Zustand */
  const k = (g.getTransform && g.getTransform().a) || 1,
    Wp = W * k,
    Hp = H * k,
    st = werkStil(),
    f = (typeof S !== 'undefined' && S && S.fac) || '_';
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  try {
    const o = kulO(g, Wp, Hp, t, k, Math.ceil(Hp / k) - 4, Math.ceil(Hp / k) - 4, KULP.R),
      e = kulPuffer(f, 'werkstatt', o);
    if (!e.L) e.L = werkPlan(o.Wv);
    o.L = e.L;
    kulStehend(e, (po, L) => werkFest(po, L, st), 'werkstatt', 'nah', o, Wp, Hp);
    o.ebene('nah');
    const w = werkW(o, st, e.L);
    /* Laternen flackern */
    for (const x of e.L.laternen) {
      werkLaterne(w, x, 6);
      o.schein(x + 1.25 + o.R, 7.75, 7, 0.45 + 0.15 * Math.sin(t * 6 + x));
    }
    /* Rauch aus dem Kamin der Esse */
    for (let i = 0; i < 4; i++) {
      const a = (t * 0.25 + i / 4) % 1;
      o.a(0.35 * (1 - a));
      w.P(12 + Math.sin(a * 4 + i) * 2 + a * 5, o.gy - 27 - a * 8, 2 + a * 2, 1.5 + a, '#6a6a70');
    }
    /* Glut steigt aus der Esse */
    for (let i = 0; i < 3; i++) {
      const a = (t * 0.6 + i / 3) % 1;
      o.a(1 - a);
      w.P(13 + i * 2 + Math.sin(a * 9 + i) * 1.5, o.gy - 9 - a * 10, 0.5, 0.5, i % 2 ? '#ffe08a' : '#ff9a3c');
    }
    o.a(1);
    for (const s of e.L.stellen) WERK_STATION[s.n].leben && WERK_STATION[s.n].leben(w, s.x);
    for (const z of e.L.labor) WERK_LABOR[z.art].leben && WERK_LABOR[z.art].leben(w, z.x);
    g.globalAlpha = 1;
  } finally {
    g.restore();
  }
  werkFiguren(g, W, H, t);
}

/* ── Figuren (in Einheiten des Streifens, mit tsMan: Gestalt und Farben des Volkes) ── */
function werkFiguren(g, W, H, t) {
  if (typeof tsMan !== 'function' || typeof tsFolk !== 'function') return;
  const e = KULC && [...KULC.m.values()].find(v => v.key.includes('|werkstatt|') && v.L && v.L.stellen),
    L = e && e.L;
  if (!L) return;
  const F = tsFolk(),
    gy = H - 4;
  for (const s of L.stellen) {
    const fg = WERK_STATION[s.n].figur;
    if (!fg) continue;
    const x = s.x + fg.dx;
    tsMan(g, x, gy, F.cloth[1 % F.cloth.length], 0, null);
    if (fg.ruehr) {
      /* Kelle im Kreis durch den Kessel */
      const a = t * 2.2,
        kx = s.x + 9 + Math.cos(a) * 3.5,
        ky = gy - 13 + Math.sin(a) * 0.8;
      for (let i = 0; i <= 6; i++) tfd(g, x + 3 + ((kx - x - 3) * i) / 6, gy - 6 + ((ky - gy + 6) * i) / 6, 0.5, 0.5, '#6b5433');
    }
  }
  /* Gehilfe trägt einen Sack von der Esse zum Labor und kommt leer zurück */
  const von = 30,
    bis = L.lx - 6,
    weg = bis - von,
    ph = (t * 6) % (2 * weg),
    hin = ph < weg,
    x = Math.round(hin ? von + ph : bis - (ph - weg));
  tsMan(g, x, gy, F.cloth[2 % F.cloth.length], Math.floor(t * 4) % 2, null);
  if (hin) {
    tpx(g, x - 1, gy - 13, 5, 3, '#8a7a5a');
    tfd(g, x - 1, gy - 13, 5, 0.5, '#a89878');
    tfd(g, x + 1, gy - 13.5, 1, 0.5, '#5a4a3a');
  }
}
