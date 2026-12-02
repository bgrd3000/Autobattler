/* Autobattler · Rollen der Einheiten (30.11.2026, claude/einheiten-rollen.md)
   Jede Einheit hat eine feste Rolle nach ihrem heutigen Namen – nicht nach den Eigenschaften, die sie von ihren
   Eltern geerbt hat. Die Rolle bestimmt, wie ein Regiment kämpft (roleOf/kindOf in 22-command.js), ob es als
   Schütze hinten bleibt (isRanged in 11-units.js) und wie es seine Fernwaffe nutzt (fireMode, unten).
   Neue Einheit: Kürzel in ROLES eintragen. Fehlt eine Einheit, leitet das Spiel die Rolle wie früher ab. */

/* Rollen: Name und Auftrag (Einheitenkarte, Regeln) */
const RL = {
  linie: { n: 'Linie', d: 'marschiert in der Spur und bindet den Gegner gegenüber' },
  schwer: { n: 'Schweres Fußvolk', d: 'langsam, hält die Mitte und weicht nicht' },
  speere: { n: 'Speere', d: 'stellt sich der Reiterei in den Weg' },
  karree: { n: 'Karree', d: 'von allen Seiten sicher; Anker an der Flanke oder vor den Schützen, rückt kaum vor' },
  schuetzen: { n: 'Schützen', d: 'steht hinter der Linie und schießt' },
  plaenkler: { n: 'Plänkler', d: 'weicht aus, hält Abstand, geht nie in den Block' },
  leicht: { n: 'Leichte Reiterei', d: 'umgeht die Front, lauert und schlägt hinten zu' },
  reiter: { n: 'Schwere Reiterei', d: 'ein Anlauf auf die schwächste Stelle' },
  flieger: { n: 'Flieger', d: 'überspringt die Front und greift das wertvollste Ziel hinten an' },
  artillerie: { n: 'Artillerie', d: 'schießt von weit hinten auf dichte Blöcke und große Ziele' },
  monster: { n: 'Ungeheuer', d: 'bricht in die Mitte und bindet mehrere Regimenter' },
  horde: { n: 'Horde', d: 'überflutet und umschließt' },
  magier: { n: 'Magier/Unterstützer', d: 'bleibt hinten in Reichweite der eigenen Front' }
};
/* Rolle je Einheit (Kürzel, auch seltene). Leichte Reiterei umfasst Jäger zu Fuß und berittene Schützen. */
const ROLES = {
  linie: 'bAX bBZ bWU eMY eNM eKT ePH hDS hDU hRO hSI oGE oHA zFL zTM',
  schwer: 'bES bHG bPB bSH bKH bSM bKW eAG eGG hKG hLF hSW oPK oEW oWK oFW zAG zGD zTA zTK zES zDG zJG zWF',
  speere: 'eHO eSA oBG zHB zKH',
  karree: 'hPI hKA hGK hKR',
  schuetzen: 'bFT eAT eTO hMU hGR hAK hKX hBG hFB hFR hKH hKD oBW zRA zPS',
  plaenkler: 'bSW bPH ePE hPL oKN',
  leicht: 'bKC bHU bRB bFR bHZ bBS eHR eSK eHI eKS eAR eUP hJA hPR hJI hSF oBH oKR oSK oHJ zLR',
  reiter: 'bJR bRE bBE eHT eSW eSC eSG hLA hKU hSS oGR oHR oOR oQR oLS oPA oGS oRO zPR zDR zER zSR',
  flieger: 'bAD ePG eHA hPX oWR zKC',
  artillerie: 'bSS eKE eSP eSS hBO hFA oDB oSS oWB oBP oFZ zBK zKA zPW zRW zDW zFB zHD zKK',
  monster: 'bBA bBK eBS zTI',
  horde: 'bPL bGH eSF oSB oHH oPZ oHB zDA',
  magier: 'bGR bSC bTT bAR bAG eAK eOR eHK eSV eTR hFK hKO hIN hMA hHM oKP oRT oTB zMO zGB'
};
const ROLE = {};
for (const r in ROLES) for (const t of ROLES[r].split(' ')) ROLE[t] = r;
const roleKey = t => ROLE[t] || '';

/* Fernwaffe nach Rolle: 'ranged' = Schütze (bleibt hinten, weicht aus), 'approach' = feuert im Anmarsch und
   kämpft dann im Nahkampf (Reiterei mit Pistolen, Blöcke mit Wurfspeeren), 'stand' = hält die Stellung und
   schießt (Karree mit Feuerwaffen), '' = keine Fernwaffe */
const APF = { am: 3 }; /* Schüsse im Anmarsch je Schlacht; Flieger behalten ihre volle Munition */
function fireMode(t) {
  const B = U[t];
  if (!B || !(B.rng || B.line)) return '';
  if (isRanged(t)) return 'ranged';
  return ROLE[t] === 'karree' ? 'stand' : 'approach';
}
/* Rolle bestimmt, wer als Fernkämpfer geführt wird (isRanged in 11-units.js fragt hier nach) */
function rangedByRole(t, B) {
  const r = ROLE[t];
  if (r === 'schuetzen' || r === 'artillerie') return true;
  if (r === 'plaenkler') return !!(B.rng || B.line);
  if (r === 'leicht') return !!(B.skir && B.rng);
  if (r === 'magier') return !!(B.rng || B.line || B.heal || B.hail);
  return false;
}
/* Heilen ohne Aufgabe des Angriffs: Kämpfer mit Heilung heilen alle HEALSIDE.t Sekunden nebenbei */
const HEALSIDE = { t: 3 };

/* ── Bestand nach den Rollen-Entscheidungen (Florens, 30.11.) ──────────────────────────────────── */
/* Sirenen entfallen ersatzlos; ihr Steinpaar baut nichts mehr */
const ROLECUT = ['eSI'];
/* Körper wechseln: Questritter reiten jetzt (Keiler), der Bestienkönig ist ein Ungeheuer */
const BODYX = {
  oQR: { cls: 'cav', bd: 'cav', spd: 6.5 },
  bBK: { cls: 'beast', bd: 'beast', wp: '' }
};
/* Formation nach Rolle: raus aus dem Karree bzw. hinein */
const FMROLE = { ePH: 'line', zES: 'tight', zJG: 'tight', oHH: 'horde', hPI: 'square', bRE: 'wedge', eSF: 'horde', hKH: 'line' };
/* Werte, wo die neue Rolle es verlangt (von Florens einzeln entschieden). LP je Mann wird mitgezogen. */
const ROLEFIX = {
  /* Steppenreiter: schwere Reiterei wie die Lanzenreiter */
  bRE: { hp: 30, arm: 2, spd: 7 },
  /* Sternfeuer → Sklavenschar: echte Horde wie die Plünderer, ohne Fernwaffe */
  eSF: { hp: 60, atk: 3, arm: 0, ini: 4, spd: 5, horde: 100, swarm: 1, wp: 'axe', sym: 'ic-LI', del: ['rng', 'pierce', 'vis'] },
  /* Klingenhecke → Büchsenmeister: Musketen, panzerbrechend, Fußvolk statt schwer */
  hKH: { cls: 'foot', rng: 2.4, pierce: 1, vis: 3, wp: 'gun', del: ['pike', 'br'] },
  /* Königsdonner: Elite-Musketiere statt Geschütz – Gewehrfeuer statt Kanonenschuss */
  hKD: { rng: 2.6, wp: 'gun', del: ['line'] },
  /* Burggarde: Speer-Grundeinheit der Orks – Lanzenwall statt Schildwehr */
  oBG: { pike: 1, wp: 'pike', del: ['shield'] }
};
(function () {
  for (const t of ROLECUT) {
    const f = U[t] && U[t].fac;
    if (f && RECF[f]) for (const k of Object.keys(RECF[f])) if (RECF[f][k] === t) delete RECF[f][k];
    for (const c in U) if (U[c].src) U[c].src = U[c].src.filter(x => x !== t);
    delete RSRC[t];
    delete U[t];
    delete FMX[t];
  }
  for (const t in BODYX) if (U[t]) Object.assign(U[t], BODYX[t]);
  for (const t in ROLEFIX)
    if (U[t]) {
      const { del, horde, ...x } = ROLEFIX[t];
      (del || []).forEach(k => delete U[t][k]);
      Object.assign(U[t], x);
      /* Horde: Mannstärke aus HORDE (wie in 11-units.js) */
      if (horde) U[t].tr = HORDE[t] = horde;
      if (U[t].lpm) U[t].lpm = Math.round((U[t].hp / U[t].tr) * 100) / 100;
    }
  for (const t in FMROLE) if (U[t]) FMX[t] = FMROLE[t];
})();

/* ── Neue Einheiten (Rollen 30.11.; Werte als Vorschlag zur Bestätigung durch Florens) ─────────────
   Jedes Volk: Speere auf Stufe 1 und 2; Stufe 1 hat alle Rollen (außer Karree/Flieger).
   Stufe 1: r = Rezept (zwei Rohstoffe), meta = Tross-Vorteil. Stufe 2: par = Eltern (Kombination wie in HYB).
   LP sind die fertigen Werte (wie nach 02-tune); LP je Mann folgt aus hp/tr. ic = Icon, bk = Tierfigur. */
const NEWU = {
  bSP: { n: 'Speerträger', fac: 'ba', r: 'hl', meta: ['camp'], role: 'speere', hp: 40, atk: 3, arm: 1, ini: 4, val: 3, spd: 4.5, cls: 'foot', tr: 48, rk: 4, sym: 'u-lance', pike: 2, wp: 'spear', ic: 'spear+shield', dx: 'Krieger mit Eschenspeer und Rundschild' },
  eMI: { n: 'Minotauren', fac: 'de', r: 'ce', meta: ['morale'], role: 'monster', hp: 52, atk: 7, arm: 1, ini: 4, val: 4, spd: 6, cls: 'beast', tr: 8, rk: 2, sym: 'u-bear', fear: 1, wp: 'axe', bd: 'giant', ic: 'b:bear|axe', dx: 'stierköpfige Hünen mit Doppeläxten aus den Labyrinthen unter der Stadt' },
  hLW: { n: 'Kriegslöwen', fac: 'he', r: 'co', meta: ['morale'], role: 'monster', hp: 40, atk: 6, arm: 1, ini: 6, val: 4, spd: 7, cls: 'beast', tr: 8, rk: 3, sym: 'u-bear', fear: 1, wp: '', bk: 'tiger', ic: 'tiger+sun', dx: 'weiße Löwen aus den Gärten der Königin' },
  hHW: { n: 'Hellebardenwache', fac: 'he', r: 'ht', meta: ['camp'], role: 'speere', hp: 42, atk: 4, arm: 2, ini: 4, val: 3, spd: 4, cls: 'heavy', tr: 40, rk: 4, sym: 'u-lance', pike: 3, wp: 'pike', ic: 'pole+shield', dx: 'Hellebardiere der Stadtwache in Halbharnisch' },
  zAW: { n: 'Axtwerfer', fac: 'zw', r: 'hl', meta: ['hunt'], role: 'plaenkler', hp: 18, atk: 3, arm: 1, ini: 4, val: 2, spd: 4, cls: 'foot', tr: 40, rk: 3, sym: 'ic-BS', rng: 1.6, skir: 1, vis: 3, wp: 'jav', ic: 'axe+bolt', dx: 'Zwerge mit Gürteln voller Wurfbeile, plänkeln vor der Linie' },
  oKK: { n: 'Kriegskeiler', fac: 'or', r: 'oo', meta: ['scent'], role: 'monster', hp: 46, atk: 6, arm: 1, ini: 5, val: 4, spd: 7.5, cls: 'beast', tr: 10, rk: 3, sym: 'ic-HU', fear: 1, wp: '', bk: 'boar', ic: 'boar+horn', dx: 'gepanzerte Keiler ohne Reiter, von Treibern in den Feind gehetzt' },
  bSD: { n: 'Speerhorde', fac: 'ba', par: ['bSP', 'bPL'], role: 'speere', hp: 75, atk: 5, arm: 1, ini: 5, val: 5, spd: 5, cls: 'foot', tr: 90, rk: 4, icon: 'spear', pike: 3, wp: 'spear', ic: 'r:spear', dx: 'Plünderer und Speerträger in einem dichten Haufen' },
  eSL: { n: 'Schattenlanzen', fac: 'de', par: ['eHO', 'eMY'], role: 'speere', hp: 70, atk: 6, arm: 2, ini: 4, val: 6, spd: 4.3, cls: 'heavy', tr: 50, rk: 4, icon: 'spear', pike: 3, wp: 'sspear', ic: 'spear+moon', dx: 'Schildspeere und Klingenschar in einer Reihe aus Schatten und Stahl' },
  hHG: { n: 'Hellebardengarde', fac: 'he', par: ['hHW', 'hKG'], role: 'speere', hp: 72, atk: 7, arm: 3, ini: 4, val: 6, spd: 3.8, cls: 'heavy', tr: 40, rk: 4, icon: 'spear', pike: 3, wp: 'pike', ic: 'pole+crown', dx: 'Hellebardenwache und Königsgarde, die Leibwache der Tore' },
  zSW: { n: 'Stollenwache', fac: 'zw', par: ['zHB', 'zGD'], role: 'speere', hp: 75, atk: 6, arm: 3, ini: 3, val: 6, spd: 3.4, cls: 'heavy', tr: 42, rk: 5, icon: 'spear', pike: 3, wp: 'pike', ic: 'pole+mountain', dx: 'Hellebardiere und Bergkönigsgarde bewachen die Stollen' },
  oBU: { n: 'Burgwache', fac: 'or', par: ['oBG', 'oSB'], role: 'speere', hp: 70, atk: 6, arm: 3, ini: 3, val: 7, spd: 3.8, cls: 'heavy', tr: 40, rk: 4, icon: 'spear', pike: 3, wp: 'pike', ic: 'pole+tower', dx: 'Burggarde und Spießbauern auf den Wehrgängen' }
};
(function () {
  for (const c in NEWU) {
    const { r, par, role, ic, ...x } = NEWU[c];
    /* Tross-Vorteile: Grundeinheit aus der Tabelle, Kombination wie in derive() von beiden Eltern */
    const meta = par ? [...new Set(par.flatMap(p => U[p].meta || []))] : x.meta;
    U[c] = { tier: par ? 2 : 1, ...x, meta, lpm: Math.round((x.hp / x.tr) * 100) / 100 };
    if (par) {
      U[c].par = par;
      COMBO[ckey(par[0], par[1])] = c;
      HYB.push([par[0], par[1], c, x.n, {}, x.icon]);
    } else RECF[x.fac][rkey(r[0], r[1])] = c;
    ROLE[c] = role;
    setDens(U[c]);
    FMX[c] = fmOf(c);
  }
  /* Körper und Rollen geändert: Dichte und Disziplin neu */
  for (const t of [...Object.keys(BODYX), ...Object.keys(ROLEFIX)]) if (U[t]) setDens(U[t]);
})();
/* Sicht der Artillerie (Florens, 2.12.): Belagerungsgerät sieht mindestens so weit, wie es schießt.
   vis ist die Grundsicht in 10 Schritt (visR/visC in 21-combat.js; der Kegel nach vorn reicht 1,8-mal so weit). */
const SIEGEVIS = { min: 4 };
for (const t in ROLE)
  if (ROLE[t] === 'artillerie' && U[t]) U[t].vis = Math.max(U[t].vis || 2, SIEGEVIS.min, Math.ceil(U[t].rng || U[t].line || 0));
