/* Autobattler · Der feindliche General spricht (Florens, 2.12., 19:45: „Die Armeen meiner Gegner sind bis jetzt
   gesichtslos. Ich hätte gerne, dass sie mehr eine Rolle spielen. Vielleicht provoziert der feindliche General mich mit
   einer Rede über seine Armee, wo er preisgibt, auf welche Einheiten er baut, oder welche Gegenstände er hat.“
   Entschieden: Rede vor dem Bauen, dazu ein kurzer Spott vor der Schlacht).
   - Jedes KI-Heer hat einen General mit Namen (ai.gn, je Volk aus NEMN/NEMB in 33-glory.js; wird er dein Erzfeind,
     behält er diesen Namen) und Bild (sein General-Charakter).
   - Zu Beginn jeder Runde (Einzelspiel) hält der nächste Gegner eine Rede – nach Ereignis und Rückmeldung. Er verrät
     seine Kerneinheiten (die drei wertvollsten Regimenter, mit Rolle), seine Gegenstände und Helden und erinnert an
     eure letzten Begegnungen. Das Fenster zeigt die Kerneinheiten und Gegenstände zusätzlich als Liste.
   - Vor der Schlacht: ein Satz Spott als Sprechblase über dem Feld (verblasst nach einigen Sekunden).
   Stimme je Volk in FOEV (neues Volk: Teil erzfeindrede, sonst spricht es mit der allgemeinen Stimme '_'). */

/* gef: Anteil der KI-Heere, die einer der acht Gefährten führt */
/* join: Chance, dass ein besiegter Gefährte sich dir anschließt */
const FOEQ = { core: 3, gef: 0.4, join: 0.35 };
/* Stimmen: Anrede (hi), Prahlen mit Truppen (unit: n = Namen, v = was sie tun), mit Gegenständen (it), Rückblick nach
   seinem Sieg (won) und deinem (lost), Spott vor der Schlacht (taunt) */
const FOEV = {
  _: {
    hi: ['Ihr seid also das Heer, von dem man spricht. Ich bin nicht beeindruckt.', 'Kehrt um, solange ihr noch Beine habt.'],
    unit: (n, v) => `Meine ${n} ${v}.`,
    it: n => `Und seht her: ${n}. Damit beende ich euren Feldzug.`,
    won: 'Ich habe euch schon einmal geschlagen. Ich tue es wieder.',
    lost: 'Letztes Mal hattet ihr Glück. Das ist vorbei.',
    taunt: ['Lauft, solange ihr könnt!', 'Heute endet euer Feldzug.', 'Ich sehe nur Futter für die Krähen.']
  },
  ...volkTeil('erzfeindrede'),
};
/* was eine Rolle in der Schlacht tut (für das Prahlen) */
const FOERV = {
  linie: 'halten jede Linie',
  schwer: 'brechen jede Front',
  speere: 'spießen eure Reiter auf',
  karree: 'stehen wie Mauern',
  schuetzen: 'verdunkeln den Himmel',
  plaenkler: 'umschwirren euch wie Wespen',
  leicht: 'fallen euch in den Rücken',
  reiter: 'reiten euch nieder',
  flieger: 'kommen von oben über euch',
  artillerie: 'zerschmettern eure Reihen, bevor ihr uns erreicht',
  monster: 'fressen eure Helden',
  horde: 'überrennen euch',
  magier: 'brennen euch mit Zauberei nieder'
};
const foePick = L => L[rnd(L.length)],
  foeVoice = f => FOEV[f] || FOEV._,
  /* Name des Generals eines KI-Heeres (einmal gewürfelt; der Erzfeind behält ihn) */
  foeGen = ai => {
    if (!ai) return '';
    /* Mehrspieler: ein Mensch führt sein Heer selbst */
    if (ai.human) return (ai.gn = ai.n);
    if (S.nem && S.nem.ai === ai.n) ai.gn = S.nem.n;
    if (!ai.gn) {
      /* einer der acht Gefährten (33-gefaehrten.js) – je Feldzug höchstens einmal, nie, wenn er bei dir dient */
      const used = (S.foeGef = S.foeGef || []),
        G = typeof GEFN === 'undefined' ? [] : Object.keys(GEFN).filter(n => !used.includes(n) && !heroFound().includes(GEFN[n]));
      if (G.length && Math.random() < FOEQ.gef) {
        const n = foePick(G);
        used.push(n);
        /* der Gefährte selbst, mit seinem vollen Namen – kein gewürfelter Beiname (Florens, 10.12.: ein fester Name
           tauchte als „Florens …“ bei einem zufälligen Gegner auf; „gefährten selber können aber feindliche generäle sein.“) */
        ai.gn = HERO[GEFN[n]] ? HERO[GEFN[n]].n : n;
        ai.gef = n;
      } else ai.gn = `${foePick(NEMN[ai.fac] || NEMN.or)} ${foePick(NEMB)}`;
    }
    return ai.gn;
  },
  /* sein General-Charakter (für das Bild): frei oder in einem Regiment */
  foeGenCh = ai => (ai.chr || []).find(ch => CHR[ch.c] && CHR[ch.c].gen) || (ai.units || []).map(u => u.ch).find(ch => ch && CHR[ch.c] && CHR[ch.c].gen) || null,
  /* Regimenter, auf die er baut: aufgestellt, sonst alle */
  foeRegs = ai => ((ai.army && ai.army.length ? ai.army : ai.units) || []).filter(u => U[u.t] && !U[u.t].king),
  foeCore = ai => foeRegs(ai).slice().sort((a, b) => evVal(b) - evVal(a)).slice(0, FOEQ.core),
  /* Gegenstände: angelegt an Regimentern und Charakteren, dazu Artefakte im Gepäck */
  foeGear = ai => {
    const L = [];
    (ai.units || []).forEach(u => eqList(u).forEach(([sl, r, q]) => L.push({ r, q, on: U[u.t].n })));
    (ai.chr || []).forEach(ch => eqList(ch).forEach(([sl, r, q]) => L.push({ r, q, on: CHR[ch.c].n })));
    (ai.rels || []).forEach(r => RELI[r] && L.push({ r, q: 4, on: '' }));
    return L.sort((a, b) => (RELI[b.r].leg ? 1 : 0) - (RELI[a.r].leg ? 1 : 0) || (b.q || 2) - (a.q || 2));
  },
  foeHeroes = ai => [...(ai.chr || []), ...(ai.units || []).map(u => u.ch).filter(Boolean)].filter(ch => CHR[ch.c] && CHR[ch.c].hero);
/* die Rede: Absätze und die Liste der Kerneinheiten und Gegenstände */
function foeSpeech(ai) {
  const V = foeVoice(ai.fac),
    core = foeCore(ai),
    gear = foeGear(ai),
    her = foeHeroes(ai),
    H = (S.foeH || {})[ai.n],
    P = [foePick(V.hi)];
  if (S.nem && S.nem.ai === ai.n) P[0] = `Wir kennen uns. ${P[0]}`;
  /* ein Gefährte stellt sich mit Namen vor */
  if (ai.gef) P[0] = `Ich bin ${foeGen(ai)}. ${P[0]}`;
  if (H && H.last) P.push(H.last === 'win' ? V.won : V.lost);
  /* Prahlen: zwei Gruppen nach Rolle */
  const byR = {};
  /* nur Einheiten mit Mehrzahl-Namen – die Sätze stehen in der Mehrzahl („Meine Axtbrüder zermalmen …“); die Form
     passt hinter „meine/unsere“ („Leichten Reiter“) */
  core.filter(u => uPl(u.t)).forEach(u => (byR[roleKey(u.t)] = byR[roleKey(u.t)] || []).push(uFall(u.t, 'n', 1).replace(/^die /, '')));
  Object.entries(byR)
    .slice(0, 2)
    .forEach(([r, N]) => P.push(V.unit(`<b>${[...new Set(N)].join(' und ')}</b>`, FOERV[r] || 'kämpfen bis zum Letzten')));
  if (her.length) P.push(`<b>${CHR[her[0].c].n}</b> reitet an meiner Seite.`);
  /* Gegenstand als „das Artefakt <Name>“: sächlich, mit Artikel – passt hinter „Seht ihr …“ und zu „Es …“ in den
     Sätzen der Völker (Fehlerrunde 10.12.: „Seht ihr Blutaxt?“) */
  if (gear.length) P.push(gross(V.it(`das Artefakt <b>${RELI[gear[0].r].n}</b>`)));
  const n = foeRegs(ai).length;
  /* gegen einen Menschen (Mehrspieler) ist sein Heer bis zur Schlacht geheim */
  P.push(n ? `${n} ${n === 1 ? 'Regiment wartet' : 'Regimenter warten'} auf euch.` : ai.human ? 'Mein Heer seht ihr früh genug.' : '');
  return { ai: ai.n, gn: foeGen(ai), fac: ai.fac, P: P.filter(Boolean), core: core.map(u => ({ t: u.t, s: u.s || 1, eq: eqList(u).map(([, r]) => r) })), gear: gear.slice(0, 4), her: her.map(ch => ch.c), c: (foeGenCh(ai) || {}).c || '' };
}

/* Rede zu Beginn der Runde (nach Ereignis und Rückmeldung); im Mehrspieler nach dem Draft (46-mp-feld.js) */
function foeRound() {
  if (!S || mpOff('rede') || !S.fac || !S.opp || !S.opp.fac) return;
  foeGen(S.opp);
  S.foeTalk = foeSpeech(S.opp);
}
hookOn('round', () => {
  if (S && !S.mp) foeRound();
});
/* Begegnungen merken (für den Rückblick) */
hookOn('battle', r => {
  if (!S || mpOff('rede') || !S.fac || !S.opp || !r) return;
  const H = ((S.foeH = S.foeH || {})[S.opp.n] = S.foeH[S.opp.n] || { w: 0, l: 0 });
  /* aus Sicht des Gegners: last = 'win', wenn er gewonnen hat */
  H.last = r.out === 'win' ? 'loss' : 'win';
  H[H.last === 'win' ? 'w' : 'l']++;
  S.foeTalk = null;
  /* besiegter Gefährte: schließt sich manchmal dir an; sein Heer bekommt einen neuen General */
  const ai = S.opp,
    c = ai.gef && typeof GEFN !== 'undefined' ? GEFN[ai.gef] : '';
  if (r.out === 'win' && c && HERO[c] && !heroFound().includes(c) && !S.heroNew && !(S.nem && S.nem.ai === ai.n) && Math.random() < FOEQ.join) {
    const g = heroGrant(c, 'me');
    S.heroNew = { c, src: 'foe', rep: g ? g.rep : '' };
    ai.gn = null;
    ai.gef = null;
  }
});
hookOn('newRun', () => {
  S.foeTalk = null;
  S.foeGef = [];
  S.foeH = {};
  S.foeTaunt = null;
});
HSRC.foe = 'ergibt sich nach eurem Sieg und schließt sich dir an';
regAct({
  foeOk: () => {
    S.foeTalk = null;
  }
});
/* Spott vor der Schlacht: Sprechblase über dem Feld */
{
  fight = huelle('fight', fight, function (weiter) {
    const ph = S.phase;
    weiter();
    if (!S.mp && ph !== 'battle' && S.phase === 'battle' && S.opp && S.opp.fac) {
      const V = foeVoice(S.opp.fac);
      S.foeTaunt = { gn: foeGen(S.opp), t: foePick(V.taunt), c: (foeGenCh(S.opp) || {}).c || '', id: (S.foeTaunt ? S.foeTaunt.id : 0) + 1 };
    }
  });
}

/* ── Fenster ── */
function foeModal() {
  const T = S.foeTalk;
  if (!T) return '';
  const pic = T.c && CHR[T.c] ? `<div class="rtok foepic">${chSVG(T.c)}</div>` : '',
    core = T.core
      .map(x => `<li><span class="ti">${tokSVG(x.t, 1, x.s)}</span><b>${U[x.t].n}</b>${x.s > 1 ? ' ' + sternTxt(x.s) : ''}<small>${RL[roleKey(x.t)] ? RL[roleKey(x.t)].n : ''}${x.eq.length ? ' · ' + x.eq.map(r => RELI[r].n).join(', ') : ''}</small></li>`)
      .join(''),
    gear = T.gear.map(g => `<li><b>${RELI[g.r].n}</b><small>${g.on ? g.on : 'im Gepäck'}</small></li>`).join(''),
    her = T.her.map(c => `<li><b>${CHR[c].n}</b><small>Held</small></li>`).join('');
  return `<div class="smin rwin foew"><p class="rkick">Der nächste Gegner · ${FAC[T.fac] ? FAC[T.fac].n : ''}</p>${pic}<h2>${T.gn}</h2><p class="note">Heerführer ${prName('von', T.ai)}</p><div class="foesp">${T.P.map(p => `<p>${p}</p>`).join('')}</div><div class="foeinfo"><div><b>Er baut auf</b><ul>${core}</ul></div>${gear || her ? `<div><b>Er trägt</b><ul>${her}${gear}</ul></div>` : ''}</div><button class="btn pri rok" data-a="foeOk">Das werden wir sehen!</button></div>`;
}
const foeShow = () =>
  !!(S && S.foeTalk && S.phase === 'build' && !(typeof heroShow === 'function' && heroShow()) && !(typeof evtShow === 'function' && evtShow()));
hookOn('render', () => {
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  let M = document.getElementById('foeM');
  if (!M) {
    const ref = document.getElementById('evtM') || document.getElementById('heroM');
    if (!ref || !ref.parentNode || !document.createElement) return;
    M = document.createElement('div');
    M.id = 'foeM';
    M.className = 'rep';
    M.setAttribute('role', 'dialog');
    M.setAttribute('aria-label', 'Rede des feindlichen Generals');
    ref.parentNode.insertBefore(M, ref);
  }
  const on = foeShow();
  M.innerHTML = on ? foeModal() : '';
  M.classList.toggle('on', on);
  /* Sprechblase in der Schlacht: einmal je Schlacht, verblasst von selbst (CSS) */
  let Q = document.getElementById('foeQ');
  const T = S && S.foeTaunt,
    show = !!(T && S.phase === 'battle');
  if (!Q && show) {
    const host = document.getElementById('board');
    if (!host || !host.parentNode) return;
    Q = document.createElement('div');
    Q.id = 'foeQ';
    host.parentNode.insertBefore(Q, host);
  }
  if (!Q) return;
  if (!show) {
    Q.innerHTML = '';
    Q.className = '';
    Q.dataset.id = '';
    return;
  }
  if (Q.dataset.id === String(T.id)) return;
  Q.dataset.id = String(T.id);
  Q.className = 'on';
  /* über dem oberen Rand des Feldes */
  const B = document.getElementById('board'),
    r = B && B.getBoundingClientRect ? B.getBoundingClientRect() : null;
  if (r && r.height) Q.style.top = `${Math.max(8, Math.round(r.top + 10))}px`;
  Q.innerHTML = `${T.c && CHR[T.c] ? `<span class="foeqp">${chSVG(T.c)}</span>` : ''}<span class="foeqt"><b>${T.gn}:</b> „${T.t}“</span>`;
});
/* Regeltext (43-rules) */
const foeRules = ul =>
  ul([
    `<b>Der feindliche General:</b> Jedes KI-Heer wird von einem General mit Namen geführt. Zu Beginn jeder Runde hält dein nächster Gegner eine Rede – und verrät dabei, auf welche Regimenter er baut (die drei wertvollsten, mit Rolle), welche Gegenstände und Helden er hat und wie eure letzte Begegnung ausging. Vor der Schlacht ruft er dir noch etwas zu. Wird er dein Erzfeind, behält er seinen Namen. Manche Heere führen Malte, René, Mathis, Philipp, Kevin, Silvia, Marcus, Frederick, Florens, Quarto, Berthold, Georg oder Nils – besiegst du sie, schließen sie sich dir manchmal als Helden an.`
  ]);
