/* Autobattler · Spieloptionen vor dem Einzelspiel: Name deines Heeres, Zahl der Heere und Schlachten, Völker im Spiel
   und das Volk jedes KI-Heeres (oder Zufall; ein Volk darf mehrfach antreten). Gespeichert in localStorage (cfgStore). */
const SETUP = { c: null, from: '' },
  SETNB = [4, 6, 8, 10, 12, 0] /* 0 = Endlos */,
  SETN = Array.from({ length: NMAX - 1 }, (_, i) => i + 2);
/* öffnen: vom Startbildschirm (from '') oder aus der Volkswahl im laufenden Spiel (from 'game') */
function setupOpen(from) {
  SETUP.from = from || '';
  SETUP.c = cfgLoad();
  startShow('setup');
}
/* Gegner kurz zusammengefasst: „2× Orks, 1× Zufall“ */
function seatSum(c) {
  const n = {};
  for (let i = 0; i < c.n - 1; i++) {
    const k = c.facs.includes(c.seat[i]) ? FAC[c.seat[i]].n : 'Zufall';
    n[k] = (n[k] || 0) + 1;
  }
  return Object.entries(n)
    .map(([k, v]) => `${v}× ${k}`)
    .join(', ');
}
function setupPage() {
  const c = SETUP.c || (SETUP.c = cfgLoad()),
    chips = (a, vals, on, lbl) =>
      vals.map(v => `<button class="fch${on(v) ? ' on' : ''}" data-a="${a}" data-v="${v}">${lbl ? lbl(v) : v}</button>`).join(''),
    row = (l, inner) => `<div class="cfgr"><span class="lbl">${l}</span>${inner}</div>`,
    opts = cur =>
      `<option value="">Zufall</option>` +
      c.facs.map(f => `<option value="${f}"${cur === f ? ' selected' : ''}>${FAC[f].n}</option>`).join(''),
    seats = Array.from(
      { length: c.n - 1 },
      (_, i) =>
        `<label class="sus"><span>Gegner ${i + 1}</span><select data-su="${i}">${opts(c.facs.includes(c.seat[i]) ? c.seat[i] : '')}</select></label>`
    ).join('');
  return `<div class="stbox setup"><div class="menuh"><b>Spieloptionen</b><button class="btn" data-a="suBack">Zurück</button></div>
    <div class="panel">
      <label class="suname"><span class="lbl">Name deines Heeres</span><input id="armyN" maxlength="${ARMYMAX}" value="${esc(c.army)}" placeholder="z. B. Die Eisernen Wölfe" autocomplete="off" enterkeyhint="done" /></label>
      ${row('Heere', chips('suN', SETN, v => v === c.n))}
      ${row('Schlachten', chips('suB', SETNB, v => v === c.nb, v => (v ? v : '∞ Endlos')))}
      ${row('Völker', chips('suF', FK, v => c.facs.includes(v), v => FAC[v].n))}
      <div class="suseats">${seats}</div>
    </div>
    <button class="btn main stbig" data-a="suGo">Weiter: Volk wählen<small>${c.n} Heere · ${nbTxt(c.nb)}${c.nb ? '' : ` (${LIVES} Leben)`} · Gegner: ${seatSum(c)}</small></button></div>`;
}
/* Eingaben ohne Neuzeichnen übernehmen: so bleibt die Handy-Tastatur offen */
if (typeof document !== 'undefined') {
  document.addEventListener('input', e => {
    if (e.target && e.target.id === 'armyN' && SETUP.c) SETUP.c.army = e.target.value;
  });
  document.addEventListener('change', e => {
    const i = e.target && e.target.dataset && e.target.dataset.su;
    if (i === undefined || !SETUP.c) return;
    SETUP.c.seat[+i] = e.target.value;
    startRender();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target && e.target.id === 'armyN') e.target.blur();
  });
}
const SETUPA = {
  suOpen: () => {
    document.body.classList.remove('menuOn');
    setupOpen('game');
  },
  suBack: () => {
    SETUP.c = null;
    startShow(SETUP.from === 'game' ? '' : 'mode');
  },
  suN: v => {
    SETUP.c.n = +v;
    startRender();
  },
  suB: v => {
    SETUP.c.nb = +v;
    startRender();
  },
  /* Volk an- oder abwählen; mindestens eines bleibt. Abgewählte Völker verschwinden auch von den Gegnerplätzen */
  suF: v => {
    const c = SETUP.c,
      f = c.facs.includes(v) ? c.facs.filter(x => x !== v) : FK.filter(x => x === v || c.facs.includes(x));
    if (!f.length) return;
    c.facs = f;
    c.seat = c.seat.map(k => (f.includes(k) ? k : ''));
    startRender();
  },
  suGo: () => {
    const c = SETUP.c;
    c.army = armyName(c.army);
    c.seat = c.seat.slice(0, c.n - 1);
    cfgStore(c);
    SETUP.c = null;
    newRun();
    START.v = '';
    startRender();
  }
};
regAct(SETUPA);
