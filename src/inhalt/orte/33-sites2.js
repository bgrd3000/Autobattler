/* Autobattler · 20 neue besondere Orte – echte Entdeckungen (Florens, 2.12., 19:45–19:50: „Metagame: die besonderen
   Karten kommen zu oft, dafür könnte es dann noch mehr geben. Es sollen wirklich Entdeckungen sein.“ Entschieden: 8 %,
   20 neue Orte).
   - Ein Feld der Kartenwahl ist nur noch zu HEROQ.spec = 8 % besonders (vorher 35 %). Ereignisse können einen Ort in die
     nächste Kartenwahl holen (S.evRoute.site, 33-ev-wirkung.js).
   - 25 Orte in allen Landschaften. Jeder neue Ort ist einmalig je Feldzug: Wer ihn gewinnt (du oder ein KI-Heer), hat
     ihn – er taucht nicht wieder auf. Jeder hat eine eigene Karte (20-sites2.js), Stimmung (41-site-mood2.js), ein
     eigenes Bild in der Mitte und eine eigene Belohnung: ein Artefakt mit Fähigkeit, ein vergessenes Regiment, edle
     Steine, Teile der Schatzkarte oder gehärtete Ausrüstung.
   - Neuer Ort: Eintrag in SITE2 (n Name, w was der Sieger bekommt, ar Artefakt ODER win(who) eigene Belohnung,
     draw(g, X, Y, u, D) Bild in der Mitte), Karte in 20-sites2.js, Stimmung in 41-site-mood2.js. */

HEROQ.spec = 0.08;
const SITE2 = {
  quelle: {
    n: 'Quelle der Jugend',
    w: 'der Kelch der Quelle für den Sieger',
    ar: ['xQU', 'Kelch der Quelle', { hp: 12, arm: 1 }, { mend: 3 }, 'KL', '#9fe8d0', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.ell(X, Y, 4 * u, 3 * u), D.fill('#d8d4cc', '#7a766e', 0.3);
      D.ell(X, Y, 3 * u, 2.2 * u), D.fill('#4fb0c8', '#2a6a7a', 0.2);
      D.ell(X - 0.8 * u, Y - 0.6 * u, 1.2 * u, 0.6 * u), D.fill('rgba(255,255,255,0.35)');
      D.circ(X, Y - 0.3 * u, 0.7 * u), D.fill('#f2c64c', '#7a5a14', 0.15);
    }
  },
  feen: {
    n: 'Der Feenring',
    w: 'das Banner des Feenvolks für den Sieger',
    ar: ['xFE', 'Banner des Feenvolks', { ini: 2, hp: 6 }, { dodge: 0.2 }, 'GE', '#d9a8ff', 'b'],
    draw: (g, X, Y, u, D) => {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2,
          x = X + Math.cos(a) * 3.6 * u,
          y = Y + Math.sin(a) * 2.8 * u;
        D.ell(x + 0.3 * u, y + 0.3 * u, 0.7 * u, 0.5 * u), D.fill('rgba(0,0,0,0.3)');
        D.circ(x, y, 0.65 * u), D.fill(i % 3 ? '#e8e0f0' : '#c0504a', '#5a4a5a', 0.12);
        D.circ(x - 0.2 * u, y - 0.2 * u, 0.15 * u), D.fill('#ffffff');
      }
      D.circ(X, Y, 0.9 * u), D.fill('#e8c8ff', '#7a5a9a', 0.12);
    }
  },
  koenig: {
    n: 'Der Königsstein',
    w: 'der Mantel der alten Könige für den Sieger',
    ar: ['xKO', 'Mantel der alten Könige', { arm: 2, hp: 10 }, { holy: 1 }, 'GE', '#f2c64c', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.4 * u, 2.4 * u);
      D.rect(X - 3 * u, Y - 2 * u, 6 * u, 4 * u), D.fill('#9a958a', '#4e4a43', 0.3);
      D.rect(X - 2.2 * u, Y - 1.3 * u, 4.4 * u, 2.6 * u), D.fill('#b5b0a4');
      D.ell(X - 0.8 * u, Y, 0.6 * u, 1 * u), D.fill('#7a766e');
      D.ell(X + 0.8 * u, Y, 0.6 * u, 1 * u), D.fill('#7a766e');
      D.poly([[X - 1.4, Y - 2.6], [X - 1.4, Y - 3.8], [X - 0.7, Y - 3.2], [X, Y - 4.2], [X + 0.7, Y - 3.2], [X + 1.4, Y - 3.8], [X + 1.4, Y - 2.6]], u, X, Y), D.fill('#f2c64c', '#7a5a14', 0.15);
    }
  },
  kaserne: {
    n: 'Die verlassene Kaserne',
    w: 'ein vergessenes Regiment schließt sich dem Sieger an',
    win: who => {
      const f = who === 'me' ? S.fac : who.fac,
        R = Object.keys(U).filter(t => U[t].fac === f && U[t].rare && U[t].hp && !U[t].king),
        t = R.length ? R[rnd(R.length)] : site2Best(f);
      if (!t) return null;
      if (who === 'me') S.units.push(mk(t));
      else who.units.push(mk(t, ''));
      return { gen: 1, kick: 'Eine Entdeckung', h: SITE2.kaserne.n, ic: unitIcon(t), t3: U[t].n, note: `${U[t].rare ? 'Seltene Einheit – ' : ''}${roleName(t)}. Steht in deiner Reserve.` };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.rect(X - 3.6 * u, Y - 2.4 * u, 7.2 * u, 4.8 * u), D.fill('#6a645a', '#3a362f', 0.35);
      D.rect(X - 2.8 * u, Y - 1.6 * u, 5.6 * u, 3.2 * u), D.fill('#3a3631');
      D.rect(X - 0.6 * u, Y - 0.6 * u, 1.2 * u, 1.2 * u), D.fill('#1a1816');
      D.rect(X + 2.4 * u, Y - 5 * u, 0.3 * u, 4 * u), D.fill('#5a3a1e');
      D.poly([[X + 2.7, Y - 4.9], [X + 4.6, Y - 4.4], [X + 2.7, Y - 3.7]], u, X, Y), D.fill('#7a2a2a', '#3a1010', 0.12);
    }
  },
  klingen: {
    n: 'Feld der tausend Klingen',
    w: 'zwei Waffen der Güte 5 für den Sieger',
    win: who => {
      const L = [evRel('w', 5), evRel('w', 5)].filter(Boolean);
      if (!L.length) return null;
      if (who === 'me') L.forEach(r => S.stash.push({ type: 'rel', r, q: 5 }));
      else who.stash.push({ type: 'st', k: RK[rnd(RK.length)], q: 4 });
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.klingen.n, items: L.map(r => ({ type: 'rel', r, q: 5 })), t3: L.map(r => RELI[r].n).join(', '), note: 'Waffen der Güte 5 – liegen im Lager, anlegen im Reiter „Ausrüsten“.' };
    },
    draw: (g, X, Y, u, D) => {
      for (let i = 0; i < 9; i++) {
        const a = -0.8 + (i / 8) * 1.6,
          x = X + (i - 4) * 0.8 * u,
          y = Y + ((i * 7) % 3) * 0.6 * u;
        g.save();
        g.translate(x, y);
        g.rotate(a * 0.4);
        D.rect(-0.18 * u, -3 * u, 0.36 * u, 3 * u), D.fill('#c8ced6', '#4e5660', 0.1);
        D.rect(-0.8 * u, -0.4 * u, 1.6 * u, 0.35 * u), D.fill('#8a6a3a');
        g.restore();
      }
    }
  },
  hexe: {
    n: 'Die Hütte der Kräuterhexe',
    w: 'drei edle Rohstoffe (Güte 5) und ein seltener Stein für den Sieger',
    win: who => {
      const L = [0, 1, 2].map(() => ({ type: 'st', k: ['u', 'a', 'k'][rnd(3)], q: 5 })),
        r = { type: 'st', k: ESR[rnd(ESR.length)], q: 2 };
      (who === 'me' ? S.stash : who.stash).push(...L, r);
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.hexe.n, items: [...L, r], t3: [...L, r].map(stName).join(', '), note: 'Alles liegt im Lager.' };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.4 * u);
      D.circ(X, Y, 2.4 * u), D.fill('#2a2622', '#111', 0.3);
      D.circ(X, Y, 1.8 * u), D.fill('#5ab04a');
      D.circ(X - 0.5 * u, Y - 0.4 * u, 0.4 * u), D.fill('#a8f08a');
      D.circ(X + 0.6 * u, Y + 0.3 * u, 0.3 * u), D.fill('#a8f08a');
      [[-2.6, 1.6], [2.6, 1.6], [0, -2.6]].forEach(([dx, dy]) => (D.circ(X + dx * u, Y + dy * u, 0.5 * u), D.fill('#ff8a2f')));
    }
  },
  jagd: {
    n: 'Halle der Wilden Jagd',
    w: 'das Horn der Wilden Jagd für den Sieger',
    ar: ['xJA', 'Horn der Wilden Jagd', { ini: 2, atk: 2 }, { hunt: 3 }, 'GE', '#c48a52', 'b'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.6 * u, 2.4 * u);
      D.rect(X - 3.4 * u, Y - 2 * u, 6.8 * u, 4 * u), D.fill('#3a2a1e', '#1a120a', 0.3);
      for (let i = -1; i <= 1; i += 2) {
        g.strokeStyle = '#e8dcc0';
        g.lineWidth = 0.3 * u;
        g.beginPath();
        g.moveTo(X, Y - 0.6 * u);
        g.quadraticCurveTo(X + i * 2.6 * u, Y - 1.2 * u, X + i * 3 * u, Y - 3.6 * u);
        g.moveTo(X + i * 1.6 * u, Y - 1 * u);
        g.lineTo(X + i * 2 * u, Y - 2.6 * u);
        g.stroke();
      }
      D.circ(X, Y - 0.4 * u, 0.8 * u), D.fill('#c48a52', '#5a3a1e', 0.15);
    }
  },
  kloster: {
    n: 'Das Kloster der Schreiber',
    w: 'zwei Teile der Schatzkarte für den Sieger',
    win: who => {
      if (who !== 'me') {
        who.stash.push({ type: 'st', k: 'a', q: 4 });
        return {};
      }
      const t = tmapGain(2);
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.kloster.n, ic: '🗺', t3: 'Zwei Teile der Schatzkarte', note: t };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.4 * u);
      D.rect(X - 2.4 * u, Y - 1.6 * u, 4.8 * u, 3.2 * u), D.fill('#6b4a2a', '#3a220f', 0.25);
      D.rect(X - 2 * u, Y - 1.3 * u, 1.9 * u, 2.6 * u), D.fill('#efe4c4', '#8a7a5a', 0.1);
      D.rect(X + 0.1 * u, Y - 1.3 * u, 1.9 * u, 2.6 * u), D.fill('#efe4c4', '#8a7a5a', 0.1);
      g.strokeStyle = '#7a2a2a';
      g.lineWidth = 0.12 * u;
      g.beginPath();
      g.moveTo(X + 0.4 * u, Y - 0.8 * u);
      g.lineTo(X + 1.2 * u, Y);
      g.lineTo(X + 0.6 * u, Y + 0.8 * u);
      g.stroke();
      D.circ(X + 1.2 * u, Y, 0.2 * u), D.fill('#c8323a');
    }
  },
  laterne: {
    n: 'Die Moorlaterne',
    w: 'die Moorlaterne für den Sieger',
    ar: ['xLA', 'Moorlaterne', { hp: 6, ini: 1 }, { shade: 1 }, 'MA', '#b8f080', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 1.6 * u, 1.2 * u);
      D.rect(X - 0.15 * u, Y - 4 * u, 0.3 * u, 4.2 * u), D.fill('#3a2a1e');
      D.rect(X - 0.9 * u, Y - 3.8 * u, 1.8 * u, 0.25 * u), D.fill('#3a2a1e');
      D.circ(X + 0.8 * u, Y - 2.8 * u, 0.8 * u), D.fill('#d8ff9a', '#4a6a2a', 0.15);
      D.circ(X + 0.8 * u, Y - 2.8 * u, 0.35 * u), D.fill('#ffffff');
    }
  },
  galgen: {
    n: 'Der Galgenhügel',
    w: 'das Henkersbeil für den Sieger',
    ar: ['xGA', 'Henkersbeil', { atk: 4 }, { dread: 1 }, 'LI', '#8a8f98', 'w'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 1.6 * u);
      D.rect(X - 2.6 * u, Y - 0.2 * u, 0.5 * u, 1.4 * u), D.fill('#3a2a1e');
      D.rect(X - 2.6 * u, Y - 5 * u, 0.5 * u, 5 * u), D.fill('#4a3424', '#1a120a', 0.12);
      D.rect(X - 2.6 * u, Y - 5 * u, 4.4 * u, 0.5 * u), D.fill('#4a3424', '#1a120a', 0.12);
      g.strokeStyle = '#a89a70';
      g.lineWidth = 0.15 * u;
      g.beginPath();
      g.moveTo(X + 1.4 * u, Y - 4.5 * u);
      g.lineTo(X + 1.4 * u, Y - 2.6 * u);
      g.arc(X + 1.4 * u, Y - 2.1 * u, 0.5 * u, -Math.PI / 2, Math.PI * 1.5);
      g.stroke();
      D.poly([[X + 0.2, Y + 0.6], [X + 1.6, Y - 0.6], [X + 2.2, Y + 0.4], [X + 1.2, Y + 1.2]], u, X, Y), D.fill('#c8ced6', '#4e5660', 0.12);
    }
  },
  eisthron: {
    n: 'Der Eisthron',
    w: 'die Eiskrone für den Sieger',
    ar: ['xEI', 'Eiskrone', { arm: 3, hp: 8 }, { freeze: 1 }, 'GE', '#9fd8ff', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.4 * u);
      D.poly([[X - 2.6, Y + 1.8], [X - 2.6, Y - 1.4], [X - 1.6, Y - 3.6], [X - 0.6, Y - 1.8], [X, Y - 4.4], [X + 0.6, Y - 1.8], [X + 1.6, Y - 3.6], [X + 2.6, Y - 1.4], [X + 2.6, Y + 1.8]], u, X, Y), D.fill('#bfe6ff', '#4a7a9a', 0.2);
      D.rect(X - 1.6 * u, Y - 0.6 * u, 3.2 * u, 2 * u), D.fill('#8ac8f0');
      D.poly([[X - 0.9, Y - 0.2], [X - 0.9, Y - 1.1], [X - 0.45, Y - 0.6], [X, Y - 1.3], [X + 0.45, Y - 0.6], [X + 0.9, Y - 1.1], [X + 0.9, Y - 0.2]], u, X, Y), D.fill('#e8f6ff', '#4a7a9a', 0.1);
    }
  },
  mammut: {
    n: 'Der Mammutfriedhof',
    w: 'die Stoßzahn-Standarte für den Sieger',
    ar: ['xMA', 'Stoßzahn-Standarte', { hp: 10, arm: 1 }, { steady: 1, fear: 1 }, 'GE', '#efe4c4', 'b'],
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y + 0.4 * u, 3 * u, 1.6 * u), D.fill('#c8c2b8', '#7a746a', 0.2);
      g.strokeStyle = '#f2ead8';
      g.lineWidth = 0.6 * u;
      g.lineCap = 'round';
      for (const i of [-1, 1]) {
        g.beginPath();
        g.moveTo(X + i * 1.2 * u, Y);
        g.quadraticCurveTo(X + i * 4 * u, Y - 0.6 * u, X + i * 2.6 * u, Y - 4 * u);
        g.stroke();
      }
      g.lineCap = 'butt';
    }
  },
  eisheer: {
    n: 'Die gefrorene Armee',
    w: 'ein erfahrenes Regiment taut auf und folgt dem Sieger',
    win: who => {
      const f = who === 'me' ? S.fac : who.fac,
        t = site2Best(f);
      if (!t) return null;
      const x = who === 'me' ? mk(t) : mk(t, '');
      if (x.s != null) x.s = Math.max(x.s || 1, 2);
      (who === 'me' ? S.units : who.units).push(x);
      return { gen: 1, kick: 'Eine Entdeckung', h: SITE2.eisheer.n, ic: unitIcon(t), t3: `${U[t].n} ★★`, note: `${roleName(t)}, zwei Sterne. Steht in deiner Reserve.` };
    },
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y, 4 * u, 2.6 * u), D.fill('rgba(190,230,255,0.85)', '#6a9ab8', 0.25);
      for (let i = 0; i < 12; i++) {
        const x = X + ((i % 4) - 1.5) * 1.5 * u,
          y = Y + (Math.floor(i / 4) - 1) * 1.2 * u;
        D.circ(x, y, 0.45 * u), D.fill('#5a6a7a', '#2a3a4a', 0.1);
        D.rect(x - 0.08 * u, y - 1.4 * u, 0.16 * u, 1.3 * u), D.fill('#8a9aa8');
      }
      D.ell(X - 1.6 * u, Y - 1 * u, 1.6 * u, 0.6 * u), D.fill('rgba(255,255,255,0.35)');
    }
  },
  kurgan: {
    n: 'Der Kurgan des Khans',
    w: 'der Bogen des Khans für den Sieger',
    ar: ['xKU', 'Bogen des Khans', { atk: 3, ini: 2 }, { haste: 0.25 }, 'LI', '#d8a060', 'w'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.ell(X, Y, 3.8 * u, 2.9 * u), D.fill('#8a9a5a', '#4a5a2a', 0.25);
      D.ell(X - 1 * u, Y - 0.8 * u, 2 * u, 1.2 * u), D.fill('rgba(255,255,220,0.18)');
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3,
          x = X + Math.cos(a) * 4.6 * u,
          y = Y + Math.sin(a) * 3.6 * u;
        D.rect(x - 0.1 * u, y - 1.6 * u, 0.2 * u, 1.6 * u), D.fill('#5a3a1e');
        D.ell(x, y - 1.8 * u, 0.4 * u, 0.6 * u), D.fill('#efe4c4', '#6b5a32', 0.08);
      }
    }
  },
  pferde: {
    n: 'Die Tränke der Wildpferde',
    w: 'Reiterei und zwei Pferde für den Sieger',
    win: who => {
      const f = who === 'me' ? S.fac : who.fac,
        t = evBasic(f, 'reiter') || evBasic(f, 'leicht');
      const P = [0, 1].map(() => ({ type: 'st', k: 'o', q: 3 }));
      (who === 'me' ? S.stash : who.stash).push(...P);
      if (t) (who === 'me' ? S.units : who.units).push(who === 'me' ? mk(t) : mk(t, ''));
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.pferde.n, ic: t ? unitIcon(t) : '', items: P, t3: `${t ? U[t].n + ' und ' : ''}2 Pferde (Güte 3)`, note: 'Die Reiter stehen in deiner Reserve, die Pferde im Lager.' };
    },
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y, 3 * u, 2 * u), D.fill('#4a90b0', '#2a5a70', 0.2);
      [[-3.2, -1.6, 0.4], [3, -1.2, -0.3], [-2.6, 2.2, -0.2], [2.8, 2, 0.5]].forEach(([dx, dy, r]) => {
        g.save();
        g.translate(X + dx * u, Y + dy * u);
        g.rotate(r);
        D.ell(0, 0, 1.2 * u, 0.5 * u), D.fill('#7a5232', '#3a220f', 0.1);
        D.ell(1.2 * u, -0.2 * u, 0.5 * u, 0.3 * u), D.fill('#7a5232');
        g.restore();
      });
    }
  },
  tempel: {
    n: 'Der versunkene Tempel',
    w: 'der goldene Skarabäus für den Sieger',
    ar: ['xTE', 'Goldener Skarabäus', { hp: 8, ini: 1 }, { rebirth: 1 }, 'MA', '#ffd75a', 'a'],
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y, 1.6 * u, 2 * u), D.fill('#e0b040', '#7a5a14', 0.2);
      D.ell(X, Y - 2.2 * u, 0.8 * u, 0.6 * u), D.fill('#c89a30', '#7a5a14', 0.15);
      g.strokeStyle = '#7a5a14';
      g.lineWidth = 0.12 * u;
      g.beginPath();
      g.moveTo(X, Y - 2 * u);
      g.lineTo(X, Y + 2 * u);
      g.stroke();
      [-1, 1].forEach(i => (D.ell(X + i * 2 * u, Y - 0.6 * u, 1.2 * u, 0.4 * u), D.fill('rgba(255,230,140,0.6)')));
    }
  },
  koenigin: {
    n: 'Das Grab der Sandkönigin',
    w: 'das Stundenglas der Sandkönigin für den Sieger',
    ar: ['xSQ', 'Stundenglas der Sandkönigin', { ini: 3, hp: 6 }, { rewind: 3 }, 'MA', '#f0d090', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.2 * u);
      D.rect(X - 2.6 * u, Y - 1.8 * u, 5.2 * u, 3.6 * u), D.fill('#c8a870', '#6a5230', 0.3);
      D.rect(X - 0.8 * u, Y - 1.4 * u, 1.6 * u, 0.3 * u), D.fill('#7a5a14');
      D.rect(X - 0.8 * u, Y + 1.1 * u, 1.6 * u, 0.3 * u), D.fill('#7a5a14');
      D.poly([[X - 0.6, Y - 1.1], [X + 0.6, Y - 1.1], [X, Y], [X + 0.6, Y + 1.1], [X - 0.6, Y + 1.1], [X, Y]], u, X, Y), D.fill('rgba(220,240,255,0.8)', '#6a8aa0', 0.08);
      D.poly([[X - 0.35, Y + 1.05], [X + 0.35, Y + 1.05], [X, Y + 0.5]], u, X, Y), D.fill('#f0d090');
    }
  },
  glas: {
    n: 'Das Glasmeer',
    w: 'zwei seltene Steine (Güte 3) und edler Kristall für den Sieger',
    win: who => {
      const L = [0, 1].map(() => ({ type: 'st', k: ESR[rnd(ESR.length)], q: 3 })),
        k = { type: 'st', k: 'k', q: 6 };
      (who === 'me' ? S.stash : who.stash).push(...L, k);
      if (who === 'me') L.forEach(s => (S.col[s.k] = (S.col[s.k] || 0) + 1));
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.glas.n, items: [...L, k], t3: [...L, k].map(stName).join(', '), note: 'Alles liegt im Lager.' };
    },
    draw: (g, X, Y, u, D) => {
      [[-1.6, -0.8, '#a8e0ff'], [1.2, -1.4, '#d0f0ff'], [0.4, 1, '#88c8f0'], [-1, 1.6, '#c0e8ff'], [2, 0.8, '#e0f8ff']].forEach(([dx, dy, c]) => {
        D.poly([[X + dx * u, Y + (dy - 1.4) * u], [X + (dx + 0.9) * u, Y + dy * u], [X + dx * u, Y + (dy + 0.8) * u], [X + (dx - 0.9) * u, Y + dy * u]], 1, 0, 0);
        D.fill(c, '#ffffff', 0.1);
      });
    }
  },
  schmiede: {
    n: 'Die Schmiede des Feuerriesen',
    w: 'alle angelegten Waffen und Rüstungen des Siegers werden um eine Güte besser',
    win: who => {
      if (who !== 'me') {
        who.stash.push({ type: 'st', k: 'e', q: 5 });
        return {};
      }
      let n = 0;
      S.units.forEach(x =>
        Object.entries(x.eq || {}).forEach(([sl, e]) => {
          if (e && e.r && ['w', 'r'].includes(sl) && (e.q || 2) < 6) (e.q = (e.q || 2) + 1), n++;
        })
      );
      let extra = '';
      if (!n) {
        const r = evRel('w', 4);
        if (r) S.stash.push({ type: 'rel', r, q: 4 }), (extra = `Ohne angelegte Waffen schmiedet der Riese dir eine: ${RELI[r].n} (Güte 4).`);
      }
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.schmiede.n, ic: '⚒', t3: n ? `${n} Waffen und Rüstungen gehärtet` : 'Eine neue Klinge', note: n ? 'Jede angelegte Waffe und Rüstung ist eine Güte besser (höchstens 6).' : extra };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.6 * u, 2.4 * u);
      D.poly([[X - 3, Y - 1], [X + 3, Y - 1], [X + 2, Y + 0.4], [X + 1, Y + 0.4], [X + 1.4, Y + 1.8], [X - 1.4, Y + 1.8], [X - 1, Y + 0.4], [X - 2, Y + 0.4]], u, X, Y), D.fill('#3a3a40', '#121216', 0.25);
      D.rect(X - 2.4 * u, Y - 1.4 * u, 4.8 * u, 0.5 * u), D.fill('#5a5a62');
      D.circ(X + 3.4 * u, Y + 1.6 * u, 1.2 * u), D.fill('#ff6a1a');
      D.circ(X + 3.4 * u, Y + 1.6 * u, 0.6 * u), D.fill('#ffe07a');
    }
  },
  obsidian: {
    n: 'Der Obsidianaltar',
    w: 'die Obsidianklinge für den Sieger',
    ar: ['xOB', 'Obsidianklinge', { atk: 5 }, { pierceM: 1 }, 'LI', '#3a3040', 'w'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.4 * u, 2.4 * u);
      D.rect(X - 3 * u, Y - 2 * u, 6 * u, 4 * u), D.fill('#1a1620', '#000', 0.3);
      D.rect(X - 2.6 * u, Y - 1.6 * u, 2 * u, 1.2 * u), D.fill('rgba(160,120,220,0.25)');
      g.save();
      g.translate(X, Y);
      g.rotate(0.5);
      D.poly([[-0.3, 1.6], [0, -2.6], [0.3, 1.6]], u, 0, 0), D.fill('#2a2030', '#b48cff', 0.12);
      D.rect(-1 * u, 1.4 * u, 2 * u, 0.4 * u), D.fill('#8a6ab8');
      g.restore();
    }
  }
};
/* einfachste starke Einheit eines Volks: die wertvollste gewöhnliche (nicht selten, kein General) */
const site2Best = f =>
  Object.keys(U)
    .filter(t => U[t].fac === f && U[t].hp && !U[t].rare && !U[t].king && !U[t].cre && !U[t].free)
    .sort((a, b) => (U[b].val || 0) - (U[a].val || 0))[0] || '',
  unitIcon = t => (typeof tokSVG === 'function' ? `<span class="ti">${tokSVG(t, 0, 1)}</span>` : ''),
  roleName = t => (RL[roleKey(t)] ? RL[roleKey(t)].n : 'Regiment');

/* anmelden: Orte in HSITE (dort liest 33-heroes Name und Teaser), Artefakte wie die der ersten Orte */
for (const k in SITE2) {
  const T = SITE2[k];
  HSITE[k] = { n: T.n, w: T.w, ar: T.ar, s2: 1 };
  if (T.ar) {
    const [id, n, st, tr, ic, c, sl] = T.ar;
    RELI[id] = { n, ic, c, sl: sl || 'a', leg: 1, tr: tr || {}, d: '' };
    RS[id] = st;
  }
}
/* einmalig je Feldzug: gewonnene Orte (auch von KI-Heeren) kommen nicht wieder; die Artefakt-Orte prüft 33-heroes
   schon selbst (heroFound) */
{
  const sk0 = heroSpecKinds;
  heroSpecKinds = function () {
    return sk0().filter(k => !(SITE2[k] && SITE2[k].win && heroFound().includes('site:' + k)));
  };
}
/* Belohnung: eigene (win) oder wie gehabt (Artefakt) */
{
  const sw0 = heroSiteWin;
  heroSiteWin = function (k, who) {
    const T = SITE2[k];
    if (!T || !T.win) return sw0(k, who);
    if (!heroFound().includes('site:' + k)) heroFound().push('site:' + k);
    const r = T.win(who);
    if (r && r.gen) return Object.assign(r, { src: 'site', site: k });
    /* KI-Heer gewonnen: nur die Meldung „hat den Fund gewonnen“; leer (nichts mehr zu holen): kurzes Fenster */
    return who === 'me' ? { gen: 1, src: 'site', site: k, kick: 'Ein leerer Ort', h: T.n, t3: 'Jemand war schneller.', note: 'Hier ist nichts mehr zu holen.' } : { src: 'site', site: k };
  };
}
/* Glückwunsch-Fenster für die eigenen Belohnungen */
{
  const hm0 = heroModal;
  heroModal = function () {
    const N = S.heroNew;
    if (!N || !N.gen) return hm0();
    const it = (N.items || []).map(x => itemSVG(x)).join(''),
      ic = N.ic && N.ic.length < 3 ? `<span class="s2ic">${N.ic}</span>` : N.ic || '';
    return `<div class="smin rwin hwin"><div class="rsp" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div><p class="rkick">✦ ${N.kick} ✦</p><h2>${N.h}</h2><div class="rtok">${ic}${it}</div><h3>${N.t3}</h3><p class="note">${N.note}</p><button class="btn pri rok" data-a="heroOk">Ins Lager!</button></div>`;
  };
}
/* Bild in der Mitte des Feldes */
const site2D = (g, u) => {
  const D = {
    sh: (x, y, rx, ry) => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath();
      g.ellipse(x + 0.6 * u, y + 0.7 * u, rx, ry, 0, 0, 7);
      g.fill();
    },
    ell: (x, y, rx, ry, r = 0) => (g.beginPath(), g.ellipse(x, y, rx, ry, r, 0, 7)),
    circ: (x, y, r) => (g.beginPath(), g.arc(x, y, r, 0, 7)),
    rect: (x, y, w, h) => (g.beginPath(), g.rect(x, y, w, h)),
    /* Punkte in Schritten relativ: [x, y] mit x, y als (X + dx) – P = Bildpunkte je Schritt */
    poly: (pts, P, X, Y) => {
      g.beginPath();
      pts.forEach(([x, y], i) => {
        const px = X + (x - X) * P,
          py = Y + (y - Y) * P;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      });
      g.closePath();
    },
    fill: (c, st, w) => {
      g.fillStyle = c;
      g.fill();
      if (st) {
        g.strokeStyle = st;
        g.lineWidth = (w || 0.3) * u;
        g.stroke();
      }
    }
  };
  return D;
};
{
  const th0 = heroSiteThing;
  heroSiteThing = function (g, s, X, Y, u) {
    const T = SITE2[s.k];
    if (!T) return th0(g, s, X, Y, u);
    g.save();
    try {
      T.draw(g, X, Y, u, site2D(g, u));
    } finally {
      g.restore();
    }
  };
}
/* Kartenwahl: Ereignis „ein besonderer Ort ist dabei“ (S.evRoute.site) erzwingt einen Ort; danach sind die Wünsche
   der Ereignisse für die Kartenwahl verbraucht */
{
  const nx0 = next;
  next = function () {
    const W = S && S.evRoute,
      q = HEROQ.spec;
    if (W && W.site) HEROQ.spec = 1;
    try {
      nx0();
    } finally {
      HEROQ.spec = q;
    }
    if (S && S.phase === 'route') S.evRoute = null;
  };
}
/* Orte auf gefrorenen Seen: dort ist immer Frost (die Mitte ist Eis und begehbar) */
const SITE2FROST = ['eisheer', 'eisthron'];
hookOn('round', () => {
  if (!S || S.mp || !S.map || !MAPS[S.map.i]) return;
  if (SITE2FROST.includes(MAPS[S.map.i].site) && S.wx !== 'frost') EW.wx.go('frost');
});
