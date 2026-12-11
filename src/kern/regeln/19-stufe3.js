/* Autobattler · Stufe 3 braucht einen Stein, und je Volk eine einzigartige Einheit (Florens, 6.12., Ideenliste Prio 21/22).
   Doc: claude/stufe3-stein-unikate.md
   - Stein (Prio 21, Florens: „Bei den neuen Völkern braucht man einen Stein zum Bauen. Das hätte ich bei anderen Völkern
     auch gerne für Stufe 3“): Jede Stufe-3-Einheit eines Volkes ohne needEl bekommt einen Grund-Element-Stein, der beim
     Kombinieren verbraucht wird (19-volk.js). Wahl je Einheit im Volkspaket (Teil „stufe3stein“), sonst nach Rolle (S3ROLLE).
     Die KI bekommt ab S3Q.ab manchmal den Stein, den sie für ein Stufe-2-Paar braucht (S3Q.ki je Runde).
     Die Güte des Steins hebt die Güte der neuen Einheit (S3G, s3Guete).
   - Einzigartig (Prio 22, „1 Unikat je Volk, stärker“): je Volk eine Stufe-3-Einheit (Teil „einzigartig“ im Volkspaket). Sie ist stärker
     (UNIKQ: LP, Angriff, Wert) und steht höchstens einmal im Heer – im Feld, in der Reserve oder als seltene Abart.
     Gilt auch für die KI. UNIKQ.feldzug = 1: nur einmal je Feldzug (auch nach Verlust nicht neu).
   Läuft nach den Völkern (19-volk-*.js) und vor den seltenen Abarten (19-rare-combo.js), damit diese Stein und Stärke erben.
   Sperre, KI-Hilfe, Schild und Regeltext: 33-stufe3.js. */

const S3Q = { ab: 5, ki: 0.35 };
/* Güte des Steins (Florens, 10.12.: „Der Elementarstein, der für lvl 3 Einheiten gebraucht wird, beeinflusst auch die
   güte. Je nach Stufe“; Multiple-Choice: „Bonus = Steingüte“): die Einheit bekommt je Gütestufe des Steins über S3G.ab
   S3G.je Punkte Güte (◆) dazu, höchstens S3G.max – also Güte 1/2/3 → +1/+2/+3. Doc: claude/stein-guete-einheit.md */
const S3G = { ab: 0, je: 1, max: 10 };
const s3Bonus = st => (st && st.type === 'st' && RES[st.k] && RES[st.k].el ? Math.max(0, stQ(st) - S3G.ab) * S3G.je : 0),
  s3Guete = (q, st) => Math.min(S3G.max, Math.max(q || 0, (q || 0) + s3Bonus(st))),
  /* kurzer Hinweis für Knöpfe und Einträge: „Güte 3: +2 ◆“ */
  /* Regel in Worten: „je Gütestufe des Steins ein Punkt“ (bzw. „über 1“) */
  s3RegelTxt = () => `je Gütestufe des Steins${S3G.ab ? ` über ${S3G.ab}` : ''} ${S3G.je > 1 ? S3G.je + ' Punkte' : 'einen Punkt'} Güte (◆) mehr`,
  s3BonusTxt = st => (s3Bonus(st) ? `Güte ${stQ(st)}: +${s3Bonus(st)} ◆` : '');
/* Stein je Einheit: aus den Volkspaketen (Teil „stufe3stein“ in <f>-tabellen.js) */
const S3EL = volkTeilFlach('stufe3stein');
/* künftige Stufe-3-Einheiten ohne Eintrag: nach Rolle */
const S3ROLLE = { artillerie: 'F', schuetzen: 'F', reiter: 'B', flieger: 'B', magier: 'D', monster: 'D', horde: 'R', '': 'R' };
const s3Rolle = c => roleKey(c);

/* Einzigartige je Volk: aus den Volkspaketen (Teil „einzigartig“); Stärke als Faktor bzw. Aufschlag */
const UNIK = volkTeil('einzigartig');
const UNIKQ = { hp: 1.3, atk: 2, val: 1.25, feldzug: 0 };
const unikOf = c => (U[c] && U[c].unik ? U[c].unik : '');

for (const c in U) {
  const T = U[c];
  if (T.tier !== 3 || T.cre || T.king || T.rsec || !FAC[T.fac]) continue;
  if (!T.needEl) {
    const k = S3EL[c] || S3ROLLE[s3Rolle(c)] || 'R';
    if (RES[k]) T.needEl = k;
  }
  if (UNIK[T.fac] === c) {
    T.unik = c;
    /* LP hängen an der Mannzahl (LP = Mann × LP je Mann): erst LP je Mann anheben, daraus die LP */
    if (T.lpm && T.tr) {
      T.lpm = +(T.lpm * UNIKQ.hp).toFixed(2);
      T.hp = Math.max(1, Math.round(T.tr * T.lpm));
    } else T.hp = Math.round(T.hp * UNIKQ.hp);
    T.atk += UNIKQ.atk;
    T.val = +(T.val * UNIKQ.val).toFixed(1);
    T.dx = `${T.dx ? T.dx + '. ' : ''}Einzigartig: nur einmal im Heer, dafür stärker`;
  }
}

