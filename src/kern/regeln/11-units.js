/* Autobattler · Einheiten: Anlegen aus den Paketen, Kombinieren, Bewegungsklassen, Truppenstärke, Formationen.
   Die Einheiten selbst stehen in den Paketen (src/inhalt/voelker/<kürzel>/<kürzel>-einheiten.js, inhalt/wesen/,
   voelker/lager/): eine Zeile je Einheit mit Werten und Aufbau, angemeldet mit regEinheiten (11-einheiten-register.js).
   Hier werden sie angelegt – in fester Folge der Abschnitte, darin in der Folge der Anmeldung –, und aus ihrem Aufbau
   entstehen die Tabellen, aus denen das Spiel liest: Rezepte (RECF), Kombinationen (COMBO, HYB, HYB3), Rollen (ROLE),
   Formationen (FMX), Horden, Krit, seltene Einheiten (RARE, RSRC, RCN), Waffen der Figuren (WPN), Wappenbilder (UBILD).
   Völker mit eigener Volksregel (Hain, Moorbrut, neutrale Heere) melden sich später über regVolk an (19-volk.js). */
const FAC = {},
  FK = [],
  /* Disziplin des Volkes: Zuschlag für alle seine Regimenter (dis im Paket; setDens) */
  FDIS = {},
  /* Text zu den Element-Steinen in der Volkswahl – bei allen Völkern gleich (Stand 0.25.1: Magie-Reiter, Stufe 3) */
  FACEL =
    'Element-Steine braucht jede Stufe-3-Einheit, die Schmiede setzt sie in die freien Plätze eines Gegenstands, und die Magie macht aus Arkan und Element-Steinen Spruchrollen und Bannsteine für die Magier des Heeres – bei allen Völkern gleich. Was genau entsteht, zeigt erst der Versuch.';
let U = {};
const RECF = {},
  /* Grundeinheiten: [Volk, Kürzel, Name, Rezept] */
  UBASE = [],
  /* Kombinationen: [Eltern A, Eltern B, Kürzel, Name, eigene Fähigkeit, Symbol] – Stufe 2 und Stufe 3 */
  HYB = [],
  HYB3 = [],
  COMBO = {},
  ckey = (a, b) => [a, b].sort().join('+'),
  /* Waffen der Einzelmodelle (nur Darstellung): im Paket festgelegt (waffe), sonst erben Kombinationen vom passenden
     Elternteil. Arten: sword axe hammer spear sspear pike lance jav bow xbow gun sling staff torch banner shield;
     '' = keine (Tiere, Gerät, Wesen) */
  WPN = {},
  /* Elementarwesen: Element(e) [+ Stufe] → Kürzel */
  CREC = {},
  /* Abstand je Einheit, wo die Klasse nicht passt (abstand im Paket), und Streitwagen (wagen) */
  SPU = {},
  WAGON = [],
  /* Horden: Mannstärke bei gleichbleibenden LP */
  HORDE = {},
  /* Feste Formation je Einheit (fm im Paket); fehlt sie, folgt sie aus den Fähigkeiten (fmOf) */
  FMX = {},
  /* Kritische Treffer: diese Einheiten haben ihre Fähigkeit (drop) gegen „Krit“ getauscht – Chance auf doppelten
     Schaden (CRITM in 21-combat.js) */
  CRITU = {},
  /* Rolle je Einheit (18-roles.js) */
  ROLE = {},
  /* seltene Einheiten (18-rare.js): Kürzel → Art, Name, Vorlage, entsteht aus, Änderung, Text, Icon, Beschreibung;
     Grundeinheit → mögliche seltene Einheiten; Beiname für die geheimen Abarten (19-rare-combo.js) */
  RARE = {},
  RSRC = {},
  RCN = {},
  /* Wappenbild je Einheit, wo es im Paket steht (bild; 40-icons.js trägt es in UICO ein) */
  UBILD = {};
/* legt eine Einheit aus ihrer Paketzeile an: Aufbau abnehmen und in die Tabellen eintragen, der Rest ist ihr Wertesatz */
function uAnlegen(c, Z, ph) {
  const { r, role, fm, horde, krit, waffe, eigen, bild, gabe, beiname, abstand, wagen, ...u } = Z;
  U[c] = u;
  if (r) RECF[u.fac][rkey(r[0], r[1])] = c;
  if (ph === 'grund') UBASE.push([u.fac, c, u.n, r || '']);
  if (u.par && !u.rare) {
    COMBO[ckey(u.par[0], u.par[1])] = c;
    (u.tier === 3 ? HYB3 : HYB).push([u.par[0], u.par[1], c, u.n, eigen || {}, u.icon]);
  }
  if (u.cre) CREC[u.el + (u.el.length > 1 ? '' : u.tier)] = c;
  if (role) ROLE[c] = role;
  if (fm) FMX[c] = fm;
  if (horde) HORDE[c] = horde;
  if (krit) CRITU[c] = krit;
  if (waffe !== undefined) WPN[c] = waffe;
  if (abstand) SPU[c] = abstand;
  if (wagen) WAGON.push(c);
  if (bild && !gabe) UBILD[c] = bild;
  if (gabe) {
    const { base, src, ...x } = gabe;
    RARE[c] = { k: u.rkind, n: u.n, base, src: src || u.src, ...x, ab: u.ab, ic: bild, dx: u.dx };
    u.src.forEach(t => (RSRC[t] = [...(RSRC[t] || []), c]));
    if (beiname) RCN[c] = beiname;
  }
}
for (const f in UPAKET)
  if (UPAKET[f].volk) {
    const { dis, ...V } = UPAKET[f].volk;
    FAC[f] = { ...V, el: FACEL };
    FDIS[f] = dis || 0;
    FK.push(f);
    RECF[f] = {};
  }
for (const ph of UPHASE) for (const f in UPAKET) for (const c in UPAKET[f][ph] || {}) uAnlegen(c, UPAKET[f][ph][c], ph);
const WRNG = { bow: 1, xbow: 1, gun: 1, jav: 1, sling: 1, staff: 1, torch: 1 };
function wpnOf(t) {
  const u = U[t];
  if (!u) return '';
  if (u.wp !== undefined) return u.wp;
  let w = '';
  if (t in WPN) w = WPN[t];
  else if (u.par && !u.cre) {
    const ws = u.par.map(wpnOf).filter(Boolean);
    w = (u.rng ? ws.find(x => WRNG[x]) : ws.find(x => !WRNG[x])) || ws[0] || '';
  }
  return (u.wp = w);
}
/* Körperform der Einzelmodelle (nur Darstellung): aus Klasse und Symbol, Tiere mit Waffe sind beritten */
function bodyOf(t) {
  const u = U[t];
  if (!u) return 'inf';
  if (u.bd) return u.bd;
  const c = String(u.cls || 'foot').replace(/W$/, ''),
    s = String(u.sym || u.icon || '');
  let b = 'inf';
  if (c === 'siege') b = /cannon/.test(s) ? 'cannon' : /crossbow/.test(s) ? 'balli' : 'cata';
  else if (c === 'cav') b = 'cav';
  else if (c === 'beast') b = wpnOf(t) ? 'cav' : 'beast';
  else if (c === 'giant') b = 'giant';
  else if (c === 'fly') b = 'fly';
  else if (c === 'heavy') b = 'hvy';
  return (u.bd = b);
}
const comboOf = (a, b) => {
  const A = U[a.t],
    B = U[b.t];
  if (A.king || B.king) return null;
  if (A.cre || B.cre)
    return A.cre && B.cre && a.el.length === 1 && b.el.length === 1 && a.el !== b.el
      ? CREC[mix(a.el, b.el)]
      : null;
  return COMBO[ckey(a.t, b.t)] || null;
};
/* Symbol einer Einheit: eigenes Wappenbild (ux-…, siehe Einheiten-Icons); Kombi-Wappen mit zwei Bildern gibt es nicht mehr */
const baseOf = t =>
    typeof UICO !== 'undefined' && UICO[t]
      ? (uIconsInit(), 'ux-' + t)
      : U[t].par
        ? baseOf(U[t].par[0])
        : U[t].ic
          ? 'ic-c' + U[t].ic
          : U[t].sym || 'ic-' + t,
  badgeOf = () => null;
const uname = t => U[t].n;
/* Einheit im Satz (kern/basis/02-sprache.js). Mehrzahl: das Regiment hat mehrere Mann und der Kern des Namens ist
   kein Einzahl-Wort („Axtbrüder“ ja, „Burgwache“ nein); Einzahl-Namen bekommen, wo das Geschlecht bekannt ist, den
   Artikel. prU('zu', t) → „zu Axtbrüdern“, „zur Burgwache“, „zum Großen Ritterorden“; prU('auf', t, 'a') → Ziel */
const uPl = t => {
    const T = U[t];
    if (!T || !T.n || (T.tr || 0) <= 1) return false;
    const P = sprTeile(T.n, 1),
      k = P.kern.split(' ').pop();
    if (P.art || SPR.einz.test(k) || sprGeschl(T.n)) return false;
    return /(e|er|en|ern|eln|s)$/.test(k);
  },
  uOpt = (t, fall, def) => ({ fall, def, pl: uPl(t), g: uPl(t) ? '' : sprGeschl(U[t] ? U[t].n : '') }),
  /* Form im Fall; def = ein bestimmtes Regiment („die Axtbrüder“, „der Burgwache“, „des Uralten“) */
  uFall = (t, fall, def) => (U[t] ? sprForm(uname(t), fall, { ...uOpt(t, fall, def), ding: 1 }) : t),
  prU = (p, t, fall, def) => (U[t] ? prDing(p, uname(t), uOpt(t, fall, def)) : `${p} ${t}`),
  /* Geschlecht/Zahl einer Einheit ('m', 'f', 'n', 'p'; unbekannt = 'n') – für Fürwörter und Verbformen */
  uGen = t => (U[t] ? sprG(uname(t), { ...uOpt(t), ding: 1 }) || 'n' : 'n'),
  /* dasselbe für einen Einheiten-Namen als Text (Kampfmeldungen kennen nur den Namen); unbekannte Namen wie Personen */
  UNT = {},
  uVonName = n => {
    if (!UNT._) {
      UNT._ = 1;
      for (const t in U) if (U[t].n && !UNT[U[t].n]) UNT[U[t].n] = t;
    }
    return UNT[n] || '';
  },
  /* Regiment nach seinem angezeigten Namen: Einheiten-Name oder eigener Name eines ruhmreichen Regiments (die stehen
     in der Mehrzahl: „Die Schlächter vom Glasmeer“). def = mit Artikel („die Axtbrüder“) */
  uNameFall = (n, fall, def) => (uVonName(n) ? uFall(uVonName(n), fall, def) : sprForm(n, fall, { pl: /^Die /.test(n), def })),
  prUN = (p, n, fall, def) => prForm(p, uNameFall(n, prFall(p, fall), def)),
  /* Einheit als Satzgegenstand und ihr Verb: uSubj(t) → „Die Axtbrüder“, „Die Burgwache“; uV(t, 'flieht') → „fliehen“/
     „flieht“; uSatz(t, 'flieht') → „Die Axtbrüder fliehen“. Die N-Formen nehmen den Namen statt des Kürzels. */
  uSubj = t => gross(uFall(t, 'n', 1)),
  uV = (t, v) => sprVerb(v, uPl(t)),
  uSatz = (t, v) => `${uSubj(t)} ${uV(t, v)}`,
  uNPl = n => (uVonName(n) ? uPl(uVonName(n)) : /^Die /.test(n) && /(er|en|n|s)$/.test(n)),
  uNSubj = n => gross(uNameFall(n, 'n', 1)),
  uNV = (n, v) => sprVerb(v, uNPl(n)),
  uNSatz = (n, v) => `${uNSubj(n)} ${uNV(n, v)}`,
  /* „seine/ihre“ zur Einheit */
  uSein = t => sprSein(uGen(t));
const CL = {
  foot: { n: 'Fußvolk', wd: 0.8, fo: 0.7, sw: 0.6, r: 2.6 },
  heavy: { n: 'Schweres Fußvolk', wd: 0.6, fo: 0.6, sw: 0.45, r: 2.9 },
  cav: { n: 'Reiterei', wd: 1.1, fo: 0.45, sw: 0.4, r: 3 },
  siege: { n: 'Kriegsgerät', wd: 0.4, fo: 0.4, sw: 0.3, r: 3 },
  beast: { n: 'Tier', wd: 0.9, fo: 0.85, sw: 0.7, r: 2.6 },
  giant: { n: 'Koloss', wd: 1.6, fo: 0.7, sw: 0.6, r: 3.5 },
  fly: { n: 'Flieger', wd: 99, fo: 1, sw: 1, r: 2.6 },
  camp: { n: 'Lager', wd: 0, fo: 0, sw: 0, r: 5 }
};
const CLP = ['cav', 'beast', 'heavy', 'foot', 'siege'];
/* Munition je Schlacht: Geschütze 8, Büchsen/Kanonen (Schuss) 10, Plänkler 10, Bogen/Armbrust 15 */
const ammoB = B =>
    !B || B.king || !(B.rng || B.line) ? 0 : B.cls === 'siege' ? 18 : B.line ? 20 : B.skir ? 20 : 28,
  /* wer nur im Anmarsch feuert (Rolle, 18-roles.js), hat wenige Schüsse; Flieger behalten ihre volle Munition */
  ammoOf = t => (fireMode(t) === 'approach' && ROLE[t] !== 'flieger' ? Math.min(APF.am, ammoB(U[t])) : ammoB(U[t]));
/* Fernkämpfer (bleibt hinten, weicht dem Nahkampf aus)? Mit Rolle (18-roles.js) entscheidet die Rolle,
   sonst die Eigenschaften: Reichweite, Schuss, Heilung, Hagel */
const isRanged = t => {
  const B = U[t];
  if (!B) return false;
  if (B.king) return true;
  if (ROLE[t]) return rangedByRole(t, B);
  return !!(B.rng || B.line || B.heal || B.hail);
};
const SPC = {
    foot: [1.4, 1.2],
    heavy: [1.45, 1.3],
    cav: [1.9, 3.4] /* tief genug für Pferde in echter Länge */,
    siege: [3.6, 3.6],
    beast: [1.6, 1.5],
    giant: [3, 3],
    fly: [1.9, 1.9],
    camp: [1, 1]
  };
/* Sonderfähigkeiten (keine reinen Wertboni) – für die Regeln: was eine Kombination über ihre Eltern hinaus kann */
const SPF = ['skir', 'fear', 'unbr', 'banner', 'warcry', 'berserk', 'dig', 'impact', 'stealth', 'snipe'];
/* Dichte: wie fest ein Regiment steht (Verteidigung) bzw. wie viel Wucht es hat (Angriff);
   Disziplin: wie geübt es manövriert. Auch für später ergänzte Einheiten (18-roles.js). */
function setDens(T) {
  let d = { foot: 2, heavy: 4, cav: 3, beast: 3, giant: 5, siege: 1, fly: 2 }[T.cls] || 2;
  if (T.rhalf || T.pike || T.ward || T.dig) d++;
  if (T.arm >= 3) d++;
  if (T.cls === 'cav' && T.arm >= 2) d += 2;
  if (T.skir || T.swarm) d--;
  T.den = Math.max(1, Math.min(6, d));
  /* Disziplin: wie geübt ein Regiment manövriert (Schwenken, Umformen) */
  let ds = { foot: 4, heavy: 6, cav: 5, beast: 2, giant: 3, siege: 3, fly: 6 }[T.cls] || 4;
  if (T.cls === 'cav' && T.arm >= 2) ds++;
  if (T.skir) ds += 2;
  if (T.swarm) ds--;
  if (T.meta && T.meta.includes('drill')) ds++;
  ds += (T.tier || 1) - 1 + (FDIS[T.fac] || 0);
  T.dis = T.cre ? 8 : Math.max(1, Math.min(10, ds));
}
const isSingle = t => U[t].tr <= 2 && !U[t].king,
  /* Sterne aus der Erfahrungsstufe u.s (1 = noch ohne Stern; 31-erfahrung.js) */
  STMAX = 4 /* höchste Stufe u.s = ★★★ */,
  sternN = s => Math.max(0, (s || 1) - 1),
  sternTxt = s => '★'.repeat(sternN(s)),
  troopsOf = u => (U[u.t].king || isSingle(u.t) ? 1 : Math.max(1, Math.round(U[u.t].tr * MULT[u.s])));
/* fmax = höchstens so viele Mann nebeneinander (Marschkolonne: 4) */
/* Feste Formation aus dem Profil: FMX legt sie ausdrücklich fest, sonst folgt sie aus den Fähigkeiten */
function fmOf(t) {
  const T = U[t];
  if (!T || T.king || T.cre || isSingle(t)) return '';
  /* Leichte Reiterei bewegt sich wie eine Horde – lockere Masse, ohne Marschkolonne und Umformen (Florens, 10.12.:
     „leichte reiter verhalten sich ab jetzt wie horden“ – nur Formation/Bewegung, Taktik bleibt; alle mit dieser Rolle) */
  if (typeof ROLE !== 'undefined' && ROLE[t] === 'leicht') return 'horde';
  if (FMX[t]) return FMX[t];
  if (HORDE[t] || T.swarm) return 'horde';
  if (T.skir) return 'skirm';
  if (T.cls === 'cav' && !WAGON.includes(t) && !T.pike && (T.arm || 0) >= 2 && T.charge) return 'wedge';
  if (T.pike && T.ward && T.cls !== 'cav') return 'square';
  if (T.ward && T.cls === 'heavy') return 'tight';
  return 'line';
}
/* Reihen eines Keils: 1, 2, 3 … Mann, das letzte Glied füllt auf */
function wedgeRows(n) {
  const rows = [];
  let left = n,
    r = 1;
  while (left > 0) {
    const k = Math.min(r, left);
    rows.push(k);
    left -= k;
    r++;
  }
  return rows;
}
/* Karree: Seitenlänge, bei der zwei Ringe (bzw. einer bei kleinen Haufen) alle Mann fassen */
const sqSide = n => (n < 12 ? Math.max(2, Math.ceil((n + 4) / 4)) : Math.max(4, Math.ceil((n + 16) / 8)));
/* Plätze der Ringe eines Karrees, außen zuerst, vorn beginnend (Zellkoordinaten 0…k-1) */
function sqSlots(k) {
  const out = [];
  for (let ring = 0; ring * 2 < k; ring++) {
    const a = ring,
      b = k - 1 - ring;
    if (a === b) {
      out.push([a, a]);
      break;
    }
    for (let c = a; c <= b; c++) out.push([c, a]);
    for (let r = a + 1; r <= b; r++) out.push([b, r]);
    for (let c = b - 1; c >= a; c--) out.push([c, b]);
    for (let r = b - 1; r > a; r--) out.push([a, r]);
  }
  return out;
}
const SKSP = 1.5; /* Abstand der Plänkler */
/* Abstandsfaktor einer Formation: Plänkler locker, Reiter-Plänkler nur wenig (sonst nehmen sie zu viel Raum ein) */
const skSp = (t, fm) => (fm === 'skirm' ? (U[t].cls === 'cav' || U[t].cls === 'beast' ? 1.2 : SKSP) : 1);
const WDSP = 0.6; /* Keil: Reiter versetzt, dicht hintereinander */
/* Leichte Reiterei als Pulk statt in zwei langen Gliedern (Florens, 11.12., 22:29: „Leichte Reiterei nicht als Reihe,
   sondern als pulk“): Front so breit, dass der Haufen etwa so breit wie tief ist (× PULK.breit), Figuren versetzt
   und stark gestreut (48-gfx-units.js, pulkVon). PULK.on = 0 → zwei Glieder wie bisher. */
const PULK = { on: 1, breit: 1.2, jit: 2.6 };
const pulkVon = t => PULK.on && typeof ROLE !== 'undefined' && ROLE[t] === 'leicht' && fmOf(t) === 'horde';
function formOf(t, n, fmax) {
  const T = U[t];
  if (T.king) return { w: 12, d: 8, f: 1, rk: 1, fm: '' };
  if (isSingle(t)) {
    const r = CL[T.cls].r;
    return { w: 2 * r, d: 2 * r, f: 1, rk: 1, fm: '' };
  }
  const [sx, sy] = SPU[t] || SPC[T.cls],
    col = fmax && fmax < 16,
    fm = col ? 'line' : fmOf(t);
  if (fm === 'wedge') {
    const rows = wedgeRows(n),
      f = Math.max(...rows);
    return { w: Math.max(sx * f, 2.4), d: Math.max(sy * WDSP * rows.length, 2), f, rk: rows.length, fm };
  }
  if (fm === 'square' && n >= 6) {
    const k = sqSide(n);
    return { w: sx * k, d: sy * k, f: k, rk: k, fm };
  }
  const sp = skSp(t, fm);
  let rk = Math.min(T.rk + (fm === 'skirm' ? 1 : 0), n),
    f = Math.ceil(n / rk);
  if (!col && pulkVon(t)) {
    f = Math.max(1, Math.ceil(Math.sqrt((n * sy * PULK.breit) / sx)));
    rk = Math.ceil(n / f);
  }
  const fx = fmax || 16;
  while (f > fx) {
    rk++;
    f = Math.ceil(n / rk);
  }
  return { w: Math.max(sx * sp * f, 2.4), d: Math.max(sy * sp * rk, 2), f, rk, fm: fm === 'square' ? 'line' : fm };
}
/* Platz des i-ten Mannes in Zellen (Mitte der Zelle; x 0…f, y 0…rk, vorn ist y = 0) */
/* j-ter Platz von len in gestreuter, aber fester Reihenfolge (Schrittweite teilerfremd zu len) */
function spread(j, len) {
  if (len < 3) return j % len;
  let st = Math.max(1, Math.round(len * 0.382));
  const gcd = (x, y) => (y ? gcd(y, x % y) : x);
  while (gcd(st, len) !== 1) st++;
  return (j * st) % len;
}
/* Raster eines Regiments für n Figuren: Front f, Glieder rk, Zelle cw × chh (Keil und Karree mit fester Form) */
function fmGrid(o, n) {
  const sh = o.fm === 'wedge' || o.fm === 'square',
    f = sh ? Math.max(1, o.f) : Math.max(1, Math.min(o.f, n)),
    rk = sh ? Math.max(1, o.rk) : Math.max(1, Math.ceil(n / f));
  return { f, rk, cw: o.w / f, chh: o.d / Math.max(rk, 1) };
}
/* große Figuren: Reiter, Tiere, Geschütze, Riesen */
const bigCls = cls => cls === 'cav' || cls === 'beast' || cls === 'siege' || cls === 'giant';
function fmSlot(fm, i, n, f, rk) {
  if (fm === 'wedge') {
    const rows = wedgeRows(n);
    let r = 0,
      s0 = 0;
    while (r < rows.length - 1 && i >= s0 + rows[r]) s0 += rows[r++];
    const c = i - s0;
    return [c + 0.5 + (f - rows[r]) / 2, r + 0.5];
  }
  if (fm === 'square') {
    /* außen zuerst; innerhalb eines Rings in fester, gestreuter Reihenfolge – fällt ein Mann, bleiben die
       anderen stehen, und ein unvollständiger Ring hat keine offene Seite */
    const S = sqSlots(f),
      o = Math.max(1, 4 * f - 4),
      ring = i < o ? 0 : 1,
      a = ring ? o : 0,
      len = ring ? Math.max(1, S.length - o) : o,
      p = S[a + spread(i - a, len)] || [f / 2, f / 2];
    return [p[0] + 0.5, p[1] + 0.5];
  }
  const rkN = Math.max(1, Math.ceil(n / f)),
    r = Math.floor(i / f),
    inRow = r === rkN - 1 ? n - r * f : f,
    c = i % f;
  return [c + 0.5 + (f - inRow) / 2, r + 0.5];
}
const curTroops = u => troopsOf(u),
  uForm = u => formOf(u.t, curTroops(u));
/* Namen der Krit-Einheiten für die Regeln, nach Völkern geordnet */
const CRITL = () =>
  Object.keys(CRITU)
    .filter(t => U[t])
    .sort((a, b) => FK.indexOf(U[a].fac) - FK.indexOf(U[b].fac))
    .map(t => U[t].n)
    .join(', ');
