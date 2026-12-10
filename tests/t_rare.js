/* Seltene Einheiten (18-rare.js): Daten, Chance, Bauen, Verschmelzen, KI, Kampf, Texte */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const RK0 = Object.keys(RARE);
chk(RK0.every(t => U[t] && U[t].rare && U[t].tier === 1 && !U[t].par), 'alle seltenen Einheiten angelegt');
chk(FK.every(f => RK0.filter(t => U[t].fac === f).length === 6), 'je Volk sechs seltene Einheiten');
chk(FK.every(f => ['fa', 'we', 'sl', 'ne'].every(k => RK0.some(t => U[t].fac === f && U[t].rkind === k))), 'je Volk alle vier Arten');
chk(RK0.every(t => U[t].src.length && U[t].src.every(s => U[s] && U[s].fac === U[t].fac && U[s].tier === 1 && !U[s].rare)), 'Grundeinheiten gehören zum Volk (Stufe 1)');
chk(Object.values(RSRC).flat().length === RK0.reduce((a, t) => a + U[t].src.length, 0) && FK.every(f => Object.keys(RSRC).filter(t => U[t].fac === f).length >= Math.min(6, Object.keys(RECF[f] || {}).length)), 'Grundeinheiten verteilt (je Volk mindestens 6 oder alle; geschärfte Völker haben nur 8 Grundeinheiten)');
chk(RK0.every(t => !Object.values(RECF[U[t].fac]).includes(t) && Object.keys(COMBO).filter(k => k.split('+').includes(t)).every(k => U[COMBO[k]].rsec)), 'kein Rezept; Kombinationen nur geheim (19-rare-combo.js)');
{
  const B = t => U[RARE[t].base];
  chk(RK0.every(t => U[t].hp === Math.max(1, Math.round(U[t].tr * U[t].lpm))), 'LP = Mann × LP je Mann');
  /* Vorlagen, deren Werte die Rollen nachträglich geändert haben (früher ROLEFIX in 18-roles.js; jetzt fertige Werte im Volkspaket), zählen nicht: die seltene
     Einheit entstand aus der alten Vorlage (z. B. Hornreiter des Khans aus den früher leichten Steppenreitern) */
  chk(RK0.filter(t => RARE[t].k === 'fa' && !['bRE', 'eSF', 'hKH', 'hKD', 'oBG'].includes(RARE[t].base)).every(t => U[t].hp > B(t).hp && U[t].atk === B(t).atk + RUF.atk), 'Fähigkeit: mehr LP und Angriff als die Vorlage');
  chk(RK0.filter(t => RARE[t].k === 'we').every(t => (RARE[t].hpF ? U[t].hp > B(t).hp : true) && Object.keys(RARE[t].st || {}).every(k => U[t][k] === (B(t)[k] || 0) + RARE[t].st[k])), 'Wert: genau der eine Wert besser');
  chk(RK0.filter(t => RARE[t].k === 'sl').every(t => slotsOf(mk(t, '')).length === 4 && slotsOf(mk(t, '')).includes('a')), 'Platz: vier Plätze mit ✦ Artefakt');
  chk(RK0.filter(t => RARE[t].k === 'ne').every(t => B(t).fac !== U[t].fac && !Object.values(U).some(u => u.fac === U[t].fac && !u.rare && !u.cre && bodyOf(Object.keys(U).find(k => U[k] === u)) === U[t].bd && wpnOf(Object.keys(U).find(k => U[k] === u)) === U[t].wp)), 'Neu: Gestalt, die das Volk sonst nicht hat');
}
chk(RK0.filter(t => RARE[t].k === 'fa').every(t => Object.keys(RARE[t].x).every(k => U[t][k]) && TRC[Object.keys(RARE[t].x)[0]]), 'eigene Fähigkeit im Profil');
{
  const ic = RK0.map(t => UICO[t]),
    other = Object.keys(UICO).filter(t => !RARE[t]).map(t => UICO[t]);
  chk(new Set(ic).size === ic.length && ic.every(s => s && !other.includes(s)), 'eigene Icons, keine Überschneidung');
  chk(RK0.every(t => baseOf(t) === 'ux-' + t && /<svg/.test(tokSVG(t, 0, 1, '')) && /<svg/.test(bannerSVG(t, 0, 1, ''))), 'Plakette und Feldzeichen');
}
chk(rareP(0) === 0 && rareP(4) === 0 && rareP(RAREMIN - 1) === 0 && rareP(RAREMIN) === RAREQ && rareP(10) === RAREMAX && rareP(12) === RAREMAX, 'Chance erst ab Güte ' + RAREMIN + ', je Gütepunkt, gedeckelt');
{
  const t = RARE.bBZ.src[0];
  chk(rareOf(t, 0, []) === null && rareOf(Object.keys(U).find(k => U[k].tier === 2 && !RSRC[k]), 10, []) === null, 'ohne Güte bzw. ohne Grundeinheit keine Chance');
  const r = Math.random;
  Math.random = () => 0;
  chk(rareOf(t, 6, []) === null && rareOf(t, 8, []) === 'bBZ' && rareOf(t, 8, [mk('bBZ', '')]) === null, 'unter Güte 7 nie; Treffer – aber höchstens eine je Heer');
  Math.random = r;
  let n = 0;
  for (let i = 0; i < 4000; i++) if (rareOf(t, 10, [])) n++;
  chk(n > 640 && n < 960, 'Häufigkeit bei Güte 10 etwa 20 % (' + n / 40 + ' %)');
}
/* Bauen im Spiel: Steine Güte 5 + 5 (Einheit Güte 8), Zufall erzwingt den Treffer */
{
  click('restart');
  click('fac', 'ba');
  const key = Object.keys(RECF.ba).find(k => RECF.ba[k] === 'bAX');
  S.stash.push({ type: 'st', k: key[0], q: 5, n: 1 }, { type: 'st', k: key[1] || key[0], q: 5, n: 1 });
  S.selS = [S.stash.length - 2, S.stash.length - 1];
  const r = Math.random;
  Math.random = () => 0;
  build();
  Math.random = r;
  const u = S.units[S.units.length - 1];
  chk(u.t === 'bBZ' && u.q === 8 && /Seltene Einheit/.test(S.msg) && S.selU[0] === u.uid, 'Bauen ergibt seltene Einheit mit Güte');
  /* Verschmelzen mit Grundeinheit: seltene bleibt, ein Stern mehr */
  const g = mk('bPL', '');
  S.units.push(g);
  chk(canMerge(g, u) && canMerge(u, g) && !canMerge(u, mk('bSC', '')), 'verschmilzt nur mit Grundeinheiten');
  S.selU = [g.uid, u.uid];
  mergeA();
  const m = S.units.find(x => x.uid === g.uid);
  chk(m && m.t === 'bBZ' && m.s === 2 && !S.units.includes(u), 'nach dem Verschmelzen selten mit ★★');
  chk(!/undefined|NaN/.test(selCard(m)) && /Selten/.test(selCard(m)) && /Grauen/.test(selCard(m)), 'Einheitenkarte zeigt Seltenheit und Fähigkeit');
  chk(armyPairs().length >= 0, 'Paare der Armee ohne Fehler');
}
/* KI: baut seltene Einheiten mit denselben Regeln */
{
  const r = Math.random;
  let s = 7;
  Math.random = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
  let got = 0;
  for (let i = 0; i < 40; i++) {
    click('restart');
    click('fac', FK[i % 5]);
    const ai = S.ai[0];
    ai.stash = [];
    for (const k of Object.keys(RECF[ai.fac]).slice(0, 8)) ai.stash.push({ type: 'st', k: k[0], q: 6, n: 1 }, { type: 'st', k: k[1] || k[0], q: 6, n: 1 });
    aiBuild(ai, 5);
    if (ai.units.some(u => isRareU(u.t))) got++;
    const by = {};
    ai.units.forEach(u => isRareU(u.t) && (by[u.t] = (by[u.t] || 0) + 1));
    if (Object.values(by).some(v => v > 1)) got = -999;
  }
  Math.random = r;
  chk(got > 0, 'KI bekommt seltene Einheiten, nie doppelt (' + got + '/40)');
}
/* Kampf: alle seltenen Einheiten kämpfen ohne Fehler */
{
  let bad = 0;
  for (let i = 0; i < RK0.length; i += 3) {
    const p = RK0.slice(i, i + 3).map(t => mk(t, '')),
      q = ['bAX', 'eHO', 'zHB'].map(t => mk(t, ''));
    p.forEach((x, j) => (x.pos = { x: 10 + j * 15, y: 60 }));
    q.forEach((x, j) => (x.pos = { x: 10 + j * 15, y: 30 }));
    const K1 = mk('KNG');
    K1.pos = { x: 40, y: 75 };
    K1.kr = 1;
    K1.ins = [];
    const K2 = mk('KNG');
    K2.pos = { x: 40, y: 10 };
    K2.kr = 1;
    K2.ins = [];
    try {
      const z = simulate([...p, K1], [...q, K2], true);
      if (!z.out) bad++;
    } catch (e) {
      bad++;
      console.log(e.message);
    }
  }
  chk(!bad, 'seltene Einheiten kämpfen ohne Fehler');
}
chk(/Seltene Einheiten/.test(rulesHTML()) && !/undefined|NaN/.test(rulesHTML()), "Regeln erklären seltene Einheiten");
/* Zusatzplatz: Artefakt anlegen (Spieler und KI), Anzeige im Ausrüsten-Reiter */
{
  click('restart');
  click('fac', 'or');
  const a = Object.keys(RELI).find(r => slotOf(r) === 'a'),
    w = Object.keys(RELI).find(r => slotOf(r) === 'w'),
    u = mk('oRT', '');
  S.units.push(u);
  S.stash.push({ type: 'rel', r: a, q: 3 });
  chk(equipSlot(u, S.stash.length - 1) && eqOf(u).a && eqOf(u).a.r === a, 'Artefakt auf dem Zusatzplatz');
  const v = mk('oBG', '');
  S.units.push(v);
  S.stash.push({ type: 'rel', r: a, q: 3 });
  chk(!equipSlot(v, S.stash.length - 1), 'normale Regimenter haben keinen Artefakt-Platz');
  chk(eqTr(u) && Object.keys(eqTr(u)).length > 0, 'Artefakt wirkt im Kampf (Fähigkeiten über eqTr)');
  S.btab = 'gear';
  chk((campPanel().match(/data-gt="u\d+:a"/g) || []).length >= 1 && !/undefined|NaN/.test(campPanel()), 'Armeelager zeigt den Zusatzplatz');
  const us = [mk('oKP', ''), mk('oRT', '')];
  chk(aiEquip(us, [], { r: a, q: 2 }) && eqOf(us[1]).a, 'KI legt Artefakte auf den Zusatzplatz');
  chk(w && aiEquip(us, [], { r: w, q: 2 }), 'KI legt weiter Waffen an');
}
/* Auswahl unter mehreren möglichen seltenen Einheiten */
{
  const t = Object.keys(RSRC).find(k => RSRC[k].length > 1),
    r = Math.random;
  let i = 0;
  const seen = new Set();
  Math.random = () => [0, 0.01, 0, 0.99][i++ % 4];
  seen.add(rareOf(t, 10, []));
  seen.add(rareOf(t, 10, []));
  Math.random = r;
  chk(t && seen.size === 2, 'mehrere Kandidaten: Zufall wählt (' + t + ': ' + [...seen].join(', ') + ')');
  chk(rareOf(t, 10, RSRC[t].map(c => mk(c, ''))) === null, 'alle Kandidaten schon im Heer: keine');
}
