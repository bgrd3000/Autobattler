/* Autobattler · Erklärung der neuen Völker (Florens, 2.12.: „Die Mechaniken der neuen Völker müssen erklärt werden“)
   Je Volk eine gegliederte Erklärung: Kern in einem Satz, Abschnitte mit kurzen Punkten, Tipps und die Zeichen der
   Volks-KI am Feldzeichen. Zahlen kommen aus den Stellschrauben des Volkes (VOLK[f].q), der Stein für Stufe 3 aus den
   Einheiten (needEl) und die Zeichen aus VOLK[f].tasks – so bleibt der Text richtig, wenn sich Werte ändern.
   Gezeigt wird sie bei der Volkswahl (ⓘ), in den Regeln (Völker) und über den Knopf „Volk“ während des Feldzugs
   (volkHelpOpen). Ein künftiges Volk trägt hier seinen Eintrag in VHELP ein. */
const VHELP = {
  gr: q => ({
    kern: 'Der Hain kämpft auf seinem eigenen Boden: Totholz. Darin heilt er und ist unerschütterlich – fern davon welkt er.',
    teile: [
      [
        'Totholz entsteht',
        [
          'wo du beim Aufstellen deine Haine pflanzt (Knopf „Haine“) – setzt du keinen, unter dem eigenen Heer und vor beiden Flügeln',
          'wo ein Regiment fällt – eigenes wie feindliches',
          'wo eine Sporenschleuder einschlägt (höchstens alle 6 s)',
          'wo das Regiment mit dem Grabgärtner steht (alle 8 s)',
          `wo ein Baumwesen steht (alle ${q.treeT} s) und wo anderes Fußvolk ${q.holdT} s die Stellung hält`,
          `höchstens ${q.cap} Flecken je Schlacht; im Blütenland wächst nichts nach; Feuer brennt Totholz nieder`
        ]
      ],
      [
        'Im Totholz',
        [
          `Regimenter des Hains heilen ${pctT(q.heal)} LP alle 2 s und gehen ungebremst`,
          'es ist Wald: Deckung, Sicht nur 8 Schritt',
          'Feinde darin legen Mutproben mit −1 ab'
        ]
      ],
      [
        'Haine und Moder',
        [
          'Haine: zwei, +1 je Baumwesen-Regiment (höchstens fünf), +1 mit dem Grabgärtner; auch ein Stück über die Mitte hinaus',
          'Moder: jeder Totholz-Fleck, der nach der Schlacht noch steht, wird zu einem Moder (höchstens 12)',
          'beim Aufstellen: ein Hain mehr für 3 Moder, größere Haine für 2 Moder'
        ]
      ],
      [
        'Baumwesen',
        [
          'Knorrlinge, Wandelnde Eiche, Fauler Schrat, Galgenbaum, Wurzelgarde, Eichenwacht, Hainhüter, Der Gehängte Hain, Der Uralte',
          'langsam und zäh, wachsen nach – und schlagen Wurzeln: der Wald wächst mit ihnen'
        ]
      ],
      [
        'Wurzelbindung',
        [
          'Regimenter des Hains fliehen nie',
          `wer länger als ${q.away} s weiter als ${q.rad} Schritt vom Totholz entfernt steht, welkt: −${pctT(q.wither)} LP alle 2 s`
        ]
      ]
    ],
    tipps: [
      'Stelle das Heer so auf, dass die Front im eigenen Totholz beginnt – vorne wächst es mit jedem gefallenen Regiment weiter.',
      'Schützen und Verwundete gehören ins Totholz; Reiterei und Flieger dürfen nicht lange draußen bleiben.',
      'Gegner mit Feuer (Brand) vernichten deinen Boden.'
    ]
  }),
  mb: q => ({
    kern: 'Die Moorbrut legt Morast vor ihr Heer, versteckt sich darin und steckt den Feind mit Fieber an.',
    teile: [
      [
        'Morast und Wasser',
        [
          'vor der Schlacht wird ein Streifen vor dem eigenen Heer zu Morast (Sumpf)',
          'Sumpf und Wasser bremsen die Moorbrut nicht – Feinde schon',
          'darin sind ihre Regimenter getarnt (erst auf 15 Schritt zu sehen)',
          `und erholen sich: ${pctT(q.heal)} LP alle 2 s`
        ]
      ],
      [
        'Moorfieber',
        [
          `Nahkampftreffer machen krank: Angriff −1 je Ansteckung, höchstens −${q.max}`,
          `alle ${q.spread} s springt das Fieber auf ein Nachbarregiment derselben Seite (bis 8 Schritt)`,
          'der Seuchenpriester steckt doppelt an'
        ]
      ],
      [
        'Masse',
        [
          `+1 bei Mutproben je eigenem Regiment im Umkreis von ${q.num} Schritt (höchstens +${q.numMax})`,
          `dafür Standhaftigkeit −${q.ld}`,
          `in Wüste und Aschenland trocknet die Brut aus: −${pctT(1 - q.dry)} LP zu Beginn`
        ]
      ],
      [
        'Bestien',
        [
          `Krötenthron: ruft alle ${q.sumT} s eine Rattenflut (halbe Horde Moorratten, höchstens ${q.sumN} zugleich)`,
          `Moorhydra: ein riesiges Tier mit fünf Köpfen – jeder weitere Kopf beißt ein eigenes Ziel und vergiftet es; Köpfe gehen mit den LP verloren und wachsen außerhalb des Nahkampfs nach (${pctT(q.regen)} LP alle 2 s)`,
          'Fieberboten, Speikröte und Netzreiter sind Endstufen: sie kombinieren nicht weiter'
        ]
      ]
    ],
    tipps: [
      'Stelle die Linie dicht hinter den Morast: Der Feind muss hindurchwaten und wird dort angefallen.',
      'Halte die Regimenter beisammen – jeder Nachbar macht mutiger.',
      'Viele kleine Nahkampftreffer verbreiten das Fieber am besten.'
    ]
  })
};
const pctT = x => `${String(Math.round(x * 1000) / 10).replace('.', ',')} %`;
/* Stufe-3-Einheiten mit Stein (needEl) */
const volkNeedList = f =>
  Object.keys(U)
    .filter(c => U[c].fac === f && U[c].needEl && RES[U[c].needEl] && !U[c].rsec)
    .map(c => `${U[c].n}: ${RES[U[c].needEl].n}-Stein`);
/* ganze Erklärung als HTML; kurz = nur Kern und Abschnitte (Volkswahl) */
function volkHelpHTML(f, kurz) {
  const V = VOLK[f];
  if (!V || !VHELP[f]) return '';
  const H = VHELP[f](V.q || {}),
    st = volkNeedList(f),
    tk = Object.values(V.tasks || {});
  const ul = L => `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>`;
  return (
    `<div class="vhelp"><p class="vkern">${H.kern}</p>` +
    H.teile.map(([h, L]) => `<h4>${h}</h4>${ul(L)}`).join('') +
    (st.length ? `<h4>Stufe 3 braucht einen Stein</h4>${ul(['beim Kombinieren wird er aus dem Lager verbraucht', ...st])}` : '') +
    (kurz
      ? ''
      : (tk.length
          ? `<h4>Zeichen am Feldzeichen (eigenes Heer)</h4><ul class="vzei">${tk.map(([s, , t]) => `<li><b>${s}</b> ${t}</li>`).join('')}</ul>`
          : '') + `<h4>Tipps</h4>${ul(H.tipps)}`) +
    '</div>'
  );
}
/* Fenster während des Feldzugs (Knopf „Volk“) */
function volkHelpOpen() {
  if (typeof document === 'undefined' || !S || !VHELP[S.fac]) return;
  let m = document.getElementById('vhelpM');
  if (!m) {
    m = document.createElement('div');
    m.id = 'vhelpM';
    m.className = 'vhelpM';
    document.body.append(m);
    m.addEventListener('click', e => {
      if (e.target === m || e.target.closest('[data-vh="x"]')) m.classList.remove('on');
    });
  }
  m.innerHTML = `<div class="vhbox"><div class="vhhd"><b>${FAC[S.fac].n}</b><button class="btn sm" data-vh="x">Schließen ✕</button></div>${volkHelpHTML(S.fac)}</div>`;
  m.classList.add('on');
}
if (typeof document !== 'undefined' && typeof hookOn === 'function') {
  regAct({ vhelp: () => volkHelpOpen() });
  /* Menü: Abschnitt „Dein Volk“ nur bei Völkern mit Erklärung */
  hookOn('menu', () => {
    const d = document.getElementById('vhD');
    if (!d) return;
    d.hidden = !(S && VHELP[S.fac]);
    if (!d.hidden) document.getElementById('vhB').innerHTML = volkHelpHTML(S.fac);
  });
  /* in den ersten beiden Schlachten ein Knopf in der Statuszeile */
  hookOn('render', () => {
    const st = document.getElementById('status');
    if (!st || !S || !VHELP[S.fac] || S.phase !== 'build' || (S.round || 0) > 1 || st.querySelector('.vhbtn')) return;
    st.insertAdjacentHTML('beforeend', `<button class="btn sm vhbtn" data-a="vhelp">ⓘ So kämpft ${FAC[S.fac].n}</button>`);
  });
}
