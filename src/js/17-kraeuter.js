/* Autobattler · Kräuter-Rezepte: mehr Zaubersprüche (Florens, 4.12., 21:56: „Ich hätte gerne bei den Kräuter Rezepten mehr
   Zaubersprüche"; Multiple-Choice: Sprüche aus seltenen Steinen UND aus Paaren von Grundsteinen; Würfe nach Güte).
   Welche Wirkung ein Trank aus Kräutern hat (forgeDef, 17-forge.js → kzWahl):
     1. ein seltener Stein dabei → sein Zauber (der stärkste seltene Stein geht vor),
     2. sonst zwei verschiedene Grundsteine → der Zauber des Paars (die zwei stärksten),
     3. sonst wie bisher der Trank des Grundsteins (FORGE.potion: Heil-, Eil-, Wut-, Steinhauttrank, Feuerrolle).
   Würfe je Schlacht nach Güte des Werkstoffs (KZ.wurf): 1, ab Güte 4 zwei, bei Güte 6 drei; zwischen zwei Würfen KZ.cd Sekunden.
   Wirkung in der Schlacht: 21-zauber.js (zbCast). Daten je Zauber: n Name, v Stärke je Basis, max Obergrenze, d Text. */

const KZ = {
  wurf: wq => (wq >= 6 ? 3 : wq >= 4 ? 2 : 1),
  cd: 6,
  /* seltene Steine */
  rare: {
    l: 'licht',
    z: 'blitz',
    y: 'leben',
    x: 'tod',
    g: 'geist',
    t: 'tiefe',
    v: 'leere',
    c: 'zeit',
    a: 'blut'
  },
  /* Paare von Grundsteinen (Schlüssel alphabetisch sortiert) */
  pair: {
    bf: 'sturmfeuer',
    fi: 'dampf',
    fr: 'lava',
    df: 'hoellenfeuer',
    bi: 'eissturm',
    ir: 'sumpf',
    di: 'gift',
    br: 'steinhagel',
    bd: 'sturmwind',
    dr: 'beben'
  }
};

/* Zauber: Stärke v je Basis der Steine, Obergrenze max (Güte 6 des Werkstoffs: doppelt, wie die Tränke) */
const KZS = {
  licht: { n: 'Blendendes Licht', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 6 um das erste Ziel in 30 Schritt; sie machen 4 s lang 30 % weniger Schaden` },
  blitz: { n: 'Kettenblitz', v: 3.5, max: 35, d: v => `trifft das erste Ziel in 30 Schritt und springt auf bis zu vier weitere (je ${v} Schaden, ohne Rüstung)` },
  leben: { n: 'Segen des Lebens', v: 8, max: 60, cap: 90, d: v => `heilt alle eigenen Regimenter im Umkreis von 15 um ${v} % ihrer LP, sobald eines unter die Hälfte fällt` },
  tod: { n: 'Todesfluch', v: 1, max: 10, r: 1, d: v => `das erste Ziel in 30 Schritt verliert 6 s lang jeden Zug ${v} LP; der Fluch springt beim Tod über` },
  geist: { n: 'Geisterheulen', v: 0.6, max: 3, cap: 5, r: 1, d: v => `alle Feinde im Umkreis von 10 um das erste Ziel in 30 Schritt müssen eine Mutprobe bestehen (−${v})` },
  tiefe: { n: 'Flutwelle', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 7 um das erste Ziel in 30 Schritt; sie stecken 3 s fest` },
  leere: { n: 'Bannfluch', v: 0.5, max: 3, cap: 4, r: 1, d: v => `bis zu ${v === 1 ? 'ein Feind' : v + ' Feinde'} im Umkreis von 10 um das erste Ziel in 30 Schritt verlieren ihre Verzauberung (Fähigkeiten aus Gegenständen und Steinen) und machen 6 s lang 25 % weniger Schaden` },
  zeit: { n: 'Zeitkrümmung', v: 0.6, max: 3, cap: 5, r: 0.5, d: v => `Feinde im Umkreis von 6 um das erste Ziel in 30 Schritt erstarren ${kzZ(v)} s` },
  blut: { n: 'Blutopfer', v: 1, max: 6, cap: 10, r: 1, d: v => `das Regiment opfert 10 % seiner LP: alle eigenen im Umkreis von 12 bekommen 8 s lang +${v} Angriff, sobald ein Feind auf 8 Schritt heran ist` },
  sturmfeuer: { n: 'Feuersturm', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 8 um das erste Ziel in 30 Schritt; sie brennen 3 Züge` },
  dampf: { n: 'Dampfwolke', v: 0.08, max: 0.4, cap: 0.6, r: 0.05, d: v => `Feinde im Umkreis von 8 um das erste Ziel in 30 Schritt machen 5 s lang ${Math.round(v * 100)} % weniger Schaden` },
  lava: { n: 'Lavastrom', v: 5, max: 50, d: v => `${v} Schaden an Feinden im Umkreis von 5 um das erste Ziel in 30 Schritt; sie stecken 3 s fest und brennen` },
  hoellenfeuer: { n: 'Höllenfeuer', v: 8, max: 80, d: v => `ein großer Feuerball auf das erste Ziel in 35 Schritt (${v} Schaden im Umkreis von 6)` },
  eissturm: { n: 'Eissturm', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 7 um das erste Ziel in 30 Schritt; sie erstarren 2 s` },
  sumpf: { n: 'Sumpf', v: 1, max: 5, cap: 8, r: 0.5, d: v => `Feinde im Umkreis von 8 um das erste Ziel in 30 Schritt stecken ${kzZ(v)} s im Sumpf fest` },
  gift: { n: 'Giftnebel', v: 1, max: 10, r: 1, d: v => `Feinde im Umkreis von 6 um das erste Ziel in 30 Schritt verlieren 5 s lang jeden Zug ${v} LP` },
  steinhagel: { n: 'Steinhagel', v: 4.5, max: 45, d: v => `je ${v} Schaden an den drei nächsten Feinden in 35 Schritt` },
  sturmwind: { n: 'Sturmwind', v: 15, max: 100, cap: 150, d: v => `alle eigenen Regimenter im Umkreis von 12 sind 8 s lang ${v} % schneller, sobald ein Feind auf 40 Schritt heran ist` },
  beben: { n: 'Erdbeben', v: 3, max: 30, d: v => `${v} Schaden an allen Feinden im Umkreis von 10 um das Regiment; sie stecken 1,5 s fest` }
};

/* Runden: r = Schritt (1 ganze Zahl, 0.5 halbe Sekunden, 0.05 Anteile), sonst ganze Zahl */
const kzRund = (k, v) => {
  const r = KZS[k].r || 1;
  return Math.round(Math.round(v / r) * r * 100) / 100;
};
/* Zahl im Text: deutsches Komma */
const kzZ = v => String(v).replace('.', ',');

/* Welche Wirkung ein Trank aus Kräutern hat: { k, v } (k ist ein Zauber aus KZS oder ein Trank aus FORGE.potion) */
function kzWahl(P, basis) {
  const x = P.wq >= 6 ? 2 : 1,
    stark = (A, B) => B[1] - A[1],
    rare = P.els.filter(([e]) => KZ.rare[e]).sort(stark)[0],
    grund = [...P.els]
      .filter(([e]) => FORGE.potion[e])
      .sort(stark)
      .map(([e]) => e)
      .filter((e, i, A) => A.indexOf(e) === i),
    k = rare ? KZ.rare[rare[0]] : grund.length >= 2 ? KZ.pair[grund.slice(0, 2).sort().join('')] : null;
  /* Obergrenze max, bei Güte 6 doppelt – aber nie über cap (z. B. Dampfwolke höchstens 60 % weniger Schaden) */
  if (k && KZS[k]) return { k, v: kzRund(k, Math.max(KZS[k].r || 1, Math.min(KZS[k].cap || Infinity, KZS[k].max * x, KZS[k].v * basis * x))) };
  const Pt = FORGE.potion[grund[0] || 'i'];
  return { k: Pt.k, v: Math.min(Pt.max * x, Math.round(Pt.v * basis * x)) };
}

/* Texte für die Beschreibung (USEN, 17-gear.js); Heiltrank und Rollen ohne „einmal" – wie oft, sagt die Güte */
for (const k in KZS) USEN[k] = v => `${KZS[k].n}: ${KZS[k].d(v)}`;
Object.assign(USEN, {
  heal: v => `Heiltrank: wenn das Regiment unter 40 % fällt, heilt er ${v} % der LP`,
  fire: v => `Feuerrolle: ein Feuerball auf den ersten Gegner in 30 Schritt (${v} Schaden im Umkreis von 5)`,
  frost: v => `Frostrolle: ein Eisstoß auf den ersten Gegner in 30 Schritt (${v} Schaden, erstarren 2 s)`
});
/* Würfe je Schlacht als Zusatz zur Beschreibung */
const kzWurfTxt = x => (x > 1 ? ` · ${x}-mal je Schlacht` : '');
