// Nebel des Krieges mit Sichtlinien (21-sichtlinien.js, claude/sichtlinien.md; Florens 12.12.: „alle Einheiten können
// unbegrenzt weit gucken. Andere Einheiten, Hügel etc halten das auf.“)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const m = mkMap(0); mapDims(m);
  const pick = f => Object.keys(U).filter(t => !U[t].king && !U[t].stealth && !isSingle(t) && f(U[t], t)).sort()[0];
  const T = { fuss: pick(B => B.cls === 'foot' && !B.skir && !B.fly), reiter: pick(B => B.cls === 'cav' && !B.fly && !B.skir), flug: pick(B => B.cls === 'fly' || B.fly) };
  chk(T.fuss && T.reiter && T.flug, 'Einheiten gefunden: ' + Object.values(T).join(', '));
  /* flache, leere Karte; Gelände setzen wir gezielt */
  const neu = (w = 'klar') => {
    CTX = Object.assign(simCtx(m, w, {}), { t: 10 });
    CTX.R.hgt.fill(0);
    CTX.R.ter.fill(0);
    CTX.R.dep.fill(0);
  };
  const flaeche = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) f(y * GW + x); };
  const mkB = (t, side, x, y, fa) => {
    const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {});
    o.x = x; o.y = y; o.fa = fa === undefined ? (side ? Math.PI / 2 : -Math.PI / 2) : fa;
    return o;
  };
  const sieht = (us, s, o) => { CTX.us = us; computeV(us); return CTX.V[s].has(o.id); };

  // 1. unbegrenzt weit und rundum
  {
    neu();
    const a = mkB(T.fuss, 0, 60, 140), b = mkB(T.fuss, 1, 60, 10), c = mkB(T.fuss, 1, 110, 145);
    chk(sieht([a, b, c], 0, b), 'über die ganze Karte (130 Schritt) zu sehen');
    chk(CTX.V[0].has(c.id), 'auch seitlich hinter dem Rücken (kein Kegel mehr)');
  }
  // 2. Hügel verdecken – wer oben steht, sieht darüber
  {
    neu();
    flaeche(50, 70, 70, 80, i => (CTX.R.hgt[i] = 0.9));
    const a = mkB(T.fuss, 0, 60, 120), b = mkB(T.fuss, 1, 60, 30);
    chk(!sieht([a, b], 0, b), 'Hügel dazwischen: unsichtbar');
    const oben = mkB(T.fuss, 0, 60, 75);
    chk(sieht([a, b, oben], 0, b), 'ein eigenes Regiment auf dem Hügel sieht darüber (Sicht je Seite geteilt)');
    neu();
    flaeche(50, 70, 70, 80, i => (CTX.R.hgt[i] = 0.4));
    chk(sieht([a, b], 0, b), 'flache Bodenwelle ohne Höhenlinie (hgt ≤ 0,5) verdeckt nicht');
  }
  // 3. Wald und Dorf verdecken, was dahinter steht
  {
    neu();
    flaeche(40, 70, 80, 76, i => (CTX.R.ter[i] = TC.forest));
    const a = mkB(T.fuss, 0, 60, 120), b = mkB(T.fuss, 1, 60, 30);
    chk(!sieht([a, b], 0, b), 'Waldstreifen dazwischen: unsichtbar');
    flaeche(40, 70, 80, 76, i => (CTX.R.ter[i] = TC.village));
    chk(!sieht([a, b], 0, b), 'Dorf dazwischen: unsichtbar');
    flaeche(40, 70, 80, 76, i => (CTX.R.ter[i] = TC.field));
    chk(sieht([a, b], 0, b), 'Kornfeld verdeckt nicht (nur wer darin steht, ist versteckt)');
    /* aus dem eigenen Wald hinaus sieht man */
    neu();
    flaeche(50, 115, 70, 125, i => (CTX.R.ter[i] = TC.forest));
    chk(sieht([a, b], 0, b), 'wer selbst im Wald steht, sieht hinaus');
  }
  // 4. Versteck: im Wald erst aus der Nähe, Späher sehen weiter hinein
  {
    neu();
    flaeche(50, 20, 70, 40, i => (CTX.R.ter[i] = TC.forest));
    const b = mkB(T.fuss, 1, 60, 30);
    const fern = mkB(T.fuss, 0, 60, 120);
    chk(!sieht([fern, b], 0, b), 'Regiment im Wald: aus der Ferne unsichtbar');
    const nah = mkB(T.fuss, 0, 60, 30 + b.r + 2 + 6);
    chk(sieht([nah, b], 0, b), 'aus der Nähe (8 Schritt) zu sehen');
  }
  // 5. Regimenter verdecken; Reiter und Flieger ragen darüber
  {
    neu();
    const a = mkB(T.fuss, 0, 60, 120), b = mkB(T.fuss, 1, 60, 30);
    chk(sieht([a, b], 0, b), 'ohne Regiment dazwischen zu sehen');
    /* die Wand gehört zu Seite 1: sie verdeckt, sieht aber nicht für Seite 0 */
    const wand1 = mkB(T.fuss, 1, 60, 100, Math.PI / 2);
    chk(!sieht([a, wand1, b], 0, b), 'ein Regiment dazwischen verdeckt, was dahinter steht');
    chk(CTX.V[0].has(wand1.id), 'das verdeckende Regiment selbst ist zu sehen');
    const rb = mkB(T.reiter, 1, 60, 30);
    chk(sieht([a, wand1, rb], 0, rb), 'Reiter ragen über Fußvolk');
    const fl = mkB(T.flug, 1, 60, 30);
    chk(sieht([a, wand1, fl], 0, fl), 'Flieger sieht man immer');
    neu();
    flaeche(54, 116, 66, 124, i => (CTX.R.hgt[i] = 0.9));
    chk(sieht([a, wand1, b], 0, b), 'vom Hügel aus über das Regiment hinweg');
  }
  // 6. Wetter Nebel begrenzt die Sicht
  {
    neu('nebel');
    const a = mkB(T.fuss, 0, 60, 140), b = mkB(T.fuss, 1, 60, 10), c = mkB(T.fuss, 1, 60, 140 - visC(a) + 10);
    chk(!sieht([a, b, c], 0, b) && CTX.V[0].has(c.id), `Nebel: nur bis ${visC(a)} Schritt`);
  }
  // 7. Schnittstelle für KI
  {
    neu();
    flaeche(50, 70, 70, 80, i => (CTX.R.hgt[i] = 0.9));
    const a = mkB(T.fuss, 0, 60, 120), b = mkB(T.fuss, 1, 60, 30);
    CTX.us = [a, b];
    computeV(CTX.us);
    chk(!sichtbar(0, b) && sichtbar(1, b) === false, 'sichtbar(seite, ziel) liest den letzten Sichtschritt');
    chk(sichtPunkt(0, 60, 100) && !sichtPunkt(0, 60, 40), 'sichtPunkt: vor dem Hügel ja, dahinter nein');
    chk(!sichtFrei(a, b) && sichtFrei(a, mkB(T.fuss, 1, 100, 100)), 'sichtFrei zwischen zwei Regimentern');
  }
  // 8. Sichtfeld für die Nebelmaske: Strahlen enden am Hindernis, Kanten scharf
  {
    neu();
    flaeche(0, 90, GW - 1, 95, i => (CTX.R.ter[i] = TC.forest));
    const a = mkB(T.fuss, 0, 60, 120, -Math.PI / 2);
    const bei = (S, w) => { let j = 0, d = 9; S.a.forEach((x, k) => { if (Math.abs(x - w) < d) { d = Math.abs(x - w); j = k; } }); return S.l[j]; };
    const S1 = sichtStrahlen(a, sichtBlocker([a]));
    chk(S1.a.length >= SICHT.strahlen, `${S1.a.length} Ecken`);
    chk([...S1.a].every((x, k) => !k || x > S1.a[k - 1]), 'Winkel aufsteigend');
    chk(bei(S1, 0) > 22 && bei(S1, 0) < 27, `Strahl nach vorn endet am Waldrand (${bei(S1, 0)})`);
    chk(Math.abs(bei(S1, Math.PI) - (GH - 120)) < 1, `Strahl nach hinten bis zum Kartenrand (${bei(S1, Math.PI)})`);
    /* ein Regiment rechts: sein Schatten hat scharfe Kanten (Nachbarecken an der Kante liegen dicht beieinander) */
    const wand1 = mkB(T.fuss, 1, 80, 120, 0);
    const S2 = sichtStrahlen(a, sichtBlocker([a, wand1]));
    const re = bei(S2, Math.PI / 2);
    chk(re > 15 && re < 26, `Strahl nach rechts endet hinter dem Regiment (${re})`);
    let schaerfe = 9;
    for (let k = 1; k < S2.a.length; k++) if (Math.abs(S2.l[k] - S2.l[k - 1]) > 10) schaerfe = Math.min(schaerfe, S2.a[k] - S2.a[k - 1]);
    chk(schaerfe < 0.01, `Schattenkante auf ${(schaerfe * 180 / Math.PI).toFixed(2)}° genau`);
    chk(S2.a.length < SICHT.strahlen * 3, `nur an Kanten verfeinert (${S2.a.length} Ecken)`);
    /* Gleiten: Mischung zweier Sichtfelder mit verschiedenen Ecken */
    const M = fogMisch(S1, S2);
    chk(M.a.length >= Math.max(S1.a.length, S2.a.length) && Math.abs(fogBei(S1, 0) - bei(S1, 0)) < 0.01, 'Gleiten: gemeinsame Ecken, Längen an den alten Ecken unverändert');
  }
  // 8b. Nebelmaske rechnet das Sichtfeld beim Abspielen aus dem gezeigten Schritt (fogPts → sichtStrahlen mit frameR)
  {
    const m2 = mkMap(0); mapDims(m2);
    S.bmap = m2; S.bmods = []; S.fid = 4711; S.wx = 'klar';
    const fu = (id, side, x, y) => { const o = mkB(T.fuss, side, x, y); return { id, side, t: o.t, x, y, fa: o.fa, w: o.w, d: o.d, r: o.r, hp: o.hp, sg: 0 }; };
    const fr = { mi: 0, us: [fu(1, 0, 60, 120), fu(2, 1, 60, 30)] };
    const P = fogPts(fr);
    chk(P.get(1).sl && P.get(1).sl.a.length >= SICHT.strahlen && !P.has(2), 'fogPts: Sichtfeld je eigenem Regiment');
    SICHT.on = 0;
    chk(!fogPts(fr).get(1).sl, 'Schalter aus: Nebelmaske mit alten Kegeln');
    SICHT.on = 1;
  }
  // 9. Schalter aus: alte Kegel
  {
    neu();
    SICHT.on = 0;
    const a = mkB(T.fuss, 0, 60, 140), c = mkB(T.fuss, 1, 110, 145);
    chk(!sieht([a, c], 0, c), 'SICHT.on = 0: hinter dem Rücken wieder unsichtbar (Kegel)');
    SICHT.on = 1;
  }
}
