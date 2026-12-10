/* Autobattler · Rezepte, Gegenstände, Verzauberung (die Lager-Ausbauten sind seit 4.12. entfernt)
   (die alten Werkstätten sind seit 0.15 durch die Ausrüstungs-Alchemie in 17-gear.js ersetzt) */
/* f = Volk; ohne Angabe das Volk des Spielers */
const facOf = f => f || (S && S.fac) || 'ba';
function fromStones(a, b, f) {
  f = facOf(f);
  /* Element-Steine bauen keine Einheiten mehr direkt – sie gehen in die Alchemie */
  if (RES[a.k].el || RES[b.k].el) return { t: null, el: '' };
  return { t: RECF[f][rkey(a.k, b.k)] || null, el: '' };
}
/* Wesen kosten mehr: zum Steinpaar kommt ein dritter gleicher Stein – der Partner-Rohstoff
   (Stein, Kristall) bzw. bei zwei gleichen Elementen ein drittes Element. Mischwesen bleiben bei zwei. */
function sumExtraKey(a, b, f) {
  const r = fromStones(a, b, f);
  if (!r.t || !U[r.t] || !U[r.t].cre) return null;
  const ea = RES[a.k].el,
    eb = RES[b.k].el;
  if (ea && eb) return ea === eb ? a.k : null;
  return ea ? b.k : a.k;
}
/* -1: kein dritter Stein nötig · -2: fehlt · sonst Index des dritten Steins (der schlechteste passende) */
function sumExtra(stash, i, j, f) {
  const k = sumExtraKey(stash[i], stash[j], f);
  if (!k) return -1;
  const c = stash
    .map((s, x) => x)
    .filter(x => x !== i && x !== j && stash[x].type === 'st' && stash[x].k === k)
    .sort((x, y) => stQ(stash[x]) - stQ(stash[y]));
  return c.length ? c[0] : -2;
}
/* Element-Steine: für alle Völker gleich – sie werden in der Alchemie (15-alchemy.js) kombiniert */
const elName = k => (EL[k] ? EL[k].n : k),
  /* Gegenstand eines Regiments als Text (Name: Wirkung) */
  elTxt = u =>
    eqList(u)
      .map(([sl, r, q]) => `${SLI[sl]} ${RELI[r].n}: ${relDescQ(r, q)}`)
      .join(' · '),
  /* Magie und Auren einer Einheit als kurze Marken (Armeeliste) */
  magicTags = u => {
    const T = U[u.t],
      C = u.ch ? chFx(u.ch) : {},
      r = [];
    eqList(u).forEach(([, id]) => RELI[id].alc && r.push({ e: EL[id.slice(2, 3)] ? id.slice(2, 3) : '', t: RELI[id].n }));
    if (u.b && u.b.dark) r.push({ e: 'd', t: 'Dunkel (gegessen)' });
    const au = (T.aura || 0) + (C.aura || 0);
    if (au) r.push({ e: '', t: `Aura +${au} Angriff · 12` });
    return r;
  },
  enchOf = u => (eqList(u).find(([, r]) => RELI[r].el) || [0, ''])[1] ? RELI[eqList(u).find(([, r]) => RELI[r].el)[1]].el : '';
/* Alle Gegenstände: Kennung → { n, ic, c, d, sl, tr, … } und ihre Werte RS. Gefüllt von der Schmiede (17-forge.js, fx…),
   den Artefakten der Helden, Orte und Bosse (33-heroes.js, 33-sites2.js, 33-boss.js) und den Artefakt-Rezepten.
   Die alten festen Gegenstände (Flammenschwert, Vampirzahn, Banner der Treue …) sind am 10.12. entfernt. */
const RELI = {},
  RS = {};
