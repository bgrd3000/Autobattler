/* Autobattler · Eingabe und Start */
let SUPP = 0;
/* Träger im Ausrüsten-Reiter: 'u12' = Regiment, 'c3' = Charakter */
const gearOwner = k => {
  const id = +String(k).split(':')[0].slice(1);
  return k[0] === 'c' ? gch(id) : gu(id);
};
{
  let dd = null,
    hold = 0;
  const bd = $('board');
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest('[data-drag],[data-dragc],[data-dragi],[data-dragr]');
    if (!el || S.phase !== 'build') return;
    /* Touch: erst nach kurzem Halten ziehen, sonst scrollt die Liste */
    const touch = e.pointerType === 'touch';
    clearTimeout(hold);
    if (touch)
      hold = setTimeout(() => {
        if (dd && !dd.mv) {
          dd.armed = true;
          el.classList.add('lift');
          if (navigator.vibrate) navigator.vibrate(15);
        }
      }, 220);
    dd = {
      el,
      armed: !touch,
      uid: el.dataset.drag ? +el.dataset.drag : null,
      cid: el.dataset.dragc ? +el.dataset.dragc : null,
      iid: el.dataset.dragi ? +el.dataset.dragi : null,
      rid: el.dataset.dragr || null,
      x: e.clientX,
      y: e.clientY,
      mv: false,
      g: null
    };
  });
  document.addEventListener('pointermove', e => {
    if (!dd) return;
    if (!dd.mv && Math.hypot(e.clientX - dd.x, e.clientY - dd.y) < 8) return;
    if (!dd.armed) {
      clearTimeout(hold);
      dd = null;
      return;
    }
    const u = dd.uid != null ? gu(dd.uid) : null,
      ch = dd.cid != null ? gch(dd.cid) : null,
      rw = dd.rid ? gearOwner(dd.rid) : null,
      re = rw && eqOf(rw)[dd.rid.split(':')[1]],
      it = dd.iid != null ? S.stash[dd.iid] : re ? { type: 'rel', r: re.r, q: re.q } : null;
    if (!u && !ch && !it) {
      dd = null;
      return;
    }
    if (!dd.mv) {
      dd.mv = true;
      dd.g = document.createElement('div');
      dd.g.className = 'dragg';
      dd.g.innerHTML = u ? tokSVG(u.t, 0, u.s, u.ench || u.el) : ch ? chSVG(ch.c) : itemSVG(it);
      document.body.appendChild(dd.g);
    }
    /* mit dem Finger gezogen schwebt die Marke über der Fingerkuppe (wie auf der Karte, 41-board.js) */
    dd.up = e.pointerType === 'touch' && dd.uid != null ? 38 : 0;
    dd.g.style.left = e.clientX + 'px';
    dd.g.style.top = e.clientY - dd.up + 'px';
  });
  document.addEventListener(
    'touchmove',
    e => {
      if (dd && dd.armed) e.preventDefault();
    },
    { passive: false }
  );
  document.addEventListener('pointercancel', () => {
    clearTimeout(hold);
    if (dd) {
      dd.el.classList.remove('lift');
      if (dd.g) dd.g.remove();
    }
    dd = null;
  });
  document.addEventListener('pointerup', e => {
    clearTimeout(hold);
    if (!dd) return;
    const d = dd;
    dd = null;
    d.el.classList.remove('lift');
    if (!d.mv) return;
    d.g.remove();
    SUPP = Date.now() + 350;
    /* Ausrüsten-Reiter: Ziel ist eine Zeile (Regiment/Charakter) oder die Lagerliste */
    const gt = (d.iid != null || d.rid) && document.elementFromPoint && document.elementFromPoint(e.clientX, e.clientY),
      gz = gt && gt.closest && gt.closest('[data-gt]');
    if (gz) {
      const k = gz.dataset.gt,
        to = k === 'stash' ? null : gearOwner(k),
        from = d.rid ? gearOwner(d.rid) : null,
        fsl = d.rid ? d.rid.split(':')[1] : '';
      if (k === 'stash') from && unequip(from, fsl);
      else if (from) moveRel(from, fsl, to);
      else equipSlot(to, d.iid);
      render();
      return;
    }
    if (d.rid) {
      render();
      return;
    }
    const b = bd.getBoundingClientRect(),
      /* sichtbarer Kartenausschnitt: gezoomt (42-deploy-zoom.js) ragt das Feld über seinen Rahmen hinaus */
      vw = bd.parentElement ? bd.parentElement.getBoundingClientRect() : b,
      cy = e.clientY - (d.up || 0);
    if (
      e.clientX >= Math.max(b.left, vw.left) &&
      e.clientX <= Math.min(b.right, vw.right) &&
      cy >= Math.max(b.top, vw.top) &&
      cy <= Math.min(b.bottom, vw.bottom)
    ) {
      S.selE = null;
      /* seitliche Aufstellung: Bildschirmpunkt in den gedrehten Rahmen (placeAt rechnet dort) */
      const [fu, fv] = bdFrac(b, e.clientX, cy),
        [x, y] = latIn(fu * GWD, fv * GHD);
      if (d.uid != null) {
        S.selS = [];
        (S.step === 'deploy' && typeof dpDrop === 'function' ? dpDrop : placeAt)(gu(d.uid), x, y);
      } else {
        const tg = fielded().find(u => hitU(u, x, y));
        if (!tg) S.msg = 'Auf ein eigenes Regiment auf dem Feld ziehen.';
        else if (d.cid != null) attach(gch(d.cid), tg);
        else equipTo(tg, d.iid);
      }
    } else {
      const fb = $('fbar').getBoundingClientRect(),
        u = d.uid != null ? gu(d.uid) : null;
      if (u && u.pos && !isK(u) && e.clientY >= fb.top && e.clientY <= fb.bottom) {
        u.pos = null;
        S.selU = [];
        S.msg = `${U[u.t].n} zurück in die Reserve.`;
      } else S.msg = 'Zum Aufstellen auf das Spielfeld ziehen.';
    }
    render();
  });
  document.addEventListener('pointercancel', () => {
    if (dd && dd.g) dd.g.remove();
    dd = null;
  });
}
/* Kartenwahl läuft (zwischen Tipp und neuer Runde) */
let routeBusy = false;
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const a = el.dataset.a,
    v = el.dataset.v;
  if (Date.now() < SUPP) return;
  /* angemeldete Aktionen der Module (Startbildschirm, Mehrspieler, …) */
  if (ACT[a]) {
    ACT[a](v, el);
    render();
    return;
  }
  const F = {
    lbSend: () => lbSend(),
    selB: () => (S.selB = S.selB === +v ? null : +v),
    alcPick: () => alcPick(v),
    alcCombine,
    gOn: () => {
      const o = gearOwner(v);
      if (!o || S.selS.length !== 1 || !S.stash[S.selS[0]] || S.stash[S.selS[0]].type !== 'rel') return;
      equipSlot(o, S.selS[0]);
    },
    gOff: () => unequip(gearOwner(v), String(v).split(':')[1]),
    btab: () => {
      S.btab = v;
      S.selS = [];
      S.selU = [];
    },
    fac: () => (S.mp ? mpFac(v) : setFac(v)),
    recruit: () => recruit(v),
    chsel: () => chSel(+v),
    detach: () => detach(+v),
    equipC: () => equipC(+v),
    form: () => {
      setForm(v);
      if (S.form === v) S.stratM = false;
    },
    stratM: () => (S.stratM = !S.stratM),
    rareOk: () => (S.rareNew = null),
    rmap: () => (S.routeHide = !S.routeHide),
    mapFull: () => (S.mapFull = !S.mapFull),
    /* General steht in der Reserve: sein Regiment auswählen, dann auf den Streifen tippen */
    genUp: () => {
      const u = bench().find(x => x.ch && CHR[x.ch.c] && CHR[x.ch.c].gen);
      if (!u) return;
      S.selC = null;
      S.selU = [u.uid];
      S.msg = `Tippe eine Stelle im hellen Streifen, um ${uname(u.t, u.el)} samt ${genName(S.fac)} aufzustellen.`;
    },
    go: () => goStep(v),
    /* Abkürzungen nur im Test-Build – Draft und Aufstellung sind das Spiel */
    autoD: () => TESTB && autoDraft(),
    autoP: () => TESTB && autoPlace(),
    /* freie Plätze: stärkstes Regiment der Reserve auswählen, dann in den Streifen tippen */
    resPick: () => {
      const u = bench()
        .filter(x => !isK(x))
        .sort((a, b) => U[b.t].val * b.s - U[a.t].val * a.s)[0];
      if (!u) return;
      S.selC = null;
      S.selU = [u.uid];
      S.msg = `Tippe eine Stelle im hellen Streifen, um ${uname(u.t, u.el)} aufzustellen – oder wähle unten ein anderes Regiment.`;
    },
    allRes,
    abt: () => {
      ABS = !ABS;
    },
    back: () => {
      S.step = 'build';
      S.msg = '';
    },
    boost: () => pickB(+v),
    dinf: () => (S.dinf = S.dinf === +v ? -1 : +v),
    /* Menü geht auf: Lager und Heer können sich geändert haben – Einheitenbaum neu zeichnen */
    menu: () => document.body.classList.toggle('menuOn') && hookEmit('menu'),
    ofl: () => ((S.ofl = v), (S.oall = false)),
    oall: () => (S.oall = true),
    /* Abschnitt einer Rolle in „Jetzt möglich“ auf- oder zuklappen (v = 'rolle:1|0') */
    ogr: () => {
      const [k, on] = String(v).split(':');
      S.ogr = { ...(S.ogr || {}), [k]: on === '1' };
    },
    finf: () => (S.finf = S.finf === v ? '' : v),
    stash: () => tapStash(+v),
    unit: () => tapUnit(+v),
    cell: () => {
      const [x, y] = v.split(',').map(Number);
      tapBoard(x, y);
    },
    build,
    mergeA,
    combineA,
    reserve,
    dismiss,
    clear,
    fight,
    skip,
    next,
    restart,
    speed,
    prev,
    equipA,
    wx: () => {
      if (!S.mp && trossLv(fieldMeta(), 'weather') > (S.wxUsed || 0)) {
        S.wx = rollWx();
        S.wxUsed = (S.wxUsed || 0) + 1;
        S.msg = `Wetterkunde: neues Wetter ${WX[S.wx].n} – ${WX[S.wx].d}.`;
      }
    },

    report: () => {
      S.showRep = !S.showRep;
    },
    fitem: () => {
      S.selC = null;
      S.selU = [];
      S.selS = S.selS.length === 1 && S.selS[0] === +v ? [] : [+v];
      S.msg = S.selS.length
        ? S.btab === 'gear' && S.step === 'build'
          ? '' /* der Hinweis steht im Armeelager selbst (alhint) */
          : 'Tippe das Regiment (auf dem Feld) oder den Charakter, der es tragen soll.'
        : '';
    },
    /* Vorschlag antippen = sofort bauen bzw. verschmelzen/kombinieren */
    pkb: () => {
      if (S.phase !== 'build') return;
      S.selS = v.split(',').map(Number);
      S.selU = [];
      S.selE = null;
      build();
      /* beim Rüsten gibt es keine Armee-Leiste mehr: nichts ausgewählt lassen (sonst erschiene unten eine Karte
         mit „Entlassen“, die nach dem Abwählen nicht wiederkommt) */
      if (S.step !== 'deploy') S.selU = [];
    },
    pku: () => {
      if (S.phase !== 'build') return;
      S.selU = v.slice(1).split(',').map(Number);
      S.selS = [];
      S.selE = null;
      if (v[0] === 'm') mergeA();
      else combineA();
      if (S.step !== 'deploy') S.selU = [];
    },
    pk: () => {
      if (S.phase !== 'build') return;
      const [i, j] = v.slice(1).split(',').map(Number);
      S.selE = null;
      S.msg = '';
      if (v[0] === 's') {
        S.selS = [i, j];
        S.selU = [];
      } else if (v[0] === 'e') {
        S.selS = [i];
        S.selU = [];
        S.msg =
          S.stash[i].type === 'rel'
            ? 'Tippe die Einheit, die es tragen soll.'
            : 'Tippe die Einheit, die verzaubert werden soll.';
      } else if (v[0] === 'f') {
        S.selS = [i];
        S.selU = [j];
      } else {
        S.selU = [i, j];
        S.selS = [];
      }
    },
    esel: () => {
      if (S.phase !== 'build') return;
      S.selE = S.selE === +v ? null : +v;
      S.selU = [];
      S.selS = [];
    }
  };
  if (a.startsWith('route')) {
    /* nur einmal wählen; auf dem Handy dauert das Malen der neuen Karte – erst die Wahl sichtbar machen, dann rechnen */
    if (S.phase !== 'route' || routeBusy) return;
    const go = () => {
      routeBusy = false;
      if (S.phase !== 'route') return;
      /* auch wenn beim Wechsel etwas wirft: neu zeichnen, sonst bleibt die Kartenwahl gesperrt stehen */
      try {
        route(+a.slice(5));
      } finally {
        render();
      }
    };
    if (!e.isTrusted || typeof requestAnimationFrame !== 'function') return go();
    routeBusy = true;
    el.classList.add('pick');
    document.querySelectorAll('[data-a^=route]').forEach(b => b !== el && b.classList.add('off'));
    requestAnimationFrame(() => setTimeout(go, 0));
    return;
  }
  if (F[a]) {
    F[a]();
    render();
  }
});
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'lbn') LB.draft = e.target.value;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target && e.target.id === 'lbn') {
    e.target.blur();
    lbSend().then(render);
  }
});
$('lbD').addEventListener('toggle', () => {
  if (!$('lbD').open) return;
  LB.list = null;
  render();
  lbLoad();
});
/* zurück in den Tab oder Drehen des Handys: Gelände sicherheitshalber neu zeichnen */
/* Öffnet die Handy-Tastatur, meldet der Browser ein „resize“ – dann nicht neu zeichnen, sonst schließt sie sich wieder */
let repaintLater = false;
const repaint = full => {
  if (typing()) {
    repaintLater = true;
    return;
  }
  /* Größenänderung: Bild aus der Kopie zurücklegen; zurück in den Tab: voll neu malen (WebGL kann verloren sein) */
  if (full === true) paintKey = '';
  else paintSoft();
  render();
};
document.addEventListener('focusin', () => {
  if (!typing()) return;
  document.body.classList.add('typing');
  const a = document.activeElement;
  setTimeout(() => a.scrollIntoView && a.scrollIntoView({ block: 'center' }), 300);
});
document.addEventListener('focusout', () => {
  document.body.classList.remove('typing');
  if (!repaintLater) return;
  repaintLater = false;
  setTimeout(repaint, 50);
});
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && repaint(true));
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', repaint);
newRun();
$('rleg').innerHTML = Object.keys(RTYP)
  .map(r => `<span>${rtypSVG(r)}${RTYP[r][0]}</span>`)
  .join('');
render();
/* Startbildschirm, außer man kommt über einen Spiel-Link */
START.v = typeof location !== 'undefined' && /[?&]g=/.test(location.search) ? '' : 'title';
startRender();
mpBoot();
/* Erst jetzt zeigen (siehe <style> im Kopf von index.html): alles ist gezeichnet. Auf die Titelschrift warten wir
   höchstens 0,8 s, damit die Überschrift nicht sichtbar die Schrift wechselt. */
function bootDone() {
  if (typeof document === 'undefined' || !document.body || !document.body.classList) return;
  const show = () => requestAnimationFrame(() => document.body.classList.remove('boot'));
  if (typeof requestAnimationFrame !== 'function') return document.body.classList.remove('boot');
  const fonts = document.fonts && document.fonts.load ? document.fonts.load("600 48px 'Grenze Gotisch'").catch(() => 0) : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 800))]).then(show, show);
}
bootDone();
