/* Autobattler · Startbildschirm: Titel mit Hauptmenü (Fortsetzen / Einzelspiel / Tutorial / Mehrspieler / Bestenliste); Änderungsliste; Feldzug beenden */
const START = { v: 'title' }; /* title | mode | setup (47-setup.js) | log | lb | quit | '' (im Spiel) */
/* Startbildschirm: Titel und Hauptmenü auf einer Seite über dem gezeichneten Heerlager (47-start-bg.js) */
const startHome = () => `<div class="sth">
    <header class="sth-title"><h1>Die Kampagne</h1><p>${['Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn'][FK.length - 5] || FK.length} Völker · ein Feldzug</p></header>
    <nav class="sth-menu">
      ${startCont()}
      <button class="btn ${saveInfo() ? '' : 'main '}stbig" data-a="stSP">⚔ ${saveInfo() ? 'Neuer Feldzug' : 'Einzelspiel'}<small>${saveInfo() ? 'Ersetzt den gespeicherten, sobald du ein Volk wählst' : 'Gegen KI-Heere, Feldzug selbst einrichten'}</small></button>
      ${typeof tutStartBtn === 'function' ? tutStartBtn() : ''}
      <div class="sth-row">
        <button class="btn stbig" data-a="stMP">Mehrspieler<small>Jeder spielt, wann er Zeit hat</small></button>
        <button class="btn stbig" data-a="stLB">Bestenliste<small>Die besten Feldzüge</small></button>
      </div>
    </nav>
    <div class="stfoot in"><button class="btn sm" data-a="stLog">Was ist neu?</button><span class="ver">Version ${VERSION}</span>${skinFoot()}</div>
  </div>`;
const startTitle = startHome,
  startMode = startHome;
/* gespeicherter Einzelspiel-Feldzug: Volk, Schlacht, Bilanz und wann zuletzt gespielt */
function startCont() {
  const d = saveInfo();
  if (!d) return '';
  const o = d.S,
    t = (o.tab && o.tab['']) || { w: 0, l: 0 },
    nb = o.cfg && o.cfg.nb === 0 ? 0 : (o.cfg && o.cfg.nb) || 8,
    when = new Date(d.at).toLocaleString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<button class="btn main stbig" data-a="stCont">▶ Feldzug fortsetzen<small><i>${o.army ? esc(o.army) + ' · ' : ''}${FAC[o.fac] ? FAC[o.fac].n : ''}</i><i>Schlacht ${nb ? `${o.round}/${nb}` : `${o.round} · Leben ${((o.cfg && o.cfg.lives) || 3) - t.l}/${(o.cfg && o.cfg.lives) || 3}`} · ${t.w} S · ${t.l} N · ${when}</i></small></button>`;
}
const startLog = () =>
  `<div class="stbox"><div class="menuh"><b>Was ist neu?</b><button class="btn" data-a="stBack">Zurück</button></div>${changeList().map(
    c =>
      `<div class="panel"><h2>Version ${c.v}${c.v === VERSION ? ' <span class="note">aktuell</span>' : ''}</h2><ul class="clog">${c.t.map(x => `<li>${x}</li>`).join('')}</ul></div>`
  ).join('')}</div>`;
const startLB = () =>
  `<div class="stbox"><div class="menuh"><b>Bestenliste</b><button class="btn" data-a="stBack">Zurück</button></div><div class="panel">${lbTable()}</div></div>`;
function startQuit() {
  const v = S.mp && MP.view,
    host = v && v.me === 0;
  const txt = !S.mp
    ? 'Der laufende Feldzug und sein Spielstand gehen verloren; er zählt nicht für die Bestenliste.'
    : host
      ? 'Du hast das Spiel angelegt: Es endet für alle Mitspieler. Es gilt der aktuelle Stand der Rangliste.'
      : 'Du steigst aus. Dein Platz wird ein KI-Heer, damit die anderen weiterspielen können. Zurück kannst du nicht.';
  return `<div class="stbox"><h1>${S.mp ? (host ? 'Feldzug für alle beenden?' : 'Feldzug verlassen?') : 'Feldzug beenden?'}</h1>
    <p class="note">${txt}</p>
    <button class="btn main stbig" data-a="stEnd">${S.mp && !host ? 'Aussteigen' : 'Beenden'}</button>
    <button class="btn stbig" data-a="stCancel">Weiterspielen</button></div>`;
}
function startRender() {
  if (typeof armSync === 'function') armSync();
  const el = $('startP');
  if (!el || !document.body) return;
  document.body.classList.toggle('startOn', !!START.v);
  const f = { title: startTitle, mode: startMode, setup: setupPage, log: startLog, lb: startLB, quit: startQuit }[START.v];
  /* Inhalt in eigener Ebene, damit der Hintergrund beim Neuzeichnen weiterläuft */
  let c = el.querySelector(':scope > .stc');
  if (!c) {
    el.innerHTML = '<div class="stc"></div>';
    c = el.firstChild;
  }
  /* Nur bei geändertem Inhalt neu setzen: sonst laufen die Einblend-Animationen (sthIn) ein zweites Mal */
  const h = f ? f() : '';
  if (c._html !== h) c.innerHTML = c._html = h;
  if (typeof sbgStart === 'function') f ? sbgStart(el) : sbgStop();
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
  stCont: () => {
    if (loadRun()) {
      START.v = '';
      startRender();
    } else startShow('mode');
  },
  /* Einzelspiel: erst die Spieloptionen (47-setup.js), dann die Volkswahl */
  stSP: () => setupOpen(),
  /* sofort mit den gemerkten Optionen beginnen (Tutorial) */
  stRun: () => {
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
    } else {
      dropSave();
      newRun();
    }
    startShow('mode');
  }
};
regAct(STARTA);
/* Später geladene Teile (Tutorial-Knopf) erscheinen erst nach dem Laden: dann das Menü einmal neu zeichnen (startRender lässt es stehen, wenn sich nichts geändert hat) */
if (typeof addEventListener === 'function') addEventListener('load', () => (START.v === 'title' || START.v === 'mode') && startRender());
