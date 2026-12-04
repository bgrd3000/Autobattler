/* Autobattler · Benannte Helden und besondere Schlachtfelder (Florens, 1.12.)
   Helden mit Namen: 3 je Volk (auch die neuen Völker, 19-volk-*.js) + 12 Wanderer (4 hier, 8 Gefährten aus 33-gefaehrten.js), die jedem Volk dienen. Jeder einmal je Feldzug, mit eigener Fähigkeit
   und eigenem Artefakt. Entdeckt werden sie
   1. im Draft-Pack (nur Wanderer, weil Packs durch alle Heere wandern),
   2. beim Anwerben: Statt des angeworbenen Charakters meldet sich mit etwas Glück der Held, der aus ihm hervorgeht
      (Chance je Gütepunkt der Steine),
   3. nach einem Sieg (Held des eigenen Volks oder Wanderer),
   4. auf einem besonderen Schlachtfeld: In der Kartenwahl ist manchmal ein Feld markiert, auf dem ein Held wartet,
      ein Schwert im Stein steckt, eine Krone in der Gruft liegt, ein Horn im Hügelgrab oder seltene Steine im
      Sternenkrater. Der Ort ist auf der Karte groß und leuchtend zu sehen. Wer die Schlacht gewinnt, bekommt ihn –
      auch das KI-Heer.
   Helden stehen in CHR mit fac '*' (wie die Elementar-Charaktere der Alchemie), damit Anwerbe-Listen, KI-Anwerben und
   Regel-Tabellen sie nicht als gewöhnliche Charaktere ihres Volks führen; ihr Volk steht in hf. Mehrspieler: nur
   Anwerben (Draft, Sieg und Schlachtfelder laufen dort über den Server und bleiben aus). */

/* Zahlen in fx gelten je Stufe wie bei allen Charakteren (Helden kommen mit Stufe 3). art = eigenes Artefakt
   [Kürzel, Name, Werte für den Helden selbst, Fähigkeiten für das Regiment, Symbol, Farbe] */
const HERO = {
  /* Wanderer: dienen jedem Volk */
  wKA: { hf: '*', rk: 2, n: 'Kaelen der Graue', ti: 'Wanderklinge', ic: 'ic-HE', fx: { atk: 2, ini: 1, tr: { crit: 0.25 } }, art: ['xKA', 'Graue Klinge', { atk: 3, ini: 1 }, null, 'LI', '#c9ced6'], lore: 'Niemand kennt sein Land. Er kämpft für den, der ihn zuerst nach seinem Namen fragt.' },
  wMI: { hf: '*', rk: 2, n: 'Mira Sturmfeder', ti: 'Söldnerkapitänin', ic: 'u-banner2', fx: { atk: 1, arm: 1, tr: { steady: 1 } }, art: ['xMI', 'Sturmfederhelm', { arm: 2, hp: 6 }, null, 'SI', '#8fe0ff'], lore: 'Ihre Kompanie ist gefallen, ihr Banner nie.' },
  wAN: { hf: '*', rk: 2, n: 'Bruder Anselm', ti: 'Pestarzt von Morrhain', ic: 'ic-KL', fx: { heal: 3, tr: { mend: 3 } }, art: ['xAN', 'Schnabelmaske', { arm: 1, hp: 10 }, null, 'KL', '#7fd07a'], lore: 'Er hat drei Seuchen überlebt und flickt jeden zusammen, der noch atmet.' },
  wNA: { hf: '*', rk: 2, n: 'Die Namenlose', ti: 'Seherin ohne Gesicht', ic: 'ic-MA', fx: { bolt: 2, vis: 2, tr: { dread: 1 } }, art: ['xNA', 'Gesichtsloser Spiegel', { hp: 6, ini: 2 }, null, 'MA', '#b48cff'], lore: 'Wer in ihren Spiegel blickt, sieht seine letzte Schlacht.' },
  /* Barbaren */
  hBA1: { hf: 'ba', base: 'bRF', rk: 1, n: 'Hrodgar Blutaxt', ti: 'der Unbeugsame', fx: { atk: 2, hpP: 5, tr: { berserk: 1 } }, art: ['xBA1', 'Blutaxt', { atk: 4 }, null, 'LI', '#e0505a'], lore: 'Sieben Narben, sieben Fehden, kein einziger Schritt zurück.' },
  hBA2: { hf: 'ba', base: 'bSA', rk: 2, n: 'Vala Aschenseherin', ti: 'Stimme der Ahnen', fx: { heal: 3, tr: { revive: 1 } }, art: ['xBA2', 'Ahnenschädel', { hp: 8, arm: 1 }, null, 'KL', '#d8d0b8'], lore: 'Die Toten flüstern ihr, wer heute noch nicht sterben darf.' },
  hBA3: { hf: 'ba', base: 'bHT', rk: 3, gen: 1, n: 'Wulfgar Sturmbringer', ti: 'König der Stämme', fx: { aura: 2, tr: { fear: 1 } }, art: ['xBA3', 'Hörnerhelm der Stämme', { arm: 2, atk: 2 }, null, 'GE', '#f2c64c'], lore: 'Zwölf Stämme, ein Horn – wenn er ruft, bebt die Steppe.' },
  /* Dunkelelfen */
  hDE1: { hf: 'de', base: 'eLO', rk: 1, n: 'Syreth Nachtdorn', ti: 'Wächterin der Schatten', fx: { arm: 2, tr: { shade: 1 } }, art: ['xDE1', 'Nachtdornmantel', { arm: 2, ini: 1 }, null, 'SI', '#8a6bb8'], lore: 'Man hört sie nie. Man sieht nur, wo sie war.' },
  hDE2: { hf: 'de', base: 'eZA', rk: 2, n: 'Malvessa die Kalte', ti: 'Eishexe von Karond', fx: { bolt: 3, tr: { freeze: 1 } }, art: ['xDE2', 'Eisherzsplitter', { hp: 6, atk: 2 }, null, 'MA', '#9fd8ff'], lore: 'Ihr Herz schlägt einmal im Winter.' },
  hDE3: { hf: 'de', base: 'eST', rk: 3, gen: 1, n: 'Ilvaris Blutmond', ti: 'Hohepriesterin des Mordes', fx: { aura: 2, tr: { bloodP: 1 } }, art: ['xDE3', 'Blutmonddolch', { atk: 3, ini: 2 }, null, 'LI', '#b0203a'], lore: 'Jedes Opfer nährt den roten Mond – und ihre Klingen.' },
  /* Zwerge */
  hZW1: { hf: 'zw', base: 'zZF', rk: 1, n: 'Borin Steinbart', ti: 'Torhüter von Karak Dum', fx: { arm: 2, tr: { steady: 1, shield: 1 } }, art: ['xZW1', 'Ahnenschild', { arm: 4 }, null, 'SI', '#b9c0c8'], lore: 'Das Tor fiel nie. Borin auch nicht.' },
  hZW2: { hf: 'zw', base: 'zPM', rk: 2, n: 'Durgrim Funkenbart', ti: 'Meister der Donnerrohre', fx: { atk: 2, ench: 'f', tr: { splash: 1 } }, art: ['xZW2', 'Funkenhammer', { atk: 3, arm: 1 }, null, 'LI', '#ff7a2f'], lore: 'Sein Bart hat zweimal gebrannt. Er trägt es mit Stolz.' },
  hZW3: { hf: 'zw', base: 'zFH', rk: 3, gen: 1, n: 'Grimnir Eisenkrone', ti: 'Hochkönig unter dem Berg', fx: { aura: 2, ald: 1, tr: { holy: 1 } }, art: ['xZW3', 'Runenkrone der Thaine', { arm: 3, hp: 8 }, null, 'GE', '#f2c64c'], lore: 'Unter seiner Krone hat noch kein Zwerg einen Groll vergessen.' },
  /* Orks */
  hOR1: { hf: 'or', base: 'oKA', rk: 1, n: 'Gorbag Eisenkiefer', ti: 'Schinder der Gruben', fx: { arm: 2, tr: { dread: 1 } }, art: ['xOR1', 'Eisenkiefer', { arm: 2, atk: 2 }, null, 'SI', '#7d776f'], lore: 'Seinen Kiefer hat er sich selbst geschmiedet. Den alten hat ein Troll.' },
  hOR2: { hf: 'or', base: 'oCH', rk: 2, n: 'Skarnak der Schwarze', ti: 'Ritter ohne Gnade', fx: { atk: 3, hpP: 10, tr: { crush: 2 } }, art: ['xOR2', 'Schwarze Hauerklinge', { atk: 4, hp: 4 }, null, 'LI', '#4a4a52'], lore: 'Er reitet, wo andere fliehen, und lacht dabei.' },
  hOR3: { hf: 'or', base: 'oBF', rk: 3, gen: 1, n: 'Grimzag Hauerkönig', ti: 'Herr der Keilerhorden', fx: { aura: 2, spd: 0.5, tr: { hunt: 2 } }, art: ['xOR3', 'Keilerzahnkrone', { atk: 2, hp: 8 }, null, 'GE', '#c48a52'], lore: 'Wo seine Keiler gegrast haben, wächst drei Jahre nichts.' },
  /* Hochelfen */
  hHE1: { hf: 'he', base: 'hRM', rk: 1, n: 'Aelith Morgentau', ti: 'Hüterin des Sonnentors', fx: { arm: 2, tr: { glare: 1 } }, art: ['xHE1', 'Morgentauspeer', { atk: 2, ini: 2 }, null, 'LI', '#fff3c0'], lore: 'Ihr Speer fängt das erste Licht des Tages.' },
  hHE2: { hf: 'he', base: 'hLM', rk: 2, n: 'Ithriel Sonnenweber', ti: 'Erzmagierin des Lichts', fx: { bolt: 3, tr: { holy: 1 } }, art: ['xHE2', 'Sonnenwebstab', { hp: 6, ini: 2 }, null, 'MA', '#ffe07a'], lore: 'Sie webt Mittag in die Nacht.' },
  hHE3: { hf: 'he', base: 'hMS', rk: 3, gen: 1, n: 'Caelan Weißflamme', ti: 'Prinz von Lothaern', fx: { aura: 2, ini: 2, tr: { rebirth: 1 } }, art: ['xHE3', 'Weißflammenklinge', { atk: 3, ini: 2 }, null, 'LI', '#f3f7ff'], lore: 'Zweimal totgesagt, zweimal zurückgekehrt.' }
};
/* Helden der neuen Völker (19-volk-*.js) */
for (const f in VOLK) Object.assign(HERO, VOLK[f].heroes || {});
/* die acht Gefährten (33-gefaehrten.js): Wanderer */
if (typeof GEFH !== 'undefined') Object.assign(HERO, GEFH);
/* Besondere Orte auf einem Schlachtfeld: k = Art, ar = Artefakt (oder Held/Steine) */
const HSITE = {
  hero: { n: 'Wartender Held', w: 'ein Held schließt sich dem Sieger an' },
  sword: { n: 'Schwert im Stein', w: 'die Klinge der Wahl für den Sieger', ar: ['xSW', 'Klinge der Wahl', { atk: 5 }, { crit: 0.15 }, 'LI', '#ffe07a', 'w'] },
  crown: { n: 'Krone in der Gruft', w: 'die Krone der Gruftkönige für den Sieger', ar: ['xCR', 'Krone der Gruftkönige', { arm: 2, hp: 10 }, { dread: 1 }, 'GE', '#f2c64c'] },
  horn: { n: 'Horn im Hügelgrab', w: 'das Horn der Ahnen für den Sieger', ar: ['xHO', 'Horn der Ahnen', { hp: 8, ini: 1 }, { holy: 1 }, 'GE', '#e8dcc0'] },
  stones: { n: 'Sternenkrater', w: 'zwei seltene Steine für den Sieger' }
};
/* Wahrscheinlichkeiten: pack je Pack (nur Einzelspiel), rec je Gütepunkt beim Anwerben (höchstens recMax),
   win nach einem Sieg, spec = ein Feld der Kartenwahl ist besonders; q = Güte der Helden, aq = Güte ihrer Artefakte */
const HEROQ = { pack: 0.03, rec: 0.04, recMax: 0.25, win: 0.15, spec: 0.35, q: 3, aq: 4 };

/* anmelden: Charaktere (fac '*', Volk in hf) und Artefakte (Platz ✦ Artefakt) */
{
  const addArt = ([id, n, st, tr, ic, c, sl]) => {
    RELI[id] = { n, ic, c, sl: sl || 'a', leg: 1, tr: tr || {}, d: '' };
    RS[id] = st;
  };
  for (const c in HERO) {
    const H = HERO[c],
      B = CHR[H.base];
    CHR[c] = { fac: '*', hf: H.hf, hero: 1, n: H.n, rk: H.rk, need: [], ic: H.ic || (B && B.ic) || 'ic-HE', fx: H.fx };
    if (H.gen) CHR[c].gen = 1;
    addArt(H.art);
  }
  for (const k in HSITE) if (HSITE[k].ar) addArt(HSITE[k].ar);
}
const isHero = c => !!(CHR[c] && CHR[c].hero),
  heroFound = () => (S.hfound = S.hfound || []),
  /* noch nicht entdeckte Helden, die Volk f nutzen kann (Wanderer immer); wa = nur Wanderer */
  /* ein Gefährte, der gerade ein feindliches Heer führt (33-foe-rede.js), ist nicht frei */
  heroLeads = c => !!(S.ai || []).some(a => a.gef && typeof GEFN !== 'undefined' && GEFN[a.gef] === c),
  heroFree = (f, wa) => Object.keys(HERO).filter(c => !heroFound().includes(c) && !heroLeads(c) && (HERO[c].hf === '*' || (!wa && HERO[c].hf === f))),
  heroPick = (f, wa) => {
    const L = heroFree(f, wa);
    return L.length ? L[rnd(L.length)] : '';
  },
  heroName = c => `${HERO[c].n}, ${HERO[c].ti}`;

/* Ein Held tritt einem Heer bei (who = 'me' oder KI-Heer). Er bringt sein Artefakt mit. Ein Held-General löst den
   bisherigen General ab; dessen Ausrüstung kommt ins Lager. */
function heroMake(c, id) {
  return { id: id == null ? S.uid++ : id, c, lv: 3, q: HEROQ.q, eq: { a: { r: HERO[c].art[0], q: HEROQ.aq } } };
}
function heroGrant(c, who) {
  if (!HERO[c]) return null;
  if (!heroFound().includes(c)) heroFound().push(c);
  const ch = heroMake(c);
  if (who === 'me') {
    let rep = '';
    if (HERO[c].gen) {
      const old = allCh().find(o => CHR[o.c].gen);
      if (old) {
        const h = chHost(old);
        if (h) h.ch = null;
        S.chr = S.chr.filter(x => x !== old);
        Object.values(old.eq || {}).forEach(e => e && e.r && S.stash.push({ type: 'rel', r: e.r, q: e.q || 2 }));
        rep = ` Der bisherige ${CHR[old.c].n} tritt ab${Object.keys(old.eq || {}).length ? ', seine Ausrüstung liegt im Lager' : ''}.`;
      }
    }
    S.chr.push(ch);
    return { ch, rep };
  }
  if (HERO[c].gen) who.chr = who.chr.filter(o => !CHR[o.c].gen);
  who.chr.push(ch);
  return { ch, rep: '' };
}

/* ── 1. Draft: selten liegt ein Wanderer im Pack (nur Einzelspiel; der Server kennt kein Volk) ── */
function heroPack(P) {
  if (typeof S === 'undefined' || !S || !S.fac || S.mp || !P.length || Math.random() >= HEROQ.pack) return;
  const c = heroPick(S.fac, true);
  if (!c) return;
  heroFound().push(c); /* gilt als entdeckt, sobald er im Pack liegt – so kommt er nur einmal vor */
  P[P.length - 1] = { type: 'hero', h: c };
}
const heroShort = it => `<span class="hpk">✦ Held · ${HERO[it.h].ti}<br>${chTxt({ c: it.h, lv: 3, q: HEROQ.q })}</span>`;
{
  const take0 = take;
  take = function (it) {
    if (it && it.type === 'hero') {
      const r = heroGrant(it.h, 'me');
      if (r) S.heroNew = { c: it.h, src: 'pack', rep: r.rep };
      return;
    }
    return take0(it);
  };
  const aiTake0 = aiTake;
  aiTake = function (ai, it) {
    if (it && it.type === 'hero') {
      ai.rp.push(it);
      heroGrant(it.h, ai);
      return;
    }
    return aiTake0(ai, it);
  };
}

/* ── 2. Anwerben: statt des Charakters meldet sich mit Glück sein Held (Chance je Gütepunkt) ── */
const heroRecP = q => Math.min(HEROQ.recMax, HEROQ.rec * Math.max(0, q || 0));
{
  const recruit0 = recruit;
  recruit = function (v) {
    const ids = new Set(allCh().map(ch => ch.id));
    recruit0(v);
    const ch = S.chr.find(o => !ids.has(o.id));
    if (!ch) return;
    const L = Object.keys(HERO).filter(c => HERO[c].base === ch.c && !heroFound().includes(c));
    if (!L.length || Math.random() >= heroRecP(ch.q)) return;
    const c = L[rnd(L.length)],
      base = ch.c;
    heroFound().push(c);
    Object.assign(ch, heroMake(c, ch.id), { q: Math.max(ch.q || 0, HEROQ.q) });
    S.heroNew = { c, src: 'rec', base };
    S.msg = `Statt des ${CHR[base].n} meldet sich ${heroName(c)}!`;
  };
}

/* ── 3./4. Nach der Schlacht: besonderer Ort und Glück nach einem Sieg ── */
/* Kartenwahl: manchmal ist eines der Felder besonders (S.rspec = { i: Karte, k: Art }) */
function heroSpecKinds() {
  const F = heroFound();
  return Object.keys(HSITE).filter(k =>
    k === 'hero' ? heroFree(S.fac).length > 0 : HSITE[k].ar ? !F.includes(HSITE[k].ar[0]) : true
  );
}
{
  const next0 = next;
  next = function () {
    next0();
    S.rspec = null;
    if (S.heroLost) {
      S.msg = (S.msg || '') + ' ' + heroLostTxt();
      S.heroLost = null;
    }
    if (S.mp || S.phase !== 'route' || !S.ropts || !S.ropts.length || Math.random() >= HEROQ.spec) return;
    /* eines der Felder wird durch die eigene Karte des Ortes ersetzt (gleiche Größe wie das ersetzte); nur Orte, deren
       Landschaft zur jetzigen passt (20-biome.js) */
    const j = rnd(S.ropts.length),
      big = !!MAPS[S.ropts[j]].big,
      siteOf = k => MAPS.findIndex(M => M.site === k && !!M.big === big),
      K = heroSpecKinds().filter(k => siteOf(k) >= 0 && (!S.map || bioOk(S.map.i, siteOf(k))));
    if (!K.length) return;
    const k = K[rnd(K.length)],
      si = siteOf(k);
    if (si >= 0 && (!S.map || si !== S.map.i) && !S.ropts.includes(si)) S.ropts[j] = si;
    S.rspec = { i: S.ropts[j], k };
  };
}
/* Schild in der Kartenwahl (routeModal) */
const heroRouteTag = i =>
  S.rspec && S.rspec.i === i && HSITE[S.rspec.k]
    ? `<span class="hspec">✦ Besonderes Schlachtfeld: <b>${HSITE[S.rspec.k].n}</b> – ${HSITE[S.rspec.k].w}</span>`
    : '';
ROUTETAGS.push(heroRouteTag);
/* neue Runde auf dem besonderen Feld: Ort in die Mitte des Feldes legen (begehbar, zwischen den Heeren).
   Auf der eigenen Karte des Ortes (MAPS[i].site) genau in die Mitte, mit Stimmung (mood, gemalt in 41-site-mood). */
function heroSitePlace(k) {
  if (S.map && MAPS[S.map.i] && MAPS[S.map.i].site === k) {
    mapDims(S.map);
    return { k, x: GWD / 2, y: GHD / 2, mood: k };
  }
  const R = baked(S.map);
  for (let n = 0; n < 300; n++) {
    const x = GW * (0.3 + Math.random() * 0.4),
      y = GH * (0.42 + Math.random() * 0.16);
    if (typeof standR !== 'function' || standR(R, 'foot', x, y))
      return { k, x: +x.toFixed(1), y: +y.toFixed(1) };
  }
  return { k, x: +(GW / 2).toFixed(1), y: +(GH / 2).toFixed(1) };
}
hookOn('round', () => {
  if (!S || mpOff('heroWin') || !S.fac) return;
  if (S.rspec && S.map && S.map.i === S.rspec.i && !S.map.hsite) {
    S.map.hsite = heroSitePlace(S.rspec.k);
    const t = ` <b>Besonderes Schlachtfeld:</b> ${HSITE[S.rspec.k].n} (leuchtet auf der Karte) – ${HSITE[S.rspec.k].w}.`;
    S.msg0 = (S.msg0 || '') + t;
    S.msg = (S.msg || '') + t;
  }
  S.rspec = null;
});
hookOn('newRun', () => {
  S.hfound = [];
  S.rspec = null;
  S.heroNew = null;
});
/* Belohnung eines Ortes an den Sieger (who = 'me' oder KI-Heer); Ergebnis für das Glückwunsch-Fenster */
function heroSiteWin(k, who) {
  const me = who === 'me',
    f = me ? S.fac : who.fac;
  if (k === 'hero') {
    const c = heroPick(f);
    if (!c) return null;
    const r = heroGrant(c, who);
    return { c, src: 'site', site: k, rep: r.rep };
  }
  if (k === 'stones') {
    const L = [0, 1].map(() => ESR[rnd(ESR.length)]);
    L.forEach(sk => {
      if (me) {
        S.stash.push({ type: 'st', k: sk, q: 2 });
        S.col[sk] = (S.col[sk] || 0) + 1;
      } else who.stash.push({ type: 'st', k: sk, q: 2 });
    });
    return { st: L, src: 'site', site: k };
  }
  const id = HSITE[k].ar[0];
  if (!heroFound().includes(id)) heroFound().push(id);
  if (me) S.stash.push({ type: 'rel', r: id, q: HEROQ.aq });
  else who.rels.push(id);
  return { art: id, src: 'site', site: k };
}
hookOn('battle', r => {
  if (!S || mpOff('heroWin') || !S.fac || !r || S.hwinR === S.round) return;
  S.hwinR = S.round;
  const site = S.map && S.map.hsite,
    win = r.out === 'win';
  if (site && !site.done) {
    site.done = 1;
    const foe = S.opp && S.opp.chr ? S.opp : null,
      g = win ? heroSiteWin(site.k, 'me') : foe ? heroSiteWin(site.k, foe) : null;
    site.by = win ? '' : foe ? foe.n : '';
    if (win && g) {
      S.heroNew = g;
      return;
    }
    if (!win && g) S.heroLost = { k: site.k, n: site.by, c: g.c || '', art: g.art || '' };
  }
  if (win && Math.random() < HEROQ.win) {
    const c = heroPick(S.fac);
    if (c) S.heroNew = { c, src: 'win', rep: heroGrant(c, 'me').rep };
  }
});

/* ── Bilder ── */
const heroSVG = (c, big) =>
  chSVG(c).replace(
    '<svg viewBox="0 0 40 40">',
    `<svg viewBox="0 0 40 40" class="hsvg${big ? ' hbig' : ''}"><circle cx="20" cy="20" r="19.4" fill="none" stroke="#ffe07a" stroke-width="1.2" stroke-dasharray="2.2 1.6"/>`
  ) .replace('</svg>', '<path d="M20 0.6l1.5 3.1 3.4.4-2.5 2.3.7 3.3L20 8l-3.1 1.7.7-3.3-2.5-2.3 3.4-.4z" fill="#ffe07a" stroke="#5a3d10" stroke-width=".5"/></svg>');

/* Ort auf der Karte malen: großer Lichtkreis, damit man ihn sofort sieht, darin das Ding selbst (Draufsicht, Licht
   von oben links). g in Bildpunkten, P = Bildpunkte je Schritt. */
function heroSiteDraw(g, s, P) {
  const X = s.x * P,
    Y = s.y * P,
    u = P; /* 1 Schritt */
  g.save();
  /* Lichtkreis und gestrichelter Goldring – nicht auf der eigenen Karte des Ortes, dort führt das Licht der Stimmung hin */
  if (!s.mood) heroSiteRing(g, X, Y, u);
  heroSiteThing(g, s, X, Y, u);
  g.restore();
}
function heroSiteRing(g, X, Y, u) {
  const gr = g.createRadialGradient(X, Y, 0, X, Y, 9 * u);
  gr.addColorStop(0, 'rgba(255,232,140,0.75)');
  gr.addColorStop(0.45, 'rgba(255,214,90,0.35)');
  gr.addColorStop(1, 'rgba(255,214,90,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(X, Y, 9 * u, 0, 7);
  g.fill();
  g.lineWidth = 0.7 * u;
  g.strokeStyle = '#ffd34a';
  g.setLineDash([1.6 * u, 1.1 * u]);
  g.beginPath();
  g.arc(X, Y, 6.6 * u, 0, 7);
  g.stroke();
  g.setLineDash([]);
  /* Strahlen */
  g.strokeStyle = 'rgba(255,240,180,0.8)';
  g.lineWidth = 0.35 * u;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(X + Math.cos(a) * 7.4 * u, Y + Math.sin(a) * 7.4 * u);
    g.lineTo(X + Math.cos(a) * 8.8 * u, Y + Math.sin(a) * 8.8 * u);
    g.stroke();
  }
}
/* das Ding selbst: Schwert im Stein, Gruft mit Krone, Hügelgrab mit Horn, Krater, Lager des Helden */
function heroSiteThing(g, s, X, Y, u) {
  const sh = (x, y, rx, ry) => {
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath();
    g.ellipse(x + 0.6 * u, y + 0.7 * u, rx, ry, 0, 0, 7);
    g.fill();
  };
  const fill = (c, st, w) => {
    g.fillStyle = c;
    g.fill();
    if (st) {
      g.strokeStyle = st;
      g.lineWidth = (w || 0.3) * u;
      g.stroke();
    }
  };
  if (s.k === 'sword') {
    sh(X, Y + 0.5 * u, 3.4 * u, 2.4 * u);
    g.beginPath();
    g.ellipse(X, Y + 0.6 * u, 3.3 * u, 2.4 * u, -0.2, 0, 7);
    fill('#8b8579', '#4e4a43');
    g.beginPath();
    g.ellipse(X - 0.8 * u, Y - 0.1 * u, 1.6 * u, 0.9 * u, -0.3, 0, 7);
    fill('rgba(255,255,255,0.18)');
    /* Klinge steckt schräg, Parierstange und Griff golden */
    g.save();
    g.translate(X + 0.3 * u, Y);
    g.rotate(-0.25);
    g.beginPath();
    g.moveTo(-0.35 * u, 0);
    g.lineTo(-0.35 * u, -3.6 * u);
    g.lineTo(0.35 * u, -3.6 * u);
    g.lineTo(0.35 * u, 0);
    fill('#e8eef6', '#6b7480', 0.15);
    g.beginPath();
    g.rect(-1.6 * u, -4.1 * u, 3.2 * u, 0.6 * u);
    fill('#f2c64c', '#7a5a14', 0.15);
    g.beginPath();
    g.rect(-0.3 * u, -6 * u, 0.6 * u, 1.9 * u);
    fill('#6b3f1e', '#3a220f', 0.12);
    g.beginPath();
    g.arc(0, -6.3 * u, 0.55 * u, 0, 7);
    fill('#f2c64c', '#7a5a14', 0.12);
    g.restore();
  } else if (s.k === 'crown') {
    /* Gruft: dunkle Steinplatte mit Stufen, darauf die Krone */
    sh(X, Y, 4.2 * u, 3 * u);
    g.beginPath();
    g.rect(X - 4 * u, Y - 2.8 * u, 8 * u, 5.6 * u);
    fill('#5a5650', '#2e2b27');
    g.beginPath();
    g.rect(X - 3 * u, Y - 2 * u, 6 * u, 4 * u);
    fill('#3a3632', '#22201d');
    g.beginPath();
    g.rect(X - 2.2 * u, Y - 1.3 * u, 4.4 * u, 2.6 * u);
    fill('#1a1816');
    g.beginPath();
    const cy = Y + 0.4 * u;
    g.moveTo(X - 1.8 * u, cy);
    g.lineTo(X - 1.8 * u, cy - 1.6 * u);
    g.lineTo(X - 0.9 * u, cy - 0.8 * u);
    g.lineTo(X, cy - 2 * u);
    g.lineTo(X + 0.9 * u, cy - 0.8 * u);
    g.lineTo(X + 1.8 * u, cy - 1.6 * u);
    g.lineTo(X + 1.8 * u, cy);
    g.closePath();
    fill('#f2c64c', '#7a5a14', 0.18);
    [-1.8, 0, 1.8].forEach((dx, i) => {
      g.beginPath();
      g.arc(X + dx * u, cy - (i === 1 ? 2 : 1.6) * u, 0.3 * u, 0, 7);
      fill(i === 1 ? '#e0505a' : '#7fd0ff');
    });
  } else if (s.k === 'horn') {
    /* Hügelgrab: grüner Erdhügel mit Steinkranz, darauf ein Horn */
    sh(X, Y, 4.4 * u, 3.2 * u);
    g.beginPath();
    g.ellipse(X, Y, 4.3 * u, 3.1 * u, 0, 0, 7);
    fill('#5f7a3a', '#3a4c22');
    g.beginPath();
    g.ellipse(X - 1 * u, Y - 0.8 * u, 2.4 * u, 1.5 * u, 0, 0, 7);
    fill('rgba(255,255,220,0.15)');
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      g.beginPath();
      g.arc(X + Math.cos(a) * 4.3 * u, Y + Math.sin(a) * 3.1 * u, 0.45 * u, 0, 7);
      fill('#a39d90', '#55514a', 0.12);
    }
    g.beginPath();
    g.moveTo(X - 2 * u, Y + 0.4 * u);
    g.quadraticCurveTo(X - 0.5 * u, Y - 2.6 * u, X + 2.2 * u, Y - 1.4 * u);
    g.lineTo(X + 2.1 * u, Y - 0.5 * u);
    g.quadraticCurveTo(X - 0.2 * u, Y - 1.2 * u, X - 1.4 * u, Y + 0.6 * u);
    g.closePath();
    fill('#efe4c4', '#6b5a32', 0.18);
    g.beginPath();
    g.ellipse(X + 2.15 * u, Y - 0.95 * u, 0.3 * u, 0.5 * u, 0, 0, 7);
    fill('#f2c64c', '#7a5a14', 0.12);
  } else if (s.k === 'stones') {
    /* Sternenkrater: dunkler Kraterring mit leuchtenden Kristallen */
    g.beginPath();
    g.ellipse(X, Y, 4.4 * u, 3.6 * u, 0, 0, 7);
    fill('#4a3f38', '#2a2420', 0.5);
    g.beginPath();
    g.ellipse(X, Y, 3.2 * u, 2.5 * u, 0, 0, 7);
    fill('#1e1a24');
    [[-1.2, -0.4, '#c9a0ff'], [0.9, 0.3, '#7fd0ff'], [0.1, -1.2, '#ffe07a'], [-0.3, 1, '#ff8a9a']].forEach(([dx, dy, c]) => {
      const x = X + dx * u,
        y = Y + dy * u;
      g.beginPath();
      g.moveTo(x, y - 1.2 * u);
      g.lineTo(x + 0.55 * u, y);
      g.lineTo(x, y + 0.6 * u);
      g.lineTo(x - 0.55 * u, y);
      g.closePath();
      fill(c, '#ffffff', 0.12);
    });
  } else {
    /* wartender Held: Lagerfeuer, Gestalt im Mantel, Banner */
    sh(X, Y, 3.6 * u, 2.6 * u);
    g.beginPath();
    g.arc(X + 1.8 * u, Y + 1.2 * u, 1.2 * u, 0, 7);
    fill('#3a2a1e');
    g.beginPath();
    g.arc(X + 1.8 * u, Y + 1.2 * u, 0.8 * u, 0, 7);
    fill('#ff8a2f');
    g.beginPath();
    g.arc(X + 1.8 * u, Y + 1.1 * u, 0.4 * u, 0, 7);
    fill('#ffe07a');
    /* Bannerstange und Fahne */
    g.beginPath();
    g.rect(X - 2.6 * u, Y - 5.2 * u, 0.35 * u, 6 * u);
    fill('#5a3a1e');
    g.beginPath();
    g.moveTo(X - 2.25 * u, Y - 5.1 * u);
    g.lineTo(X + 0.6 * u, Y - 4.4 * u);
    g.lineTo(X - 2.25 * u, Y - 3.4 * u);
    g.closePath();
    fill('#c8323a', '#6a1418', 0.15);
    /* Gestalt: Mantel, Schultern, Kopf (Draufsicht) */
    g.beginPath();
    g.ellipse(X - 0.6 * u, Y + 0.3 * u, 1.7 * u, 1.3 * u, 0, 0, 7);
    fill('#3d4a6a', '#1c2338', 0.2);
    g.beginPath();
    g.arc(X - 0.6 * u, Y + 0.1 * u, 0.75 * u, 0, 7);
    fill('#e0b48a', '#6b4a2a', 0.15);
    g.beginPath();
    g.moveTo(X + 0.6 * u, Y - 0.4 * u);
    g.lineTo(X + 2.6 * u, Y - 2.6 * u);
    g.strokeStyle = '#d0d6de';
    g.lineWidth = 0.3 * u;
    g.stroke();
  }
}
/* in die Karte gemalt wird der Ort samt Stimmung in 41-site-mood (nach der Grafik-Engine, damit er dort bleibt) */

/* ── Glückwunsch-Fenster (eigener Behälter #heroM, über allen anderen Fenstern) ── */
const HSRC = {
  pack: 'im Draft-Pack entdeckt',
  rec: 'hat sich beim Anwerben gemeldet',
  win: 'schließt sich nach eurem Sieg an',
  site: 'auf dem Schlachtfeld gewonnen'
};
function heroModal() {
  const N = S.heroNew;
  if (!N) return '';
  const head = (kick, h) =>
    `<div class="rsp" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div><p class="rkick">✦ ${kick} ✦</p><h2>${h}</h2>`;
  let body = '';
  if (N.c && HERO[N.c]) {
    const H = HERO[N.c],
      A = H.art[0],
      ch = heroMake(N.c, -1); /* nur zur Anzeige */
    body =
      head('Ein Held!', H.n) +
      `<div class="rtok hpt">${heroSVG(N.c, 1)}</div><h3>${H.ti}</h3><p class="note">${N.site ? HSITE[N.site].n + ' – ' : ''}${HSRC[N.src] || ''}${N.base && CHR[N.base] ? ` (statt des ${CHR[N.base].n})` : ''} · ${RKN[H.rk]}${H.hf === '*' ? ' · Wanderer' : ''}</p><p class="hlore">„${H.lore}“</p><p class="rab"><b>Wirkung</b> – ${chTxt(ch)}</p><p class="rab"><b>${RELI[A].n}</b> (Artefakt, schon angelegt) – ${relDescQ(A, HEROQ.aq)}</p>${N.rep ? `<p class="note">${N.rep}</p>` : ''}`;
  } else if (N.art) {
    body =
      head('Glückwunsch', HSITE[N.site].n) +
      `<div class="rtok">${itemSVG({ type: 'rel', r: N.art, q: HEROQ.aq })}</div><h3>${RELI[N.art].n}</h3><p class="note">${slotOf(N.art) === 'a' ? 'Artefakt für einen Charakter (✦)' : (typeof SLN !== 'undefined' && SLN[slotOf(N.art)]) || 'Gegenstand'} – liegt im Lager, anlegen im Reiter „Armeelager“.</p><p class="rab">${relDescQ(N.art, HEROQ.aq)}</p>`;
  } else if (N.hort) {
    /* Drachenhort (33-treasure.js) */
    body =
      head('Der Drachenhort', 'Der Hort gehört euch') +
      `<div class="rtok">${N.rel.map(r => itemSVG({ type: 'rel', r, q: 5 })).join('')}${itemSVG({ type: 'st', k: N.st, q: 2 })}</div><h3>${N.rel.map(r => RELI[r].n).join(', ')}</h3><p class="note">Gegenstände der Güte 5, dazu ${stName({ type: 'st', k: N.st, q: 2 })} und ${N.raw}. Alles liegt im Lager.</p>`;
  } else if (Array.isArray(N.st)) {
    body =
      head('Glückwunsch', HSITE.stones.n) +
      `<div class="rtok">${N.st.map(k => itemSVG({ type: 'st', k, q: 2 })).join('')}</div><h3>${N.st.map(k => stName({ type: 'st', k, q: 2 })).join(' und ')}</h3><p class="note">Zwei seltene Element-Steine liegen im Lager.</p>`;
  }
  return `<div class="smin rwin hwin">${body}<button class="btn pri rok" data-a="heroOk">${N.c ? 'Willkommen!' : 'Ins Lager!'}</button></div>`;
}
const heroShow = () => !!(S && S.heroNew && (S.phase === 'build' || S.phase === 'route'));
hookOn('render', () => {
  if (typeof document === 'undefined') return;
  let M = document.getElementById('heroM');
  if (!M || !M.classList) return;
  const on = heroShow();
  M.innerHTML = on ? heroModal() : '';
  M.classList.toggle('on', on);
});
regAct({
  heroOk: () => {
    S.heroNew = null;
  }
});
/* Verlorener Ort: kurze Meldung im Bericht (wird nach der Kartenwahl gelöscht) */
const heroLostTxt = () =>
  S.heroLost
    ? `${S.heroLost.n || 'Der Gegner'} hat ${S.heroLost.c ? heroName(S.heroLost.c) : S.heroLost.art ? RELI[S.heroLost.art].n : 'den Fund'} gewonnen (${HSITE[S.heroLost.k].n}).`
    : '';

/* Regeltext (43-rules, Abschnitt „Helden und besondere Schlachtfelder“) */
const heroRules = ul =>
  ul([
    `<b>Benannte Helden:</b> ${Object.keys(HERO).length} Helden mit Namen – je Volk drei (Unteroffizier, Held, General) und ${Object.keys(HERO).filter(c => HERO[c].hf === '*').length} <b>Wanderer</b>, die jedem Volk dienen. Jeder kommt höchstens einmal je Feldzug vor, voll ausgebildet, mit eigener Fähigkeit und eigenem Artefakt (schon angelegt). Ein Held-General löst deinen bisherigen General ab.`,
    `<b>So findest du sie:</b> selten als Wanderer im Draft-Pack (✦ Held); beim Anwerben – je Gütepunkt der Steine ${Math.round(HEROQ.rec * 100)} % (höchstens ${Math.round(HEROQ.recMax * 100)} %), dass sich statt des Charakters der Held meldet, der aus ihm hervorgeht; nach einem Sieg (${Math.round(HEROQ.win * 100)} %); oder auf einem besonderen Schlachtfeld.`,
    `<b>Besondere Schlachtfelder:</b> Selten (${Math.round(HEROQ.spec * 100)} % je Kartenwahl) ist ein Feld markiert (✦) – eine Entdeckung. Es gibt ${Object.keys(HSITE).length} solcher Orte in allen Landschaften; jeder hat sein eigenes Schlachtfeld mit eigener Stimmung, der Ort liegt in der Mitte und leuchtet. Manche Ereignisse führen euch zu einem Ort. Wer die Schlacht gewinnt, bekommt ihn – verlierst du, nimmt ihn das gegnerische Heer. Die meisten Orte gibt es nur einmal je Feldzug. Bekannt sind: ${['hero', 'sword', 'crown', 'horn', 'stones'].map(k => `<b>${HSITE[k].n}</b> (${HSITE[k].w})`).join(', ')} – die übrigen müsst ihr selbst finden.`,
    `<b>Artefakte der Helden und Orte</b> (✦ Artefakt-Platz der Charaktere): ihre Werte gehen an den Charakter selbst, ihre <b>Fähigkeit</b> an sein Regiment – jedes Helden-Artefakt hat eine eigene, die der Held nicht schon mitbringt (z. B. Blutaxt: Lebensraub, Sporen des Vorreiters: Betäuben).`,
    `Auch die KI-Heere finden Helden (im Draft und auf besonderen Schlachtfeldern). Im Mehrspieler gibt es Helden beim Anwerben und nach Siegen.`,
    `<b>Die Helden:</b> ${FK.concat('*').map(f => `${f === '*' ? 'Wanderer' : FAC[f].n}: ${Object.keys(HERO).filter(c => HERO[c].hf === f).map(c => HERO[c].n).join(', ')}`).join(' · ')}.`
  ]);
