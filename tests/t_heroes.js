Object.assign(HEROQ, HEROQ0); /* Testlauf schaltet die Zufallsfunde sonst ab (run.js) */
/* Benannte Helden und besondere Schlachtfelder (33-heroes.js) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const HK = Object.keys(HERO);
const NW = 4 + Object.keys(GEFH).length + (typeof HELDW !== 'undefined' ? Object.keys(HELDW).length : 0);
chk(HK.length === 3 * FK.length + NW && FK.every(f => HK.filter(c => HERO[c].hf === f).length === 3) && HK.filter(c => HERO[c].hf === '*').length === NW, HK.length + ' Helden: 3 je Volk + ' + NW + ' Wanderer (4 + ' + Object.keys(GEFH).length + ' Gefährten + ' + (typeof HELDW !== 'undefined' ? Object.keys(HELDW).length : 0) + ' neue)');
chk(FK.every(f => [1, 2, 3].every(r => HK.some(c => HERO[c].hf === f && HERO[c].rk === r))), 'je Volk ein Held je Rang');
chk(HK.filter(c => HERO[c].base).every(c => CHR[HERO[c].base] && CHR[HERO[c].base].fac === HERO[c].hf && !!CHR[HERO[c].base].gen === !!HERO[c].gen), 'Vorlage gehört zum Volk, General nur aus General');
chk(HK.every(c => CHR[c] && CHR[c].fac === '*' && CHR[c].hero && RELI[HERO[c].art[0]] && slotOf(HERO[c].art[0]) === 'a' && slotOf('xSW') === 'w'), 'als Charakter und Artefakt angemeldet');
chk(HK.every(c => Object.keys(HERO[c].fx.tr || {}).every(t => TRC[t])), 'eigene Fähigkeit bekannt');
{
  const names = [...HK.map(c => HERO[c].n), ...HK.map(c => RELI[HERO[c].art[0]].n), ...Object.values(HSITE).filter(s => s.ar).map(s => s.ar[1])];
  const other = new Set([...Object.keys(RELI).filter(r => !/^x/.test(r)).map(r => RELI[r].n), ...Object.values(U).map(u => u.n), ...Object.keys(CHR).filter(c => !CHR[c].hero).map(c => CHR[c].n)]);
  chk(new Set(names).size === names.length && names.every(n => !other.has(n)), 'Namen einmalig');
}
/* Anwerbe-Listen und KI kennen Helden nicht als gewöhnliche Charaktere */
chk(FK.every(f => !Object.keys(CHR).some(c => CHR[c].hero && CHR[c].fac === f)), 'nicht in den Volkslisten');
/* Wirkung, Texte */
{
  const ch = heroMake('hZW2', -1);
  chk(chFx(ch).atk >= 6 && chFx(ch).tr.splash && !/undefined|NaN/.test(chTxt(ch)), 'Wirkung und Text: ' + chTxt(ch));
  chk(champOf(ch).atk > champOf({ c: 'zPM', lv: 3 }).atk, 'Held kämpft mit seinem Artefakt stärker als die Vorlage');
}
/* Draft: Wanderer im Pack, nehmen, Name und Bild */
click('restart');
click('fac', 'zw');
{
  const q0 = HEROQ.pack;
  HEROQ.pack = 1;
  const P = mkPack(DRS);
  HEROQ.pack = q0;
  const it = P.find(x => x.type === 'hero');
  chk(it && HERO[it.h].hf === '*', 'Wanderer im Pack');
  chk(itName(it) === HERO[it.h].n && /svg/.test(itemSVG(it)) && /Held/.test(pkShort(it)), 'Name, Bild, Kurztext im Pack');
  const n0 = S.chr.length;
  take(it);
  chk(S.chr.length === n0 + 1 && S.chr.some(ch => ch.c === it.h && ch.eq.a && ch.eq.a.r === HERO[it.h].art[0]), 'genommen: Held mit Artefakt im Stab');
  chk(S.heroNew && S.heroNew.c === it.h && /Wanderer/.test(heroModal()) && !/undefined|NaN/.test(heroModal()), 'Glückwunsch-Fenster');
  chk(!heroFree('zw').includes(it.h), 'nur einmal je Feldzug');
  const ai = { fac: 'ba', chr: [], rp: [], stash: [], rels: [] };
  const c2 = heroPick('ba', true);
  aiTake(ai, { type: 'hero', h: c2 });
  chk(ai.chr.some(ch => ch.c === c2), 'KI nimmt einen Helden');
  click('heroOk');
  chk(!S.heroNew, 'Fenster schließt');
}
/* Anwerben: Held statt Charakter */
{
  const r0 = HEROQ.rec,
    m0 = HEROQ.recMax;
  HEROQ.rec = HEROQ.recMax = 1;
  const base = 'zZF';
  S.stash = CHR[base].need.map(k => ({ type: 'st', k, q: 3 }));
  S.selS = S.stash.map((_, i) => i);
  recruit(base);
  HEROQ.rec = r0;
  HEROQ.recMax = m0;
  chk(S.chr.some(ch => ch.c === 'hZW1') && S.heroNew && S.heroNew.src === 'rec', 'Anwerben: Borin statt Schildwart ' + S.msg);
  S.heroNew = null;
}
/* General-Held löst den General ab */
{
  const g0 = allCh().filter(ch => CHR[ch.c].gen).length;
  heroGrant('hZW3', 'me');
  chk(g0 >= 1 && allCh().filter(ch => CHR[ch.c].gen).length === 1 && allCh().some(ch => ch.c === 'hZW3'), 'Held-General ersetzt den General');
}
/* Besonderes Schlachtfeld: Kartenwahl, Ort, Belohnung */
{
  click('autoD');
  S.res = { out: 'win' };
  const s0 = HEROQ.spec;
  HEROQ.spec = 1;
  next();
  HEROQ.spec = s0;
  chk(S.phase === 'route' && S.rspec && S.ropts.includes(S.rspec.i), 'Kartenwahl: ein Feld ist besonders');
  chk(/Besonderes Schlachtfeld/.test(routeModal()), 'Schild in der Kartenwahl');
  /* eigene Karten der Orte: je Art eine normale und eine große, nie in der normalen Auswahl */
  {
    const SM = MAPS.filter(M => M.site);
    chk(Object.keys(HSITE).every(k => SM.filter(M => M.site === k).length === 2 && SM.some(M => M.site === k && M.big)), 'je Ort eine eigene Karte (normal und groß)');
    chk([1, 5, 9, 12].every(r => mapPool(r, 12).every(i => !MAPS[i].site)), 'besondere Karten nicht im normalen Kartenpool');
    const M = MAPS[S.rspec.i];
    chk(M.site === S.rspec.k, 'das besondere Feld ist die Karte seines Ortes: ' + M.n);
    const cx = { createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }) },
      ctx = new Proxy(cx, { get: (o, k) => o[k] || (() => {}), set: () => true });
    let ok = true;
    try {
      Object.keys(MOOD).forEach(k => ['dk', 'lt'].forEach(f => MOOD[k][f](ctx, 480, 600, 240, 300, 4)));
    } catch (e) {
      ok = false;
    }
    chk(ok && Object.keys(HSITE).every(k => MOOD[k]), 'Stimmung für jeden Ort malt ohne Fehler');
  }
  {
    const m0 = S.map;
    S.map = mkMap(S.rspec.i);
    const h = heroSitePlace(S.rspec.k);
    chk(h.mood === S.rspec.k && Math.abs(h.x - GWD / 2) < 0.01 && Math.abs(h.y - GHD / 2) < 0.01, 'auf der eigenen Karte: Ort genau in der Mitte, mit Stimmung');
    S.map = m0;
    mapDims(m0);
  }
  S.rspec.k = 'sword';
  route(S.rspec.i);
  const s = S.map.hsite;
  chk(s && s.k === 'sword' && s.x > GW * 0.25 && s.x < GW * 0.75 && /Schwert im Stein/.test(S.msg), 'Ort liegt in der Feldmitte, Meldung');
  {
    const cv = { width: GW * 4, getContext: () => new Proxy({}, { get: (o, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}) }) };
    let ok = true;
    try {
      heroSiteDraw(cv.getContext(), s, 4);
      ['crown', 'horn', 'stones', 'hero'].forEach(k => heroSiteDraw(cv.getContext(), { ...s, k }, 4));
    } catch (e) {
      ok = false;
    }
    chk(ok, 'alle Orte zeichnen ohne Fehler');
  }
  const n0 = S.stash.filter(x => x.type === 'rel').length;
  S.hwinR = 0;
  hookEmit('battle', { out: 'win' });
  chk(s.done && S.stash.filter(x => x.type === 'rel').length === n0 + 1 && S.heroNew && S.heroNew.art === 'xSW', 'Sieg: Schwert gewonnen');
  chk(/Klinge der Wahl/.test(heroModal()) && !/undefined|NaN/.test(heroModal()), 'Fenster für den Fund');
  S.heroNew = null;
  /* verloren: der Gegner bekommt den Fund – auch ohne Charakter (dann liegt er in seinem Lager, Florens 2.12.) */
  S.map.hsite = { k: 'crown', x: s.x, y: s.y };
  S.hwinR = 0;
  const foe = S.opp,
    chr0 = foe.chr;
  foe.chr = [];
  const r0 = foe.rels.length;
  hookEmit('battle', { out: 'loss' });
  chk(foe.rels.length === r0 + 1 && foe.rels.includes('xCR') && S.heroLost && !S.heroNew, 'Niederlage: der Gegner nimmt die Krone, auch ohne Charakter');
  chk(!heroSpecKinds().includes('crown'), 'die Krone wird danach nicht mehr angeboten');
  foe.chr = chr0;
  S.map.hsite = { k: 'stones', x: s.x, y: s.y };
  S.hwinR = 0;
  const st0 = S.stash.length;
  hookEmit('battle', { out: 'win' });
  chk(S.stash.length === st0 + 2 && S.heroNew.st.every(k => ESR.includes(k)), 'Sternenkrater: zwei seltene Steine');
}
/* Sieg ohne Ort: Held des eigenen Volks oder Wanderer */
{
  S.heroNew = null;
  S.map.hsite = null;
  S.hwinR = 0;
  const w0 = HEROQ.win;
  HEROQ.win = 1;
  hookEmit('battle', { out: 'win' });
  HEROQ.win = w0;
  chk(S.heroNew && S.heroNew.src === 'win' && ['zw', '*'].includes(HERO[S.heroNew.c].hf), 'nach dem Sieg: ' + (S.heroNew && HERO[S.heroNew.c].n));
}
/* Neuer Feldzug: alles wieder offen */
click('restart');
chk(!(S.hfound || []).length && !S.heroNew, 'neuer Feldzug setzt zurück');
{ const h = rulesHTML(), sec = h.slice(h.indexOf('r-helden'), h.indexOf('r-befehle')); chk(/Helden und besondere/.test(h) && !/undefined|NaN/.test(sec), 'Regeltext'); }
/* 4.12. (Florens: Artefakte der Helden „stärker und mit Fähigkeiten" – 33-held-art.js) */
{
  const A = heldArts();
  chk(A.length >= 41 && A.every(id => Object.keys(RELI[id].tr || {}).length), A.length + ' Artefakte der Charaktere haben eine Fähigkeit');
  chk(Object.keys(HERO).every(c => HART[HERO[c].art[0]] && Object.keys(HART[HERO[c].art[0]]).every(k => !(HERO[c].fx.tr || {})[k])), 'jedes Helden-Artefakt hat eine eigene Fähigkeit, nicht die seines Helden');
  chk(RS.xBA1.atk === 8 && RS.xCR.hp === 20 && RS.xSW.atk === 5, 'Werte verdoppelt (Blutaxt +8 Angriff), Waffen der Orte unverändert');
  chk(A.every(id => Object.keys(RELI[id].tr).every(k => k === 'lsF' || TRC[k])), 'jede Fähigkeit hat einen Text');
  const ch = heroMake('hBA1');
  chk(chFx(ch).tr.ls && chFx(ch).tr.berserk && champOf(ch).atk - champOf({ ...ch, eq: {} }).atk === 10, 'Hrodgar: Regiment mit Raserei und Lebensraub, Held +10 Angriff');
}
