/* Autobattler · Erfahrung statt Verschmelzen (Florens, 10.12., 08:44: „Ich würde gerne das Aufwerten durch Verschmelzen
   überarbeiten. Zum Aufwerten nutze ich zukünftig Erfahrung.“ – Multiple-Choice: Verschmelzen ganz entfernen; Erfahrung
   für Teilnahme an der Schlacht, Überleben, Ereignisse; 08:58: „1* nach der zweiten Schlacht, 2* nach der 4. Und 3* nach
   der 8. Ein Stern ersetzt das aktuelle ‚an Schlacht teilgenommen‘, gibt aber auch einen kleinen Wertanstieg.“;
   Kombinieren → Erfahrung zurück auf 0; Ausbilder über Ereignis-Karten. claude/erfahrung.md).

   - u.xp: Erfahrung des Regiments. Je eigener Schlacht +1, wer aufgestellt war, und +1, wer nicht ganz aufgerieben wurde.
   - Sterne aus der Erfahrung: ★ ab 2 (≈ 1 Schlacht; Florens, 10.12., 21:49: „erster stern in zukunft ab 2xp“), ★★ ab 8 (≈ 4),
     ★★★ ab 16 (≈ 8). Intern u.s = 1 + Sterne
     (u.s = 1: noch ohne Stern) – Stärke je Stufe: MULT in kern/basis/02-tune.js.
   - ★ heißt „bewährt“ (ersetzt die Regel vom 6.12.): Kombinieren zur nächsten Stufe nur mit zwei Regimentern mit ★.
     Das kombinierte Regiment beginnt wieder ohne Stern und ohne Erfahrung.
   - Sterne gehen nie verloren; was Ereignisse oder Boss-Schlachten an Sternen geben, bleibt.
   - KI-Heere sammeln Erfahrung nach denselben Regeln (Schlacht gegen den Spieler, KI-Duelle).
   - Ereignis-Karten mit Ausbilder-Wirkung: ew.xp (inhalt/ereignisse/33-ev-ausbilder.js).
   Abschalten der Sperre beim Kombinieren: BEW.on = false. Anzeige: kern/ui/42-bewaehrt.js. */
const BEW = { on: true, key: 'bewSeen', teil: 1, ueber: 1, ab: [0, 0, 2, 8, 16] };
const xpLv = xp => {
    let s = 1;
    while (s + 1 < BEW.ab.length && (xp || 0) >= BEW.ab[s + 1]) s++;
    return s;
  },
  /* Erfahrung bis zum nächsten Stern (null: höchste Stufe) */
  xpNext = u => (u && (u.s || 1) + 1 < BEW.ab.length ? BEW.ab[(u.s || 1) + 1] : null),
  bewOk = u => !BEW.on || !!(u && (u.s || 1) >= 2),
  bewPair = (a, b) => bewOk(a) && bewOk(b);
/* Erfahrung gutschreiben; gibt die Zahl der neuen Sterne zurück */
function xpAdd(u, n) {
  if (!u || !U[u.t] || U[u.t].king || !(n > 0)) return 0;
  const s0 = u.s || 1;
  u.xp = (u.xp || 0) + n;
  u.s = Math.max(s0, xpLv(u.xp));
  return u.s - s0;
}
/* Nach einer Schlacht: Erfahrung für die Regimenter einer Seite. cas = casU der Schlacht ([Seite, uid, Gefallene]);
   wer aufgestellt war, steht darin. Gibt die Regimenter mit neuen Sternen zurück. */
function xpSchlacht(us, side, cas) {
  const dead = {};
  (cas || []).forEach(([s, id, d]) => s === side && (dead[id] = (dead[id] || 0) + d));
  const neu = [];
  for (const u of us || []) {
    if (!u || isK(u) || !(u.uid in dead)) continue;
    const voll = typeof troopsOf === 'function' ? troopsOf(u) : 1,
      n = BEW.teil + (dead[u.uid] < voll ? BEW.ueber : 0);
    if (xpAdd(u, n)) neu.push(u);
  }
  return neu;
}
/* eigene Schlacht: das eigene Heer und das Heer des Gegners (KI) */
hookOn('battle', r => {
  if (typeof S === 'undefined' || !S || !S.units || !r) return;
  if (S.xpR === S.fid) return; /* ein Ergebnis zählt nur einmal */
  S.xpR = S.fid;
  const neu = xpSchlacht(S.units, 0, r.casU);
  if (neu.length) S.xpNeu = neu.map(u => u.uid);
  if (!S.mp && S.opp && S.opp.army) xpSchlacht(S.opp.units || S.opp.army, 1, r.casU);
});
/* KI-Duelle: beide Heere */
hookOn('duel', (a, b, z) => {
  if (!z || !z.cas) return;
  xpSchlacht(a.units || a.army, 0, z.cas);
  xpSchlacht(b.units || b.army, 1, z.cas);
});
/* Kombinieren: nur mit zwei Regimentern mit Stern; das neue Regiment beginnt ohne Stern und ohne Erfahrung */
combineA = huelle('combineA', combineA, function (weiter) {
  const [a, b] = S.selU.map(gu);
  if (BEW.on && a && b && comboOf(a, b) && !bewPair(a, b)) {
    S.msg = 'Kombinieren geht erst, wenn beide Regimenter einen Stern (★) haben – den bringt Erfahrung aus zwei Schlachten.';
    if (typeof bewPopup === 'function') bewPopup();
    return;
  }
  return weiter();
});
