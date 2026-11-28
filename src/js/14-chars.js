/* Autobattler · Charaktere: Unteroffiziere, Helden, Magier und Generäle schließen sich Regimentern an */
/* rk = Rang: 1 Unteroffizier, 2 Held/Spezialist, 3 General. fx gilt je Stufe (Zahlen × Stufe). */
const CHR = {
  bRF: { fac: 'ba', n: 'Rottenführer', rk: 1, need: ['e', 'l'], ic: 'u-axe', fx: { atk: 1 } },
  bSA: { fac: 'ba', n: 'Schamane', rk: 2, need: ['u', 'c'], ic: 'ic-KL', fx: { heal: 2 } },
  bRK: { fac: 'ba', n: 'Recke', rk: 2, need: ['e', 'c'], ic: 'ic-HE', fx: { atk: 2, hpP: 10, ls: true } },
  bTM: {
    fac: 'ba',
    n: 'Tiermeister',
    rk: 2,
    need: ['l', 'o'],
    ic: 'u-wolf',
    fx: { atk: 1, ini: 1, spd: 0.5 }
  },
  bHT: { fac: 'ba', n: 'Häuptling', rk: 3, gen: 1, need: ['s', 'e'], ic: 'ic-GE', fx: { aura: 1 } },

  eLO: { fac: 'de', n: 'Rottenführerin', rk: 1, need: ['e', 'h'], ic: 'ic-SI', fx: { arm: 1 } },
  eZA: { fac: 'de', n: 'Zauberin', rk: 2, need: ['a', 'k'], ic: 'ic-MA', fx: { bolt: 2 } },
  eHR: { fac: 'de', n: 'Klingenheldin', rk: 2, need: ['e', 'l'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
  eSE: { fac: 'de', n: 'Seherin', rk: 2, need: ['s', 'u'], ic: 'u-star', fx: { rward: 1, vis: 1 } },
  eST: { fac: 'de', n: 'Heerfürstin', rk: 3, gen: 1, need: ['s', 'e'], ic: 'ic-GE', fx: { aura: 1 } },

  zZF: { fac: 'zw', n: 'Zugführer', rk: 1, need: ['e', 'h'], ic: 'u-lance', fx: { arm: 1 } },
  zPM: { fac: 'zw', n: 'Pulvermeister', rk: 2, need: ['p', 'n'], ic: 'u-cannon', fx: { atk: 1, ench: 'f' } },
  zIN: { fac: 'zw', n: 'Ingenieur', rk: 2, need: ['t', 'e'], ic: 'u-gear', fx: { rward: 1, th: 1 } },
  zKP: { fac: 'zw', n: 'Kämpe', rk: 2, need: ['e', 'l'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
  zFH: { fac: 'zw', n: 'Feldherr', rk: 3, gen: 1, need: ['s', 'e'], ic: 'ic-GE', fx: { aura: 1 } },

  oKA: { fac: 'or', n: 'Kastellan', rk: 1, need: ['e', 't'], ic: 'ic-SI', fx: { arm: 1 } },
  oBT: { fac: 'or', n: 'Bannerträger', rk: 2, need: ['n', 's'], ic: 'u-banner2', fx: { rward: 1, hpP: 5 } },
  oHM: {
    fac: 'or',
    n: 'Rossmeister',
    rk: 2,
    need: ['o', 'e'],
    ic: 'u-shoe',
    fx: { atk: 1, ini: 1, spd: 0.5 }
  },
  oCH: { fac: 'or', n: 'Champion', rk: 2, need: ['e', 'c'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
  oBF: { fac: 'or', n: 'Burgfürst', rk: 3, gen: 1, need: ['s', 'e'], ic: 'ic-GE', fx: { aura: 1 } },

  hRM: { fac: 'he', n: 'Rottmeisterin', rk: 1, need: ['e', 'h'], ic: 'u-lance', fx: { arm: 1 } },
  hBM: { fac: 'he', n: 'Büchsenmeister', rk: 2, need: ['p', 'h'], ic: 'u-cannon', fx: { atk: 1, vis: 1 } },
  hFC: { fac: 'he', n: 'Fechtmeisterin', rk: 2, need: ['e', 's'], ic: 'u-hood', fx: { atk: 2, ini: 2 } },
  hLM: { fac: 'he', n: 'Lichtmagierin', rk: 2, need: ['a', 'k'], ic: 'ic-MA', fx: { bolt: 2 } },
  hMS: { fac: 'he', n: 'Feldmarschall', rk: 3, gen: 1, need: ['s', 'e'], ic: 'ic-GE', fx: { aura: 1 } }
};
const RKN = ['', 'Unteroffizier', 'Held', 'General'],
  FXN = {
    atk: v => `+${v} Angriff`,
    arm: v => `+${v} Rüstung`,
    hpP: v => `+${v} % LP`,
    ini: v => `+${v} Initiative`,
    spd: v => `+${String(v).replace('.', ',')} Tempo`,
    aura: v => `+${v} Angriff für Verbündete im Umkreis von 12`,
    rward: v => `+${v} Rüstung für Verbündete im Umkreis von 12`,
    heal: v => `heilt Verbündete (${v})`,
    bolt: v => `Zauberblitz alle 3 s (${v} Schaden, ignoriert Rüstung, Reichweite 30)`,
    th: v => `Dornen ${v}`,
    vis: v => `+${v * 10} Sicht`,
    ls: () => 'Lebensraub',
    ald: v => `+${v} Standhaftigkeit für Verbündete im Umkreis von 12`,
    ench: e => Object.keys(ESS1[e] || {}).map(t => TRC[t]()).join(', '),
    tr: o => Object.entries(o).map(([t, v]) => TRC[t](v)).join(', ')
  };
/* Wirkung eines Charakters auf sein Regiment (inkl. getragenem Gegenstand) */
function chFx(ch) {
  const C = CHR[ch.c],
    F = {};
  for (const k in C.fx) F[k] = typeof C.fx[k] === 'number' ? C.fx[k] * ch.lv : C.fx[k];
  /* Artefakt: Fähigkeiten für das Regiment (Werte gehen in den Helden selbst, champOf) */
  {
    const A = eqOf(ch).a;
    if (A && RELI[A.r]) {
      if (RELI[A.r].tr && Object.keys(RELI[A.r].tr).length) F.tr = { ...(F.tr || {}), ...RELI[A.r].tr };
      if (RELI[A.r].el && !F.ench) F.ench = RELI[A.r].el;
    }
    /* Talisman: Aura für das eigene und benachbarte Regimenter */
    const T = eqAura(ch);
    if (T) {
      if (T.atk) {
        F.aura = (F.aura || 0) + T.atk;
        F.atk = (F.atk || 0) + T.atk;
      }
      if (T.arm) {
        F.rward = (F.rward || 0) + T.arm;
        F.arm = (F.arm || 0) + T.arm;
      }
      if (T.heal) F.heal = (F.heal || 0) + T.heal;
      if (T.ld) F.ald = (F.ald || 0) + T.ld;
      if (T.ini) F.ini = (F.ini || 0) + T.ini;
    }
  }
  return F;
}
const chTxt = ch =>
    Object.entries(chFx(ch))
      .filter(([k]) => FXN[k])
      .map(([k, v]) => FXN[k](v))
      .join(' · '),
  genName = f => (Object.values(CHR).find(C => C.fac === f && C.gen) || { n: 'General' }).n,
  genLv = (us, free) =>
    Math.max(
      0,
      ...[...us.filter(u => u.ch).map(u => u.ch), ...(free || [])]
        .filter(ch => CHR[ch.c].gen)
        .map(ch => ch.lv)
    ),
  /* Stufe des besten Generals ohne Regiment (führt in der Schlacht vom Lager aus) */
  freeGen = L => Math.max(0, ...(L || []).filter(ch => CHR[ch.c].gen).map(ch => ch.lv)),
  canLead = u => u && !U[u.t].king && !U[u.t].cre;

/* Klartext: was ein Charakter je Stufe bewirkt und was er freischaltet */
function chExplain(c, lvNow) {
  const C = CHR[c],
    lv = [1, 2, 3]
      .map(l => `<span class="${l === lvNow ? 'on' : ''}"><b>Stufe ${l}</b> ${chTxt({ c, lv: l })}</span>`)
      .join(''),
    rad = (CMDR[C.rk] || 15) + 5 * ((lvNow || 1) - 1);
  return `<div class="chx"><p><b>Wirkt auf sein Regiment:</b></p><div class="chlv">${lv}</div><p><b>Befehlsradius:</b> ${rad} Schritt (+5 je Stufe) – Regimenter darin führt er nach dem Plan des Generals. Disziplin +${C.rk}.</p>${
    C.gen
      ? `<p><b>Als General:</b> Strategien ${Object.values(STRAT)
          .map(f => `${f.n} ab Stufe ${f.lv}`)
          .join(', ')}. Nur einer im Heer.</p>`
      : ''
  }</div>`;
}
