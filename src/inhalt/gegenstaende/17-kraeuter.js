/* Autobattler · Kräuter-Rezepte: mehr Zaubersprüche (Florens, 4.12., 21:56: „Ich hätte gerne bei den Kräuter Rezepten mehr
   Zaubersprüche"; Multiple-Choice: Sprüche aus seltenen Steinen UND aus Paaren von Grundsteinen; Würfe nach Güte).
   Welche Wirkung ein Trank aus Kräutern hat (forgeDef, 17-forge.js → kzWahl):
     1. ein seltener Stein dabei → sein Zauber (der stärkste seltene Stein geht vor),
     2. sonst zwei verschiedene Grundsteine → der Zauber des Paars (die zwei stärksten),
     3. sonst wie bisher der Trank des Grundsteins (FORGE.potion: Heil-, Eil-, Wut-, Steinhauttrank, Schattenfeuer; bis 11.12. „Feuerbuch“).
   Würfe je Schlacht nach Güte des Werkstoffs (KZ.wurf): 1, ab Güte 4 zwei, bei Güte 6 drei; zwischen zwei Würfen KZ.cd Sekunden.
   Etwa je zur Hälfte Zauber und Tränke (Florens, 4.12., 22:24: „Es sollten etwa hälfte Zauber, hälfte Tränke entstehen.
   Evtl. Noch weitere tränke entwerfen."): 12 Zauber (6 seltene Steine, 5 Paare, Schattenfeuer), 12 Tränke (3 seltene Steine,
   5 neue aus Paaren, 4 alte aus einem Grundstein).
   Wirkung in der Schlacht: 21-zauber.js (zbCast, zbTick). Daten je Wirkung (KZS): art, n Name, v Stärke je Basis, max, d Text. */

/* Zahl im Text: deutsches Komma */
const kzZ = v => String(v).replace('.', ',');

const KZ = {
  wurf: wq => (wq >= 6 ? 3 : wq >= 4 ? 2 : 1),
  cd: 6,
  /* seltene Steine: sechs Zauber, drei Tränke */
  rare: {
    l: 'licht',
    z: 'blitz',
    x: 'tod',
    g: 'geist',
    t: 'tiefe',
    v: 'leere',
    y: 'leben',
    a: 'blut',
    c: 'zeit'
  },
  /* Paare von Grundsteinen (Schlüssel alphabetisch sortiert): fünf Zauber, fünf Tränke */
  pair: {
    bf: 'sturmfeuer',
    fr: 'lava',
    df: 'hoellenfeuer',
    bi: 'eissturm',
    br: 'steinhagel',
    fi: 'regen',
    bd: 'sturmlauf',
    ir: 'zaeh',
    di: 'klingengift',
    dr: 'standhaft'
  }
};

/* art: 'z' Zauber (trifft den Feind), 't' Trank (stärkt die eigenen). Stärke v je Basis der Steine, Obergrenze max
   (Güte 6 des Werkstoffs: doppelt, wie die Tränke), nie über cap; r = Rundung */
const KZS = {
  /* Zauber seltener Steine */
  licht: { art: 'z', n: 'Blendendes Licht', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 6 um das erste Ziel in 30 Schritt; sie machen 4 s lang 30 % weniger Schaden` },
  blitz: { art: 'z', n: 'Kettenblitz', v: 3.5, max: 35, d: v => `trifft das erste Ziel in 30 Schritt und springt auf bis zu vier weitere (je ${v} Schaden, ohne Rüstung)` },
  tod: { art: 'z', n: 'Todesfluch', v: 1, max: 10, r: 1, d: v => `das erste Ziel in 30 Schritt verliert 6 s lang jeden Zug ${v} LP; der Fluch springt beim Tod über` },
  geist: { art: 'z', n: 'Geisterheulen', v: 0.6, max: 3, cap: 5, r: 1, d: v => `alle Feinde im Umkreis von 10 um das erste Ziel in 30 Schritt müssen eine Mutprobe bestehen (−${v})` },
  tiefe: { art: 'z', n: 'Flutwelle', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 7 um das erste Ziel in 30 Schritt; sie stecken 3 s fest` },
  leere: { art: 'z', n: 'Bannfluch', v: 0.5, max: 3, cap: 4, r: 1, d: v => `bis zu ${v === 1 ? 'ein Feind' : v + ' Feinde'} im Umkreis von 10 um das erste Ziel in 30 Schritt verlieren alle Fähigkeiten aus Gegenständen, Steinen und Charakter (angeborene Fähigkeiten und Werte bleiben) und machen 6 s lang 25 % weniger Schaden` },
  /* Tränke seltener Steine */
  leben: { art: 't', n: 'Lebenselixier', v: 8, max: 60, cap: 90, d: v => `heilt alle eigenen Regimenter im Umkreis von 15 um ${v} % ihrer LP, sobald eines unter die Hälfte fällt` },
  blut: { art: 't', n: 'Bluttrank', v: 1, max: 6, cap: 10, r: 1, d: v => `das Regiment opfert 10 % seiner LP: alle eigenen im Umkreis von 12 bekommen 8 s lang +${v} Angriff, sobald ein Feind auf 8 Schritt heran ist` },
  zeit: { art: 't', n: 'Zeittrank', v: 12, max: 80, cap: 100, d: v => `hat das Regiment in 5 s mehr als 15 % seiner LP verloren, dreht es die Zeit zurück und bekommt ${v} % davon wieder` },
  /* Zauber aus Paaren */
  sturmfeuer: { art: 'z', n: 'Feuersturm', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 8 um das erste Ziel in 30 Schritt; sie brennen 3 Züge` },
  lava: { art: 'z', n: 'Lavastrom', v: 5, max: 50, d: v => `${v} Schaden an Feinden im Umkreis von 5 um das erste Ziel in 30 Schritt; sie stecken 3 s fest und brennen` },
  hoellenfeuer: { art: 'z', n: 'Höllenfeuer', v: 8, max: 80, d: v => `ein großer Feuerball auf das erste Ziel in 35 Schritt (${v} Schaden im Umkreis von 6)` },
  eissturm: { art: 'z', n: 'Eissturm', v: 4, max: 40, d: v => `${v} Schaden an Feinden im Umkreis von 7 um das erste Ziel in 30 Schritt; sie erstarren 2 s` },
  steinhagel: { art: 'z', n: 'Steinhagel', v: 4.5, max: 45, d: v => `je ${v} Schaden an den drei nächsten Feinden in 35 Schritt` },
  /* Tränke aus Paaren (neu) */
  regen: { art: 't', n: 'Trank der Erneuerung', v: 0.6, max: 4, cap: 6, r: 0.5, d: v => `sobald das Regiment unter 70 % fällt, heilt es 10 s lang jeden Zug ${kzZ(v)} % seiner LP` },
  sturmlauf: { art: 't', n: 'Sturmlauftrank', v: 15, max: 100, cap: 150, d: v => `sobald ein Feind auf 40 Schritt heran ist: 8 s lang ${v} % schneller und +${kzAtk(v)} Angriff` },
  zaeh: { art: 't', n: 'Trank der Zähigkeit', v: 0.07, max: 0.35, cap: 0.5, r: 0.05, d: v => `im Nahkampf: 8 s lang nimmt das Regiment ${Math.round(v * 100)} % weniger Schaden` },
  klingengift: { art: 't', n: 'Klingengift', v: 1, max: 8, r: 1, d: v => `im Nahkampf: 10 s lang vergiften die Treffer des Regiments – das Ziel verliert 4 s lang jeden Zug ${v} LP` },
  standhaft: { art: 't', n: 'Trank der Unerschütterlichen', v: 3, max: 15, cap: 25, r: 1, d: v => `bei der ersten verpatzten Mutprobe: ${v} s lang besteht das Regiment jede Mutprobe` }
};
/* Angriff des Sturmlauftranks aus der Eile */
const kzAtk = v => Math.max(1, Math.round(v / 25));

/* Runden: r = Schritt (1 ganze Zahl, 0.5 halbe Sekunden, 0.05 Anteile), sonst ganze Zahl */
const kzRund = (k, v) => {
  const r = KZS[k].r || 1;
  return Math.round(Math.round(v / r) * r * 100) / 100;
};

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

/* Texte für die Beschreibung (USEN, 17-gear.js); Tränke und Rollen ohne „einmal"/„beim ersten" – wie oft, sagt die Güte */
for (const k in KZS) USEN[k] = v => `${KZS[k].n}: ${KZS[k].d(v)}`;
Object.assign(USEN, {
  heal: v => `Heiltrank: wenn das Regiment unter 40 % fällt, heilt er ${v} % der LP`,
  fire: v => `Schattenfeuer: eine Kugel aus schwarzem Feuer auf den ersten Gegner in 30 Schritt (${v} Schaden im Umkreis von 5)`,
  frost: v => `Frostrolle: ein Eisstoß auf den ersten Gegner in 30 Schritt (${v} Schaden, erstarren 2 s)`,
  rage: v => `Wuttrank: im Nahkampf +${v} Angriff für 8 s`,
  ward: v => `Steinhaut: wird das Regiment getroffen, +${v} Rüstung für 8 s`,
  haste: v => `Eiltrank: ${v} % schneller für 10 s`
});
/* Würfe je Schlacht als Zusatz zur Beschreibung */
const kzWurfTxt = x => (x > 1 ? ` · ${x}-mal je Schlacht` : '');
