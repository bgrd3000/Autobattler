/* Autobattler · Oberfläche: Karten, Hinweise, Hauptansicht */
let ABS = false;
/* Fähigkeiten einer Einheit: Detail = fett + Erklärung je Zeile, Kurz = nur die fetten Namen */
function abilH(T, u) {
  const L = abilList(T);
  /* Gegenstände ändern die Werte direkt und haben keinen eigenen Regeltext; nur Auren und Fähigkeiten werden
     den Regeln der Einheit angefügt (gearRules, 42-unit-rules.js) */
  if (u) (typeof gearRules === 'function' ? gearRules(u) : eqList(u).map(([sl, r, q]) => [SLI[sl] + ' ' + RELI[r].n, relDescQ(r, q)])).forEach(x => L.push(x));
  if ((T.meta || []).includes('recon') && !T.king)
    L.push(['👁 Kundschafter', `darf beim Aufstellen ${SCOUT_Y} Schritt vor dem Streifen stehen (Vorfeld) und zählt für die Aufklärung: wer besser aufklärt, stellt nach dem Feind auf und sieht ihn`]);
  if (KETTE.on && hasNCO(Object.keys(U).find(k => U[k] === T)))
    L.push(['Unteroffizier', `gibt die Aura des Generals weiter, wenn es höchstens ${KETTE.r} Schritt neben dem General oder einem anderen Regiment mit Unteroffizier steht`]);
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
  if (B.wehr) r.push(wehrTxt(B));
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
      `Durchbruch: vernichtet es im Nahkampf ein Regiment, ist es ${BRK.t} s lang ${BRK.spd * 100} % schneller und seine nächsten ${BRK.n} Nahkampfangriffe treffen ×${String(BRK.atk).replace('.', ',')} (nicht beim Sturmangriff); ein neuer Durchbruch erst, wenn dieser abgelaufen ist`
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
    r.push(`Reiterei: Sturmangriff ab 16 Schritt Anlauf, voll ab 32 (+${CHGB.cav * 100} %), im Wald −30 % Angriff und kein Sturmangriff`);
  /* Fähigkeiten der neuen Völker (19-volk-*.js) */
  if (typeof VABIL !== 'undefined') for (const k in VABIL) if (B[k]) r.push(VABIL[k][0] + ': ' + VABIL[k][1]);
  if (B.neben && !B.needEl && RES[B.neben]) r.push(`Nebenstein: braucht beim Kombinieren ${RES[B.neben].n} aus dem Lager (wird verbraucht, die Güte zählt nicht)`);
  if (B.needEl && RES[B.needEl]) r.push(`Seltener Stein: braucht beim Kombinieren einen ${RES[B.needEl].n}-Stein aus dem Lager – die neue Einheit bekommt ${s3RegelTxt()}`);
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
/* Befehlsleiste beim Aufstellen, unter Karte und Heerliste direkt über den Aktionsknöpfen (Florens, 3.12.: über der
   Karte soll nichts mehr stehen): Strategie bzw. General aufstellen, Charaktere ohne Regiment.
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
      `<button class="btn cmd todo" data-a="chsel" data-v="${free[0].id}">${chSVG(free[0].c, 0, free[0].id)}<span><small>Charaktere</small>${free.length} ohne Regiment</span></button>`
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
const mapHalfOk = () => S.phase === 'build' && S.step === 'deploy' && !isLat(S.map),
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
/* Strategie-Fenster: empfohlene Pläne zuerst (mit Begründung aus dem Heer; Klasse „empf“ – nie „top“, das ist die Kopfzeile). Steht der General auf dem Feld, ist jede
   Strategie wählbar; was weniger passt, trägt nur einen Hinweis (Florens, 3.12.) */
function stratModal() {
  const gl = genOnField(),
    on = onboard(),
    best = stratBest(on),
    L = Object.entries(STRAT)
      /* Volksstrategien nur fürs eigene Volk (22-strat-volk.js) */
      .filter(([, f]) => !f.fac || f.fac === S.fac)
      .map(([k, f]) => ({ k, f, fit: stratFit(k, on), top: best.indexOf(k) }))
      .sort((a, b) => (a.top < 0 ? 9 : a.top) - (b.top < 0 ? 9 : b.top) || b.fit.ok - a.fit.ok),
    cards = L.map(({ k, f, fit, top }) => {
      const ok = !!gl;
      return `<button class="scard${S.form === k ? ' on' : ''}${top >= 0 ? ' empf' : ''}" data-a="form" data-v="${k}"${ok ? '' : ' disabled'}><span class="sh">${ico(f.ic)}<b>${f.n}</b>${f.fac ? `<small class="vks">${FAC[f.fac].n}</small>` : ''}${top >= 0 ? '<small class="rec">empfohlen</small>' : ''}${S.form === k ? '<small class="cur">gewählt</small>' : ''}</span>${typeof stratBild === 'function' ? stratBild(k) : ''}<span class="sw${fit.ok ? '' : ' no'}">${fit.ok ? '✓' : '⚠'} ${fit.why}</span><span class="sd">${f.d}</span></button>`;
    }).join('');
  return `<div class="smin"><div class="reph"><h2>Strategie des Generals</h2><button class="btn sm" data-a="stratM">✕</button></div><p class="note">${gl ? `${genName(S.fac)} (Stufe ${gl}) befiehlt das ganze Heer – je höher die Stufe, desto schneller greifen seine Befehle. Empfohlen ist, was zu deinen aufgestellten Regimentern passt. Die Wahl stellt nichts um – das Schaubild zeigt die Idee, die Karte den Plan für deine Aufstellung.` : genRes() ? genResTxt() : `Ohne ${genName(S.fac)} keine Strategie – anwerben beim Rüsten im Reiter „Truppen“.`}</p><div class="scards">${cards}</div></div>`;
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
      `<button class="fchip${f ? ' onf' : ''}${S.selU.includes(u.uid) ? ' sel' : ''}" data-a="unit" data-v="${u.uid}" data-drag="${u.uid}"><span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}</span><small>${uname(u.t, u.el)}${u.s > 1 ? ' ' + sternTxt(u.s) : ''}<em>${isSingle(u.t) ? 'Einzelkämpfer' : curTroops(u) + ' Mann'}${u.ch ? ' · ' + CHR[u.ch.c].n : ''}</em></small></button>`,
    cx = ch => {
      const h = chHost(ch);
      return `<button class="fchip ch${S.selC === ch.id ? ' sel' : ''}" data-a="chsel" data-v="${ch.id}" data-dragc="${ch.id}"><span class="ti">${chSVG(ch.c, 0, ch.id)}</span><small>${CHR[ch.c].n}<em>${h ? U[h.t].n : 'frei'}${eqList(ch).length ? ' · ' + eqList(ch).map(([sl]) => SLI[sl]).join('') : ''}</em></small></button>`;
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
/* Moral im Schlachtbericht (Ideenliste Punkt 13, „B: Moral sichtbar machen“): wie die Schlacht entschieden wurde,
   Fluchten und Sammeln beider Seiten, Heeresmoral am Ende */
function repMoral(R) {
  /* Ursache steht schon im Satz davor, die Heeresmoral in der Kachel „Dauer“ – hier nur Fluchten und Sammeln */
  const z = R.mz;
  if (!z || !(z.f[0] + z.f[1])) return '';
  const seite = (s, n) => `${n} ${z.f[s]}${z.r[s] ? ` (${z.r[s]} gesammelt)` : ''}`;
  return `<br><span class="rmor">Fluchten: ${seite(0, 'du')} · ${seite(1, 'Feind')}</span>`;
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
          if (sl === 'c') {
            const u = g.u;
            if (!u) L.push('nicht eingesetzt');
            else
              L.push(
                `eingesetzt nach ${u.t} s` +
                  (u.c > 1 ? ` · ${u.c}-mal` : '') +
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
  return `<div class="repin ${win ? 'win' : 'loss'}"><div class="reph"><h2>${win ? 'Sieg' : 'Niederlage'}</h2><button class="btn sm" data-a="report" title="Fenster schließen und das Schlachtfeld ansehen">✕</button></div><p class="rwhy">${why}${repMoral(R)}${planLine(R)}${sc ? `<br>${sc}` : ''}</p>${typeof REPTOP !== 'undefined' ? REPTOP.map(f => f(R)).join('') : ''}<div class="rsum"><div><small>Deine Verluste</small><b>${lm.m}</b> Mann<em>${lm.d} von ${lm.k} Regimentern</em></div><div><small>Feindliche Verluste</small><b>${lf.m}</b> Mann<em>${lf.d} von ${lf.k} Regimentern</em></div><div><small>Dauer</small><b>${Math.round(R.dur)}</b> s<em>Moral ${Math.round(R.mor[0])} : ${Math.round(R.mor[1])}</em></div></div>${aw ? `<div class="aws">${aw}</div>` : ''}${typeof kbHTML === 'function' ? kbHTML(R, S.frames) : ''}<h3>Dein Heer</h3>${tab(mine, 0)}${gearT}<details class="rfoe"><summary>Feindliches Heer: ${esc(S.ename || '')}</summary>${tab(foe, 1)}</details><div class="rfoot">${btn('report', 'Schlachtfeld ansehen')}${btn('next', 'Weiter', false, 'main')}</div></div>`;
}
/* Formation eines Regiments (fest im Profil; Befehle gibt der General über seine Strategie) */
function ordUI(u) {
  const k = fmOf(u.t),
    F = FM[k];
  const h = F ? `<span class="olab">Formation:</span><span class="ofm">${F.ic ? ico(F.ic) : ''}${F.n}</span>` : '';
  const lead = u.ch
    ? `Geführt ${prCh('von', u.ch.c)} (${RKN[CHR[u.ch.c].rk]}) – immer in Befehlsweite.`
    : 'Folgt dem Plan des Generals, wenn es in Befehlsweite steht – sonst handelt es selbst.';
  return { h, d: `${F && k !== 'line' ? F.n + ': ' + F.d + ' ' : ''}${lead}` };
}
const urow = (u, click) => {
  const T = U[u.t];
  return `<${click ? 'button' : 'div'} class="urow${S.selU.includes(u.uid) && click ? ' sel' : ''}"${click ? ` data-a="unit" data-v="${u.uid}"` : ''}><span class="ti">${tokSVG(u.t, click ? 0 : 1, u.s, u.ench || u.el)}</span><span><strong>${uname(u.t, u.el)}${qStr(u)}</strong> <span class="tag${T.rare ? ' rtag' : ''}">${T.rare ? (T.rsec ? '✦ Selten · Stufe ' + T.tier : '✦ Selten') : 'Stufe ' + T.tier}</span>${u.ch ? ` <span class="tag">${CHR[u.ch.c].n}</span>` : ''}${typeof unitTags === 'function' ? unitTags(u) : ''}${click ? ` <span class="tag">${u.pos ? 'Feld' : 'Reserve'}</span>` : ''}${statBlock(u, true)}${abilH(T, u)}${magicTags(u).length ? `<p class="mtags">${tagsHTML(magicTags(u))}</p>` : ''}</span></${click ? 'button' : 'div'}>`;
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
      (e.crit ? ' · kritisch' : ''),
    /* Satzgegenstand mit Verb in der passenden Zahl („Die Axtbrüder fliehen“, „Die Burgwache flieht“), Ziel im Akkusativ */
    s = v => (U[e.n] ? uSatz(e.n, v) : v),
    v = x => (U[e.n] ? uV(e.n, x) : x),
    ziel = e.tn && U[e.tn] ? uFall(e.tn, 'a', 1) : tn;
  /* Ereignisse der neuen Völker (19-volk-*.js) */
  if (typeof VTXT !== 'undefined' && VTXT[e.k]) return VTXT[e.k](e, who, n, tn);
  if (e.k === 'plan') {
    /* Befehlskette (22-befehlskette.js): e.c = Charakter des Nachfolgers */
    const nf = CHR[e.c] ? `${CHR[e.c].n}${n ? ` (${n})` : ''} übernimmt den Befehl.` : '';
    if (e.w === 'nf') return `${who}: ${nf}`;
    return e.w === 'gen'
      ? `${who}: Der General ist gefallen – ${nf || 'die letzten Befehle gelten weiter.'}`
      : `${who}: Plan geht auf – die Flanke steht.`;
  }
  if (e.k === 'cmd') return `${who}: Der General gibt ${e.n} ${e.n === 1 ? 'Regiment' : 'Regimentern'} neue Befehle.`;
  if (e.k === 'flee') return `${who}: ${s('verliert')} den Mut und ${v('flieht')}!`;
  if (e.k === 'rally') return `${who}: ${s('sammelt')} sich wieder.`;
  if (e.k === 'brk') return `${who}: ${s('bricht')} durch – schneller und mit Wucht für die nächsten Schläge.`;
  if (e.k === 'rewind') return `${who}: ${s('dreht')} die Zeit zurück.`;
  if (e.k === 'use') return `${who}: ${s('setzt')} ${e.nm || 'einen Trank'} ein.`;
  if (e.k === 'chfall') return `${who}: ${CHR[e.c] ? CHR[e.c].n : 'Held'} (${n}) ist gefallen.`;
  if (e.k === 'revive') return `${who}: ${s('kehrt')} ins Leben zurück.`;
  if (e.k === 'soul') return `${who}: ${s('fängt')} die Seelen ${prUN('von', tn, 'd', 1)} – sie kämpfen nun für ${e.side ? 'den Gegner' : 'dich'}.`;
  return e.k === 'terra'
    ? `${who}: ${s('verändert')} das Gelände.`
    : e.k === 'blink'
      ? `${who}: ${s('teleportiert')} sich.`
      : e.k === 'boom'
        ? `${who}: ${s('explodiert')} (−${e.v}).`
        : e.kill
          ? `${who}: ${s('besiegt')} ${ziel}${tag}.`
          : e.k === 'heal'
            ? `${who}: ${s('heilt')} ${ziel} (+${e.v}).`
            : e.k === 'hit' || e.k === 'shot'
              ? `${who}: ${s(e.k === 'shot' ? 'beschießt' : 'schlägt')} ${ziel} (−${e.v})${tag}.`
              : '';
}
function cmbHint(u) {
  if (isK(u))
    return '<p class="cmb">Beschütze es: Fällt das Lager, verliert deine Armee 30 Moral. Steht im hinteren Lagerstreifen.</p>';
  if (U[u.t].cre)
    return u.el.length > 1
      ? '<p class="cmb">Mischwesen: keine weitere Kombination.</p>'
      : `<p class="cmb">Mit einem Wesen eines anderen Elements kombinierbar:</p><div>${EK.filter(
          e => e !== u.el
        )
          .map(e => `<span class="ci">+ ${EL[e].n}-Wesen → <b>${U[CREC[mix(u.el, e)]].n}</b></span>`)
          .join('')}</div>`;
  const b0 = u.t,
    own = new Set(S.units.filter(o => o !== u).map(o => o.t)),
    /* Stränge seltener Einheiten (19-rare-combo.js): erst sichtbar, wenn man die seltene Einheit besitzt */
    l = Object.entries(COMBO)
      .filter(([k]) => k.split('+').includes(b0))
      .map(([k, r]) => {
        /* Paar gleicher Einheiten (b0+b0, seit Verschmelzen entfällt): Partner ist dieselbe Einheit */
        const o = k.split('+').find(x => x !== b0) || b0;
        return { o, r };
      })
      .filter(({ o }) => !isRareU(o) || own.has(o));
  if (!l.length)
    return `<p class="cmb">${isRareU(u.t) ? 'Seltene Einheit: keine Kombination.' : U[u.t].tier >= 3 ? 'Höchste Stufe: keine weitere Kombination.' : 'Keine Kombination für diese Einheit.'}</p>`;
  l.sort((a, b) => own.has(b.o) - own.has(a.o));
  return `<p class="cmb">${isRareU(u.t) ? '✦ Eigener Strang – die nächste Stufe gibt es nur über diese seltene Einheit. ' : ''}Kombinierbar mit (blau = vorhanden):</p><div>${l.map(({ o, r }) => `<span class="ci${own.has(o) ? ' own' : ''}">+ ${U[o].n} → <b>${uname(r, u.el)}</b></span>`).join('')}</div>`;
}
function selCard(u, side) {
  const T = U[u.t],
    ob =
      !side && !isK(u) && S.phase === 'build'
        ? `<div class="uos">${ordUI(u).h}<small>${ordUI(u).d}</small></div>`
        : '';
  return `<div class="scard"><div class="txt">${abT()}<strong>${uname(u.t, u.el)}${qStr(u)}</strong> <span class="tag${T.rare ? ' rtag' : ''}">${T.rare ? (T.rsec ? '✦ Selten · Stufe ' + T.tier : '✦ Selten') : 'Stufe ' + T.tier}</span>${side ? ' <span class="tag">Gegner</span>' : ''}${typeof unitTags === 'function' ? unitTags(u) : ''}${statBlock(u)}${!side && typeof xpZeile === 'function' ? xpZeile(u) : ''}${magicTags(u).length ? `<p class="mtags">${tagsHTML(magicTags(u))}</p>` : ''}${abilH(T, u)}${u.ch ? `<p><b>${CHR[u.ch.c].n}</b> (${RKN[CHR[u.ch.c].rk]}): ${chTxt(u.ch)}</p>` : ''}${ABS ? '' : propBox(u.t, u, true)}
</div><div class="full">${ob}${side ? '' : cmbHint(u)}${ABS ? '' : `<p>${isK(u) ? 'Steht still.' : 'Bewegt sich frei mit seinem Tempo, sucht Furten, wenn das Wasser zu tief ist, und greift an, was in Reichweite kommt.'}${T.rng ? ' Weicht Nahkämpfern aus, solange er nachlädt.' : ''}${T.heal ? ` Heilt Verbündete im Umkreis von ${(T.hr || 2) * 10}.` : ''}</p>`}</div></div>`;
}
/* Pick-Erklärung: alle Einheiten, Wesen, Charaktere und Gegenstände, die dieser Stein ermöglicht – ✓ = Partner liegt schon im Lager */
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
      t = m[2] ? `<i>${m[3]}</i>` : `${ut ? rolSVG(ut) : ''}${m[3]}`;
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
