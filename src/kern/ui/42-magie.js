/* Autobattler · Reiter „Magie“ (Florens, 12.12.: „Magie ein eigener Reiter … neben Schmieden/Alchemie. Aus Arkanum
   werden Wesen oder Schriftrollen … die exakte Kombi der Steine zählt. Auch Fehlschlag möglich.“)
   Oben das Regal mit Arkan und Element-Steinen, darunter der Bannkreis: Arkan in der Mitte, rundherum so viele
   Plätze, wie seine Güte öffnet (bis 5). Zwei Arten: Spruch schreiben (Spruchrolle) oder Wesen rufen (Bannstein).
   Bekannte Mischungen verrät der Kreis vorher (auch bekannte Fehlschläge), neue zeigen sich erst beim Wirken.
   Regeln und Namen: inhalt/gegenstaende/18-magie.js (mgOk, mgMake, mgBekannt, MAGIE); Wirkung in der Schlacht:
   21-magie-wirken.js. Hier: magiePanel (aus renderTabs, 42-panels.js), Aktionen mgPick/mgModus/mgGo, Bild magSVG,
   Effekte KZFX.mg… für die neuen Kerne und Bildstreifen TABSC.magie (Turmstube). Stil: css/stil/14-magie.css. */

/* Steine, die in den Bannkreis dürfen: Arkan und Element-Steine */
const mgStein = st => isArkan(st) || isElSt(st);
const mgWahl = () => (S.mg || []).filter(i => mgStein(S.stash[i]));
/* passt Stein st noch zu den gewählten? genau ein Arkan; Element-Steine bis zu seinen Plätzen (ohne Arkan bis 5) */
function mgPasst(sel, st) {
  const w = sel.find(isArkan),
    n = sel.filter(isElSt).length;
  return isArkan(st) ? !w && n <= mgPlaetze(st) : n < (w ? mgPlaetze(w) : MAGIE.slots);
}

/* ── Bild: Spruchrolle (Pergament mit Band in der Farbe des Kerns) oder Bannstein (Rune glüht) ── */
function magSVG(id, q) {
  const R = RELI[id],
    P = typeof mgParse === 'function' ? mgParse(id) : null;
  if (!R || !P) return relSym('KL', '#b48cff', q);
  const c = R.c,
    ring = q ? `<rect x="1.5" y="1.5" width="37" height="37" fill="none" stroke="${rarOf(q).c}" stroke-width="2.2"/>` : '',
    pips = P.els
      .slice(0, 5)
      .map(([e], i, L) => `<rect x="${20 - L.length * 2.5 + i * 5}" y="34" width="4" height="3" fill="${EL[e].c}" stroke="#0f1416" stroke-width=".6"/>`)
      .join('');
  let h;
  if (P.m === 'r') {
    /* Bannstein: grauer Findling, eingeritzte Rune leuchtet */
    h =
      `<path d="M9 31L7 19 11 9 20 6 29 9 33 18 31 31Z" fill="#5d5a62" stroke="#0f1416" stroke-width="1.4"/>` +
      `<path d="M11 9L20 6 29 9 24 12 15 12Z" fill="#8a8690"/><path d="M7 19L11 9 15 12 12 22Z" fill="#6f6b75"/><path d="M12 31L12 22 28 23 31 31Z" fill="#3e3b43"/>` +
      `<path d="M20 12V28M14 17L26 23M26 17L14 23" stroke="${c}" stroke-width="2.4" stroke-linecap="square" opacity=".35"/>` +
      `<path d="M20 12V28M14 17L26 23M26 17L14 23" stroke="${c}" stroke-width="1.2" stroke-linecap="square"/>`;
  } else {
    /* Spruchrolle: zwei Stäbe, Pergament, Siegelband */
    h =
      `<rect x="9" y="8" width="22" height="22" fill="#e6d3a3" stroke="#0f1416" stroke-width="1.2"/>` +
      `<rect x="9" y="8" width="22" height="2" fill="#f4e6c0"/><rect x="9" y="27" width="22" height="3" fill="#c4ac78"/>` +
      `<path d="M12 13h12M12 16h15M12 19h9M12 22h13" stroke="#6b5433" stroke-width="1"/>` +
      `<rect x="7" y="5" width="26" height="4" fill="#6b4a2a" stroke="#0f1416" stroke-width="1"/><rect x="7" y="29" width="26" height="4" fill="#6b4a2a" stroke="#0f1416" stroke-width="1"/>` +
      `<rect x="25" y="15" width="6" height="11" fill="${c}" stroke="#0f1416" stroke-width=".8"/><rect x="26" y="23" width="4" height="4" fill="#9c2f2c" stroke="#0f1416" stroke-width=".6"/>`;
  }
  return `<svg viewBox="0 0 40 40" shape-rendering="crispEdges"><rect x="2" y="2" width="36" height="36" fill="#1d1a26"/>${h}${pips}${ring}</svg>`;
}

/* ── Effekte der neuen Kerne (Leben, Zeit, Blut) und des Rufens auf dem Feld (41-gfx-kraeuter.js liest KZFX) ── */
if (typeof KZFX !== 'undefined') {
  Object.assign(KZFX, {
    /* Lebenshauch: grüne Lichter steigen von den Geheilten auf */
    mgHeil: {
      c: 0x7fe08a, r: 6,
      fx([x, y], q, H, c, r) {
        gxSpawn({ tex: 'ring', x, y, life: 0.9, s0: r * 0.4, s1: r * 1.8, a0: 0.7, a1: 0, tint: c, rot: 0 });
        H.forEach(([hx, hy]) => mgUp(hx, hy, 5, c, 1.5, 8));
      }
    },
    /* Zeit: goldener Ring dreht sich zusammen, die Getroffenen flackern */
    mgEile: {
      c: 0xe8c46a, r: 6,
      fx([x, y], q, H, c, r) {
        gxSpawn({ tex: 'ring', x, y, life: 1, s0: r * 2, s1: r * 0.5, a0: 0.8, a1: 0.1, tint: c, rot: 3 });
        H.forEach(([hx, hy]) => gxMotes(hx, hy, 3, c));
      }
    },
    /* Blut: roter Dunst, Tropfen fallen */
    mgBlut: {
      c: 0xc0302a, r: 5,
      fx([x, y], q, H, c, r) {
        gxSmoke(x, y, 5, 2.2, 0x3a0a0a);
        H.forEach(([hx, hy]) => gxSparks(hx, hy, 6, c));
      }
    },
    /* Bannstein: ein Lichtriss öffnet sich, das Wesen tritt heraus */
    mgRuf: {
      c: 0xb48cff, r: 4,
      fx([x, y], q, H, c, r) {
        gxFlash(x, y, r * 2.5, 0xffffff);
        gxSpawn({ tex: 'ring', x, y, life: 1.1, s0: r * 0.3, s1: r * 2.6, a0: 1, a1: 0, tint: c, rot: 0 });
        mgUp(x, y, 16, c, r, 12);
      }
    }
  });
}

/* ── Tafel ── */
function magiePanel() {
  S.mgModus = S.mgModus === 'r' ? 'r' : 's';
  S.mg = mgWahl();
  const mode = S.mgModus,
    sel = S.mg.map(i => S.stash[i]),
    w = sel.find(isArkan),
    es = sel.filter(isElSt),
    frei = S.stash.map((s, i) => ({ s, i })).filter(x => mgStein(x.s) && !S.mg.includes(x.i)),
    ok = mgOk(sel),
    stone = st => `<span class="estone">${gemSVG(st)}</span>`;
  /* Regal: Arkan und Element-Steine, gleiche gestapelt */
  const brett = (name, L) =>
    L.length
      ? `<div class="echg"><h5>${name}</h5><div class="echips">${alcStacks(L)
          .map(
            g =>
              `<span class="echw"><button class="echip" data-a="mgPick" data-v="${g.idx[0]}" title="${esc(alcNm(g.st))}"${mgPasst(sel, g.st) ? '' : ' disabled'}>${stone(g.st)}<span class="echn">${alcNm(g.st)}</span>${g.idx.length > 1 ? `<b class="ecn">×${g.idx.length}</b>` : ''}</button></span>`
          )
          .join('')}</div></div>`
      : '';
  const regal = brett('Arkan', frei.filter(x => isArkan(x.s))) + brett('Element-Steine', frei.filter(x => isElSt(x.s)));
  /* Bannkreis: Arkan in der Mitte, Plätze im Kreis */
  const k = w ? mgPlaetze(w) : MAGIE.slots,
    platz = (st, i, x, y, mitte) =>
      `<button class="mgplatz${st ? ' on' : ''}${mitte ? ' mitte' : ''}" style="left:${x}%;top:${y}%"${st ? ` data-a="mgPick" data-v="${i}" title="herausnehmen"` : ' disabled'}>${st ? stone(st) : `<span class="mgleer">${mitte ? 'Arkan' : ''}</span>`}</button>`,
    rund = [...Array(k).keys()]
      .map(j => {
        const a = -Math.PI / 2 + (j / k) * 2 * Math.PI,
          st = es[j];
        return platz(st, st ? S.mg[sel.indexOf(st)] : null, 50 + Math.cos(a) * 36, 50 + Math.sin(a) * 36);
      })
      .join(''),
    kreis = `<div class="mgkreis${ok ? ' bereit' : ''}">${platz(w, w ? S.mg[sel.indexOf(w)] : null, 50, 50, true)}${rund}</div>`;
  /* Vorschau: bekannt, bekannt gescheitert oder unbekannt */
  const B = ok ? mgBekannt(mode, sel) : null,
    vor = !sel.length
      ? 'Leg einen Arkan in die Mitte und Element-Steine in den Kreis.'
      : !w
        ? 'Ohne Arkan wirkt nichts.'
        : !es.length
          ? `Dieser Arkan trägt ${k} ${k > 1 ? 'Steine' : 'Stein'}.`
          : B
            ? B.ok
              ? `Bekannt: <b>${esc(B.n)}</b>`
              : `Bekannt: scheitert – ${esc(B.n)}`
            : 'Diese Mischung hat noch niemand versucht.',
    knopf = `<div class="cbt"><button class="btn pri" data-a="mgGo"${ok ? '' : ' disabled'}>${mode === 'r' ? 'Rufen' : 'Schreiben'}</button></div>`;
  const art = [
    ['s', 'Spruch schreiben'],
    ['r', 'Wesen rufen']
  ]
    .map(([m, n]) => `<button class="${mode === m ? 'on' : ''}" data-a="mgModus" data-v="${m}">${n}</button>`)
    .join('');
  return (
    `<h3>Magie</h3><details class="alchelp"><summary>So geht’s</summary><p class="note">Ein Arkan in die Mitte, Element-Steine in den Kreis – so viele, wie die Güte des Arkans erlaubt (bis 5). Es zählt genau, welche Steine liegen und wie viele von jeder Sorte. „Spruch schreiben“ ergibt eine Spruchrolle, „Wesen rufen“ einen Bannstein. Manche Steine vertragen sich nicht: Dann verpufft alles, und der Kreis merkt sich die Mischung. Spruchrollen und Bannsteine tragen nur Magier.</p></details>` +
    `<div class="mgart">${art}</div>` +
    (regal ? `<div class="echoben">${regal}</div>` : '<p class="note">Kein Arkan und keine Element-Steine im Lager – sie kommen im Draft.</p>') +
    kreis +
    `<p class="mgvor">${vor}</p>` +
    knopf +
    mgOutHTML() +
    mgFundHTML()
  );
}
/* Ergebnis des letzten Wirkens auf der Schiefertafel */
function mgOutHTML() {
  const O = S.mgOut;
  if (!O) return '';
  const src = O.st.map(st => `<span class="estone sm">${gemSVG(st)}</span>`).join('<i>+</i>');
  if (!O.ok) return `<div class="eout stafel mgfehl"><div class="eosrc">${src}<i>→</i></div><div class="eoh"><div><strong>Verpufft</strong><small>${esc(O.warum)} Die Steine sind fort.</small></div></div></div>`;
  const R = RELI[O.id];
  if (!R) return '';
  return `<div class="eout stafel"><div class="eosrc">${src}<i>→</i></div><div class="eoh"><span class="ti">${magSVG(O.id, O.q)}</span><div><strong>${esc(R.n)}</strong><small>${rarTag(O.q)} ${MGART[R.mag.m]} · im Reiter „Armeelager“ einem Magier geben</small></div></div><p>${magDesc(O.id)}</p></div>`;
}
/* gefundene Mischungen: Gelungenes mit Namen, Gescheitertes durchgestrichen */
function mgFundHTML() {
  const F = Object.entries(S.mgFund || {});
  if (!F.length) return '';
  const zeile = ([key, f]) => {
    const [m, k] = key.split(':'),
      steine = [...k].map(e => `<i class="mgpip" style="--eb:${EL[e].c}"></i>`).join('');
    return `<li class="${f.ok ? '' : 'weg'}"><span class="mgpips">${steine}</span>${m === 'r' ? '◈' : '✶'} ${esc(f.ok ? f.n : 'gescheitert')}</li>`;
  };
  return `<details class="mgfund"><summary>Gefundene Mischungen (${F.length})</summary><ul>${F.map(zeile).join('')}</ul></details>`;
}

regAct({
  mgModus: v => {
    S.mgModus = v === 'r' ? 'r' : 's';
    S.mgOut = null;
  },
  /* Stein in den Kreis legen oder herausnehmen */
  mgPick: v => {
    if (S.phase !== 'build') return;
    const i = +v,
      st = S.stash[i];
    if (!mgStein(st)) return;
    S.mg = mgWahl();
    if (S.mg.includes(i)) S.mg = S.mg.filter(x => x !== i);
    else if (mgPasst(S.mg.map(j => S.stash[j]), st)) S.mg.push(i);
    S.mgOut = null;
    S.msg = '';
  },
  /* wirken: Steine sind in jedem Fall verbraucht (Fehlschlag verpufft, Florens 12.12.) */
  mgGo: () => {
    if (S.phase !== 'build') return;
    const idx = mgWahl(),
      stones = idx.map(i => S.stash[i]);
    if (!mgOk(stones)) return;
    const r = mgMake(S.mgModus === 'r' ? 'r' : 's', stones, S.stash);
    if (!r) return;
    /* mgMake hängt das Stück hinten an; die Steine liegen davor – von hinten herausnehmen */
    idx.sort((a, b) => b - a).forEach(i => S.stash.splice(i, 1));
    S.mg = [];
    S.mgOut = { ...r, st: stones.map(({ k, q }) => ({ type: 'st', k, q })) };
    S.msg = r.ok ? `${r.n} – gelungen.` : 'Die Steine verpuffen.';
  }
});

/* ── Bildstreifen: Turmstube mit Bannkreis am Boden, Kerzen, ein Magier liest ── */
if (typeof TABSC !== 'undefined') {
  TABSC.magie = {
    n: 'Turmstube',
    draw(g, W, H, t) {
      const gy = H - 4;
      tsWall(g, W, H, '#1c1826', '#262033', '#2c2540', 6, 4);
      tsFloor(g, W, H, '#2a2433', '#3a3248');
      /* Fenster mit Sternen */
      const fx = Math.round(W * 0.15);
      tpx(g, fx, 6, 8, 12, '#0c0f24');
      tpx(g, fx + 3, 6, 1, 12, '#3a3248');
      tpx(g, fx, 11, 8, 1, '#3a3248');
      if (Math.floor(t * 1.3) % 3) tpx(g, fx + 1, 8, 1, 1, '#e8e2ff');
      tpx(g, fx + 6, 14, 1, 1, '#b8b0e0');
      /* Bücherregal rechts */
      const rx = W - 22;
      tpx(g, rx, gy - 18, 16, 18, '#3a2a1c');
      for (let r = 0; r < 3; r++)
        for (let b = 0; b < 7; b++) tpx(g, rx + 1 + b * 2, gy - 17 + r * 6, 2, 5, ['#6b2a2a', '#2a4a6b', '#4a6b2a', '#6b5a2a', '#4a2a6b'][(b + r * 2) % 5]);
      /* Bannkreis am Boden: pulsierende Runen */
      const cx = Math.round(W * 0.5),
        p = 0.5 + 0.5 * Math.sin(t * 2.2);
      bglow(g, cx, gy - 1, 14, 0.25 + 0.25 * p);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283 + t * 0.4;
        tpx(g, Math.round(cx + Math.cos(a) * 12), Math.round(gy - 1 + Math.sin(a) * 2), 1, 1, i % 2 ? '#b48cff' : '#e0ccff');
      }
      /* schwebender Stein über dem Kreis */
      const sy = Math.round(gy - 12 + Math.sin(t * 1.7) * 1.5);
      tpx(g, cx - 1, sy, 3, 3, '#9a62d1');
      tfd(g, cx - 0.5, sy, 1, 1, '#e0ccff');
      /* Pult mit Buch, Magier daneben */
      const mx = Math.round(W * 0.32);
      tpx(g, mx + 4, gy - 6, 6, 1, '#5a4030');
      tpx(g, mx + 6, gy - 5, 2, 5, '#3a2a1c');
      tpx(g, mx + 4, gy - 7, 6, 1, '#e6d3a3');
      tsMan(g, mx, gy, '#4a2a6b', Math.floor(t * 0.8) % 2, '#2a1a40');
      /* Kerzen */
      [cx - 18, cx + 18].forEach((x, k) => {
        tpx(g, x, gy - 4, 1, 4, '#e8e2d0');
        bflame(g, x, gy - 5, t, k);
        bglow(g, x, gy - 6, 6, 0.4);
      });
    },
    ev: []
  };
}
