/* Autobattler · Vermächtnis (Florens, 3.12., 05:08 – Vorschlag 6 der zweiten Runde). Doc: claude/reaktionen-2.md
   Der nächste Feldzug erinnert sich an den letzten (nur Einzelspiel, ohne Tutorial):
   - Endet ein Feldzug (ab ERBQ.min Schlachten), merkt sich das Spiel im Browser (localStorage ERBQ.key): Titel der
     Chronik, Volk, Zahl der Schlachten, Ort der letzten Schlacht, den General, der das Heer zuletzt schlug, die Helden
     im Heer, das beste Artefakt und das berühmteste Regiment.
   - Im nächsten Feldzug kommt in der ersten Runde die Karte „Das Vermächtnis“: das Artefakt bergen, einen der alten
     Helden suchen, Rache am General schwören (er führt ein Heer und ist von Anfang an dein Erzfeind) oder neu beginnen.
   - Der General erkennt dich in seiner Rede wieder (ECHO), die Chronik verzeichnet das Erbe.
   Die Daten gehören nur diesem Browser; jede Karte gilt einmal (Feld used). */

const ERBQ = { key: 'kampagne.erbe', min: 3, aq: 3 };
const erbLoad = () => {
    try {
      return typeof localStorage === 'undefined' ? null : JSON.parse(localStorage.getItem(ERBQ.key) || 'null');
    } catch (e) {
      return null;
    }
  },
  erbStore = E => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(ERBQ.key, JSON.stringify(E));
    } catch (e) {
      /* privates Fenster o. Ä.: ohne Vermächtnis weiter */
    }
  },
  erbOn = () => !!(S && !S.mp && S.fac && !(typeof TUT !== 'undefined' && TUT.on));

/* am Ende des Feldzugs: festhalten */
function erbSave() {
  if (!erbOn() || S.erbSaved || (S.round || 0) < ERBQ.min) return;
  S.erbSaved = 1;
  /* Artefakte namhafter Charaktere (CHR[c].art, Helden und Wanderer) gehören zu ihnen und werden nicht vererbt
     (Florens, 9.12.: „Erbe: keine Artefakte von namhaften Charakteren") */
  const heldArt = new Set(Object.keys(CHR).map(c => CHR[c].art && CHR[c].art[0]).filter(Boolean)),
    erbbar = r => RELI[r] && RELI[r].leg && !heldArt.has(r);
  const rels = [];
  (typeof allCh === 'function' ? allCh() : []).concat(S.units).forEach(o =>
    Object.values(o.eq || {}).forEach(e => e && e.r && erbbar(e.r) && rels.push({ r: e.r, q: e.q || 2 }))
  );
  S.stash.forEach(s => s.type === 'rel' && erbbar(s.r) && rels.push({ r: s.r, q: s.q || 2 }));
  rels.sort((a, b) => b.q - a.q);
  const regs = S.units.filter(u => !u.tmp && U[u.t] && !U[u.t].king && (u.tat || u.gn)).sort((a, b) => (b.vw || 0) - (a.vw || 0)),
    beat = S.res && S.res.out !== 'win' && S.opp && S.opp.gn ? S.opp : null;
  erbStore({
    t: typeof chronTitle === 'function' ? chronTitle() : '',
    fac: S.fac,
    n: S.round,
    map: (S.map && S.map.n) || '',
    gn: beat ? beat.gn : '',
    /* ein Gefährte als Feldherr (33-feldherren.js): im nächsten Feldzug wieder er selbst */
    held: beat && beat.held ? beat.held : '',
    gfac: beat ? beat.fac : '',
    her: (typeof allCh === 'function' ? allCh() : []).filter(ch => HERO[ch.c]).map(ch => ch.c),
    rel: rels[0] || null,
    reg: regs[0] ? { t: regs[0].t, n: regName(regs[0]) } : null,
    used: 0
  });
}
{
  next = huelle('next', next, function (weiter) {
    weiter.apply(this, arguments);
    if (S && S.phase === 'over') erbSave();
  });
}
hookOn('newRun', () => {
  S.erbSaved = 0;
  S.erbDone = 0;
  S.erb = null;
});
/* erste Runde: das Vermächtnis laden, sobald das Volk gewählt ist (die Runde beginnt schon vorher – darum auch beim
   Zeichnen); die Karte kommt sicher (Ereignisse ziehen sonst erst ab Runde 2) */
function erbCheck() {
  if (!erbOn() || S.erbDone || S.round !== 1) return;
  S.erbDone = 1;
  const E = erbLoad();
  if (!E || E.used || E.n < ERBQ.min || S.evt) return;
  S.erb = E;
  S.evt = { id: 'erbe', why: `Feldzug „${E.t || 'ohne Namen'}“` };
}
hookOn('round', erbCheck);
hookOn('render', erbCheck);
/* Held aus dem alten Heer, der noch frei ist */
const erbHero = () => ((S.erb && S.erb.her) || []).find(c => HERO[c] && !heroFound().includes(c) && !heroLeads(c)) || '',
  erbAI = () => (S.ai || []).find(a => a.fac === S.erb.gfac) || (S.ai || [])[0] || null,
  erbUsed = () => {
    const E = erbLoad();
    if (E) erbStore({ ...E, used: 1 });
  };
HSRC.erbe = 'kehrt aus eurem letzten Feldzug zurück';
EVT.erbe = {
  n: 'Das Vermächtnis',
  when: 'any',
  ok: () => !!S.erb,
  t: () => {
    const E = S.erb;
    return `Am Lagerfeuer erzählen die Alten von einem Heer vor eurer Zeit${E.t ? ` – „${E.t}“` : ''}. Es hielt ${E.n} Schlachten durch${E.map ? ` und fiel ${kartBei(E.map)}` : ''}${E.gn ? `, geschlagen ${prName('von', E.gn)}` : ''}.${E.reg ? ` Man singt noch von „${E.reg.n}“.` : ''}`;
  },
  o: [
    {
      n: 'Das Erbe bergen',
      d: () => (S.erb.rel && RELI[S.erb.rel.r] ? `Das Artefakt des alten Heeres: <b>${RELI[S.erb.rel.r].n}</b> (Güte ${Math.min(ERBQ.aq, S.erb.rel.q)}) kommt ins Lager.` : 'Kein Artefakt überdauerte.'),
      /* auch alte Vermächtnisse: Artefakte namhafter Charaktere werden nicht vererbt */
      ok: () => !!(S.erb.rel && RELI[S.erb.rel.r] && !Object.keys(CHR).some(c => CHR[c].art && CHR[c].art[0] === S.erb.rel.r)),
      go: () => {
        erbUsed();
        const r = S.erb.rel.r;
        evGiveRel(r, Math.min(ERBQ.aq, S.erb.rel.q));
        if (typeof chronAdd === 'function') chronAdd('erbe', `Das Heer barg ${RELI[r].n} aus dem Feldzug „${S.erb.t}“.`);
        return 'Ein alter Bote bringt es in Öltuch gewickelt.';
      }
    },
    {
      n: 'Einen alten Kameraden suchen',
      d: () => (erbHero() ? `<b>${heroName(erbHero())}</b> schließt sich euch an – samt Artefakt.` : 'Keiner der alten Helden ist zu finden.'),
      ok: () => !!erbHero(),
      go: () => {
        erbUsed();
        const c = erbHero(),
          g = heroGrant(c, 'me');
        S.heroNew = { c, src: 'erbe', rep: g ? g.rep : '' };
        ewLog('heer', `${HERO[c].n} kehrt zurück`);
        return `${HERO[c].n} hat auf euch gewartet.`;
      }
    },
    {
      n: 'Rache schwören',
      d: () => (S.erb.gn ? `<b>${S.erb.gn}</b> führt eines der feindlichen Heere – er ist von Anfang an dein Erzfeind. Schlägst du ihn, ist seine Waffe deine Trophäe.` : 'Niemand ist zu rächen.'),
      ok: () => !!(S.erb.gn && erbAI()),
      go: () => {
        erbUsed();
        const ai = erbAI();
        const h = S.erb.held;
        if (h && HERO[h] && !heroFound().includes(h) && !heroLeads(h)) feldherrSetzen(ai, h, S.erb.gn);
        else feldherrAbloesen(ai, S.erb.gn);
        S.nem = { ai: ai.n, fac: ai.fac, n: S.erb.gn, lv: 1 };
        S.erbFoe = S.erb.gn;
        ewLog('feind', `${S.erb.gn} führt ${ai.n} – dein Erzfeind (Stufe 1)`);
        if (typeof chronAdd === 'function') chronAdd('erbe', `Das Heer schwor Rache ${prName('an', S.erb.gn, 'd')}, der das alte Heer ${kartBei(S.erb.map)} schlug.`);
        return 'Ihr schwört beim Grab des alten Heeres.';
      }
    },
    {
      n: 'Neu beginnen',
      d: () => 'Die Vergangenheit ruht. 2 Rohstoffe aus dem alten Lager.',
      go: () => (erbUsed(), `Ihr findet noch: ${evGain(2)}.`)
    }
  ]
};
/* nie in der normalen Ziehung – nur über die erste Runde */
EVWF.push(id => (id === 'erbe' ? 0 : undefined));
/* der alte Feind erkennt euch */
if (typeof ECHO !== 'undefined')
  ECHO.unshift(ai => (S.erbFoe && ai.gn === S.erbFoe && S.erb ? `Wir kennen uns ${S.erb.map ? kartVon(S.erb.map) : 'von früher'}. Ich habe euch schon einmal begraben.` : ''));
REAKX.push(
  () =>
    `<b>Vermächtnis:</b> Endet ein Feldzug nach mindestens ${ERBQ.min} Schlachten, merkt sich das Spiel (in diesem Browser) sein bestes Artefakt, seine Helden, sein berühmtestes Regiment und den General, der es zuletzt schlug. Im nächsten Feldzug kannst du in der ersten Runde das Artefakt bergen, einen alten Helden suchen oder Rache schwören – dann ist dieser General von Anfang an dein Erzfeind.`
);
