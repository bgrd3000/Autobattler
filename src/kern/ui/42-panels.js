/* Autobattler · Teil von 42-panels.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
function render() {
  /* Kartengröße der aktuellen Karte (große Karten in späten Schlachten) vor allem anderen setzen */
  if (typeof S !== 'undefined' && S && S.map && !LATF.on) mapDims(S.map);
  keepFocus(() => {
    render0();
    hookEmit('render');
  });
}
/* Ein Schritt der laufenden Schlacht: Es ändern sich nur das Feld, die Seitenlisten der Regimenter und die
   Statuszeile. Kopf, Lager, Bank, Reiter und die Anhänge an „render“ (Speichern, Tutorial, Rangliste) bleiben stehen –
   sie werden beim Start der Schlacht, bei jeder Eingabe und am Ende über render() gezeichnet. */
const TICK_BS = 450;
let tickBs = 0;
let tickFor = null; /* Schlacht (S.frames), für die die Seite schon vollständig steht */
function renderTick() {
  if (S.phase !== 'battle' || !S.frames || tickFor !== S.frames) return render();
  boardRender(false);
  /* Seitenlisten höchstens alle TICK_BS ms neu (ihr Neuaufbau kostet mehr als das ganze Feld) */
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (now - tickBs >= TICK_BS || now < tickBs) {
    tickBs = now;
    bsPanels();
  }
  renderStatus();
}
/* Kopf: Schritte Kaufen – Bauen – Aufstellen – Schlacht */
function renderSteps(B, ST) {
  const L = [
      ['draft', 'Kaufen'],
      ['build', 'Rüsten'],
      ['deploy', 'Aufstellen'],
      ['battle', 'Schlacht']
    ],
    ix = L.findIndex(
      x => x[0] === (ST === 'result' || ST === 'route' || ST === 'over' || ST === 'wait' ? 'battle' : ST)
    );
  const SI = {
    draft: 'b-coin',
    build: 'b-hammer',
    deploy: 'b-grid',
    battle: 'b-swords'
  };
  $('steps').innerHTML = L.map(
    ([k, n], i) =>
      `<button data-a="go" data-v="${k}" class="${i === ix ? 'on' : i < ix ? 'done' : ''}"${!B || S.step === 'fac' || k === 'battle' || (k === 'draft' && S.picks <= 0) ? ' disabled' : ''}>${ico(SI[k])}<span>${n}</span></button>`
  ).join('');
}
/* Zeile mit Karte, Schlacht, Gegner, Wetter, Siegen */
function renderStats() {
  $('stats').innerHTML =
    `<span><b>${S.map.n}</b> · Schlacht ${roundTxt()}</span><span>Gegner <b>${S.opp && S.opp.fac ? FAC[S.opp.fac].n : '–'}</b></span><span>Wetter <b>${WX[S.wx].n}</b></span><span>Siege <b>${(S.tab[""] || { w: 0 }).w}</b></span>${typeof rekHead === 'function' ? rekHead() : ''}${typeof gesHead === 'function' ? gesHead() : ''}<span>Aktuell aufgestellt <b>${onboard().length}</b>/${cap()}</span>`;
}
/* Statuszeile (Moral, Kampflog, Ergebnis, Rangliste), Mehrspieler-Leiste, Feldleiste, Bericht, Volkswahl */
function renderStatus() {
  let st = S.msg || '';
  if (S.phase === 'battle' || S.phase === 'result') {
    const fm = S.frames[S.fi].mor.map(Math.round),
      mb = (v, c) =>
        `<span class="mbar"><span style="width:${Math.min(100, v / 1.25)}%;background:${c}"></span></span>`;
    st = `<div class="mor"><span>Moral du <b>${fm[0]}</b>${mb(fm[0], fm[0] < 25 ? '#e0505a' : fm[0] < 50 ? '#e0b13a' : '#6fcf6a')}</span><span>${S.ename} <b>${fm[1]}</b>${mb(fm[1], fm[1] < 25 ? '#e0505a' : fm[1] < 50 ? '#e0b13a' : '#6fcf6a')}</span></div>`;
    const f = S.frames[S.fi],
      e =
        (f.ev || []).find(x => x.k === 'flee' || x.k === 'rally') ||
        (f.ev || []).find(x => x.k === 'terra') ||
        (f.ev || []).find(x => x.kill) ||
        (f.ev || []).find(x => x.k === 'hit' || x.k === 'shot');
    /* Laufband der Schlüsselmomente (42-kampfbericht.js); sonst wie bisher das letzte Ereignis */
    st += typeof kbTicker === 'function' ? kbTicker(S.frames, S.fi) : `<span class="blog"><span class="tm">${Math.round(f.t)} s</span> ${e ? evTxt(e) : ''}</span>`;
    if (S.phase === 'result')
      st = `<b>${S.res.out === 'win' ? 'Sieg!' : 'Niederlage.'}</b>${S.res.tb ? ' Knapp entschieden – nach verbliebener Kampfkraft.' : ''} ${S.res.kd === 1 ? 'Das gegnerische Lager ist gefallen. ' : S.res.kd === 0 ? 'Dein Lager ist gefallen. ' : ''}${S.res.kd < 0 && S.res.brk === 1 ? 'Die gegnerische Armee ist gebrochen und flieht. ' : S.res.kd < 0 && S.res.brk === 0 ? 'Deine Armee ist gebrochen und flieht. ' : ''}${S.res.timeout ? 'Zeitlimit: entschieden nach verbliebener Lebenskraft. ' : ''}${S.scB && S.scB[S.round] != null ? `<b>+${S.scB[S.round]} Score</b> (gesamt ${runScore()}). ` : ''}${typeof gwLine === 'function' ? gwLine() : ''}`;
  }
  if (S.phase === 'route' || S.phase === 'over' || (S.phase === 'wait' && S.mp && S.mp.wait === 'route'))
    st += rankHTML();
  if (S.phase === 'over') st += lbOver();
  if ($('lbD') && $('lbD').open) $('lb').innerHTML = lbSide();
  $('status').innerHTML = st;
  $('mpB').innerHTML = mpBar();
  $('fbar').innerHTML = typeof dpBar === 'function' ? dpBar() : S.phase === 'build' && S.step === 'deploy' ? fieldBar() : '';
  $('cmdb').innerHTML = S.phase === 'build' && S.step === 'deploy' ? cmdBar() : '';
  /* der Server rechnet mit einer Attrappe ohne Elternknoten (mp.js) – dort nichts umschalten */
  const bwrap = $('board').parentElement;
  if (bwrap) bwrap.classList.toggle('half', mapHalf());
  /* Test „Karten 4×“: am Handy beim Aufstellen mehr von oben abschneiden (die Zone ist nur ein schmaler Streifen) */
  if (bwrap) bwrap.classList.toggle('k4', kgrAn() && GWD > 200);
  if (bwrap) bwrap.classList.toggle('spec', !!(S.map && S.map.hsite && S.phase === 'build'));
  /* Fenster nur bei geändertem Inhalt neu (setHTML): ein Neuaufbau startet ihre Einblend-Animation neu – sie flackerten */
  setHTML($('stratM'), S.stratM && S.phase === 'build' && S.step === 'deploy' ? stratModal() : '');
  $('stratM').classList.toggle('on', !!(S.stratM && S.phase === 'build' && S.step === 'deploy'));
  const rn = !!(S.rareNew && S.phase === 'build' && gu(S.rareNew.uid));
  setHTML($('rareM'), rn ? rareModal() : '');
  $('rareM').classList.toggle('on', rn);
  const rm = S.phase === 'route' && !S.routeHide && !!(S.ropts && S.ropts.length);
  setHTML($('routeM'), rm ? routeModal() : '');
  $('routeM').classList.toggle('on', rm);
  $('rep').innerHTML = S.showRep && S.phase === 'result' ? repPage() : '';
  $('rep').classList.toggle('on', !!(S.showRep && S.phase === 'result'));
  $('facP').innerHTML =
    S.step === 'fac'
      ? `${S.mp ? '' : '<button class="btn mpgo" data-a="mpLobby">👥 Mehrspieler – mit Freunden spielen</button>' + cfgHTML() + (typeof kompFacHTML === 'function' ? kompFacHTML() : '')}<h2>Volk wählen</h2><div class="facs">${(!S.mp && typeof facReihe === 'function' ? facReihe() : FK).map(
          f =>
            `<button class="facc${S.finf === f ? ' open' : ''}${mpTaken(f) || (!S.mp && S.cfg && !S.cfg.facs.includes(f)) || (!S.mp && typeof facZu === 'function' && facZu(f)) ? ' dim' : ''}${S.fac === f ? ' sel' : ''}" data-a="fac" data-v="${f}"${mpTaken(f) || (S.mp && S.fac) || (!S.mp && S.cfg && !S.cfg.facs.includes(f)) ? ' disabled' : ''}><strong>${FAC[f].n}${mpTaken(f) ? ` <small>· ${esc(mpTaken(f))}</small>` : ''}</strong><p>${FAC[f].d}</p>${!S.mp && typeof kompFacZu === 'function' ? kompFacZu(f) : ''}<span class="pinf" data-a="finf" data-v="${f}">${S.finf === f ? '× weniger' : 'ⓘ Einheiten & Besonderheiten'}</span>${
              S.finf !== f
                ? ''
                : `<small><b>Element-Steine:</b> ${FAC[f].el}</small><small><b>Einheiten:</b> ${
                    UBASE.filter(r => r[0] === f && r[3] && U[r[1]])
                      .map(r => r[2])
                      .join(', ') /* neue Völker stehen nicht in UBASE: ihre Grundeinheiten aus den Rezepten */ ||
                    [...new Set(Object.values(RECF[f] || {}))].map(c => U[c].n).join(', ')
                  }</small>${typeof volkHelpHTML === 'function' ? volkHelpHTML(f, 1) : ''}`
            }</button>`
        ).join('')}</div>`
      : '';
}
/* Aktionsknöpfe je Phase und Auswahl */
function actButtons(B, su) {
  let b = [];
  if (S.selS.some(i => !S.stash[i])) S.selS = S.selS.filter(i => S.stash[i]);
  if (B) {
    if (
      S.selS.length === 2 &&
      !S.selU.length &&
      S.stash[S.selS[0]].type === 'st' &&
      S.stash[S.selS[1]].type === 'st'
    ) {
      const s0 = S.stash[S.selS[0]],
        s1 = S.stash[S.selS[1]],
        r0 = fromStones(s0, s1);
      /* Heer-Regel (Ritterstand): Knopf aus, Grund darunter – wie beim Kombinieren */
      const hs0 = r0.t ? heerSperre(S.fac, S.units, [...S.units, { t: r0.t }]) : '';
      if (r0.t && hs0) b.push(btn('x', `${U[r0.t].cre ? 'Beschwören' : 'Bauen'}: ${U[r0.t].n}`, true), `<p class="prev">${hs0}</p>`);
      else if (r0.t) {
        b.push(
          btn(
            'build',
            bench().length >= BMAX ? 'Reserve voll' : `${U[r0.t].cre ? 'Beschwören' : 'Bauen'}: ${U[r0.t].n}`,
            bench().length >= BMAX
          ),
          `<p class="prev">→ ${prevBuild(r0.t, qOf(s0, s1))}</p>`
        );
      }
      if (!r0.t) b.push(btn('x', 'Kein Rezept für diese beiden', true));
      /* Veredeln geht seit 0.18 in der Alchemie: drei gleiche Steine → einer eine Güte besser (19-refine.js) */
      if (s0.k === s1.k && stQ(s0) === stQ(s1) && refinable(s0))
        b.push(`<p class="prev">Drei gleiche ${stName(s0)} lassen sich im Reiter „Alchemie“ zu ${alcNm(refineOut(s0))} veredeln.</p>`);
    }
    if (S.selS.length === 1 && S.selU.length === 1) {
      const u = gu(S.selU[0]);
      const st0 = S.stash[S.selS[0]];
      if (st0.type === 'rel') {
        if (!isK(u)) b.push(btn('equipA', `${eqOf(u)[slotOf(st0.r)] ? 'Ersetzen' : 'Ausrüsten'}: ${RELI[st0.r].n}`));
      } else if (!isK(u)) b.push(btn('x', 'Steine wirken beim Bauen, in der Alchemie und beim Veredeln', true));
    }
    if (S.selU.length === 2 && !S.selS.length) {
      const [a, c] = S.selU.map(gu);
      const k = comboOf(a, c);
      if (k) {
        const hs = heerSperre(S.fac, S.units, [...S.units.filter(u => u !== a && u !== c), { t: k }]);
        if (hs) b.push(btn('x', `Kombinieren → ${U[k].n}`, true), `<p class="prev">${hs}</p>`);
        else b.push(
          btn('combineA', `Kombinieren → ${U[k].n}${U[k].needEl ? ` + ${RES[U[k].needEl].n}-Stein${s3BonusTxt(volkNeedSt(k, S.stash)) ? ` (${s3BonusTxt(volkNeedSt(k, S.stash))})` : ''}` : ''}${kombiNeben(k) ? ` + ${RES[U[k].neben].n} (Nebenstein)` : ''}${volkSperre(k, S.stash) ? ' (einzigartig – schon im Heer)' : ''}`, !volkNeedOk(k, S.stash)),
          `<p class="prev">→ ${prevComb(a, c, k)} Eigene Fähigkeit: ${ownAb(k)}</p>`
        );
      } else b.push(btn('x', 'Keine Kombination', true));
    }
    if (S.selU.length === 1 && !S.selS.length && S.step !== 'deploy') {
      const u = gu(S.selU[0]);
      if (!isK(u)) {
        if (u.pos) b.push(btn('reserve', 'In Reserve', bench().length >= BMAX));
        b.push(btn('dismiss', 'Entlassen'));
      }
    }
    if ((S.selS.length || S.selU.length || S.pend >= 0) && S.step !== 'deploy')
      b.push(btn('clear', 'Auswahl aufheben'));
    /* Gegner steht noch nicht: Hinweis statt Knopf */
    const pv = () => !S.enemy && b.push(btn('x', S.opp && S.opp.human ? 'Gegner stellt selbst auf' : 'Gegner nach dem Draft', true));
    if (S.step === 'draft') {
      if (S.picks > 0 && TESTB) b.push(btn('autoD', 'Rest automatisch wählen · Test', false, 'main'));
    } else if (S.step === 'build') {
      b.push(
        btn('go', 'Weiter: Aufstellen', false, 'main').replace('data-a="go"', 'data-a="go" data-v="deploy"')
      );
    } else if (S.step === 'deploy') {
      if (su && !isK(su))
        b.push(
          `<div class="obar"><span class="oname">${uname(su.t, su.el)}${su.ch ? ' · ' + CHR[su.ch.c].n : ''}${su.pos ? '' : ' (Reserve)'}</span>${ordUI(su).h}${su.pos ? btn('reserve', 'In Reserve') : ''}</div><p class="odesc">${ordUI(su).d}</p>`
        );
      else {
        b.push(...(TESTB ? [btn('autoP', 'Automatisch aufstellen · Test')] : []));
        /* Strategie des Generals: Befehlsleiste unter der Karte (cmdBar) und Fenster (stratModal) */
      }
      pv();
      /* Fußleiste in einer Zeile (Florens, 6.12.: „Knöpfe unten zu groß“): Zurück · Reserve · Kampf starten.
         „Reserve“ (alle zurück) nur, wenn etwas steht und kein Regiment gewählt ist; data-nav legt es in #navb */
      b.push(
        btn('go', 'Zurück')
          .replace('data-a="go"', 'data-a="go" data-v="build" title="Zurück zum Rüsten" aria-label="Zurück zum Rüsten"')
          .replace('Zurück</button>', '<span class="nvt">Zurück</span></button>'),
        ...(!(su && !isK(su)) && onboard().length
          ? [btn('allRes', 'Reserve').replace('data-a="allRes"', 'data-a="allRes" data-nav title="Alle Regimenter in die Reserve" aria-label="Alle Regimenter in die Reserve"').replace('Reserve</button>', '<span class="nvs">Reserve</span></button>')]
          : []),
        btn('fight', 'Kampf starten', false, 'main')
      );
    }
  } else if (S.phase === 'battle')
    b.push(
      btn('speed', S.spd === 250 ? 'Schneller' : 'Langsamer'),
      btn('skip', 'Überspringen', false, 'main')
    );
  else if (S.phase === 'result')
    b.push(btn('report', 'Schlachtbericht'), btn('next', 'Weiter', false, 'main'));
  else if (S.phase === 'route')
    /* die Wahl selbst steht im Fenster (routeModal); der Knopf holt es nach „Rangliste ansehen“ zurück */
    b.push(btn('rmap', 'Schlachtfeld wählen', false, 'main'));
  else if (S.phase === 'wait') b.push('<button class="btn main" disabled>Warten …</button>');
  else
    b.push(
      ...(S.mp ? [btn('mpLobby', 'Lobby')] : []),
      btn('restart', S.mp ? 'Zum Einzelspiel' : 'Neuer Lauf', false, 'main')
    );
  return b;
}
/* Knöpfe verteilen: Navigation unten (Weiter, Kampf starten …), der Rest bei der Armee */
function renderActs(b, su) {
  const nv = b.filter(x => / main"|data-v="(build|deploy)"|data-a="speed"|data-nav/.test(x)),
    ot = b
      .filter(x => !nv.includes(x))
      .map(x =>
        /data-a="(build|enchA|equipA|combineA|recruit|equipC)"/.test(x)
          ? x.replace('class="btn ', 'class="btn pri ')
          : x
      );
  /* nur neu schreiben, wenn sich etwas ändert: in der Schlacht läuft render() bis zu 11-mal je Sekunde –
     ein ersetzter Knopf zwischen Drücken und Loslassen schluckt sonst den Klick („Schneller“) */
  setHTML($('acts'), ot.join(''));
  $('selinfo').classList.toggle('dep', S.step === 'deploy' && !!su);
  setHTML($('navb'), nv.join(''));
  $('navb').classList.toggle('stack', S.phase === 'route');
}
/* Karte der gewählten Einheit */
function renderSel(B, su) {
  $('selinfo').innerHTML = su ? selCard(su, 0) : '';
}
/* Draft: Pack-Zähler, Kartenvorschau, Lesezeichen, Pack */
function renderDraft(B) {
  $('picks').textContent =
    B && S.picks > 0
      ? `Pack ${S.dr.p + 1}/${DRP} · Pick ${S.dr.pk + 1}/${DRS} · geöffnet von ${seatN(S.booster.o)}`
      : 'abgeschlossen';
  /* Kartenvorschau vor dem Draft: Name, Biom, Wetter und Kurzbeschreibung der kommenden Schlacht */
  let mt = $('mapT');
  if (!mt && $('draftP')) {
    mt = document.createElement('div');
    mt.id = 'mapT';
    mt.className = 'mapt';
    $('draftP').prepend(mt);
  }
  if (mt) {
    const M = S.map && MAPS[S.map.i];
    mt.hidden = !M || !B || !(S.picks > 0);
    /* steht ein besonderes Schlachtfeld an (Ort auf der Karte, 33-heroes.js), ist die Tafel golden umrahmt */
    const hs = S.map && S.map.hsite && typeof HSITE !== 'undefined' ? HSITE[S.map.hsite.k] : null;
    mt.classList.toggle('spec', !!hs);
    if (M)
      mt.innerHTML = `${hs ? `<span class="hspec">✦ Besonderes Schlachtfeld: <b>${hs.n}</b> – ${hs.w}</span>` : ''}<div class="mapt-h"><b>${esc(M.n)}</b><span>${BION[M.bio || 'gras']}${M.asym ? ' · ungleiche Seiten' : ''}${isLat(S.map) ? ' · Aufstellung seitlich' : ''} · ${WX[S.wx] ? WX[S.wx].n : ''}</span></div><p>${esc(M.d || '')}</p>`;
  }
  /* Lesezeichen aus dem Einheitenbaum: was fehlt noch? Passende Steine im Pack werden markiert */
  const want = new Set(markNeeds().flatMap(x => Object.keys(x.miss)));
  $('marks').innerHTML = marksHTML();
  $('booster').className = 'pack';
  $('booster').innerHTML =
    (S.booster.length && S.picks > 0
      ? S.booster
          .map(
            (it, i) =>
              `<button class="pki${S.pend === i ? ' sel' : ''}${S.dinf === i ? ' open' : ''}${!B || !canTake(it) ? ' dim' : ''}${it.type === 'st' && want.has(it.k) ? ' want' : ''}${it.type === 'st' && isRare(it) ? ' rare' : ''}${pkFarbe(it)}" data-a="boost" data-v="${i}">${it.type === 'st' && want.has(it.k) ? `<span class="wantm" title="fehlt einer gemerkten Einheit">${bmSVG()}</span>` : ''}<span class="pic">${itemSVG(it)}</span><span><strong>${itName(it)}</strong>${pkShort(it)}<span class="pinf" data-a="dinf" data-v="${i}">${S.dinf === i ? '× weniger' : 'ⓘ mehr'}</span>${S.dinf === i ? hint(it) : ''}</span></button>`
          )
          .join('')
      : S.mp && S.picks > 0
        ? `<p class="note mpw" style="grid-column:1/-1;margin:0">⏳ Warte auf das nächste Pack – es kommt, sobald ${esc(S.mp.from || 'der Nachbar')} gewählt hat.</p>`
        : `<p class="note" style="grid-column:1/-1;margin:0">Nächster Draft vor Schlacht ${S.round + (isDraftR(S.round) ? 2 : 1)}.</p>`) +
    (S.picks > 0 && S.ai && S.ai.length ? foesHTML() : '');
  pkEven();
}
/* Draft-Kacheln in der Farbe ihres Steins (Florens, 10.12.): Klasse stf und --stc = Farbe aus RES (Stein-Paket).
   Die Tönung selbst steht in css/stil/09-steine-erfahrung.css. Nur Steine – Helden und Gegenstände bleiben schieferfarben. */
const pkFarbe = it => (it.type === 'st' && RES[it.k] ? ` stf" style="--stc:${RES[it.k].c}` : '');
/* Draft-Kacheln gleich groß (Florens, 3.12.): Die vollste Kachel gibt die Höhe aller Reihen vor (--pkh); nur eine
   aufgeklappte Kachel („mehr“) darf höher sein. Gemessen wird einmal vor dem nächsten Bild. */
function pkEven() {
  const box = $('booster');
  if (!box || !box.querySelectorAll || typeof requestAnimationFrame !== 'function') return;
  requestAnimationFrame(() => {
    const L = [...box.querySelectorAll('.pki:not(.open)')];
    if (!L.length) return;
    box.classList.add('pkmeas'); /* Kacheln kurz auf ihre eigene Höhe, sonst misst man die gestreckte Reihe */
    box.style.removeProperty('--pkh');
    const h = Math.max(...L.map(e => e.offsetHeight));
    box.classList.remove('pkmeas');
    if (h > 0) box.style.setProperty('--pkh', h + 'px');
  });
}
/* Lager: Rohstoffe und Steine (ohne Gegenstände) */
function renderStash(B) {
  /* Gegenstände (auch Talismane) stehen nur im Reiter „Armeelager“, nicht bei den Rohstoffen */
  const raw = stGroups().filter(g => S.stash[g[0]].type !== 'rel');
  $('stc').textContent = raw.reduce((n, g) => n + g.length, 0);
  $('stash').innerHTML = raw.length
    ? raw
        .map(g => {
          const ns = g.filter(j => S.selS.includes(j)).length;
          return gem(S.stash[g[0]], 'stash', g[0], ns > 0, !B, g.length, ns);
        })
        .join('')
    : '<p class="note" style="grid-column:1/-1;margin:0">Leer</p>';
  if (typeof invRender === 'function') invRender(); /* schwebende Inventar-Leiste (42-inv.js) */
}
/* Paare in der Armee zum Kombinieren (Rezept) */
function armyPairs() {
  const prs = [],
    us = S.units;
  for (let i = 0; i < us.length; i++)
    for (let j = i + 1; j < us.length; j++) {
      const a = us[i],
        c = us[j];
      if (isK(a) || isK(c)) continue;
      const r = comboOf(a, c);
      if (r) prs.push({ k: 'c', a, c, res: r, s: 1 });
    }
  return prs;
}
/* „Jetzt möglich“: bauen aus zwei Lagersteinen, kombinieren */
function buildOpts(B, prs) {
  const seen = new Set();
  let op = [];
  /* Lesezeichen: Bauschritte auf dem Weg zu gemerkten Einheiten werden markiert */
  const MP = markPath();
  if (B) {
    const bq = new Map(),
      sn = st => stName(st);
    for (let i = 0; i < S.stash.length; i++)
      for (let j = i + 1; j < S.stash.length; j++) {
        if (S.stash[i].type !== 'st' || S.stash[j].type !== 'st') continue;
        const r0 = fromStones(S.stash[i], S.stash[j]);
        if (r0.t) {
          const q = qOf(S.stash[i], S.stash[j]),
            ex = sumExtra(S.stash, i, j);
          if (ex !== -2 && (!bq.has(r0.t) || bq.get(r0.t)[0] < q)) bq.set(r0.t, [q, i, j, ex]);
        }
      }
    op = [
      ...[...bq].map(
        ([t, [q, i, j, ex]]) =>
          typeof bpEntry === 'function'
            ? bpEntry(t, i, j, MP.has(t)) /* Rohstoff-Symbole und Güte-Wahl (42-build-pick.js) */
            : `<button class="opt${MP.has(t) ? ' bm' : ''}" data-ro="${roleOf({ t })}" data-a="pkb" data-v="${i},${j}">${oiT(t)}<span>${U[t].cre ? 'Beschwören' : 'Bauen'}: ${U[t].n} <em>${sn(S.stash[i])} + ${sn(S.stash[j])}${ex >= 0 ? ' + ' + sn(S.stash[ex]) : ''}</em><em class="pv">→ ${prevBuild(t, q)}</em></span></button>`
      ),
      /* Charaktere werden wie Einheiten angeworben (Florens, 2.12.) */
      ...(typeof bpChars === 'function' ? bpChars() : []),
      ...op
    ];
    /* Gegenstände anlegen und Charaktere zuweisen: im Reiter „Armeelager“ (42-armeelager.js) */
    /* Stufe 3 braucht einen Element-Stein, Stufe 2 einen Nebenstein (19-volk.js, 19-nebenstein.js): nennen, ohne ihn gesperrt */
    const pkNeed = p => p.k === 'c' && RES[kombiStein(p.res)];
    /* dieselbe Kombination nur einmal (Fehlerrunde 10.12.: A + B und B + A standen doppelt) – freie Paare vor
       gesperrten (Bewährt, 42-bewaehrt.js), damit die nutzbare Möglichkeit stehen bleibt */
    const frei = p => (typeof bewOpt === 'function' && bewOpt(p).cls ? 1 : 0);
    prs
      .slice()
      .sort((x, y) => frei(x) - frei(y))
      .forEach(p => {
        const key = p.k + p.res + p.s + [p.a.t, p.c.t].sort().join('+');
        if (seen.has(key)) return;
        seen.add(key);
        /* kompakt (42-build-pick.js): Werte erst auf ⓘ */
        const kz = typeof bpZeile === 'function',
          kk = 'k:' + key,
          /* Heer-Regel (Ritterstand): ausgegraut mit Grund (42-build-pick.js) */
          hs = typeof bpHeer === 'function' ? bpHeer(p.res, [p.a, p.c]) : { cls: '', note: '' };
        op.push(
          `<button class="opt${kz ? bpOffen(kk) : ''}${p.k === 'c' && MP.has(p.res) ? ' bm' : ''}${typeof bewOpt === 'function' ? bewOpt(p).cls : ''}${hs.cls}${p.k === 'c' && typeof bpNeedHas === 'function' && !bpNeedHas(p.res) ? ' nostone' : ''}" data-ro="${roleOf({ t: p.res })}" data-a="pku" data-v="${p.k}${p.a.uid},${p.c.uid}"${pkNeed(p) && !volkNeedOk(p.res, S.stash) ? ' disabled' : ''}>${oiT(p.res)}<span>Kombinieren: ${U[p.res].n}${p.k === 'c' ? ` <em>${U[p.res].cre ? 'Mischwesen' : 'Stufe ' + U[p.res].tier} · ${U[p.a.t].n}${typeof bewMark === 'function' ? bewMark(p.a) : ''} + ${U[p.c.t].n}${typeof bewMark === 'function' ? bewMark(p.c) : ''}</em>${typeof bewOpt === 'function' ? bewOpt(p).note : ''}${typeof bpNeed === 'function' ? bpNeed(p.res) : ''}` : ''}${hs.note}${kz ? bpZeile(kk, '', 0) + bpMehr(kk, prevComb(p.a, p.c, p.res)) : `<em class="pv">→ ${prevComb(p.a, p.c, p.res)}</em>`}</span></button>`
        );
      });
  }
  return op;
}
/* Reiter des Bauens (Truppen, Alchemie, Magie, Armeelager) und die Liste „Jetzt möglich“ mit Filter.
   Charaktere werden seit 2.12. im Reiter Truppen angeworben; der Reiter „Armeelager“ heißt Armeelager und zeigt das
   ganze Heer (Schlüssel bleibt 'gear'). Ein alter Stand mit btab 'off' landet bei den Truppen. */
function renderTabs(B, op) {
  /* Reiter mit gelber Zahl: wie viele Möglichkeiten es dort gerade gibt */
  if (S.btab === 'off') S.btab = 'units';
  /* Fehler in einer Tafel sichtbar machen statt den ganzen Bildschirm abzubrechen (Florens, 7.12.: Armeelager öffnete
     sich nicht, Knöpfe verschwanden) – die Meldung zeigt, wo es hakt */
  const tafel = (name, f) => {
    try {
      return f();
    } catch (e) {
      console.error(name, e);
      return `<div class="panel tafelfehler"><b>${name} konnte nicht gezeigt werden.</b> Bitte ein Bildschirmfoto davon schicken:<br><small>${String((e && e.message) || e)} · ${String((e && e.stack) || '').split('\n').slice(1, 3).map(z => z.trim().replace(/^at /, '').replace(/\(.*\//, '(')).join(' · ')}</small></div>`;
    }
  };
  const enH = B && S.step === 'build' ? tafel('Alchemie', enchPanel) : '',
    nReady = h => (h.match(/class="offc ready/g) || []).length,
    grH = B && S.step === 'build' && S.btab === 'gear' ? (typeof campPanel === 'function' ? tafel('Armeelager', campPanel) : '') : '',
    /* Reiter „Magie“ (42-magie.js, seit 12.12.): Arkan + Element-Steine → Spruchrolle oder Bannstein */
    mgH = B && S.step === 'build' && S.btab === 'magie' && typeof magiePanel === 'function' ? tafel('Magie', magiePanel) : '',
    /* gelbe Zahl am Armeelager: Gegenstände im Lager und Charaktere ohne Regiment */
    TN = {
      units: op.length,
      ench: nReady(enH),
      /* gelbe Zahl an Magie: Arkan im Lager */
      magie: typeof isArkan === 'function' ? S.stash.filter(isArkan).length : 0,
      gear: S.stash.filter(x => x.type === 'rel').length + allCh().filter(ch => !CHR[ch.c].free && !chHost(ch)).length
    };
  $('btabs').innerHTML =
    S.step === 'build'
      ? [
          ['units', 'Truppen'],
          ['ench', 'Alchemie'],
          ['magie', 'Magie'],
          ['gear', 'Armeelager']
        ]
          .filter(([k]) => k !== 'magie' || typeof magiePanel === 'function')
          .map(
            ([k, n]) =>
              `<button class="${S.btab === k ? 'on' : ''}" data-a="btab" data-v="${k}">${n}${TN[k] ? `<b class="tbn">${TN[k]}</b>` : ''}</button>`
          )
          .join('')
      : '';
  $('offP').innerHTML = B && S.step === 'build' && S.btab === 'ench' ? enH : S.btab === 'magie' ? mgH : grH;
  /* Bildstreifen und Farben des Reiters (42-tabscene.js) */
  if (typeof tabScene === 'function') tabScene();
  if ((S.btab === 'ench' || S.btab === 'gear' || S.btab === 'magie') && S.step === 'build') op = [];
  /* Filter über der Liste: Bauen / Kombinieren – kurze Liste statt langer Seite */
  const OK = { b: /<span>(Bauen|Beschwören|Anwerben)/, k: /<span>Kombinieren/ },
    ocnt = k => op.filter(x => OK[k].test(x)).length,
    of = OK[S.ofl] && ocnt(S.ofl) ? S.ofl : 'all',
    shown = of === 'all' ? op : op.filter(x => OK[of].test(x));
  $('opts').innerHTML = op.length
    ? `<div class="ofl"><span class="lbl">Jetzt möglich</span>${[
        ['all', 'Alle', op.length],
        ['b', 'Bauen', ocnt('b')],
        ['k', 'Kombinieren', ocnt('k')]
      ]
        .filter(([, , n]) => n)
        .map(
          ([k, n, c]) =>
            `<button class="fch${of === k ? ' on' : ''}" data-a="ofl" data-v="${k}">${n} <b>${c}</b></button>`
        )
        .join('')}</div>` + optGroups(shown)
    : '';
}
/* „Jetzt möglich“ nach Rolle (Florens, 3.12.): je Rolle ein Ausklapp-Abschnitt mit der Zahl der Möglichkeiten.
   Die Rolle steht am Eintrag (data-ro: Schlüssel aus RTYP, 'chr' für Charaktere). Offen ist zu Beginn der erste
   Abschnitt und jeder mit einem Lesezeichen-Schritt; danach gilt, was der Spieler auf- und zuklappt (S.ogr). */
const OGR = ['line', 'pike', 'shoot', 'skir', 'siege', 'cav', 'mon', 'chr', 'x'],
  optRo = h => {
    const m = /data-ro="(\w+)"/.exec(h);
    return m && OGR.includes(m[1]) ? m[1] : 'x';
  },
  optBm = h => /class="opt[^"]* bm[ "]/.test(h);
function optGroups(list) {
  const G = OGR.map(k => [k, list.filter(h => optRo(h) === k)]).filter(([, L]) => L.length),
    st = S.ogr || {};
  return G.map(([k, L], gi) => {
    const bm = L.filter(optBm).length,
      open = k in st ? !!st[k] : gi === 0 || bm > 0,
      name = k === 'chr' ? 'Charaktere' : k === 'x' ? 'Sonstige' : RTYP[k][0],
      icon = RTYP[k] ? rtypSVG(k) : `<span class="ogri">${k === 'chr' ? '♛' : '◆'}</span>`;
    /* Lesezeichen-Schritte zuerst */
    return `<section class="ogr ro-${k}${open ? ' on' : ''}${bm ? ' bm' : ''}"><button class="ogrh" data-a="ogr" data-v="${k}:${open ? 0 : 1}" aria-expanded="${open}">${icon}<span class="ogrn">${name}</span>${bm ? `<span class="ogrm" title="Schritt zu einem Lesezeichen">${bmSVG()}${bm > 1 ? ' ' + bm : ''}</span>` : ''}<b class="ogrc">${L.length}</b><span class="ogrx" aria-hidden="true">${open ? '▴' : '▾'}</span></button>${open ? `<div class="ogrb">${[...L.filter(optBm), ...L.filter(h => !optBm(h))].join('')}</div>` : ''}</section>`;
  }).join('');
}
function render0() {
  /* Plaketten-Verläufe in der Armee-Farbe (40-armeefarbe.js) */
  if (typeof armSync === 'function') armSync();
  const B = S.phase === 'build',
    ST = B ? S.step : S.phase;
  if (document.body && document.body.dataset) document.body.dataset.st = ST;
  tickFor = S.phase === 'battle' ? S.frames : null;
  scrollView();
  renderSteps(B, ST);
  renderStats();
  const su = B && S.selU.length === 1 && !S.selS.length ? gu(S.selU[0]) : null;
  /* Karte nur zeichnen, wenn sie zu sehen ist: beim Kaufen und Rüsten ist sie ausgeblendet, und das Zeichnen
     vermisst jedes Mal die ganze Seite (rund die Hälfte der Zeit eines Bildaufbaus – gemessen 2.12.) */
  const boardOn = !(B && (ST === 'draft' || ST === 'build'));
  if (boardOn) {
    boardRender(B || S.phase === 'wait');
    if (typeof gfxFit === 'function') gfxFit();
  }
  bsPanels();
  renderStatus();
  renderActs(actButtons(B, su), su);
  renderSel(B, su);
  renderDraft(B);
  renderStash(B);
  const prs = armyPairs();
  /* „Jetzt möglich“ gibt es nur beim Rüsten – sonst nicht erst zusammenbauen */
  renderTabs(B, B && ST !== 'build' ? [] : buildOpts(B, prs));
  /* „Armee im Detail“ (Menü): antippbar nur beim Aufstellen – beim Rüsten gibt es mit einer gewählten Einheit nichts zu tun */
  const bRow = !(B && ST !== 'deploy');
  $('bench').innerHTML = S.units.length
    ? `<div class="abtw">${abT()}</div>` + S.units.map(u => urow(u, bRow)).join('')
    : '<p class="note">Noch keine Einheiten. Wähle zwei Lagersteine und baue eine.</p>';
}
