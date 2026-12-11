/* Autobattler · Mehr Stimme für die feindlichen Generäle (Florens, 3.12., 21:56: „Die Reden der Generäle vielfältiger
   gestalten.“). Ergänzt 33-foe-rede.js, ohne es zu ändern:
   - FOEX: je Volk weitere Anreden, Prahlsätze (Truppen, Gegenstände), Rückblicke, Spott und ein Schlusswort (bye).
     Prahlsätze und Rückblicke werden je Rede neu gewürfelt.
   - Stimmen für die neutralen Heere (Banditen, Renegaten, Raubritter, Monster; 19-neutral.js).
   - Die Rede bekommt höchstens einen Satz zur Lage dazu (FOESIT): über dein Volk, dein Heer (viele Reiter, Schützen,
     Ungeheuer, wenige oder viele Regimenter, Artefakte), das Wetter oder die Landschaft – und oft ein Schlusswort.
   - Hält in einer Runde ein neutrales Heer das Feld (33-neutral.js), spricht dessen Anführer.
   Neuer Satz: in FOEX[Volk] (Listen) oder FOESIT (Liste von ai → Text oder ''). Lädt nach 33-foe-echo.js und 33-neutral.js. */
const FOESQ = { sit: 0.75, bye: 0.6 };
const FOEX = {
  _: {
    hi: ['Noch ein Heer, das glaubt, es könne siegen. Ich zähle sie nicht mehr.', 'Ich habe von euch gehört. Nichts davon hat mich beunruhigt.'],
    unit: [(n, v) => `Meine ${n} ${v}, wie sie es immer tun.`, (n, v) => `Ihr werdet meine ${n} kennenlernen – sie ${v}.`],
    it: [n => `Seht her: ${n}. Damit sind schon mehr Feldherren gefallen, als ihr Schlachten geschlagen habt.`],
    won: ['Ich habe euch schon einmal laufen sehen. Ihr lauft schlecht.'],
    lost: ['Ich habe euch einmal unterschätzt. Das passiert mir nicht zweimal.'],
    taunt: ['Vorwärts!', 'Keiner entkommt!'],
    bye: ['Wir sehen uns auf dem Feld.', 'Betet, wenn ihr einen Gott habt.', 'Geht. Bereitet euch vor. Es wird nicht reichen.']
  },
  ...volkTeil('erzfeindstimmen')
};
/* Sätze über dein Volk (wer spricht, ist egal – es geht um dich) */
const FOEVS = volkTeil('erzfeindspott');
/* Wetter und Landschaft */
const FOEWX = {
  regen: ['Der Regen macht eure Sehnen weich. Gut für uns.', 'Bei diesem Regen sieht keiner, wer zuerst flieht.'],
  nebel: ['Im Nebel seht ihr meine Leute erst, wenn es zu spät ist.', 'Nebel. Mein Lieblingswetter.'],
  sturm: ['Hört ihr den Sturm? Er heult für euch.', 'Bei diesem Wind fliegen eure Pfeile überall hin, nur nicht zu uns.'],
  frost: ['Das Eis trägt uns. Euch auch – bis es bricht.', 'Kalte Finger halten schlecht ein Schwert.']
};
const FOEBIO = bioTeil('spott');
/* Lage: ein Satz über dich, dein Heer, das Wetter oder das Land */
const myRegs = () => (S.units || []).filter(u => U[u.t] && !isK(u));
const FOESIT = [
  () => (FOEVS[S.fac] ? foePick(FOEVS[S.fac]) : ''),
  () => (myRegs().filter(u => U[u.t].cls === 'cav').length >= 3 ? 'Viele Pferde habt ihr. Meine Speerträger freuen sich schon.' : ''),
  () => (myRegs().filter(u => (U[u.t].rng || 0) > 0).length >= 3 ? 'Ihr versteckt euch hinter Bogenschützen? Feiglinge schießen aus der Ferne.' : ''),
  () => (myRegs().filter(u => ['monster', 'beast'].includes(U[u.t].cls) || roleKey(u.t) === 'monster').length >= 2 ? 'Ihr bringt Ungeheuer mit? Wir haben Jagdspeere.' : ''),
  () => (myRegs().length <= 3 && S.round > 2 ? 'Ist das alles? Ich hatte ein Heer erwartet, keinen Spähtrupp.' : ''),
  () => (myRegs().length >= 9 ? 'So viele Banner. Umso mehr Beute.' : ''),
  () => (typeof allCh === 'function' && allCh().some(ch => (ch.mk || []).length >= 2) ? 'Eure Offiziere haben Narben. Gut. Ich mag Gegner, die wissen, wie Schmerz sich anfühlt.' : ''),
  () => ((S.units || []).some(u => eqList(u).some(([, r]) => RELI[r] && RELI[r].leg)) ? 'Ihr tragt ein Artefakt. Es wird mir gut stehen.' : ''),
  () => (S.wx && FOEWX[S.wx] ? foePick(FOEWX[S.wx]) : ''),
  () => (S.map && FOEBIO[bioOf(S.map.i)] ? FOEBIO[bioOf(S.map.i)] : ''),
  () => (S.round >= 12 ? 'Euer Feldzug war lang. Lang genug.' : S.round <= 2 ? 'Euer Feldzug hat kaum begonnen. Er endet früh.' : '')
];
/* Stimmen zusammenführen: Listen verlängern, Prahlen und Rückblicke je Rede würfeln */
{
  for (const f in FOEX) {
    /* neutrale Heere haben nur ihre eigenen Sätze (Monster sprechen nicht wie Generäle) */
    const X = FOEX[f],
      neu = typeof NEUF !== 'undefined' && !!NEUF[f],
      V = (FOEV[f] = FOEV[f] || {}),
      own = k => (neu || !V[k] ? [] : [V[k]]);
    V.hi = [...(neu ? [] : V.hi || []), ...X.hi];
    V.taunt = [...(neu ? [] : V.taunt || []), ...X.taunt];
    V.bye = X.bye || FOEX._.bye;
    const U0 = [...own('unit'), ...X.unit],
      I0 = [...own('it'), ...X.it],
      W0 = [...(typeof V.won === 'string' ? own('won') : []), ...X.won],
      L0 = [...(typeof V.lost === 'string' ? own('lost') : []), ...X.lost];
    V.unit = (n, v) => foePick(U0)(n, v);
    V.it = n => foePick(I0)(n);
    Object.defineProperty(V, 'won', { get: () => foePick(W0), configurable: true });
    Object.defineProperty(V, 'lost', { get: () => foePick(L0), configurable: true });
  }
  /* Namen der Anführer neutraler Heere (19-neutral.js: V.nem) */
  if (typeof NEUF !== 'undefined') for (const f in NEUF) if (!NEMN[f] && VOLK[f] && VOLK[f].nem) NEMN[f] = VOLK[f].nem;
  foeSpeech = huelle('foeSpeech', foeSpeech, function (weiter, ai) {
    const R = weiter(ai),
      V = foeVoice(ai.fac);
    if (!R || !R.P) return R;
    /* ein Satz zur Lage vor der Zahl der Regimenter, dazu oft ein Schlusswort */
    if (ai.fac !== 'nm' && Math.random() < FOESQ.sit) {
      const L = FOESIT.map(f => {
        try {
          return f(ai) || '';
        } catch (e) {
          return '';
        }
      }).filter(Boolean);
      if (L.length) R.P.splice(Math.max(1, R.P.length - 1), 0, foePick(L));
    }
    if (V.bye && Math.random() < FOESQ.bye) R.P.push(foePick(V.bye));
    /* Monster zählen nicht */
    if (ai.fac === 'nm') R.P = R.P.map(t => (/^\d+ Regiment/.test(t) ? `*${t.split(' ')[0]} Schatten bewegen sich zwischen den Bäumen.*` : t));
    return R;
  });
}
/* neutrales Heer als Gegner dieser Runde (33-neutral.js tauscht nach der Rede): Rede neu */
hookOn('round', () => {
  if (!S || S.mp || !S.fac || !S.opp || !S.opp.neu) return;
  /* Anführer neutraler Heere: Name ohne Beinamen (VOLK[f].nem) */
  const N = VOLK[S.opp.fac] && VOLK[S.opp.fac].nem;
  if (N && !N.includes(S.opp.gn)) S.opp.gn = foePick(N.filter(nameFrei).length ? N.filter(nameFrei) : N);
  if (typeof foeRound === 'function') foeRound();
});
