/* Artefakt-Rezepte der Schmiede (9.12.: ohne Glück, 40 + 9 für seltene Steine) (17-secret.js), Rezeptbuch (49-secret-book.js), Gerüchte (33-ev-geheim.js) */
{
  const chk = (c, m) => {
    if (!c) process.exitCode = 1;
    console.log((c ? 'ok ' : 'FAIL ') + m);
  };
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  const st = (k, q) => ({ type: 'st', k, q: q || 1 });
  const els = s => [...s.e].map(e => st(e.toUpperCase(), 2));
  const r0 = Math.random;
  globalThis.clearTimeout = () => 0;
  if (typeof localStorage === 'undefined') globalThis.localStorage = { m: {}, getItem(k) { return k in this.m ? this.m[k] : null; }, setItem(k, v) { this.m[k] = String(v); } };
  click('restart');
  click('fac', 'zw');

  /* Daten */
  const keys = SECRET.map(s => s.w + s.e);
  chk(SECRET.length === 49 && new Set(keys).size === 49, '49 Artefakt-Rezepte, keines doppelt');
  /* kein Rezept-Artefakt mit Arkan darf ein Wesen-Rezept überdecken (das Wesen hätte Vorrang) */
  chk(SECRET.every(s => s.w !== 'a' || !forgeWesen(st('a', 3), els(s))), 'kein Artefakt-Rezept gleicht einem Wesen-Rezept');
  chk(SECRET.every(s => s.e.length >= 2 && s.e.length <= 4 && ![...s.e].some(e => s.e.split(e).length > 3)), 'je 2–4 Steine, nie drei gleiche (würden veredelt)');
  chk(SECRET.every(s => Object.keys(s.tr).every(t => TRC[t] || FGP.includes(t))), 'alle Fähigkeiten bekannt');
  chk(SECRET.slice(0, 40).every(s => s.w !== 'a' || !Object.keys(s.tr).length) && SECRET.every(s => FORGE.form[s.w]), 'Formen gültig, alte Talismane nur mit Aura');
  chk(SECRET.slice(40).every(s => [...s.e].some(e => isRareEl(e))), 'neue Rezepte: je ein seltener Stein');

  /* Treffer – auch bei jedem Zufall: einmaliges Artefakt, Güte 6, eigener Name, Fähigkeiten, Werte × SECF */
  const S0 = SECRET.find(s => s.n === 'Sturmsense des letzten Herbstes');
  Math.random = () => 0.999;
  const L = [];
  let o = forgeMake([st('k', 3), ...els(S0)], L);
  Math.random = r0;
  const R = RELI[o.R.r];
  chk(o.secret && o.secret.hit && R.n === S0.n && o.q === 6 && /Artefakt/.test(o.d), 'Treffer ohne Glück: ' + R.n + ' (Güte ' + o.q + ')');
  chk(R.tr.chain && R.tr.hunt === 8 && R.fx.art, 'Fähigkeiten des Rezepts am Gegenstand');
  const plain = RELI[forgeDef(fgKey('k', 3, els(S0), -1))];
  chk(R.fx.atkP > plain.fx.atkP * 1.4, 'Werte höher als ohne Rezept (' + Math.round(R.fx.atkP * 100) + ' gegen ' + Math.round(plain.fx.atkP * 100) + ' %)');
  chk(forgeDef(o.R.r) === o.R.r && fgParse(o.R.r).art === SECA + S0.i, 'Kennung trägt das Rezept (Spielstände, Mehrspieler)');

  /* Steine unter Güte SECQ: normaler Gegenstand mit Hinweis; Reihenfolge der Steine egal */
  const weak = s => [...s.e].map(e => st(e.toUpperCase(), SECQ - 1));
  o = forgeMake([st('k', 3), ...weak(S0).reverse()], L);
  chk(o.secret && !o.secret.hit && !RELI[o.R.r].fx.art && /glühen auf/.test(o.d), 'Steine zu schwach: normaler Gegenstand, Steine glühen auf');
  o = forgeMake([st('k', 3), ...els(S0).reverse()], L);
  chk(o.secret && o.secret.hit, 'Reihenfolge egal');
  /* alle 49 Rezepte treffen mit Steinen der Güte SECQ */
  chk(SECRET.every(s => { const P = forgePlan([st(s.w, 4), ...[...s.e].map(e => st(e.toUpperCase(), SECQ))], 0); return P && P.rez === s.i && RELI[P.id].n === s.n; }), 'jedes Rezept gelingt immer');
  chk(secretFind(st('k', 3), [st('Z'), st('X')]) < 0 && secretFind(st('t', 3), els(S0)) < 0, 'nur genau diese Mischung in genau dieser Form');

  /* Talisman: Aura × SECAURA */
  const T0 = SECRET.find(s => s.w === 'a');
  const ta = RELI[forgeDef(fgKey('a', 4, els(T0), SECA + T0.i))],
    tb = RELI[forgeDef(fgKey('a', 4, els(T0), -1))],
    k = Object.keys(ta.fx.aura).find(x => tb.fx.aura[x] > 0);
  chk(k && ta.fx.aura[k] > tb.fx.aura[k] * 3, 'Talisman: Aura viel stärker (' + T0.n + ')');

  /* über die Alchemie: Rezeptbuch merkt Treffer und Fast-Treffer */
  ls.set(ALCB_K, []);
  const run = (q, s) => {
    S.stash = [st(s.w, 4), ...[...s.e].map(e => st(e.toUpperCase(), q))];
    S.alc = [];
    S.stash.forEach((_, i) => click('alcPick', '' + i));
    click('alcCombine');
  };
  run(SECQ - 1, S0);
  chk(alcbGet().includes('k' + S0.i) && /Rezept bekannt/.test(alcbHTML()), 'Fast-Treffer steht im Rezeptbuch („Rezept bekannt“)');
  run(SECQ, S0);
  chk(S.rareNew && S.rareNew.sec && /Artefakt!/.test(rareModal()) && rareModal().includes(S0.n), 'Glückwunsch-Fenster zum Artefakt');
  click('rareOk');
  chk(alcbGet().includes('s' + S0.i) && alcbHTML().includes(S0.n) && S.stash.some(x => x.type === 'rel' && RELI[x.r].n === S0.n), 'Treffer im Lager und im Rezeptbuch');

  /* Gerüchte */
  const h = secretHear();
  chk(h && alcbGet().includes('h' + h.i) && alcbHTML().includes(secretRumor(h)) && !secretRumor(h).includes(h.n), 'Gerücht: steht im Buch, verrät den Namen nicht');
  chk(EVT.alchimist && EVT.notizbuch && /Gerücht/.test(EVT.notizbuch.o[0].go()), 'Ereignis-Karten liefern ein Gerücht');
  chk(!/undefined|NaN/.test(alcbHTML()), 'Rezeptbuch ohne Fehler');
}
