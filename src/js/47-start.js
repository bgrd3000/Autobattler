/* Autobattler · Startbildschirm: Titel (wegklicken) → Einzelspiel / Mehrspieler / Bestenliste; Änderungsliste; Feldzug beenden */
const START = { v: 'title' }; /* title | mode | log | lb | quit | '' (im Spiel) */
const startTitle = () => `<div class="stt" data-a="stGo">
    <div class="stmid"><h1>Die Kampagne</h1><div class="stfac">${FK.map(f => `<span>${facEmblem(f)}<small>${FAC[f].n}</small></span>`).join('')}</div><p class="sttap">Zum Fortfahren tippen</p></div>
    <div class="stfoot"><button class="btn sm" data-a="stLog">Was ist neu?</button><span class="ver">Version ${VERSION}</span></div></div>`;
const startMode = () => `<div class="stbox"><h1>Die Kampagne</h1>
    <button class="btn main stbig" data-a="stSP">⚔ Einzelspiel<small>Gegen KI-Heere, Feldzug selbst einrichten</small></button>
    ${typeof tutStartBtn === 'function' ? tutStartBtn() : ''}
    <button class="btn stbig" data-a="stMP">👥 Mehrspieler<small>Mit Freunden, jeder spielt, wann er Zeit hat</small></button>
    <button class="btn stbig" data-a="stLB">🏆 Bestenliste</button>
    <div class="stfoot in"><button class="btn sm" data-a="stLog">Was ist neu?</button><span class="ver">Version ${VERSION}</span></div></div>`;
const startLog = () =>
  `<div class="stbox"><div class="menuh"><b>Was ist neu?</b><button class="btn" data-a="stBack">Zurück</button></div>${CHANGES.map(
    c =>
      `<div class="panel"><h2>Version ${c.v}${c.v === VERSION ? ' <span class="note">aktuell</span>' : ''}</h2><ul class="clog">${c.t.map(x => `<li>${x}</li>`).join('')}</ul></div>`
  ).join('')}</div>`;
const startLB = () =>
  `<div class="stbox"><div class="menuh"><b>Bestenliste</b><button class="btn" data-a="stBack">Zurück</button></div><div class="panel">${lbTable()}</div></div>`;
function startQuit() {
  const v = S.mp && MP.view,
    host = v && v.me === 0;
  const txt = !S.mp
    ? 'Der laufende Feldzug geht verloren und zählt nicht für die Bestenliste.'
    : host
      ? 'Du hast das Spiel angelegt: Es endet für alle Mitspieler. Es gilt der aktuelle Stand der Rangliste.'
      : 'Du steigst aus. Dein Platz wird ein KI-Heer, damit die anderen weiterspielen können. Zurück kannst du nicht.';
  return `<div class="stbox"><h1>${S.mp ? (host ? 'Feldzug für alle beenden?' : 'Feldzug verlassen?') : 'Feldzug beenden?'}</h1>
    <p class="note">${txt}</p>
    <button class="btn main stbig" data-a="stEnd">${S.mp && !host ? 'Aussteigen' : 'Beenden'}</button>
    <button class="btn stbig" data-a="stCancel">Weiterspielen</button></div>`;
}
function startRender() {
  const el = $('startP');
  if (!el || !document.body) return;
  document.body.classList.toggle('startOn', !!START.v);
  const f = { title: startTitle, mode: startMode, log: startLog, lb: startLB, quit: startQuit }[START.v];
  el.innerHTML = f ? f() : '';
}
const startShow = v => {
  START.v = v;
  startRender();
};
const STARTA = {
  stGo: () => startShow('mode'),
  stLog: () => {
    START.from = START.v;
    startShow('log');
  },
  stBack: () => startShow(START.from && START.from !== 'log' && START.from !== 'lb' ? START.from : 'mode'),
  stSP: () => {
    newRun();
    START.v = '';
    startRender();
  },

  stMP: () => {
    START.v = '';
    START.lobby = true; /* Lobby schließen führt zurück hierher */
    startRender();
    MPA.mpLobby();
  },
  stLB: () => {
    START.from = 'mode';
    LB.list = null;
    startShow('lb');
    lbLoad().then(() => START.v === 'lb' && startRender());
  },
  stQuit: () => {
    document.body.classList.remove('menuOn');
    START.from = '';
    startShow('quit');
  },
  stCancel: () => {
    START.v = '';
    startRender();
  },
  stEnd: async () => {
    if (S.mp && MP.id) {
      try {
        await mpApi(`g/${MP.id}/leave`, { t: MP.t });
      } catch (e) {
        /* offline: trotzdem lokal verlassen */
      }
      mpForget(MP.id);
      mpLeave();
    } else newRun();
    startShow('mode');
  }
};
regAct(STARTA);
