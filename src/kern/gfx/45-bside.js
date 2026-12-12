/* Autobattler · Schlacht-Seitenleisten: Stärke, Moral und Zustand jedes Regiments, links du, rechts der Gegner */
const BACT = {
  f: ['Flieht', 'af'],
  m: ['Nahkampf', 'am'],
  s: ['Schießt', 'as'],
  w: ['Marschiert', 'aw'],
  h: ['Steht', 'ah']
};
const BSX = { b: 'brennt', z: 'erstarrt', r: 'festgehalten' };
const pctC = p => (p < 0.25 ? '#e0505a' : p < 0.5 ? '#e0b13a' : '#6fcf6a');
const bBar = (p, c) =>
  `<span class="bbar"><span style="width:${Math.round(Math.max(0, Math.min(1, p)) * 100)}%;background:${c || pctC(p)}"></span></span>`;

const MTW = { loss: 'Verluste', alone: 'allein', fear: 'Furcht', flank: 'Flanke', rear: 'Rücken', charge: 'Sturmangriff', rout: 'Flucht in der Nähe' };
/* Was tut das Regiment gerade? Mit Ziel, wenn es eins hat */
function bsDoing(o, byId) {
  const tg = o.tg >= 0 && byId && byId.get(o.tg),
    tn = tg ? U[tg.t].n : '';
  if (o.ac === 'f') return ['Flieht', 'af'];
  if (o.cg) return [tn ? `Sturmangriff ${prUN('auf', tn, 'a', 1)}` : 'Sturmangriff', 'af'];
  if (o.ac === 'm') return [tn ? `Kämpft ${prUN('mit', tn, 'd', 1)}` : 'Nahkampf', 'am'];
  if (o.ac === 's') return [tn ? `Beschießt ${tn}` : 'Schießt', 'as'];
  return BACT[o.ac] || BACT.h;
}
/* Eine Zeile pro Regiment; das ausgewählte zeigt zusätzlich alle Werte */
function bsRow(o, sel, byId) {
  const P = U[o.t],
    p = o.max ? o.hp / o.max : 0,
    [an, ac] = bsDoing(o, byId),
    men = o.sg ? `${Math.max(0, Math.ceil(o.hp))} LP` : `${o.n}/${o.n0} Mann`,
    mg = (o.en || '') + (o.bn || '') + (o.rl && EL[o.rl.slice(2, 3)] ? o.rl.slice(2, 3) : ''),
    dots =
      [...new Set(mg)]
        .filter(e => EL[e])
        .map(e => `<i class="mdot" style="--eb:${EL[e].c}" title="${EL[e].n}"></i>`)
        .join('') +
      (o.chp > 0 ? ` <i class="hmk" title="Held kämpft mit (${o.chp} %)">♛</i>` : o.chp === 0 ? ' <i class="hmk off" title="Held gefallen">♛</i>' : ''),
    sx = [...(o.sx || '')].map(k => BSX[k]).join(', '),
    mt = o.mt ? ` <em class="${o.mt > 0 ? 'mok' : 'af'}">${o.mt > 0 ? 'Mutprobe bestanden' : 'Mutprobe verpatzt'}${MTW[o.mw] ? ' (' + MTW[o.mw] + ')' : ''}</em>` : '';
  let h = `<button class="bsr${sel ? ' on' : ''}${o.ac === 'f' ? ' fl' : ''}" data-a="selB" data-v="${o.id}"><span class="bsi">${tokSVG(o.t, o.side, o.st, o.el)}</span><span class="bsm"><span class="bsn">${P.n}${o.st > 1 ? ' ' + sternTxt(o.st) : ''}${dots}</span><span class="bsl">${bBar(p)}<small>${men}${o.am >= 0 ? ` · <span class="${o.am ? '' : 'af'}">${o.am ? '➶' + o.am : 'leer'}</span>` : ''}</small></span><span class="bst"><b class="${ac}">${an}</b>${o.tk && o.ac !== 'f' ? ` · ${o.tk}` : ''}${sx ? ` <em>${sx}</em>` : ''}${mt}</span></span></button>`;
  if (sel) {
    const it = o.rl && RELI[o.rl],
      ch = o.ch && CHR[o.ch],
      fm = FM[fmOf(o.t)];
    h += `<div class="bsd"><span>Angr. <b>${Math.round(o.atk)}</b></span><span>Rüst. <b>${Math.round(o.arm)}</b></span><span>LP <b>${Math.ceil(o.hp)}/${o.max}</b></span><span title="Standhaftigkeit: Mutprobe mit 2W6, gelingt bis zu diesem Wert">Standh. <b>${o.ld ? o.ld : '∞'}</b></span>${o.am >= 0 ? `<span>Munition <b>${o.am}/${o.am0}</b></span>` : ''}<span>Ausgeteilt <b>${o.dd || 0}</b></span><span>Erlitten <b>${o.dt || 0}</b></span><span>Vernichtet <b>${o.kl || 0}</b></span>${fm ? `<span>Formation <b>${fm.n}</b></span>` : ''}${it ? `<span class="w">✦ <b>${it.n}</b>: ${relDescQ(o.rl, 3) || it.d || ''}</span>` : ''}${ch ? `<span class="w">Charakter <b>${ch.n}</b></span>` : ''}${o.en || o.bn ? `<span class="w">${elTxtB(o)}</span>` : ''}${abilList(P).length ? `<span class="w">Fähigkeit: ${abilList(P).map(([n]) => n).join(', ')}</span>` : ''}</div>`;
  }
  return h;
}
/* Kurztext Magie für die Detailzeile */
const elTxtB = o =>
  [o.en ? 'Verzauberung ' + elName(o.en) : '', o.bn ? 'Banner ' + elName(o.bn) : '']
    .filter(Boolean)
    .join(' · ');
/* Kampflog: wichtige Ereignisse bis zum aktuellen Bild, neueste zuerst */
const LOGK = e => e.kill || e.charge || ['flee', 'rally', 'brk', 'mor', 'terra', 'blink', 'boom', 'rewind', 'revive', 'soul', 'use', 'chfall', 'plan'].includes(e.k) || !!(typeof VTXT !== 'undefined' && VTXT[e.k]);
function bsLog(fi) {
  const L = [];
  for (let i = fi; i >= 0 && L.length < 14; i--) {
    const F = S.frames[i];
    for (const e of F.ev || []) {
      if (L.length >= 14) break;
      if (!LOGK(e) || (e.k === 'mor' && e.ok && e.why === 'loss')) continue;
      const t =
        e.k === 'mor'
          ? `${e.side ? 'Gegner' : 'Du'}: ${U[e.n].n} ${e.ok ? 'hält stand' : 'verpatzt die Mutprobe'} (${MTW[e.why] || e.why}).`
          : evTxt(e);
      if (!t) continue;
      const good = (e.side === 0) === !(e.k === 'flee' || e.k === 'chfall' || (e.k === 'mor' && !e.ok));
      L.push(`<li class="${good ? 'g' : 'b'}"><i>${Math.round(F.t)} s</i>${t}</li>`);
    }
  }
  return L.length ? `<h3 class="bslh">Kampflog</h3><ul class="bslog">${L.join('')}</ul>` : '';
}

/* Kopf einer Seite: Moral, Gesamtstärke, Regimenter */
function bsHead(s, fr, f0, name) {
  /* nur Regimenter vom Schlachtbeginn: gerufene Wesen, Spiegelbilder und Rattenfluten zählen nicht mit (sonst „14 von 8“) */
  const st0 = f0.us.filter(o => o.side === s),
    ids0 = new Set(st0.map(o => o.id)),
    cur = fr.us.filter(o => o.side === s && ids0.has(o.id)),
    hp = cur.reduce((a, o) => a + o.hp, 0),
    hp0 = st0.reduce((a, o) => a + o.max, 0) || 1,
    m = Math.round(fr.mor[s]),
    fl = cur.filter(o => o.fl).length,
    k = cur.find(o => U[o.t].king),
    k0 = st0.find(o => U[o.t].king);
  const sk = (S.bf || [])[s];
  return `<div class="bsh"><h3>${name}</h3><div class="bss">${sk ? `Strategie: <b>${STRAT[sk].n}</b>` : 'Ohne General – jedes Regiment handelt selbst'}</div><div class="bsk"><span>Moral <b>${m}</b></span>${bBar(m / 100, pctC(m / 100))}</div><div class="bsk"><span>Stärke <b>${Math.round((hp / hp0) * 100)} %</b></span>${bBar(hp / hp0, '#8fb3e0')}</div>${k0 ? `<div class="bsk"><span>Lager <b>${k ? Math.ceil(k.hp) : 0}/${k0.max} LP</b></span>${bBar(k ? k.hp / k0.max : 0)}</div>` : ''}<small>${cur.filter(o => !U[o.t].king).length} von ${st0.filter(o => !U[o.t].king).length} Regimentern${fl ? ` · <b class="af">${fl} ${fl > 1 ? 'fliehen' : 'flieht'}</b>` : ''}</small></div>`;
}

function bsPanels() {
  const on = (S.phase === 'battle' || S.phase === 'result') && S.frames;
  if (!on) {
    setHTML($('bs0'), '');
    setHTML($('bs1'), '');
    return;
  }
  const fr = S.frames[S.fi],
    f0 = S.frames[0],
    fv = new Set(fr.v0),
    byId = new Map(fr.us.map(o => [o.id, o]));
  /* eigene Seite: alle Regimenter, Vernichtete am Ende abgeblendet */
  const mine = f0.us.filter(o => o.side === 0 && !U[o.t].king);
  let a = bsHead(0, fr, f0, 'Dein Heer');
  a += mine
    .filter(o => byId.has(o.id))
    .map(o => bsRow(byId.get(o.id), S.selB === o.id, byId))
    .join('');
  const dead = mine.filter(o => !byId.has(o.id));
  if (dead.length) a += `<div class="bsx">Vernichtet: ${dead.map(o => U[o.t].n).join(', ')}</div>`;
  /* Gegner: nur was du gerade siehst */
  const foes = fr.us.filter(o => o.side === 1 && !U[o.t].king),
    seen = foes.filter(o => fv.has(o.id)),
    hid = foes.length - seen.length,
    gone = f0.us.filter(o => o.side === 1 && !U[o.t].king).length - foes.length;
  let b = bsHead(1, fr, f0, S.ename || 'Gegner');
  b += seen.map(o => bsRow(o, S.selB === o.id, byId)).join('');
  if (hid) b += `<div class="bsx">${hid} Regiment${hid > 1 ? 'er' : ''} nicht in Sicht</div>`;
  if (gone > 0) b += `<div class="bsx">${gone} vernichtet</div>`;
  setHTML($('bs0'), a);
  setHTML($('bs1'), b + bsLog(S.fi));
}
