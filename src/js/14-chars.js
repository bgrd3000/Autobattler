/* Autobattler · Charaktere: Unteroffiziere, Helden, Magier und Generäle schließen sich Regimentern an */
/* Namen je Volk eigen (Barbaren, Dunkelelfen, Zwerge, Ork-Ritter, Hochelfen). rk = Rang: 1 Unteroffizier, 2 Held/Spezialist, 3 General.
   need = Rezept: zwei Rohstoffe, mindestens einer der selteneren (Stein, Kräuter, Arkan, Kristall, Silber) – 1.12.
   fx = Wirkung je Stufe; Charaktere kommen gleich mit Stufe CHLV (3), die Güte der Steine stärkt sie (chQF). */
const CHR = {
  bRF: { fac: 'ba', n: 'Sippenführer', rk: 1, need: ['l', 't'], ic: 'u-axe', fx: { atk: 1 } },
  bSA: { fac: 'ba', n: 'Geisterschamane', rk: 2, need: ['u', 'c'], ic: 'ic-KL', fx: { heal: 2 } },
  bRK: { fac: 'ba', n: 'Blutrecke', rk: 2, need: ['c', 'a'], ic: 'ic-HE', fx: { atk: 2, hpP: 10, ls: true } },
  bTM: {
    fac: 'ba',
    n: 'Bestienmeister',
    rk: 2,
    need: ['o', 'u'],
    ic: 'u-wolf',
    fx: { atk: 1, ini: 1, spd: 0.5 }
  },
  bHT: { fac: 'ba', n: 'Kriegshäuptling', rk: 3, gen: 1, need: ['s', 'k'], ic: 'ic-GE', fx: { aura: 1 } },

  eLO: { fac: 'de', n: 'Schattenwächterin', rk: 1, need: ['h', 't'], ic: 'ic-SI', fx: { arm: 1 } },
  eZA: { fac: 'de', n: 'Hexenzauberin', rk: 2, need: ['a', 'k'], ic: 'ic-MA', fx: { bolt: 2 } },
  eHR: { fac: 'de', n: 'Klingenschwester', rk: 2, need: ['l', 's'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
  eSE: { fac: 'de', n: 'Blutseherin', rk: 2, need: ['s', 'u'], ic: 'u-star', fx: { rward: 1, vis: 1 } },
  eST: { fac: 'de', n: 'Schattenfürstin', rk: 3, gen: 1, need: ['s', 'a'], ic: 'ic-GE', fx: { aura: 1 } },

  zZF: { fac: 'zw', n: 'Schildwart', rk: 1, need: ['t', 'h'], ic: 'u-lance', fx: { arm: 1 } },
  zPM: { fac: 'zw', n: 'Donnermeister', rk: 2, need: ['p', 'k'], ic: 'u-cannon', fx: { atk: 1, ench: 'f' } },
  zIN: { fac: 'zw', n: 'Maschinenmeister', rk: 2, need: ['t', 'p'], ic: 'u-gear', fx: { rward: 1, th: 1 } },
  zKP: { fac: 'zw', n: 'Eisenbrecher', rk: 2, need: ['e', 't'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
  zFH: { fac: 'zw', n: 'Thain', rk: 3, gen: 1, need: ['s', 't'], ic: 'ic-GE', fx: { aura: 1 } },

  oKA: { fac: 'or', n: 'Eisenvogt', rk: 1, need: ['e', 't'], ic: 'ic-SI', fx: { arm: 1 } },
  oBT: { fac: 'or', n: 'Bannerork', rk: 2, need: ['n', 's'], ic: 'u-banner2', fx: { rward: 1, hpP: 5 } },
  oHM: {
    fac: 'or',
    n: 'Keilermeister',
    rk: 2,
    need: ['o', 'u'],
    ic: 'u-shoe',
    fx: { atk: 1, ini: 1, spd: 0.5 }
  },
  oCH: { fac: 'or', n: 'Schwarzritter', rk: 2, need: ['c', 'k'], ic: 'ic-HE', fx: { atk: 2, hpP: 10 } },
  oBF: { fac: 'or', n: 'Hauerfürst', rk: 3, gen: 1, need: ['s', 'o'], ic: 'ic-GE', fx: { aura: 1 } },

  hRM: { fac: 'he', n: 'Pikenmeisterin', rk: 1, need: ['h', 's'], ic: 'u-lance', fx: { arm: 1 } },
  hBM: { fac: 'he', n: 'Sonnenbüchsner', rk: 2, need: ['p', 'k'], ic: 'u-cannon', fx: { atk: 1, vis: 1 } },
  hFC: { fac: 'he', n: 'Klingentänzerin', rk: 2, need: ['l', 's'], ic: 'u-hood', fx: { atk: 2, ini: 2 } },
  hLM: { fac: 'he', n: 'Lichtmagierin', rk: 2, need: ['a', 'k'], ic: 'ic-MA', fx: { bolt: 2 } },
  hMS: { fac: 'he', n: 'Hochprinz', rk: 3, gen: 1, need: ['s', 'k'], ic: 'ic-GE', fx: { aura: 1 } }
};
/* Feldhauptmann je Volk (seit 0.17): kostenloser, einfacher General. Jedes Heer hat ihn, solange es keinen gebauten
   General führt. Führt wie ein General (Befehlsradius 30, Strategien), aber ohne Wirkung auf sein Regiment, ohne
   Ausrüstungsplätze, nicht beförderbar; Disziplin/Standhaftigkeit nur +1. Ein angeworbener General löst ihn ab. */
Object.assign(CHR, {
  bFH: { fac: 'ba', n: 'Bandenführer', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} },
  eFH: { fac: 'de', n: 'Strategin', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} },
  zFW: { fac: 'zw', n: 'Kommandant', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} },
  oFH: { fac: 'or', n: 'Hauerhauptmann', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} },
  hFH: { fac: 'he', n: 'Hauptmann', rk: 3, gen: 1, free: 1, need: [], ic: 'u-baton', fx: {} }
});
/* Rang-Zuschlag auf Disziplin und Standhaftigkeit (der Feldhauptmann nur +1) */
const chRk = c => (CHR[c].free ? 1 : CHR[c].rk),
  /* gebauter General (nicht der Feldhauptmann) */
  realGen = c => !!(CHR[c] && CHR[c].gen && !CHR[c].free),
  freeGenOf = f => Object.keys(CHR).find(c => CHR[c].fac === f && CHR[c].free);
/* Jedes Heer hat einen General: fehlt einer (im Stab oder bei einem Regiment), kommt der Feldhauptmann in den Stab.
   chr = Stab, units = Regimenter, uid() liefert eine neue Kennung. */
/* Stufen und Befördern entfallen (Florens, 1.12.): jeder angeworbene oder erschaffene Charakter hat die Werte der
   Stufe CHLV. Ältere Spielstände mit niedrigerer Stufe zählen ebenso (chLv). Der Feldhauptmann bleibt einfach (1). */
const CHLV = 3,
  chLv = ch => (CHR[ch.c] && CHR[ch.c].free ? 1 : CHLV),
  /* Güte des Charakters = Summe der Güten seiner Steine − 2 (0–10); je Punkt +CHQ.p der Wirkung */
  CHQ = { p: 0.1 },
  chQF = ch => 1 + CHQ.p * Math.min(10, Math.max(0, ch.q || 0));
function ensureGen(chr, units, f, uid) {
  const c = freeGenOf(f);
  if (!c || chr.some(ch => CHR[ch.c].gen) || units.some(u => u.ch && CHR[u.ch.c].gen)) return;
  chr.push({ id: uid(), c, lv: chLv({ c }), q: 0 });
}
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
  /* Zahlen × Stufe × Güte; Tempo auf Zehntel, sonst ganze Zahlen */
  const m = chLv(ch) * chQF(ch);
  for (const k in C.fx)
    F[k] = typeof C.fx[k] === 'number' ? (k === 'spd' ? Math.round(C.fx[k] * m * 10) / 10 : Math.round(C.fx[k] * m)) : C.fx[k];
  /* Artefakt: Fähigkeiten für das Regiment (Werte gehen in den Helden selbst, champOf) */
  {
    const A = eqOf(ch).a;
    if (A && RELI[A.r]) {
      if (RELI[A.r].tr && Object.keys(RELI[A.r].tr).length) F.tr = { ...(F.tr || {}), ...RELI[A.r].tr };
      if (RELI[A.r].el && !F.ench) F.ench = RELI[A.r].el;
    }
    /* Talisman: Aura für das eigene und benachbarte Regimenter; Fähigkeiten seltener Steine (Schmiede) für das eigene */
    const Tl = eqOf(ch).t;
    if (Tl && RELI[Tl.r] && RELI[Tl.r].fx && RELI[Tl.r].tr && Object.keys(RELI[Tl.r].tr).length) F.tr = { ...RELI[Tl.r].tr, ...(F.tr || {}) };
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
        .map(chLv)
    ),
  /* Stufe des besten Generals ohne Regiment (führt in der Schlacht vom Lager aus) */
  freeGen = L => Math.max(0, ...(L || []).filter(ch => CHR[ch.c].gen).map(chLv)),
  canLead = u => u && !U[u.t].king && !U[u.t].cre;

/* Klartext: was ein Charakter bewirkt (q = Güte; ohne Angabe Güte 0) und was er freischaltet */
function chExplain(c, q) {
  const C = CHR[c],
    lv = `<span class="on">${chTxt({ c, q: q || 0 })}${q ? ` <small>(Güte ${q}: +${Math.round(CHQ.p * q * 100)} %)</small>` : ''}</span>`,
    rad = (CMDR[C.rk] || 15) + 5 * (chLv({ c }) - 1);
  if (C.free)
    return `<div class="chx"><p><b>Kostenlos:</b> Jedes Heer hat ihn, solange kein General angeworben ist. Wirkt nicht auf sein Regiment, hat keine Ausrüstungsplätze und wird nicht befördert.</p><p><b>Befehlsradius:</b> ${rad} Schritt – führt nach dem Plan des Generals, im Stab vom Lager aus. Disziplin +1.</p></div>`;
  return `<div class="chx"><p><b>Wirkt auf sein Regiment:</b></p><div class="chlv">${lv}</div><p><b>Güte:</b> bessere Steine beim Anwerben stärken die Wirkung um ${Math.round(CHQ.p * 100)} % je Gütepunkt (Güte = Summe der Steine − 2).</p><p><b>Befehlsradius:</b> ${rad} Schritt – ohne General führt er die Regimenter darin selbst. Disziplin +${C.rk}.</p>${
    C.gen
      ? `<p><b>Als General:</b> führt das ganze Heer nach einer Strategie (${Object.values(STRAT)
          .filter(f => !f.fac || f.fac === C.fac)
          .map(f => f.n)
          .join(', ')}) – welche passt, hängt von den aufgestellten Regimentern ab. Befehle kommen rasch an, er steuert oft nach. Nur einer im Heer.</p>`
      : ''
  }</div>`;
}
