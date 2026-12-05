/* Autobattler · Schmiede: Gütebalken und Werkstatt je Volk (Florens, 3.12., 21:56: „Gütebalken beim Erschaffen von
   Gegenständen. Noch mehr Grafik in der Schmiede/Alchemie. Volksspezifisch.“)
   GÜTEBALKEN (unter der Fassung, sobald ein Werkstoff eingesetzt ist): die Gesamtgüte der Element-Steine (fgG,
   17-forge.js) als Balken über die Seltenheitsstufen (Gewöhnlich … Legendär, Grenzen 6/10/15/20); dazu blass, wie weit
   es mit den besten freien Element-Steinen aus dem Lager noch gehen könnte, und die Artefakt-Chance (FORGE.art).
   WERKSTATT JE VOLK: auf der Werkbank der Fassung stehen zwei Stücke des eigenen Volkes (FFPV, Pixel wie 42-forge-fx.js),
   die Fassung trägt oben einen Streifen in der Farbe des Volkes, und der Bildstreifen „Schmiede“ (TABSC.ench) bekommt
   Dinge des Volkes dazu (Runen, Schädel, Kristalle, Wurzeln, Bottich …) und wird höher.
   Hüllen um forgeHint, forgeDeco, forgeMountHTML und TABSC.ench.draw. Neues Volk: Teile werkfarbe, werkstuecke, werkszene (regVolkTeil). */

/* ── Gütebalken ── */
const FGQ = { max: 25, cut: [6, 10, 15, 20] };
/* Beitrag eines Element-Steins zur Gesamtgüte (wie fgG) */
const fgPart = st => Math.min(FORGE.qmax, isRareEl(RES[st.k].el) ? 2 * stQ(st) : stQ(st));
function fgBarHTML(sel) {
  const w = sel.find(isForm);
  if (!w || FORGE.form[w.k].sl === undefined) return '';
  const els = sel.filter(isElSt),
    G = els.reduce((s, st) => s + fgPart(st), 0),
    free = Math.max(0, forgeSlots(w) - els.length),
    used = new Set(S.alc || []),
    more = (S.stash || [])
      .map((st, i) => [st, i])
      .filter(([st, i]) => st && isElSt(st) && !used.has(i))
      .map(([st]) => fgPart(st))
      .sort((a, b) => b - a)
      .slice(0, free)
      .reduce((a, b) => a + b, 0),
    Gp = G + more,
    M = Math.max(FGQ.max, Gp),
    pc = v => `${((100 * Math.min(v, M)) / M).toFixed(1)}%`,
    R = rarOf(fgRarQ(G)),
    art = G >= FORGE.art.g0 ? Math.min(100, Math.round((G - FORGE.art.g0 + 1) * FORGE.art.p * 100)) : 0,
    zones = [0, ...FGQ.cut, M].slice(0, -1).map((a, i, A) => {
      const b = i + 1 < A.length ? A[i + 1] : M;
      return `<i class="fgz" style="left:${pc(a)};width:calc(${pc(b)} - ${pc(a)});--zc:${RAR[i].c}"></i>`;
    });
  return `<div class="fgq" title="Gesamtgüte der Element-Steine">
    <div class="fgbar">${zones.join('')}${more ? `<i class="fgghost" style="width:${pc(Gp)}"></i>` : ''}<i class="fgfill" style="width:${pc(G)};--rc:${R.c}"></i>${FGQ.cut.map(c => `<i class="fgtick" style="left:${pc(c)}"></i>`).join('')}</div>
    <div class="fgtxt"><b style="color:${R.c}">Güte ${G} · ${R.n}</b>${art ? ` · Artefakt ${art} %` : G ? ` · Artefakt ab Güte ${FORGE.art.g0}` : ''}${more ? ` · mit den besten Steinen im Lager bis ${Gp} (${rarOf(fgRarQ(Gp)).n})` : ''}</div>
  </div>`;
}
{
  forgeHint = huelle('forgeHint', forgeHint, function (weiter, sel) {
    return weiter(sel) + (sel && sel.length ? fgBarHTML(sel) : '');
  });
}

/* ── Werkstatt je Volk ── */
/* Farbe des Volkes (Streifen über der Fassung) */
const FVC = volkTeil('werkfarbe');
/* Pixel-Stücke: [x, y, b, h, Farbe, Klasse?] – Klasse fl a/b flackert, bu a/b/c steigt (Animationen aus 42-forge-fx.js) */
const FFPV = volkTeil('werkstuecke');
const fvFac = () => (typeof S !== 'undefined' && S && FFPV[S.fac] ? S.fac : '');
const fvP = (f, k) => {
  const p = FFPV[f][k],
    w = Math.max(...p.map(r => r[0] + r[2])),
    h = Math.max(...p.map(r => r[1] + r[3]));
  return ffxSvg(w, h, p, `ffp-${k} fvp`);
};
if (typeof forgeDeco === 'function') {
  forgeDeco = huelle('forgeDeco', forgeDeco, function (weiter, sel) {
    const h = weiter(sel),
      f = fvFac();
    if (!f) return h;
    const [a, b] = Object.keys(FFPV[f]);
    /* zwei Stücke des Volkes mitten auf die Werkbank */
    return h.replace(/<div class="fmbank"><span>([\s\S]*?)<\/span><span>/, (m, x) => `<div class="fmbank"><span>${x}</span><span class="fmvolk">${fvP(f, a)}${fvP(f, b)}</span><span>`);
  });
}
if (typeof forgeMountHTML === 'function') {
  forgeMountHTML = huelle('forgeMountHTML', forgeMountHTML, function (weiter, idx, sel) {
    const h = weiter(idx, sel),
      f = fvFac();
    return f ? h.replace('class="fmount ', `style="--fvc:${FVC[f]}" class="fmount fv fv-${f} `) : h;
  });
}

/* ── Bildstreifen „Schmiede“: Dinge des Volkes ── */
const FVSCN = volkTeil('werkszene');
if (typeof TABSC !== 'undefined' && TABSC.ench) {
  TABSC.ench.draw = huelle('TABSC.ench.draw', TABSC.ench.draw, function (weiter, g, W, H, t) {
    weiter.call(this, g, W, H, t);
    const f = typeof S !== 'undefined' && S && S.fac;
    if (FVSCN[f]) FVSCN[f](g, W, H, t);
  });
}
