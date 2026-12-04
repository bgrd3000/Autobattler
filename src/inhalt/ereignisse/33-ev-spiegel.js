/* Autobattler · Das Lager spiegelt deinen Draft (Florens, 2.12., 23:02 – Vorschlag 6). Doc: claude/reaktionen.md
   Wie du draftest und baust, bestimmt, welche Ereignisse kommen:
   - Profil (spProf): Anteil der Rollengruppen im Heer (Fußvolk, Fernkampf, Reiterei, Besonderes) und die im Draft
     genommenen Steine (S.col: Elemente, Pulver, Pferde, Arkanes …).
   - Karten mit einem Bezug (SPAFF) kommen öfter, je stärker das Profil passt (bis SPQ.max-fach).
   - Vier eigene Karten: das Element, auf das du baust, ein Manöver für Fußvolk-Heere, ein Turnier für Reiter-Heere
     und ein Händler, der genau das führt, was du sammelst.
   Neue Karte mit Bezug: Eintrag in SPAFF (Karte → Gruppe, Element oder Rohstoff). */

const SPQ = { max: 3, roleFrom: 0.25, colPer: 3 };
/* Rolle (18-roles) → Gruppe */
const SPG = { linie: 'fuss', schwer: 'fuss', speere: 'fuss', karree: 'fuss', horde: 'fuss', schuetzen: 'fern', plaenkler: 'fern', artillerie: 'fern', reiter: 'reiter', leicht: 'reiter', flieger: 'reiter', monster: 'spezial', magier: 'spezial' };
const SPGN = { fuss: 'Fußvolk', fern: 'Fernkampf', reiter: 'Reiterei', spezial: 'Ungeheuer und Magier' };
/* „von eurer Reiterei“ (Dativ) und „auf eure Reiterei“ (Akkusativ) – für Rede und Chronik */
const SPGD = { fuss: 'eurem Fußvolk', fern: 'euren Schützen', reiter: 'eurer Reiterei', spezial: 'euren Ungeheuern und Magiern' },
  SPGA = { fuss: 'euer Fußvolk', fern: 'eure Schützen', reiter: 'eure Reiterei', spezial: 'eure Ungeheuer und Magier' };
/* Karte → Bezug: Gruppe (fuss/fern/reiter/spezial), Element-Stein (F, I, B, R, D) oder Rohstoff (p, o, a, k, c …) */
const SPAFF = {
  pferde: 'reiter',
  wildpferde: 'reiter',
  flieger: 'reiter',
  leichte: 'reiter',
  schuetzenfest: 'fern',
  turm: 'fern',
  pulver: 'p',
  pulverfass: 'p',
  drill: 'fuss',
  horde: 'fuss',
  bestien: 'spezial',
  zauberstreit: 'spezial',
  resonanz: 'a',
  kristall: 'k',
  schnitzer: 'c',
  funke: 'F',
  glut: 'F',
  quelle: 'I',
  wind: 'B',
  erdbeben: 'R',
  schatten: 'D',
  spElem: 'el',
  spManoever: 'fuss',
  spTurnier: 'reiter'
};
/* Profil des Heeres: Gruppen-Anteile und Draft-Zählung */
function spProf() {
  const regs = evRegs(),
    g = {};
  regs.forEach(u => {
    const k = SPG[roleKey(u.t)];
    if (k) g[k] = (g[k] || 0) + 1;
  });
  const n = Math.max(1, regs.length),
    col = (S && S.col) || {},
    el = ESK.map(k => [k, col[k] || 0]).sort((a, b) => b[1] - a[1])[0];
  return {
    share: k => (g[k] || 0) / n,
    top: Object.keys(g).sort((a, b) => g[b] - g[a])[0] || '',
    col: k => col[k] || 0,
    el: el && el[1] > 0 ? el[0] : '',
    elN: el ? el[1] : 0,
    raw: RK.filter(k => col[k]).sort((a, b) => col[b] - col[a])[0] || ''
  };
}
/* Faktor einer Karte nach Profil */
function spMul(tag, P = spProf()) {
  if (!tag) return 1;
  if (SPGN[tag]) return 1 + Math.min(SPQ.max - 1, Math.max(0, P.share(tag) - SPQ.roleFrom) * 4);
  const n = tag === 'el' ? P.elN : P.col(tag);
  return 1 + Math.min(SPQ.max - 1, n / SPQ.colPer);
}
EVWF.push((id, T, X, w) => (SPAFF[id] ? w * spMul(SPAFF[id]) : undefined));

/* Element-Karte: Text und Wirkung je Grundstein */
const SPEL = {
  F: { n: 'Feuer', t: 'Nachts glühen die Feuer-Steine so hell, dass die Wachen blinzeln. Die Männer sagen, der Boden unter dem Lager sei warm.', fx: { d: () => `${ewD.wnd(evFoe(), 15, 'Alle Regimenter des Gegners')} – Brandpfeile ins feindliche Lager`, go: () => ew.wnd(evFoe(), 15) } },
  I: { n: 'Wasser', t: 'Wo die Wasser-Steine liegen, sprudeln Quellen aus dem Boden. Die Wolken ziehen tief.', fx: { d: () => ewD.wx('regen'), go: () => ew.wx('regen') } },
  B: { n: 'Luft', t: 'Um die Luft-Steine pfeift der Wind, Zeltplanen knattern. Der Himmel wird unruhig.', fx: { d: () => ewD.wx('sturm'), go: () => ew.wx('sturm') } },
  R: { n: 'Erde', t: 'Die Erd-Steine ziehen den Boden an. Über Nacht hebt sich vor dem Lager ein Hügel.', fx: { d: () => ewD.terr('hill', 'me'), go: () => ew.terr('hill', 'me') } },
  D: { n: 'Dunkelheit', t: 'Die Dunkelheits-Steine schlucken das Licht der Fackeln. Am Morgen will es nicht hell werden.', fx: { d: () => ewD.wx('nebel'), go: () => ew.wx('nebel') } }
};
Object.assign(EVT, {
  spElem: {
    n: 'Das Element ruft',
    when: 'any',
    need: () => spProf().elN >= SPQ.colPer,
    prep: E => (E.k = spProf().el || ESK[rnd(ESK.length)]),
    why: () => (spProf().el ? `Im Draft: ${spProf().elN} × ${RES[spProf().el].n}` : ''),
    t: E => SPEL[E.k].t,
    o: [
      { n: 'Die Kraft lenken', d: E => SPEL[E.k].fx.d(), go: E => (SPEL[E.k].fx.go(), `Das ${SPEL[E.k].n} gehorcht.`) },
      { n: 'Die Steine nähren', d: E => `Dein bester ${RES[E.k].n}-Stein wird um eine Güte besser.`, ok: E => evStone(E.k).length > 0, go: E => `Gestärkt: ${evRaise(E.k)}.` }
    ]
  },
  spManoever: {
    n: 'Manöver',
    when: 'any',
    need: () => spProf().share('fuss') >= 0.5,
    why: () => `${Math.round(spProf().share('fuss') * 100)} % Fußvolk`,
    t: () => 'Ein Heer aus Fußvolk lebt von seiner Ordnung. Die Hauptleute wollen üben – aber was?',
    o: [
      { n: 'Schildwall', d: () => ewD.big(evRegs().filter(u => SPG[roleKey(u.t)] === 'fuss'), 'arm', 2, 'Alles Fußvolk'), go: () => (ew.big(evRegs().filter(u => SPG[roleKey(u.t)] === 'fuss'), 'arm', 2), 'Schild an Schild.') },
      { n: 'Schanzen ausheben', d: () => ewD.terr('fort', 'me'), go: () => (ew.terr('fort', 'me'), 'Die Spaten fliegen.') },
      { n: 'Sturmlauf', d: () => ewD.big(evRegs().filter(u => SPG[roleKey(u.t)] === 'fuss'), 'ini', 3, 'Alles Fußvolk'), go: () => (ew.big(evRegs().filter(u => SPG[roleKey(u.t)] === 'fuss'), 'ini', 3), 'Im Laufschritt!') }
    ]
  },
  spTurnier: {
    n: 'Das Turnier',
    when: 'any',
    need: () => spProf().share('reiter') >= 0.35,
    why: () => `${Math.round(spProf().share('reiter') * 100)} % Reiterei`,
    t: () => 'Die Reiter langweilen sich. Sie wollen Lanzen brechen – gegeneinander, wenn es sein muss.',
    o: [
      { n: 'Turnier abhalten', d: () => `${ewD.big(evRegs().filter(u => SPG[roleKey(u.t)] === 'reiter'), 'atk', 3, 'Alle Reiter')}; aber ${ewD.wnd(ewLow(evRegs().filter(u => SPG[roleKey(u.t)] === 'reiter'), 1), 25)}.`, go: () => {
        const R = evRegs().filter(u => SPG[roleKey(u.t)] === 'reiter');
        ew.big(R, 'atk', 3);
        ew.wnd(ewLow(R, 1), 25);
        return 'Splitter fliegen, die Sieger feiern.';
      } },
      { n: 'Pferde tauschen', d: () => '2 Pferde der Güte 2.', go: () => `Gute Tiere: ${evGain(2, 'o', 2)}.` }
    ]
  },
  spHaendler: {
    n: 'Ein Händler, der euch kennt',
    when: 'any',
    need: () => !!spProf().raw && spProf().col(spProf().raw) >= 4 && evRawN() >= 2,
    prep: E => {
      const P = spProf();
      E.k = P.raw || RK[rnd(RK.length)];
      E.e = P.el || ESK[rnd(ESK.length)];
    },
    why: () => (spProf().raw ? `Im Draft: viel ${RES[spProf().raw].n}` : ''),
    t: E => `„Ich habe gehört, ihr sammelt ${RES[E.k].n}“, sagt der Händler und schlägt die Plane zurück. Er hat genau das dabei – und mehr.`,
    o: [
      { n: `Kaufen`, d: E => `2 andere Rohstoffe gegen 2 ${RES[E.k].n} der Güte 3.`, ok: E => S.stash.filter(s => s.type === 'st' && RES[s.k] && !RES[s.k].el && s.k !== E.k).length >= 2, go: E => {
        for (let i = 0; i < 2; i++) {
          const j = S.stash.findIndex(s => s.type === 'st' && RES[s.k] && !RES[s.k].el && s.k !== E.k);
          if (j >= 0) S.stash.splice(j, 1);
        }
        ewLog('lager', '− 2 Rohstoffe');
        return `Gekauft: ${evGain(2, E.k, 3)}.`;
      } },
      { n: 'Nach Steinen fragen', d: E => `3 Rohstoffe gegen einen ${RES[E.e].n}-Stein.`, ok: () => evRawN() >= 3, go: E => (evPayAny(3), `Unter dem Tresen: ${evGain(1, E.e)}.`) },
      { n: 'Weiterziehen', d: () => 'Nichts geschieht.', go: () => 'Er zuckt mit den Schultern.' }
    ]
  }
});
const spRules = () =>
  `<b>Das Lager spiegelt deinen Draft:</b> Welche Ereignisse kommen, hängt davon ab, wie du draftest und baust. Ein Heer mit viel Reiterei erlebt öfter Pferde-Ereignisse und Turniere, ein Fußvolk-Heer Manöver, wer viele Feuer-Steine nimmt, erlebt das Feuer (bis ${SPQ.max}-mal so oft). Ein Händler bietet genau das an, was du sammelst.`;
