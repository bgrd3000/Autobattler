/* Autobattler · Chronik des Feldzugs (Florens, 2.12., 23:02 – Vorschlag 7). Doc: claude/reaktionen.md
   Das Spiel schreibt mit, was dein Heer erlebt (S.chron = [{ r: Schlacht, k: Art, t: Text, x: Zusatz }]):
   Schlachten (mit General und Ort, 33-foe-echo.js), Taten und Schande (33-taten.js), Ruhm und Erzfeind (33-glory.js),
   Helden, die sich anschließen, Ruf (33-ruf.js), späte Folgen (33-folgen.js), Übermut (33-marsch.js), Konter
   (33-ai-konter.js) und Ereignis-Wahlen, die etwas nach sich ziehen.
   Am Ende des Feldzugs steht die Chronik als Erzählung unter dem Ergebnis, mit einem Titel für dein Heer
   („Die Schlächter vom Glasmeer“, chronTitle). Der Titel geht mit in die Bestenliste (Feld ti, server.js).
   Neue Quelle: chronAdd(Art, Text) aufrufen. */

const CHRQ = { keep: 60, show: 40 };
/* Art → Zeichen in der Liste */
const CHRK = { schlacht: '⚔', tat: '★', ruhm: '★', nem: '☠', held: '✦', ruf: '⚖', folge: '↻', marsch: '⚑', konter: '◎', evt: '•', ort: '◆', fehde: '⚔', volk: '⚑', erbe: '✦' };
function chronAdd(k, t, x) {
  if (!S || mpOff('chron') || !S.fac || !t) return;
  const L = (S.chron = S.chron || []);
  if (L.length && L[L.length - 1].t === t) return;
  L.push({ r: S.round || 0, k, t: String(t).replace(/<[^>]+>/g, ''), map: (S.map && S.map.n) || '', ...(x ? { x } : {}) });
  if (L.length > CHRQ.keep) L.splice(0, L.length - CHRQ.keep);
}
/* Ereignis-Wahlen mit Folgen (Ruf, späte Folge, Gefährte) */
hookOn('evtPick', P => {
  const key = `${P.id}:${P.n}`,
    T = EVT[P.id];
  if (!T) return;
  if (P.id.startsWith('fol_') || (typeof RUFS !== 'undefined' && RUFS[key]) || (typeof FOLS !== 'undefined' && FOLS[key]) || P.id.startsWith('gef'))
    chronAdd(P.id.startsWith('fol_') ? 'folge' : 'evt', `${T.n}: ${P.n}.`);
});
/* nach der Schlacht: Ruhm, Erzfeind, besonderer Ort (33-glory.js lädt vorher und hat seine Meldungen schon gesetzt) */
hookOn('battle', r => {
  if (!S || mpOff('chron') || !S.fac || !r || S.chrR === S.round) return;
  S.chrR = S.round;
  if (S.glNemMsg) chronAdd('nem', S.glNemMsg);
  (S.glNews || '')
    .split('; ')
    .filter(t => /heißen jetzt/.test(t))
    .forEach(t => chronAdd('ruhm', t.replace(/\.$/, '') + '.'));
  if (S.map && S.map.hsite) chronAdd('ort', `Das Heer kämpfte an einem besonderen Ort: ${S.map.n}.`);
});
/* Helden, die sich anschließen (Fenster S.heroNew) */
hookOn('render', () => {
  if (!S || mpOff('chron') || !S.fac || !S.heroNew || !S.heroNew.c) return;
  const seen = (S.chrHero = S.chrHero || []);
  if (seen.includes(S.heroNew.c)) return;
  seen.push(S.heroNew.c);
  chronAdd('held', `${typeof heroName === 'function' ? heroName(S.heroNew.c) : 'Ein Held'} schloss sich dem Heer an.`);
});
hookOn('newRun', () => {
  S.chron = [];
  S.chrHero = [];
});

/* Titel des Heeres: Beiname nach Ruf (sonst nach Stil) + Ort des größten Sieges */
const CHRN = {
  ruf: { '-2': 'Die Schlächter', '-1': 'Die Gnadenlosen', 1: 'Die Ehrenhaften', 2: 'Die Gerühmten' },
  stil: { reiter: 'Die Sturmreiter', fern: 'Die Pfeilregen', fuss: 'Die Eisernen', spezial: 'Die Bestienmeister' },
  /* Spielweise, fast nur eine Waffengattung (≥ 60 % der Regimenter) */
  rein: { reiter: 'Die Hufdonner', fern: 'Die Sehnenreißer', fuss: 'Die Unbeugsamen', spezial: 'Die Wildherren' },
  /* Volk-eigene Ehrennamen (Florens, 9.12.: „Mehr Titel am Ende für die Bestenliste" – Spielweise, Meilensteine,
     Volk-eigene Titel). Fehlt ein Volk, gilt „Die Wanderer". */
  volk: {
    ba: 'Die Sippenstürmer',
    de: 'Die Schattenklingen',
    zw: 'Die Hüter der Tiefe',
    or: 'Die Eisenritter',
    he: 'Die Lichtwacht',
    gr: 'Die Welkenden',
    mb: 'Die Sumpfbrut'
  }
};
/* Meilensteine vor allem anderen: Feldzug gewonnen, Siegesserie, lange Feldzüge, Fürsten der Wildnis */
function chronMeilen(L) {
  if (S.ausSieg) return 'Die Bezwinger aller Heere';
  let lauf = 0,
    best = 0;
  for (const e of L) if (e.k === 'schlacht' && e.x) (lauf = e.x.out === 'win' ? lauf + 1 : 0), (best = Math.max(best, lauf));
  if (best >= 8) return 'Die Unaufhaltsamen';
  if ((S.round || 0) >= 40) return 'Die Unvergänglichen';
  if ((S.bossSiege || 0) >= 2 || L.filter(e => e.k === 'schlacht' && e.x && e.x.out === 'win' && e.x.boss).length >= 2) return 'Die Bestienjäger';
  if (best >= 5) return 'Die Siegreichen';
  return '';
}
function chronTitle() {
  const L = (S && S.chron) || [],
    lv = typeof rufLv === 'function' ? rufLv() : 0,
    P = typeof spProf === 'function' ? spProf() : null,
    rein = P && P.top && P.share && P.share(P.top) >= 0.6 ? CHRN.rein[P.top] : '',
    noun = chronMeilen(L) || CHRN.ruf[lv] || rein || (P && CHRN.stil[P.top]) || CHRN.volk[S.fac] || 'Die Wanderer',
    wins = L.filter(e => e.k === 'schlacht' && e.x && e.x.out === 'win'),
    sc = e => (S.scB && S.scB[e.r]) || 0,
    best = wins.sort((a, b) => (b.x.crush ? 1 : 0) - (a.x.crush ? 1 : 0) || sc(b) - sc(a))[0];
  if (best && best.map) return `${noun} ${kartVon(best.map)}`;
  const first = L.find(e => e.map);
  return first ? `${noun}, gefallen ${kartBei(first.map)}` : noun;
}
/* Erzählung für das Ende des Feldzugs */
function chronHTML() {
  const L = ((S && S.chron) || []).slice(-CHRQ.show);
  if (!L.length) return '';
  let r0 = -1;
  const rows = L.map(e => {
    const h = e.r !== r0 ? `<li class="chr-r">Schlacht ${e.r}${e.map ? ` · ${e.map}` : ''}</li>` : '';
    r0 = e.r;
    return `${h}<li class="chr-${e.k}"><span class="chri">${CHRK[e.k] || '•'}</span> ${e.t}</li>`;
  }).join('');
  return `<details class="chron" open><summary>Chronik: <b>${chronTitle()}</b></summary><ol class="chrl">${rows}</ol></details>`;
}
const chronRules = () =>
  `<b>Chronik:</b> Das Spiel schreibt mit, was dein Heer erlebt – Siege und Niederlagen gegen benannte Generäle, Taten und Schande, Helden, Ruf, späte Folgen. Am Ende des Feldzugs steht die Chronik unter dem Ergebnis, mit einem Titel für dein Heer (nach Ruf oder Stil und dem Ort deines größten Sieges). Der Titel steht auch in der Bestenliste.`;
