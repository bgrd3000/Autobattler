/* Autobattler · Die Gefährten haben eine Meinung (Florens, 3.12., 05:08 – Vorschlag 2 der zweiten Runde). Doc: claude/reaktionen-2.md
   Die Gefährten (33-gefaehrten.js) halten etwas von Gnade oder von Härte (GEFM[c].h: + ehrenhaft, − gnadenlos,
   0 gleichgültig). Dienen sie in deinem Heer, sagen sie etwas zu deinen Entscheidungen, und ihre Treue (S.gefT[c])
   steigt oder fällt:
   - Ereignis-Wahlen mit Ruf (RUFS in 33-ruf.js): Treue ±1 je Wahl in ihre Richtung bzw. gegen sie, ±2 bei starker
     Haltung (|h| = 2). Ebenso ein vernichtender Sieg (zählt wie Härte). Im zweiten Fenster steht ihr Satz.
   - Treue ≤ GEFMQ.warn: Sie murren (Meldung). Treue ≤ GEFMQ.go: Zu Beginn der nächsten Runde verlassen sie das Heer
     samt Artefakt und laufen zu einem feindlichen Heer über – sie führen es als General („… der Abtrünnige“).
   - Treue ≥ GEFMQ.true: ergeben – ihr Regiment kämpft mit +1 Mut, +1 Angriff.
   Neuer Gefährte mit Meinung: Eintrag in GEFM. */

const GEFMQ = { min: -5, max: 5, warn: -2, go: -4, true: 3, say: 2 };
/* h: Haltung; ja/nein: Satz bei Zustimmung/Ablehnung; geht: Abschied */
const GEFM = {
  wSI: { h: 2, f: 1, ja: 'Barmherzigkeit hat ihre eigene Schönheit. Das male ich.', nein: 'Blut ist eine billige Farbe. Ich male so etwas nicht.', geht: 'Euer Feldzug ist ein hässliches Bild geworden. Ich male woanders weiter.' },
  wPH: { h: 1, ja: 'Durchdacht. So hätte ich es auch gemacht.', nein: 'Habt ihr das zu Ende gedacht? Ich schon – und es gefällt mir nicht.', geht: 'Ich habe lange nachgedacht. Mein Schluss: ohne euch.' },
  wMC: { h: 1, ja: 'Fachlich einwandfrei.', nein: 'Jeder Experte wird euch sagen: falsch. Ich sage es zuerst.', geht: 'Ich berate nur, wer auf mich hört.' },
  wFR: { h: 1, ja: 'Weiter so! Immer weiter!', nein: 'Ich werde nie müde – aber davon schon.', geht: 'Ich laufe weiter. Nur nicht mehr mit euch.' },
  wFL: { h: 1, ja: 'So habe ich mir diese Welt gedacht.', nein: 'Dafür habe ich diese Welt nicht gebaut.', geht: 'Ich baue mir eine bessere Ecke dieser Welt. Ohne euch.' },
  wRE: { h: 0 },
  wQU: { h: 0 },
  wGE: { h: 0 },
  wNI: { h: 0 },
  wMH: { h: -1, ja: 'Das war eine Herausforderung nach meinem Geschmack!', nein: 'Feige. Wo bleibt der Kampf?', geht: 'Ich suche mir einen Herrn, der sich etwas traut.' },
  wMT: { h: -1, ja: 'Vorwärts! Wer zögert, kommt zu spät.', nein: 'Zu vorsichtig. Ich war längst weiter.', geht: 'Ich reite voraus – diesmal ohne euch.' },
  wBE: { h: -2, ja: 'Ja … Angst ist die stärkste Mauer.', nein: 'Gnade? Wie langweilig. Wie schwach.', geht: 'Ihr seid mir zu weich geworden. Meine Worte suchen sich einen grausameren Herrn.' },
  wKV: { h: -2, ja: 'Regel ist Regel. Genau so.', nein: 'Das steht so nicht in den Regeln! Einspruch!', geht: 'Ich lege Einspruch ein – gegen euch. Und gehe.' }
};
const gefT = c => ((S && S.gefT) || {})[c] || 0,
  gefFirst = c => (HERO[c] ? HERO[c].n.split(' ')[0] : ''),
  /* Silvia ist die einzige Frau unter den Gefährten */
  gefEr = c => (GEFM[c] && GEFM[c].f ? 'Sie' : 'Er'),
  gefSein = c => (GEFM[c] && GEFM[c].f ? 'Ihr' : 'Sein'),
  /* Gefährten mit Meinung, die gerade dienen */
  gefMine = () => (typeof allCh === 'function' ? allCh() : []).filter(ch => GEFM[ch.c] && GEFM[ch.c].h),
  gefLv = c => (gefT(c) >= GEFMQ.true ? 'ergeben' : gefT(c) <= GEFMQ.warn ? 'unzufrieden' : '');

/* Eine Wahl im Lager bewegt die Treue eines Gefährten höchstens einmal (Florens, 6.12.: „Nicht doppelt“):
   Gnade/Härte (hier) und Gesinnung (33-gesinnung.js) können dieselbe Wahl betreffen – wer zuerst wertet, zählt,
   der andere spricht nur. Das Fenster öffnet der Haken evtPick hier und schließt 33-gesinnung.js nach seiner Wertung;
   außerhalb (Schlacht, Runde) gilt keine Grenze. */
const GEFEIN = { on: false, c: new Set() };
const gefEinmal = c => {
  if (!GEFEIN.on) return true;
  if (GEFEIN.c.has(c)) return false;
  GEFEIN.c.add(c);
  return true;
};
/* Haltung trifft auf eine Tat: s = +1 Gnade, −1 Härte */
function gefJudge(s, why) {
  if (!S || mpOff('gefm') || !s) return;
  const T = (S.gefT = S.gefT || {}),
    R = gefMine()
      .filter(ch => gefEinmal(ch.c))
      .map(ch => {
        const M = GEFM[ch.c],
          d = Math.sign(M.h) * Math.sign(s) * (Math.abs(M.h) >= 2 ? 2 : 1),
          t0 = T[ch.c] || 0;
        T[ch.c] = Math.max(GEFMQ.min, Math.min(GEFMQ.max, t0 + d));
        if (T[ch.c] <= GEFMQ.go) (S.gefGo = S.gefGo || []).includes(ch.c) || S.gefGo.push(ch.c);
        return { c: ch.c, d, t: T[ch.c], warn: t0 > GEFMQ.warn && T[ch.c] <= GEFMQ.warn };
      })
      .sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  R.slice(0, GEFMQ.say).forEach(x => {
    const M = GEFM[x.c];
    ewLog('gef', `${gefFirst(x.c)}: „${x.d > 0 ? M.ja : M.nein}“ (Treue ${x.d > 0 ? '+' : '−'}${Math.abs(x.d)}${x.t <= GEFMQ.go ? ' – wird euch verlassen' : x.warn ? ' – murrt' : ''})`);
  });
  R.filter(x => x.warn && x.t > GEFMQ.go).forEach(x => (S.gefMsg = `${S.gefMsg || ''} ${HERO[x.c].n} ist mit eurer Führung unzufrieden.`));
}
EWK.gef = 'Deine Gefährten';
hookOn('evtPick', P => {
  GEFEIN.on = true;
  GEFEIN.c.clear();
  const d = typeof RUFS !== 'undefined' ? RUFS[`${P.id}:${P.n}`] : 0;
  if (d) gefJudge(Math.sign(d));
  /* ohne 33-gesinnung.js schließt niemand das Fenster */
  if (typeof gesJudge !== 'function') GEFEIN.on = false;
});
/* vernichtender Sieg zählt wie Härte (wie im Ruf, 33-ruf.js) */
hookOn('battle', r => {
  if (!S || mpOff('gefm') || !S.fac || !r || r.out !== 'win' || S.gefR === S.round) return;
  S.gefR = S.round;
  const foe = (r.rep || []).filter(o => o.side === 1 && !o.sg);
  if (foe.length && foe.every(o => !o.alive)) {
    gefJudge(-1);
    S.gefMsg = `${S.gefMsg || ''} ${gefMine()
      .filter(ch => GEFM[ch.c].h < 0)
      .map(ch => `${gefFirst(ch.c)} lacht über das Schlachtfeld.`)
      .concat(gefMine().filter(ch => GEFM[ch.c].h > 0).map(ch => `${gefFirst(ch.c)} wendet sich ab.`))
      .join(' ')}`;
  }
});
/* Abschied: samt Artefakt zu einem feindlichen Heer, als dessen General */
function gefLeave(c) {
  const ch = gefMine().find(x => x.c === c);
  if (!ch) return '';
  const h = chHost(ch);
  if (h) h.ch = null;
  S.chr = S.chr.filter(x => x !== ch);
  /* übrige Ausrüstung bleibt im Lager, das Artefakt nimmt er mit */
  Object.entries(ch.eq || {}).forEach(([sl, e]) => e && e.r && e.r !== HERO[c].art[0] && S.stash.push({ type: 'rel', r: e.r, q: e.q || 2 }));
  const n = gefFirst(c),
    ai = (S.ai || []).find(a => !a.gef && !a.held && !(S.nem && S.nem.ai === a.n) && a !== S.opp) || (S.ai || []).find(a => !a.gef && !a.held && !(S.nem && S.nem.ai === a.n));
  let to = '';
  if (ai) {
    /* als er selbst erkennbar: Bild, Held im Heer (33-feldherren.js) */
    feldherrSetzen(ai, c, `${n} ${GEFM[c].f ? 'die' : 'der'} Abtrünnige`);
    to = ` ${gefEr(c)} führt jetzt das Heer ${ai.n}.`;
  }
  if (typeof chronAdd === 'function') chronAdd('held', `${HERO[c].n} verließ das Heer.${ai ? ` ${gefEr(c)} lief ${prName('zu', ai.n)} über.` : ''}`);
  return `<b>${HERO[c].n} verlässt euch:</b> „${GEFM[c].geht}“${to}`;
}
hookOn('round', () => {
  if (!S || mpOff('gefm') || !S.fac) return;
  /* wer geht, murrt nicht vorher noch */
  const go = S.gefGo || [],
    t = [(S.gefMsg || '').replace(/ ?[^.]*? ist mit eurer Führung unzufrieden\./g, m => (go.some(c => m.includes(HERO[c].n)) ? '' : m))];
  go.forEach(c => t.push(gefLeave(c)));
  S.gefGo = [];
  S.gefMsg = '';
  gefMine().forEach(ch => {
    if (gefT(ch.c) >= GEFMQ.true && !(S.gefTrue || []).includes(ch.c)) {
      (S.gefTrue = S.gefTrue || []).push(ch.c);
      t.push(`${HERO[ch.c].n} ist euch ergeben: ${gefSein(ch.c)} Regiment kämpft mit +1 Mut und +1 Angriff.`);
    }
  });
  const m = t.filter(x => x && x.trim()).join(' ');
  if (m) {
    S.msg0 = (S.msg0 || '') + ' ' + m;
    S.msg = (S.msg || '') + ' ' + m;
  }
});
hookOn('newRun', () => {
  S.gefT = {};
  S.gefGo = [];
  S.gefTrue = [];
  S.gefMsg = '';
});
/* ergeben: das Regiment mit diesem Gefährten */
EVB.push((u, b, side) => {
  if (side !== 0 || !u || !u.ch || !GEFM[u.ch.c] || !S || !S.units || !S.units.includes(u)) return;
  if (gefT(u.ch.c) >= GEFMQ.true) evBuf(b, { atk: 1, ld: 1 });
});
UNITTAGS.push(u => {
  const c = u && u.ch && GEFM[u.ch.c] && GEFM[u.ch.c].h ? u.ch.c : '',
    L = c ? gefLv(c) : '';
  return L ? ` <span class="tag gltag">${gefFirst(c)}: ${L}</span>` : '';
});
REAKX.push(
  () =>
    `<b>Gefährten haben eine Meinung:</b> Silvia, Philipp, Marcus, Frederick und Florens schätzen Gnade, Malte, Mathis, Kevin und Berthold Härte (Silvia, Kevin und Berthold besonders); René, Quarto, Georg und Nils ist es gleich. Sie kommentieren deine Entscheidungen, und ihre Treue steigt oder fällt. Ergebene Gefährten geben ihrem Regiment +1 Mut und +1 Angriff. Wer zu oft gegen seine Überzeugung handeln muss, verlässt dich – samt Artefakt – und führt fortan ein feindliches Heer.`
);
