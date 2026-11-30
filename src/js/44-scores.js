/* Autobattler · Bestenliste: Score je Schlacht und Feldzug, eine Liste je Feldzuglänge, gespeichert auf dem Server (/api/scores) */
const NAMEMAX = 20; /* wie ARMYMAX (30-state.js) */
/* Ergebnis eines Feldzugs für die Bestenliste */
const runRes = () => {
  const t = (S && S.tab && S.tab['']) || { w: 0, l: 0 };
  return { w: t.w, d: 0, l: t.l, won: !!S.won, sc: runScore(), n: (S.cfg && S.cfg.n) || 5 };
};
/* Score einer Schlacht: Sieg, wie deutlich (Verluste, Schadenstausch), wie entschieden (Lager gefallen, Armee gebrochen,
   knapp), wie schnell, und gegen welche Übermacht. Absichtlich nicht ganz durchschaubar, aber nachvollziehbar gerechnet. */
const SCW = { win: 100, loss: 12, dom: 60, ex: 22, camp: 20, brk: 12, close: -12, fast: 25, fastT: 150 };
function battleScore(r) {
  const R = r.rep || [],
    side = s => R.filter(o => o.side === s),
    str = s => side(s).reduce((a, o) => a + o.n0 * (((U[o.t] && U[o.t].tier) || 1) + 1), 0) || 1,
    left = s => side(s).reduce((a, o) => a + o.n * (((U[o.t] && U[o.t].tier) || 1) + 1), 0),
    dd = s => side(s).reduce((a, o) => a + (o.dd || 0), 0),
    win = r.out === 'win',
    keep = left(0) / str(0),
    hurt = 1 - left(1) / str(1),
    x = Math.log2(Math.max(1, dd(0)) / Math.max(1, dd(1))),
    t = r.frames && r.frames.length ? r.frames[r.frames.length - 1].t : SCW.fastT,
    odds = Math.max(0.7, Math.min(1.5, Math.sqrt(str(1) / str(0))));
  let v = win ? SCW.win + SCW.dom * keep : SCW.loss + SCW.dom * 0.5 * hurt;
  v += SCW.ex * Math.max(-2, Math.min(2, x));
  if (win) {
    if (r.kd === 1) v += SCW.camp;
    if (r.brk === 1) v += SCW.brk;
    if (r.tb) v += SCW.close;
    v += SCW.fast * Math.max(0, 1 - t / SCW.fastT);
  }
  return Math.max(0, Math.round(v * odds));
}
/* Feldzug: Summe der Schlachten, Bonus für den Gesamtsieg, weniger Gegner zählen weniger */
const SCN = [0, 0, 0.8, 0.88, 0.94, 1];
const runScore = () => {
  const b = Object.values((S && S.scB) || {}).reduce((a, v) => a + v, 0),
    n = (S.cfg && S.cfg.n) || 5;
  return Math.round(b * (S.won ? 1.15 : 1) * (SCN[n] || 1));
};
const LB = { list: null, err: '', sent: false, busy: false, mine: null, nb: 0 };
const LBNB = [4, 6, 8, 10, 12],
  lbNb = () => LB.nb || (S ? NB() : 8);
const lbName = () => {
  try {
    return localStorage.getItem('kampagne.name') || '';
  } catch (e) {
    return '';
  }
};
async function lbLoad() {
  try {
    const r = await fetch('api/scores?nb=' + lbNb());
    if (!r.ok) throw new Error(r.status);
    LB.list = await r.json();
    LB.err = '';
  } catch (e) {
    LB.err = 'Die Bestenliste gibt es nur in der Online-Version.';
  }
  render();
}
async function lbSend() {
  const el = document.getElementById('lbn'),
    name = ((el && el.value) || '').trim().slice(0, NAMEMAX);
  if (!name || LB.sent || LB.busy || S.phase !== 'over') return;
  try {
    localStorage.setItem('kampagne.name', name);
  } catch (e) {
    /* privater Modus: Name gilt nur bis zum Neuladen */
  }
  LB.busy = true;
  try {
    const r = await fetch('api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, fac: S.fac, nb: NB(), ...runRes() })
    });
    if (!r.ok) {
      LB.err =
        r.status === 429
          ? 'Gerade wurde von hier schon eingetragen – bitte ein paar Sekunden warten und nochmal tippen.'
          : 'Der Eintrag wurde abgelehnt.';
      LB.busy = false;
      return render();
    }
    const j = await r.json();
    LB.list = j.list;
    LB.mine = j.id;
    LB.nb = j.nb || NB();
    LB.sent = true;
    LB.err = '';
  } catch (e) {
    LB.err = 'Eintragen hat nicht geklappt. Nur in der Online-Version möglich.';
  }
  LB.busy = false;
  render();
}
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/* Auswahl der Feldzuglänge über der Liste */
const lbTabs = () =>
  `<div class="lbtabs"><span class="note">Schlachten:</span>${LBNB.map(
    n => `<button class="fch${n === lbNb() ? ' on' : ''}" data-a="lbNb" data-v="${n}">${n}</button>`
  ).join('')}</div>`;
function lbTable() {
  if (LB.err) return `<p class="note">${LB.err}</p>`;
  return lbTabs() + lbRows();
}
function lbRows() {
  if (!LB.list) return '<p class="note">Lädt …</p>';
  if (!LB.list.length) return '<p class="note">Noch keine Einträge – sei der Erste.</p>';
  return `<table class="rept rank"><tr><th>#</th><th>Name</th><th>S</th><th>N</th><th>Score</th></tr>${LB.list
    .map(
      (x, i) =>
        `<tr${x.id === LB.mine ? ' class="me"' : ''}><td>${i + 1}</td><td>${esc(x.name)} <small>${FAC[x.fac] ? FAC[x.fac].n : ''}${x.won ? ' · Feldzug gewonnen' : ''}</small></td><td>${x.w}</td><td>${x.l}</td><td><b>${x.sc ?? x.pts}</b></td></tr>`
    )
    .join('')}</table>`;
}
const lbRule = () =>
  'Der Score wertet jede Schlacht: den Sieg, wie deutlich und wie schnell er errungen wurde, das Kräfteverhältnis – und am Ende den Feldzug. Genauer verraten die Chronisten es nicht. Jede Feldzuglänge hat eine eigene Liste.';
/* am Ende des Feldzugs: Ergebnis, Eintragen, Liste */
function lbOver() {
  const r = runRes();
  return `<h3 class="sbh">Bestenliste</h3><p>${esc(S.army || 'Dein Heer')} – Score: <b>${r.sc}</b> (${r.w} Siege, ${r.l} Niederlagen in ${NB()} Schlachten${r.won ? ', Feldzug gewonnen' : ''}).</p>`;
}
/* Eingabefeld und Liste stehen außerhalb des neu gezeichneten Bereichs: Das Feld wird nie ersetzt,
   so bleibt die Handy-Tastatur offen, egal was gerade neu gezeichnet wird. */
hookOn('render', () => lbSync());
function lbSync() {
  const box = $('lbBox'),
    list = $('lbList'),
    inp = $('lbn');
  if (!box || !list || !inp) return;
  const on = S.phase === 'over';
  box.hidden = !on || LB.sent;
  if (on && !LB.sent && document.activeElement !== inp && !inp.value) inp.value = LB.draft ?? ((S && S.army) || lbName());
  inp.maxLength = NAMEMAX;
  const html = on
    ? `${LB.sent ? '<p class="note">Eingetragen.</p>' : ''}${lbTable()}<p class="note">${lbRule()}</p>`
    : '';
  if (list.innerHTML !== html) list.innerHTML = html;
}
/* Seitenleiste: Bestenliste zum Aufklappen */
const lbSide = () =>
  lbTable() + `<p class="note">${lbRule()} Eintragen kannst du am Ende eines Feldzugs.</p>`;
