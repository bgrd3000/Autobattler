/* Autobattler · Lebende Welt, Paket B – Fronten: Weltereignisse über mehrere Schlachten (Doc: claude/lebende-welt.md,
   Baustein 5). S.welt.front = [{ k, fort (0–100), … }]. Ab Schlacht FRONTQ.from beginnt manchmal eine Front (höchstens
   FRONTQ.max, ab Schlacht FRONTQ.max2From zwei). Je Takt rückt sie vor (WFRONT[k].step); Siege in ihrem Gebiet drängen
   sie zurück (FRONTQ.push), bei 0 ist sie abgewehrt (Belohnung FRONTQ.lohn Gold). Bei 100 kommt ihr Wendepunkt.
   Jede Front: n Name, ico, bio(F) – betroffene Landschaften, ok(W) – kann beginnen, start(F, W), takt(F, W), ende(F, W),
   wx – Wetter in ihrem Gebiet. Auf der Karte: Name und Fortschritt am Reich, Schnee- oder Aschefall im Bild.
   Neue Front: Eintrag in WFRONT. */
const FRONTQ = { from: 4, p: 0.35, max: 1, max2From: 10, push: 30, lohn: 40, wx: 0.7 };
const frontBio = F => WFRONT[F.k].bio(F),
  frontIn = (F, k) => frontBio(F).includes(k);
const WFRONT = {
  winter: {
    n: 'Langer Winter',
    ico: '❄',
    d: 'Der Frost zieht aus der Frostmark nach Süden.',
    bio: F => ['winter', ...(F.fort >= 40 ? BIOM.winter.nb : [])],
    ok: () => true,
    step: 20,
    wx: 'frost',
    ende: (F, W) => {
      const i = fzOrte().findIndex(o => o.k === 'winter' && o.t === 'burg'),
        h = heerNeu('nm', i >= 0 ? i : 0, true);
      if (h) {
        h.n = 'Die Frostriesen';
        h.st = WELTQ.maxSt;
      }
      return 'Der Winter hat das Land im Griff – Frostriesen steigen aus den Bergen.';
    }
  },
  ausbruch: {
    n: 'Ausbruch',
    ico: '🌋',
    d: 'Ein Vulkan der Brandlande bricht aus; Asche fällt bis in die Wüste.',
    bio: F => ['asche', ...(F.fort >= 40 ? BIOM.asche.nb : [])],
    ok: () => true,
    step: 25,
    wx: 'sturm',
    ende: (F, W) => {
      W.hort = { bio: 'asche', r: S.round };
      return 'Der Berg hat sich beruhigt. In der erkalteten Lava glänzt Feuerstein – der nächste Sieg in den Brandlanden bringt einen Hort.';
    }
  },
  krieg: {
    n: 'Völkerkrieg',
    ico: '⚔',
    d: 'Zwei Völker ringen um ein Reich.',
    bio: F => [F.z],
    /* zwei Herren mit Nachbarreichen */
    paar: W => {
      for (const k in W.reich) {
        const R = W.reich[k];
        if (!R.herr) continue;
        for (const z of (BIOM[k] || BIOM['']).nb) if (W.reich[z] && W.reich[z].herr && W.reich[z].herr !== R.herr) return { a: R.herr, b: W.reich[z].herr, z };
      }
      return null;
    },
    ok: W => !!WFRONT.krieg.paar(W),
    start: (F, W) => Object.assign(F, WFRONT.krieg.paar(W)),
    step: 20,
    takt: (F, W) => {
      const R = W.reich[F.z];
      if (!R || R.herr !== F.b) return (F.fort = 100);
      /* der Angreifer setzt nach; wer dir beisteht, bekommt Hilfe */
      if (Math.random() < (F.seite === F.b ? 0.35 : 0.6)) R.halt = Math.max(0, R.halt - 1);
      else if (R.halt < WELTQ.halt) R.halt++;
      if (R.halt <= 0) F.fort = 100;
    },
    ende: (F, W) => {
      const R = W.reich[F.z];
      if (R && R.herr === F.b && R.halt <= 0) {
        W.reich[F.z] = { herr: F.a, halt: 1 };
        return `${F.a} erobert ${fzReich(F.z)} von ${F.b}.`;
      }
      return `${F.b} hält ${fzReich(F.z)} gegen ${F.a}.`;
    }
  },
  bestien: {
    n: 'Wanderung der Bestien',
    ico: '🐺',
    d: 'Rudel und Ungeheuer ziehen aus dem Norden nach Süden.',
    bio: () => ['winter', 'heide', 'herbst'],
    ok: () => true,
    step: 20,
    start: (F, W) => {
      const L = fzOrte()
        .map((o, i) => i)
        .filter(i => fzOrte()[i].y < 35);
      for (let j = 0; j < 2 && L.length; j++) {
        const h = heerNeu('nm', L.splice(rnd(L.length), 1)[0], true);
        if (h) h.bestie = 1;
      }
    },
    ende: (F, W) => {
      W.heere.forEach(h => h.bestie && (h.bestie = 0));
      return 'Die Wanderung ist vorüber; versprengte Rudel bleiben.';
    }
  }
};
const frontTxt = F => `${WFRONT[F.k].ico} ${WFRONT[F.k].n}${F.k === 'krieg' ? ` (${F.a} gegen ${F.b} um ${fzReich(F.z)})` : ''} ${Math.round(F.fort)} %`;
function frontStart(W) {
  const L = Object.keys(WFRONT).filter(k => !W.front.some(F => F.k === k) && !(W.frontAlt || []).slice(-2).includes(k) && WFRONT[k].ok(W));
  if (!L.length) return null;
  const k = L[rnd(L.length)],
    F = { k, fort: 0, r: S.round };
  if (WFRONT[k].start) WFRONT[k].start(F, W);
  W.front.push(F);
  weltNews(`${WFRONT[k].ico} <b>${WFRONT[k].n}:</b> ${WFRONT[k].d}`);
  return F;
}
function frontEnde(W, F, ab) {
  W.front = W.front.filter(x => x !== F);
  (W.frontAlt = W.frontAlt || []).push(F.k);
  if (ab) {
    goldAdd(FRONTQ.lohn);
    weltNews(`${WFRONT[F.k].ico} <b>${WFRONT[F.k].n} abgewehrt!</b> Das Land dankt mit ${FRONTQ.lohn} Gold.`);
  } else weltNews(`${WFRONT[F.k].ico} <b>${WFRONT[F.k].n}:</b> ${WFRONT[F.k].ende(F, W)}`);
}
WELTH.init.push(W => {
  W.front = [];
});
WELTH.takt.push(W => {
  W.front = W.front || [];
  for (const F of W.front.slice()) {
    F.fort = Math.min(100, F.fort + WFRONT[F.k].step);
    if (WFRONT[F.k].takt) WFRONT[F.k].takt(F, W);
    if (F.fort >= 100) frontEnde(W, F, false);
  }
  const max = S.round >= FRONTQ.max2From ? 2 : FRONTQ.max;
  if (S.round >= FRONTQ.from && W.front.length < max && Math.random() < FRONTQ.p) frontStart(W);
});
/* Siege im Gebiet drängen eine Front zurück; ein Hort nach dem Ausbruch */
hookOn('battle', r => {
  const W = weltGet();
  if (!W || !r || r.out !== 'win' || !S.map) return;
  const k = bioOf(S.map.i);
  for (const F of (W.front || []).slice()) {
    const mine = F.k === 'krieg' ? F.seite && S.opp && S.opp.n === (F.seite === F.a ? F.b : F.a) : frontIn(F, k);
    if (!mine) continue;
    F.fort -= FRONTQ.push;
    if (F.fort <= 0) frontEnde(W, F, true);
    else weltNews(`${WFRONT[F.k].ico} ${WFRONT[F.k].n} zurückgedrängt (${Math.round(F.fort)} %).`);
  }
  if (W.hort && W.hort.bio === k) {
    W.hort = null;
    const g = goldAdd(GOLDQ.hoehle * 2);
    weltNews(`🔥 Feuerstein-Hort in den Brandlanden: ${g} Gold.`);
  }
});
/* Wetter im Gebiet einer Front */
{
  const rw1 = rollWx;
  rollWx = function () {
    const W = typeof S !== 'undefined' && S && S.welt,
      k = W && S.map ? bioOf(S.map.i) : null,
      F = W && (W.front || []).find(x => WFRONT[x.k].wx && frontIn(x, k));
    return F && WX[WFRONT[F.k].wx] && Math.random() < FRONTQ.wx ? WFRONT[F.k].wx : rw1();
  };
}
/* Völkerkrieg: Partei ergreifen */
const kriegF = () => (S && S.welt && (S.welt.front || []).find(x => x.k === 'krieg' && !x.seite)) || null;
EVT.weltKriegsrat = {
  n: 'Krieg der Völker',
  when: 'any',
  w: 8,
  ok: () => {
    const W = weltGet();
    return !!W && (W.front || []).some(F => F.k === 'krieg' && !F.seite && weltAi(F.a) && weltAi(F.b));
  },
  t: () => {
    const F = kriegF();
    return F ? `Gesandte beider Seiten erreichen das Lager: ${F.a} greift ${fzReich(F.z)} an, ${F.b} verteidigt es. Beide wollen dich an ihrer Seite.` : 'Der Krieg zieht vorüber.';
  },
  o: ['a', 'b']
    .map(s => ({
      n: s === 'a' ? 'Mit dem Angreifer' : 'Mit dem Verteidiger',
      d: () => {
        const F = kriegF();
        if (!F) return '';
        const o = s === 'a' ? F.b : F.a;
        if (!weltAi(F[s]) || !weltAi(o)) return '';
        return `${F[s]}: Ruf bei ${FAC[weltAi(F[s]).fac].n} +2, bei ${FAC[weltAi(o).fac].n} −2. Siege gegen ${o} drängen den Krieg zu euren Gunsten.`;
      },
      go: () => {
        const F = kriegF();
        if (!F) return 'Der Krieg ist vorbei.';
        F.seite = F[s];
        const o = s === 'a' ? F.b : F.a;
        if (typeof vrAdd === 'function') vrAdd(weltAi(F[s]).fac, 2, 'Bündnis im Krieg'), vrAdd(weltAi(o).fac, -2, 'Bündnis mit dem Feind');
        return `Du stehst an der Seite von ${F[s]}.`;
      }
    }))
    .concat([{ n: 'Neutral bleiben', d: () => 'Kein Ruf gewonnen, keiner verloren.', go: () => 'Ihr haltet euch heraus.' }])
};
