/* Autobattler · Talente der Kompanie (Gerüst: kern/regeln/33-kompanie.js, Doc claude/kompanie.md).
   Vier Zweige mit je zwei Talenten, je drei Ränge. Neues Talent: regTalent(Kürzel, { z, n, w, d }) und seine Wirkung
   hier unten (Feldzugbeginn über KSTART, Schlacht über EVB oder einen Haken). Werte stehen in w (Rang 1, 2, 3). */
regZweig('drill', { n: 'Drill', ic: '⚔', d: 'Wie die Kompanie ihre Leute ausbildet.' });
regZweig('nachschub', { n: 'Nachschub', ic: '⚒', d: 'Was die Kompanie in den Feldzug mitbringt.' });
regZweig('kommando', { n: 'Kommando', ic: '⚑', d: 'Wie die Kompanie in der Schlacht geführt wird.' });
regZweig('ruf', { n: 'Ruf', ic: '✦', d: 'Was man sich über die Kompanie erzählt.' });

regTalent('rekruten', { z: 'drill', n: 'Gedrillte Rekruten', w: [2, 4, 8], d: w => `Startheer: ${w} Erfahrung zu Beginn${w >= 8 ? ' (★★)' : w >= 2 ? ' (★)' : ''}.` });
regTalent('veteran', { z: 'drill', n: 'Veteranenschule', w: [1, 2, 3], d: w => `Jedes Regiment, das eine Schlacht übersteht, bekommt ${w} Erfahrung mehr.` });
regTalent('vorrat', { z: 'nachschub', n: 'Vorräte', w: [1, 2, 3], d: w => `${w} Rohstoff${w > 1 ? 'e' : ''} der Güte 2 liegen zum Start im Lager.` });
regTalent('haendler', { z: 'nachschub', n: 'Gute Händler', w: [1, 2, 3], d: w => `In jedem Draft sind ${w} Stein${w > 1 ? 'e' : ''} deines ersten Packs eine Güte besser.` });
regTalent('offiziere', { z: 'kommando', n: 'Erfahrene Offiziere', w: [4, 8, 12], d: w => `Deine Regimenter haben in jeder Schlacht ${w} % mehr LP.` });
regTalent('banner', { z: 'kommando', n: 'Kompaniebanner', w: [1, 2, 3], d: w => `Deine Regimenter: ${['+1 Mut', '+1 Mut und +1 Initiative', '+1 Mut, +1 Initiative und +1 Angriff'][w - 1]} in jeder Schlacht.` });
regTalent('ruf', { z: 'ruf', n: 'Bekannter Name', w: [1.5, 2, 2.5], d: w => `Helden bieten sich ${String(w).replace('.', ',')}-mal so oft an (im Pack und nach Siegen).` });
regTalent('kontakte', { z: 'ruf', n: 'Kontakte', w: [1, 2, 3], d: w => (w < 3 ? `${w} Element-Stein${w > 1 ? 'e' : ''} zum Start.` : 'Zwei Element-Steine und ein seltener Stein zum Start.') });

/* Feldzugbeginn: Startheer, Lager, Helden */
KSTART.push(() => {
  const xp = kompWert('rekruten');
  if (xp) S.units.forEach(u => !isK(u) && xpAdd(u, xp));
  for (let i = 0; i < kompWert('vorrat'); i++) S.stash.push({ type: 'st', k: rollRK(), q: 2, n: 1 });
  const ko = kompWert('kontakte');
  for (let i = 0; i < Math.min(2, ko); i++) S.stash.push(rollElQ(ESK[rnd(ESK.length)], 1));
  if (ko >= 3) S.stash.push(rollElQ(ESR[rnd(ESR.length)], 1));
  const ruf = kompWert('ruf');
  if (ruf) {
    KOMPHQ = { pack: HEROQ.pack, win: HEROQ.win };
    HEROQ.pack *= ruf;
    HEROQ.win *= ruf;
  }
});
/* Bekannter Name: die Chancen gelten nur für diesen Feldzug */
let KOMPHQ = null;
hookOn('newRun', () => {
  if (KOMPHQ) Object.assign(HEROQ, KOMPHQ);
  KOMPHQ = null;
});
/* Gute Händler: das erste Pack, das du öffnest, ist besser (Element-Steine höchstens Güte 3, Rohstoffe 6) */
openPacks = huelle('openPacks', openPacks, function (weiter, ...a) {
  weiter.apply(this, a);
  const n = S.fac ? kompWert('haendler') : 0,
    P = n && S.dr && S.dr.packs[0];
  if (!P) return;
  const cap = it => ([...ESK, ...ESR].includes(it.k) ? 3 : 6);
  P.filter(it => it.type === 'st' && it.q < cap(it))
    .sort(() => Math.random() - 0.5)
    .slice(0, n)
    .forEach(it => it.q++);
});
/* Veteranenschule: nach der Schlacht für jedes eigene Regiment, das nicht aufgerieben wurde */
hookOn('battle', r => {
  const w = kompWert('veteran');
  if (!w || !r || S.kompVR === S.round) return;
  S.kompVR = S.round;
  const dead = {};
  (r.casU || []).forEach(([s, id, d]) => s === 0 && (dead[id] = (dead[id] || 0) + d));
  S.units.forEach(u => !isK(u) && u.uid in dead && dead[u.uid] < troopsOf(u) && xpAdd(u, w));
});
/* Offiziere und Banner: nur deine Regimenter, nur in deiner Schlacht */
EVB.push((u, b, side) => {
  if (side !== 0 || u.kip || isK(u) || !kompOn() || !S.units.some(x => x.uid === u.uid)) return;
  const o = kompWert('offiziere'),
    ba = kompRang('banner');
  if (o || ba) evBuf(b, { hpP: o, ld: ba ? 1 : 0, ini: ba >= 2 ? 1 : 0, atk: ba >= 3 ? 1 : 0 });
});
