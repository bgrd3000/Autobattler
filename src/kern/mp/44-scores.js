/* Autobattler · Bestenliste: Score je Schlacht und Feldzug, gespeichert auf dem Server (/api/scores).
   Seit 0.20 nur noch eine Liste (Endlos, nb = 0); gewertet wird der Score geteilt durch die Zahl der Leben. */
const NAMEMAX = 20; /* wie ARMYMAX (30-state.js) */
/* Ergebnis eines Feldzugs für die Bestenliste */
const runRes = () => {
  const t = (S && S.tab && S.tab['']) || { w: 0, l: 0 },
    lv = endless() ? lives() : 1;
  return { w: t.w, d: 0, l: t.l, won: !!S.won, sc: Math.round(runScore() / lv), tot: runScore(), lv, n: (S.cfg && S.cfg.n) || 5, bs: bestBattle(), ...(typeof chronTitle === 'function' && !S.mp ? { ti: chronTitle() } : {}), ...(typeof trCode === 'function' && !S.mp ? { tr: trCode() } : {}), ...(typeof kompOn === 'function' && kompOn() ? { ko: kompStufe() } : {}) };
};
/* Score einer Schlacht: Sieg, wie deutlich (Verluste, Schadenstausch), wie entschieden (Lager gefallen, Armee gebrochen,
   knapp), wie schnell, und gegen welche Übermacht. Absichtlich nicht ganz durchschaubar, aber nachvollziehbar gerechnet. */
const SCW = { win: 100, loss: 12, dom: 60, ex: 22, camp: 20, brk: 12, close: -12, fast: 25, fastT: 150 };
/* Stärke einer Seite zu Beginn der Schlacht (Bericht r.rep): Figuren × (Stufe + 1); auch für die Trophäen (33-trophaeen.js) */
const repStr = (R, s) => R.filter(o => o.side === s).reduce((a, o) => a + o.n0 * (((U[o.t] && U[o.t].tier) || 1) + 1), 0) || 1;
function battleScore(r) {
  const R = r.rep || [],
    side = s => R.filter(o => o.side === s),
    str = s => repStr(R, s),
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
const SCN = [0, 0, 0.8, 0.88, 0.94, 1]; /* mehr als 5 Heere: ×1 */
const runScore = () => {
  const b = Object.values((S && S.scB) || {}).reduce((a, v) => a + v, 0),
    n = (S.cfg && S.cfg.n) || 5;
  return Math.round(b * (S.won ? 1.15 : 1) * (SCN[n] || 1));
};
/* beste einzelne Schlacht des Feldzugs (für die Statistik der Bestenliste) */
const bestBattle = () => Math.max(0, ...Object.values((S && S.scB) || {}));
const LB = { list: null, stats: null, err: '', sent: false, busy: false, mine: null };
/* Antwort des Servers: { list, stats } – ältere Server liefern nur die Liste */
const lbTake = j => {
  LB.list = Array.isArray(j) ? j : j.list || [];
  LB.stats = Array.isArray(j) ? null : j.stats || null;
};
/* die eine Liste: Endlos (nb = 0); die alten Listen für 4–12 Schlachten bleiben auf dem Server, werden aber nicht gezeigt */
const lbNb = () => 0;
const lbName = () => {
  try {
    return localStorage.getItem('kampagne.name') || '';
  } catch (e) {
    return '';
  }
};
async function lbLoad() {
  try {
    const r = await fetch('api/scores?stats=1&nb=' + lbNb());
    if (!r.ok) throw new Error(r.status);
    lbTake(await r.json());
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
      body: JSON.stringify({ name, fac: S.fac, nb: 0, ...runRes() })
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
    lbTake(j);
    LB.mine = j.id;
    LB.sent = true;
    LB.err = '';
  } catch (e) {
    LB.err = 'Eintragen hat nicht geklappt. Nur in der Online-Version möglich.';
  }
  LB.busy = false;
  render();
}
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function lbTable() {
  if (LB.err) return `<p class="note">${LB.err}</p>`;
  return lbStats() + lbRows();
}
/* Datum eines Eintrags kurz (Tag.Monat.) */
const lbDate = t => {
  const d = new Date(t || 0);
  return t ? `${d.getDate()}.${d.getMonth() + 1}.` : '';
};
/* Trophäen eines Eintrags (33-trophaeen.js): als Trophäenberg (44-trophaeen-berg.js), sonst als Zeichen-Leiste */
const lbTroph = x =>
  !x.tr ? '' : typeof trBerg === 'function' ? trBerg(x.tr, x.id) : typeof trLeiste === 'function' ? trLeiste(x.tr) : '';
/* Liste: Platz, Name mit Volk und Kennzahlen, Score; die besten Drei mit Rahmen (Gold, Silber, Bronze) */
function lbRows() {
  if (!LB.list) return '<p class="note">Lädt …</p>';
  if (!LB.list.length) return '<p class="note">Noch keine Einträge – sei der Erste.</p>';
  return `<ol class="lbl">${LB.list
    .map((x, i) => {
      const sc = x.sc ?? x.pts,
        info = [
          FAC[x.fac] ? FAC[x.fac].n : '',
          `${x.n || 5} Heere`,
          `${x.lv || 3} Leben`,
          Number.isInteger(x.ko) && x.ko > 0 ? `Kompanie ${x.ko}` : '' /* Stufe der Kompanie (33-kompanie.js) */,
          lbDate(x.t)
        ].filter(Boolean),
        kz = [
          `${x.w + x.l} Schlachten, ${x.w}–${x.l}`,
          `Ø ${Math.round((sc * (x.lv || 3)) / (x.w + x.l || 1))} je Schlacht`,
          Number.isInteger(x.bs) && x.bs > 0 ? `beste ${x.bs}` : ''
        ].filter(Boolean);
      return `<li class="lbr${i < 3 ? ' top' + (i + 1) : ''}${x.id === LB.mine ? ' me' : ''}"><span class="lbp">${i + 1}</span><span class="lbn"><b>${esc(x.name)}</b>${x.ti ? `<small class="lbti">„${esc(x.ti)}“</small>` : ''}<small>${info.join(' · ')}</small><small>${kz.join(' · ')}</small></span><span class="lbs">${sc}</span>${lbTroph(x)}</li>`;
    })
    .join('')}</ol>`;
}
/* Statistik über alle gespeicherten Feldzüge (vom Server gerechnet) */
function lbStats() {
  const s = LB.stats;
  if (!s || !s.n) return '';
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0),
    tile = (v, t) => `<div class="lbk"><b>${v}</b><small>${t}</small></div>`,
    fr = FK.filter(f => s.fac[f] && s.fac[f].n).sort((a, b) => s.fac[b].avg - s.fac[a].avg);
  return `<div class="lbst">${tile(s.n, 'Feldzüge')}${tile(s.avg, 'Ø Score')}${tile(Math.round((s.w + s.l) / s.n), 'Ø Schlachten')}${tile(pct(s.w, s.w + s.l) + ' %', 'Schlachten gewonnen')}${s.bs ? tile(s.bs, 'beste Schlacht') : ''}</div>${
    fr.length
      ? `<table class="lbv"><tr><th>Volk</th><th>Feldzüge</th><th>Ø Score</th><th>Bester</th></tr>${fr
          .map(f => {
            const v = s.fac[f];
            return `<tr><td>${FAC[f].n}</td><td>${v.n}</td><td>${v.avg}</td><td>${v.best}</td></tr>`;
          })
          .join('')}</table>`
      : ''
  }`;
}
const lbRule = () =>
  'Der Score wertet jede Schlacht: den Sieg, wie deutlich und wie schnell er errungen wurde, das Kräfteverhältnis. Genauer verraten die Chronisten es nicht. In die Liste geht der Score des ganzen Feldzugs geteilt durch die Zahl der Leben – wer mit einem Leben spielt, wagt mehr.';
/* am Ende des Feldzugs: Ergebnis, Eintragen, Liste */
function lbOver() {
  const r = runRes();
  /* Chronik des Feldzugs (33-chronik.js) und Trophäensaal (33-trophaeen.js) vor der Bestenliste */
  return `${typeof chronHTML === 'function' ? chronHTML() : ''}${typeof trSaalHTML === 'function' ? trSaalHTML() : ''}<h3 class="sbh">Bestenliste</h3><p>${esc(S.army || 'Dein Heer')} – Score: <b>${r.sc}</b> (${r.tot} in ${r.w + r.l} Schlachten${r.lv > 1 ? ` ÷ ${r.lv} Leben` : ', ein Leben'}; ${r.w} Siege, ${r.l} Niederlagen${r.won ? ', Feldzug gewonnen' : ''}).</p>`;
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
