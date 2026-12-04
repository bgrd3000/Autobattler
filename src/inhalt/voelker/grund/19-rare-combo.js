/* Autobattler · Geheime Kombinationen seltener Einheiten (Florens, 2.12.2026, claude/selten-kombi.md)
   „Es fühlt sich blöd an, wenn ich eine Einheit baue, um daraus eine bessere Einheit zu kombinieren, dann aber eine
   seltene Einheit bekomme.“ Darum kombiniert eine seltene Einheit wie die Grundeinheiten, aus denen sie entsteht (src).
   Heraus kommt eine geheime Abart der gewöhnlichen Kombination: deren Werte plus die Gabe der seltenen Einheit
   (dieselbe Wirkung wie in rareMake, 18-rare.js). Abarten der Stufe 2 kombinieren weiter zur geheimen Abart der
   Stufe 3; Stufe 3 kombiniert nicht weiter.
   · 'fa'/'we'/'sl': Abart = gewöhnliche Kombination + Fähigkeit/Wert/Zusatzplatz.
   · 'ne' (neue Truppengattung): Abart behält den Körper der seltenen Einheit (Flieger, Geschütz …), die Werte kommen
     wie bei derive() (11-units.js) aus beiden Eltern.
   · Geheim: Abarten sind selten (rare: 1, rsec: 1) und stehen deshalb nicht im Einheitenbaum; sichtbar werden sie,
     sobald man die seltene Einheit besitzt (Kombinations-Hinweis und Paar-Liste).
   · Verschmelzen: eine Abart verschmilzt auch mit der gewöhnlichen Kombination (src) und bleibt dabei Abart.
   Kürzel einer Abart: <seltene Einheit>_<gewöhnliche Kombination>, z. B. bBZ_bWU – fest, damit Spielstände halten.
   Muss nach allen Völker-Dateien laden (19-volk-*.js melden ihre seltenen Einheiten und Kombinationen dort an). */

/* Beiname je seltener Einheit (Vorschlag, wartet auf Florens' Bestätigung): Abart = Name der Kombination + Beiname */
const RCN = {
  bBZ: 'des Blutschwurs',
  bKC: 'des Khans',
  eNM: 'der Nacht',
  eHR: 'der Hexen',
  zKH: 'der Runen',
  zPW: 'mit Brandpfeilen',
  oGR: 'des Grals',
  oQR: 'der Queste',
  hDS: 'mit Zweihändern',
  hKX: 'der Krone',
  bES: 'mit Eichenschilden',
  eAT: 'der Raben',
  zTA: 'der Ewigen Wacht',
  oSK: 'auf Keilern',
  hDU: 'der Fechtschule',
  bTT: 'mit Totem',
  eSA: 'der Schwarzen Garde',
  zAG: 'der Ahnen',
  oRT: 'mit Reliquie',
  hKO: 'mit Kronschatz',
  bAD: 'auf Adlern',
  bJR: 'des Jarls',
  eKE: 'mit Feuerkatapult',
  eBS: 'mit Bronzestieren',
  zKC: 'auf Greifen',
  zBK: 'mit Bolzenkarren',
  oWR: 'auf Wyvern',
  oSS: 'mit Speerschleuder',
  hPX: 'auf Phönixen',
  hBO: 'mit Bolzenorgel',
  gPK: 'der Pilzkönigin',
  gKF: 'des Krähenfürsten',
  gWH: 'des Geisterhirschs',
  gMR: 'aus dem Moor',
  gES: 'der Erntesichel',
  gDK: 'im Dornenkarree',
  rSL: 'aus dem Schilf',
  rAR: 'auf Aalen',
  rMS: 'der Moorschlange',
  rSG: 'der Seuchenglocke',
  rSH: 'des Sumpflichts',
  rKN: 'auf Kranichen'
};
/* eigene Namen einzelner Abarten (Kürzel → Name), wenn der zusammengesetzte nicht passt */
const RCNAME = {};
/* Abart-Kürzel → { r: seltene Einheit, c: gewöhnliche Kombination } */
const RCV = {};
const rcCode = (r, c) => r + '_' + c;
const rcName = (r, c) => RCNAME[rcCode(r, c)] || `${U[c].n} ${RCN[r] || 'der ' + U[r].n}`;

/* Gabe der seltenen Einheit r auf die Werte u legen (wie rareMake, ohne Vorlage) */
function rcGift(u, R) {
  if (R.k === 'fa') {
    rareHp(u, RUF.hp);
    u.atk += RUF.atk;
  }
  if (R.hpF) rareHp(u, R.hpF);
  for (const k in R.st || {}) u[k] = (u[k] || 0) + R.st[k];
  if (R.xs) u.xs = [...new Set([...(u.xs || []), ...R.xs])];
  Object.assign(u, R.x || {});
  u.val += 1;
}
/* Werte wie derive() aus zwei Eltern, Körper vom ersten (für 'ne': Körper der seltenen Einheit) */
function rcBody(A, B, tier) {
  const u = { ...A, meta: [...new Set([...(A.meta || []), ...(B.meta || [])])], tier };
  u.hp = Math.round((A.hp + B.hp) * 0.9);
  u.atk = Math.max(A.atk, B.atk) + 1;
  u.arm = Math.max(A.arm, B.arm);
  u.ini = Math.max(A.ini, B.ini);
  u.val = A.val + B.val;
  if (u.tr) u.lpm = Math.round((u.hp / u.tr) * 100) / 100;
  return u;
}
/* Abart der Kombination c anlegen: par = [Elternteil mit Gabe, Partner], v0 = Elternteil mit Gabe (seltene Einheit
   oder Abart der Stufe darunter). Gibt das Kürzel zurück. */
function rcMake(r, c, par) {
  const code = rcCode(r, c),
    R = RARE[r],
    C = U[c];
  if (!U[code]) {
    const u = R.k === 'ne' ? rcBody(U[par[0]], U[par[1]], C.tier) : { ...C, meta: [...(C.meta || [])] };
    if (R.k !== 'ne') rcGift(u, R);
    if (C.needEl) u.needEl = C.needEl;
    Object.assign(u, {
      n: rcName(r, c),
      fac: C.fac,
      tier: C.tier,
      par: [...par],
      rare: 1,
      rsec: 1,
      rkind: R.k,
      gift: r,
      src: [c],
      ab: R.ab,
      dx: R.dx
    });
    delete u.d;
    delete u.cre;
    /* Darstellung: Kombination bzw. Körper der seltenen Einheit */
    const look = R.k === 'ne' ? r : c;
    u.wp = wpnOf(look);
    u.bd = bodyOf(look);
    U[code] = u;
    RCV[code] = { r, c };
    if (FMX[look]) FMX[code] = FMX[look];
    if (ROLE[look]) ROLE[code] = ROLE[look];
    setDens(u);
  }
  const k = ckey(par[0], par[1]);
  if (!COMBO[k]) COMBO[k] = code;
  return code;
}
/* Partner je Einheit aus der Rezeptliste der Kombinationen (ohne seltene Einheiten und Abarten) */
function rcPartners() {
  const P = {};
  for (const k in COMBO) {
    const [a, b] = k.split('+');
    if (!U[a] || !U[b] || U[a].rare || U[b].rare) continue;
    (P[a] = P[a] || []).push([b, COMBO[k]]);
    (P[b] = P[b] || []).push([a, COMBO[k]]);
  }
  return P;
}
(() => {
  const P = rcPartners();
  for (const r in RARE) {
    if (!U[r] || U[r].tier !== 1) continue;
    /* Stufe 2: die seltene Einheit steht für jede ihrer Grundeinheiten */
    const t2 = [];
    for (const s of RARE[r].src)
      for (const [p, c] of P[s] || []) if (U[c].tier === 2) t2.push(rcMake(r, c, [r, p]));
    /* Stufe 3: Abart der Stufe 2 + Partner der gewöhnlichen Kombination */
    for (const v of new Set(t2))
      for (const [p, c] of P[RCV[v].c] || []) if (U[c].tier === 3) rcMake(r, c, [v, p]);
  }
})();
const isSecretU = t => !!(U[t] && U[t].rsec);
