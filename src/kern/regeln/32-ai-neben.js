/* Autobattler · KI und Nebensteine (19-nebenstein.js). Doc: claude/nebensteine.md
   Die KI braucht für jede Stufe-2-Kombination einen Nebenstein. Damit sie kombinieren kann:
   · Aufheben: Während aiBuild sind die Steine, die sie für mögliche Kombinationen ihrer Stufe-1-Regimenter braucht,
     markiert (nb) – Bauen, Schmiede und Anwerben (32-ai.js) lassen sie liegen; nur das Kombinieren nimmt sie.
   · Draft: Ein noch fehlender Nebenstein ist im Draft NEBQ.wert Punkte mehr wert (AIWERT in 32-ai.js).
   · Hilfe: ab Runde NEBQ.ab bekommt sie mit Chance NEBQ.ki je Runde einen fehlenden Nebenstein (Güte 1) – wie die
     Stein-Hilfe für Stufe 3 (S3Q, 33-stufe3.js). */
const NEBQ = { wert: 2, ab: 3, ki: 0.35 };
/* Nebensteine, die die KI für mögliche Stufe-2-Kombinationen braucht: Rohstoff → Zahl (je Kombination einer) */
function aiNebenBedarf(ai) {
  const us = (ai.units || []).filter(u => u && U[u.t] && U[u.t].tier === 1),
    ks = new Set();
  for (let i = 0; i < us.length; i++)
    for (let j = i + 1; j < us.length; j++) {
      const k = comboOf(us[i], us[j]);
      if (k && kombiNeben(k) && !volkSperre(k, ai.stash)) ks.add(k);
    }
  const n = {};
  ks.forEach(k => (n[U[k].neben] = (n[U[k].neben] || 0) + 1));
  return n;
}
/* fehlende Nebensteine: Rohstoff → Zahl */
function aiNebenFehlt(ai) {
  const n = aiNebenBedarf(ai);
  for (const st of ai.stash || []) if (st && st.type === 'st' && n[st.k]) n[st.k]--;
  for (const k in n) if (n[k] <= 0) delete n[k];
  return n;
}
/* Aufheben: die schwächsten passenden Steine markieren, solange aiBuild läuft */
aiBuild = huelle('aiBuild', aiBuild, function (weiter, ai, r) {
  const n = aiNebenBedarf(ai),
    nb = [];
  const roh = (ai.stash || []).filter(st => st && st.type === 'st' && n[st.k]).sort((a, b) => stQ(a) - stQ(b));
  for (const st of roh)
    if (n[st.k] > 0) {
      n[st.k]--;
      st.nb = 1;
      nb.push(st);
    }
  try {
    return weiter(ai, r);
  } finally {
    nb.forEach(st => delete st.nb);
  }
});
/* Draft: fehlender Nebenstein ist mehr wert */
AIWERT.push((ai, it) => (it.type === 'st' && aiNebenFehlt(ai)[it.k] ? NEBQ.wert : 0));
/* Hilfe je Runde */
hookOn('round', () => {
  if (!S || S.mp || !S.fac || S.round < NEBQ.ab) return;
  (S.ai || []).forEach(ai => {
    if (Math.random() >= NEBQ.ki) return;
    const k = Object.keys(aiNebenFehlt(ai))[0];
    if (k) ai.stash.push({ type: 'st', k, q: 1 });
  });
});
