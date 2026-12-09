/* Autobattler · Artefakt-Rezepte im Rezeptbuch (17-secret.js; bis 9.12. „Geheimrezepte“ mit Glück)
   Im Buch (49-alcbook.js, gleicher Speicher ALCB_K) stehen je Geheimrezept bis zu drei Schlüssel:
   'h<i>' Gerücht gehört (Ereignis, 33-ev-geheim.js) · 'k<i>' Rezept getroffen, aber Steine zu schwach · 's<i>' Artefakt geschmiedet.
   Gezeigt wird ein eigener Abschnitt „Artefakt-Rezepte“ unter den übrigen. */
const secBook = () => {
  const L = alcbGet(),
    has = (c, i) => L.includes(c + i);
  return SECRET.map(s => ({ s, found: has('s', s.i), known: has('k', s.i), heard: has('h', s.i) }));
};
/* Gerücht merken (Ereignis): ein noch unbekanntes Geheimrezept, sonst null */
function secretHear() {
  const open = secBook().filter(o => !o.found && !o.known && !o.heard);
  if (!open.length) return null;
  const o = open[rnd(open.length)];
  alcbAdd('h' + o.s.i);
  return o.s;
}
function secBookHTML() {
  const B = secBook(),
    found = B.filter(o => o.found),
    known = B.filter(o => !o.found && o.known),
    heard = B.filter(o => !o.found && !o.known && o.heard),
    miss = B.length - found.length - known.length - heard.length,
    desc = s => {
      const id = forgeDef(fgKey(s.w, Math.max(2, s.e.length), [...s.e].map(e => ({ type: 'st', k: e.toUpperCase(), q: 1 })), SECA + s.i));
      return id ? relDescQ(id, 6) : '';
    },
    row = (n, ing, d) => `<div class="abr"><b>${esc(n)}</b><span>${esc(ing)}</span>${d ? `<small>${esc(d)}</small>` : ''}</div>`;
  return (
    `<div class="abs"><h4>Artefakt-Rezepte <small>${found.length}/${B.length}</small></h4>` +
    `<p class="note">Ganz bestimmte Mischungen. Triffst du eine und ist jeder Stein mindestens Güte ${SECQ}, entsteht immer das Artefakt – sonst glühen die Steine nur auf.</p>` +
    found.map(o => row('✦✦ ' + o.s.n, secretIng(o.s), desc(o.s))).join('') +
    known.map(o => row(`Rezept bekannt – Steine ab Güte ${SECQ}`, secretIng(o.s), '')).join('') +
    heard.map(o => row('Gerücht', secretRumor(o.s), '')).join('') +
    (miss > 0 ? `<p class="note">??? – noch ${miss} ganz unbekannt</p>` : '') +
    '</div>'
  );
}
/* Glückwunsch-Fenster für ein geschmiedetes Rezept-Artefakt */
function secModal() {
  const id = S.rareNew.sec,
    R = RELI[id],
    s0 = SECRET[S.rareNew.si];
  return `<div class="smin rwin"><div class="rsp" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div><p class="rkick">✦ Glückwunsch ✦</p><h2>Artefakt!</h2><div class="rtok">${itemSVG({ type: 'rel', r: id, q: 6 })}</div><h3>${esc(R.n)}</h3><p class="note">${s0 ? esc(secretIng(s0)) : ''}</p><p>${esc(relDescQ(id, 6))}</p><button class="btn pri rok" data-a="rareOk">Ins Lager!</button></div>`;
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined') {
  hookOn('alc', o => {
    const x = o.o && o.o.secret;
    if (!x) return;
    if (x.hit) o.isNew = alcbAdd('s' + x.i) || o.isNew;
    else alcbAdd('k' + x.i);
    /* Glückwunsch-Fenster wie bei seltenen Einheiten (42-panels.js rareModal); es zeigt sich nur mit einem Regiment
       in uid, darum das erste des Heeres */
    const u0 = x.hit && S.units.find(u => !isK(u));
    if (u0) S.rareNew = { uid: u0.uid, sec: o.o.R.r, si: x.i };
  });
  const base = alcbHTML;
  alcbHTML = () => base() + secBookHTML();
  const rare0 = rareModal;
  rareModal = () => (S.rareNew && S.rareNew.sec && RELI[S.rareNew.sec] ? secModal() : rare0());
}
