/* Autobattler · Oberfläche: Karten, Hinweise, Hauptansicht */
let ABS = false;
/* Fähigkeiten einer Einheit: Detail = fett + Erklärung je Zeile, Kurz = nur die fetten Namen */
const BION = { gras: 'Grasland', winter: 'Winter', wueste: 'Wüste', herbst: 'Herbst', heide: 'Heide', asche: 'Aschland', steppe: 'Steppe', bluete: 'Blütenwiese' };
function abilH(T, u) {
  const L = abilList(T);
  if (u) eqList(u).forEach(([sl, r, q]) => L.push([SLI[sl] + ' ' + RELI[r].n, relDescQ(r, q)]));
  if ((T.meta || []).includes('recon') && !T.king)
    L.push(['Aufklärer', `darf beim Aufstellen ${SCOUT_Y} Schritt vor dem Streifen stehen (Vorfeld)`]);
  if (KETTE.on && hasNCO(Object.keys(U).find(k => U[k] === T)))
    L.push(['Unteroffizier', `gibt die Aura des Generals weiter, wenn es höchstens ${KETTE.r} Schritt neben dem General oder einem anderen Regiment mit Unteroffizier steht`]);
  if (TROSS.on) (T.meta || []).forEach(k => L.push(['Tross · ' + META[k].n, trossTxt(k)]));
  const desc = [T.dx, T.d].filter(Boolean).join(' ');
  if (ABS) return `<div class="abl kurz">${L.map(([n]) => `<b>${n}</b>`).join('') || '<span>—</span>'}</div>`;
  return `<div class="abl">${desc ? `<p class="abd">${desc}</p>` : ''}${L.map(([n, t]) => `<p><b>${n}</b>${t ? ' – ' + t : ''}</p>`).join('') || '<p>—</p>'}</div>`;
}
/* Umschalter Kurz/Detail für alle Einheitenkarten */
const abT = () => `<span class="abt" data-a="abt" role="button">${ABS ? 'Detail ▸' : 'Kurz ▾'}</span>`;
/* Fähigkeiten als Liste [Name, Erklärung]; die Beschreibung (B.d) steht getrennt davor */
function abilList(B) {
  const r = [],
    t = Object.keys(U).find(k => U[k] === B),
    fm = t ? fireMode(t) : '';
  /* Rolle zuerst (18-roles.js): sagt, was das Regiment in der Schlacht tut */
  if (t && ROLE[t]) r.push(`Rolle ${RL[ROLE[t]].n}: ${RL[ROLE[t]].d}`);
  /* seltene Einheit: eigene Fähigkeit zuerst (Name und Text aus 18-rare.js) */
  if (B.rare && B.ab) r.push(B.ab[0] + ': ' + B.ab[1]);
  if (B.par && !B.cre) r.push(`Kombi-Bonus: +${CMBB[B.tier] * 100} % LP, +1 Angriff`);
  if (B.rng && fm === 'approach')
    r.push(`Feuer im Anmarsch: schießt bis ${B.rng * 10} weit, ohne anzuhalten, ${ammoOf(t)} Schuss je Schlacht – dann Nahkampf`);
  else if (B.rng && fm === 'stand') r.push(`Fernkampf: schießt aus der Stellung bis ${B.rng * 10} weit, ${ammoB(B)} Schuss je Schlacht`);
  else if (B.rng) r.push(`Fernkampf: schießt bis ${B.rng * 10} weit, ${ammoB(B)} Schuss je Schlacht`);
  if (B.line)
    r.push(`Schuss: Kugel bis ${B.line * 10} weit, ignoriert Rüstung, ${ammoB(B)} Schuss je Schlacht`);
  if (B.pierce) r.push('Panzerbrechend: ignoriert Rüstung');
  if (B.crit) r.push(`Kritischer Treffer: ${Math.round(B.crit * 100)} % Chance auf ${CRIT.x}-fachen Schaden (Nah- und Fernkampf)`);
  if (B.heal)
    r.push(
      t && !isRanged(t)
        ? `Heiler: heilt im Kampf nebenbei alle ${HEALSIDE.t} s einen Verbündeten um ${B.heal} LP je Stern, Reichweite ${(B.hr || 2) * 10}`
        : `Heiler: heilt Verbündete um ${B.heal} LP je Stern, Reichweite ${(B.hr || 2) * 10}`
    );
  if (B.splash) r.push('Flächenschaden: halber Schaden an Gegnern dicht beim Ziel');
  if (B.aura) r.push(`Kampfaura: +${B.aura} Angriff für Verbündete im Umkreis von 12`);
  if (B.ward) r.push(`Schutzaura: +${B.ward} Rüstung für Verbündete im Umkreis von 12`);
  if (B.br)
    r.push(
      `Durchbruch: vernichtet es im Nahkampf ein Regiment, ist es ${BRK.t} s lang ${BRK.spd * 100} % schneller und seine nächsten ${BRK.n} Nahkampfangriffe treffen ×${String(BRK.atk).replace('.', ',')}`
    );
  if (B.th) r.push(`Dornen: wer es im Nahkampf trifft, erleidet ${B.th} Schaden`);
  if (B.rg) r.push(`Regeneration: heilt sich um ${B.rg} LP je Stern`);
  if (B.ls) r.push('Lebensraub: heilt sich um ⅓ des verursachten Schadens');
  if (B.stun) r.push('Betäuben: das Ziel setzt aus (höchstens jeden 2. Zug)');
  if (B.spawn) r.push('Rudel: beim Tod erscheint ein Hunderudel (5 LP, 3 Angriff)');
  if (B.fly) r.push('Flieger: überfliegt Wasser, Wald und Gegner');
  if (B.swarm) r.push('Schwarm: +1 Angriff je Verbündetem in Berührung (max. +2)');
  if (B.rhalf) r.push('Schildwall: halber Fernkampfschaden');
  if (B.charge) r.push('Ansturm: erster Nahkampfangriff doppelt');
  if (B.push) r.push('Wucht: stößt das Ziel 6 Schritt zurück');
  if (B.volley) r.push('Salve: 2 Schüsse je 55 %');
  if (B.thru) r.push('Durchschlag: trifft alle Gegner auf der Schusslinie');
  if (B.hunt) r.push(`Hetzjagd: +${B.hunt} Schaden gegen Verwundete`);
  if (B.shield) r.push('Schildwehr: erster Treffer verpufft');
  if (B.dis && !B.king && !B.cre)
    r.push(
      `Disziplin ${B.dis}: ${B.dis >= 7 ? 'schwenkt, wendet und formt schnell um' : B.dis <= 3 ? 'schwerfällig, Schwenken, Wenden und Umformen dauern lange' : 'durchschnittlich beweglich'}`
    );
  if (B.skir)
    r.push('Plänkler: schießt und weicht Nahkämpfern schon auf 14 Schritt aus; allein kein Mutmalus');
  if (B.fear) r.push('Furcht: Gegner im Nahkampf müssen alle 4 s eine Mutprobe (−1) bestehen');
  if (B.unbr) r.push('Unerschütterlich: flieht nie');
  if (B.banner) r.push('Kriegsbanner: Verbündete in 15 Schritt +1 bei Mutproben und sammeln sich leichter');
  if (B.warcry) r.push('Schlachtruf: der erste Gegner im Nahkampf muss eine Mutprobe bestehen');
  if (B.berserk) r.push('Raserei: +1 Angriff je verlorenem Viertel LP, flieht nie');
  if (B.dig) r.push('Verschanzen: steht es still, +2 Rüstung');
  if (B.impact)
    r.push('Niederreiten: Sturmangriff trifft auch alle anderen Gegner in Berührung (halber Schaden)');
  if (B.stealth) r.push('Schattenläufer: im Wald erst auf 3 Schritt zu sehen');
  if (B.shade && !B.cre) r.push('Schattenleib: Gegner sehen es erst auf 15 Schritt');
  if (B.snipe) r.push('Scharfschützen: zielen zuerst auf Charaktere und Einzelkämpfer');
  if (B.cls === 'cav')
    r.push('Reiterei: Sturmangriff ab 16 Schritt Anlauf, voll ab 32 (×1,5), im Wald −30 % Angriff und kein Sturmangriff');
  /* Fähigkeiten der neuen Völker (19-volk-*.js) */
  if (typeof VABIL !== 'undefined') for (const k in VABIL) if (B[k]) r.push(VABIL[k][0] + ': ' + VABIL[k][1]);
  if (B.needEl && RES[B.needEl]) r.push(`Seltener Stein: braucht beim Kombinieren einen ${RES[B.needEl].n}-Stein aus dem Lager`);
  if (B.pike)
    r.push(
      `Lanzenwall: +${B.pike} Schaden gegen Reiterei; von vorn kein Sturmangriff gegen sie, anstürmende Reiterei erleidet ${B.pike * 3} Schaden`
    );
  return r.map(x => {
    const i = x.indexOf(':');
    return i > 0 ? [x.slice(0, i).trim(), x.slice(i + 1).trim()] : [x, ''];
  });
}
const abil = B =>
  [B.dx, B.d, ...abilList(B).map(([n, t]) => (t ? n + ': ' + t : n))].filter(Boolean).join(' · ') || '—';
/* Pool unter dem Feld (Aufstellen): Reserve, Regimenter auf dem Feld, Charaktere, Gegenstände.
   Antippen und dann das Feld antippen – oder ziehen (am Handy kurz halten). Vom Feld zurück in den Pool ziehen = Reserve. */
/* Spieloptionen in der Volkswahl (Einzelspiel): kurze Übersicht, ändern über ⚙ (47-setup.js) */
function cfgHTML() {
  const c = S.cfg || CFG0;
  return `<div class="cfg cfgs"><span><b>${esc(S.army)}</b> <span class="note">${c.n} Heere · ${c.lives || 3} Leben · Gegner: ${seatSum(c)}</span></span><button class="btn sm" data-a="suOpen">⚙ Spieloptionen</button></div>`;
}
/* Befehlsleiste über der Karte beim Aufstellen: alles, was vor dem Kampf noch zu tun ist, ohne Scrollen.
   Knöpfe mit Klasse „todo“ leuchten, solange dort etwas offen ist. */
function cmdBar() {
  const gl = genOnField(),
    cur = STRAT[S.form],
    res = bench(),
    room = cap() - onboard().length,
    free = allCh().filter(ch => !chHost(ch)),
    b = [];
  /* Strategie: wählen (General da), General aufstellen (in Reserve) oder nicht verfügbar */
  if (gl)
    b.push(
      `<button class="btn cmd${cur ? ' set' : ' todo'}" data-a="stratM">${ico(cur ? cur.ic : 'b-flag')}<span><small>Strategie</small>${cur ? cur.n : 'wählen!'}</span></button>`
    );
  else if (genRes())
    b.push(
      `<button class="btn cmd todo" data-a="genUp">${ico('b-flag')}<span><small>Strategie</small>${genName(S.fac)} aufstellen</span></button>`
    );
  else
    b.push(
      `<button class="btn cmd off" data-a="stratM">${ico('b-flag')}<span><small>Strategie</small>ohne ${genName(S.fac)}</span></button>`
    );
  if (free.length)
    b.push(
      `<button class="btn cmd todo" data-a="chsel" data-v="${free[0].id}">${chSVG(free[0].c)}<span><small>Charaktere</small>${free.length} ohne Regiment</span></button>`
    );
  /* schmaler Schirm: Karte zeigt beim Aufstellen nur die eigene Hälfte (mapHalf) – hier umschalten */
  /* mit 42-deploy-zoom.js sitzt dieser Umschalter als Knopf in der Karte (bei + − ⟲) */
  if (mapHalfOk() && typeof dzBind !== 'function')
    b.push(
      `<button class="btn cmd mapb" data-a="mapFull">${ico('b-map')}<span><small>Karte</small>${S.mapFull ? 'nur meine Hälfte' : 'ganz zeigen'}</span></button>`
    );
  /* mit 42-deploy.js steht die ganze Heerliste unter der Karte – der Reserve-Streifen hier entfällt */
  return b.join('') + (typeof dpBar === 'function' ? '' : rsvStrip(res, room));
}
/* Beim Aufstellen genügt die eigene Hälfte – außer die Karte stellt seitlich auf oder der Gegner wird gezeigt */
const mapHalfOk = () => S.phase === 'build' && S.step === 'deploy' && !isLat(S.map) && !S.prev,
  mapHalf = () => mapHalfOk() && !S.mapFull;
/* Reserve direkt über der Karte: kleine Marken zum Antippen oder Ziehen – aufstellen ohne Scrollen.
   Die ausführlichen Karten (Werte, Charakter, Ausrüstung) stehen weiter unter der Karte (fieldBar). */
function rsvStrip(res, room) {
  if (!res.length) return '';
  const head =
    room > 0
      ? `<b class="todo">Feld ${onboard().length}/${cap()} · ${room} ${room > 1 ? 'Plätze' : 'Platz'} frei</b>`
      : `<b>Feld voll (${cap()}/${cap()})</b><small>Reserve: ${res.length}</small>`;
  return `<div class="rsv"><div class="rsvh">${head}</div><div class="rsvl">${res
    .map(
      u =>
        `<button class="rsvc${S.selU.includes(u.uid) ? ' sel' : ''}" data-a="unit" data-v="${u.uid}" data-drag="${u.uid}" title="${uname(u.t, u.el)}"><span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}</span><small>${uname(u.t, u.el)}</small></button>`
    )
    .join('')}</div></div>`;
}
/* Strategie-Fenster: empfohlene Pläne zuerst (mit Begründung aus dem Heer), unpassende ausgegraut mit dem, was fehlt */
function stratModal() {
  const gl = genOnField(),
    on = onboard(),
    best = stratBest(on),
    L = Object.entries(STRAT)
      .map(([k, f]) => ({ k, f, fit: stratFit(k, on), top: best.indexOf(k) }))
      .sort((a, b) => (a.top < 0 ? 9 : a.top) - (b.top < 0 ? 9 : b.top) || b.fit.ok - a.fit.ok),
    cards = L.map(({ k, f, fit, top }) => {
      const ok = gl && fit.ok;
      return `<button class="scard${S.form === k ? ' on' : ''}${top >= 0 ? ' top' : ''}" data-a="form" data-v="${k}"${ok ? '' : ' disabled'}><span class="sh">${ico(f.ic)}<b>${f.n}</b>${top >= 0 ? '<small class="rec">empfohlen</small>' : ''}${S.form === k ? '<small class="cur">gewählt</small>' : ''}</span><span class="sw${fit.ok ? '' : ' no'}">${fit.ok ? '✓' : '✗'} ${fit.why}</span><span class="sd">${f.d}</span><span class="sv">Vorbild: ${f.hist}</span></button>`;
    }).join('');
  return `<div class="smin"><div class="reph"><h2>Strategie des Generals</h2><button class="btn sm" data-a="stratM">✕</button></div><p class="note">${gl ? `${genName(S.fac)} (Stufe ${gl}) befiehlt das ganze Heer – je höher die Stufe, desto schneller greifen seine Befehle. Empfohlen ist, was zu deinen aufgestellten Regimentern passt. Die Wahl stellt sie passend auf und zeigt den Plan auf der Karte.` : genRes() ? genResTxt() : `Ohne ${genName(S.fac)} keine Strategie – ihn gibt es im Reiter „Charaktere“ beim Bauen.`}</p><div class="scards">${cards}</div></div>`;
}
/* Glückwunsch: Aus dem Bau ist eine seltene Einheit geworden (S.rareNew setzt buildFromStash in 31-actions.js) */
function rareModal() {
  const u = gu(S.rareNew.uid),
    T = u && U[u.t];
  if (!T) return '';
  const ab = T.ab ? `<p class="rab"><b>${T.ab[0]}</b> – ${T.ab[1]}</p>` : '';
  return `<div class="smin rwin"><div class="rsp" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div><p class="rkick">✦ Glückwunsch ✦</p><h2>Seltene Einheit!</h2><div class="rtok"><span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}</span></div><h3>${T.n}</h3><p class="note">statt ${U[S.rareNew.base] ? U[S.rareNew.base].n : 'der gewöhnlichen Einheit'}${typeof roleTag === 'function' && roleTag(u.t) ? ' · ' + roleTag(u.t) : ''}</p>${typeof sv === 'function' ? `<p>${sv(u, isSingle(u.t) ? 0 : troopsOf(u))}</p>` : ''}${ab}${T.d ? `<p class="note">${T.d}</p>` : ''}<button class="btn pri rok" data-a="rareOk">Ins Heer!</button></div>`;
}
/* noUnits: nur Charaktere und Gegenstände (die Regimenter zeigt dann die Heerliste, 42-deploy.js) */
function fieldBar(noUnits) {
  const res = bench(),
    on = onboard(),
    chs = allCh(),
    its = S.stash.map((st, i) => [st, i]).filter(([st]) => st.type === 'rel');
  const ux = (u, f) =>
      `<button class="fchip${f ? ' onf' : ''}${S.selU.includes(u.uid) ? ' sel' : ''}" data-a="unit" data-v="${u.uid}" data-drag="${u.uid}"><span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}</span><small>${uname(u.t, u.el)}${u.s > 1 ? ' ' + '★'.repeat(u.s) : ''}<em>${isSingle(u.t) ? 'Einzelkämpfer' : curTroops(u) + ' Mann'}${u.ch ? ' · ' + CHR[u.ch.c].n : ''}</em></small></button>`,
    cx = ch => {
      const h = chHost(ch);
      return `<button class="fchip ch${S.selC === ch.id ? ' sel' : ''}" data-a="chsel" data-v="${ch.id}" data-dragc="${ch.id}"><span class="ti">${chSVG(ch.c)}</span><small>${CHR[ch.c].n}<em>${h ? U[h.t].n : 'frei'}${eqList(ch).length ? ' · ' + eqList(ch).map(([sl]) => SLI[sl]).join('') : ''}</em></small></button>`;
    },
    ix = ([st, i]) =>
      `<button class="fchip it${S.selS.length === 1 && S.selS[0] === i ? ' sel' : ''}" data-a="fitem" data-v="${i}" data-dragi="${i}"><span class="ti">${itemSVG(st)}</span><small>${RELI[st.r].n}</small></button>`,
    sec = (h, body) => `<div class="fsec"><h4>${h}</h4><div class="fl">${body}</div></div>`,
    full = on.length >= cap();
  const units = noUnits
    ? ''
    : sec(
        `Reserve <span>${res.length}</span>${full ? ' <span class="full">Feld voll</span>' : ''}`,
        res.length ? res.map(u => ux(u)).join('') : '<span class="none">alle aufgestellt</span>'
      ) +
      sec(
        `Auf dem Feld <span>${on.length}/${cap()}</span>`,
        on.length ? on.map(u => ux(u, 1)).join('') : '<span class="none">–</span>'
      );
  return (
    units +
    sec(
      `Charaktere <span>${chs.length}</span>${chs.some(ch => !chHost(ch)) ? ` <span class="full">${chs.filter(ch => !chHost(ch)).length} ohne Regiment</span>` : ''}`,
      chs.length ? chs.map(cx).join('') : '<span class="none">–</span>'
    ) +
    (its.length ? sec(`Gegenstände <span>${its.length}</span>`, its.map(ix).join('')) : '')
  );
}
/* Schlachtergebnis: öffnet sich nach jedem Kampf als Fenster – Ausgang, Auszeichnungen, Leistung je Regiment */
/* Auswertung des eigenen Schlachtplans im Ergebnis-Fenster */
function planLine(R) {
  const P = R.plan && R.plan[0];
  if (!P || !STRAT[P.form]) return '';
  const b = [`${P.done} von ${P.n} Regimentern haben ihren Befehl ausgeführt und gekämpft`];
  if (P.led < P.n) b.push(`${P.n - P.led} blieben ohne Befehl`);
  if (P.flank != null) b.push(`die Flanke stand nach ${P.flank} s`);
  if (P.gen != null) b.push(`der General fiel nach ${P.gen} s, seine Befehle galten weiter`);
  return `<br><span class="rplan"><b>Plan „${STRAT[P.form].n}“:</b> ${b.join(' · ')}.</span>`;
}
function repPage() {
  const R = S.res;
  if (!R || !R.rep) return '';
  const win = R.out === 'win',
    why =
      R.kd === 1
        ? 'Das gegnerische Lager ist gefallen.'
        : R.kd === 0
          ? 'Dein Lager ist gefallen.'
          : R.brk === 1
            ? 'Die gegnerische Armee ist gebrochen.'
            : R.brk === 0
              ? 'Deine Armee ist gebrochen.'
              : R.timeout
                ? 'Zeitlimit erreicht – entschieden nach verbliebener Kampfkraft.'
                : 'Ein Heer wurde vernichtet.',
    mx = Math.max(1, ...R.rep.map(r => r.dd)),
    mine = R.rep.filter(r => r.side === 0),
    foe = R.rep.filter(r => r.side === 1),
    /* Verluste einer Seite: Mann (ohne Einzelkämpfer) und vernichtete Regimenter */
    loss = L => {
      const n0 = L.reduce((s, r) => s + (r.sg ? 0 : r.n0), 0),
        n = L.reduce((s, r) => s + (r.sg ? 0 : r.n), 0);
      return { m: n0 - n, n0, d: L.filter(r => !r.alive).length, k: L.length };
    },
    lm = loss(mine),
    lf = loss(foe),
    nm = r => U[r.t].n,
    ic = (r, side) => `<span class="ti">${tokSVG(r.t, side, r.st, r.el)}</span>`,
    top = (L, f) => L.slice().sort((a, b) => f(b) - f(a))[0],
    /* Auszeichnungen: wer hat am meisten ausgeteilt, vernichtet, eingesteckt */
    aw = [
      ['Schlachtentscheider', top(mine, r => r.dd), r => `${r.dd} Schaden`],
      ['Vernichter', top(mine, r => r.kl * 1000 + r.dd), r => (r.kl ? `${r.kl} Regiment${r.kl > 1 ? 'er' : ''} vernichtet` : '')],
      ['Fels in der Brandung', top(mine.filter(r => r.alive), r => r.dt), r => (r.dt ? `${r.dt} Schaden eingesteckt, steht` : '')]
    ]
      .map(([h, r, f]) => r && f(r) && `<div class="aw"><small>${h}</small>${ic(r, 0)}<b>${nm(r)}</b><em>${f(r)}</em></div>`)
      .filter(Boolean)
      .join(''),
    tab = (L, side) => {
      L = L.slice().sort((a, b) => b.dd - a.dd);
      return `<table class="rept"><thead><tr><th>Einheit</th><th>Schaden</th><th>erlitten</th><th title="vernichtete Regimenter">Vern.</th><th>Mann</th></tr></thead><tbody>${L.map(
        r =>
          `<tr class="${r.alive ? (r.flee ? 'fl' : '') : 'dead'}"><td>${ic(r, side)}<span class="rn">${nm(r)}${r.ch && CHR[r.ch] ? `<small>${CHR[r.ch].n}</small>` : ''}<small>${r.alive ? (r.flee ? 'auf der Flucht' : r.fl ? `floh ${r.fl}×, gesammelt` : 'steht') : 'vernichtet'}</small></span></td><td><b>${r.dd}</b><span class="bar"><span style="width:${(100 * r.dd) / mx}%"></span></span></td><td>${r.dt}</td><td>${r.kl || ''}</td><td>${r.sg ? (r.alive ? '1' : '0') : `${r.n}/${r.n0}`}</td></tr>`
      ).join('')}</tbody></table>`;
    },
    /* Gegenstände im eigenen Heer: Träger und Wirkung (Verbrauchsgüter gemessen, Waffe/Rüstung/Dornen geschätzt) */
    gearT = (() => {
      const rows = [];
      for (const r of mine) {
        const g = r.gx || {};
        const fx = (sl, id, q) => {
          const L = [];
          if (sl === 'w' && g.w) L.push(`≈ ${g.w} Zusatzschaden`);
          if (sl === 'r' && g.r) L.push(`≈ ${g.r} Schaden abgewehrt`);
          if (id === 'va' && g.l) L.push(`+${g.l} LP durch Lebensraub`);
          if (id === 'th' && g.th) L.push(`≈ ${g.th} Dornenschaden`);
          if (sl === 'c') {
            const u = g.u;
            if (!u) L.push('nicht eingesetzt');
            else
              L.push(
                `eingesetzt nach ${u.t} s` +
                  (u.hp ? ` · +${u.hp} LP geheilt` : '') +
                  (u.d ? ` · ${u.d} Schaden` : '') +
                  (u.k === 'rage' ? ` · +${u.v} Angriff für 8 s` : u.k === 'ward' ? ` · +${u.v} Rüstung für 8 s` : u.k === 'haste' ? ` · ${u.v} % schneller für 10 s` : u.k === 'rally' ? ' · Mutprobe gerettet' : '')
              );
          }
          if (!L.length) L.push(`<span class="note">${relDescQ(id, q) || RELI[id].d || ''}</span>`);
          return L.join(' · ');
        };
        const who = ch => `${nm(r)}${ch && CHR[r.ch] ? ` <small>${CHR[r.ch].n}</small>` : ''}`;
        (r.gi || []).forEach(([sl, id, q]) => RELI[id] && rows.push([sl, id, q, who(0), fx(sl, id, q)]));
        (r.cgi || []).forEach(([sl, id, q]) => RELI[id] && rows.push([sl, id, q, who(1), fx(sl, id, q)]));
      }
      if (!rows.length) return '';
      return `<h3>Gegenstände</h3><table class="rept rgi"><thead><tr><th>Gegenstand</th><th>Träger</th><th>Wirkung</th></tr></thead><tbody>${rows
        .map(
          ([sl, id, q, w, f]) =>
            `<tr><td><span class="ti">${itemSVG({ type: 'rel', r: id, q })}</span><span class="rn">${RELI[id].n}<small>${SLI[sl]} ${SLN[sl]}${q > 2 ? ` · Güte ${q}` : ''}</small></span></td><td>${w}</td><td>${f}</td></tr>`
        )
        .join('')}</tbody></table><p class="note">≈ geschätzt aus dem Anteil des Gegenstands an Angriff bzw. Rüstung.</p>`;
    })(),
    sc = S.scB && S.scB[S.round] != null ? `<b>+${S.scB[S.round]} Score</b> · gesamt ${runScore()}` : '';
  return `<div class="repin ${win ? 'win' : 'loss'}"><div class="reph"><h2>${win ? 'Sieg' : 'Niederlage'}</h2><button class="btn sm" data-a="report" title="Fenster schließen und das Schlachtfeld ansehen">✕</button></div><p class="rwhy">${why}${planLine(R)}${sc ? `<br>${sc}` : ''}</p><div class="rsum"><div><small>Deine Verluste</small><b>${lm.m}</b> Mann<em>${lm.d} von ${lm.k} Regimentern</em></div><div><small>Feindliche Verluste</small><b>${lf.m}</b> Mann<em>${lf.d} von ${lf.k} Regimentern</em></div><div><small>Dauer</small><b>${Math.round(R.dur)}</b> s<em>Moral ${Math.round(R.mor[0])} : ${Math.round(R.mor[1])}</em></div></div>${aw ? `<div class="aws">${aw}</div>` : ''}<h3>Dein Heer</h3>${tab(mine, 0)}${gearT}<details class="rfoe"><summary>Feindliches Heer: ${esc(S.ename || '')}</summary>${tab(foe, 1)}</details><div class="rfoot">${btn('report', 'Schlachtfeld ansehen')}${btn('next', 'Weiter', false, 'main')}</div></div>`;
}
/* Formation eines Regiments (fest im Profil; Befehle gibt der General über seine Strategie) */
function ordUI(u) {
  const k = fmOf(u.t),
    F = FM[k];
  const h = F ? `<span class="olab">Formation:</span><span class="ofm">${F.ic ? ico(F.ic) : ''}${F.n}</span>` : '';
  const lead = u.ch
    ? `Geführt von ${CHR[u.ch.c].n} (${RKN[CHR[u.ch.c].rk]}) – immer in Befehlsweite.`
    : 'Folgt dem Plan des Generals, wenn es in Befehlsweite steht – sonst handelt es selbst.';
  return { h, d: `${F && k !== 'line' ? F.n + ': ' + F.d + ' ' : ''}${lead}` };
}
function chPanel() {
  const sel = S.selS,
    one = sel.length === 1 && S.stash[sel[0]],
    stOne = one && one.type === 'st' && !RES[one.k].el,
    relOne = one && one.type === 'rel',
    mine = allCh();
  const card = ch => {
    const C = CHR[ch.c],
      h = chHost(ch);
    return `<div class="offu${S.selC === ch.id ? ' on' : ''}"><span class="ti">${chSVG(ch.c)}</span><div><strong>${C.n}</strong> <span class="tag">${C.free ? 'General · kostenlos' : `${RKN[C.rk]}${ch.q ? ` · Güte ${ch.q}` : ''}`}</span><details class="chd"><summary>Wirkung & Befehlsradius</summary>${chExplain(ch.c, ch.q)}</details>${eqList(ch).length ? `<p>Trägt ${eqList(ch).map(([sl, r]) => SLI[sl] + ' ' + RELI[r].n).join(', ')}.</p>` : ''}<p class="hint2">Kämpft im Regiment mit: ${champOf(ch).hp} LP, Angriff ${champOf(ch).atk}.</p><p class="hint2">${h ? `Führt: <b>${U[h.t].n}</b>` : 'Im Stab – beim Aufstellen einem Regiment zuweisen'}</p><div class="cbt">${relOne && !C.free ? btn('equipC', `Tragen: ${RELI[one.r].n}`).replace('data-a="equipC"', `data-a="equipC" data-v="${ch.id}"`) : ''}</div></div></div>`;
  };
  return (
    `<h2>Charaktere</h2><p class="hint2 one">Schließen sich einem Regiment an (Werte, Fähigkeit, Befehlsradius). Ein Tipp wirbt an; edlere Steine im Rezept machen den Charakter stärker.</p>` +
    (mine.length ? `<h3>Dein Stab</h3>${mine.map(card).join('')}` : '') +
    chRecruitList(sel)
  );
}
const urow = (u, click) => {
  const T = U[u.t];
  return `<${click ? 'button' : 'div'} class="urow${S.selU.includes(u.uid) && click ? ' sel' : ''}"${click ? ` data-a="unit" data-v="${u.uid}"` : ''}><span class="ti">${tokSVG(u.t, click ? 0 : 1, u.s, u.ench || u.el)}</span><span><strong>${uname(u.t, u.el)}${qStr(u)}</strong> <span class="tag${T.rare ? ' rtag' : ''}">${T.rare ? '✦ Selten' : 'Stufe ' + T.tier}</span>${u.ch ? ` <span class="tag">${CHR[u.ch.c].n}</span>` : ''}${typeof unitTags === 'function' ? unitTags(u) : ''}${click ? ` <span class="tag">${u.pos ? 'Feld' : 'Reserve'}</span>` : ''}${statBlock(u, true)}${abilH(T, u)}${magicTags(u).length ? `<p class="mtags">${tagsHTML(magicTags(u))}</p>` : ''}${insTxt(u)}</span></${click ? 'button' : 'div'}>`;
};
function propBox(t, u, rest) {
  const P = U[t],
    c = CL[P.cls],
    row = (k, v) => `<span><small>${k}</small><b>${v}</b></span>`;
  if (P.king)
    return `<div class="props">${row('Tempo', 'steht')}${row('Größe', fmt(c.r))}${row('Sicht', P.king ? (P.vis || 2) * 10 + ' rundum' : Math.min(95, Math.round((P.vis || 2) * 18)) + ' nach vorn (90°)')}${row('Versorgt', '20')}</div>`;
  if (rest)
    return `<div class="props">${row('Klasse', c.n)}${row('Wattiefe', c.wd > 9 ? '∞' : fmt(c.wd))}${row('Wald · Sumpf', '×' + fmt(c.fo) + ' · ×' + fmt(c.sw))}${row('Dichte', P.den || '–')}</div>`;
  return `<div class="props">${row('Truppen', isSingle(t) ? 'Einzelkämpfer' : u ? curTroops(u) : P.tr)}${row('Tempo', fmt(P.spd))}${row('Klasse', c.n)}${row('Reichweite', P.rng ? P.rng * 10 : P.line ? P.line * 10 + ' (Schuss)' : P.nomelee ? '–' : 'Nahkampf')}${row('Sicht', P.king ? (P.vis || 2) * 10 + ' rundum' : Math.min(95, Math.round((P.vis || 2) * 18)) + ' nach vorn (90°)')}${row('Wattiefe', c.wd > 9 ? '∞' : fmt(c.wd))}${row('Wald · Sumpf', '×' + fmt(c.fo) + ' · ×' + fmt(c.sw))}${row('Dichte', P.den || '–')}${row('Disziplin', P.dis ? P.dis + '/10' : '–')}</div>`;
}
function evTxt(e) {
  const who = e.side ? 'Gegner' : 'Du',
    n = U[e.n] ? U[e.n].n : '',
    tn = e.tn && U[e.tn] ? U[e.tn].n : '',
    tag =
      (e.flank ? ' · Flanke' : e.rear ? ' · Rücken' : '') +
      (e.amb ? ' · Hinterhalt' : '') +
      (e.charge ? ' · Ansturm' : '') +
      (e.crit ? ' · kritisch' : '');
  /* Ereignisse der neuen Völker (19-volk-*.js) */
  if (typeof VTXT !== 'undefined' && VTXT[e.k]) return VTXT[e.k](e, who, n, tn);
  if (e.k === 'plan')
    return e.w === 'gen'
      ? `${who}: Der General ist gefallen – die letzten Befehle gelten weiter.`
      : `${who}: Plan geht auf – die Flanke steht.`;
  if (e.k === 'cmd') return `${who}: Der General gibt ${e.n} ${e.n === 1 ? 'Regiment' : 'Regimentern'} neue Befehle.`;
  if (e.k === 'flee') return `${who}: ${n} verliert den Mut und flieht!`;
  if (e.k === 'rally') return `${who}: ${n} sammelt sich wieder.`;
  if (e.k === 'brk') return `${who}: ${n} bricht durch – schneller und mit Wucht für die nächsten Schläge.`;
  if (e.k === 'rewind') return `${who}: ${n} dreht die Zeit zurück.`;
  if (e.k === 'use') return `${who}: ${n} setzt ${e.nm || 'einen Trank'} ein.`;
  if (e.k === 'chfall') return `${who}: ${CHR[e.c] ? CHR[e.c].n : 'Held'} in ${n} ist gefallen.`;
  if (e.k === 'revive') return `${who}: ${n} kehrt ins Leben zurück.`;
  if (e.k === 'soul') return `${who}: ${n} fängt die Seelen von ${tn} – sie kämpfen nun für ${e.side ? 'den Gegner' : 'dich'}.`;
  return e.k === 'terra'
    ? `${who}: ${n} verändert das Gelände.`
    : e.k === 'blink'
      ? `${who}: ${n} teleportiert sich.`
      : e.k === 'boom'
        ? `${who}: ${n} explodiert (−${e.v}).`
        : e.kill
          ? `${who}: ${n} besiegt ${tn}${tag}.`
          : e.k === 'heal'
            ? `${who}: ${n} heilt ${tn} (+${e.v}).`
            : e.k === 'hit' || e.k === 'shot'
              ? `${who}: ${n} ${e.k === 'shot' ? 'beschießt' : 'schlägt'} ${tn} (−${e.v})${tag}.`
              : '';
}
function cmbHint(u) {
  if (isK(u))
    return '<p class="cmb">Beschütze es: Fällt das Lager, ist die Schlacht verloren. Steht im hinteren Lagerstreifen.</p>';
  if (U[u.t].cre)
    return u.el.length > 1
      ? '<p class="cmb">Mischwesen: keine weitere Kombination.</p>'
      : `<p class="cmb">Mit einem Wesen eines anderen Elements kombinierbar:</p><div>${EK.filter(
          e => e !== u.el
        )
          .map(e => `<span class="ci">+ ${EL[e].n}-Wesen → <b>${U[CREC[mix(u.el, e)]].n}</b></span>`)
          .join('')}</div>`;
  if (isRareU(u.t))
    return `<p class="cmb">Seltene Einheit: keine Kombination. Mehr Sterne durch Verschmelzen mit ${U[u.t].src.map(t => U[t].n).join(', ')} (gleiche Sterne).</p>`;
  const b0 = u.t,
    own = new Set(S.units.filter(o => o !== u).map(o => o.t)),
    l = Object.entries(COMBO)
      .filter(([k]) => k.split('+').includes(b0))
      .map(([k, r]) => {
        const o = k.split('+').find(x => x !== b0);
        return { o, r };
      });
  if (!l.length)
    return `<p class="cmb">${U[u.t].tier >= 3 ? 'Höchste Stufe: keine weitere Kombination.' : 'Keine Kombination für diese Einheit.'}</p>`;
  l.sort((a, b) => own.has(b.o) - own.has(a.o));
  return `<p class="cmb">Kombinierbar mit (blau = vorhanden):</p><div>${l.map(({ o, r }) => `<span class="ci${own.has(o) ? ' own' : ''}">+ ${U[o].n} → <b>${uname(r, u.el)}</b></span>`).join('')}</div>`;
}
function selCard(u, side) {
  const T = U[u.t],
    ob =
      !side && !isK(u) && S.phase === 'build'
        ? `<div class="uos">${ordUI(u).h}<small>${ordUI(u).d}</small></div>`
        : '';
  return `<div class="scard"><div class="txt">${abT()}<strong>${uname(u.t, u.el)}${qStr(u)}</strong> <span class="tag${T.rare ? ' rtag' : ''}">${T.rare ? '✦ Selten' : 'Stufe ' + T.tier}</span>${side ? ' <span class="tag">Gegner</span>' : ''}${typeof unitTags === 'function' ? unitTags(u) : ''}${statBlock(u)}${magicTags(u).length ? `<p class="mtags">${tagsHTML(magicTags(u))}</p>` : ''}${abilH(T, u)}${u.ch ? `<p><b>${CHR[u.ch.c].n}</b> (${RKN[CHR[u.ch.c].rk]}): ${chTxt(u.ch)}</p>` : ''}${ABS ? '' : propBox(u.t, u, true)}${insTxt(u)}
</div><div class="full">${ob}${side ? '' : cmbHint(u)}${ABS ? '' : `<p>${isK(u) ? 'Steht still.' : 'Bewegt sich frei mit seinem Tempo, sucht Furten, wenn das Wasser zu tief ist, und greift an, was in Reichweite kommt.'}${T.rng ? ' Weicht Nahkämpfern aus, solange er nachlädt.' : ''}${T.heal ? ` Heilt Verbündete im Umkreis von ${(T.hr || 2) * 10}.` : ''}</p>`}</div></div>`;
}
/* Pick-Erklärung: alle Einheiten, Wesen, Charaktere und Gegenstände, die dieser Stein ermöglicht – ✓ = Partner liegt schon im Lager */
/* Lager-Ausbauten als Zeile (alte Werkstatt-Einträge aus früheren Spielständen werden übergangen) */
const insTxt = u => {
  const n = (u.ins || []).filter(i => INSI[i]).map(i => INSI[i].n);
  return n.length ? `<p><b>Ausbauten:</b> ${n.join(', ')}</p>` : '';
};
/* Kurzfassung eines Draft-Steins: wie viele Rezepte, wie viele davon schon möglich */
function pkShort(it) {
  if (it.type === 'hero') return heroShort(it);
  if (it.type !== 'st' || !S.fac) return '';
  const h = hint(it),
    n = (h.match(/<span class="rc/g) || []).length,
    k = it.k,
    R = RES[k];
  const sb = R.el ? 'Element' : '';
  const un = [...h.matchAll(/<span class="rc( ok)?( \w+)?"><b>([^<]+)<\/b>/g)].map(m => {
    const ut = !m[2] && Object.keys(U).find(x => U[x].n === m[3] && U[x].fac === S.fac),
      t = m[2] ? `<i>${m[3]}</i>` : `${ut ? rtypSVG(roleOf({ t: ut })) : ''}${m[3]}`;
    return m[1] ? `<b>${t} ✓</b>` : t;
  });
  /* höchstens PKMAX Namen, der Rest als „+n weitere“ – so bleiben alle Karten gleich hoch (alles unter „ⓘ mehr“) */
  const PKMAX = 3,
    cut = un.length > PKMAX + 1 ? un.slice(0, PKMAX).concat(`<em>+${un.length - PKMAX} weitere</em>`) : un;
  return `<span class="pks">${un.length ? `<span class="pku">${cut.map(x => `<span class="pun">${x}</span>`).join('')}</span>` : ''}${[
    n ? '' : 'keine Einheit',
    sb,
    stQ(it) > 1 ? `Güte ${stQ(it)}` : ''
  ]
    .filter(Boolean)
    .join(' · ')}</span>`;
}
function hint(it) {
  if (it.type !== 'st' || !S.fac) return '';
  const k = it.k,
    n = it.n || 1,
    R = RES[k],
    have = x => S.stash.filter(st => st.type === 'st' && st.k === x).length + (x === k ? n : 0),
    its = [],
    chip = (ok, name, how, cls) =>
      `<span class="rc${ok ? ' ok' : ''}${cls ? ' ' + cls : ''}"><b>${name}</b> <i>${how}${ok ? ' ✓' : ''}</i></span>`,
    rows = [];
  if (R.el) {
    rows.push(
      chip(
        true,
        'Alchemie',
        ESR.includes(k)
          ? 'seltener Stein – mit anderen kombinieren; was entsteht, zeigt erst der Versuch'
          : 'mit anderen Element-Steinen kombinieren; was entsteht, zeigt erst der Versuch',
        'it'
      )
    );
  } else {
    Object.entries(RECF[S.fac])
      .filter(([p]) => p.includes(k))
      .map(([p, t]) => {
        const o = p[0] === k ? p[1] : p[0],
          ok = o === k ? have(k) >= 2 : have(o) > 0;
        return [ok, chip(ok, U[t].n, o === k ? '2× ' + FAMN[k] : '+ ' + FAMN[o])];
      })
      .sort((a, b) => b[0] - a[0])
      .forEach(r => rows.push(r[1]));
    if (S.fac === 'de' && (k === 't' || k === 'k')) rows.push(chip(false, 'Wesen', '+ Element-Stein'));
    Object.values(CHR)
      .filter(C => C.fac === S.fac && C.need.includes(k))
      .forEach(C => {
        const rest = C.need.slice();
        rest.splice(rest.indexOf(k), 1);
        rows.push(
          chip(
            rest.every(x => have(x) > 0),
            C.n,
            `Charakter, ${C.need.map(x => FAMN[x]).join(' + ')}`,
            'ch'
          )
        );
      });
  }
  const g = stQ(it),
    gq =
      !R.el && g > 1
        ? `<span class="sbl gq">Güte ${g}: macht eine Einheit besser – mit einem Partner der Güte 1 bekommt sie ${qFx(g - 1)}.</span>`
        : '';
  const opp = S.opp && S.opp.plan === k ? '<span class="sbl op">Dein Gegner sammelt das</span>' : '';
  const itl = its.length ? `<span class="itl">◆ Werkstatt: ${its.join(' · ')}</span>` : '';
  return `<span class="rcs">${rows.join('') || '<span class="rc"><i>kein Rezept für dein Volk</i></span>'}</span>${itl}${gq}${opp}`;
}
/* Kurzbeschreibung einer Karte für die Routenwahl */
const MSUM = {
  rivers: 'Fluss',
  lakes: 'See',
  hills: 'Hügel',
  forest: 'Wald',
  swamp: 'Sumpf',
  rubble: 'Geröll',
  ruins: 'Ruinen',
  village: 'Dorf',
  fields: 'Felder',
  hedges: 'Hecken',
  lava: 'Lava'
};
/* Kartenwahl nach der Schlacht: Fenster in der Mitte mit den Schlachtfeldern als Karten, Rangliste aufklappbar */
function routeModal() {
  const me = rankOrder().findIndex(x => x.n === '') + 1,
    cards = (S.ropts || [])
      .map(
        i =>
          /* besonderes Schlachtfeld (33-heroes.js): Karte golden umrahmt */
          `<button class="scard${S.rspec && S.rspec.i === i ? ' spec' : ''}" data-a="route${i}"><span class="sh">${ico('b-map')}<b>${MAPS[i].n}</b></span><span class="sd">${MAPS[i].d || ''}</span><span class="sv">${mapSum(MAPS[i])}</span>${typeof routeTag === 'function' ? routeTag(i) : ''}</button>`
      )
      .join('');
  return `<div class="smin"><div class="reph"><h2>Nächstes Schlachtfeld</h2><button class="btn sm" data-a="rmap" title="Fenster schließen">✕</button></div><p class="note">${S.msg || ''}</p><div class="scards">${cards}</div><details class="rfoe"><summary>Rangliste – du bist auf Platz ${me}</summary>${rankHTML()}</details></div>`;
}
const mapSum = M =>
  [
    ...(M.big ? ['<b>großes Feld</b>'] : []),
    ...Object.keys(MSUM)
      .filter(k => M[k] && M[k].length)
      .map(k => MSUM[k])
  ].join(' · ');
/* Neue Ansicht: nach oben; Schlachtbeginn: Schlachtfeld in die Mitte */
let lastView = '';
function scrollView() {
  const v = S.phase + '/' + S.step;
  if (v === lastView || typeof window === 'undefined' || !window.scrollTo) return;
  const was = lastView;
  lastView = v;
  if (!was) return;
  requestAnimationFrame(() => {
    if (S.phase === 'battle') $('board').scrollIntoView({ block: 'center', behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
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
      ['build', 'Bauen'],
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
    `<span><b>${S.map.n}</b> · Schlacht ${roundTxt()}</span><span>Gegner <b>${S.opp && S.opp.fac ? FAC[S.opp.fac].n : '–'}</b></span><span>Wetter <b>${WX[S.wx].n}</b></span><span>Siege <b>${(S.tab[""] || { w: 0 }).w}</b></span><span>Aktuell aufgestellt <b>${onboard().length}</b>/${cap()}</span>`;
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
    st += `<span class="blog"><span class="tm">${Math.round(f.t)} s</span> ${e ? evTxt(e) : ''}</span>`;
    if (S.phase === 'result')
      st = `<b>${S.res.out === 'win' ? 'Sieg!' : 'Niederlage.'}</b>${S.res.tb ? ' Knapp entschieden – nach verbliebener Kampfkraft.' : ''} ${S.res.kd === 1 ? 'Das gegnerische Lager ist gefallen. ' : S.res.kd === 0 ? 'Dein Lager ist gefallen. ' : ''}${S.res.kd < 0 && S.res.brk === 1 ? 'Die gegnerische Armee ist gebrochen und flieht. ' : S.res.kd < 0 && S.res.brk === 0 ? 'Deine Armee ist gebrochen und flieht. ' : ''}${S.res.timeout ? 'Zeitlimit: entschieden nach verbliebener Lebenskraft. ' : ''}${S.scB && S.scB[S.round] != null ? `<b>+${S.scB[S.round]} Score</b> (gesamt ${runScore()}). ` : ''}`;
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
  if (bwrap) bwrap.classList.toggle('spec', !!(S.map && S.map.hsite && S.phase === 'build'));
  $('stratM').innerHTML = S.stratM && S.phase === 'build' && S.step === 'deploy' ? stratModal() : '';
  $('stratM').classList.toggle('on', !!(S.stratM && S.phase === 'build' && S.step === 'deploy'));
  const rn = !!(S.rareNew && S.phase === 'build' && gu(S.rareNew.uid));
  $('rareM').innerHTML = rn ? rareModal() : '';
  $('rareM').classList.toggle('on', rn);
  const rm = S.phase === 'route' && !S.routeHide && !!(S.ropts && S.ropts.length);
  $('routeM').innerHTML = rm ? routeModal() : '';
  $('routeM').classList.toggle('on', rm);
  $('rep').innerHTML = S.showRep && S.phase === 'result' ? repPage() : '';
  $('rep').classList.toggle('on', !!(S.showRep && S.phase === 'result'));
  $('facP').innerHTML =
    S.step === 'fac'
      ? `${S.mp ? '' : '<button class="btn mpgo" data-a="mpLobby">👥 Mehrspieler – mit Freunden spielen</button>' + cfgHTML()}<h2>Volk wählen</h2><div class="facs">${FK.map(
          f =>
            `<button class="facc${S.finf === f ? ' open' : ''}${mpTaken(f) || (!S.mp && S.cfg && !S.cfg.facs.includes(f)) ? ' dim' : ''}${S.fac === f ? ' sel' : ''}" data-a="fac" data-v="${f}"${mpTaken(f) || (S.mp && S.fac) || (!S.mp && S.cfg && !S.cfg.facs.includes(f)) ? ' disabled' : ''}><strong>${FAC[f].n}${mpTaken(f) ? ` <small>· ${esc(mpTaken(f))}</small>` : ''}</strong><p>${FAC[f].d}</p><span class="pinf" data-a="finf" data-v="${f}">${S.finf === f ? '× weniger' : 'ⓘ Einheiten & Besonderheiten'}</span>${
              S.finf !== f
                ? ''
                : `<small><b>Element-Steine:</b> ${FAC[f].el}</small><small><b>Einheiten:</b> ${UBASE.filter(
                    r => r[0] === f && r[3] && U[r[1]]
                  )
                    .map(r => r[2])
                    .join(', ')}</small>`
            }</button>`
        ).join('')}</div>`
      : '';
}
/* Aktionsknöpfe je Phase und Auswahl */
function actButtons(B, su) {
  let b = [];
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
      if (r0.t) {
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
      if (canMerge(a, c))
        b.push(
          btn('mergeA', `Verschmelzen → ${a.t !== c.t ? U[mergeT(a, c)].n + ' ' : ''}${'★'.repeat(a.s + 1)}`),
          `<p class="prev">→ ${prevMerge(isRareU(c.t) ? c : a)}</p>`
        );
      const k = comboOf(a, c);
      if (k) {
        b.push(
          btn('combineA', `Kombinieren → ${U[k].n} ${'★'.repeat(Math.min(a.s, c.s))}${U[k].needEl ? ` + ${RES[U[k].needEl].n}-Stein` : ''}`, U[k].needEl && !volkNeedOk(k, S.stash)),
          `<p class="prev">→ ${prevComb(a, c, k)} Eigene Fähigkeit: ${ownAb(k)}</p>`
        );
      } else if (a.t !== c.t && !canMerge(a, c)) b.push(btn('x', 'Keine Kombination', true));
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
    const pv = () =>
      b.push(
        !S.enemy
          ? btn('x', S.opp && S.opp.human ? 'Gegner stellt selbst auf' : 'Gegner nach dem Draft', true)
          : !hasRecon()
            ? btn('x', TROSS.on ? 'Gegner im Nebel (Aufklärung fehlt)' : 'Gegner im Nebel', true)
            : btn('prev', S.prev ? 'Gegner verbergen' : 'Gegner zeigen', false, S.prev ? 'on' : '')
      );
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
        b.push(...(TESTB ? [btn('autoP', 'Automatisch aufstellen · Test')] : []), btn('allRes', 'Alle in Reserve'), trossHTML(fieldMeta()));
        /* Strategie des Generals: Befehlsleiste über der Karte (cmdBar) und Fenster (stratModal) */
      }
      pv();
      /* Wetterkunde (Tross): je Stufe einmal je Schlacht neues Wetter – nicht im Mehrspieler, dort legt der Server
         das Wetter für beide Seiten fest */
      const wxN = S.mp ? 0 : trossLv(fieldMeta(), 'weather') - (S.wxUsed || 0);
      if (wxN > 0) b.push(btn('wx', `Wetterkunde: neues Wetter (jetzt ${WX[S.wx].n}${wxN > 1 ? `, noch ${wxN}-mal` : ''})`));
      b.push(
        btn('go', 'Zurück: Bauen').replace('data-a="go"', 'data-a="go" data-v="build"'),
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
  const nv = b.filter(x => / main"|data-v="(build|deploy)"|data-a="speed"/.test(x)),
    ot = b
      .filter(x => !nv.includes(x))
      .map(x =>
        /data-a="(build|enchA|equipA|mergeA|combineA|recruit|equipC)"/.test(x)
          ? x.replace('class="btn ', 'class="btn pri ')
          : x
      );
  /* nur neu schreiben, wenn sich etwas ändert: in der Schlacht läuft render() bis zu 11-mal je Sekunde –
     ein ersetzter Knopf zwischen Drücken und Loslassen schluckt sonst den Klick („Schneller“) */
  setHTML($('acts'), ot.join(''));
  /* Ist eine Einheit gewählt (ausrüsten, kombinieren), stehen die Knöpfe unten bei der Armee */
  if (document.body) document.body.classList.toggle('actsU', S.step === 'build' && S.selU.length > 0);
  $('selinfo').classList.toggle('dep', S.step === 'deploy' && !!su);
  setHTML($('navb'), nv.join(''));
  $('navb').classList.toggle('stack', S.phase === 'route');
}
/* Tross beim Aufstellen: aktive Heeresvorteile mit Stufe, Wirkung und Weg zur nächsten Stufe */
function trossHTML(M) {
  if (!TROSS.on) return '';
  const rows = Object.keys(META)
    .filter(k => trossN(M, k))
    .map(k => {
      const n = trossN(M, k),
        lv = trossLv(M, k),
        nx = TROSS_LV[lv];
      return `<div class="trs l${lv}">${ico(META[k].ic)}<span><b>${META[k].n} ${'I'.repeat(lv)}</b> ${META[k].t[lv - 1]} <small>– ${META[k].d}</small></span><small class="trn">${nx ? `${n}/${nx} → ${'I'.repeat(lv + 1)}` : 'voll'}</small></div>`;
    });
  return `<div class="tross"><p><b>Tross</b> – Vorteile deiner aufgestellten Regimenter. Gleiche sammeln sich: ${TROSS_LV.join(' / ')} Regimenter = Stufe I / II / III.</p>${rows.join('') || '<p class="note">Noch kein Vorteil – stell Regimenter auf.</p>'}</div>`;
}
/* Gewählte Einheit (eigene oder gegnerische) und Gegner-Vorschau */
function renderSel(B, su, se) {
  $('selinfo').innerHTML = su ? selCard(su, 0) : se ? selCard(se, 1) : '';
  $('enemyP').hidden = !(B && S.enemy && fullView());
  $('ename').textContent = S.ename || '';
  if (B && S.prev && S.enemy && fullView())
    $('enemy').innerHTML = S.enemy
      .map(
        u =>
          `<button class="urow${S.selE === u.uid ? ' sel' : ''}" data-a="esel" data-v="${u.uid}" style="text-align:left">${urow(u, false).replace(/^<div class="urow">|<\/div>$/g, '')}</button>`
      )
      .join('');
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
              `<button class="pki${S.pend === i ? ' sel' : ''}${S.dinf === i ? ' open' : ''}${!B || !canTake(it) ? ' dim' : ''}${it.type === 'st' && want.has(it.k) ? ' want' : ''}${it.type === 'st' && isRare(it) ? ' rare' : ''}" data-a="boost" data-v="${i}">${it.type === 'st' && want.has(it.k) ? '<span class="wantm" title="fehlt einer gemerkten Einheit">🔖</span>' : ''}<span class="pic">${itemSVG(it)}</span><span><strong>${itName(it)}</strong>${pkShort(it)}<span class="pinf" data-a="dinf" data-v="${i}">${S.dinf === i ? '× weniger' : 'ⓘ mehr'}</span>${S.dinf === i ? hint(it) : ''}</span></button>`
          )
          .join('')
      : S.mp && S.picks > 0
        ? `<p class="note mpw" style="grid-column:1/-1;margin:0">⏳ Warte auf das nächste Pack – es kommt, sobald ${esc(S.mp.from || 'der Nachbar')} gewählt hat.</p>`
        : `<p class="note" style="grid-column:1/-1;margin:0">Nächster Draft vor Schlacht ${S.round + (isDraftR(S.round) ? 2 : 1)}.</p>`) +
    (S.picks > 0 && S.ai && S.ai.length ? foesHTML() : '');
}
/* Lager: Rohstoffe und Steine (ohne Gegenstände) */
function renderStash(B) {
  /* Gegenstände (auch Talismane) stehen nur im Reiter „Ausrüsten“, nicht bei den Rohstoffen */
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
  $('bc').textContent = `Reserve ${bench().length} · Feld ${onboard().length}/${cap()}`;
  if (typeof invRender === 'function') invRender(); /* schwebende Inventar-Leiste (42-inv.js) */
}
/* Paare in der Armee: Verschmelzen (gleiche) und Kombinieren (Rezept) */
function armyPairs() {
  const prs = [],
    us = S.units;
  for (let i = 0; i < us.length; i++)
    for (let j = i + 1; j < us.length; j++) {
      const a = us[i],
        c = us[j];
      if (isK(a) || isK(c)) continue;
      if (canMerge(a, c)) prs.push({ k: 'm', a, c, res: mergeT(a, c), s: a.s + 1 });
      const r = comboOf(a, c);
      if (r) prs.push({ k: 'c', a, c, res: r, s: Math.min(a.s, c.s) });
    }
  return prs;
}
/* Armee als Chips (mit Hinweis auf mögliche Partner der gewählten Einheit) */
function renderChips(B, su, prs) {
  const us = S.units;
  const hasP = new Set(prs.flatMap(p => [p.a.uid, p.c.uid])),
    part = new Set(
      su ? prs.filter(p => p.a === su || p.c === su).map(p => (p.a === su ? p.c.uid : p.a.uid)) : []
    );
  $('chips').innerHTML = us.length
    ? us
        .map(
          u =>
            `<button class="chip${u.pos ? ' onf' : ''}${S.selU.includes(u.uid) ? ' sel' : ''}${part.has(u.uid) ? ' part' : ''}" data-a="unit" data-v="${u.uid}"${B && !isK(u) ? ` data-drag="${u.uid}"` : ''} aria-label="${uname(u.t, u.el)}">${u.pos ? '<span class="fd">Feld</span>' : ''}${B && hasP.has(u.uid) ? '<span class="cb" title="kombinierbar">+</span>' : ''}<span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}${u.ch ? `<span class="chm">${chSVG(u.ch.c)}</span>` : ''}</span><small>${uname(u.t, u.el)}${qStr(u)}${u.ch ? `<em class="chn">${CHR[u.ch.c].n} ${u.ch.lv}</em>` : ''}</small></button>`
        )
        .join('')
    : '<p class="note">Noch keine Einheiten. Wähle zwei Lagersteine und baue eine.</p>';
}
/* „Jetzt möglich“: bauen aus zwei Lagersteinen, verschmelzen, kombinieren */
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
          `<button class="opt${MP.has(t) ? ' bm' : ''}" data-a="pkb" data-v="${i},${j}">${oiT(t)}<span>${MP.has(t) ? '🔖 ' : ''}${U[t].cre ? 'Beschwören' : 'Bauen'}: ${U[t].n} <em>${sn(S.stash[i])} + ${sn(S.stash[j])}${ex >= 0 ? ' + ' + sn(S.stash[ex]) : ''}</em><em class="pv">→ ${prevBuild(t, q)}</em></span></button>`
      ),
      ...op
    ];
    /* Gegenstände anlegen: nur im Reiter „Ausrüsten“ (gearPanel) */
    /* Stufe 3 der neuen Völker braucht einen Element-Stein (19-volk.js): nennen, ohne ihn gesperrt */
    const pkNeed = p => p.k === 'c' && U[p.res].needEl && RES[U[p.res].needEl];
    prs.forEach(p => {
      const key = p.k + p.res + p.s + p.a.t + p.c.t;
      if (seen.has(key)) return;
      seen.add(key);
      op.push(
        `<button class="opt${p.k === 'c' && MP.has(p.res) ? ' bm' : ''}" data-a="pku" data-v="${p.k}${p.a.uid},${p.c.uid}"${pkNeed(p) && !volkNeedOk(p.res, S.stash) ? ' disabled' : ''}>${oiT(p.res)}<span>${p.k === 'c' && MP.has(p.res) ? '🔖 ' : ''}${p.k === 'm' ? 'Verschmelzen' : 'Kombinieren'}: ${U[p.res].n} ${'★'.repeat(p.s)}${p.k === 'c' ? ` <em>${U[p.res].cre ? 'Mischwesen' : 'Stufe ' + U[p.res].tier} · ${U[p.a.t].n} + ${U[p.c.t].n}${pkNeed(p) ? ` + ${RES[U[p.res].needEl].n}-Stein${volkNeedOk(p.res, S.stash) ? '' : ' (fehlt im Lager)'}` : ''}</em>` : typeof mergeIn === 'function' ? mergeIn(p.a, p.c) : ''}<em class="pv">→ ${p.k === 'm' ? prevMerge(isRareU(p.c.t) ? p.c : p.a) : prevComb(p.a, p.c, p.res)}</em></span></button>`
      );
    });
  }
  return op;
}
/* Reiter des Bauens (Truppen, Charaktere, Alchemie, Ausrüsten) und die Liste „Jetzt möglich“ mit Filter */
function renderTabs(B, op) {
  /* Reiter mit gelber Zahl: wie viele Möglichkeiten es dort gerade gibt */
  const chH = B && S.step === 'build' ? chPanel() : '',
    enH = B && S.step === 'build' ? enchPanel() : '',
    nReady = h => (h.match(/class="offc ready/g) || []).length,
    grH = B && S.step === 'build' && S.btab === 'gear' ? gearPanel() : '',
    TN = { units: op.length, off: nReady(chH), ench: nReady(enH), gear: S.stash.filter(x => x.type === 'rel').length };
  $('btabs').innerHTML =
    S.step === 'build'
      ? [
          ['units', 'Truppen'],
          ['off', 'Charaktere'],
          ['ench', 'Alchemie'],
          ['gear', 'Ausrüsten']
        ]
          .map(
            ([k, n]) =>
              `<button class="${S.btab === k ? 'on' : ''}" data-a="btab" data-v="${k}">${n}${TN[k] ? `<b class="tbn">${TN[k]}</b>` : ''}</button>`
          )
          .join('')
      : '';
  $('offP').innerHTML =
    B && S.step === 'build' && S.btab === 'off'
      ? chH
      : B && S.step === 'build' && S.btab === 'ench'
        ? enH
        : grH;
  /* Bildstreifen und Farben des Reiters (42-tabscene.js) */
  if (typeof tabScene === 'function') tabScene();
  if ((S.btab === 'off' || S.btab === 'ench' || S.btab === 'gear') && S.step === 'build') op = [];
  /* Filter über der Liste: Bauen / Verschmelzen / Kombinieren – kurze Liste statt langer Seite */
  const OK = { b: /<span>(Bauen|Beschwören)/, v: /<span>Verschmelzen/, k: /<span>Kombinieren/ },
    ocnt = k => op.filter(x => OK[k].test(x)).length,
    of = OK[S.ofl] && ocnt(S.ofl) ? S.ofl : 'all',
    shown = of === 'all' ? op : op.filter(x => OK[of].test(x));
  $('opts').innerHTML = op.length
    ? `<div class="ofl"><span class="lbl">Jetzt möglich</span>${[
        ['all', 'Alle', op.length],
        ['b', 'Bauen', ocnt('b')],
        ['v', 'Verschmelzen', ocnt('v')],
        ['k', 'Kombinieren', ocnt('k')]
      ]
        .filter(([, , n]) => n)
        .map(
          ([k, n, c]) =>
            `<button class="fch${of === k ? ' on' : ''}" data-a="ofl" data-v="${k}">${n} <b>${c}</b></button>`
        )
        .join('')}</div>` +
      (S.oall || shown.length <= 6
        ? shown.join('')
        : shown.slice(0, 6).join('') +
          `<button class="fch more" data-a="oall">… ${shown.length - 6} weitere zeigen</button>`)
    : '';
}
function render0() {
  const B = S.phase === 'build',
    ST = B ? S.step : S.phase;
  if (document.body && document.body.dataset) document.body.dataset.st = ST;
  tickFor = S.phase === 'battle' ? S.frames : null;
  scrollView();
  renderSteps(B, ST);
  renderStats();
  const su = B && S.selU.length === 1 && !S.selS.length ? gu(S.selU[0]) : null,
    se = B && S.selE && S.prev && S.enemy ? S.enemy.find(u => u.uid === S.selE) : null;
  boardRender(B || S.phase === 'wait');
  if (typeof gfxFit === 'function') gfxFit();
  bsPanels();
  renderStatus();
  renderActs(actButtons(B, su), su);
  renderSel(B, su, se);
  renderDraft(B);
  renderStash(B);
  const prs = armyPairs();
  renderChips(B, su, prs);
  renderTabs(B, buildOpts(B, prs));
  $('bench').innerHTML = S.units.length
    ? `<div class="abtw">${abT()}</div>` + S.units.map(u => urow(u, true)).join('')
    : '<p class="note">Noch keine Einheiten. Wähle zwei Lagersteine und baue eine.</p>';
}

/* Gegner im Draft: alle Heere mit Volk, Bilanz, Schwerpunkt – ab dem zweiten Pack eine Einschätzung,
   was sie aus ihren bisher gezogenen Steinen bauen könnten (nur aus dem, was sie gezogen haben, nicht aus ihrem Lager) */
function foeGuess(a) {
  const R = RECF[a.fac] || {},
    col = a.col || {},
    cand = Object.entries(R)
      .filter(([k]) => [...new Set(k)].every(c => (col[c] || 0) >= [...k].filter(x => x === c).length))
      .map(([k, t]) => ({ t, v: (U[t].val || 1) + (a.plan && k.includes(a.plan) ? 1.5 : 0) + [...k].reduce((s, c) => s + Math.min(3, col[c] || 0) * 0.2, 0) }))
      .sort((x, y) => y.v - x.v),
    seen = new Set(),
    now = cand.filter(x => !seen.has(x.t) && seen.add(x.t)).slice(0, 4).map(x => x.t),
    later = Object.keys(U)
      .filter(t => U[t].fac === a.fac && U[t].tier === 2 && U[t].par && U[t].par.every(p => cand.some(c => c.t === p)))
      .slice(0, 2),
    roles = {};
  now.forEach(t => (roles[roleG(t)] = (roles[roleG(t)] || 0) + 1));
  const lean = Object.entries(roles).sort((x, y) => y[1] - x[1])[0],
    LN = { linie: 'starke Linie', fern: 'viel Fernkampf', reiter: 'Reiterei', spezial: 'Spezialisten' },
    rare = ESR.reduce((s, k) => s + (col[k] || 0), 0),
    el = ESK.reduce((s, k) => s + (col[k] || 0), 0);
  return { now, later, lean: lean && lean[1] >= 2 ? LN[lean[0]] : '', rare, el };
}
function foesHTML() {
  const early = S.dr.p < 1 && S.round <= 1,
    rows = S.ai
      .map(a => {
        const t = S.tab[a.n] || { w: 0, l: 0 },
          next = S.opp && a.n === S.opp.n,
          known = a.col && Object.keys(a.col).length,
          g = known ? foeGuess(a) : null;
        return `<div class="foe${next ? ' next' : ''}"><div class="foeh"><b>${esc(a.n)}</b> <span class="tag">${a.fac ? FAC[a.fac].n : '?'}</span>${next ? ' <span class="tag nx">nächster Gegner</span>' : ''}<span class="foer">${t.w}:${t.l}</span></div>${
          known
            ? `<p>Sammelt ${a.plan ? '<b>' + RES[a.plan].n + '</b>' : 'noch ohne Schwerpunkt'}${g.el || g.rare ? ` · Element-Steine: ${g.el}${g.rare ? `, davon <b>${g.rare} selten</b>` : ''}` : ''}</p>` +
              (early
                ? '<p class="note">Einschätzung nach dem ersten Pack.</p>'
                : `<p>Könnte bauen: ${g.now.length ? g.now.map(x => '<b>' + U[x].n + '</b>').join(', ') : 'noch nichts Klares'}${g.later.length ? ` · später: ${g.later.map(x => U[x].n).join(', ')}` : ''}${g.lean ? ` · Tendenz: ${g.lean}` : ''}</p>`) +
              (next && a.rp && a.rp.length ? `<p class="note">Diese Runde genommen: ${a.rp.map(itName).join(', ')}</p>` : '')
            : '<p class="note">Ein Mensch – was er zieht, siehst du nur an den Packs, die zu dir kommen.</p>'
        }</div>`;
      })
      .join('');
  return `<details class="radar foes"${early ? '' : ' open'}><summary>Gegner im Überblick</summary><p class="note">Nach deinem Pick gibst du dieses Pack an <b>${giveTo()}</b> und bekommst das nächste von <b>${getFrom()}</b> (Pack 1 links, Pack 2 rechts).</p>${rows}</details>`;
}
/* Rangliste aller fünf Heere zwischen den Schlachten */
function rankHTML() {
  const L = rankOrder();
  const du = S.mp
    ? (S.mpLog || [])
        .map(
          l =>
            `<p class="note">Andere Schlacht: ${esc(mpSeatN(l.a))} gegen ${esc(mpSeatN(l.b))} – ${{ win: `${esc(mpSeatN(l.a))} siegt`, loss: `${esc(mpSeatN(l.b))} siegt` }[l.out]}.</p>`
        )
        .join('')
    : (S.duels || [])
        .map(
          d =>
            `<p class="note">Andere Schlacht: ${d.a} gegen ${d.b} – ${{ win: `${d.a} siegt`, loss: `${d.b} siegt` }[d.out]}.</p>`
        )
        .join('') + (S.duelRest ? `<p class="note">${S.duelRest} hat ausgesetzt.</p>` : '');
  return `<h3 class="sbh">Rangliste</h3><table class="rept rank"><tr><th>#</th><th>Heer</th><th>S</th><th>N</th><th>Pkt</th></tr>${L.map(
    (x, i) =>
      `<tr${x.n ? '' : ' class="me"'}><td>${i + 1}</td><td>${x.n || `<b>${esc(S.army || 'Du')}</b>`} <small>${x.f ? FAC[x.f].n : ''}</small></td><td>${x.t.w}</td><td>${x.t.l}</td><td><b>${rankPts(x.t)}</b></td></tr>`
  ).join(
    ''
  )}</table>${du}<p class="note">Sieg 3 Punkte. ${endless() ? `Der Feldzug endet mit deiner ${lives()}. Niederlage (noch ${livesLeft()} Leben).${aiPressNow() ? ` Die Feinde werden stärker: ${pressTxt(aiPressNow())}.` : ''}` : `Wer nach ${NB()} Schlachten vorn liegt, gewinnt den Feldzug.`}</p>`;
}

/* Anwerben: oben, was mit deinen Rohstoffen jetzt geht; darunter, was noch fehlt.
   Ein Tipp auf „Anwerben“ wählt die passenden Steine (beste Güte) selbst. */
function chRecruitList(sel) {
  const has = k => S.stash.filter(s => s.type === 'st' && s.k === k).length,
    L = Object.entries(CHR)
      .filter(([, C]) => C.fac === S.fac && !C.free)
      .map(([c, C]) => {
        const auto = chAuto(c),
          can = auto ? [1] : [],
          need = C.need.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {}),
          chips = Object.entries(need)
            .map(([k, n]) => {
              const ok = has(k) >= n;
              return `<span class="rc ${ok ? 'ok' : 'no'}">${n > 1 ? n + '× ' : ''}${FAMN[k]} ${ok ? '✓' : '– fehlt'}</span>`;
            })
            .join(''),
          k = chCheck(c, sel),
          aq = auto ? auto.reduce((a, i) => a + stQ(S.stash[i]), 0) - auto.length : 0,
          btns = auto
            ? btn(
                'recruit',
                `Anwerben<small>zahlt ${auto.map(i => stName(S.stash[i])).join(' + ')}${aq ? ` · Güte ${aq}` : ''} · Befehlsradius ${(CMDR[C.rk] || 15) + 5 * (CHLV - 1)}</small>`,
                false,
                'pri'
              ).replace('data-a="recruit"', `data-a="recruit" data-v="${c}|auto"`)
            : '',
          manual = k
            ? btn('recruit', `Mit deiner Auswahl${k.q ? ` (Güte ${k.q})` : ''}`).replace(
                'data-a="recruit"',
                `data-a="recruit" data-v="${c}"`
              )
            : '';
        const html = `<div class="offc${can.length ? ' ready' : ' dim'}"><div class="offh"><span class="ti">${chSVG(c)}</span><div><strong>${C.n}</strong> <span class="tag">${RKN[C.rk]}</span><details class="chd"><summary>Wirkung & Befehlsradius</summary>${chExplain(c, 0)}</details><div class="rcs">${chips}</div></div></div>${btns || manual ? `<div class="cbt">${btns}${manual}</div>` : ''}</div>`;
        return { html, ok: can.length > 0 };
      });
  const ok = L.filter(x => x.ok),
    no = L.filter(x => !x.ok);
  return (
    `<h3>Anwerben – jetzt möglich (${ok.length})</h3>` +
    (ok.length
      ? ok.map(x => x.html).join('')
      : `<p class="note">Mit deinen Rohstoffen geht gerade keiner.</p>`) +
    (no.length ? `<h3>Noch nicht möglich</h3>` + no.map(x => x.html).join('') : '')
  );
}

/* Marken für Magie und Auren: Farbe des Elements (bei Kombinationen beide Farben) */
const elBg = e =>
  !e
    ? '#e6b04a'
    : e.length > 1
      ? `linear-gradient(90deg,${[...e].map((c, i) => `${(EL[c] || EL.f).c} ${(i * 100) / e.length}% ${((i + 1) * 100) / e.length}%`).join(',')})`
      : (EL[e] || EL.f).c;
const tagsHTML = tags => tags.map(x => `<span class="mtag" style="--eb:${elBg(x.e)}">${x.t}</span>`).join('');
/* Reiter „Alchemie“ (für alle Völker gleich): 1–3 Element-Steine wählen und kombinieren.
   Was entsteht – Wesen, Charakter oder Gegenstand –, zeigt sich erst danach. */
function enchPanel() {
  /* Element-Steine und (seit 0.15) Kristall, Arkan, Kräuter, Silber, Stein; andere Rohstoffe nur, wenn drei gleiche
     zum Veredeln da sind (0.18, 19-refine.js) */
  const okA = st => alcOk(st) || refinable(st),
    el = S.stash.map((s, i) => ({ s, i })).filter(x => okA(x.s));
  S.alc = (S.alc || []).filter(i => okA(S.stash[i]));
  const n = S.alc.length,
    stone = st => `<span class="estone">${gemSVG(typeof st === 'string' ? { k: st } : st)}</span>`,
    /* drei runde Fassungen in der Form der Element-Steine – was herauskommt, verrät das Spiel nicht */
    cap = alcCap(S.alc.map(i => S.stash[i])),
    slots = [...Array(cap).keys()]
      .map(j => {
        const i = S.alc[j],
          st = i != null && S.stash[i];
        return st
          ? `<button class="eslot on" data-a="alcPick" data-v="${i}" title="herausnehmen"><span class="esock">${stone(st)}</span><small>${alcNm(st)}</small></button>`
          : `<span class="eslot"><span class="esock"></span><small>leer</small></span>`;
      })
      .join(''),
    chips = el
      .filter(x => !S.alc.includes(x.i))
      .map(
        x =>
          `<button class="echip" data-a="alcPick" data-v="${x.i}"${(typeof alcAllow === 'function' ? !alcAllow(S.alc.map(i => S.stash[i]), x.s) : n >= cap && !(isForm(x.s) && !S.alc.some(i => isForm(S.stash[i])))) ? ' disabled' : ''}>${stone(x.s)}${alcNm(x.s)}</button>`
      )
      .join('');
  /* Kombinieren nur mit Element-Steinen/Ausrüstungs-Rohstoffen; Veredeln bei drei gleichen Steinen */
  const sel = S.alc.map(i => S.stash[i]),
    refOk = canRefine3(sel),
    fw = sel.some(isForm) && sel.some(isElSt) /* Werkstoff mit Element-Steinen: Schmiede */,
    elOnly = n > 0 && sel.every(isElSt) /* Element-Steine allein: nur veredeln, sonst Werkstoff nötig */,
    cmbOk = n > 0 && sel.every(alcOk) && !refOk && !elOnly && (!fw || forgeOk(sel)); /* drei gleiche werden immer veredelt */
  const its = S.units
    .filter(u => eqList(u).length)
    .map(
      u =>
        `<div class="offc"><div class="offh"><span class="mdot" style="--eb:${RELI[eqList(u)[0][1]].c}"></span><div><strong>${U[u.t].n} ${'★'.repeat(u.s)}</strong><p>${elTxt(u)}</p></div></div></div>`
    )
    .join('');
  return (
    `<h3>Schmiede und Alchemie</h3><p class="note">Schmieden: ein Werkstoff (Kristall → Waffe, Stein → Rüstung, Silber → Banner, Arkan → Talisman, Kräuter → Trank) und so viele Element-Steine, wie seine Güte Plätze öffnet (bis 5). Grundsteine geben Werte, seltene Fähigkeiten. Mit Glück entsteht ein Artefakt – manchmal sogar ein Elementarwesen oder ein Elementar-Charakter.</p><div class="cbt"><button class="btn sm" data-a="alcBook">📖 Rezeptbuch (${alcbGet().length})</button></div>` +
    (el.length || S.alcOut
      ? `${typeof forgeMountHTML === 'function' ? forgeMountHTML(S.alc, sel) : `<div class="eslots">${slots}</div>`}<div class="cbt">${refOk ? `<button class="btn pri" data-a="${typeof alcGo === 'function' ? 'alcGo' : 'alcRefine'}" data-wk="schleif">Veredeln → ${alcNm(refineOut(sel[0]))}</button>` : `<button class="btn pri" data-a="${typeof alcGo === 'function' ? 'alcGo' : 'alcCombine'}"${typeof alcKind === 'function' ? ` data-wk="${alcKind(sel)}"` : ''}${cmbOk ? '' : ' disabled'}>${typeof alcVerb === 'function' ? alcVerb(sel) : fw ? 'Schmieden' : 'Kombinieren'}</button>`}</div>${forgeHint(sel)}${elOnly && !refOk ? '<p class="note">Element-Steine brauchen einen Werkstoff (Kristall, Stein, Silber, Arkan, Kräuter). Drei gleiche lassen sich veredeln.</p>' : ''}${alcOutHTML()}${chips ? `<div class="echips">${chips}</div>` : ''}`
      : '<p class="note">Keine Element-Steine im Lager – sie kommen im Draft; seltene (goldener Rand beim Kauf) etwa einmal je vier bis fünf Drafts.</p>') +
    `<h3>Ausgerüstet</h3>` +
    (its || '<p class="note">Noch kein Regiment trägt einen Gegenstand aus der Alchemie.</p>')
  );
}
/* Ergebnis der letzten Kombination: verwendete Steine → Wesen, Charakter oder Gegenstand mit seinen Werten */
function alcOutHTML() {
  const O = S.alcOut;
  if (!O) return '';
  const src = O.st.map(k => `<span class="estone sm">${gemSVG(typeof k === 'string' ? { k } : k)}</span>`).join('<i>+</i>');
  let ic = '',
    nm = '',
    kd = '',
    body = '';
  if (O.type === 'u') {
    const u = S.units.find(x => x.uid === O.uid);
    if (!u) return '';
    ic = tokSVG(u.t, 0, u.s, u.ench || u.el);
    nm = U[u.t].n;
    kd = rarTag(O.q) + ' Elementarwesen · steht jetzt in deinem Heer';
    body = statBlock(u, true) + abilH(U[u.t], u);
  } else if (O.type === 'ch') {
    const ch = allCh().find(x => x.id === O.cid);
    if (!ch) return '';
    ic = chSVG(ch.c);
    nm = CHR[ch.c].n;
    kd = rarTag(O.q) + ' Charakter · im Reiter „Charaktere“ einem Regiment zuweisen';
    body = `<p>${chTxt(ch)}</p>`;
  } else if (O.type === 'st') {
    const st = { type: 'st', k: O.k, q: O.q };
    ic = gemSVG(st);
    nm = alcNm(st);
    kd = `veredelt · Güte ${O.q} · liegt im Lager`;
    body = `<p>${refineTxt(st)}</p>`;
  } else {
    const R = RELI[O.r];
    if (!R) return '';
    ic = relSVG(R.ic, R.c, O.r, O.q);
    nm = R.n;
    kd = `${rarTag(O.q)} ${SLI[slotOf(O.r)]} ${SLN[slotOf(O.r)]} · im Reiter „Ausrüsten“ anlegen`;
    body = `<p>${relDescQ(O.r, O.q)}</p>`;
  }
  return `<div class="eout">${O.isNew ? '<span class="enew">Neu im Rezeptbuch</span>' : ''}<div class="eosrc">${src}<i>→</i></div><div class="eoh"><span class="ti">${ic}</span><div><strong>${nm}</strong><small>${kd}</small></div></div>${body}</div>`;
}

/* Werte eines Gegenstands bei seiner Güte (wie stats() sie rechnet) */
/* Ausrüsten: links die Träger (Regimenter, Charaktere), rechts die Gegenstände im Lager.
   Ziehen und ablegen – oder Gegenstand antippen, dann den Träger. */
function gearPanel() {
  const its = S.stash.map((st, i) => [st, i]).filter(([st]) => st.type === 'rel' && RELI[st.r]),
    selIt = S.selS.length === 1 && S.stash[S.selS[0]] && S.stash[S.selS[0]].type === 'rel' ? S.stash[S.selS[0]] : null,
    selSl = selIt ? slotOf(selIt.r) : '',
    key = o => (isChr(o) ? 'c' + o.id : 'u' + o.uid),
    /* ein Platz: belegt (ziehbar, ✕) oder leer (Ziel) */
    slot = (o, sl) => {
      const e = eqOf(o)[sl],
        k = key(o) + ':' + sl,
        tg = selSl === sl ? ' tgt' : '';
      return e && RELI[e.r]
        ? `<div class="gslot on${tg}" data-a="gOn" data-v="${k}" data-gt="${k}" data-dragr="${k}" style="--eb:${RELI[e.r].c}"><i>${SLI[sl]}</i><span><b>${RELI[e.r].n} ${rarTag(e.q)}</b><small>${relDescQ(e.r, e.q)}</small></span><button class="gx" data-a="gOff" data-v="${k}" aria-label="ablegen">✕</button></div>`
        : `<div class="gslot${tg}" data-a="gOn" data-v="${k}" data-gt="${k}"><i>${SLI[sl]}</i><span class="gsn">${SLN[sl]}</span></div>`;
    },
    us = S.units
      .filter(u => !isK(u))
      .map(
        u =>
          `<div class="grow2"><div class="grh"><span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}</span><strong>${uname(u.t, u.el)}${u.s > 1 ? ' ' + '★'.repeat(u.s) : ''}</strong>${u.ch ? `<small class="gch">mit ${CHR[u.ch.c].n}</small>` : ''}</div><div class="gslots">${slotsOf(u).map(sl => slot(u, sl)).join('')}</div></div>`
      )
      .join(''),
    chs = allCh()
      .filter(ch => !CHR[ch.c].free)
      .map(ch => {
        const h = chHost(ch),
          H = champOf(ch);
        return `<div class="grow2 ch"><div class="grh"><span class="ti">${chSVG(ch.c)}</span><strong>${CHR[ch.c].n}</strong><small class="gch">${h ? 'kämpft in ' + U[h.t].n : 'im Stab'} · ${H.hp} LP, Angriff ${H.atk}</small></div><div class="gslots">${SLC.map(sl => slot(ch, sl)).join('')}</div></div>`;
      })
      .join(''),
    grp = [...SLU, ...SLC]
      .map(sl => {
        const L = its.filter(([st]) => slotOf(st.r) === sl);
        return L.length
          ? `<h5>${SLI[sl]} ${SLN[sl]}</h5>` +
              L.map(
                ([st, i]) =>
                  `<button class="gitem${selIt && S.selS[0] === i ? ' sel' : ''}" data-a="fitem" data-v="${i}" data-dragi="${i}"><span class="ti">${itemSVG(st)}</span><span class="gm"><strong>${RELI[st.r].n} ${rarTag(st.q)}</strong><small>${relDescQ(st.r, st.q)}</small></span></button>`
              ).join('')
          : '';
      })
      .join('');
  return `<h3>Ausrüsten</h3><div class="gear"><div class="gcol"><h4>Regimenter</h4>${us || '<p class="note">Noch keine Regimenter.</p>'}${chs ? `<h4>Charaktere</h4>${chs}` : ''}</div><div class="gcol gstash" data-gt="stash"><h4>Lager</h4>${grp || '<p class="note">Keine Gegenstände im Lager.</p>'}</div></div>`;
}

/* Werteblock einer Einheit (wie ein Profil im Tabletop): verbesserte Werte grün, gesunkene rot.
   Vergleich mit derselben Einheit frisch gebaut (1 Stern, Güte 0, ohne Charakter und Gegenstände). */
function statBlock(u, compact) {
  const T = U[u.t],
    s = stats(u),
    b = stats({ uid: -1, t: u.t, s: 1, b: zero(), f: 0, el: '', q: 0 }),
    C = u.ch ? chFx(u.ch) : {},
    sg = isSingle(u.t) || isK(u),
    dis = T.dis ? Math.min(10, T.dis + (u.ch ? chRk(u.ch.c) : 0)) : 0,
    cell = (k, v, b0) =>
      `<span${v > b0 ? ' class="up"' : v < b0 ? ' class="dn"' : ''}><small>${k}</small><b>${String(v).replace('.', ',')}</b></span>`,
    rows = [
      sg ? '' : cell('Mann', curTroops(u), T.tr),
      cell('LP', s.hp, b.hp),
      sg
        ? ''
        : cell('LP/Mann', Math.round((s.hp / troopsOf(u)) * 10) / 10, Math.round((b.hp / T.tr) * 10) / 10),
      cell('Angr.', s.atk, b.atk),
      cell('Rüst.', s.arm, b.arm),
      cell('Init.', s.ini, b.ini),
      s.heal ? cell('Heilung', s.heal, b.heal || 0) : '',
      isK(u) ? '' : cell('Tempo', Math.round((T.spd + (C.spd || 0)) * 10) / 10, T.spd),
      T.rng || T.line ? cell('Reichw.', (T.rng || T.line) * 10, (T.rng || T.line) * 10) : '',
      compact
        ? ''
        : cell(
            'Sicht',
            Math.min(95, Math.round(((T.vis || 2) + (C.vis || 0)) * 18)),
            Math.min(95, Math.round((T.vis || 2) * 18))
          ),
      dis && !compact ? cell('Diszipl.', dis, T.dis) : ''
    ];
  return `<div class="sblk${compact ? ' c' : ''}">${rows.join('')}</div>`;
}
