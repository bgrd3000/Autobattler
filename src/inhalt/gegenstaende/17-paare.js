/* Autobattler · Schmiede: Steinpaare ergeben eine Fähigkeit zur Wahl (Florens, 9.12., Auftrag A „Schmiede überarbeiten",
   Multiple-Choice: Liste „So übernehmen", „Eine" Fähigkeit je Gegenstand; Doc claude/schmiede-rezepte.md).
   · Zwei verschiedene Grundsteine (Feuer, Wasser, Luft, Erde, Dunkelheit) im selben Gegenstand bilden ein Paar; bei mehr als
     zwei Sorten zählen die zwei stärksten (höchste Güte, bei Gleichstand die Reihenfolge in ELS).
   · Je Paar drei Fähigkeiten (PAAR); der Spieler wählt beim Schmieden eine, die Wahl steckt in der Kennung (fx…~<Wahl>).
   · Stärke nach dem schwächeren Stein des Paars (q 1–5).
   · Kräuter (Zauber und Tränke, 17-kraeuter.js) haben keine Paar-Fähigkeit.
   Neue Paare oder Fähigkeiten: Eintrag in PAAR (Schlüssel: die zwei Element-Kürzel alphabetisch). */

const PAAR = {
  bf: [
    { n: 'Flammensturm', tr: () => ({ splash: 1 }) },
    { n: 'Funkenflug', tr: () => ({ jump: 1 }) },
    { n: 'Eile', tr: q => ({ haste: 0.05 * q }) }
  ],
  fi: [
    { n: 'Dampfschleier', tr: () => ({ shade: 1 }) },
    { n: 'Siedehitze', tr: () => ({ stun: 1 }) },
    { n: 'Kochendes Blut', tr: () => ({ berserk: 1 }) }
  ],
  fr: [
    { n: 'Glutfaust', tr: () => ({ burn: 1 }) },
    { n: 'Wucht', tr: () => ({ impact: 1 }) },
    { n: 'Durchbruch', tr: () => ({ push: 1 }) }
  ],
  df: [
    { n: 'Furcht', tr: () => ({ fear: 1 }) },
    { n: 'Grauen', tr: q => ({ dread: 1, dcd: Math.round((3.5 - 0.3 * q) * 10) / 10 }) },
    { n: 'Hetzjagd', tr: q => ({ hunt: q + 1 }) }
  ],
  bi: [
    { n: 'Eiseshauch', tr: () => ({ freeze: 1 }) },
    { n: 'Regenschleier', tr: () => ({ rhalf: 1 }) },
    { n: 'Nebelgang', tr: q => ({ dodge: 0.04 * q }) }
  ],
  ir: [
    { n: 'Schlammgriff', tr: () => ({ root: 1 }) },
    { n: 'Schwere', tr: () => ({ gravity: 1 }) },
    { n: 'Quellkraft', tr: q => ({ rg: q }) }
  ],
  di: [
    { n: 'Seuche', tr: q => ({ plague: q }) },
    { n: 'Lebensraub', tr: q => ({ ls: 1, lsF: Math.round((0.1 + 0.06 * q) * 100) / 100 }) },
    { n: 'Letzter Atem', tr: q => ({ deathB: 2 * q }) }
  ],
  br: [
    { n: 'Unaufhaltsam', tr: () => ({ tread: 1 }) },
    { n: 'Standfest', tr: () => ({ steady: 1 }) },
    { n: 'Schildwehr', tr: () => ({ shield: 1 }) }
  ],
  bd: [
    { n: 'Tarnung', tr: () => ({ shade: 1 }) },
    { n: 'Schattensprung', tr: () => ({ blink: 1 }) },
    { n: 'Echo', tr: q => ({ echo: 0.05 * q }) }
  ],
  dr: [
    { n: 'Unerschütterlich', tr: () => ({ unbr: 1 }) },
    { n: 'Seelenraub', tr: () => ({ sap: 1 }) },
    { n: 'Wiedergeburt', tr: () => ({ rebirth: 1 }) }
  ]
};

/* höchste Stärke einer Paar-Fähigkeit (Florens, 9.12.: „Etwas dämpfen" – endet bei Güte 3 statt 5) */
const PAARQ = 3;
/* Paar eines Gegenstands: { k: 'bf', q } oder null. els = [[Element, Güte], …] */
function paarVon(w, els) {
  if (w === 'u') return null;
  const best = {};
  for (const [e, q] of els) if (FORGE.base[e]) best[e] = Math.max(best[e] || 0, Math.min(FORGE.qmax, q));
  const L = Object.keys(best).sort((a, b) => best[b] - best[a] || ELS.indexOf(a) - ELS.indexOf(b));
  if (L.length < 2) return null;
  const k = L.slice(0, 2).sort().join('');
  return PAAR[k] ? { k, q: Math.min(PAARQ, best[L[0]], best[L[1]]) } : null;
}
/* Fähigkeiten der gewählten Paar-Fähigkeit (Wahl i, 0–2) */
function paarTr(w, els, i) {
  const p = paarVon(w, els);
  if (!p) return null;
  const o = PAAR[p.k][Math.min(PAAR[p.k].length - 1, Math.max(0, i | 0))];
  return { n: o.n, tr: o.tr(p.q), k: p.k };
}
/* gewählte Paar-Fähigkeit des Spielers für diese Steine (S.alcPw aus der Fassung, 42-forge-wahl.js), sonst die erste */
function forgeWahlIdx(stones) {
  const w = stones.find(isForm),
    p = w ? paarVon(w.k, stones.filter(isElSt).map(st => [RES[st.k].el, Math.min(6, stQ(st))])) : null;
  return p && S.alcPw && S.alcPw.k === p.k ? S.alcPw.i : 0;
}
/* Anzeigename des Paars in fester Reihenfolge (Feuer, Wasser, Luft, Erde, Dunkelheit), z. B. „Feuer + Luft" */
const paarName = k => [...k].sort((a, b) => 'fibrd'.indexOf(a) - 'fibrd'.indexOf(b)).map(e => EL[e].n).join(' + ');
