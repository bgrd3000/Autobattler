/* Autobattler · Lagergespräche (Florens, 6.12., Ideenliste Prio 18: „Mehr Rollenspiel-Möglichkeiten“ – Dach über
   Interaktionen 16 und Gesinnungen 17). Doc: claude/gespraeche.md
   Am Lagerfeuer spricht dich ein Gefährte oder Wanderer an, der dir dient. Jedes Gespräch dreht sich um eine Gesinnung
   (33-gesinnung.js): Der Sprecher ist einer, der dazu eine Haltung hat (GESH). Deine Antwort bewegt die Gesinnung –
   und damit die Treue aller, die eine Haltung dazu haben – und hat eine kleine Wirkung. Ein Gespräch hat eine Folge:
   „Das Versprechen“ kommt zwei Runden später zurück (Merker 'verspr', 33-ev-ketten.js).
   Neues Gespräch: Eintrag in GSPR (a = Achse, t(Sprecher), o = Antworten wie bei jeder Karte). */

const GSPQ = { w: 3 };
const gspVor = c => (HERO[c] ? (HERO[c].n.startsWith('Der ') ? HERO[c].n : HERO[c].n.split(' ')[0]) : 'Jemand'),
  /* Sprecher: wer dir dient und eine Haltung zur Achse a hat (vorzugsweise eine starke) */
  gspWer = a =>
    (typeof allCh === 'function' ? allCh() : [])
      .map(ch => ch.c)
      .filter(c => typeof GESH !== 'undefined' && GESH[c] && GESH[c][a])
      .sort((x, y) => Math.abs(GESH[y][a]) - Math.abs(GESH[x][a]))[0] || '',
  gspG = (a, d) => (typeof gesAdd === 'function' ? gesAdd(a, d, 'Gespräch') : '');
const GSPR = {
  gspEhre: {
    a: 'eh',
    n: 'Am Feuer: Ehre',
    t: c => `${gspVor(c)} stochert in der Glut. „Morgen könnten wir sie im Schlaf überraschen. Oder wir stellen uns offen. Was ist euch ein Sieg wert?“`,
    o: [
      { n: '„Wir stellen uns offen.“', d: () => `${ewD.big(evRegs(), 'ld', 1, 'Alle Regimenter')}. Ehre +2.`, go: () => (ew.big(evRegs(), 'ld', 1), gspG('eh', 2), 'Ein Nicken am Feuer.') },
      { n: '„Ein Sieg ist ein Sieg.“', d: () => `${ewD.big(evRegs(), 'ini', 2, 'Alle Regimenter')}. List +2.`, go: () => (ew.big(evRegs(), 'ini', 2), gspG('eh', -2), 'Im Dunkeln wird ein Plan geschmiedet.') }
    ]
  },
  gspGier: {
    a: 'gi',
    n: 'Am Feuer: Beute',
    t: c => `${gspVor(c)} wiegt einen Beutel in der Hand. „Die Männer fragen, wann sie ihren Anteil sehen. Oder bleibt alles in eurer Truhe?“`,
    o: [
      { n: '„Teilt die Beute.“', d: () => `2 Rohstoffe an die Truppe: ${ewD.big(evRegs(), 'ld', 2, 'Alle Regimenter')}. Großzügigkeit +2.`, ok: () => evRawN() >= 2, go: () => (evPayAny(2), ew.big(evRegs(), 'ld', 2), gspG('gi', 2), 'Jubel am Feuer.') },
      { n: '„Die Truhe bleibt zu.“', d: () => `2 Rohstoffe für dich. Gier +2.`, go: () => (gspG('gi', -2), `In der Truhe: ${evGain(2)}.`) }
    ]
  },
  gspGlaube: {
    a: 'gl',
    n: 'Am Feuer: Götter',
    t: c => `${gspVor(c)} blickt in den Himmel. „Glaubt ihr, dass jemand über uns wacht? Oder nur das, was wir wissen?“`,
    o: [
      { n: '„Die Götter wachen.“', d: () => `${ewD.calm(ewLow(evRegs(), 2), 'Deine zwei schwächsten Regimenter')}. Glaube +2.`, go: () => (ew.calm(ewLow(evRegs(), 2)), gspG('gl', 2), 'Leise Gebete im Lager.') },
      { n: '„Wissen schützt besser.“', d: () => `${ewD.big(evRegs().filter(u => (U[u.t].rng || 0) > 1.5), 'atk', 2, 'Deine Fernkämpfer')}. Wissen +2.`, go: () => (ew.big(evRegs().filter(u => (U[u.t].rng || 0) > 1.5), 'atk', 2), gspG('gl', -2), 'Bis spät in die Nacht werden Schusstafeln gerechnet.') }
    ]
  },
  gspOrdnung: {
    a: 'or',
    n: 'Am Feuer: Zucht',
    t: c => `${gspVor(c)} zeigt auf zwei Soldaten, die sich prügeln. „Lasst ihr das durchgehen? Manche sagen, ein Heer braucht eiserne Zucht.“`,
    o: [
      { n: '„Zucht und Ordnung.“', d: () => `${ewD.big(evRegs().filter(u => ['foot', 'heavy'].includes(U[u.t].cls)), 'arm', 1, 'Dein Fußvolk')}. Ordnung +2.`, go: () => (ew.big(evRegs().filter(u => ['foot', 'heavy'].includes(U[u.t].cls)), 'arm', 1), gspG('or', 2), 'Am Morgen wird exerziert.') },
      { n: '„Lasst sie raufen.“', d: () => `${ewD.big(evRegs(), 'atk', 1, 'Alle Regimenter')}. Freiheit +2.`, go: () => (ew.big(evRegs(), 'atk', 1), gspG('or', -2), 'Blaue Augen, aber gute Laune.') }
    ]
  },
  gspVerspr: {
    a: 'eh',
    n: 'Am Feuer: Ein Versprechen',
    t: c => `${gspVor(c)} sieht dich lange an. „Versprecht mir eines: Wenn ich falle, bringt ihr mein Banner nach Hause.“`,
    o: [
      { n: '„Ich verspreche es.“', d: () => 'Ehre +1. Das Versprechen wird dich begleiten.', go: E => (evSetF('verspr', E.c), gspG('eh', 1), 'Ein Handschlag am Feuer.') },
      { n: '„Ich verspreche nichts.“', d: () => 'List +1.', go: () => (gspG('eh', -1), 'Schweigen. Dann ein kurzes Lachen.') }
    ]
  }
};
for (const id in GSPR) {
  const G = GSPR[id];
  EVT[id] = {
    n: G.n,
    when: 'any',
    w: GSPQ.w,
    ok: () => !!gspWer(G.a) && (id !== 'gspVerspr' || !evF('verspr')),
    prep: E => (E.c = gspWer(G.a)),
    why: () => `${gspVor(gspWer(G.a))} spricht dich an`,
    t: E => G.t(E.c),
    o: G.o
  };
}
/* Folge: das Versprechen wird eingelöst – oder gebrochen */
EVT.gspVerspr2 = {
  n: 'Das Versprechen',
  when: 'any',
  w: EVKW,
  need: () => evAfter('verspr', null, 2) && evF('verspr').v !== 'fertig',
  why: () => 'Am Feuer: Ein Versprechen',
  t: () => {
    const c = evF('verspr').v;
    return `${gspVor(c)} erinnert dich an dein Wort. Ein Bote bringt Nachricht: Das Heimatdorf ${HERO[c] && GEFM && GEFM[c] && GEFM[c].f ? 'ihrer' : 'seiner'} Familie wird bedroht. Ein Umweg kostet Zeit.`;
  },
  o: [
    { n: 'Das Wort halten', d: () => `Der Umweg: alle Regimenter beginnen müde (−10 % LP). Treue +2, Ehre +2.`, go: () => {
        const c = evF('verspr').v;
        ew.wnd(evRegs(), 10);
        if (typeof paarTreu === 'function') paarTreu(c, 2);
        evSetF('verspr', 'fertig');
        gspG('eh', 2);
        return `${gspVor(c)} wird das nie vergessen.`;
      } },
    { n: 'Weiterziehen', d: () => 'Treue −2, List +1.', go: () => {
        const c = evF('verspr').v;
        if (typeof paarTreu === 'function') paarTreu(c, -2);
        evSetF('verspr', 'fertig');
        gspG('eh', -1);
        return `${gspVor(c)} sagt kein Wort. Das ist schlimmer als jeder Vorwurf.`;
      } }
  ]
};
REAKX.push(
  () =>
    '<b>Lagergespräche:</b> Gefährten und Wanderer sprechen dich am Feuer an – über Ehre, Beute, Götter und Zucht. Deine Antwort formt die Gesinnung deines Heeres, hat eine kleine Wirkung in der nächsten Schlacht, und manches Wort holt dich später wieder ein.'
);
