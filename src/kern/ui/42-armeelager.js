/* Autobattler · Reiter „Armeelager“ beim Rüsten (Florens, 2.12.) – ersetzt „Ausrüsten“ und den Reiter „Charaktere“.
   Kompaktes Roster: Stab und Regimenter als Kacheln in zwei Spalten (.altiles); eine aufgeklappte Kachel nimmt die
   ganze Breite. Je Regiment eine kleine Karte
     · Kopf: Bild, Name, Sterne, Güte, Rolle, Knopf „mehr“
     · Werte als klare Kästchen (alVals); was Ausrüstung oder Charakter anheben, ist grün
     · Charakter und Ausrüstung als kleine Symbole (alMini) – Gegenstand wählen und Symbol antippen legt an
     · „mehr“ klappt auf: Regeln der Einheit samt allem, was Ausrüstung und Charakter dazugeben (unitRules,
       42-unit-rules.js), darunter Charakter und Plätze in voller Größe mit ✕ zum Ablegen
   Gegenstände haben keinen eigenen Regeltext: sie ändern die Werte direkt; Auren und Fähigkeiten stehen bei den
   Regeln der Einheit. Wer einen Charakter oder Gegenstand wählt, sieht je Regiment die Vorschau (alPrev).
   Angeworben werden Charaktere im Reiter Truppen (bpChars in 42-build-pick.js).
   Kompakt (Florens, 10.12.: „das armeelager sollte ähnlich kompakter sein, und die menügegenstände sich organischer
   einpassen“): Gegenstände liegen als Bilder auf einem Regal (.alregal), die Werte stehen auf einer Tafel (.altf),
   „mehr“ ist ein kleiner Knopf im Kopf der Kachel, der Stab eine schmale Zeile. Stil: Block „Rüsten kompakt“ in css/stil/11-schmiede-ruesten-kompakt.css.
   Der Reiter-Schlüssel bleibt 'gear' (Farben, Zieh-Ziele hängen daran).
   Aufruf: campPanel() aus renderTabs (42-panels.js).
   Aktionen: alSel (Charakter wählen), alCh (zuweisen), alDet (lösen), alMore (aufklappen), alMs (Symbol-Platz), alDis/alDisNo (entlassen, zweistufig). */
const AL = { open: new Set() };
const alKey = (o, sl) => (isChr(o) ? 'c' + o.id : 'u' + o.uid) + ':' + sl;
/* Ausrüstungs-Platz in voller Größe (aufgeklappt, Stab): belegt = Name und ✕, leer = Ziel. o = Regiment oder Charakter */
function alSlot(o, sl, selSl) {
  const e = eqOf(o)[sl],
    k = alKey(o, sl),
    tg = selSl === sl ? ' tgt' : '';
  return e && RELI[e.r]
    ? `<div class="gslot on${tg}" data-a="gOn" data-v="${k}" data-gt="${k}" data-dragr="${k}" style="--eb:${RELI[e.r].c}"><i>${SLI[sl]}</i><span><b>${RELI[e.r].n} ${rarTag(e.q)}</b></span><button class="gx" data-a="gOff" data-v="${k}" aria-label="ablegen">✕</button></div>`
    : `<div class="gslot${tg}" data-a="gOn" data-v="${k}" data-gt="${k}"><i>${SLI[sl]}</i><span class="gsn">${SLN[sl]}</span></div>`;
}
/* derselbe Platz als kleines Symbol (zugeklappt): Bild des Gegenstands oder das Zeichen des Platzes */
function alMini(o, sl, selSl) {
  const e = eqOf(o)[sl],
    k = alKey(o, sl),
    on = e && RELI[e.r];
  return `<button class="alms${on ? ' on' : ''}${selSl === sl ? ' tgt' : ''}" data-a="alMs" data-v="${k}" data-gt="${k}"${on ? ` data-dragr="${k}" style="--eb:${RELI[e.r].c}"` : ''} title="${on ? esc(RELI[e.r].n) : SLN[sl]}" aria-label="${SLN[sl]}${on ? ': ' + esc(RELI[e.r].n) : ' (leer)'}">${on ? itemSVG({ type: 'rel', r: e.r, q: e.q }) : `<i>${SLI[sl]}</i>`}</button>`;
}
/* Werte als Kästchen: Name klein, Zahl groß; grün, wenn Ausrüstung oder Charakter den Wert heben, rot, wenn sie ihn senken */
function alVals(u) {
  const T = U[u.t],
    s = stats(u),
    b = typeof bareStats === 'function' ? bareStats(u) : s,
    rng = T.rng || T.line,
    c = (k, v, d) => `<span class="alvc${d > 0 ? ' up' : d < 0 ? ' dn' : ''}"><small>${k}</small><b>${v}</b></span>`;
  return `<div class="alv altf">${isSingle(u.t) ? '' : c('Mann', typeof menTxt === 'function' ? menTxt(u) : troopsOf(u), 0)}${c('LP', s.hp, s.hp - b.hp)}${c('Angr.', s.atk, s.atk - b.atk)}${c('Rüst.', s.arm, s.arm - b.arm)}${c('Init.', s.ini, s.ini - b.ini)}${T.spd ? c('Tempo', String(T.spd).replace('.', ','), 0) : ''}${rng ? c('Reichw.', rng * 10, 0) : ''}</div>`;
}
/* Regeln der Einheit, danach (golden) alles, was Ausrüstung und Charakter dazugeben */
function alRules(u) {
  const T = U[u.t],
    own = abilList(T),
    ex = typeof unitRules === 'function' ? unitRules(u) : [],
    desc = [T.dx, T.d].filter(Boolean).join(' '),
    line = ([n, t], x) => `<p${x ? ' class="xr"' : ''}><b>${n}</b>${t ? ' – ' + t : ''}</p>`;
  return `<div class="abl alru">${desc ? `<p class="abd">${desc}</p>` : ''}${own.map(r => line(r, 0)).join('')}${ex.map(r => line(r, 1)).join('') || ''}${own.length + ex.length ? '' : '<p>—</p>'}</div>`;
}
/* Charakter-Zeile: Bild, Name, Kampfwerte */
const alChHead = ch => {
  const C = CHR[ch.c],
    H = champOf(ch);
  return `<span class="ti">${chSVG(ch.c, 0, ch.id)}</span><span class="alcn"><strong>${C.n}</strong> <span class="tag">${C.free ? 'General' : `${RKN[C.rk]}${ch.q ? ` · Güte ${ch.q}` : ''}${typeof mkTag === 'function' ? mkTag(ch) : ''}`}</span><small>${H.hp} LP · Angriff ${H.atk}</small>${typeof mkLine === 'function' ? mkLine(ch) : ''}</span>`;
};
/* Vorschau (Florens, 2.12.): Ist im Stab ein Charakter oder im Lager ein Gegenstand gewählt, zeigt jede passende
   Regimentskarte, wie sich die Werte ändern würden – alter Wert klein, neuer groß (grün besser, rot schlechter) –
   und darunter die Wirkung in Worten. Gerechnet wird an einer Kopie des Regiments mit stats() (30-state.js). */
const alCopy = o => JSON.parse(JSON.stringify(o));
function alPrev(u, selCh, selIt, selSl) {
  let v = null,
    head = '',
    fx = '';
  if (selCh && canLead(u)) {
    v = alCopy(u);
    v.ch = alCopy(selCh);
    head = `${gross(prCh('mit', selCh.c))}${u.ch ? ` statt ${chFall(u.ch.c, 'g')}` : ''}`;
    fx = (typeof chRules === 'function' ? chRules(selCh) : []).map(([, t]) => t).join(' · ');
  } else if (selIt && !selCh) {
    const it = { r: selIt.r, q: selIt.q || 2 };
    if (slotsOf(u).includes(selSl)) {
      v = alCopy(u);
      eqOf(v)[selSl] = it;
    } else if (u.ch && slotsOf(u.ch).includes(selSl)) {
      v = alCopy(u);
      eqOf(v.ch)[selSl] = it;
    } else return '';
    const old = (slotsOf(u).includes(selSl) ? eqOf(u) : eqOf(u.ch))[selSl];
    head = `Mit ${RELI[selIt.r].n}${old && RELI[old.r] ? ` statt ${RELI[old.r].n}` : ''}`;
    fx = typeof gearRule === 'function' ? gearRule(selSl, selIt.r, selIt.q) : relDescQ(selIt.r, selIt.q) || RELI[selIt.r].d || '';
  } else return '';
  const a = stats(u),
    b = stats(v),
    row = (k, x, y) =>
      x === y ? '' : `<span class="svc ${y > x ? 'up' : 'dn'}">${k} <s>${x}</s> → <b>${y}</b></span>`,
    /* Standhaftigkeit und Tempo der Ausrüstung stehen nicht in stats(): als Aufschlag zeigen */
    ea = eqStats(u),
    eb = eqStats(v),
    plus = (k, x, y, unit) =>
      (x || 0) === (y || 0) ? '' : `<span class="svc ${(y || 0) > (x || 0) ? 'up' : 'dn'}">${k} <b>${(y || 0) - (x || 0) > 0 ? '+' : '−'}${Math.abs(Math.round(((y || 0) - (x || 0)) * (unit ? 100 : 1)))}${unit}</b></span>`,
    rows =
      row('LP', a.hp, b.hp) +
      row('Angr.', a.atk, b.atk) +
      row('Rüst.', a.arm, b.arm) +
      row('Init.', a.ini, b.ini) +
      plus('Standh.', ea.ld, eb.ld, '') +
      plus('Tempo', ea.spdP, eb.spdP, ' %');
  return `<div class="alpv"><b class="alpvh">${head}</b>${rows ? `<span class="svs">${rows}</span>` : '<span class="alpv0">Grundwerte bleiben gleich</span>'}${fx ? `<small><b>Neue Regel:</b> ${fx}</small>` : ''}</div>`;
}
/* Regiment als kompakte Karte; „mehr“ klappt Regeln, Charakter und Plätze auf */
/* Entlassen: steht in der aufgeklappten Kachel; erst der zweite Tipp entlässt */
const alDisBtn = u =>
  AL.dis === u.uid
    ? `<div class="aldis"><span>Wirklich entlassen? Charakter und Gegenstände bleiben dir.</span><button class="btn sm warn" data-a="alDis" data-v="${u.uid}">Ja, entlassen</button><button class="btn sm" data-a="alDisNo">Nein</button></div>`
    : `<button class="aldisb" data-a="alDis" data-v="${u.uid}">Regiment entlassen</button>`;
function alUnit(u, selSl, selCh, selIt, freeN) {
  const ch = u.ch,
    lead = canLead(u),
    open = AL.open.has(u.uid),
    rank = typeof dpRank === 'function' ? dpRank(u) : `<em class="dpq"><b>${sternTxt(u.s)}</b></em>`,
    head = `<div class="alh"><span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}</span><span class="aln"><strong>${uname(u.t, u.el)}</strong>${rank}${typeof bewMark === 'function' ? bewMark(u) : ''}</span>${typeof roleTag === 'function' ? roleTag(u.t) : ''}${u.pos ? '<span class="alf">Feld</span>' : ''}<button class="almore kopf${open ? ' on' : ''}" data-a="alMore" data-v="${u.uid}" aria-expanded="${open}" title="${open ? 'weniger' : 'mehr: Regeln, Charakter, Plätze'}" aria-label="${open ? 'weniger' : 'mehr'}">${open ? '▴' : '▾'}</button></div>`,
    /* „Charakter zuweisen“: groß, wenn einer gewählt ist; klein, solange einer im Stab wartet */
    addCh = !ch && lead && (selCh || freeN) ? `<button class="almc add${selCh ? ' ctgt' : ''}" data-a="alCh" data-v="${u.uid}" title="Charakter zuweisen" aria-label="Charakter zuweisen"><span class="alplus">＋♛</span><span class="alt">${selCh ? 'zuweisen' : 'Charakter'}</span></button>` : '',
    mini = `<div class="almr">${ch ? `<button class="almc" data-a="alMore" data-v="${u.uid}" title="${esc(CHR[ch.c].n)}"><span class="ti">${chSVG(ch.c, 0, ch.id)}</span>${CHR[ch.c].free ? `<b>${CHR[ch.c].n}</b>` : ''}</button>${CHR[ch.c].free ? '' : slotsOf(ch).map(sl => alMini(ch, sl, selSl)).join('')}<i class="alsep"></i>` : addCh}${slotsOf(u).map(sl => alMini(u, sl, selSl)).join('')}</div>`,
    full = `<div class="alx">${alRules(u)}${ch ? `<div class="alch on">${alChHead(ch)}<button class="gx" data-a="alDet" data-v="${ch.id}" aria-label="zurück in den Stab" title="zurück in den Stab">✕</button></div>${CHR[ch.c].free ? '' : `<div class="gslots alcs">${slotsOf(ch).map(sl => alSlot(ch, sl, selSl)).join('')}</div>`}` : addCh}<div class="gslots">${slotsOf(u).map(sl => alSlot(u, sl, selSl)).join('')}</div>${alDisBtn(u)}</div>`;
  return `<div data-u="${u.uid}" class="alr${u.pos ? ' onf' : ''}${open ? ' open' : ''} ro-${typeof roleOf === 'function' ? roleOf(u) || 'x' : 'x'} st${u.s || 1}">${head}${alVals(u)}${alPrev(u, selCh, selIt, selSl)}${open ? full : mini}</div>`;
}
function campPanel() {
  const its = S.stash.map((st, i) => [st, i]).filter(([st]) => st.type === 'rel' && RELI[st.r]),
    selIt = S.selS.length === 1 && S.stash[S.selS[0]] && S.stash[S.selS[0]].type === 'rel' ? S.stash[S.selS[0]] : null,
    selSl = selIt ? slotOf(selIt.r) : '',
    us = S.units.filter(u => u && U[u.t] && !isK(u)),
    chs = allCh().filter(ch => ch && CHR[ch.c]),
    free = chs.filter(ch => !chHost(ch)),
    /* Gegenstände im Lager, nach Platz geordnet; zuletzt Spruchrollen und Bannsteine (Platz „Zauber“, 18-magie.js –
       Florens, 12.12.: „Sprüche und Wesen ins Lager“; Magier-Charaktere zeigen den Platz über slotsOf) */
    grp = [...new Set([...SLU, ...SLC, 'm'])]
      .map(sl => {
        const L = its.filter(([st]) => slotOf(st.r) === sl);
        return L.map(
          ([st, i]) =>
            `<button class="alrf${selIt && S.selS[0] === i ? ' sel' : ''}" data-a="fitem" data-v="${i}" data-dragi="${i}" title="${esc(RELI[st.r].n)} · ${SLN[sl]}" aria-label="${esc(RELI[st.r].n)}, ${SLN[sl]}"><i class="alrs">${SLI[sl]}</i><span class="ti">${itemSVG(st)}</span><small>${RELI[st.r].n}</small></button>`
        ).join('');
      })
      .join(''),
    /* Stab: Charaktere ohne Regiment – antippen, dann beim Regiment zuweisen */
    stab = free
      .map(
        ch =>
          `<div class="alr als${S.selC === ch.id ? ' sel' : ''}"><button class="alch pick" data-a="alSel" data-v="${ch.id}">${alChHead(ch)}<span class="alpk">${S.selC === ch.id ? 'gewählt' : 'wählen'}</span></button>${CHR[ch.c].free ? '' : `<div class="almr">${slotsOf(ch).map(sl => alMini(ch, sl, selSl)).join('')}</div>`}<details class="chd"><summary>Wirkung</summary>${chExplain(ch.c, ch.q)}</details></div>`
      )
      .join(''),
    onF = us.filter(u => u.pos).length,
    sum = [
      `<b>${us.length}</b> ${us.length === 1 ? 'Regiment' : 'Regimenter'}`,
      `Feld <b>${onF}/${cap()}</b>`,
      chs.length ? `<b>${chs.length}</b> ${chs.length === 1 ? 'Charakter' : 'Charaktere'}${free.length ? ` <span class="alw">${free.length} ohne Regiment</span>` : ''}` : '',
      its.length ? `<b>${its.length}</b> ${its.length === 1 ? 'Gegenstand' : 'Gegenstände'} im Lager` : ''
    ]
      .filter(Boolean)
      .join(' · ');
  return (
    `<h3>Armeelager</h3><p class="alsum">${sum}</p>` +
    (typeof mkPanel === 'function' ? mkPanel() : '') +
    (S.selC
      ? `<p class="alhint">Charakter gewählt – bei jedem Regiment steht, was er dort bewirkt. Auf „Charakter zuweisen“ tippen.</p>`
      : selIt
        ? `<p class="alhint">${RELI[selIt.r].n} gewählt – bei jedem Regiment steht, was sich ändert. Passendes Symbol (${SLI[selSl]} ${SLN[selSl]}) antippen.</p>`
        : '') +
    `<div class="al alk">` +
    (grp || its.length ? `<div class="alsec gstash alregal" data-gt="stash"><h4>Gegenstände im Lager</h4><div class="alrb">${grp}</div></div>` : '') +
    (stab ? `<div class="alsec"><h4>Stab <small>ohne Regiment</small></h4><div class="altiles">${stab}</div></div>` : '') +
    `<div class="alsec"><h4>Regimenter</h4>${us.length ? `<div class="altiles">${us.map(u => alUnit(u, selSl, S.selC ? gch(S.selC) : null, selIt, free.length)).join('')}</div>` : '<p class="note">Noch keine Regimenter – im Reiter Truppen bauen.</p>'}</div>` +
    `</div>`
  );
}
regAct({
  /* Charakter aus dem Stab wählen (zweiter Tipp hebt die Wahl auf) */
  alSel: v => {
    S.selS = [];
    chSel(+v);
    S.msg = '';
  },
  /* dem Regiment zuweisen: der gewählte Charakter; ist keiner gewählt und nur einer frei, dieser */
  alCh: v => {
    const u = gu(+v),
      free = allCh().filter(ch => !chHost(ch)),
      ch = S.selC ? gch(S.selC) : free.length === 1 ? free[0] : null;
    if (!u) return;
    if (!ch) {
      S.msg = free.length ? 'Erst oben im Stab einen Charakter wählen.' : 'Kein Charakter frei – im Reiter Truppen anwerben.';
      return;
    }
    attach(ch, u);
  },
  /* zurück in den Stab */
  alDet: v => detach(+v),
  /* Regiment entlassen (zweiter Tipp): Gegenstände zurück ins Lager, Charakter zurück in den Stab (dismiss) */
  alDis: v => {
    const u = gu(+v);
    if (!u || isK(u)) return;
    if (AL.dis !== u.uid) {
      AL.dis = u.uid;
      S.msg = '';
      return;
    }
    AL.dis = null;
    unequip(u);
    S.selU = [u.uid];
    dismiss();
    AL.open.delete(u.uid);
  },
  alDisNo: () => {
    AL.dis = null;
  },
  /* Karte auf- und zuklappen */
  alMore: v => {
    AL.open.has(+v) ? AL.open.delete(+v) : AL.open.add(+v);
    AL.dis = null;
    S.msg = '';
  },
  /* Symbol-Platz: mit gewähltem Gegenstand anlegen, sonst die Karte des Regiments aufklappen */
  alMs: v => {
    const o = gearOwner(v),
      it = S.selS.length === 1 ? S.stash[S.selS[0]] : null;
    if (!o) return;
    if (it && it.type === 'rel') return void equipSlot(o, S.selS[0]);
    const host = isChr(o) ? chHost(o) : o;
    if (host) AL.open.has(host.uid) ? AL.open.delete(host.uid) : AL.open.add(host.uid);
  }
});
