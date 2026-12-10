/* Autobattler · Aufstellen mit Überblick (Florens, 1.12.): „Heerliste + Karte“.
   Vorher: Reserve über der Karte, ausführliche Listen darunter, Tipps an unpassende Stellen wurden abgewiesen –
   viel Scrollen, viel Probieren. Jetzt:
     · Die Heerliste direkt unter der Karte zeigt ALLE Regimenter in fester Reihenfolge (nach Rolle), mit Rolle und
       „steht“. Ihre Höhe füllt genau den Rest des Bildschirms (dpFit) – Karte und Liste ohne Seiten-Scrollen.
     · Einrasten: Ein Tipp auf die Karte stellt die gewählte Einheit an die NÄCHSTE passende Stelle (dpSnap), statt
       „passt nicht“ zu melden. Danach ist gleich das nächste Regiment der Reserve gewählt: tipp, tipp, tipp.
     · Umstellen: stehende Einheit wählen (Karte oder Liste) und neue Stelle tippen. Auf eine andere Einheit ziehen
       tauscht die Plätze. Ist das Feld voll: Reserve-Einheit wählen, stehende antippen – sie wechseln.
     · Auswahlzeile: Name, Rolle, Werte der gewählten Einheit und „↩ Reserve“ – ohne nach unten zu scrollen.
   Zoomen auf der Karte: 42-deploy-zoom.js.
   Eingehängt in: tapBoard und Zieh-Ende (41-board.js), Ablegen aus der Liste und Aktionen (50-main.js),
   Zeichnen von #fbar und cmdBar (42-panels.js). Alle Aufrufe dort fragen mit typeof – fehlt dieses Modul, gilt das
   alte Verhalten. Koordinaten wie überall beim Aufstellen im (bei seitlichen Karten gedrehten) Rahmen. */
const DP = { fitT: 0 };
const dpOn = () => S.phase === 'build' && S.step === 'deploy';
/* feste Reihenfolge der Heerliste: nach Rolle, darin nach Name – eine Einheit steht immer an derselben Stelle */
const DP_ROLES = ['line', 'pike', 'cav', 'mon', 'skir', 'shoot', 'siege'];
function dpOrder() {
  const k = u => {
    const i = DP_ROLES.indexOf(roleOf(u));
    return i < 0 ? 99 : i;
  };
  return S.units.filter(u => !isK(u)).sort((a, b) => k(a) - k(b) || U[a.t].n.localeCompare(U[b.t].n) || a.uid - b.uid);
}
const dpOne = () => (S.selU.length === 1 && !S.selS.length && !S.selC ? gu(S.selU[0]) : null);
const dpFull = () => onboard().length >= cap();

/* ---------- Passen und Einrasten (im Rahmen aufrufen) ---------- */
/* dieselben Bedingungen wie placeAt (41-board.js); skip = Einheiten, die beim Abstand nicht zählen (Tausch) */
function dpFits(u, x, y, skip) {
  const P = U[u.t],
    F = uForm(u);
  if (x < F.w / 2 || x > GW - F.w / 2) return false;
  if (y < zoneY(u.t) + F.d / 2 || y > GH - 0.3 - F.d / 2) return false;
  if (!spotRect(baked(S.map), P.cls, x, y, F.w, F.d)) return false;
  return !fielded().some(
    o =>
      o !== u &&
      !(skip && skip.includes(o)) &&
      rectHit({ x, y, w: F.w, d: F.d }, { x: o.pos.x, y: o.pos.y, ...uForm(o) }, 0.2)
  );
}
/* nächste passende Stelle zu (x, y): erst in den eigenen Streifen holen, dann in Ringen nach außen suchen */
function dpSnap(u, x, y, skip) {
  const F = uForm(u),
    cl = (px, py) => [
      Math.max(F.w / 2, Math.min(GW - F.w / 2, px)),
      Math.max(zoneY(u.t) + F.d / 2, Math.min(GH - 0.3 - F.d / 2, py))
    ];
  [x, y] = cl(x, y);
  if (dpFits(u, x, y, skip)) return [x, y];
  for (let r = 1; r <= 36; r++) {
    const n = Math.max(8, Math.round(r * 3));
    for (let i = 0; i < n; i++) {
      /* Start schräg nach hinten: lieber hinter die Wunschstelle als davor */
      const a = (i / n) * Math.PI * 2 + Math.PI / 2,
        [px, py] = cl(x + Math.cos(a) * r, y + Math.sin(a) * r);
      if (dpFits(u, px, py, skip)) return [px, py];
    }
  }
  return null;
}
const dpSet = (u, p) => (u.pos = { x: +p[0].toFixed(1), y: +p[1].toFixed(1) });

/* ---------- Aufstellen, Umstellen, Tauschen (im Rahmen aufrufen) ---------- */
function dpPut(u, x, y) {
  if (isK(u)) {
    S.msg = 'Das Lager steht fest – es gehört zur Landschaft.';
    return false;
  }
  const was = !!u.pos;
  if (!was && dpFull()) {
    S.msg = `Feld voll (${cap()}/${cap()}) – tippe eine stehende Einheit an, um sie auszutauschen.`;
    return false;
  }
  const p = dpSnap(u, x, y);
  if (!p) {
    S.msg = `${gross(prU('für', u.t, 'a', 1))} ist im Streifen kein Platz mehr frei.`;
    return false;
  }
  dpSet(u, p);
  S.msg = '';
  S.selU = [];
  if (!was) {
    /* gleich das nächste Regiment der Reserve wählen, solange Plätze frei sind */
    const nx = dpFull() ? null : dpOrder().find(o => !o.pos);
    if (nx) {
      S.selU = [nx.uid];
      S.msg = `Weiter ${prU('mit', nx.t, 'd', 1)} – tippe auf die Karte.`;
    }
  }
  return true;
}
/* a (Reserve) übernimmt den Platz von b (steht); b geht in die Reserve */
function dpSwapIn(a, b) {
  const old = b.pos;
  b.pos = null;
  const p = dpSnap(a, old.x, old.y);
  if (!p) {
    b.pos = old;
    S.msg = `${uSatz(a.t, 'passt')} dort nicht hin.`;
    return;
  }
  dpSet(a, p);
  S.selU = [];
  S.msg = `${uSatz(a.t, 'steht')}, ${uFall(b.t, 'n', 1)} ${uV(b.t, 'ist')} zurück in der Reserve.`;
}
/* zwei stehende Einheiten tauschen die Plätze (jede rastet beim Platz der anderen ein) */
function dpSwap(a, b) {
  const pa = a.pos,
    pb = b.pos,
    na = dpSnap(a, pb.x, pb.y, [b]);
  if (na) {
    dpSet(a, na);
    const nb = dpSnap(b, pa.x, pa.y);
    if (nb) {
      dpSet(b, nb);
      S.selU = [];
      S.msg = `${uSubj(a.t)} und ${uFall(b.t, 'n', 1)} haben die Plätze getauscht.`;
      return;
    }
  }
  a.pos = pa;
  b.pos = pb;
  S.msg = 'Tausch passt nicht – die beiden brauchen zu verschieden viel Platz.';
}

/* ---------- Einstiege aus 41-board.js und 50-main.js ---------- */
/* Tipp auf freien Boden (tapBoard, schon im Rahmen) */
function dpGround(x, y) {
  const u = dpOne();
  if (!u) {
    S.msg = S.selC
      ? 'Tippe das Regiment an, dem sich der Charakter anschließen soll.'
      : bench().length && !dpFull()
        ? 'Wähle in der Heerliste eine Einheit – dann tippe auf die Karte.'
        : 'Wähle zuerst eine Einheit (auf der Karte oder in der Heerliste).';
    return;
  }
  dpPut(u, x, y);
}
/* Tipp auf eine stehende Einheit (tapBoard): true = hier erledigt, sonst übernimmt tapUnit wie bisher */
function dpUnitTap(o) {
  const a = dpOne();
  if (a && a !== o && !a.pos && !isK(o) && dpFull()) {
    dpSwapIn(a, o);
    return true;
  }
  return false;
}
/* Ende eines Ziehens auf der Karte (vom Feld oder aus der Liste); Koordinaten wie bei placeAt */
function dpDrop(u, x, y) {
  if (latBuild()) return withFrame(S.map, () => dpDrop(u, x, y));
  if (!u) return;
  const o = fielded().find(v => v !== u && !isK(v) && hitU(v, x, y));
  if (o && u.pos) return dpSwap(u, o);
  if (o && dpFull()) return dpSwapIn(u, o);
  dpPut(u, x, y);
  /* gezogen heißt: der Spieler führt selbst – keine automatische Weiterwahl */
  if (u.pos) S.selU = [];
}
/* Aktionen der Heerliste (unten bei ACT angemeldet, siehe 50-main.js) */
const DPA = {
  /* Marke in der Heerliste angetippt */
  dpu: v => {
    const u = gu(+v);
    if (!u) return;
    /* Feld voll und eine Reserve-Einheit gewählt: die angetippte stehende Einheit wird ausgetauscht */
    if (u.pos && (latBuild() ? withFrame(S.map, () => dpUnitTap(u)) : dpUnitTap(u))) return;
    tapUnit(+v);
    /* die Kopfzeile zeigt jetzt die Werte der Einheit; eine Meldung nur, wenn es etwas zu wissen gibt */
    S.msg =
      S.selU.length === 1 && S.selU[0] === u.uid && !S.selC && !u.pos && dpFull()
        ? 'Feld voll – tippe eine stehende Einheit an, um sie auszutauschen.'
        : S.selC || S.selS.length
          ? S.msg
          : '';
  },
  /* gewählte Einheit zurück in die Reserve */
  dpBack: () => {
    const u = dpOne();
    if (!u || !u.pos || isK(u)) return;
    u.pos = null;
    S.selU = [];
    S.msg = `${U[u.t].n} zurück in die Reserve.`;
  },
  dpNone: () => {
    S.selU = [];
    S.msg = '';
  }
};

/* ---------- Heerliste (#fbar) ---------- */
/* Sterne und Güte gut sichtbar (Florens, 2.12.): goldene Sterne, daneben die Güte als Marke in der Farbe ihrer Stufe
   (1–3 Bronze, 4–6 Silber, 7–9 Gold, 10 Gold mit Schein – wie beim Bauen, qTier in 43-rules.js) */
const dpQT = q => (typeof qTier === 'function' ? qTier(q) : q >= 7 ? 3 : q >= 4 ? 2 : 1),
  dpQ = (u, long) => (u.q > 0 ? `<i class="dpg t${dpQT(u.q)}" title="Güte ${u.q}">${long ? 'Güte ' : ''}${u.q}</i>` : ''),
  /* Sterne bzw. Erfahrung zeigt bewMark (42-bewaehrt.js) daneben */
  dpRank = u => (isK(u) ? '' : `<em class="dpq">${dpQ(u)}</em>`);
function dpChipHTML(u) {
  return `<button class="rsvc dpc${u.pos ? ' on' : ''}${S.selU.includes(u.uid) ? ' sel' : ''}" data-a="dpu" data-v="${u.uid}" data-drag="${u.uid}" title="${uname(u.t, u.el)} · ${RL[ROLE[u.t]] ? RL[ROLE[u.t]].n : ''}">${typeof xpBalken === 'function' ? xpBalken(u) : ''}<span class="ti">${tokSVG(u.t, 0, u.s, u.ench || u.el)}</span><i class="dpr">${rolSVG(u.t)}</i>${u.pos ? '<i class="dpk">✓</i>' : ''}${u.ch ? '<i class="dph" title="mit Charakter">♛</i>' : ''}${dpRank(u)}${typeof bewMark === 'function' ? bewMark(u) : ''}<small>${uname(u.t, u.el)}</small></button>`;
}
/* Kopf der Heerliste, immer zwei Zeilen hoch (sonst springt die Liste beim Auswählen):
   ohne Auswahl Feldbelegung und Hinweis; mit Auswahl Name, Rolle, Knöpfe und darunter Werte bzw. Meldung */
function dpHead() {
  const on = onboard().length,
    u = dpOne(),
    cnt = `<b class="dpn${on < cap() && bench().length ? ' todo' : ''}">Feld ${on}/${cap()}</b>`;
  if (u && !isK(u)) {
    const s = stats(u),
      T = U[u.t],
      rng = T.rng || T.line,
      vals = [
        isSingle(u.t) ? '' : `${typeof menTxt === 'function' ? menTxt(u) : troopsOf(u)} Mann`,
        `LP ${s.hp}`,
        `Angr. ${s.atk}`,
        `Rüst. ${s.arm}`,
        T.spd ? `Tempo ${String(T.spd).replace('.', ',')}` : '',
        rng ? `Reichw. ${rng * 10}` : ''
      ]
        .filter(Boolean)
        .join(' · ');
    return `<div class="dphd sel"><div class="dp1">${cnt}<span class="dps"><b>${uname(u.t, u.el)} <span class="dpst">${sternTxt(u.s || 1)}</span></b>${dpQ(u, 1)}${typeof roleTag === 'function' ? roleTag(u.t) : ''}</span><span class="dpb">${u.pos ? '<button class="btn sm" data-a="dpBack">↩ Reserve</button>' : ''}<button class="btn sm" data-a="dpNone" aria-label="Auswahl aufheben">✕</button></span></div><p class="dpm${S.msg ? ' msg' : ''}">${S.msg || vals}</p></div>`;
  }
  const hint =
    S.msg ||
    (bench().length && on < cap()
      ? 'Einheit wählen, dann auf die Karte tippen – sie rückt an die nächste passende Stelle.'
      : 'Einheit antippen und neue Stelle tippen. Aufeinander ziehen tauscht die Plätze.');
  return `<div class="dphd"><div class="dp1">${cnt}<p class="dpm${S.msg ? ' msg' : ''}">${hint}</p></div></div>`;
}
/* Inhalt von #fbar: beim Aufstellen Heerliste, darunter Charaktere und Gegenstände wie bisher (fieldBar ohne Einheiten) */
function dpBar() {
  if (typeof dzSync === 'function') dzSync();
  if (!dpOn()) {
    dpSideFill('');
    return '';
  }
  const L = dpOrder();
  if (typeof requestAnimationFrame === 'function' && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(DP.fitT);
    DP.fitT = requestAnimationFrame(dpFit);
  }
  const chips = L.length ? L.map(dpChipHTML).join('') : '<span class="none">Noch keine Einheiten – erst im Schritt „Rüsten“ welche bauen.</span>';
  /* seitliche Karte: die Regimenter stehen als Spalte links neben der Karte (Florens, 2.12.) – dort liegt auch
     der eigene Streifen; unter der Karte bleiben Kopfzeile, Charaktere und Gegenstände */
  if (dpSide()) {
    dpSideFill(`<div class="rsvl dpl" id="dpl">${chips}</div>`);
    return `<div class="dp">${dpHead()}</div>${fieldBar(true)}`;
  }
  dpSideFill('');
  return `<div class="dp">${dpHead()}<div class="rsvl dpl" id="dpl">${chips}</div></div>${fieldBar(true)}`;
}
/* Heerliste neben der Karte: nur beim Aufstellen auf seitlichen Karten */
const dpSide = () => dpOn() && !!S.map && isLat(S.map);
/* Spalte #dpside links von der Karte (wird beim ersten Gebrauch in .bgrid vor .bwrap eingehängt); leer = weg.
   Die Klasse dps an .bgrid schaltet das Nebeneinander in css/stil/. */
function dpSideFill(html) {
  if (typeof document === 'undefined' || !document.querySelector) return;
  const grid = document.querySelector('.bgrid'),
    bw = grid && grid.querySelector('.bwrap');
  if (!grid || !bw || !grid.classList) return;
  let el = document.getElementById('dpside');
  if (!el) {
    if (!html || !document.createElement) return;
    el = document.createElement('div');
    el.id = 'dpside';
    el.className = 'dpside';
    grid.insertBefore(el, bw);
  }
  if (el.dataset.h !== html) {
    el.innerHTML = html;
    el.dataset.h = html;
  }
  grid.classList.toggle('dps', !!html);
}
/* Höhe der Heerliste: genau der Rest des Bildschirms über der Fußleiste – Karte und Liste passen auf einen Blick.
   Nur auf schmalen Schirmen und nur, wenn die Seite nicht verschoben ist (sonst springt die Liste beim Scrollen). */
function dpFit() {
  const el = typeof document !== 'undefined' && document.getElementById && document.getElementById('dpl');
  if (!el || !el.getBoundingClientRect) return;
  /* neben der Karte: so hoch wie die Karte */
  if (el.parentElement && el.parentElement.id === 'dpside') {
    const bw = document.querySelector('.bgrid .bwrap');
    el.style.maxHeight = bw && bw.offsetHeight ? bw.offsetHeight + 'px' : '';
    return;
  }
  const nb = document.getElementById('navb'),
    nav = nb && nb.offsetHeight ? nb.offsetHeight : 0,
    top = el.getBoundingClientRect().top + (window.scrollY || 0),
    room = window.innerHeight - top - nav - 2;
  if (window.innerWidth > 600) {
    el.style.maxHeight = '';
    return;
  }
  /* nur ganze Reihen zeigen (mindestens eine): eine halb abgeschnittene Reihe sieht nach Fehler aus */
  const c = el.firstElementChild,
    row = c && c.offsetHeight ? c.offsetHeight + 4 : 60,
    n = Math.max(1, Math.floor((room + 2) / row));
  el.style.maxHeight = n * row + 2 + 'px';
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => dpOn() && dpFit());
if (typeof regAct === 'function') regAct(DPA);
