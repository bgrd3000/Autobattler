/* Autobattler · Mehrspieler im Browser: Lobby, Abgleich mit dem Server, Warten.
   Ablauf wie in der Terraforming-Mars-App: ein Spiel anlegen, jeder bekommt einen eigenen Link,
   gespielt wird asynchron. Der Browser spielt wie im Einzelspiel; der Server verteilt die Draft-Packs,
   rechnet die Schlachten und führt die Rangliste. S.mp = { id, t, seat, r (Runde begonnen), res (Ergebnis übernommen) } */
const MPK = 'kampagne.mp',
  MPN = 'kampagne.name';
const MP = { id: '', t: '', v: -1, view: null, busy: false };
const LOB = { open: false, list: null, err: '', wait: null, inv: '', busy: false };
let mpTimer = 0,
  mpSaveT = 0;
const ls = {
  get: (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch (e) {
      return d;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      /* privater Modus: nichts merken */
    }
  }
};
const mpMine = () => ls.get(MPK, []);
const mpForget = id =>
  ls.set(
    MPK,
    mpMine().filter(x => x.id !== id)
  );
function mpRemember(id, t, game) {
  const L = mpMine().filter(x => x.id !== id);
  L.unshift({ id, t, game: game || '' });
  ls.set(MPK, L.slice(0, 20));
}
const mpLink = (id, t) => location.origin + location.pathname + '?g=' + id + (t ? '&t=' + t : '');
async function mpApi(p, body) {
  let r;
  try {
    r = await fetch(
      '/api/mp/' + p,
      body
        ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
        : {}
    );
  } catch (e) {
    throw new Error('Keine Verbindung zum Spiel-Server.');
  }
  const d = await r.json().catch(() => null);
  if (!d) throw new Error('Mehrspieler braucht den Spiel-Server (die veröffentlichte Version des Spiels).');
  if (!r.ok) throw new Error(d.error || 'Fehler ' + r.status);
  return d;
}
/* Volkswahl: wer hat dieses Volk schon? */
const mpTaken = f => {
  if (!S || !S.mp || !MP.view) return '';
  if (MP.view.facs && !MP.view.facs.includes(f)) return 'nicht dabei';
  const x = MP.view.seats.find((o, i) => o.fac === f && o.k === 'h' && i !== MP.view.me);
  return x ? x.name : '';
};
const mpSeatN = i => (MP.view && MP.view.seats[i] ? MP.view.seats[i].name : '?');
const mpHuman = i => MP.view && MP.view.seats[i] && MP.view.seats[i].k === 'h';

/* ---------- Abgleich ---------- */
function mpPoll(on) {
  clearInterval(mpTimer);
  if (on) mpTimer = setInterval(mpTick, 3500);
}
async function mpTick() {
  if (!MP.id || MP.busy || document.visibilityState === 'hidden') return;
  try {
    const v = await mpApi(`g/${MP.id}?t=${MP.t}`);
    if (v.v === MP.v) return;
    if (LOB.wait && v.status === 'lobby') {
      LOB.wait = v;
      MP.v = v.v;
      lobbyRender();
      return;
    }
    if (LOB.wait && v.status !== 'lobby') return mpEnter(MP.id, MP.t);
    if (S.mp) {
      mpSync(v);
      render();
    }
  } catch (e) {
    /* Netz weg: beim nächsten Mal wieder */
  }
}
/* Spielstand auf dem Server sichern (ohne Schlachtbilder), damit es auf jedem Gerät weitergeht */
function mpSave(now) {
  if (!S || !S.mp) return;
  clearTimeout(mpSaveT);
  const go = () =>
    mpApi(`g/${S.mp.id}/save`, {
      t: S.mp.t,
      S: JSON.parse(
        JSON.stringify(S, (k, v) => (k === 'frames' || k === 'res' || k === 'bmods' ? undefined : v))
      )
    }).catch(() => 0);
  if (now) go();
  else mpSaveT = setTimeout(go, 1200);
}
/* Rangliste vom Server: du = '', andere nach Namen */
function mpTab(v) {
  S.tab = {};
  v.seats.forEach((x, i) => (S.tab[i === v.me ? '' : x.name] = v.tab[i] || { w: 0, d: 0, l: 0 }));
  S.mpLog = (v.log || []).filter(l => l.a !== v.me && l.b !== v.me);
}
function mpSync(v) {
  MP.view = v;
  MP.v = v.v;
  if (!S.mp) return;
  S.cfg = { n: v.n || 5, nb: v.nbat ?? 8, lives: v.lives || 3, facs: v.facs || FK };
  mpTab(v);
  if (v.phase === 'fac') {
    S.step = 'fac';
    if (S.fac) {
      const w = v.seats.filter(x => x.k === 'h' && !x.fac).map(x => x.name);
      S.msg = `Du führst ${volkFall(S.fac, 'a')}. Warte auf die Volkswahl von ${w.join(', ')}.`;
    } else
      S.msg = 'Wähle dein Volk. Bereits gewählte Völker sind vergeben; freie Plätze übernehmen KI-Heere.';
    return;
  }
  if (!S.fac) {
    /* Volk wurde (z. B. auf einem anderen Gerät) schon gewählt */
    const f = v.seats[v.me].fac;
    if (f) {
      S.step = 'fac';
      setFac(f);
    }
  }
  if (S.phase === 'wait' && S.mp.wait === 'fight') {
    if (v.round > S.round || (v.pair && v.pair.done)) mpLoadRes(true);
    else
      S.msg = `Bereit. Warte ${v.pair ? prName('auf', mpSeatN(v.pair.foe), 'a') : 'auf die anderen'} – die Schlacht beginnt, sobald beide bereit sind.`;
    return;
  }
  const atEnd = S.phase === 'wait' || S.phase === 'route' || (S.mp.r || 0) === 0;
  if ((v.status === 'over' || mpOut(v)) && atEnd) return mpOver(v);
  if (v.round > (S.mp.r || 0) && atEnd && v.phase !== 'route') return mpRound(v);
  if (v.round !== S.round) {
    /* du schaust noch die letzte Schlacht: Routenwahl wartet */
    if (S.phase === 'route' || S.phase === 'wait') mpRouteView(v);
    return;
  }
  if (S.phase === 'build') {
    /* Spielstand war älter als der Server (z. B. anderes Gerät): Schlacht ist schon geschlagen */
    if (v.pair && v.pair.done && S.mp.res !== S.round) {
      S.phase = 'wait';
      S.mp.wait = 'fight';
      mpLoadRes(true);
      return;
    }
    if (!v.pair && v.phase === 'route') {
      S.phase = 'wait';
      S.mp.wait = 'route';
      return mpRouteView(v);
    }
    if (v.phase === 'draft') mpDraftView(v);
    else if (S.step === 'draft') {
      /* Draft am Tisch beendet */
      S.picks = 0;
      draftDone();
    }
    return;
  }
  if (S.phase === 'wait' || S.phase === 'route') mpRouteView(v);
}
/* endlos: dein Heer hat alle Leben verloren und den Feldzug verlassen (Runde des Ausscheidens) */
const mpOut = v => (v.seats[v.me] && v.seats[v.me].out) || 0;
function mpRouteView(v) {
  if (v.status === 'over' || mpOut(v)) {
    if (S.phase === 'wait') mpOver(v);
    return;
  }
  if (v.phase === 'route' && v.route && v.route.opts) {
    S.phase = 'route';
    S.ropts = v.route.opts;
    const nf = v.route.next ? v.route.next.foe : -1;
    S.msg = `Wähle das nächste Schlachtfeld${nf >= 0 ? ` – nächster Gegner: ${mpSeatN(nf)} · ${FAC[v.seats[nf].fac].n}` : ''}.`;
    return;
  }
  S.phase = 'wait';
  S.mp.wait = 'route';
  const w =
    v.phase === 'route'
      ? v.seats.filter(x => !x.route).map(x => x.name)
      : v.seats.filter((x, i) => x.k === 'h' && !x.ready && i !== v.rest).map(x => x.name);
  S.msg =
    v.phase === 'route' && v.route && v.route.next && v.route.next.chooser !== v.me
      ? `${mpSeatN(v.route.next.chooser)} wählt das Schlachtfeld für eure nächste Schlacht.`
      : `Warte auf ${w.join(', ') || 'die anderen'} – dann beginnt Schlacht ${v.round + 1}.`;
}
/* neue Runde: Gegner, Karte (beim Gast gedreht), Wetter vom Server; dann wie im Einzelspiel */
function mpRound(v) {
  clearInterval(timer);
  const p = v.pair;
  S.ai = v.seats
    .map((x, i) => ({ x, i }))
    .filter(o => o.i !== v.me)
    .map(({ x, i }) => ({
      n: x.name,
      fac: x.fac,
      seat: i,
      human: x.k === 'h',
      chr: [],
      col: {},
      stash: [],
      units: [],
      rels: [],
      rp: [],
      plan: '',
      army: null,
      king: null
    }));
  /* Generäle der Gegner bleiben über die Runden (Rede, Blutfehde; 46-mp-feld.js) */
  mpGenLoad();
  const foe = p ? S.ai.find(a => a.seat === p.foe) : null;
  if (foe && p.foeAI) Object.assign(foe, JSON.parse(JSON.stringify(p.foeAI)), { n: foe.n });
  S.mpFoe = foe || S.ai[0];
  S.mpWx = p ? p.wx : 'klar';
  S.round = v.round;
  S.map = p ? JSON.parse(JSON.stringify(p.map)) : mkMap(S.map ? S.map.i : 0);
  S.units.forEach(u => (u.pos = null));
  place(S.units.filter(isK), 0, S.map);
  S.mp.r = v.round;
  S.mp.rest = !p;
  S.mp.wait = '';
  startRound();
  S.msg =
    (p
      ? `Schlacht ${roundTxt()} ${kartBei(S.map)} ${prName('gegen', S.ename)}${foe && foe.human ? ' (Mensch)' : ''}. Wetter: ${WX[S.wx].n}.`
      : `Schlacht ${roundTxt()}: Du setzt diese Runde aus – du draftest und baust trotzdem.`) +
    (p && p.home === false
      ? ' Du spielst auswärts: dein Lager ist unten, die Karte ist für dich gedreht.'
      : '') +
    (S.msgHk || '');
  if (v.phase === 'draft') mpDraftView(v);
  mpSave(1);
}
function mpDraftView(v) {
  const d = v.dr;
  if (!d) return;
  S.dr.p = d.p;
  S.mp.pid = d.pack ? d.pack.id : 0;
  S.booster = d.pack ? d.pack.it : [];
  S.picks = DRP * DRS - (v.seats[v.me].picks || 0);
  if (!d.pack) {
    /* Packs kommen vom vorigen Platz, der noch im Feldzug ist */
    const A = v.seats.map((x, i) => i).filter(i => !v.seats[i].out),
      k = A.indexOf(v.me),
      from = A[(k - d.dir + A.length) % A.length];
    S.mp.from = mpSeatN(from) + (mpHuman(from) ? '' : ' (KI)');
    S.msg = `Warte auf das nächste Pack ${prName('von', mpSeatN(from))}${mpHuman(from) ? '' : ' (KI)'}.`;
  } else if (S.mp.auto) setTimeout(mpAuto, 30);
}
async function mpPick(i) {
  if (MP.busy || !S.booster[i]) return;
  MP.busy = true;
  try {
    const r = await mpApi(`g/${S.mp.id}/pick`, { t: S.mp.t, pid: S.mp.pid, i });
    take(r.it);
    S.pend = -1;
    S.msg = `Genommen: ${itName(r.it)}.`;
    mpSync(r.view);
  } catch (e) {
    S.msg = e.message;
  }
  MP.busy = false;
  render();
  mpSave(1);
}
/* „Rest automatisch“: nimmt aus jedem Pack, das ankommt, den besten Stein */
function mpAuto() {
  if (!S.mp || !S.mp.auto || MP.busy || !S.booster.length || S.picks <= 0) return;
  let bi = 0,
    bv = -1;
  S.booster.forEach((it, i) => {
    const v = itemVal(it, S.col, S.stash, S.fac);
    if (v > bv) {
      bv = v;
      bi = i;
    }
  });
  mpPick(bi);
}
async function mpFight() {
  /* nur aus der Bau-/Aufstellphase: ein doppelter Tipp auf „Schlacht“ oder ein Aufruf während Warten, Schlacht oder
     Ergebnis tut nichts – sonst antwortet der Server, wenn die Schlacht schon gerechnet ist, mit einem Fehler, und der
     Spieler fiel aus dem Ablauf (blieb hängen) */
  if (MP.busy || S.phase !== 'build') return;
  if (S.mp.rest) {
    S.phase = 'wait';
    S.mp.wait = 'route';
    S.msg = 'Du setzt diese Runde aus. Die nächste Runde beginnt, wenn die anderen gekämpft haben.';
    mpSave(1);
    return;
  }
  /* Heer samt Kampfwirkungen (u.xb), Wirkungen auf das KI-Heer und Wetterwunsch (46-mp-feld.js) */
  const A = mpSideOut(),
    X = mpFoeOut();
  S.phase = 'wait';
  S.mp.wait = 'fight';
  S.msg = 'Melde bereit …';
  MP.busy = true;
  render();
  try {
    const r = await mpApi(`g/${S.mp.id}/ready`, { t: S.mp.t, side: A, mods: S.map.mods, ...X });
    MP.busy = false;
    mpSync(r.view);
  } catch (e) {
    MP.busy = false;
    if (/schon bereit/.test(e.message)) S.msg = 'Bereit gemeldet – warte auf den Gegner.';
    /* die Schlacht ist auf dem Server schon gerechnet: im Wartezustand bleiben, der nächste Abgleich lädt das Ergebnis */
    else if (/keine Schlacht vorzubereiten/.test(e.message)) S.msg = 'Die Schlacht ist schon geschlagen – das Ergebnis wird geladen …';
    else {
      S.phase = 'build';
      S.mp.wait = '';
      S.msg = e.message;
    }
  }
  render();
  mpSave(1);
}
async function mpLoadRes(apply) {
  if (MP.busy || S.phase === 'battle' || S.phase === 'result') return;
  MP.busy = true;
  try {
    const d = await mpApi(`g/${S.mp.id}/res?t=${S.mp.t}`);
    MP.busy = false;
    if (d.round !== S.round) return;
    if (apply && S.mp.res !== S.round) {
      applyRes(d.r);
      S.mp.res = S.round;
    } else {
      S.frames = d.r.frames;
      S.res = d.r;
      S.bmods = d.r.all;
    }
    S.mp.wait = '';
    S.fi = apply ? 0 : S.frames.length - 1;
    S.selB = null;
    S.phase = apply ? 'battle' : 'result';
    clear();
    if (apply) play();
    mpSave(1);
  } catch (e) {
    MP.busy = false;
    S.msg = e.message;
  }
  render();
}
/* nach dem Ergebnis: Beute wie im Einzelspiel, dann Routenwahl oder Warten */
function mpNext() {
  S.phase = 'wait';
  S.mp.wait = 'route';
  if (MP.view) mpSync(MP.view);
  mpSave(1);
}
async function mpRoute(i) {
  if (MP.busy) return;
  MP.busy = true;
  try {
    const r = await mpApi(`g/${S.mp.id}/route`, { t: S.mp.t, i });
    MP.busy = false;
    S.phase = 'wait';
    S.mp.wait = 'route';
    mpSync(r.view);
  } catch (e) {
    MP.busy = false;
    S.msg = e.message;
  }
  render();
  mpSave(1);
}
function mpOver(v) {
  clearInterval(timer);
  mpTab(v);
  S.phase = 'over';
  const L = rankOrder(),
    pl = L.findIndex(x => x.n === '') + 1;
  S.won = !endless() && pl === 1;
  S.msg = mpOut(v)
    ? `<b>Ausgeschieden.</b> ${lives() === 1 ? 'Die erste Niederlage' : `${lives()} Niederlagen`} – dein Heer verlässt den Feldzug „${esc(v.name)}“ nach ${mpOut(v)} Schlachten. Platz ${pl} von ${L.length}.`
    : v.ended
      ? `<b>Feldzug beendet.</b> Der Gastgeber hat das Spiel nach Schlacht ${v.round} beendet. Dein Platz: ${pl} von ${L.length}.`
      : endless()
        ? v.seats.filter(x => !x.out).length === 1
          ? `<b>Sieg!</b> Dein Heer ist als letztes übrig – nach ${v.round} Schlachten. Dein Platz: ${pl} von ${L.length}.`
          : `<b>Feldzug beendet.</b> Kein Mensch ist mehr übrig – nach ${v.round} Schlachten. Dein Platz: ${pl} von ${L.length}.`
        : S.won
          ? `<b>Sieg!</b> Platz 1 nach ${NB()} Schlachten – dein Heer hat den Feldzug „${v.name}“ gewonnen.`
          : `<b>Feldzug beendet.</b> Platz ${pl} von ${L.length}. Sieger: ${L[0].n || 'du'}.`;
  mpPoll(false);
  mpSave(1);
}
async function mpFac(f) {
  if (MP.busy || S.fac) return;
  MP.busy = true;
  try {
    const r = await mpApi(`g/${S.mp.id}/fac`, { t: S.mp.t, fac: f });
    MP.busy = false;
    setFac(f);
    S.step = 'fac';
    mpSync(r.view);
  } catch (e) {
    MP.busy = false;
    S.msg = e.message;
  }
  render();
  mpSave(1);
}
/* ein Spiel betreten (eigener Link): Spielstand laden oder neu beginnen */
async function mpEnter(id, t) {
  MP.busy = true;
  START.lobby = false;
  if (START.v) startShow('');
  try {
    const v = await mpApi(`g/${id}?t=${t}`);
    if (v.me == null) throw new Error('Dieser Link gehört zu keinem Platz im Spiel.');
    MP.id = id;
    MP.t = t;
    mpRemember(id, t, v.name);
    try {
      history.replaceState(null, '', '?g=' + id + '&t=' + t);
    } catch (e) {
      /* egal */
    }
    if (v.status === 'lobby') {
      LOB.wait = v;
      MP.v = v.v;
      LOB.open = true;
      MP.busy = false;
      lobbyRender();
      mpPoll(true);
      return;
    }
    /* Test „Karten 4×“ gilt nur im Einzelspiel: beide Seiten müssen dieselben Karten rechnen */
    if (KGR.an) kgrSet(false, false);
    let sv = null;
    try {
      sv = await mpApi(`g/${id}/sav?t=${t}`);
    } catch (e) {
      sv = null;
    }
    clearInterval(timer);
    if (sv && sv.mp && sv.mp.id === id) {
      S = sv;
      S.mp.t = t;
      MP.busy = false;
      if (S.phase === 'battle' || S.phase === 'result') {
        /* Schlachtbilder werden nicht gespeichert: neu laden, ohne das Ergebnis doppelt zu verbuchen */
        S.phase = 'wait';
        S.mp.wait = 'load';
        S.frames = null;
        await mpLoadRes(false);
        if (S.phase === 'wait') {
          S.mp.wait = 'route';
          S.phase = 'wait';
        }
      }
    } else {
      newRun();
      S.mp = { id, t, seat: v.me, r: 0, res: 0 };
    }
    MP.busy = false;
    LOB.open = false;
    LOB.wait = null;
    lobbyRender();
    mpSync(v);
    paintKey = '';
    render();
    mpPoll(true);
  } catch (e) {
    MP.busy = false;
    LOB.err = e.message;
    LOB.open = true;
    lobbyRender();
  }
}
function mpLeave() {
  mpPoll(false);
  MP.id = '';
  MP.t = '';
  MP.view = null;
  LOB.wait = null;
  try {
    history.replaceState(null, '', location.pathname);
  } catch (e) {
    /* egal */
  }
  clearInterval(timer);
  newRun();
}

/* ---------- Lobby ---------- */
async function lobbyLoad() {
  LOB.busy = true;
  lobbyRender();
  try {
    LOB.list = await mpApi('games');
    LOB.err = '';
  } catch (e) {
    LOB.list = [];
    LOB.err = e.message;
  }
  LOB.busy = false;
  lobbyRender();
}
const val = id => ($(id) && $(id).value) || '';
function lobbyHTML() {
  const head = `<div class="menuh"><b>Mehrspieler</b><button class="btn" data-a="mpClose">Schließen ✕</button></div>`,
    err = LOB.err ? `<p class="lerr">${esc(LOB.err)}</p>` : '';
  if (LOB.wait) {
    const v = LOB.wait,
      me = v.me,
      host = me === 0;
    return `${head}${err}<div class="panel lob"><h2>${esc(v.name)} <span>Warteraum</span></h2>
      <p class="note">${v.seats.length}/${v.nh} Menschen. ${(v.n || 5) - v.nh > 0 ? `Die übrigen ${(v.n || 5) - v.nh} Heere übernimmt die KI.` : ''} ${v.n || 5} Heere · ${(v.nbat ?? 8) ? `${v.nbat ?? 8} Schlachten` : `endlos, ${v.lives || 3} Leben`}. Das Spiel startet, sobald alle Plätze besetzt sind${host ? ' – oder wenn du es startest' : ''}.</p>
      <ul class="lseats">${v.seats.map((x, i) => `<li>${i === me ? '<b>' + esc(x.name) + ' (du)</b>' : esc(x.name)}</li>`).join('')}${Array.from({ length: v.nh - v.seats.length }, () => '<li class="free">frei</li>').join('')}</ul>
      <label class="lk">Einladung für die anderen<span><input readonly value="${esc(mpLink(v.id))}"><button class="btn" data-a="mpCopy" data-v="inv">Kopieren</button></span></label>
      <label class="lk">Dein persönlicher Link – damit spielst du auf jedem Gerät weiter<span><input readonly value="${esc(mpLink(v.id, MP.t))}"><button class="btn" data-a="mpCopy" data-v="me">Kopieren</button></span></label>
      <div class="lrow">${host ? `<button class="btn main" data-a="mpStart">Jetzt starten${v.seats.length < (v.n || 5) ? ' (Rest KI)' : ''}</button>` : ''}<button class="btn" data-a="mpBack">Zur Spieleliste</button></div></div>`;
  }
  const L = LOB.list || [],
    /* beendete Spiele bleiben gespeichert (Server und Merkliste), werden aber nicht mehr angezeigt */
    mine = mpMine().filter(x => !LOB.list || (L.find(g => g.id === x.id) || {}).status !== 'over'),
    mineIds = new Set(mine.map(x => x.id)),
    open = L.filter(g => g.status === 'lobby' && !mineIds.has(g.id)),
    run = L.filter(g => g.status !== 'lobby' && g.status !== 'over' && !mineIds.has(g.id)),
    byId = Object.fromEntries(L.map(g => [g.id, g])),
    st = g =>
      !g
        ? 'unbekannt'
        : g.status === 'lobby'
          ? `wartet auf Spieler (${g.seats.length}/${g.nh})`
          : g.status === 'over'
            ? 'beendet'
            : `Schlacht ${g.nb ?? 8 ? `${g.round}/${g.nb ?? 8}` : g.round}`,
    who = g =>
      g
        ? g.seats
            .filter(x => x.k !== 'ai')
            .map(x => esc(x.name))
            .join(', ')
        : '',
    inv = LOB.inv && byId[LOB.inv];
  return `${head}${err}
  ${
    inv
      ? `<div class="panel lob hi"><h2>Einladung: ${esc(inv.name)}</h2><p class="note">${who(inv)} · ${st(inv)}</p>${inv.status === 'lobby' ? `<div class="lrow"><input id="mpJn" maxlength="20" placeholder="Dein Name" value="${esc(ls.get(MPN, ''))}"><button class="btn main" data-a="mpJoin" data-v="${inv.id}">Beitreten</button></div>` : '<p class="note">Das Spiel läuft schon – beitreten geht nur im Warteraum.</p>'}</div>`
      : ''
  }
  <div class="panel lob"><h2>Neues Spiel</h2>
    <div class="lform"><input id="mpGn" maxlength="40" placeholder="Name des Feldzugs"><input id="mpPn" maxlength="20" placeholder="Dein Name" value="${esc(ls.get(MPN, ''))}">
    <label>Menschen <select id="mpNh">${[1, 2, 3, 4, 5].map(n => `<option value="${n}"${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>Heere gesamt <select id="mpN">${[2, 3, 4, 5].map(n => `<option value="${n}"${n === 5 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>Leben <select id="mpLv">${LIVESOPT.map(n => `<option value="${n}"${n === 3 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="lfac">${FK.map(f => `<label class="fchk"><input type="checkbox" class="mpF" value="${f}" checked>${FAC[f].n}</label>`).join('')}</div>
    <button class="btn main" data-a="mpCreate">Spiel anlegen</button></div>
    <p class="note">Jeder spielt, wann er Zeit hat: Draft, Bauen und Aufstellen; die Schlacht startet, sobald beide Gegner bereit sind. Wer alle Leben verloren hat, scheidet aus; das Spiel endet, wenn kein Mensch mehr übrig ist.</p></div>
  ${
    mine.length
      ? `<div class="panel lob"><h2>Meine Spiele</h2><ul class="lgl">${mine
          .map(
            x =>
              `<li><span><b>${esc((byId[x.id] || {}).name || x.game || x.id)}</b><small>${who(byId[x.id])} · ${st(byId[x.id])}</small></span><button class="btn main" data-a="mpResume" data-v="${x.id}">Weiter</button></li>`
          )
          .join('')}</ul></div>`
      : ''
  }
  <div class="panel lob"><h2>Offene Spiele <button class="btn sm" data-a="mpRefresh">${LOB.busy ? '…' : 'Aktualisieren'}</button></h2>${
    open.length
      ? `<ul class="lgl">${open
          .map(
            g =>
              `<li><span><b>${esc(g.name)}</b><small>${who(g)} · ${g.seats.length}/${g.nh} Menschen · ${g.n || 5} Heere · ${(g.nb ?? 8) ? `${g.nb ?? 8} Schlachten` : `${g.lives || 3} Leben`}</small></span><button class="btn" data-a="mpInv" data-v="${g.id}">Beitreten</button></li>`
          )
          .join('')}</ul>`
      : `<p class="note">${LOB.list ? 'Gerade wartet kein Spiel auf Mitspieler.' : 'Lade …'}</p>`
  }</div>
  ${
    run.length
      ? `<details class="panel lob"><summary>Laufende Spiele (${run.length})</summary><ul class="lgl">${run
          .map(g => `<li><span><b>${esc(g.name)}</b><small>${who(g)} · ${st(g)}</small></span></li>`)
          .join('')}</ul></details>`
      : ''
  }`;
}
function lobbyRender() {
  document.body.classList.toggle('lobbyOn', LOB.open);
  const el = $('lobbyP');
  if (!el) return;
  /* Eingaben behalten */
  const keep = ['mpGn', 'mpPn', 'mpNh', 'mpJn'].map(id => [id, val(id)]);
  keepFocus(() => (el.innerHTML = LOB.open ? lobbyHTML() : ''));
  keep.forEach(([id, x]) => x && $(id) && ($(id).value = x));
}
/* Spieltafel oben im Spiel: wer ist wo, Links */
function mpBar() {
  const v = MP.view;
  if (!S.mp || !v) return '';
  const ph = v.phase,
    stt = (x, i) =>
      x.out
        ? 'ausgeschieden'
        : x.k === 'ai'
        ? 'KI'
        : ph === 'fac'
          ? x.fac
            ? '✓'
            : '…'
          : ph === 'draft'
            ? `${x.picks}/${DRP * DRS}`
            : ph === 'route'
              ? x.route
                ? '✓'
                : '…'
              : i === v.rest
                ? 'setzt aus'
                : x.ready
                  ? '✓'
                  : '…';
  return `<details class="mpbar"><summary><b>${esc(v.name)}</b> · ${v.seats
    .map(
      (x, i) =>
        `<span class="mps${i === v.me ? ' me' : ''}${x.k === 'ai' ? ' ai' : ''}">${esc(x.name)} <i>${stt(x, i)}</i></span>`
    )
    .join(
      ''
    )}</summary><div class="lrow"><button class="btn sm" data-a="mpCopy" data-v="me">Mein Link kopieren</button><button class="btn sm" data-a="mpLobby">Lobby</button><button class="btn sm" data-a="mpQuit">Einzelspiel</button></div></details>`;
}
/* beim Verlassen der Seite sofort sichern */
if (typeof document !== 'undefined' && typeof SERVER === 'undefined')
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && mpSave(1));
const MPA = {
  mpLobby: () => {
    document.body.classList.remove('menuOn');
    LOB.open = true;
    LOB.err = '';
    lobbyRender();
    lobbyLoad();
  },
  mpClose: () => {
    LOB.open = false;
    lobbyRender();
    /* vom Startbildschirm gekommen und kein Spiel betreten: zurück dorthin */
    if (START.lobby && !S.mp) startShow('mode');
    START.lobby = false;
  },
  mpRefresh: () => lobbyLoad(),
  mpBack: () => {
    LOB.wait = null;
    mpPoll(false);
    MP.id = '';
    lobbyLoad();
  },
  mpInv: v => {
    LOB.inv = v;
    lobbyRender();
  },
  mpCreate: async () => {
    const name = val('mpPn').trim();
    if (!name) {
      LOB.err = 'Bitte gib deinen Namen ein.';
      return lobbyRender();
    }
    ls.set(MPN, name);
    try {
      const nh = +val('mpNh') || 2,
        n = +val('mpN') || 5,
        facs = [...document.querySelectorAll('.mpF')].filter(c => c.checked).map(c => c.value);
      if (nh > n) throw new Error('Mehr Menschen als Heere – erhöhe „Heere gesamt“.');
      const r = await mpApi('games', { name: val('mpGn'), player: name, nh, n, lives: +val('mpLv') || 3, facs });
      LOB.err = '';
      await mpEnter(r.id, r.t);
    } catch (e) {
      LOB.err = e.message;
      lobbyRender();
    }
  },
  mpJoin: async id => {
    const name = val('mpJn').trim();
    if (!name) {
      LOB.err = 'Bitte gib deinen Namen ein.';
      return lobbyRender();
    }
    ls.set(MPN, name);
    try {
      const r = await mpApi(`g/${id}/join`, { player: name });
      LOB.err = '';
      LOB.inv = '';
      await mpEnter(r.id, r.t);
    } catch (e) {
      LOB.err = e.message;
      lobbyRender();
    }
  },
  mpResume: id => {
    const x = mpMine().find(g => g.id === id);
    if (x) mpEnter(x.id, x.t);
  },
  mpStart: async () => {
    try {
      await mpApi(`g/${MP.id}/start`, { t: MP.t });
      await mpEnter(MP.id, MP.t);
    } catch (e) {
      LOB.err = e.message;
      lobbyRender();
    }
  },
  mpCopy: async v => {
    const id = MP.id || (S.mp && S.mp.id),
      t = MP.t || (S.mp && S.mp.t),
      link = mpLink(id, v === 'me' ? t : '');
    try {
      await navigator.clipboard.writeText(link);
      if (S.mp && !LOB.open)
        S.msg =
          v === 'me'
            ? 'Dein Link ist kopiert – damit spielst du auf jedem Gerät weiter.'
            : 'Einladungslink kopiert.';
      else LOB.err = '';
    } catch (e) {
      prompt('Link kopieren:', link);
    }
    render();
  },
  mpQuit: () => {
    mpLeave();
    render();
  }
};
regAct(MPA);
/* Start über Link: ?g=<id> (Einladung) oder ?g=<id>&t=<schlüssel> (eigener Platz) */
function mpBoot() {
  if (typeof location === 'undefined' || typeof SERVER !== 'undefined') return;
  const q = new URLSearchParams(location.search),
    g = q.get('g'),
    t = q.get('t');
  if (!g) return;
  if (t) mpEnter(g, t);
  else {
    const mine = mpMine().find(x => x.id === g);
    if (mine) return mpEnter(g, mine.t);
    LOB.open = true;
    LOB.inv = g;
    lobbyLoad();
  }
}
