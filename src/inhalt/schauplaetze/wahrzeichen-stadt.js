/* Autobattler · Bausteine der Gildenstadt Wrack (Hauptstory „Das Gold von Wrack“, Florens 11.12.: neue Bausteine für die
   Stadt statt Ruinen). Wahrzeichen über regWahrzeichen (20-schauplatz-register.js), Draufsicht wie alle Wahrzeichen:
   Licht von oben links, Schatten nach unten rechts. Maße in Schritten, z = halbe Länge (Mauer, Tor) oder Radius.
     stadtmauer   gerade Mauer mit Zinnen und Wehrgang, Länge 2z (Drehung für schräge Stücke), Deckung wie Ruinen
     bresche      eingestürzte Stelle: Schutt über der Mauer, man kommt durch (Geröll)
     stadttor     Torhaus mit zwei Türmen und offenem Tor; der Durchgang ist frei
     mauerturm    runder Mauerturm mit Kegeldach
     prismaturm   der Prismatische Turm: weißer Achteckturm, oben das Prisma mit der Flamme
     halle_*      Gildenhäuser: ordinal (Schiefer, Siegel), kontor (Ziegel, Kisten), formarch (Säulen), glas (Glasdach)
     haeuser      Häuserblock, zwei Reihen Rücken an Rücken (Fachwerk, verschiedene Dächer)
     strasse      gepflasterte Straße, Länge 2z; macht das Gelände frei
     platz        gepflasterter Platz; macht das Gelände darunter frei
   Alle Bauten außer dem Prismatischen Turm leuchten nicht (aura: false). Ganze Viertel: wahrzeichen-viertel.js. */
{
  const STEIN = '#d6cfbd',
    STEIN_D = '#bdb4a0',
    STEIN_H = '#e8e2d3',
    /* Walmdach in Draufsicht: vier Flächen, oben hell, unten dunkel */
    walm = (H, w, h, C, first) => {
      const a = w / 2,
        b = h / 2,
        f = Math.min(a, b) * 0.9,
        { poly } = H;
      poly([[-a, -b], [a, -b], [a - f, -b + f], [-a + f, -b + f]], C[0], H.INK, 0.06);
      poly([[a, -b], [a, b], [a - f, b - f], [a - f, -b + f]], C[1], H.INK, 0.06);
      poly([[-a, b], [a, b], [a - f, b - f], [-a + f, b - f]], C[2], H.INK, 0.06);
      poly([[-a, -b], [-a, b], [-a + f, b - f], [-a + f, -b + f]], C[3], H.INK, 0.06);
      if (a !== b) {
        H.g.strokeStyle = 'rgba(30,22,14,.7)';
        H.g.lineWidth = H.P(0.08);
        H.g.beginPath();
        a > b ? (H.g.moveTo(H.P(-a + f), 0), H.g.lineTo(H.P(a - f), 0)) : (H.g.moveTo(0, H.P(-b + f)), H.g.lineTo(0, H.P(b - f)));
        H.g.stroke();
      }
      if (first) for (let k = 0; k < 2 * a - 0.6; k += 0.9) H.rect(-a + 0.45 + k, -b + 0.18, 0.5, 0.08, 'rgba(255,255,255,.18)');
    },
    DACH = {
      schiefer: ['#7d8996', '#5f6a76', '#4b545e', '#6d7884'],
      ziegel: ['#b4593e', '#97462f', '#7c3824', '#a65036'],
      sand: ['#d9c49a', '#c2ab80', '#a99268', '#cdb78e'],
      glas: ['rgba(170,214,224,.9)', 'rgba(126,178,192,.9)', 'rgba(96,146,162,.9)', 'rgba(150,198,210,.9)'],
      braun: ['#8a6a4a', '#71543a', '#5c432e', '#7d6044'],
      gruen: ['#6f8a6a', '#5a7356', '#485d45', '#647e60']
    };

  regWahrzeichen('stadtmauer', {
    aura: false,
    ter: (u, v, rr, z) => (Math.abs(u) < z && Math.abs(v) < 1.3 ? TC.ruins : undefined),
    draw(z, H) {
      const { rect, shadow } = H,
        T = 2.2;
      shadow(() => rect(0, 0, 2 * z, T, 'rgba(20,14,8,.4)'), 0.6, 0.9);
      rect(0, 0, 2 * z, T, STEIN, H.INK, 0.12);
      rect(0, 0.1, 2 * z - 0.3, T * 0.42, STEIN_D);
      /* Fugen im Wehrgang */
      for (let x = -z + 0.6; x < z - 0.3; x += 1.2) rect(x, 0.1, 0.06, T * 0.42, 'rgba(90,76,56,.35)');
      /* Zinnen außen (Feindseite oben), Brüstung innen */
      for (let x = -z + 0.45; x < z - 0.2; x += 0.9) rect(x, -T / 2 + 0.3, 0.55, 0.45, STEIN_H, H.INK, 0.05);
      rect(0, T / 2 - 0.2, 2 * z - 0.2, 0.25, STEIN_H, 'rgba(30,22,14,.5)', 0.04);
    }
  });

  regWahrzeichen('bresche', {
    aura: false,
    ter: (u, v, rr, z) => (rr < z ? TC.rubble : undefined),
    draw(z, H) {
      const { circ, rect } = H;
      /* die Lücke in der Mauer: Erde und Mauerstümpfe an beiden Seiten */
      H.poly([[-z * 0.7, -1.3], [z * 0.75, -1.3], [z * 0.9, 1.3], [-z * 0.85, 1.3]], '#8c7c60', H.INK, 0.06);
      circ(0, 0.4, z * 0.95, 'rgba(110,96,74,.55)');
      for (let k = 0; k < 16; k++) {
        const a = k * 2.4,
          d = z * (0.15 + ((k * 37) % 10) / 13);
        rect(Math.cos(a) * d, Math.sin(a) * d * 0.8 + 0.3, 0.5 + (k % 3) * 0.2, 0.4 + (k % 2) * 0.2, k % 3 ? STEIN : STEIN_D, H.INK, 0.05);
      }
    }
  });

  regWahrzeichen('mauerturm', {
    aura: false,
    ter: (u, v, rr, z) => (rr < z * 0.9 ? TC.ruins : undefined),
    draw(z, H) {
      const { circ, poly, shadow } = H,
        r = z * 0.85;
      shadow(() => circ(0, 0, r, 'rgba(20,14,8,.42)'), 0.9, 1.2);
      circ(0, 0, r, STEIN, H.INK, 0.12);
      /* Kegeldach aus acht Flächen, Spitze mit Fahnenstange */
      const C = DACH.schiefer;
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4,
          b = a + Math.PI / 4,
          q = r * 0.86;
        poly([[0, 0], [Math.cos(a) * q, Math.sin(a) * q], [Math.cos(b) * q, Math.sin(b) * q]], C[[0, 1, 1, 2, 2, 3, 3, 0][k]], H.INK, 0.05);
      }
      circ(0, 0, 0.22, '#c8a040', H.INK, 0.05);
    }
  });

  regWahrzeichen('stadttor', {
    aura: false,
    /* Türme seitlich, Durchgang in der Mitte frei (auch wenn eine Mauer darunter liegt) */
    ter: (u, v, rr, z) => {
      const s = z * 0.36;
      if (Math.abs(v) > s + 0.4) return undefined;
      if (Math.abs(u) < z * 0.22) return TC.plain;
      return Math.abs(u) < z ? TC.ruins : undefined;
    },
    draw(z, H) {
      const { rect, poly, circ, shadow, g, P } = H,
        s = z * 0.36,
        tx = z * 0.62;
      /* Straße durchs Tor */
      rect(0, 0, z * 0.42, 2 * s + 3, '#a8977a', 'rgba(90,70,40,.4)', 0.06);
      for (let y = -s - 1.2; y < s + 1.4; y += 0.7) rect(((y * 7) % 3) * 0.1, y, z * 0.4, 0.05, 'rgba(80,64,44,.3)');
      /* offene Torflügel */
      poly([[-z * 0.2, -s * 0.2], [-z * 0.2, -s * 0.2 + 0.25], [-z * 0.05, s * 0.35], [-z * 0.02, s * 0.3]], '#5a3a20', H.INK, 0.05);
      poly([[z * 0.2, -s * 0.2], [z * 0.2, -s * 0.2 + 0.25], [z * 0.05, s * 0.35], [z * 0.02, s * 0.3]], '#5a3a20', H.INK, 0.05);
      /* Wehrgang über dem Tor */
      shadow(() => rect(0, -s * 0.55, z * 0.5, 1, 'rgba(20,14,8,.4)'), 0.4, 0.6);
      rect(0, -s * 0.55, z * 0.5, 1, STEIN_D, H.INK, 0.08);
      for (let x = -z * 0.2; x <= z * 0.21; x += 0.8) rect(x, -s * 0.55 - 0.32, 0.45, 0.35, STEIN_H, H.INK, 0.04);
      /* zwei Tortürme mit Walmdach */
      for (const sx of [-1, 1]) {
        const x = sx * tx;
        g.save();
        g.translate(P(x), 0);
        shadow(() => rect(0, 0, z * 0.76, 2 * s, 'rgba(20,14,8,.42)'), 0.9, 1.3);
        rect(0, 0, z * 0.76, 2 * s, STEIN, H.INK, 0.12);
        walm(H, z * 0.64, 2 * s - 0.8, DACH.schiefer, 1);
        circ(0, 0, 0.18, '#c8a040', H.INK, 0.04);
        g.restore();
      }
    }
  });

  regWahrzeichen('prismaturm', {
    ter: (u, v, rr, z) => (rr < z * 0.78 ? TC.ruins : undefined),
    draw(z, H) {
      const { circ, poly, shadow } = H,
        oct = (r, ph = Math.PI / 8) => [...Array(8)].map((_, k) => [Math.cos(ph + (k * Math.PI) / 4) * r, Math.sin(ph + (k * Math.PI) / 4) * r]);
      /* Lichtschein auf dem Boden */
      circ(0, 0, z * 1.25, 'rgba(255,236,190,.18)');
      shadow(() => poly(oct(z * 0.78), 'rgba(20,14,8,.45)'), 1.6, 2.2);
      poly(oct(z * 0.78), STEIN_D, H.INK, 0.12);
      poly(oct(z * 0.68), STEIN, H.INK, 0.08);
      poly(oct(z * 0.52), STEIN_H, H.INK, 0.08);
      /* sechs Feuerschalen der Flammenhüterinnen auf dem Umgang */
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 3;
        circ(Math.cos(a) * z * 0.6, Math.sin(a) * z * 0.6, 0.38, '#5a4a3a', H.INK, 0.05);
        circ(Math.cos(a) * z * 0.6, Math.sin(a) * z * 0.6, 0.22, k === 5 ? '#b89a7a' : '#ffb040');
      }
      /* das Prisma: sechs Facetten in den Farben des Lichts */
      const F = ['rgba(255,110,110,.9)', 'rgba(255,190,90,.9)', 'rgba(250,240,120,.9)', 'rgba(130,220,140,.9)', 'rgba(120,170,255,.9)', 'rgba(190,130,240,.9)'],
        r = z * 0.32;
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 3,
          b = a + Math.PI / 3;
        poly([[0, 0], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r]], F[k], 'rgba(255,255,255,.7)', 0.05);
      }
      circ(0, 0, r * 0.32, '#fffbe8', '#ffe08a', 0.06);
    }
  });

  /* Gildenhäuser: Haus mit Walmdach, je Gilde Dach und Beiwerk */
  const halle = (dach, extra) => ({
    aura: false,
    eigen: true,
    ter: (u, v, rr, z) => (Math.abs(u) < z - 1 && Math.abs(v) < z * 0.6 - 1 ? TC.village : undefined),
    draw(z, H) {
      const w = 2 * z,
        h = z * 1.2;
      H.shadow(() => H.rect(0, 0, w, h, 'rgba(20,14,8,.42)'), 0.9, 1.2);
      H.rect(0, 0, w + 0.3, h + 0.3, STEIN_D, H.INK, 0.1);
      walm(H, w, h, DACH[dach], 1);
      extra(z, H, w, h);
    }
  });
  regWahrzeichen(
    'halle_ordinal',
    halle('schiefer', (z, H, w, h) => {
      /* Siegel der Ordinalisten auf dem First, Schreibstuben als Anbau */
      H.circ(0, 0, z * 0.2, '#c8a040', H.INK, 0.06);
      H.rect(0, 0, z * 0.22, 0.08, '#6a5020');
      H.rect(0, 0, 0.08, z * 0.22, '#6a5020');
      H.rect(-w / 2 - 0.9, h * 0.15, 1.6, h * 0.5, STEIN, H.INK, 0.08);
      H.rect(-w / 2 - 0.9, h * 0.15, 1.2, h * 0.36, DACH.schiefer[0], H.INK, 0.04);
    })
  );
  regWahrzeichen(
    'halle_kontor',
    halle('ziegel', (z, H, w, h) => {
      /* Lagerhof mit Kisten und Säcken vor dem Haus */
      for (let k = 0; k < 5; k++) {
        const x = -w / 2 + 1 + k * 1.1;
        H.rect(x, h / 2 + 1, 0.8, 0.8, '#9a7244', H.INK, 0.05);
        H.rect(x, h / 2 + 1, 0.8, 0.12, '#6e4e2c');
      }
      for (let k = 0; k < 3; k++) H.circ(w / 2 - 1 - k * 0.8, h / 2 + 1.1, 0.38, '#d8c8a0', H.INK, 0.05);
      H.rect(w / 2 - 0.9, -h / 2 + 0.7, 0.6, 0.6, '#6a5a4a', H.INK, 0.04);
    })
  );
  regWahrzeichen(
    'halle_formarch',
    halle('sand', (z, H, w, h) => {
      /* Säulenreihe vorn, Zirkel als Zeichen der Baumeister */
      for (let x = -w / 2 + 0.6; x < w / 2 - 0.3; x += 1.1) H.circ(x, h / 2 + 0.55, 0.3, STEIN_H, H.INK, 0.05);
      H.circ(0, -h * 0.12, z * 0.16, null, '#5a4630', 0.1);
      H.poly([[0, -h * 0.3], [-z * 0.16, h * 0.08], [z * 0.16, h * 0.08]], null, '#5a4630', 0.08);
    })
  );
  regWahrzeichen(
    'halle_glas',
    halle('glas', (z, H, w, h) => {
      /* Glasdach in Feldern, Lichtpunkte, Ofen der Glasmacher */
      for (let x = -w / 2 + 1; x < w / 2 - 0.5; x += 1) H.rect(x, 0, 0.05, h - 0.6, 'rgba(60,90,100,.5)');
      for (let k = 0; k < 5; k++) H.circ(-w / 3 + k * (w / 6), -h / 4 + (k % 2) * (h / 2), 0.14, '#ffffff');
      H.circ(w / 2 + 0.9, 0, 0.8, '#8a7a6a', H.INK, 0.08);
      H.circ(w / 2 + 0.9, 0, 0.4, '#ff9a30');
    })
  );

  /* Häuserblock: zwei Reihen eng gebauter Häuser Rücken an Rücken, verschieden breit, verschiedene Dächer, Schornsteine.
     Das Gelände (Dorf) liegt nur unter den Dächern, damit die gewöhnlichen Dorfhäuser darunter verdeckt bleiben. */
  const BLOCK = 2.8;
  regWahrzeichen('haeuser', {
    aura: false,
    eigen: true,
    ter: (u, v, rr, z) => (Math.abs(u) < z - 1 && Math.abs(v) < BLOCK - 1 ? TC.village : undefined),
    draw(z, H) {
      const F = [DACH.ziegel, DACH.braun, DACH.schiefer, DACH.ziegel, DACH.gruen, DACH.braun, DACH.ziegel];
      H.shadow(() => H.rect(0, 0, 2 * z, 2 * BLOCK, 'rgba(20,14,8,.4)'), 0.8, 1.1);
      for (const sy of [-1, 1]) {
        let x = -z,
          k = sy > 0 ? 3 : 0;
        while (x < z - 0.5) {
          const bw = Math.min(z - x, 1.8 + ((k * 7 + Math.round(z * 3)) % 5) * 0.35),
            tief = BLOCK - (k % 3) * 0.25,
            cx = x + bw / 2,
            cy = (sy * tief) / 2;
          H.g.save();
          H.g.translate(H.P(cx), H.P(cy));
          H.rect(0, 0, bw, tief, '#cbbfa6', H.INK, 0.08);
          walm(H, bw - 0.12, tief - 0.12, F[(k * 3 + 1) % F.length]);
          if (k % 3 !== 1) H.rect(bw * 0.22, -tief * 0.22, 0.34, 0.34, '#7a6a5a', H.INK, 0.04);
          H.g.restore();
          x += bw;
          k++;
        }
      }
    }
  });

  /* gepflasterte Straße, Länge 2z, Breite 2,6 Schritt; macht das Gelände darunter frei */
  regWahrzeichen('strasse', {
    aura: false,
    ter: (u, v, rr, z) => (Math.abs(u) < z && Math.abs(v) < 1.3 ? TC.plain : undefined),
    draw(z, H) {
      H.rect(0, 0, 2 * z, 2.6, '#b3a68c', 'rgba(90,76,56,.45)', 0.08);
      for (let x = -z + 0.5; x < z; x += 0.7) H.rect(x, ((x * 13) % 2 > 1 ? 0.35 : -0.35), 0.05, 1.2, 'rgba(100,84,62,.3)');
      H.rect(0, 0, 2 * z - 0.1, 0.05, 'rgba(100,84,62,.3)');
    }
  });

  regWahrzeichen('platz', {
    aura: false,
    ter: (u, v, rr, z) => (Math.abs(u) < z && Math.abs(v) < z ? TC.plain : undefined),
    draw(z, H) {
      H.rect(0, 0, 2 * z, 2 * z, '#bfb39a', 'rgba(90,76,56,.5)', 0.1);
      for (let x = -z + 0.8; x < z; x += 0.8) H.rect(x, 0, 0.04, 2 * z - 0.1, 'rgba(110,94,70,.28)');
      for (let y = -z + 0.8; y < z; y += 0.8) H.rect(0, y, 2 * z - 0.1, 0.04, 'rgba(110,94,70,.28)');
    }
  });
}
