/* Autobattler · Klassen der Charaktere (Florens, 9.12.: „Die Klassen sollten neue Aufstiegsoptionen bekommen. Folgende
   Klassen: Krieger, General, Offizier, Magier, Ingenieur, Tiermeister (besseren Namen finden), Heiler. Die besonderen
   Charaktere haben ihre eigene Klasse.“ Auswahl: Merkmale je Klasse; „Wildhüter“; je Held eine eigene Klasse;
   Zuordnung nach Vorschlag der Sitzung). Doc: claude/klassen.md
   - Jeder Charakter hat eine Klasse (klOf: KLZ, besondere Charaktere: ihre eigene, 33-klassen-helden.js).
   - Beim Aufstieg (33-merkmale.js) kommen die drei Merkmale aus der Klasse (KLM[Klasse]): nur solche, deren Rang
     ab ≤ dem neuen Rang ist. Bei gewöhnlichen Charakteren steht in jedem zweiten Angebot eines ihres Volkes vorn
     (wie bisher); die allgemeinen Merkmale kommen nur, wenn Klasse und Volk nichts mehr bieten.
   - Beschreibung der Merkmale entsteht aus der Wirkung (klD) – außer bei Feldzug-Merkmalen (eco).
   Neue Klasse: Eintrag in KLASSE und KLM; Charakter zuordnen in KLZ. Neues Merkmal: Zeile in KLM. */

const KLASSE = {
  kr: { n: 'Krieger', d: 'kämpft in vorderster Reihe' },
  ge: { n: 'General', d: 'führt das ganze Heer' },
  of: { n: 'Offizier', d: 'drillt und hält sein Regiment' },
  ma: { n: 'Magier', d: 'wirkt Zauber' },
  in: { n: 'Ingenieur', d: 'Pulver, Geschütz und Schanzen' },
  wi: { n: 'Wildhüter', d: 'führt Tiere und Bestien' },
  he: { n: 'Heiler', d: 'hält das Heer am Leben' }
};
/* Zuordnung der gewöhnlichen Charaktere (Vorschlag der Sitzung, 9.12.) */
const KLZ = {
  bRF: 'of', bSA: 'he', bRK: 'kr', bTM: 'wi', bHT: 'ge', bFH: 'ge',
  eLO: 'of', eZA: 'ma', eHR: 'kr', eSE: 'ma', eST: 'ge', eFH: 'ge',
  zZF: 'of', zPM: 'in', zIN: 'in', zKP: 'kr', zFH: 'ge', zFW: 'ge',
  oKA: 'of', oBT: 'of', oHM: 'wi', oCH: 'kr', oBF: 'ge', oFH: 'ge',
  hRM: 'of', hBM: 'in', hFC: 'kr', hLM: 'ma', hMS: 'ge', hFH: 'ge',
  gGG: 'of', gSH: 'ma', gKU: 'wi', gDR: 'kr', gHK: 'ge', gFH: 'ge',
  rSC: 'of', rPP: 'he', rKB: 'wi', rEM: 'he', rMF: 'ge', rFH: 'ge'
};
/* künftige Charaktere ohne Eintrag: nach ihrer Wirkung */
const klAuto = C => {
  const F = C.fx || {};
  if (C.gen) return 'ge';
  if (F.spell || F.bolt) return 'ma';
  if (F.heal) return 'he';
  if (F.th || F.ench) return 'in';
  if (F.spd) return 'wi';
  if (F.arm && !F.atk) return 'of';
  return 'kr';
};
const klOf = c => (KLASSE[c] ? c : !CHR[c] ? '' : CHR[c].hero ? (KLASSE[c] ? c : '') : KLZ[c] || klAuto(CHR[c]));

/* Merkmale je Klasse: [Schlüssel, Name, Wirkung, ab Rang (1–4)] oder mit eco: [Schlüssel, Name, null, ab, { eco, v, d, ok }] */
const KLM = {
  kr: [
    ['klinge', 'Klingenmeister', { atk: 1 }, 1],
    ['narben', 'Narbenträger', { hpP: 10 }, 1],
    ['schildk', 'Schildkämpfer', { tr: { shield: 1 } }, 1],
    ['wucht', 'Wuchtige Schläge', { tr: { crit: 0.15 } }, 2],
    ['bluthund', 'Bluthund', { tr: { hunt: 1 } }, 2],
    ['durchbr', 'Durchbrecher', { tr: { push: 1, impact: 1 } }, 2],
    ['zweithieb', 'Zweiter Hieb', { tr: { echo: 0.15 } }, 3],
    ['raserei', 'Raserei', { tr: { berserk: 1 } }, 3],
    ['waffenm', 'Waffenmeister', { tr: { pierceM: 1 } }, 4]
  ],
  ge: [
    ['lenker', 'Schlachtenlenker', { aura: 1 }, 1],
    ['schutz', 'Schutzherr', { rward: 1 }, 1],
    ['fels', 'Fels in der Brandung', { ald: 1 }, 1],
    ['standarte', 'Große Standarte', { tr: { banner: 1 } }, 2],
    ['pluenderer', 'Kriegsherr', null, 2, { eco: 'roh', d: 'nach jedem Sieg 1 Rohstoff (Güte 2)' }],
    ['werber', 'Werber', null, 2, { eco: 'rek', d: `+${MKQ.rekW} Rekruten je Runde`, ok: () => typeof rekOn === 'function' && rekOn() }],
    ['zuversicht', 'Siegeszuversicht', { tr: { sap: 1 } }, 3],
    ['feldherr', 'Großer Feldherr', { aura: 1, rward: 1 }, 4],
    ['unbeugsam', 'Unbeugsamer Wille', { tr: { holy: 1 } }, 4]
  ],
  of: [
    ['drill', 'Drillmeister', { arm: 1 }, 1],
    ['wille', 'Eiserner Wille', { ld: 1 }, 1],
    ['vorhut', 'Vorhut', { ini: 1 }, 1],
    ['marsch', 'Gewaltmarsch', { spd: 0.5 }, 2],
    ['stand', 'Standfest', { tr: { steady: 1 } }, 2],
    ['schildwall', 'Schildwall', { tr: { ward: 1 } }, 2],
    ['fahne', 'Fahnenträger', { tr: { banner: 1 } }, 3],
    ['werbeoff', 'Werbeoffizier', null, 3, { eco: 'rek', d: `+${MKQ.rekW} Rekruten je Runde`, ok: () => typeof rekOn === 'function' && rekOn() }],
    ['letzter', 'Bis zum letzten Mann', { tr: { unbr: 1 } }, 4]
  ],
  ma: [
    ['funke', 'Funkenschläger', { bolt: 1 }, 1],
    ['seher', 'Seherblick', { vis: 1 }, 1],
    ['feuerh', 'Feuerhand', { tr: { burn: 1 } }, 1],
    ['frost', 'Frostgriff', { tr: { freeze: 1 } }, 2],
    ['bann', 'Bannspruch', { tr: { dispel: 1 } }, 2],
    ['arkan', 'Arkaner Schild', { tr: { guard: 0.15 } }, 2],
    ['nebel', 'Nebelleib', { tr: { mist: 1 } }, 3],
    ['kette', 'Blitzkette', { tr: { chain: 0.3 } }, 3],
    ['sturm', 'Sturmrufer', { tr: { storm: 0.5 } }, 4]
  ],
  in: [
    ['laeufe', 'Gezogene Läufe', { atk: 1 }, 1],
    ['pfaehle', 'Spitzpfähle', { th: 1 }, 1],
    ['fernrohr', 'Fernrohr', { vis: 1 }, 1],
    ['schanz', 'Schanzbauer', { arm: 1, tr: { steady: 1 } }, 2],
    ['schnellf', 'Schnellfeuer', { tr: { haste: 0.15 } }, 2],
    ['pulver', 'Pulvermeister', { tr: { splash: 1 } }, 2],
    ['ruestm', 'Rüstmeister', { rward: 1 }, 3],
    ['druck', 'Tiefendruck', { tr: { crush: 1 } }, 3],
    ['erfinder', 'Großer Erfinder', { tr: { stun: 1 } }, 4]
  ],
  wi: [
    ['hatz', 'Hatz', { spd: 0.5 }, 1],
    ['wildblut', 'Wildes Blut', { atk: 1 }, 1],
    ['dickhaut', 'Dicke Haut', { hpP: 10 }, 1],
    ['faehrte', 'Fährtenleser', { tr: { hunt: 1 } }, 2],
    ['rudel', 'Rudelführer', { aura: 1 }, 2],
    ['wildheil', 'Wilde Heilkraft', { tr: { rg: 0.2 } }, 2],
    ['jagdb', 'Jagdbeute', null, 3, { eco: 'winRaw', v: ['l', 'c'], d: 'nach jedem Sieg 1 Leder oder Knochen (Güte 3)' }],
    ['trampel', 'Niedertrampeln', { tr: { push: 1, impact: 1 } }, 3],
    ['bruellen', 'Gebrüll', { tr: { fear: 1 } }, 4]
  ],
  he: [
    ['feldscher', 'Feldscher', { heal: 1 }, 1],
    ['kraut', 'Kräuterkunde', { hpP: 10 }, 1],
    ['segen', 'Segen', { ald: 1 }, 1],
    ['zaeh', 'Zähes Leben', { tr: { rg: 0.2 } }, 2],
    ['zeichen', 'Schutzzeichen', { rward: 1 }, 2],
    ['quell', 'Lebensquell', { tr: { mend: 0.3 } }, 2],
    ['schein', 'Heiliger Schein', { tr: { holy: 1 } }, 3],
    ['gift', 'Giftmischer', { tr: { plague: 1 } }, 3],
    ['wiederk', 'Wiederkehr', { tr: { revive: 1 } }, 4]
  ]
};
/* Beschreibung aus der Wirkung */
const klD = fx =>
  Object.entries(fx || {})
    .flatMap(([k, v]) => (k === 'tr' ? Object.entries(v).map(([t, w]) => (TRC[t] ? TRC[t](w) : t)) : FXN[k] ? [FXN[k](v)] : []))
    .join(', ');
/* Klasse (und Helden-Klassen) als Merkmale anmelden: Schlüssel „kl_<Klasse>_<Name>“ */
const klAdd = (kl, L) =>
  L.forEach(([k, n, fx, ab, x]) => {
    MERK[`kl_${kl}_${k}`] = x ? { n, kl, ab, eco: x.eco, v: x.v, d: x.d, ok: x.ok } : { n, kl, ab, fx, d: klD(fx) };
  });
for (const kl in KLM) klAdd(kl, KLM[kl]);
/* die allgemeinen Merkmale füllen nur auf (MKQ.allg = 0: nie) */
MKQ.allg = 1;
/* Angebot beim Aufstieg (ersetzt die Auswahl in mkRoll): Rang, für den gewählt wird = Zahl der Merkmale + 1 */
function klRoll(ch) {
  const C = CHR[ch.c],
    kl = klOf(ch.c),
    rk = (ch.mk || []).length + 1,
    frei = k => !(ch.mk || []).includes(k) && (!MERK[k].ok || MERK[k].ok(ch)),
    sh = A => A.sort(() => Math.random() - 0.5),
    K = sh(Object.keys(MERK).filter(k => MERK[k].kl && MERK[k].kl === kl && (MERK[k].ab || 1) <= rk && frei(k))),
    V = C.hero ? [] : sh(Object.keys(MERK).filter(k => MERK[k].fac && MERK[k].fac === C.fac && frei(k))),
    A = MKQ.allg ? sh(Object.keys(MERK).filter(k => !MERK[k].kl && !MERK[k].fac && (MERK[k].rk || 0) <= C.rk && frei(k))) : [];
  const L = V.length && Math.random() < MKQ.volk ? [V[0], ...K] : K;
  /* allgemeine nur, wenn Klasse und Volk nichts mehr bieten */
  return (L.length ? L : A).slice(0, 3);
}
/* Anzeige: Klasse am Charakter */
const klName = c => (KLASSE[klOf(c)] || {}).n || '';
REAKX.push(
  () =>
    `<b>Klassen:</b> Jeder Charakter gehört zu einer Klasse – ${Object.values(KLASSE)
      .filter(K => !K.held)
      .map(K => `${K.n} (${K.d})`)
      .join(', ')}; die besonderen Charaktere (Gefährten, Wanderer, Volkshelden) haben jeder eine eigene. Beim Aufstieg kommen die drei Merkmale aus der Klasse; stärkere gibt es erst ab höherem Rang.`
);
