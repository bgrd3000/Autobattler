/* Autobattler · Die Generäle reagieren auf dich (Florens, 2.12., 23:02 – Vorschlag 2). Doc: claude/reaktionen.md
   Die Rede des feindlichen Generals (33-foe-rede.js) bekommt bis zu ECHQ.max Sätze, die auf dein Spiel antworten
   (Reihenfolge = Vorrang, ECHO):
   - konter: er hat sich auf deinen Stil eingestellt (33-ai-konter.js),
   - last: wie deine letzte Schlacht gegen einen ANDEREN General ausging – vernichtend, gewonnen, verloren,
   - fell: wie viele Generäle du schon geschlagen hast (mit Namen),
   - ruf: dein Ruf (33-ruf.js), mood: Übermut oder Erschöpfung (33-marsch.js), tat: Taten und Schande (33-taten.js).
   Neuer Satz: Eintrag in ECHO (ai → Text oder ''). */

const ECHQ = { max: 2, crush: 0.15, fell: 3 };
const ECHK = {
  reiter: 'Meine Speere warten auf eure Pferde.',
  fern: 'Im Nebel treffen eure Schützen nicht einmal den Himmel.',
  fuss: 'Von meinem Hügel aus sehe ich jeden eurer Schritte.',
  spezial: 'Im Sumpf versinken auch Ungeheuer.'
};
const echFirst = gn => String(gn || '').split(' ')[0];
const ECHO = [
  ai => (S.kon ? `Ich habe von ${SPGD[S.kon]} gehört. ${S.konP ? ECHK[S.kon] : 'Ich habe mich vorbereitet.'}` : ''),
  ai => {
    const L = S.echLast;
    if (!L || L.ai === ai.n || !L.gn) return '';
    if (L.out === 'win' && L.crush) return `Ihr habt ${L.gn} gebrochen, hört man – keiner seiner Männer kam zurück. Ich bin nicht ${echFirst(L.gn)}.`;
    if (L.out === 'win') return `${L.gn} war ein Narr, sich von euch schlagen zu lassen. Ich bin keiner.`;
    return `Man erzählt, ${L.gn} hat euch gejagt wie Hasen. Ich bringe zu Ende, was er begonnen hat.`;
  },
  ai => {
    const F = (S.echFell || []).filter(n => n !== ai.gn);
    return F.length >= ECHQ.fell ? `${F.length} Generäle habt ihr geschlagen – ${F.slice(-3).join(', ')}${F.length > 3 ? ' und andere' : ''}. Ich werde nicht der nächste sein.` : '';
  },
  ai => {
    const L = typeof rufLv === 'function' ? rufLv() : 0;
    if (L <= -2) return 'Man nennt euch Schlächter. In meinem Lager zittern die Jungen. Ich zittere nicht.';
    if (L === -1) return 'Ihr verschont niemanden, sagt man. Gut – dann erwartet auch keine Gnade.';
    if (L >= 2) return 'Das ganze Land singt von eurer Ehre. Ehre ist ein schönes Grabgeschenk.';
    if (L === 1) return 'Man sagt, ihr seid ehrenhaft. Ehre ist eine Schwäche.';
    return '';
  },
  ai => {
    if (typeof marCocky === 'function' && marCocky()) return `${S.evStreak} Siege in Folge? Hochmut kommt vor dem Fall.`;
    if (typeof marTired === 'function' && marTired()) return 'Eure Männer schlafen im Stehen. Ich sehe es von hier.';
    return '';
  },
  ai => {
    const sh = S.units.find(u => u.sham),
      tu = S.units.find(u => u.tat);
    if (sh) return `${gross(uFall(sh.t, 'n', 1))} ${uPl(sh.t) ? 'sind' : 'ist'} gelaufen, hört man. Das wird wieder geschehen.`;
    if (tu) return `Und eure „${tu.tat.n}“? Nach heute braucht ihr einen neuen Namen für sie.`;
    return '';
  }
];
/* Rede umhüllen: Sätze vor der Schlusszeile („n Regimenter warten …“) einfügen */
{
  foeSpeech = huelle('foeSpeech', foeSpeech, function (weiter, ai) {
    const R = weiter(ai);
    if (!S || mpOff('echo')) return R;
    const add = [];
    for (const f of ECHO) {
      if (add.length >= ECHQ.max) break;
      let t = '';
      try {
        t = f(ai) || '';
      } catch (e) {
        t = '';
      }
      if (t) add.push(t);
    }
    if (add.length) R.P.splice(Math.max(1, R.P.length - 1), 0, ...add);
    return R;
  });
}
/* Runde: General des nächsten Gegners merken (33-foe-rede.js setzt ihn nach der Schlacht manchmal zurück) */
function echRound() {
  if (!S || mpOff('echo') || !S.fac || !S.opp || !S.opp.fac) return;
  S.echCur = { ai: S.opp.n, gn: S.opp.gn || '' };
  /* Rede neu: Stil, Ruf und Folgen dieser Runde stehen erst jetzt fest (Module laden nach 33-foe-rede.js) */
  if (S.foeTalk) S.foeTalk = foeSpeech(S.opp);
}
hookOn('round', () => {
  if (S && !S.mp) echRound();
});
/* Schlacht: Ausgang gegen diesen General merken */
hookOn('battle', r => {
  if (!S || mpOff('echo') || !S.fac || !r || !S.echCur || S.echR === S.round) return;
  S.echR = S.round;
  const foe = (r.rep || []).filter(o => o.side === 1 && !o.sg),
    n0 = foe.reduce((a, o) => a + (o.n0 || 0), 0),
    n = foe.reduce((a, o) => a + (o.n || 0), 0),
    crush = r.out === 'win' && n0 > 0 && n / n0 <= ECHQ.crush;
  S.echLast = { ...S.echCur, out: r.out, crush };
  if (r.out === 'win' && S.echCur.gn && !(S.echFell || []).includes(S.echCur.gn)) S.echFell = [...(S.echFell || []), S.echCur.gn];
  if (typeof chronAdd === 'function' && S.echCur.gn)
    chronAdd('schlacht', r.out === 'win' ? `${crush ? 'Vernichtender Sieg' : 'Sieg'} ${prName('über', S.echCur.gn, 'a')} (${S.echCur.ai}) ${kartBei(S.map)}.` : `Niederlage ${prName('gegen', S.echCur.gn)} (${S.echCur.ai}) ${kartBei(S.map)}.`, { out: r.out, crush });
});
hookOn('newRun', () => {
  S.echLast = null;
  S.echFell = [];
  S.echCur = null;
});
