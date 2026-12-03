/* Geheimrezepte der Schmiede (17-secret.js), Rezeptbuch (49-secret-book.js), Gerüchte (33-ev-geheim.js) */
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
  chk(SECRET.length === 40 && new Set(keys).size === 40, '40 Geheimrezepte, keines doppelt');
  chk(SECRET.every(s => s.e.length >= 2 && s.e.length <= 4 && ![...s.e].some(e => s.e.split(e).length > 3)), 'je 2–4 Steine, nie drei gleiche (würden veredelt)');
  chk(SECRET.every(s => Object.keys(s.tr).every(t => TRC[t] || FGP.includes(t))), 'alle Fähigkeiten bekannt');
  chk(SECRET.every(s => s.w !== 'a' || !Object.keys(s.tr).length) && SECRET.every(s => FORGE.form[s.w]), 'Formen gültig, Talismane nur mit Aura');

  /* Treffer mit Glück: einmaliges Artefakt, Güte 6, eigener Name, Fähigkeiten, Werte × SECF */
  const S0 = SECRET.find(s => s.n === 'Sturmsense des letzten Herbstes');
  Math.random = () => 0;
  const L = [];
  let o = forgeMake([st('k', 3), ...els(S0)], L);
  Math.random = r0;
  const R = RELI[o.R.r];
  chk(o.secret && o.secret.hit && R.n === S0.n && o.q === 6 && /Geheimrezept/.test(o.d), 'Treffer: ' + R.n + ' (Güte ' + o.q + ')');
  chk(R.tr.chain && R.tr.hunt === 8 && R.fx.art, 'Fähigkeiten des Geheimrezepts am Gegenstand');
  const plain = RELI[forgeDef(fgKey('k', 3, els(S0), -1))];
  chk(R.fx.atkP > plain.fx.atkP * 1.4, 'Werte höher als ohne Glück (' + Math.round(R.fx.atkP * 100) + ' gegen ' + Math.round(plain.fx.atkP * 100) + ' %)');
  chk(forgeDef(o.R.r) === o.R.r && fgParse(o.R.r).art === SECA + S0.i, 'Kennung trägt das Rezept (Spielstände, Mehrspieler)');

  /* ohne Glück: normaler Gegenstand mit Hinweis; Reihenfolge der Steine egal */
  Math.random = () => 0.99;
  o = forgeMake([st('k', 3), ...els(S0).reverse()], L);
  Math.random = r0;
  chk(o.secret && !o.secret.hit && !RELI[o.R.r].fx.art && /glühen seltsam/.test(o.d), 'ohne Glück: normaler Gegenstand, Steine glühen auf');
  chk(secretFind(st('k', 3), [st('Z'), st('X')]) < 0 && secretFind(st('t', 3), els(S0)) < 0, 'nur genau diese Mischung in genau dieser Form');

  /* Talisman: Aura × SECAURA */
  const T0 = SECRET.find(s => s.w === 'a');
  const ta = RELI[forgeDef(fgKey('a', 4, els(T0), SECA + T0.i))],
    tb = RELI[forgeDef(fgKey('a', 4, els(T0), -1))],
    k = Object.keys(ta.fx.aura).find(x => tb.fx.aura[x] > 0);
  chk(k && ta.fx.aura[k] > tb.fx.aura[k] * 3, 'Talisman: Aura viel stärker (' + T0.n + ')');

  /* über die Alchemie: Rezeptbuch merkt Treffer und Fast-Treffer */
  ls.set(ALCB_K, []);
  const run = (rnd, s) => {
    S.stash = [st(s.w, 4), ...els(s)];
    S.alc = [];
    S.stash.forEach((_, i) => click('alcPick', '' + i));
    Math.random = () => rnd;
    click('alcCombine');
    Math.random = r0;
  };
  run(0.99, S0);
  chk(alcbGet().includes('k' + S0.i) && /Rezept bekannt/.test(alcbHTML()), 'Fast-Treffer steht im Rezeptbuch („Rezept bekannt“)');
  run(0, S0);
  chk(S.rareNew && S.rareNew.sec && /Geheimrezept!/.test(rareModal()) && rareModal().includes(S0.n), 'Glückwunsch-Fenster zum Geheimrezept');
  click('rareOk');
  chk(alcbGet().includes('s' + S0.i) && alcbHTML().includes(S0.n) && S.stash.some(x => x.type === 'rel' && RELI[x.r].n === S0.n), 'Treffer im Lager und im Rezeptbuch');

  /* Gerüchte */
  const h = secretHear();
  chk(h && alcbGet().includes('h' + h.i) && alcbHTML().includes(secretRumor(h)) && !secretRumor(h).includes(h.n), 'Gerücht: steht im Buch, verrät den Namen nicht');
  chk(EVT.alchimist && EVT.notizbuch && /Gerücht/.test(EVT.notizbuch.o[0].go()), 'Ereignis-Karten liefern ein Gerücht');
  chk(!/undefined|NaN/.test(alcbHTML()), 'Rezeptbuch ohne Fehler');
}
