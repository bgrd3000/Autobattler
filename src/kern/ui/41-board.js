/* Autobattler · Teil von 41-board.js (Umbau Stufe 6, claude/umbau-stufe-6.md) */
const hitU = (u, x, y) => {
  const F = uForm(u),
    pad = isSingle(u.t) ? 0.6 : 0.3;
  return Math.abs(u.pos.x - x) <= F.w / 2 + pad && Math.abs(u.pos.y - y) <= F.d / 2 + pad;
};
function placeAt(u, x, y) {
  if (latBuild()) return withFrame(S.map, () => placeAt(u, x, y));
  if (!u) return;
  if (isK(u)) {
    S.msg = 'Das Lager steht fest – es gehört zur Landschaft.';
    return;
  }
  const P = U[u.t],
    F = uForm(u);
  x = Math.max(F.w / 2, Math.min(GW - F.w / 2, x));
  y = Math.max(zoneY(u.t) + F.d / 2, Math.min(GH - 0.3 - F.d / 2, y));
  if (!spotRect(baked(S.map), P.cls, x, y, F.w, F.d)) {
    S.msg = `Zu nah am Wasser oder zu tief ${prUN('für', P.n, 'a', 1)} (Wattiefe ${fmt(CL[P.cls].wd)}).`;
    return;
  }
  if (
    fielded().some(
      o => o !== u && rectHit({ x, y, w: F.w, d: F.d }, { x: o.pos.x, y: o.pos.y, ...uForm(o) }, 0.2)
    )
  ) {
    S.msg = 'Zu dicht an einer anderen Einheit.';
    return;
  }
  if (!u.pos && !isK(u) && onboard().length >= cap()) {
    S.msg = `Feld voll: höchstens ${cap()} Einheiten in Runde ${S.round}.`;
    return;
  }
  u.pos = { x: +x.toFixed(1), y: +y.toFixed(1) };
  S.selU = [];
  S.msg = '';
}
/* Plan-Vorschau beim Aufstellen: je Regiment ein Pfeil (Angriff, Bogen = Flanke, Balken = halten, kurz = langsam nach,
   gestrichelt = schießen) und das Zeichen seiner Aufgabe. Koordinaten im Aufstellungsrahmen. */
function planSVG() {
  if (S.step !== 'deploy' || !STRAT[S.form] || !genOnField()) return '';
  const P = planPreview(S.form, fielded());
  if (!P.length) return '';
  const cx = P.reduce((a, p) => a + p.u.pos.x, 0) / P.length,
    /* seitliche Karte: der Rahmen ist gedreht – Schrift zurückdrehen, damit sie lesbar bleibt */
    lat = isLat(S.map);
  return (
    '<g class="plan">' +
    /* Beschriftung abwechselnd in zwei Zeilen, damit sich benachbarte Regimenter nicht überschreiben */
    P.sort((a, b) => a.u.pos.x - b.u.pos.x).map(({ u, k }, i) => {
      const F = uForm(u),
        x = u.pos.x,
        y = u.pos.y - F.d / 2 - 1.2,
        [g, a] = TASKG[k] || ['', ''],
        dir = x < cx ? -1 : 1,
        head = (hx, hy) => `<path d="M${hx - 1.6} ${hy + 2.2}L${hx} ${hy}L${hx + 1.6} ${hy + 2.2}" class="pla"/>`;
      let d = '';
      if (a === 'a') d = `<path d="M${x} ${y}V${y - 15}" class="pla"/>${head(x, y - 15)}`;
      else if (a === 's') d = `<path d="M${x} ${y}V${y - 7}" class="pla"/>${head(x, y - 7)}`;
      else if (a === 'r') d = `<path d="M${x} ${y}V${y - 20}" class="pla dot"/>${head(x, y - 20)}`;
      else if (a === 'f') d = `<path d="M${x} ${y}q${dir * 13} ${-7} ${dir * 9} ${-22}" class="pla"/><circle cx="${x + dir * 9}" cy="${y - 22}" r="1.3" class="plh"/>`;
      else if (a === 'h') d = `<path d="M${x - F.w / 2} ${y - 1}H${x + F.w / 2}" class="pla bar"/>`;
      /* seitlich endet die Schrift vor dem Regiment, sonst überdeckt sie dessen Stärkezahl */
      const ty = u.pos.y + F.d / 2 + (lat ? 3.2 : 4.2 + (i % 2) * 3.4);
      return `${d}<text x="${x}" y="${ty}" class="plt" text-anchor="${lat ? 'end' : 'middle'}"${lat ? ` transform="rotate(-90 ${x} ${ty})"` : ''}>${g} ${TASKN[k] || ''}</text>`;
    }).join('') +
    '</g>'
  );
}
function tapBoard(x, y) {
  if (latBuild()) return withFrame(S.map, () => tapBoard(x, y));
  if (S.phase !== 'build') return;
  const o = fielded().find(u => hitU(u, x, y));
  if (o) {
    /* Aufstellen mit Überblick (42-deploy.js): Feld voll + Reserve-Einheit gewählt = austauschen */
    if (S.step === 'deploy' && typeof dpUnitTap === 'function' && dpUnitTap(o)) return;
    tapUnit(o.uid);
    return;
  }
  /* Aufstellen mit Überblick (42-deploy.js): Tipp rastet an der nächsten passenden Stelle ein, statt abzuweisen */
  if (S.step === 'deploy' && typeof dpGround === 'function') return dpGround(x, y);
  /* Aufklärer dürfen ins Vorfeld (bis zur gepunkteten Linie), alle anderen nur in den Streifen */
  const one = S.selU.length === 1 && !S.selS.length ? gu(S.selU[0]) : null;
  if (y < (one ? zoneY(one.t) : ZY)) {
    S.msg =
      (isLat(S.map)
        ? 'Nur der Streifen links der gestrichelten Linie gehört dir'
        : 'Nur der Streifen unter der gestrichelten Linie gehört dir') +
      (y >= ZY - SCOUT_Y ? ' – ins Vorfeld dürfen nur Kundschafter (👁).' : '.');
    return;
  }
  if (S.selU.length !== 1 || S.selS.length) {
    S.msg = 'Wähle zuerst genau eine Einheit.';
    return;
  }
  placeAt(gu(S.selU[0]), x, y);
}
const inRect = (el, e) => {
  const r = el.getBoundingClientRect();
  return (
    r.height > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  );
};
{
  const bd = $('board');
  let drag = null;
  /* up = Bildpunkte, um die der Punkt über dem Finger liegt (gezogene Einheit bleibt sichtbar, siehe LIFT) */
  const wpos = (e, up) => {
    /* bdFrac (42-deploy-punkt.js): Bildschirmpunkt → Anteil der Karte (früher: beim Aufstellen seitlicher Karten gedreht */
    const b = bd.getBoundingClientRect(),
      [fu, fv] = bdFrac(b, e.clientX, e.clientY - (up || 0)),
      px = fu * GW,
      py = fv * GH;
    /* mit Kamera (37-gfx-cam): Bildschirmpunkt in Spielkoordinaten umrechnen */
    return camOn() ? camWorld(px, py) : [px, py];
  };
  /* Aufbauphase bei seitlicher Aufstellung: Punkt im gedrehten Rahmen (wie die Positionen) */
  const wposB = (e, up) => latIn(...wpos(e, up));
  /* beim Ziehen mit dem Finger schwebt die Einheit ein Stück über der Fingerkuppe, sonst verdeckt der Finger die Stelle */
  const LIFT = e => (e.pointerType === 'touch' ? 38 : 0);
  /* Antippen in der Schlacht: nächstes sichtbares Regiment auswählen (Details in der Seitenleiste).
     Erst beim Loslassen, damit Verschieben der Kamera nichts auswählt. */
  const battleTap = e => {
    const [x, y] = wpos(e),
      F = S.frames[S.fi],
      vis = new Set(F.v0 || []);
    let best = null,
      bd2 = 1e9;
    for (const u of F.us) {
      if (u.hp <= 0 || (u.side && !vis.has(u.id)) || U[u.t].king) continue;
      const d = Math.hypot(u.x - x, u.y - y) - Math.max(u.r || 0, (u.w || 0) / 2);
      if (d < bd2) [best, bd2] = [u, d];
    }
    if (best && bd2 < 3) {
      S.selB = S.selB === best.id ? null : best.id;
      render();
    }
  };
  const inBattle = () => (S.phase === 'battle' || S.phase === 'result') && S.frames && S.frames[S.fi];
  if (bd.addEventListener) {
    bd.addEventListener('pointerdown', e => {
      if (inBattle()) return;
      if (S.phase !== 'build') return;
      const [x, y] = wposB(e),
        /* das Lager lässt sich antippen, aber nicht ziehen */
        u = fielded().find(o => !isK(o) && hitU(o, x, y));
      drag = { x, y, u, mv: false };
      if (typeof dkDrag === 'function') dkDrag(null);
      if (u && bd.setPointerCapture) bd.setPointerCapture(e.pointerId);
    });
    bd.addEventListener('pointermove', e => {
      if (!drag || !drag.u) return;
      let [x, y] = wposB(e);
      if (!drag.mv && Math.hypot(x - drag.x, y - drag.y) < 1.5) return;
      drag.mv = true;
      [x, y] = wposB(e, LIFT(e));
      const el = TK.get('p' + drag.u.uid);
      if (el) {
        el.style.transition = 'none';
        const [dx, dy] = latOn() ? toDisp(x, y) : [x, y];
        el.style.left = (dx / GWD) * 100 + '%';
        el.style.top = (dy / GHD) * 100 + '%';
        /* die Figuren gehen mit dem Finger mit, nicht erst nach dem Loslassen (42-deploy-klar.js) */
        if (typeof dkDrag === 'function') dkDrag(drag.u, dx, dy);
      }
    });
    bd.addEventListener('pointerup', e => {
      if (inBattle()) return battleTap(e);
      if (!drag) return;
      const d = drag;
      drag = null;
      const [x, y] = wposB(e, d.u && d.mv ? LIFT(e) : 0);
      if (d.u && d.mv && !isK(d.u) && inRect($('fbar'), e)) {
        /* vom Feld zurück in den Pool ziehen */
        d.u.pos = null;
        S.selU = [];
        S.msg = `${U[d.u.t].n} zurück in die Reserve.`;
      } else if (d.u && d.mv) {
        S.selS = [];
        (S.step === 'deploy' && typeof dpDrop === 'function' ? dpDrop : placeAt)(d.u, x, y);
      } else tapBoard(x, y);
      render();
    });
    bd.addEventListener('pointercancel', () => {
      drag = null;
      render();
    });
  }
}
/* Ändert das Spielfeld seine Größe (Drehen des Geräts, Fenster, Karte groß/klein), stehen die in Bildpunkten gesetzten
   Feldzeichen der Schlacht falsch – dann neu setzen. */
if (typeof ResizeObserver !== 'undefined' && layer && layer.nodeType === 1)
  new ResizeObserver(() => {
    LSZ.w = layer.clientWidth || 0; /* im Beobachter ist die Seite schon vermessen – Lesen kostet hier nichts */
    LSZ.h = layer.clientHeight || 0;
    if (typeof S !== 'undefined' && S && (S.phase === 'battle' || S.phase === 'result') && S.frames && S.frames[S.fi]) boardRender(false);
  }).observe(layer);
/* SVG-Ebenen über dem Feld (Nebel, Sichtkegel, Zonen, Planpfeile in #ovl; Geschosse und Ringe in #fx) rechnen in
   Feldkoordinaten. index.html setzt sie auf 120 × 150 – auf großen Karten (170 × 212) lag dadurch alles gestaucht und
   verschoben. Hier an die Kartengröße anpassen (nur bei Änderung). */
function ovlDims() {
  const vb = `0 0 ${GWD} ${GHD}`;
  for (const id of ['ovl', 'fx']) {
    const e = $(id);
    if (e && e.getAttribute && e.getAttribute('viewBox') !== vb) e.setAttribute('viewBox', vb);
  }
}
function boardRender(B) {
  if (LATF.on) return withDisp(() => boardRender(B));
  ovlDims();
  const fr = !B && S.frames ? S.frames[S.fi] : null,
    R = fr ? frameR(fr) : baked(S.map, S.wx === 'frost');
  paint(
    R,
    fr ? 'b' + S.fid + '|' + fr.mi : 'm' + S.map.i + 'v' + (S.map.v || 0) + (S.map.flip ? 'r' : '') + '|' + S.map.mods.length + S.wx
  );
  let o = fortSVG(R);
  const su = B && S.selU.length === 1 && !S.selS.length ? gu(S.selU[0]) : null;
  /* ohne Schlachtbilder (Mehrspieler: Aussetzen, Warten) wie beim Aufstellen zeichnen */
  if (B || !fr) {
    /* seitliche Aufstellung: Zonen, Auswahl und Positionen im gedrehten Rahmen bauen, dann aufs Feld zurückdrehen */
    const lat = isLat(S.map);
    let ob = '',
      L = [];
    const mkB = () => {
    ob += `<rect x="0" y="${ZY}" width="${GW}" height="${GH - ZY}" class="zn"/><line x1="0" y1="${ZY}" x2="${GW}" y2="${ZY}" class="znl"/><text x="${GW - 1.5}" y="${ZY + 3.6}" class="znt" text-anchor="end">Aufstellung</text><line x1="0" y1="${ZY - SCOUT_Y}" x2="${GW}" y2="${ZY - SCOUT_Y}" class="znc"/><text x="${GW - 1.5}" y="${ZY - SCOUT_Y + 3.6}" class="znt" text-anchor="end">Kundschafter</text>${planSVG()}<line x1="0" y1="${GH - ZY}" x2="${GW}" y2="${GH - ZY}" class="znl e"/>`;
    /* abwechselnde Aufstellung (42-aufstell-reihe.js): stand der Feind zuerst, ist seine Hälfte offen */
    if (!(typeof arOffen === 'function' && arOffen())) ob += `<rect x="0" y="0" width="${GW}" height="${GH / 2}" class="fogb"/>`;
    const sel = su && su.pos ? su : null;
    if (sel) {
      const P = U[sel.t],
        { x, y } = sel.pos,
        rg = P.rng ? P.rng * 10 : P.line ? P.line * 10 : 0,
        r = urad(sel);
      ob +=
        `<circle cx="${x}" cy="${y}" r="${(P.vis || 2) * 10}" class="cvis"/>` +
        (rg ? `<circle cx="${x}" cy="${y}" r="${rg + r}" class="crng"/>` : '') +
        (P.heal || P.king ? `<circle cx="${x}" cy="${y}" r="${(P.hr || 2) * 10 + r}" class="cheal"/>` : '');
    }
    const fo = u => {
        const F = uForm(u),
          sg = isSingle(u.t) || isK(u);
        return { w: sg ? 0 : F.w, d: F.d, f: F.f, rk: F.rk, fm: F.fm, n: sg ? 0 : curTroops(u), sg: sg ? 1 : 0 };
      };
    L = fielded().map(u => ({
        k: 'p' + u.uid,
        ob: '',
        ch: u.ch ? u.ch.c : '',
        t: u.t,
        side: 0,
        st: u.s,
        el: u.ench || u.el,
        x: u.pos.x,
        y: u.pos.y,
        r: urad(u),
        sel: S.selU.includes(u.uid),
        ...fo(u),
        ...magOf(u),
        /* Ausrüstung für die Anzeige (0.15) */
        ebc: eqCol(u, 'b'),
        ewc: eqCol(u, 'w'),
        erm: eqMat(u),
        ere: eqEl(u, 'r') || undefined /* verzauberte Rüstung: Zauberschein (48-gfx-zauberschein.js) */,
        tac: u.ch ? eqCol(u.ch, 't') : '',
        che: chEl(u.ch) || undefined /* Element am Helden: Zauberschein (48-gfx-zauberschein.js) */,
        chp: u.ch ? 100 : -1,
        fa: -Math.PI / 2
      }));
      /* Feind, dessen Aufstellung man sieht, und Zeichen 👁 an Kundschaftern (42-aufstell-reihe.js) */
      if (typeof arFeindFig === 'function') L.push(...arFeindFig(fo));
      if (typeof arKundSVG === 'function') ob += arKundSVG(L);
    };
    if (lat) withFrame(S.map, mkB);
    else mkB();
    o += lat ? `<g transform="matrix(0 1 -1 0 ${GWD} 0)">${ob}</g>` : ob;
    if (typeof arBanner === 'function') o += arBanner(lat); /* Hinweis aufrecht, auch auf seitlichen Karten */
    const list = lat
      ? L.map(u => {
          const [x, y] = toDisp(u.x, u.y);
          return { ...u, x, y, fa: (u.fa || 0) + Math.PI / 2 };
        })
      : L;
    o += auraRings(list);
    drawLayer(list);
    lastFi = -1;
  } else {
    const fv = new Set(fr.v0);
    o += fogSVG(fr); /* Nebel mit Sichtkegeln; gleitet zwischen den Schritten (41-sicht.js) */
    const vis = fr.us.filter(u => u.side === 0 || fv.has(u.id));
    o += auraRings(vis.map(u => ({ ...u, w: u.sg ? 0 : u.w })));
    drawLayer(
      vis.map(u => ({
        k: 'b' + u.id,
        t: u.t,
        nld: u.nld || 0,
        ch: u.ch,
        fl: u.fl,
        side: u.side,
        st: u.st,
        el: u.el,
        x: u.x,
        y: u.y,
        r: u.sg ? CL[U[u.t].cls].r : u.r,
        hp: u.hp,
        max: u.max,
        hpb: 1,
        tkk: u.side === 0 ? u.tkk : '',
        w: u.sg ? 0 : u.w,
        d: u.d,
        fa: u.fa,
        f: u.f,
        rk: u.rk,
        fm: u.fm,
        n: u.n,
        sg: u.sg,
        en: u.en,
        bn: u.bn,
        cg: u.cg,
        /* Tätigkeit (Nahkampf m, Schießen s, Flucht f …): wählt die Kampfbilder der Figuren (guFrame, 48-gfx-units.js) */
        ac: u.ac,
        rl: u.rl,
        ebc: u.ebc,
        ewc: u.ewc,
        erm: u.erm,
        ere: u.ere,
        tac: u.tac,
        che: u.che,
        chp: u.chp,
        sx: u.sx,
        mt: u.mt,
        sel: S.selB === u.id
      }))
    );
    if (S.fi !== lastFi) {
      if (S.fi === lastFi + 1) fx(fr);
      lastFi = S.fi;
    }
  }
  $('ovl').innerHTML = o;
  fogRun(!!(fr && !B)); /* Nebel zeigen oder ausblenden (41-sicht.js) */
}

/* Zustands-Symbole am Feldzeichen: brennt, erstarrt, festgehalten */
const TSX = { b: '🔥', z: '❄', r: '⛓' };
/* Magie einer Aufstellungs-Einheit für die Anzeige (wie in den Schlacht-Frames: en, bn, au) */
const magOf = u => {
  const C = u.ch ? chFx(u.ch) : {},
    en = u.ench || enchOf(u) || '';
  return {
    en,
    bn: u.ban || '',
    au: U[u.t].aura || C.aura || eqHas(u, 'ba')|| u.ban ? 1 : 0
  };
};
/* Aura-Ringe: Umkreis 12 um Regimenter mit Aura oder Banner (gestrichelt, in Elementfarbe) */
const auraRings = list =>
  list
    .filter(o => o.au)
    .map(
      o =>
        `<circle cx="${o.x}" cy="${o.y}" r="${12 + (o.w ? Math.max(o.w, o.d) / 2 : o.r)}" class="aring" style="stroke:${o.bn ? EL[o.bn[0]].c : '#f2c64c'}"/>`
    )
    .join('');
