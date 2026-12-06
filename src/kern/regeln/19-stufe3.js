/* Autobattler · Stufe 3 braucht einen Stein, und je Volk eine einzigartige Einheit (Florens, 6.12., Ideenliste Prio 21/22).
   Doc: claude/stufe3-stein-unikate.md
   - Stein (Prio 21, Florens: „Bei den neuen Völkern braucht man einen Stein zum Bauen. Das hätte ich bei anderen Völkern
     auch gerne für Stufe 3“): Jede Stufe-3-Einheit eines Volkes ohne needEl bekommt einen Grund-Element-Stein, der beim
     Kombinieren verbraucht wird (19-volk.js). Wahl je Einheit in S3EL, sonst nach Rolle (S3ROLLE).
     Die KI bekommt ab S3Q.ab manchmal den Stein, den sie für ein Stufe-2-Paar braucht (S3Q.ki je Runde).
   - Einzigartig (Prio 22, „1 Unikat je Volk, stärker“): je Volk eine Stufe-3-Einheit (UNIK). Sie ist stärker
     (UNIKQ: LP, Angriff, Wert) und steht höchstens einmal im Heer – im Feld, in der Reserve oder als seltene Abart.
     Gilt auch für die KI. UNIKQ.feldzug = 1: nur einmal je Feldzug (auch nach Verlust nicht neu).
   Läuft nach den Völkern (19-volk-*.js) und vor den seltenen Abarten (19-rare-combo.js), damit diese Stein und Stärke erben.
   Sperre, KI-Hilfe, Schild und Regeltext: 33-stufe3.js. */

const S3Q = { ab: 5, ki: 0.35 };
/* Stein je Einheit (F Feuer, I Wasser, B Luft, R Erde, D Dunkelheit) */
const S3EL = {
  bAG: 'D', bBK: 'R', bBS: 'F', bGH: 'R', bKW: 'R',
  eGG: 'D', eHA: 'B', eSG: 'B', eSV: 'D', eTR: 'D', eUP: 'I',
  hGK: 'R', hKD: 'F', hKR: 'R', hSS: 'B', hSW: 'I',
  oFW: 'R', oFZ: 'F', oGS: 'B', oHB: 'R', oRO: 'F',
  zHD: 'F', zJG: 'R', zKK: 'F', zSR: 'B', zWF: 'R',
  rFW: 'B', rGA: 'I'
};
/* künftige Stufe-3-Einheiten ohne Eintrag: nach Rolle */
const S3ROLLE = { artillerie: 'F', schuetzen: 'F', reiter: 'B', flieger: 'B', magier: 'D', monster: 'D', horde: 'R', '': 'R' };
const s3Rolle = c => roleKey(c);

/* Einzigartige je Volk; Stärke als Faktor bzw. Aufschlag */
const UNIK = { ba: 'bBK', de: 'eTR', he: 'hKR', or: 'oRO', zw: 'zJG', gr: 'gUR', mb: 'rKT' };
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

