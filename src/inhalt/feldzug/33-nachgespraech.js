/* Autobattler · Gespräch nach der Schlacht (Florens, 9.12.: „Gespräche zwischen den Schlachten" – Multiple-Choice:
   „Mit Wahl & Folgen", „Über das Geschehene", „Eigenes Fenster").
   Nach „Weiter" spricht dich ein Charakter deines Heeres in einem eigenen Fenster an – über das, was gerade geschehen
   ist: ein Regiment, das das Heer verlassen hat, ein großer Sieg, eine knappe oder bittere Niederlage, der feindliche
   General, die Endschlacht. Jede Antwort hat eine Folge: Treue des Sprechers (33-gef-meinung.js), Gesinnung
   (33-gesinnung.js) und eine Wirkung in der nächsten Schlacht (ew.big, 33-ev-wirkung.js). Danach steht kurz da, was
   die Antwort bewirkt hat.
   Nur Einzelspiel, höchstens einmal je Schlacht, mit Wahrscheinlichkeit NGQ.p (immer nach einem Verlust).
   Neues Gespräch: Eintrag in NGS – wann (wenn), Text (t) und Antworten (o: n = Antwort, d = Folge, go = Wirkung). */

const NGQ = { p: 0.7 };

/* Sprecher: ein namhafter Charakter (Held, Gefährte, Wanderer) vor allen anderen, sonst irgendein Charakter */
function ngWer() {
  const L = (typeof allCh === 'function' ? allCh() : []).filter(ch => ch && CHR[ch.c]);
  if (!L.length) return null;
  const nam = L.filter(ch => typeof HERO !== 'undefined' && HERO[ch.c]);
  const P = nam.length ? nam : L;
  return P[Math.floor(Math.random() * P.length)];
}
const ngName = c => (typeof HERO !== 'undefined' && HERO[c] ? HERO[c].n : CHR[c].n);
const ngBild = c => (typeof HERO !== 'undefined' && HERO[c] && typeof heroSVG === 'function' ? heroSVG(c, 1) : chSVG(c));
/* Treue des Sprechers (nur Gefährten mit Meinung) */
function ngTreue(c, d) {
  if (!d || typeof GEFM === 'undefined' || !GEFM[c]) return '';
  const T = (S.gefT = S.gefT || {});
  T[c] = Math.max(GEFMQ.min, Math.min(GEFMQ.max, (T[c] || 0) + d));
  return `${gefFirst(c) || ngName(c)}: Treue ${d > 0 ? '+' : ''}${d}`;
}
const ngGes = (a, d) => (typeof gesAdd === 'function' ? gesAdd(a, d, 'Gespräch') || '' : '');
const ngBig = (st, v) => (typeof ew !== 'undefined' && ew.big ? ew.big(evRegs(), st, v) : '');

/* Gespräche: wenn(L) prüft die Lage L = { out, weg, sieg, knapp, gn, end } */
const NGS = {
  verlust: {
    wenn: L => L.weg,
    t: (c, L) => `„${L.weg} – fort. Ich habe ihre Fahne zuletzt im Staub gesehen. Was sagen wir den anderen?"`,
    o: [
      { tr: 1, n: '„Wir ehren sie. Heute Nacht trinken wir auf sie."', d: 'Alle Regimenter +1 Mut, Ehre +1', go: c => [ngBig('ld', 1), ngGes('eh', 1)] },
      { tr: -1, n: '„Keine Zeit für Tränen. Wir marschieren."', d: 'Alle Regimenter +1 Initiative', go: c => [ngBig('ini', 1)] }
    ]
  },
  sieg: {
    wenn: L => L.sieg,
    t: () => '„Habt Ihr gesehen, wie sie gelaufen sind? Die Männer wollen feiern – heute Nacht wird gesungen!"',
    o: [
      { tr: 1, n: '„Lasst sie feiern. Sie haben es verdient."', d: 'Alle Regimenter +1 Mut, Großzügigkeit +1', go: c => [ngBig('ld', 1), ngGes('gi', 1)] },
      { n: '„Feiern können wir, wenn der Feldzug gewonnen ist."', d: 'Alle Regimenter +1 Rüstung, Ordnung +1', go: () => [ngBig('arm', 1), ngGes('or', 1)] }
    ]
  },
  knapp: {
    wenn: L => L.out === 'loss',
    t: () => '„Wir hatten sie fast. Fast! Wessen Schuld ist das?"',
    o: [
      { tr: 1, n: '„Meine. Ich habe falsch aufgestellt."', d: 'Ehre +1', go: c => [ngGes('eh', 1)] },
      { tr: -1, n: '„Die Truppe hat nicht gehalten. Das ändert sich."', d: 'Alle Regimenter +1 Angriff, Ordnung +2', go: c => [ngBig('atk', 1), ngGes('or', 2)] },
      { n: '„Der Feind war stärker. Wir lernen daraus."', d: 'Alle Regimenter +1 Initiative', go: () => [ngBig('ini', 1)] }
    ]
  },
  general: {
    wenn: L => L.gn,
    t: (c, L) => `„${L.gn} hat uns über das Feld hinweg verhöhnt. Ich habe das Lachen noch im Ohr."`,
    o: [
      { n: '„Beim nächsten Mal stopfen wir ihm das Maul."', d: 'Alle Regimenter +1 Angriff, Ehre −1', go: () => [ngBig('atk', 1), ngGes('eh', -1)] },
      { tr: 1, n: '„Lass ihn lachen. Wer zuletzt steht, lacht."', d: 'Alle Regimenter +1 Mut', go: c => [ngBig('ld', 1)] }
    ]
  },
  ende: {
    wenn: L => L.end,
    t: (c, L) => `„Nur noch ${L.end}. Morgen entscheidet sich alles. Was sagt Ihr den Männern?"`,
    o: [
      { n: '„Morgen schreiben wir Geschichte."', d: 'Alle Regimenter +2 Mut', go: () => [ngBig('ld', 2)] },
      { tr: 1, n: '„Morgen kehren wir heim."', d: 'Alle Regimenter +1 Angriff', go: c => [ngBig('atk', 1)] }
    ]
  }
};
/* Lage nach der Schlacht aus Ergebnis und Bilanz (42-bilanz.js) */
function ngLage() {
  const R = S.res || {},
    weg = ((S.bil && S.bil.z) || []).find(([k, t]) => k === 'minus' && /verlassen/.test(t));
  const end = typeof aiAktiv === 'function' && S.ai.length > 1 && aiAktiv().length === 1 ? aiAktiv()[0].n : '';
  return {
    out: R.out,
    weg: weg ? weg[1].replace(/ (hat|haben) das Heer verlassen$/, '') : '',
    sieg: R.out === 'win' && (R.kd === 1 || R.brk === 1),
    gn: S.opp && S.opp.gn && R.out === 'loss' ? S.opp.gn : '',
    end
  };
}
/* nach „Weiter": Gespräch wählen (Reihenfolge = Vorrang) */
next = huelle('next', next, function (weiter, ...x) {
  const r = weiter(...x);
  if (!S || S.mp || S.phase !== 'route' || (typeof TUT !== 'undefined' && TUT.on)) return r;
  const L = ngLage(),
    k = ['ende', 'verlust', 'general', 'sieg', 'knapp'].find(k => NGS[k].wenn(L)),
    ch = ngWer();
  if (!k || !ch || (k !== 'verlust' && k !== 'ende' && Math.random() >= NGQ.p)) return r;
  S.ngA = { k, c: ch.c, L, r: S.round };
  return r;
});
/* Fenster */
function ngHTML() {
  const A = S.ngA,
    G = NGS[A.k],
    c = A.c;
  const kopf = `<div class="ngk"><span class="ngp">${ngBild(c)}</span><div><h2>${esc(ngName(c))}</h2><small>nach Schlacht ${A.r}</small></div></div>`;
  if (A.done)
    return `<div class="smin ng">${kopf}<p class="ngt">${A.done.a}</p><p class="ngf">${A.done.f.filter(Boolean).join(' · ') || 'Keine Folge.'}</p><button class="btn go" data-a="ngZu">Weiter</button></div>`;
  return `<div class="smin ng">${kopf}<p class="ngt">${G.t(c, A.L)}</p><div class="ngo">${G.o
    .map((o, i) => `<button class="btn" data-a="ngWahl" data-v="${i}"><b>${o.n}</b><small>${o.d}${o.tr && typeof GEFM !== 'undefined' && GEFM[c] ? `, Treue ${o.tr > 0 ? '+' : '−'}${Math.abs(o.tr)}` : ''}</small></button>`)
    .join('')}</div></div>`;
}
regAct({
  ngWahl: v => {
    const A = S.ngA;
    if (!A || A.done) return;
    const o = NGS[A.k].o[+v];
    if (!o) return;
    const f = [...o.go(A.c), ngTreue(A.c, o.tr || 0)].map(x => (typeof x === 'string' ? x.replace(/<[^>]+>/g, '') : ''));
    A.done = { a: o.n, f };
    if (typeof chronAdd === 'function') chronAdd('evt', `Am Feuer ${typeof HERO !== 'undefined' && HERO[A.c] ? prName('mit', ngName(A.c)) : prCh('mit', A.c)}: ${o.n.replace(/[„“"]/g, '')}`);
  },
  ngZu: () => (S.ngA = null)
});
hookOn('render', () => {
  if (typeof document === 'undefined' || !$('talkM')) return;
  const on = !!(S && S.ngA && S.phase === 'route');
  $('talkM').innerHTML = on ? ngHTML() : '';
  $('talkM').classList.toggle('on', on);
});
