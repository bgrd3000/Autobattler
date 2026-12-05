/* Autobattler · Gewinn der Schlacht (Florens, 4.12.2026: „Wenn ich etwas in der Schlacht gewinne, brauche ich nach der
   Schlacht ein Feedback darüber.“)
   Bisher stand die Beute erst in der Meldungszeile der nächsten Runde. Jetzt zeigt der Schlachtbericht oben einen
   Kasten „Gewonnen“ mit allem, was die Schlacht eingebracht hat, und die Statuszeile nennt es kurz.
   Das Modul vergibt nichts selbst: es vergleicht den Besitz vor und nach dem Auswerten der Schlacht (applyRes ruft
   die Haken aller Module – Beute, Hort, Aufträge, Helden …) und merkt sich den Unterschied in S.gain:
     · neue Steine und Gegenstände im Lager (gleiche zusammengefasst), Rekruten, Schatzkarten-Stücke, neue Charaktere
     · die Nachrichten der Module zu dieser Schlacht (GEWINN.news: Auftrag erfüllt, Aufstieg, Taten …)
     · bei einer Niederlage die entgangene Beute des Schlachtfelds
   Ein neues Modul, das nach der Schlacht etwas ins Lager legt, erscheint von selbst; eigene Nachrichten trägt es mit
   seinem Meldungs-Feld in GEWINN.news ein. Anzeige: REPTOP (Schlachtbericht, 42-panels.js) und gwLine (Statuszeile). */
const GEWINN = {
  /* Meldungs-Felder der Module, die beim Auswerten der Schlacht gefüllt werden (Text bleibt für die nächste Runde stehen) */
  news: ['qMsg', 'mkMsg', 'glNews', 'tatNews', 'trMsg', 'rufMsg']
};
/* Kästen oben im Schlachtbericht: Funktionen (Ergebnis) → HTML; hier stehen sie, weil 42-panels.js später lädt */
const REPTOP = [];
const gwKey = it => it.type + ':' + (it.type === 'rel' ? it.r : it.k) + ':' + (it.q || 1),
  gwName = it => (it.type === 'rel' ? `${RELI[it.r] ? RELI[it.r].n : 'Gegenstand'} (Güte ${it.q || 1})` : `${stName(it)}${RES[it.k] && RES[it.k].el ? '' : ` (Güte ${it.q || 1})`}`);
/* Besitz vor der Auswertung */
function gwSnap() {
  return { st: new Set(S.stash || []), chr: new Set(S.chr || []), rek: S.rek || 0, tmap: S.tmap || 0, bx: S.rwdCur || null };
}
/* Unterschied danach: { items: [{ it, n }], chr: [Kürzel], rek, tmap, news: [HTML], miss: Text } oder null */
function gwDiff(a, r) {
  const G = { items: [], chr: [], rek: Math.max(0, (S.rek || 0) - a.rek), tmap: Math.max(0, (S.tmap || 0) - a.tmap), news: [], miss: '' },
    by = {};
  for (const it of S.stash || []) {
    if (a.st.has(it) || !it || (it.type !== 'st' && it.type !== 'rel')) continue;
    const k = gwKey(it);
    if (by[k]) by[k].n++;
    else G.items.push((by[k] = { it: { type: it.type, k: it.k, r: it.r, q: it.q }, n: 1 }));
  }
  for (const ch of S.chr || []) if (!a.chr.has(ch) && CHR[ch.c]) G.chr.push(ch.c);
  for (const k of GEWINN.news) if (S[k]) G.news.push(S[k]);
  if (r && r.out !== 'win' && a.bx && typeof bxTxt === 'function') G.miss = bxTxt(a.bx);
  return G.items.length || G.chr.length || G.rek || G.tmap || G.news.length || G.miss ? G : null;
}
/* kurze Aufzählung für die Statuszeile: „2× Eisen (Güte 2), Runenklinge (Güte 4)“ */
const gwList = G =>
  [
    ...G.items.map(x => `${x.n > 1 ? x.n + '× ' : ''}${gwName(x.it)}`),
    G.rek ? `${G.rek} Rekruten` : '',
    G.tmap ? `${G.tmap} Stück der Schatzkarte` : '',
    ...G.chr.map(c => CHR[c].n)
  ].filter(Boolean),
  gwLine = () => {
    const G = S && S.gain,
      L = G ? gwList(G) : [];
    return L.length ? ` <span class="gwl"><b>Gewonnen:</b> ${L.join(', ')}.</span>` : G && G.miss ? ` <span class="gwl miss">Beute entgangen: ${G.miss}.</span>` : '';
  };
/* Kasten im Schlachtbericht */
function gwBox() {
  const G = S && S.gain;
  if (!G) return '';
  const tile = (pic, n, name, sub) => `<div class="gwi">${pic}<span class="gwn">${n > 1 ? `<b>${n}×</b> ` : ''}${name}${sub ? `<small>${sub}</small>` : ''}</span></div>`,
    T = [
      ...G.items.map(x => tile(`<span class="gwp">${itemSVG(x.it)}</span>`, x.n, x.it.type === 'rel' && RELI[x.it.r] ? RELI[x.it.r].n : stName(x.it), `Güte ${x.it.q || 1}${x.it.type === 'rel' ? ' · Gegenstand' : ''}`)),
      G.rek ? tile('<span class="gwp gwt">⚑</span>', 1, `${G.rek} Rekruten`, '') : '',
      G.tmap ? tile('<span class="gwp gwt">🗺</span>', G.tmap, 'Stück der Schatzkarte', '') : '',
      ...G.chr.map(c => tile(`<span class="gwp">${chSVG(c)}</span>`, 1, CHR[c].n, 'schließt sich dem Heer an'))
    ].filter(Boolean);
  return (
    `<div class="gwbox${T.length ? '' : ' none'}">` +
    (T.length ? `<h3>Gewonnen</h3><div class="gwis">${T.join('')}</div><p class="gwh">Liegt jetzt in deinem Lager.</p>` : '') +
    (G.miss ? `<p class="gwm">Beute dieses Schlachtfelds entgangen: ${G.miss}.</p>` : '') +
    (G.news.length ? `<ul class="gwnews">${G.news.map(t => `<li>${t}</li>`).join('')}</ul>` : '') +
    '</div>'
  );
}
REPTOP.push(gwBox);

/* ── Anschluss: Besitz rund um die Auswertung vergleichen (ändert nichts am Ablauf) ── */
{
  applyRes = huelle('applyRes', applyRes, function (weiter, r) {
    const a = S && S.fac ? gwSnap() : null,
      out = weiter(r);
    if (a) S.gain = gwDiff(a, r);
    return out;
  });
}
hookOn('round', () => S && (S.gain = null));
hookOn('newRun', () => (S.gain = null));
