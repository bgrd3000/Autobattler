/* Autobattler · weitere Kleintiere der lebendigen Karte (Florens 5.12., Ideenliste Prio 11 – neue Biome mit neuen
   Kleintieren). Je Art: Gang (t = Pause zwischen Richtungswechseln [von, bis], hop = Tempo, ruhe = Anteil Stehen,
   flucht = Tempo vor Truppen, sprung = Höhe beim Hüpfen) und Zeichnung (g, c, t) im Raster (1 = ein Feld).
   Das Biom wählt seine Art über das Feld tier (biom-*.js); lifeCritters (39-gfx-life.js) und lfxCritFlee
   (39-gfx-life-fx.js) fragen hier nach. Neue Art: Eintrag in KLEINT. */
const KLEINT = {
  /* Frosch: sitzt lange, springt in Sätzen */
  frosch: {
    t: [1.2, 3],
    hop: 3,
    ruhe: 0.5,
    flucht: 8,
    sprung: 0.45,
    draw(g) {
      g.fillStyle = '#4e8a3a';
      g.beginPath();
      g.ellipse(0, 0, 0.26, 0.2, 0, 0, 7);
      g.fill();
      g.strokeStyle = '#3e6e2e';
      g.lineWidth = 0.07;
      g.beginPath();
      g.moveTo(-0.15, -0.15);
      g.lineTo(-0.34, -0.26);
      g.moveTo(-0.15, 0.15);
      g.lineTo(-0.34, 0.26);
      g.stroke();
      g.fillStyle = '#d8e8a0';
      g.beginPath();
      g.arc(0.16, -0.1, 0.06, 0, 7);
      g.arc(0.16, 0.1, 0.06, 0, 7);
      g.fill();
    }
  },
  /* Krähe: staksend, flattert ab und zu ein Stück */
  kraehe: {
    t: [0.5, 1.6],
    hop: 1.2,
    ruhe: 0.3,
    flucht: 10,
    sprung: 0,
    flug: 0.15 /* ab und zu ein kurzer Flug */,
    draw(g, c, t) {
      const fl = c.hop > 3;
      g.fillStyle = '#1c1a1e';
      if (fl) {
        const w = Math.sin(t * 22) * 0.18;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-0.1, -0.45 - w);
        g.lineTo(-0.25, -0.1);
        g.moveTo(0, 0);
        g.lineTo(-0.1, 0.45 + w);
        g.lineTo(-0.25, 0.1);
        g.fill();
      }
      g.beginPath();
      g.ellipse(-0.05, 0, 0.3, 0.14, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.arc(0.26, 0, 0.11, 0, 7);
      g.fill();
      g.fillStyle = '#7a7470';
      g.beginPath();
      g.moveTo(0.35, -0.04);
      g.lineTo(0.5, 0);
      g.lineTo(0.35, 0.04);
      g.fill();
    }
  },
  /* Affe: flitzt, bleibt stehen, Schwanz eingerollt */
  affe: {
    t: [0.4, 1.4],
    hop: 2.6,
    ruhe: 0.35,
    flucht: 9,
    sprung: 0.12,
    draw(g) {
      g.strokeStyle = '#5a3a20';
      g.lineWidth = 0.08;
      g.beginPath();
      g.arc(-0.42, 0.1, 0.14, -1.2, 3.6);
      g.stroke();
      g.fillStyle = '#6a4424';
      g.beginPath();
      g.ellipse(-0.05, 0, 0.3, 0.2, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.arc(0.28, 0, 0.16, 0, 7);
      g.fill();
      g.fillStyle = '#d8b088';
      g.beginPath();
      g.arc(0.34, 0, 0.09, 0, 7);
      g.fill();
    }
  }
};
