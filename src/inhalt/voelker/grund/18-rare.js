/* Autobattler · Seltene Einheiten (0.18)
   Wer eine Einheit aus Steinen hoher Güte baut, bekommt mit etwas Glück statt ihrer eine seltene Einheit ihres Volkes.
   · Chance (Florens, 2.12.: „Ab Güte 7“): erst ab Güte RAREMIN (◆) der gebauten Einheit, dann RAREQ je Gütepunkt ab
     RAREMIN, höchstens RAREMAX. Güte 6 → 0 %, 7 → 5 %, 8 → 10 %, 9 → 15 %, 10 → 20 %.
     Kommen mehrere seltene Einheiten in Frage, entscheidet der Zufall.
   · Nur aus bestimmten Grundeinheiten (src); jede seltene Einheit höchstens einmal je Heer.
   · Vier Arten (k): 'fa' eigene Fähigkeit (x, dazu RUF), 'we' ein besserer Wert (st: Zuschlag, hpF: LP-Faktor),
     'sl' zusätzlicher Ausrüstungsplatz (xs, z. B. ✦ Artefakt), 'ne' ganz neue Truppengattung für das Volk
     (Werte und Gestalt einer Einheit eines anderen Volkes, im eigenen Volk gezeichnet).
   · Kein Rezept. Kombiniert wie ihre Grundeinheiten zu geheimen Abarten (19-rare-combo.js).
     Sterne: verschmilzt mit einer ihrer Grundeinheiten (src) mit gleich vielen Sternen.
   Neue seltene Einheiten: eine Zeile in RARE ergänzen. Die Werte kommen aus der Vorlage (base, fertige Werte nach
   11-units.js); eine Fähigkeit muss eine sein, die der Kampf aus dem Profil liest (21-combat.js). */
const RAREMIN = 7,
  RAREQ = 0.05,
  RAREMAX = 0.2,
  RUF = { hp: 1.3, atk: 1 } /* Art 'fa': LP ×1,3, +1 Angriff gegenüber der Vorlage */,
  RIMR = '#c9a0ff' /* Rahmenfarbe seltener Einheiten */;
/* Kürzel: Art, Name, Vorlage, entsteht aus, Änderung (x/st/hpF/xs), Text (Name, Wirkung), Icon (UICO-Bildsprache), Beschreibung */
const RARE = {
  /* ── eigene Fähigkeit (dazu +30 % LP, +1 Angriff) ── */
  bBZ: {
    k: 'fa',
    n: 'Blutschwur-Berserker',
    base: 'bAX',
    src: ['bAX', 'bPL', 'bHG'],
    x: { dread: 1 },
    ab: ['Grauen', 'Getroffene müssen eine Mutprobe bestehen (höchstens alle 3 s)'],
    ic: 'x:axe+skull',
    dx: 'Krieger, die mit Blut geschworen haben, nicht lebend heimzukehren'
  },
  bKC: {
    k: 'fa',
    n: 'Hornreiter des Khans',
    base: 'bRE',
    src: ['bRE', 'bRB', 'bHU'],
    x: { haste: 0.3 },
    ab: ['Eile', 'greift 30 % schneller an'],
    ic: 'm:horse|horn',
    dx: 'Leibreiter des Khans, angeführt vom Klang der Kriegshörner'
  },
  eNM: {
    k: 'fa',
    n: 'Nachtklingen',
    base: 'eMY',
    src: ['eMY', 'eSK', 'eHO', 'eAG'],
    x: { echo: 0.3 },
    ab: ['Doppelschlag', '30 % Chance, sofort noch einmal zuzuschlagen'],
    ic: 'x:sword+moon',
    dx: 'Elitekämpfer der Mondgöttin, kämpfen nur bei Nacht und in Stille'
  },
  eHR: {
    k: 'fa',
    n: 'Hexenreiterinnen',
    base: 'eHI',
    src: ['eHI', 'eHT', 'eSW'],
    x: { blink: 1 },
    ab: ['Schattensprung', 'taucht alle 7 s neben dem schwächsten Gegner auf'],
    ic: 'm:nightmare|dagger',
    dx: 'Reiterinnen auf Schattenrossen, die durch die Dunkelheit springen'
  },
  zKH: {
    k: 'fa',
    n: 'Runenhellebarden',
    base: 'zHB',
    src: ['zHB', 'zDA', 'zGD', 'zTK'],
    x: { root: 1 },
    ab: ['Haken', 'Treffer fesseln das Ziel 2 s an den Boden'],
    ic: 't:pole',
    dx: 'Hakenhellebarden mit Runen, reißen Reiter aus dem Sattel'
  },
  zPW: {
    k: 'fa',
    n: 'Salvenkarren',
    base: 'zRW',
    src: ['zRW', 'zRA', 'zFL', 'zKA'],
    x: { burn: 1 },
    ab: ['Brandpfeile', 'Treffer setzen das Ziel in Brand'],
    ic: 'rockets+fire',
    dx: 'Karren mit hundert Brandpfeilen, die in einem Feuersturm aufsteigen'
  },
  oGR: {
    k: 'fa',
    n: 'Gralsritter',
    base: 'oOR',
    src: ['oOR', 'oHR', 'oKR', 'oKN'],
    x: { mend: 3 },
    ab: ['Gralssegen', 'heilt jeden 2. Zug Verbündete im Umkreis von 12 um 3 LP'],
    ic: 'm:horse|sun',
    dx: 'Ork-Ritter, die den Gral geschaut haben; ihre Nähe schließt Wunden'
  },
  oQR: {
    k: 'fa',
    n: 'Questritter',
    base: 'oBG',
    src: ['oBG', 'oHA', 'oPK', 'oGE'],
    x: { jump: 1 },
    ab: ['Weiter Hieb', 'Treffer springen zu 50 % auf einen weiteren Gegner über'],
    ic: 't:sword',
    dx: 'fahrende Ritter auf Streitkeilern mit Zweihandschwert, auf der Suche nach dem Gral'
  },
  hDS: {
    k: 'fa',
    n: 'Doppelsöldner',
    base: 'hRO',
    src: ['hRO', 'hPI', 'hSI', 'hKG'],
    x: { pierceM: 1 },
    ab: ['Zweihänder', 'Nahkampf ignoriert Rüstung'],
    ic: 'x:sword,pole',
    dx: 'doppelt bezahlte Zweihandkämpfer, die vor dem Pikenblock die Gasse schlagen'
  },
  hKX: {
    k: 'fa',
    n: 'Kronschützen',
    base: 'hMU',
    src: ['hMU', 'hAK', 'hBG', 'hPL'],
    x: { freeze: 1 },
    ab: ['Sperrfeuer', 'Treffer lassen das Ziel stillstehen (höchstens jeden 2. Treffer)'],
    ic: 'k:gun',
    dx: 'Leibschützen der Königin mit gezogenen Läufen'
  },
  /* ── besserer Wert ── */
  bES: {
    k: 'we',
    n: 'Eichenschildwall',
    base: 'bSH',
    src: ['bSH', 'bSW', 'bPL'],
    st: { arm: 2 },
    ab: ['Eichenschilde', '+2 Rüstung'],
    ic: 'x:shield+tree',
    dx: 'Schildträger mit Schilden aus tausendjähriger Eiche'
  },
  eAT: {
    k: 'we',
    n: 'Rabenschützinnen',
    base: 'eTO',
    src: ['eTO', 'ePE', 'eSF'],
    st: { atk: 2 },
    ab: ['Mondbögen', '+2 Angriff'],
    ic: 'x:bow+moon',
    dx: 'Bogenschützinnen, die bei Neumond nie fehlen'
  },
  zTA: {
    k: 'we',
    n: 'Ewige Wacht',
    base: 'zTK',
    src: ['zTK', 'zDA', 'zHB'],
    hpF: 1.6,
    ab: ['Gemeißelter Stein', '+60 % LP'],
    ic: 'k:shield',
    dx: 'Steinwächter aus der Gruft des ersten Bergkönigs'
  },
  oSK: {
    k: 'we',
    n: 'Sturmkeiler',
    base: 'oKR',
    src: ['oKR', 'oBH', 'oKN'],
    st: { spd: 2 },
    ab: ['Wilde Keiler', '+2 Tempo'],
    ic: 'm:boar|shield',
    dx: 'Keilerreiter auf den schnellsten Ebern der Ordensställe'
  },
  hDU: {
    k: 'we',
    n: 'Duellanten',
    base: 'hSI',
    src: ['hSI', 'hRO', 'hKG'],
    st: { ini: 3 },
    ab: ['Fechtschule', '+3 Initiative'],
    ic: 'x:sword+star',
    dx: 'Meisterfechter, die immer den ersten Stich setzen'
  },
  /* ── zusätzlicher Ausrüstungsplatz (✦ Artefakt) ── */
  bTT: {
    k: 'sl',
    n: 'Totemträger',
    base: 'bGR',
    src: ['bGR', 'bSC', 'bFT'],
    xs: ['a'],
    ab: ['Totem', 'trägt zusätzlich ein ✦ Artefakt'],
    ic: 'x:mask+star',
    dx: 'Geisterrufer, die das Totem des Stammes in die Schlacht tragen'
  },
  eSA: {
    k: 'sl',
    n: 'Schwarze Garde',
    base: 'eHO',
    src: ['eHO', 'eAG', 'eMY'],
    xs: ['a'],
    ab: ['Erbstück', 'trägt zusätzlich ein ✦ Artefakt'],
    ic: 'x:shield,spear',
    dx: 'Schildspeere, die das Erbe ihrer Väter mit sich führen'
  },
  zAG: {
    k: 'sl',
    n: 'Ahnenschwertgarde',
    base: 'zGD',
    src: ['zGD', 'zMO', 'zGB'],
    xs: ['a'],
    ab: ['Ahnenschwert', 'trägt zusätzlich ein ✦ Artefakt'],
    ic: 'x:pole+crown',
    dx: 'Garde des Bergkönigs mit den Schwertern der Ahnen'
  },
  oRT: {
    k: 'sl',
    n: 'Reliquienträger',
    base: 'oKP',
    src: ['oKP', 'oTB', 'oSB'],
    xs: ['a'],
    ab: ['Reliquie', 'trägt zusätzlich ein ✦ Artefakt'],
    ic: 'k:vial',
    dx: 'Kapläne, die eine heilige Reliquie des Ordens hüten'
  },
  hKO: {
    k: 'sl',
    n: 'Kronstandarte',
    base: 'hFK',
    src: ['hFK', 'hIN', 'hMA'],
    xs: ['a'],
    ab: ['Kronschatz', 'trägt zusätzlich ein ✦ Artefakt'],
    ic: 't:banner',
    dx: 'Fahnenkompanie mit einem Kleinod aus dem Kronschatz'
  },
  /* ── ganz neue Einheiten: Truppengattungen, die das Volk sonst nicht hat (Werte und Gestalt der Vorlage) ── */
  bAD: {
    k: 'ne',
    n: 'Adlerreiter',
    base: 'ePG',
    src: ['bRB', 'bSW', 'bSS'],
    ab: ['Neu im Heer', 'Flieger – sonst hat kein Barbarenheer welche'],
    ic: 'm:falcon|axe',
    dx: 'Krieger auf Riesenadlern aus den Bergen'
  },
  bJR: {
    k: 'ne',
    n: 'Jarlsreiter',
    base: 'hLA',
    src: ['bRE', 'bHG', 'bBA'],
    ab: ['Neu im Heer', 'schwere Lanzenreiterei – sonst reiten Barbaren leicht'],
    ic: 'm:horse|helm',
    dx: 'gepanzerte Reiterei der Jarle mit langen Lanzen'
  },
  eKE: {
    k: 'ne',
    n: 'Feuerkatapult',
    base: 'oWB',
    src: ['eHI', 'ePE', 'eTO'],
    ab: ['Neu im Heer', 'Katapult – sonst haben Dunkelelfen keines'],
    ic: 'engine+fire',
    dx: 'Wurfmaschine, die Krüge mit flüssigem Feuer schleudert'
  },
  eBS: {
    k: 'ne',
    n: 'Bronzestiere',
    base: 'zTI',
    src: ['eAK', 'eSI', 'eOR'],
    ab: ['Neu im Heer', 'Tiere – sonst ziehen Dunkelelfen ohne Bestien'],
    ic: 'golem+fire',
    dx: 'feuerschnaubende Stiere aus der Schmiede des Gottes'
  },
  zKC: {
    k: 'ne',
    n: 'Greifenreiter',
    base: 'ePG',
    src: ['zLR', 'zPR', 'zTI'],
    ab: ['Neu im Heer', 'Flieger – sonst hat kein Zwergenheer welche'],
    ic: 'm:pegasus|spear',
    dx: 'Reiter auf Greifen aus den Wolkenbergen'
  },
  zBK: {
    k: 'ne',
    n: 'Bolzenkarren',
    base: 'eSP',
    src: ['zKA', 'zRA', 'zRW'],
    ab: ['Neu im Heer', 'Speerschleuder – sonst schießen Zwerge mit Pulver'],
    ic: 'ballista+star',
    dx: 'Karren mit einer Riesenarmbrust, die zehn Bolzen zugleich wirft'
  },
  oWR: {
    k: 'ne',
    n: 'Wyvernritter',
    base: 'ePG',
    src: ['oHR', 'oOR', 'oKN'],
    ab: ['Neu im Heer', 'Flieger – sonst hat kein Orkheer welche'],
    ic: 'm:dragon|spear',
    dx: 'Ordensritter, die Wyvern statt Keiler reiten'
  },
  oSS: {
    k: 'ne',
    n: 'Speerschleuder',
    base: 'eSP',
    src: ['oWB', 'oDB', 'oBW'],
    ab: ['Neu im Heer', 'Speerschleuder – sonst haben Orks keine'],
    ic: 'ballista+crown',
    dx: 'Belagerungsarmbrust der Burgherren'
  },
  hPX: {
    k: 'ne',
    n: 'Phönixreiter',
    base: 'ePG',
    src: ['hLA', 'hJI', 'hPR'],
    ab: ['Neu im Heer', 'Flieger – sonst hat kein Hochelfenheer welche'],
    ic: 'm:phoenix|spear',
    dx: 'Ritter auf Phönixen aus dem Tempel des Lichts'
  },
  hBO: {
    k: 'ne',
    n: 'Bolzenorgel',
    base: 'eSP',
    src: ['hFA', 'hGR', 'hBG'],
    ab: ['Neu im Heer', 'Speerschleuder – sonst haben Hochelfen keine'],
    ic: 'ballista+gear',
    dx: 'Ingenieursgeschütz mit einer Reihe gespannter Bögen'
  }
};
/* Grundeinheit → mögliche seltene Einheiten */
const RSRC = {};
/* LP einer Einheit mit Faktor f (über LP je Mann, wenn es Mannstärke gibt) */
function rareHp(u, f) {
  if (u.lpm) {
    u.lpm = Math.round(u.lpm * f * 100) / 100;
    u.hp = Math.max(1, Math.round(u.tr * u.lpm));
  } else u.hp = Math.round(u.hp * f);
}
/* Baut eine seltene Einheit c aus ihrer Zeile R (auch für später angemeldete Völker, 19-volk.js) */
function rareMake(c, R) {
  {
    const B = U[R.base],
      src = R.src.filter(t => U[t]);
    if (!B || U[c] || !src.length) return;
    const u = {
      ...B,
      meta: [...(B.meta || [])],
      n: R.n,
      dx: R.dx,
      fac: U[src[0]].fac /* bei 'ne' gehört die Vorlage einem anderen Volk */,
      tier: 1,
      rare: 1,
      rkind: R.k,
      src,
      ab: R.ab
    };
    delete u.par;
    delete u.d;
    /* Darstellung wie die Vorlage (Waffe, Körperform, Formation); Farben und Köpfe kommen vom eigenen Volk */
    u.wp = wpnOf(R.base);
    u.bd = bodyOf(R.base);
    if (R.k === 'fa') {
      rareHp(u, RUF.hp);
      u.atk += RUF.atk;
    }
    if (R.hpF) rareHp(u, R.hpF);
    for (const k in R.st || {}) u[k] = (u[k] || 0) + R.st[k];
    if (R.xs) u.xs = [...R.xs];
    Object.assign(u, R.x || {});
    u.val += 1;
    U[c] = u;
    if (FMX[R.base]) FMX[c] = FMX[R.base];
    src.forEach(t => (RSRC[t] = [...(RSRC[t] || []), c]));
  }
}
for (const c in RARE) rareMake(c, RARE[c]);
const isRareU = t => !!(U[t] && U[t].rare);
/* Chance auf eine seltene Einheit bei Güte q (◆) */
const rareP = q => ((q || 0) < RAREMIN ? 0 : Math.min(RAREMAX, RAREQ * (q - RAREMIN + 1)));
/* Würfelt beim Bauen: seltene Einheit statt t – oder null. units = das Heer (je seltene Einheit höchstens eine) */
function rareOf(t, q, units) {
  const L = (RSRC[t] || []).filter(c => U[c] && !(units || []).some(u => u.t === c)),
    p = rareP(q);
  if (!L.length || !(p > 0) || Math.random() >= p) return null;
  return L[Math.floor(Math.random() * L.length)];
}
/* Verschmelzen: gleiche Einheit – oder seltene Einheit mit einer ihrer Grundeinheiten; gleiche Sterne, höchstens ★★★ */
const mergeKin = (a, b) =>
  a.t === b.t || (isRareU(a.t) && U[a.t].src.includes(b.t)) || (isRareU(b.t) && U[b.t].src.includes(a.t));
const canMerge = (a, b) =>
  !!a && !!b && a !== b && !U[a.t].king && !U[b.t].king && mergeKin(a, b) && a.s === b.s && a.s < 3;
/* Ergebnis des Verschmelzens: die seltene Einheit bleibt */
const mergeT = (a, b) => (isRareU(b.t) && !isRareU(a.t) ? b.t : a.t);
