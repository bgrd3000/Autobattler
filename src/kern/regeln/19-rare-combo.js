/* Autobattler · Stränge der seltenen Einheiten (Florens, 7.12.2026, claude/selten-straenge.md)
   „Die gefundenen seltenen Einheiten sollten jeweils einen komplett neuen Strang aufmachen, mit weiteren seltenen
   Einheiten höherer Stufe.“ – MC: die geheimen Abarten (bis 7.12.: gewöhnliche Kombination + Gabe) sind ersetzt;
   Aufstieg durch Kombinieren; je seltene Einheit eine Linie Stufe 2 → Stufe 3.
   · Inhalt: STRANG (inhalt/selten/selten-straenge.js) – Namen, Partner, neue Fähigkeiten.
   · Seltene Einheit r + Partner (Stufe 1) → <r>_s2; <r>_s2 + Partner (Stufe 2) → <r>_s3 (mit Stein wie jede Stufe 3).
   · Werte wie derive() aus beiden Eltern (rcBody); Gestalt, Rolle, Formation und Gabe kommen von der seltenen Einheit
     (die Gabe steckt in ihren Werten und Feldern und geht mit), dazu die neuen Fähigkeiten der Stufe.
   · Geheim: Strang-Einheiten sind selten (rare: 1, rsec: 1). Im Einheitenbaum stehen sie, sobald man die seltene
     Einheit besitzt oder besessen hat (49-tree.js, S.rkn); Kombinations-Hinweis und Paar-Liste zeigen sie mit ihr.
   · Kürzel fest: <seltene Einheit>_s2, _s3 (z. B. bBZ_s2). RCV[Kürzel] = { r: seltene Einheit, s: Stufe }.
   Muss nach allen Völker-Dateien und 19-stufe3.js laden. (Übernommen aus feature/selten-straenge, Patch 9.12.) */

/* Strang-Kürzel → { r: seltene Einheit, s: Stufe } */
const RCV = {};
/* Untergrenze der LP: mindestens STRQ.hp × Schnitt der gewöhnlichen Einheiten gleicher Stufe des Volkes – Völker mit
   ausdrücklich gesetzten LP (Hain, Moorbrut) lägen mit der Formel sonst unter ihren gewöhnlichen Kombinationen */
const STRQ = { hp: 1.1 };
const strHpMin = (f, s) => {
  const L = Object.keys(U).filter(t => U[t].fac === f && U[t].tier === s && !U[t].rare && !U[t].cre && !U[t].king);
  return L.length ? Math.round((STRQ.hp * L.reduce((a, t) => a + U[t].hp, 0)) / L.length) : 0;
};
const strCode = (r, s) => r + '_s' + s;
/* Werte wie derive() aus zwei Eltern, Körper vom ersten (der seltenen Einheit bzw. der Stufe darunter) */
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
/* eine Stufe des Strangs anlegen: r = seltene Einheit, s = Stufe, a = Elternteil aus dem Strang, p = Partner */
function strMake(r, s, a, p, n, x, dx) {
  const code = strCode(r, s),
    u = rcBody(U[a], U[p], s);
  const lo = strHpMin(U[r].fac, s);
  if (u.hp < lo) rareHp(u, lo / u.hp);
  Object.assign(u, x || {}, {
    n,
    dx,
    fac: U[r].fac,
    tier: s,
    par: [a, p],
    rare: 1,
    rsec: 1,
    rkind: RARE[r].k,
    gift: r,
    src: [],
    ab: U[r].ab
  });
  for (const k of ['d', 'cre', 'unik', 'needEl', 'neben', 'beiname', 'gabe']) delete u[k];
  /* Stufe 3 braucht einen Stein wie jede Stufe-3-Einheit (19-stufe3.js: nach Rolle) */
  if (s === 3) {
    const k = S3ROLLE[roleKey(r)] || 'R';
    if (RES[k]) u.needEl = k;
  }
  u.wp = wpnOf(r);
  u.bd = bodyOf(r);
  U[code] = u;
  RCV[code] = { r, s };
  if (FMX[r]) FMX[code] = FMX[r];
  if (ROLE[r]) ROLE[code] = ROLE[r];
  setDens(u);
  COMBO[ckey(a, p)] = code;
  return code;
}
(() => {
  for (const r in STRANG) {
    const Z = STRANG[r];
    /* nur wenn seltene Einheit und beide Partner (eigenes Volk, richtige Stufe) da sind – sonst fehlt der Strang
       und t_rarecombo meldet ihn */
    if (!U[r] || !RARE[r] || U[r].tier !== 1) continue;
    const ok = (p, t) => U[p] && U[p].fac === U[r].fac && U[p].tier === t && !U[p].rare && !U[p].king;
    if (!ok(Z[1], 1)) continue;
    const s2 = strMake(r, 2, r, Z[1], Z[0], Z[2], Z[3]);
    if (Z[5] && ok(Z[5], 2)) strMake(r, 3, s2, Z[5], Z[4], Z[6], Z[7]);
  }
})();
/* Waffe und Körperform aller Einheiten einmal festschreiben (wpnOf/bodyOf merken sich das Ergebnis). Bis 7.12. geschah
   das nebenbei beim Anlegen der geheimen Abarten; einige Stellen lesen U[t].bd bzw. .wp direkt (Riesen, Animation). */
for (const t in U) wpnOf(t), bodyOf(t);
const isSecretU = t => !!(U[t] && U[t].rsec);
