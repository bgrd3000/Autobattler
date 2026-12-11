/* Autobattler · Feldherren der KI-Heere: gewürfelte Namen und feste Charaktere (Florens, 11.12., 23:32: „Feindliche
   Generäle sollen die Namen von festen Charakteren nicht haben, aber gerade Charaktere können feindliche Generäle
   sein“). Doc: claude/general-namen.md
   1. Namenssperre: Ein gewürfelter Generalsname (Vorname je Volk aus NEMN, Beiname aus NEMB, 33-glory.js) gleicht und
      ähnelt keinem festen Charakter (Ulfgar ~ Wulfgar). Feste Namen: NAMEN_FEST (33-helden-wanderer.js), alle Helden
      (HERO) und was andere Module mit namenFest(…) anmelden (etwa Figuren einer Sage). Die Listen sind sauber
      (t_feldherren); nameFrei filtert zur Laufzeit trotzdem – auch gegen später angemeldete Namen.
   2. Ein fester Charakter als Feldherr: Mit FOEQ.gef führt ein fester Charakter ein KI-Heer – als er selbst: mit vollem
      Namen, eigenem Bild in Rede und Sprechblase, und er kämpft als Held in diesem Heer (heroGrant). In Frage kommen
      nur die 13 Gefährten (GEFN; Florens, Karte „Nur die 13 Gefährten“); FHQ.volk = 1 nähme die Helden des Volkes
      des Heeres dazu. Jeder höchstens einmal je Feldzug,
      nie, solange er bei dir dient. ai.held = sein Kürzel; ai.gef = Vorname, wenn er ein Gefährte ist (dafür lesen
      Anschluss nach Sieg, Beziehungen und Mehrspieler ai.gef). Besiegt schließt er sich manchmal an (FOEQ.join,
      33-foe-rede.js; Wanderer und Helden deines Volkes).
      Im Mehrspieler gibt es keine festen Feldherren (Heere entstehen dort auf jedem Gerät, Helden laufen über den
      Server) – nur gewürfelte Namen. */

/* volk: auch Helden des eigenen Volkes dürfen ihr Heer führen – aus (Florens, 11.12., Karte: „Nur die 13 Gefährten“) */
const FHQ = { volk: 0 };
/* Wörter, die viele Namen teilen (Artikel, Titel, Farben) – sie machen zwei Namen nicht gleich */
const NAMSTOP = ['der', 'die', 'das', 'den', 'von', 'vom', 'zum', 'mutter', 'bruder', 'ritter', 'hauptmann', 'graue', 'kalte', 'schwarze', 'schwarzer', 'grand', 'namenlose', 'gehängte', 'verwelkte', 'alte'];
const NAMEXTRA = [];
let NAMW = null;
/* weitere feste Namen anmelden (z. B. Figuren einer Sage) */
const namenFest = (...L) => {
    NAMEXTRA.push(...L.filter(Boolean));
    NAMW = null;
  },
  namWorte = n =>
    String(n || '')
      .toLowerCase()
      .split(/[^a-zäöüßàáâçèéêëìíîïñòóôùúû]+/)
      .filter(w => w.length >= 4 && !NAMSTOP.includes(w)),
  festNamen = () => [...(typeof NAMEN_FEST !== 'undefined' ? NAMEN_FEST : []), ...Object.values(typeof HERO !== 'undefined' ? HERO : {}).map(H => H.n), ...NAMEXTRA],
  festWorte = () => NAMW || (NAMW = [...new Set(festNamen().flatMap(namWorte))]),
  /* Abstand: Zahl der Zeichen, die man ändern, einfügen oder streichen muss */
  namAbst = (a, b) => {
    let p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const q = [i];
      for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0));
      p = q;
    }
    return p[b.length];
  },
  /* gleich oder zum Verwechseln ähnlich: ein Zeichen Abstand ab 5 Buchstaben, zwei bei 6–7 (Skritt ~ Skritch);
     längere Wörter mit zwei Änderungen klingen verschieden genug (Bluthand – Blutmond) */
  namNah = (a, b) => {
    if (a === b) return true;
    const m = Math.min(a.length, b.length),
      d = namAbst(a, b);
    return m >= 5 && (d <= 1 || (d <= 2 && m >= 6 && Math.max(a.length, b.length) <= 7));
  },
  /* der feste Name, dem n gleicht oder ähnelt ('' = frei) */
  nameWie = n => {
    const F = festWorte();
    for (const w of namWorte(n)) {
      const f = F.find(x => namNah(w, x));
      if (f) return f;
    }
    return '';
  },
  nameFrei = n => !nameWie(n);

/* ── gewürfelte Namen ── */
const feindVornamen = f => {
    const L = (NEMN[f] || NEMN.or).filter(nameFrei);
    return L.length ? L : NEMN[f] || NEMN.or;
  },
  feindVorname = f => foePick(feindVornamen(f)),
  /* Vorname und Beiname; kein Name, den ein anderes Heer schon trägt */
  feindName = f => {
    const V = feindVornamen(f),
      B = NEMB.filter(nameFrei),
      belegt = (S && S.ai ? S.ai : []).map(a => a.gn).filter(Boolean);
    let n = '';
    for (let i = 0; i < 6 && (!n || belegt.includes(n)); i++) n = `${foePick(V)} ${foePick(B.length ? B : NEMB)}`;
    return n;
  };

/* ── feste Charaktere als Feldherren ── */
const gefVorname = c => (typeof GEFN === 'undefined' ? '' : Object.keys(GEFN).find(n => GEFN[n] === c) || ''),
  /* führt c gerade ein KI-Heer? */
  feldherrVon = c => (S && S.ai ? S.ai.find(a => a.held === c || (a.gef && typeof GEFN !== 'undefined' && GEFN[a.gef] === c)) : null),
  /* wer ein Heer führen kann: Gefährten, dazu die Helden seines Volkes; noch nicht entdeckt (sonst dient er schon
     einem Heer) und noch nicht Feldherr in diesem Feldzug */
  feldherrWahl = ai => {
    const G = typeof GEFN !== 'undefined' ? Object.values(GEFN) : [],
      V = FHQ.volk ? Object.keys(HERO).filter(c => HERO[c].hf === ai.fac) : [],
      used = S.foeGef || [];
    return [...G, ...V].filter(c => HERO[c] && !heroFound().includes(c) && !feldherrVon(c) && !used.includes(gefVorname(c) || c));
  },
  /* c führt ai: voller Name, Held im Heer (ein Held-General löst den bisherigen General ab) */
  feldherrSetzen = (ai, c, gn) => {
    ai.held = c;
    ai.gef = gefVorname(c) || null;
    ai.gn = gn || HERO[c].n;
    (S.foeGef = S.foeGef || []).push(ai.gef || c);
    ai.chr = ai.chr || [];
    if (!feldherrCh(ai)) heroGrant(c, ai);
    return ai.gn;
  },
  /* sein Charakter im Heer (frei oder in einem Regiment) */
  feldherrCh = ai => (ai && ai.held ? [...(ai.chr || []), ...(ai.units || []).map(u => u && u.ch)].find(ch => ch && ch.c === ai.held) || null : null),
  /* er verlässt das Heer (schließt sich dir an); das Heer bekommt einen neuen Namen, wenn es ihn braucht */
  feldherrWeg = ai => {
    const c = ai.held;
    ai.chr = (ai.chr || []).filter(ch => ch.c !== c);
    (ai.units || []).forEach(u => u && u.ch && u.ch.c === c && (u.ch = null));
    ai.held = null;
    ai.gef = null;
    ai.gn = null;
  },
  /* ein neuer Name ohne den festen Charakter (Bote, Erbe): er bleibt im Heer, führt aber nicht mehr */
  feldherrAbloesen = (ai, gn) => {
    ai.held = null;
    ai.gef = null;
    ai.gn = gn;
  },
  /* Name des Generals eines KI-Heeres würfeln (33-foe-rede.js foeGen) */
  feldherrWuerfeln = ai => {
    const L = S.mp ? [] : feldherrWahl(ai);
    if (L.length && Math.random() < FOEQ.gef) return feldherrSetzen(ai, foePick(L));
    return (ai.gn = feindName(ai.fac));
  },
  /* schließt sich ein besiegter Feldherr dir an? Wanderer und Helden deines Volkes */
  feldherrKommt = ai => {
    const c = ai && ai.held;
    return !!(c && HERO[c] && (HERO[c].hf === '*' || HERO[c].hf === S.fac) && !(typeof allCh === 'function' ? allCh() : []).some(ch => ch.c === c));
  };
