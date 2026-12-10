/* Autobattler · Stufe 3 mit Stein und Einzigartige – Laufzeit (Daten und Werte: 19-stufe3.js). Doc: claude/stufe3-stein-unikate.md
   Sperre für Einzigartige (COMBOSPERRE in 19-volk.js), „schon gebaut“ merken, Stein-Hilfe für die KI, Schild, Regeltext. */
/* Heer zum Lager: dein Lager → dein Heer, sonst das KI-Heer mit diesem Lager */
const s3Heer = stash => {
  if (!S) return null;
  if (stash === S.stash) return { units: S.units, me: 1 };
  const ai = (S.ai || []).find(a => a.stash === stash);
  return ai ? { units: ai.units, ai } : null;
};
const unikHat = (c, units) => (units || []).some(u => u && U[u.t] && (u.t === c || unikOf(u.t) === c || (U[u.t].src || []).includes(c)));
COMBOSPERRE.push((k, stash) => {
  const c = unikOf(k);
  if (!c) return '';
  const H = s3Heer(stash);
  if (!H) return '';
  if (unikHat(c, H.units)) return `${uSatz(c, 'ist')} einzigartig und ${uV(c, 'steht')} schon in deinem Heer.`;
  if (UNIKQ.feldzug && H.me && (S.unikGebaut || []).includes(c)) return `${uSatz(c, 'ist')} einzigartig – in diesem Feldzug schon einmal gebaut.`;
  return '';
});
/* gebaut merken (für UNIKQ.feldzug) */
{
  combine = huelle('combine', combine, function (weiter, a, b, pool) {
    const k = comboOf(a, b),
      mine = S && S.units && S.units.includes(a);
    const r = weiter(a, b, pool);
    if (mine && unikOf(k) && !(S.unikGebaut = S.unikGebaut || []).includes(unikOf(k))) S.unikGebaut.push(unikOf(k));
    return r;
  });
}
hookOn('newRun', () => {
  S.unikGebaut = [];
});

/* KI: ab Runde S3Q.ab bekommt sie manchmal den Stein für ein Stufe-2-Paar, das sie kombinieren könnte */
hookOn('round', () => {
  if (!S || S.mp || !S.fac || S.round < S3Q.ab) return;
  (S.ai || []).forEach(ai => {
    if (Math.random() >= S3Q.ki) return;
    const us = (ai.units || []).filter(u => U[u.t] && U[u.t].tier === 2);
    for (let i = 0; i < us.length; i++)
      for (let j = i + 1; j < us.length; j++) {
        const k = us[i].s === us[j].s ? comboOf(us[i], us[j]) : '';
        if (!k || !U[k].needEl || volkSperre(k, ai.stash)) continue;
        if (ai.stash.some(s => s && s.type === 'st' && s.k === U[k].needEl)) return;
        ai.stash.push({ type: 'st', k: U[k].needEl, q: 1 });
        return;
      }
  });
});

/* Schild in der Heeresliste */
UNITTAGS.push(u => (u && unikOf(u.t) ? ' <span class="tag unik">✦ einzigartig</span>' : ''));
REAKX.push(
    () =>
      `<b>Stufe 3 braucht einen Stein:</b> Jede Einheit der Stufe 3 braucht beim Kombinieren einen Element-Stein aus dem Lager (er wird verbraucht) – welcher, steht im Kombinieren-Knopf und im Stammbaum. Liegen mehrere im Lager, nimmt das Spiel den besten: <b>je Güte des Steins über ${S3G.ab} bekommt die neue Einheit ${S3G.je > 1 ? S3G.je + ' Punkte' : 'einen Punkt'} Güte (◆) mehr</b> (höchstens ${S3G.max}). <b>Einzigartig:</b> Jedes Volk hat eine besonders starke Einheit der Stufe 3 (${Object.values(UNIK)
        .filter(c => U[c])
        .map(c => U[c].n)
        .join(', ')}); sie steht höchstens einmal im Heer.`
  );
