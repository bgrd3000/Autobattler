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
   Neue seltene Einheit eines Grundvolks: eine fertige Zeile im Abschnitt selten ihres Pakets (Werte ausgeschrieben).
   Bei Völkern mit regVolk kommen die Werte aus der Vorlage (rareMake). Eine Fähigkeit muss eine sein, die der Kampf
   aus dem Profil liest (21-combat.js). */
const RAREMIN = 7,
  RAREQ = 0.05,
  RAREMAX = 0.2,
  RUF = { hp: 1.3, atk: 1 } /* Art 'fa': LP ×1,3, +1 Angriff gegenüber der Vorlage */,
  RIMR = '#c9a0ff' /* Rahmenfarbe seltener Einheiten */;
/* Die seltenen Einheiten stehen in den Volkspaketen (Abschnitt selten); RARE, RSRC und RCN füllt 11-units.js daraus,
   für Völker mit regVolk füllt sie 19-volk.js. */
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
    /* andere Mannstärke (z. B. Einzelmodell tr: 1): LP bleiben, LP je Mann neu */
    if (R.x && R.x.tr && u.lpm) u.lpm = Math.round((u.hp / u.tr) * 100) / 100;
    u.val += 1;
    U[c] = u;
    if (FMX[R.base]) FMX[c] = FMX[R.base];
    src.forEach(t => (RSRC[t] = [...(RSRC[t] || []), c]));
  }
}
const isRareU = t => !!(U[t] && U[t].rare);
/* Chance auf eine seltene Einheit bei Güte q (◆) */
const rareP = q => ((q || 0) < RAREMIN ? 0 : Math.min(RAREMAX, RAREQ * (q - RAREMIN + 1)));
/* Würfelt beim Kombinieren (Florens, 10.12.: „Auch beim Kombinieren“): ist das neue Regiment Quelle einer seltenen
   Einheit (src, auch Stufe 2), wird es mit derselben Chance wie beim Bauen – nach seiner Güte – zu ihr. Gibt sie zurück. */
function rareKombi(u, units) {
  const rt = rareOf(u.t, u.q, units);
  if (rt) {
    u.t = rt;
    u.el = U[rt].el || '';
  }
  return rt;
}
/* Würfelt beim Bauen: seltene Einheit statt t – oder null. units = das Heer (je seltene Einheit höchstens eine) */
function rareOf(t, q, units) {
  const L = (RSRC[t] || []).filter(c => U[c] && !(units || []).some(u => u.t === c)),
    p = rareP(q);
  if (!L.length || !(p > 0) || Math.random() >= p) return null;
  return L[Math.floor(Math.random() * L.length)];
}
