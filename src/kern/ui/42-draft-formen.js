/* Autobattler · Oberfläche der Draft-Formen (Test; Regeln in kern/regeln/31-draft-formen.js, Doc claude/draft-formen.md):
   · Rochester: über dem offenen Pack die Tischreihe – je Heer eine Spalte, oben der Pick hin, darunter der Pick zurück;
     was die anderen genommen haben, steht darin, wer gerade wählt, ist golden umrahmt.
   · Stapel: drei offene Stapel nebeneinander mit „Nehmen“, darunter „Alle liegen lassen“ und was die anderen zuletzt
     genommen haben.
   · Spieloptionen: Zeile „Draft (Test)“ (drfRow, eingebunden in 47-setup.js). */
const DRFN = { '': 'normal', roch: 'Rochester', pile: 'Stapel' },
  DRFD = {
    '': '',
    roch: 'Test: ein offenes Pack für alle in der Mitte. Alle Heere wählen reihum sichtbar, danach dreht die Richtung. Nur im Einzelspiel.',
    pile: 'Test: drei offene Stapel. Nimm einen ganzen Stapel – jeder Stapel davor, den du liegen lässt, wächst um einen Stein. Nur im Einzelspiel.'
  };
/* kurzer Name eines Platzes für enge Spalten */
const drfWer = s => (s ? S.ai[s - 1].n : 'Du');
const drfStein = (it, cls) =>
  it ? `<span class="dfst${cls || ''}${pkFarbe(it)}" title="${esc(itName(it))}"><span class="pic">${itemSVG(it)}</span><span class="dfn">${esc(itName(it))}</span></span>` : '';

/* Rochester: Tischreihe für das offene Pack */
function rochTischHTML() {
  const n = SEATS(),
    o = S.dr.packs[0].o,
    hin = Array.from({ length: n }, (_, i) => (o + i) % n),
    /* Picks dieses Packs aus dem Protokoll: die letzten pk Einträge */
    L = S.dr.log.slice(Math.max(0, S.dr.log.length - S.dr.pk)),
    zellen = [];
  for (let r = 0; r < DRF.roch.je; r++)
    hin.forEach(s => {
      /* Position dieses Picks in der Reihenfolge */
      const pos = r % 2 ? r * n + (n - 1 - hin.indexOf(s)) : r * n + hin.indexOf(s),
        e = pos < S.dr.pk ? L[pos] : null,
        jetzt = pos === S.dr.pk;
      zellen.push(
        `<div class="dfz${s ? '' : ' du'}${jetzt ? ' jetzt' : ''}${e ? ' fertig' : ''}">${e ? drfStein(e.it[0]) : jetzt ? '<span class="dfw">wählt</span>' : `<span class="dfw">${pos + 1}.</span>`}</div>`
      );
    });
  return `<div class="drfT roch" style="--dfn:${n}"><p class="note">Offenes Pack ${S.dr.p + 1}/${DRF.roch.packs}, geöffnet ${esc(prName('von', seatN(o)))}. Alle sehen, wer was nimmt. Oben der Weg hin →, darunter zurück ←.</p><div class="dfk">${hin
    .map(s => `<b class="${s ? '' : 'du'}">${esc(drfWer(s))}</b>`)
    .join('')}</div><div class="dfg">${zellen.join('')}</div></div>`;
}
/* Stapel: drei offene Stapel, „liegen lassen“, zuletzt genommen */
function pileHTML(B) {
  const ST = S.dr.st,
    n = SEATS(),
    dran = B && !S.dr.zug && S.picks > 0,
    zuletzt = S.dr.log.slice(-(n - 1)).filter(e => e.s);
  return `<div class="drfT pile" style="grid-column:1/-1"><p class="note">Nimm einen ganzen Stapel. Jeder Stapel <b>davor</b>, den du liegen lässt, wächst um einen Stein aus dem Vorrat. Vorrat: <b>${S.dr.deck.length}</b> Steine.</p><div class="dfst3">${ST.map(
    (x, i) =>
      `<div class="dfp${x.length ? '' : ' leer'}"><div class="dfph"><b>Stapel ${i + 1}</b><span>${x.length} ${x.length === 1 ? 'Stein' : 'Steine'}</span></div><div class="dfpl">${x.map(it => drfStein(it)).join('') || '<span class="dfw">leer</span>'}</div><button class="btn${dran && x.length ? ' main' : ''}" data-a="drfSt" data-v="${i}"${dran && x.length ? '' : ' disabled'}>Nehmen<small>${i ? `Stapel ${Array.from({ length: i }, (_, j) => j + 1).join(' und ')} +1` : 'keiner wächst'}</small></button></div>`
  ).join('')}</div><button class="btn dfbl" data-a="drfBl"${dran && S.dr.deck.length ? '' : ' disabled'}>Alle liegen lassen<small>jeder Stapel +1 · du ziehst einen verdeckten Stein</small></button>${
    zuletzt.length
      ? `<div class="dflog"><b>Zuletzt am Tisch</b>${zuletzt
          .map(e => `<p><span>${esc(drfWer(e.s))}</span> ${e.wie === 'blind' ? 'zog verdeckt' : `nahm ${e.wie.replace('st', 'Stapel ')}`}${e.wie === 'blind' ? '' : `: ${e.it.map(itName).map(esc).join(', ')}`}</p>`)
          .join('')}</div>`
      : ''
  }<p class="note">Bisher: ${Array.from({ length: n }, (_, s) => `${esc(drfWer(s))} ${S.dr.n[s] || 0}`).join(' · ')} Steine.</p></div>`;
}
renderDraft = huelle('renderDraft', renderDraft, function (weiter, B) {
  weiter(B);
  if (!drfAn() || !(S.picks > 0)) return;
  const bx = $('booster');
  if (S.dr.f === 'roch') {
    $('picks').textContent = `Rochester · Pack ${S.dr.p + 1}/${DRF.roch.packs} · Pick ${S.dr.pk + 1}/${S.dr.ord.length}`;
    bx.innerHTML = rochTischHTML() + bx.innerHTML;
  } else if (S.dr.f === 'pile') {
    $('picks').textContent = `Stapel · Vorrat ${S.dr.deck.length}`;
    bx.innerHTML = pileHTML(B) + (S.ai && S.ai.length ? foesHTML() : '');
  }
});
/* „Gegner im Überblick“: der Satz über das Weitergeben passt nicht zu offenen Packs */
foesHTML = huelle('foesHTML', foesHTML, function (weiter, ...a) {
  const h = weiter(...a);
  if (!drfAn()) return h;
  return h.replace(
    /<p class="note">Nach deinem Pick gibst du[^]*?<\/p>/,
    `<p class="note">${S.dr.f === 'roch' ? 'Rochester: Alle wählen offen aus demselben Pack.' : 'Stapel: Alle nehmen offen von denselben Stapeln.'}</p>`
  );
});
/* Spieloptionen: Zeile „Draft (Test)“ */
function drfRow() {
  if (!TESTORT) return '';
  return `<div class="cfgr"><span class="lbl">Draft (Test)</span>${DRF.arten
    .map(v => `<button class="fch${DRF.art === v ? ' on' : ''}" data-a="suDrf" data-v="${v}">${DRFN[v]}</button>`)
    .join('')}</div>${DRF.art ? `<p class="note">${DRFD[DRF.art]}</p>` : ''}`;
}
regAct({
  suDrf: v => {
    drfSet(v || '');
    startRender();
  },
  drfSt: v => pileNimm(+v),
  drfBl: () => pileNimm(-1)
});
