/* Autobattler · Elementar-Orte (Florens, 6.12., Ideenliste Prio 20: „Orte, an denen Elementare beschworen werden können.
   Liste der Elementare ausbauen: je Gütestufe ein Elementar.“ Entschieden: Elementar-Ort als besonderes Schlachtfeld).
   Doc: claude/elementar-orte.md
   - Fünf Orte (src/inhalt/orte/ort-el*.js), je Grund-Element einer: Feuer, Wasser, Luft, Erde, Dunkelheit. Sie kommen
     wie alle besonderen Orte selten in die Kartenwahl und sind einmalig je Feldzug (33-sites2.js).
   - Wer dort siegt, beschwört ein Elementar dieses Elements in die Reserve. Je Güte eines Element-Steins ein Elementar:
     Güte 1 → Stufe 1 (z. B. Salamander), Güte 2 → Stufe 2 (Feuerelementar), Güte 3 → Stufe 3 (Phönix). Verbraucht
     wird der passende Stein, der die höchste Stufe erreicht – bei mehreren der kleinste (10.12.: vorher auch Güte 6);
     ohne Stein ruft der Ort selbst ein Elementar der Stufe ELOQ.ohne.
   - Ein KI-Heer, das den Ort gewinnt, bekommt ein Elementar der Stufe ELOQ.ki. */

const ELOQ = { ohne: 1, ki: 2 };
/* Elementar zu Element (Kleinbuchstabe) und Güte 1–3 – aus den Elementarwesen (CREC, 11-units.js) */
const elOrtT = (el, q) => CREC[el + Math.max(1, Math.min(3, q))] || '';
function elOrtWin(K, k, who) {
  const el = RES[K] ? RES[K].el : '',
    n = (SITE2[k] || {}).n || '';
  if (!el) return null;
  if (who !== 'me') {
    const t = elOrtT(el, ELOQ.ki);
    if (t) who.units.push(mk(t, ''));
    return {};
  }
  /* passender Stein im Lager: die höchste erreichbare Stufe (Güte bis 3); reichen mehrere dafür, der kleinste –
     ein Stein der Güte 4–6 wird nicht verbraucht, wenn einer der Güte 3 genügt */
  const sq = s => Math.min(3, stQ(s));
  let i = -1;
  S.stash.forEach((s, j) => {
    if (!s || s.type !== 'st' || s.k !== K) return;
    const b = i >= 0 && S.stash[i];
    if (!b || sq(s) > sq(b) || (sq(s) === sq(b) && stQ(s) < stQ(b))) i = j;
  });
  const q = i >= 0 ? Math.min(3, stQ(S.stash[i])) : ELOQ.ohne,
    t = elOrtT(el, q);
  if (!t) return null;
  if (i >= 0) S.stash.splice(i, 1);
  S.units.push(mk(t));
  return {
    gen: 1,
    kick: 'Beschworen',
    h: n,
    ic: unitIcon(t),
    t3: U[t].n,
    note: `${i >= 0 ? `Euer ${RES[K].n}-Stein (Güte ${q}) bestimmt die Stufe: ` : `Ohne ${RES[K].n}-Stein ruft der Ort selbst – `}Elementar der Stufe ${U[t].tier}. Steht in deiner Reserve.`
  };
}
REAKX.push(
  () =>
    `<b>Elementar-Orte:</b> Fünf besondere Schlachtfelder (Glutkessel, Quellsee, Windharfe, Herz des Berges, Schattenbrunnen). Wer dort siegt, beschwört ein Elementar ihres Elements in die Reserve – ein passender Element-Stein im Lager bestimmt die Stufe (Güte 1, 2 oder 3) und wird verbraucht.`
);
