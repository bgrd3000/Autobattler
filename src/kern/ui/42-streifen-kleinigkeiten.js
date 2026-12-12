/* Autobattler · Kleinigkeiten vor den Midjourney-Bildstreifen (Florens, 12.12.: „Es muss außerdem noch viele
   Kleinigkeiten geben“). Anders als im Burgleben (47-burg.js: eine alle 10–20 s) laufen hier bis zu zwei zugleich,
   die nächste kommt nach SBK_TAKT Sekunden. Jede Kleinigkeit:
     { n: Name, orte: ['platz', …] (fehlt = überall), nacht: true (nur im Lager), dur: Sekunden,
       draw(g, K, p, m) }   p = 0 … 1 über die Dauer, m = freier Merker je Auftritt,
   K = { Wp, Hp, y (Boden), s (Maßstab), t, e (Bild mit Feuerstellen), w (Kachelbreite), ort }, alles in Pixeln der
   Leinwand (ohne Transform). Figuren über sbFigur/sbGeht (42-streifen-bild.js), Vögel über BSPR (47-burg.js).
   Neue Kleinigkeit: Eintrag in SBK_LISTE. Zufall: brand() (Burg-Zufall, nicht Math.random – Schlachten unberührt). */

const SBK = { akt: [], naechste: 0, ort: '' };
const SBK_TAKT = [2, 6]; /* Sekunden bis zur nächsten */
const SBK_DRAUSSEN = ['platz', 'lager', 'markt'];

/* Sprite aus BSPR im Maßstab s zeichnen (bspr malt Einzelpixel) */
function sbkSpr(g, rows, x, y, pal, s, flip) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);
  bspr(g, rows, 0, 0, pal, flip);
  g.restore();
}

const SBK_LISTE = [
  {
    n: 'Rabenschwarm zieht über den Himmel',
    orte: SBK_DRAUSSEN,
    dur: 7,
    draw(g, K, p, m) {
      if (m.y == null) (m.y = K.Hp * (0.08 + brand() * 0.2)), (m.l = brand() < 0.5);
      for (let i = 0; i < 5; i++) {
        const x = (m.l ? 1 - p : p) * (K.Wp + 80 * K.s) - 40 * K.s + (i % 2 ? 6 : -4) * i * K.s,
          y = m.y + Math.abs(i - 2) * 3 * K.s + Math.sin(K.t * 3 + i) * K.s;
        sbkSpr(g, BSPR.rav[Math.floor(K.t * 6 + i) % 2], x, y, BPAL, K.s, m.l);
      }
    }
  },
  {
    n: 'Patrouille marschiert vorbei',
    orte: SBK_DRAUSSEN,
    dur: 14,
    draw(g, K, p, m) {
      if (m.l == null) m.l = brand() < 0.5;
      const span = K.Wp + 140 * K.s;
      for (let i = 0; i < 4; i++) {
        const x = (m.l ? K.Wp + 70 * K.s - p * span : p * span - 70 * K.s) - (m.l ? -1 : 1) * i * 16 * K.s,
          sch = Math.floor(K.t * 5 + i * 2) % 4;
        sbFigur(g, 'geher', sch === 1 ? 1 : sch === 3 ? 2 : 0, x, K.y - 2 * K.s, K.s * 0.85, m.l);
      }
    }
  },
  {
    n: 'Bote eilt mit Nachricht durch',
    dur: 11, /* Florens, 12.12.: „Der Bote ist zu schnell“ – vorher 4 s über die ganze Breite */
    draw(g, K, p, m) {
      if (m.l == null) m.l = brand() < 0.5;
      const x = m.l ? K.Wp + 20 * K.s - p * (K.Wp + 40 * K.s) : p * (K.Wp + 40 * K.s) - 20 * K.s,
        sch = Math.floor(K.t * 7) % 4;
      sbFigur(g, 'nah', sch === 1 ? 1 : sch === 3 ? 2 : 0, x, K.y + K.s, K.s, m.l);
    }
  },
  {
    n: 'Zwei bleiben stehen und reden',
    orte: ['platz', 'markt', 'lager'],
    dur: 9,
    draw(g, K, p, m) {
      if (m.x == null) m.x = K.Wp * (0.15 + brand() * 0.7);
      const da = Math.min(1, p * 6, (1 - p) * 6); /* ein- und ausblenden statt aufploppen */
      g.globalAlpha = da;
      sbFigur(g, 'fern', 0, m.x - 8 * K.s, K.y, K.s, false);
      sbFigur(g, 'geher', Math.floor(K.t * 1.5) % 5 === 0 ? 3 : 0, m.x + 8 * K.s, K.y, K.s, true);
      g.globalAlpha = 1;
    }
  },
  {
    n: 'Maus huscht über den Boden',
    orte: ['werk', 'magie', 'lager', 'markt'],
    dur: 3,
    draw(g, K, p, m) {
      if (m.l == null) m.l = brand() < 0.5;
      const x = m.l ? K.Wp * (0.9 - p * 0.6) : K.Wp * (0.1 + p * 0.6);
      sbkSpr(g, BSPR.mouse[Math.floor(K.t * 12) % 2], x, K.y - 3 * K.s, BPAL, K.s, m.l);
    }
  },
  {
    n: 'Ein Feuer lodert auf',
    dur: 2.5,
    ok: K => K.e.feuer.length > 0,
    draw(g, K, p, m) {
      if (m.i == null) m.i = Math.floor(brand() * K.e.feuer.length);
      const [fx, fy] = K.e.feuer[m.i],
        a = Math.sin(p * Math.PI);
      for (let x0 = 0; x0 < K.Wp; x0 += K.w) {
        bglow(g, x0 + fx * K.s, fy * K.s, Math.round(16 * K.s), a);
        for (let i = 0; i < 6; i++) {
          const q = (p * 2 + i / 6) % 1;
          g.globalAlpha = a * (1 - q);
          bpx(g, x0 + (fx + Math.sin(i * 2 + K.t * 4) * 3) * K.s, (fy - 2 - q * 12) * K.s, Math.ceil(K.s), Math.ceil(K.s), q < 0.4 ? '#ffe08a' : '#ff7a2c');
        }
        g.globalAlpha = 1;
      }
    }
  },
  {
    n: 'Sternschnuppe',
    orte: ['lager'],
    dur: 1.2,
    draw(g, K, p, m) {
      if (m.x == null) (m.x = K.Wp * (0.2 + brand() * 0.6)), (m.y = K.Hp * (0.05 + brand() * 0.15));
      for (let i = 0; i < 6; i++) {
        g.globalAlpha = (1 - i / 6) * Math.sin(p * Math.PI);
        bpx(g, m.x + (p * 50 - i * 2) * K.s, m.y + (p * 18 - i * 0.7) * K.s, Math.ceil(K.s), Math.ceil(K.s), '#fff6d0');
      }
      g.globalAlpha = 1;
    }
  },
  {
    n: 'Fledermäuse flattern',
    orte: ['lager', 'magie'],
    dur: 5,
    draw(g, K, p, m) {
      if (m.y == null) m.y = K.Hp * (0.15 + brand() * 0.25);
      for (let i = 0; i < 3; i++) {
        const x = p * (K.Wp + 60 * K.s) - 30 * K.s - i * 14 * K.s,
          y = m.y + Math.sin(K.t * 5 + i * 2) * 5 * K.s + i * 3 * K.s;
        sbkSpr(g, BSPR.bat[Math.floor(K.t * 10 + i) % 2], x, y, BPAL, K.s);
      }
    }
  },
  {
    n: 'Windstoß treibt Flocken oder Blätter',
    orte: SBK_DRAUSSEN,
    dur: 3,
    draw(g, K, p, m) {
      const schnee = (SB_WETTER_VON[typeof S !== 'undefined' && S && S.fac] || {})[K.ort] === 'schnee';
      for (let i = 0; i < 24; i++) {
        const q = (p * 1.4 + bhash(i, 21) * 0.5) % 1,
          x = q * K.Wp * 1.2 - K.Wp * 0.1 + bhash(i, 22) * 40 * K.s,
          y = K.Hp * (0.2 + bhash(i, 23) * 0.6) + Math.sin(q * 9 + i) * 6 * K.s;
        g.globalAlpha = Math.sin(p * Math.PI) * 0.85;
        bpx(g, x, y, Math.ceil(K.s), Math.ceil(K.s), schnee ? '#eef0f6' : ['#c96f2a', '#d9a441', '#8a4a20'][i % 3]);
      }
      g.globalAlpha = 1;
    }
  },
  {
    n: 'Funken steigen aus dem Rauchloch',
    orte: ['werk', 'magie'],
    dur: 3,
    draw(g, K, p, m) {
      if (m.x == null) m.x = K.Wp * (0.1 + brand() * 0.8);
      for (let i = 0; i < 8; i++) {
        const q = (p + i / 8) % 1;
        g.globalAlpha = (1 - q) * Math.sin(p * Math.PI);
        bpx(g, m.x + Math.sin(i * 1.7 + K.t * 3) * 5 * K.s, K.y - (8 + q * 40) * K.s, Math.ceil(K.s), Math.ceil(K.s), K.ort === 'magie' ? ['#b07cff', '#5fb8ff'][i % 2] : '#ffb347');
      }
      g.globalAlpha = 1;
    }
  }
];

/* aus sbZeichne: Kleinigkeiten anstoßen und zeichnen */
function sbKleinigkeiten(g, ort, e, Wp, Hp, t, y, s, w) {
  if (typeof BURG !== 'undefined' && BURG.calm) return;
  const K = { Wp, Hp, y, s, t, e, w, ort };
  if (SBK.ort !== ort) {
    /* anderer Reiter: neu anfangen, gleich etwas zeigen */
    SBK.ort = ort;
    SBK.akt = [];
    SBK.naechste = t + 0.5;
  }
  if (t >= SBK.naechste && SBK.akt.length < 2) {
    const pool = SBK_LISTE.filter(k => (!k.orte || k.orte.includes(ort)) && (!k.ok || k.ok(K)) && !SBK.akt.some(a => a.k === k));
    if (pool.length) SBK.akt.push({ k: pool[Math.floor(brand() * pool.length)], t0: t, m: {} });
    SBK.naechste = t + SBK_TAKT[0] + brand() * (SBK_TAKT[1] - SBK_TAKT[0]);
  }
  SBK.akt = SBK.akt.filter(a => {
    const p = (t - a.t0) / a.k.dur;
    if (p >= 1) return false;
    a.k.draw(g, K, p, a.m);
    return true;
  });
}
