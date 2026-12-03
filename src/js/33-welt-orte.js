/* Autobattler · Lebende Welt – Orte mit Zustand (Doc: claude/lebende-welt.md, Baustein 2).
   Die 50 Orte der Weltkarte (fzOrte) sind ruhig, bis etwas geschieht. S.welt.ort[i] hält nur Abweichungen:
   - pl  geplündert (Runde r): Ruinen und Rauch; nach WELTQ.plSpawn Takten sammeln sich dort Banditen (einmal),
         nach WELTQ.plHeal Takten ist der Ort wieder aufgebaut
   - bef befreit: Fahne deines Heeres; beim Befreien dankt der Ort einmal mit Rohstoffen (WELTQ.dank)
   Ein Ort im Reich eines KI-Volkes gilt als besetzt (33-welt-reiche.js, nur gezeichnet). */
const ortSt = i => (S.welt && S.welt.ort[i]) || null,
  ortN = i => fzOrte()[i].n,
  /* nächster Ort zu einem Weltpunkt (wahlweise nur passende) */
  ortNahe = (p, ok) => {
    let best = -1,
      bd = 1e9;
    fzOrte().forEach((o, i) => {
      const d = Math.hypot(o.x - p[0], o.y - p[1]);
      if (d < bd && (!ok || ok(o, i))) (bd = d), (best = i);
    });
    return best;
  };
function ortPluendern(i, wer) {
  const W = S.welt;
  if (!W || i < 0) return;
  W.ort[i] = { s: 'pl', r: S.round };
  weltNews(`🔥 ${ortN(i)} wurde geplündert (${wer}).`);
}
/* befreien; Dank nur beim ersten Mal (auch ein wieder aufgebauter Ort dankt nicht zweimal) */
function ortBefreien(i, quiet) {
  const W = S.welt;
  if (!W || i < 0) return '';
  const o = fzOrte()[i],
    alt = W.ort[i] || {};
  W.ort[i] = { s: 'bef', r: S.round, dank: 1 };
  if (alt.dank) return '';
  const n = WELTQ.dank[o.t] || 1,
    got = [];
  for (let j = 0; j < n; j++) {
    const k = RK[rnd(RK.length)];
    S.stash.push({ type: 'st', k });
    S.col[k] = (S.col[k] || 0) + 1;
    got.push(RES[k].n);
  }
  const g = typeof goldAdd === 'function' ? goldAdd(GOLDQ.dank[o.t] || 0) : 0,
    t = `🏳 ${o.n} ist befreit und dankt mit ${got.join(' und ')}${g ? ` und ${g} Gold` : ''}.`;
  if (!quiet) weltNews(t);
  return t;
}
WELTH.takt.push(W => {
  for (const i in W.ort) {
    const o = W.ort[i];
    if (o.s !== 'pl') continue;
    const age = S.round - o.r;
    if (age >= WELTQ.plHeal) delete W.ort[i];
    else if (age >= WELTQ.plSpawn && !o.sp && typeof heerNeu === 'function' && W.heere.length < WELTQ.maxH + 1) {
      o.sp = 1;
      const h = heerNeu('nb', +i);
      if (h) weltNews(`⚔ In den Ruinen von ${ortN(i)} sammeln sich Banditen: ${h.n}.`);
    }
  }
});
