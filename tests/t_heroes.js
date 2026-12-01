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
chk(HK.length === 19 && FK.every(f => HK.filter(c => HERO[c].hf === f).length === 3) && HK.filter(c => HERO[c].hf === '*').length === 4, '19 Helden: 3 je Volk + 4 Wanderer');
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
  /* verloren: der Gegner bekommt den Fund */
  S.map.hsite = { k: 'crown', x: s.x, y: s.y };
  S.hwinR = 0;
  const foe = S.opp,
    r0 = foe.rels.length;
  hookEmit('battle', { out: 'loss' });
  chk(foe.rels.length === r0 + 1 && S.heroLost && !S.heroNew, 'Niederlage: der Gegner nimmt die Krone');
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
