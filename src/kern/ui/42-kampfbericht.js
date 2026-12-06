/* Kampfbericht (Florens 5.12., Ideenliste Prio 3 – MC: „Beides“, „Schlüsselmomente“, „Ursachen“)
   Liest nur die aufgezeichneten Bilder einer Schlacht (frames[].ev, 21-simulation.js) – greift nicht in die Schlacht ein.
   kbMomente(frames, R) → [{ t, side, gut, w, k, txt }]  Schlüsselmomente statt Einzeltreffer
   kbUrsachen(R, frames) → [Satz, …]                    2–3 Sätze, warum gewonnen/verloren
   kbTicker(frames, fi)  → HTML fürs Laufband in der Schlacht (renderStatus, 42-panels.js)
   kbHTML(R, frames)     → Abschnitt „Verlauf“ im Schlachtbericht (repPage, 42-panels-teile.js)
   Neue Ereignis-Arten: Eintrag in KBART (Gewicht w, Text f, gut = gut für den Besitzer des Regiments). */
const KB = { max: 12, merge: 2, ticker: 2 };
const kbN = t => (U[t] ? U[t].n : '');
/* side im Moment = Seite des zuerst genannten Regiments; gut: aus Sicht dieses Regiments */
const KBART = {
  flee: { w: 2, gut: 0, sam: 'Flucht', f: e => kbN(e.n) },
  rally: { w: 2, gut: 1, sam: 'Gesammelt', f: e => kbN(e.n) },
  chfall: { w: 3, gut: 0, f: e => `Gefallen: ${CHR[e.c] ? CHR[e.c].n : 'Held'} (${kbN(e.n)})` },
  campfall: { w: 4, gut: 0, f: () => 'Das Lager ist gefallen' },
  brk: { w: 1, gut: 1, f: e => `Durchbruch: ${kbN(e.n)}` },
  zaub: { w: 1, gut: 1, f: e => `Zauber: ${e.nm || 'Zauber'} (${kbN(e.n)})` },
  use: { w: 1, gut: 1, f: e => `${e.nm || 'Trank'} eingesetzt (${kbN(e.n)})` },
  soul: { w: 2, gut: 1, f: e => `Seelenraub: ${kbN(e.n)} ${uV(e.n, 'holt')} ${uFall(e.tn, 'a', 1)} auf ${uSein(e.n)}e Seite` },
  revive: { w: 2, gut: 1, f: e => `Zurück ins Leben: ${kbN(e.n)}` },
  terra: { w: 1, gut: 1, f: e => `Gelände verändert (${kbN(e.n)})` }
};
const kbCache = new WeakMap();
function kbMomente(frames, R) {
  if (!frames || !frames.length) return [];
  if (kbCache.has(frames)) return kbCache.get(frames);
  const M = [],
    seen = new Set(),
    once = key => (seen.has(key) ? false : (seen.add(key), true)),
    add = (t, side, gut, w, k, txt) => {
      const L = M[M.length - 1];
      /* gleiche Art, gleiche Seite, kurz hintereinander: zusammenfassen („Flucht: A, B“) */
      if (L && L.k === k && L.side === side && KBART[k] && KBART[k].sam && t - L.t <= KB.merge) {
        L.txt += ', ' + txt;
        L.w++;
        return;
      }
      M.push({ t, side, gut, w, k, txt: KBART[k] && KBART[k].sam ? `${KBART[k].sam}: ${txt}` : txt });
    };
  /* im selben Bild zuerst Treffer (Zusammenprall, Flanke), dann Folgen (Flucht, Vernichtung) */
  const tr = e => (e.k === 'hit' || e.k === 'shot' ? 0 : 1);
  for (const fr of frames)
    for (const e of [...(fr.ev || [])].sort((a, b) => tr(a) - tr(b))) {
      const t = fr.t,
        A = KBART[e.k];
      if (e.k === 'shot' && once('shot')) add(t, e.side, 1, 1, 'shot1', `Erster Beschuss: ${kbN(e.n)} ${prU('auf', e.tn, 'a', 1)}`);
      if (e.k === 'hit' && once('hit')) add(t, e.side, 1, 2, 'hit1', `Zusammenprall: ${kbN(e.n)} ${prU('gegen', e.tn, 'a', 1)}`);
      if ((e.k === 'hit' || e.k === 'shot') && (e.flank || e.rear) && once('fl' + e.id + '-' + e.tid))
        add(t, e.side, 1, 2, 'flank', `${e.rear ? 'Angriff in den Rücken' : 'Flankenangriff'}: ${kbN(e.n)} ${prU('auf', e.tn, 'a', 1)}`);
      if (e.k === 'hit' && e.charge && once('ch' + e.id)) add(t, e.side, 1, 1, 'charge', `Sturmangriff: ${kbN(e.n)} ${prU('in', e.tn, 'a', 1)}`);
      /* vernichtet: Moment gehört dem gefallenen Regiment (schlecht für dessen Seite) */
      if (e.kill && e.tn && !(U[e.tn] && U[e.tn].king) && once('kill' + e.tid))
        add(t, 1 - e.side, 0, 3, 'kill', `Vernichtet: ${kbN(e.tn)}${e.n && e.n !== e.tn ? ` (${prU('durch', e.n, 'a', 1)})` : ''}`);
      if (e.k === 'plan' && e.w === 'gen' && once('gen' + e.side)) add(t, e.side, 0, 3, 'gen', 'Der General ist gefallen');
      if (A && (A.sam || once(e.k + e.id))) add(t, e.side, A.gut, A.w, e.k, A.f(e));
    }
  if (R && R.brk >= 0) M.push({ t: R.dur || frames[frames.length - 1].t, side: R.brk, gut: 0, w: 4, k: 'bruch', txt: 'Das Heer bricht' });
  kbCache.set(frames, M);
  return M;
}
/* für den Spieler gut? (Moment der eigenen Seite und gut – oder der feindlichen und schlecht) */
const kbGut = m => (m.side === 0) === !!m.gut;
function kbZeile(m, cls) {
  return `<span class="kbz ${kbGut(m) ? 'kbg' : 'kbb'}${cls ? ' ' + cls : ''}"><span class="tm">${Math.round(m.t)} s</span> <b class="kbs">${m.side ? 'Feind' : 'du'}</b> ${m.txt}</span>`;
}
function kbTicker(frames, fi) {
  const f = frames && frames[fi];
  if (!f) return '';
  const M = kbMomente(frames).filter(m => m.t <= f.t).slice(-KB.ticker);
  if (!M.length) return `<span class="blog"><span class="tm">${Math.round(f.t)} s</span> Anmarsch …</span>`;
  return `<span class="blog kbt">${M.map((m, i) => kbZeile(m, i < M.length - 1 ? 'kbalt' : '')).join('')}</span>`;
}
/* Ursachen: Zahlen aus den Ereignissen je Seite, daraus die 2–3 stärksten Gründe für den Sieger */
function kbZahlen(frames) {
  const Z = [0, 1].map(() => ({ dmg: 0, fern: 0, flanke: 0, sturm: 0, kills: 0, flucht: 0, erst: null, gen: null }));
  for (const fr of frames || [])
    for (const e of fr.ev || []) {
      const s = Z[e.side];
      if (!s) continue;
      if (e.k === 'hit' || e.k === 'shot') {
        const v = e.v || 0;
        s.dmg += v;
        if (e.k === 'shot') s.fern += v;
        if (e.flank || e.rear) s.flanke += v;
        if (e.charge) s.sturm += v;
        if (e.kill && e.tn && !(U[e.tn] && U[e.tn].king)) {
          s.kills++;
          const o = Z[1 - e.side];
          if (!o.erst) o.erst = { t: fr.t, n: e.tn };
        }
      }
      if (e.k === 'flee') s.flucht++;
      if (e.k === 'plan' && e.w === 'gen' && !s.gen) s.gen = fr.t;
    }
  return Z;
}
function kbUrsachen(R, frames) {
  if (!R || !frames || !frames.length) return [];
  const Z = kbZahlen(frames),
    w = R.out === 'win' ? 0 : 1,
    l = 1 - w,
    H = s => (s ? 'Der Feind' : 'Dein Heer'),
    pc = (a, b) => Math.round((100 * a) / Math.max(1, b)),
    dur = R.dur || frames[frames.length - 1].t,
    G = [];
  const W = Z[w],
    L = Z[l];
  if (W.flanke >= 1.5 * L.flanke + 5 && W.flanke >= 0.15 * W.dmg)
    G.push([W.flanke / Math.max(1, W.dmg) + 0.3, `${H(w)} traf oft Flanke oder Rücken (${pc(W.flanke, W.dmg)} % des Schadens).`]);
  if (W.fern >= 1.5 * L.fern + 10 && W.fern >= 0.25 * W.dmg)
    G.push([W.fern / Math.max(1, W.dmg), `${H(w)} gewann den Fernkampf (${W.fern} zu ${L.fern} Schaden auf Distanz).`]);
  if (W.sturm >= 1.5 * L.sturm + 5 && W.sturm >= 0.15 * W.dmg)
    G.push([W.sturm / Math.max(1, W.dmg) + 0.2, `${H(w)} machte ${pc(W.sturm, W.dmg)} % des Schadens im Sturmangriff.`]);
  const fl = (R.mz && R.mz.f) || [Z[0].flucht, Z[1].flucht];
  if (fl[l] >= fl[w] + 2) G.push([0.4 + 0.1 * (fl[l] - fl[w]), `${H(l)} floh öfter (${fl[l]} ${fl[l] === 1 ? 'Flucht' : 'Fluchten'} zu ${fl[w]}).`]);
  if (L.erst && (!W.erst || W.erst.t > L.erst.t + 5) && L.erst.t < dur * 0.6)
    G.push([0.5, `${H(l)} verlor das erste Regiment (${kbN(L.erst.n)} nach ${Math.round(L.erst.t)} s) – danach kippte die Schlacht.`]);
  if (L.gen != null && L.gen < dur * 0.8) G.push([0.6, `Der General ${l ? 'des Feindes' : 'deines Heeres'} fiel nach ${Math.round(L.gen)} s.`]);
  if (W.dmg >= 1.4 * L.dmg && W.dmg > 0) G.push([0.35, `${H(w)} richtete ${String((W.dmg / Math.max(1, L.dmg)).toFixed(1)).replace('.', ',')}-mal so viel Schaden an.`]);
  G.sort((a, b) => b[0] - a[0]);
  const S2 = G.slice(0, 3).map(g => g[1]);
  if (!S2.length) S2.push(R.tb || R.timeout ? 'Ausgeglichene Schlacht – am Ende entschied die verbliebene Kampfkraft.' : 'Ausgeglichene Schlacht – kein einzelner Grund stach heraus.');
  return S2;
}
function kbHTML(R, frames) {
  const M = kbMomente(frames, R);
  if (!M.length) return '';
  /* die wichtigsten KB.max Momente, in zeitlicher Folge */
  const top = new Set([...M].sort((a, b) => b.w - a.w || a.t - b.t).slice(0, KB.max)),
    L = M.filter(m => top.has(m)),
    rest = M.length - L.length;
  return `<div class="kb"><h3>Verlauf</h3><p class="kbu">${kbUrsachen(R, frames).join(' ')}</p><ol class="kbl">${L.map(m => `<li>${kbZeile(m)}</li>`).join('')}</ol>${rest > 0 ? `<p class="kbr">+ ${rest} kleinere Momente</p>` : ''}</div>`;
}
