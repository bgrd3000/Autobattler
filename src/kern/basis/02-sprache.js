/* Autobattler · Sprache: Namen im richtigen Fall hinter Präpositionen (Florens, 6.12.: „Im gesamten Spiel muss auf
   Präpositionen geachtet werden. Gerade bei generiertem Inhalt.“) Doc: claude/sprache-praepositionen.md
   Regel für alle Module: Hinter einer Präposition wird nie ein Name roh eingesetzt („zu ${name}“), sondern über
     prDing(p, name, opt)   Dinge und Gruppen: Einheiten, Orte, Völker, Gegenstände („zur Königlichen Leibwache“,
                            „mit Axtbrüdern“, „vom Welkenden Hain“, „gegen den Uralten“)
     prName(p, name, fall)  Personen und Heeresnamen: nur ein Artikel am Anfang wird gebeugt („von dem Iltis“ → „vom
                            Iltis“, „gegen Grubnak Bluthand“)
     prU(p, t, fall)        Einheit nach Kürzel (11-units.js), kartVon/kartBei für Karten (20-kartennamen.js)
   Der Fall folgt der Präposition (SPR.fall); bei in/an/auf/über/unter/vor/hinter/neben muss er angegeben werden
   ('d' wo, 'a' wohin/Ziel). Was sich nicht ableiten lässt, meldet der Inhalt mit regForm({ Name: { d, a } }) an.
   tools/sprache.js und tests/t_sprache.js finden jede Stelle, die das umgeht. */
const SPR = {
  form: {},
  fall: { von: 'd', bei: 'd', mit: 'd', zu: 'd', aus: 'd', nach: 'd', seit: 'd', gegen: 'a', für: 'a', ohne: 'a', um: 'a', durch: 'a' },
  kurz: { 'von dem': 'vom', 'bei dem': 'beim', 'zu dem': 'zum', 'zu der': 'zur', 'in dem': 'im', 'an dem': 'am', 'in das': 'ins', 'an das': 'ans' },
  /* hier endet der Kern eines Namens: „Bestienkönig des Jarls“, „Die Hütte der Kräuterhexe“, „Grimmzahn, der Trollkönig“ */
  teil: / (?:des|der|dem|den|mit|auf|aus|im|in|am|an|von|vom|zu|zum|zur|nach|ohne) |, /,
  /* Einzahl-Wörter auf -e/-er, die im Dativ kein -n bekommen (weiblich bzw. Einzahl) */
  einz: /(donner|ager|mander|reihe|walze|horde|garde|wache|wacht|wolke|schleuder|kröte|glocke|schlange|hose|mauer|kavallerie|kanonade|kolonne|kompanie|standarte|kanone|büchse|hexe|eiche|mutter|königin|priesterin|weberin|harfe|laterne|hütte|kaserne|schmiede|quelle|höhle|brücke|kapelle|halle|grube|mühle)$/i,
  /* hauptwörtlich gebrauchte Eigenschaftswörter als Kern („Der Uralte“ → „dem Uralten“) */
  /* Geschlecht eines Einzahl-Worts nach seiner Endung (für den Artikel); ohne Treffer bleibt der Name ohne Artikel */
  geschl: [
    ['m', /(könig|fürst|geist|golem|koloss|riese|drache|wall|baum|schwarm|sturm|zug|haufen|konvent|heerbann|orden|park|donner|skorpion|onager|bock|hund|vogel|wirbel|nebel|kaplan|schamane|phönix|salamander|mahr|schatten|ling|hirsch|schrat|hain|ausbruch|thron|uralte|wagen|karren|mörser|gigant|beschwörer|rufer|seher)$/i],
    ['f', /(garde|wache|wacht|schar|horde|mauer|reihe|walze|flut|jagd|hatz|wolke|kröte|schlange|glocke|schleuder|kanone|büchse|orgel|kolonne|kompanie|standarte|kavallerie|kanonade|schwadron|armbrust|hexe|königin|priesterin|weberin|hose|hydra|eiche|festung|wiederkehr|mutter)$/i],
    ['n', /(karree|regiment|katapult|geschütz|falkonett|rudel|lager|elementar)$/i]
  ],
  /* schwache männliche Wörter: Einzahl bekommt in Dativ und Akkusativ -n/-en („dem Hügelriesen“, „den Krähenfürsten“) */
  schwach: /(ant|riese|drache|schamane|fürst|bote|held|graf|prinz|bär|narr|herr|recke|hirte)$/i,
  subAdj: /^(Uralte|Gehängte|Namenlose|Eidgeschworene|Fahnenflüchtige|Abtrünnige|Verlorene|Vergessene|Verdammte|Alte|Schweigende)$/
};
function regForm(T) {
  Object.assign(SPR.form, T);
}
const sprAdj = w => /^[A-Za-zÄÖÜäöüß]+(e|er|es|en)$/.test(w),
  /* schwache Beugung: -e/-er/-es/-en → -en */
  sprEn = w => w.replace(/(en|er|es|e)$/, 'en'),
  sprN = w => (/[ns]$/.test(w) ? w : w + 'n');
/* Name zerlegen: Artikel, Eigenschaftswörter, Kern, Rest */
function sprTeile(name, ding) {
  const m = SPR.teil.exec(name),
    kopf = m ? name.slice(0, m.index) : name,
    rest = m ? name.slice(m.index) : '',
    T = kopf.split(' ');
  let art = '';
  if (/^(Der|Die|Das)$/.test(T[0]) && T.length > 1) art = T.shift();
  const adj = [];
  /* Eigenschaftswörter vor dem Kern: mit Artikel jedes passende Wort; ohne Artikel nur bei Dingen und nur mit
     starker Endung im ersten Wort („Welkender Hain“, „Große Horde“) – Personen („Bruder Anselm“) bleiben ganz */
  while (T.length > 1 && sprAdj(T[0]) && (art ? /^[A-ZÄÖÜa-zäöü]/.test(T[1]) : ding && /^[A-ZÄÖÜ]/.test(T[0]) && /^[A-ZÄÖÜ]/.test(T[1])) && (art ? /e$/.test(T[0]) || /en$/.test(T[0]) : /(er|es|e)$/.test(T[0]))) adj.push(T.shift());
  return { art, adj, kern: T.join(' '), rest };
}
/* Fall-Form eines Namens. fall: 'n' Nominativ, 'g' Genitiv, 'd' Dativ, 'a' Akkusativ.
   opt.ding  Dinge/Gruppen (sonst Person: nur ein Artikel am Anfang wird gebeugt)
   opt.pl    Mehrzahl          opt.g  Geschlecht eines Einzahl-Worts ohne Artikel ('m', 'f', 'n')
   opt.def   bestimmt: auch die Mehrzahl bekommt den Artikel („den Axtbrüdern“ statt „Axtbrüdern“)
   Im Nominativ kommt nur mit opt.def ein Artikel dazu („die Axtbrüder“, „der Große Ritterorden“); sonst bleibt der Name. */
const SPRART = {
  m: { n: 'der', g: 'des', d: 'dem', a: 'den' },
  f: { n: 'die', g: 'der', d: 'der', a: 'die' },
  n: { n: 'das', g: 'des', d: 'dem', a: 'das' },
  p: { n: 'die', g: 'der', d: 'den', a: 'die' }
};
function sprForm(name, fall, opt) {
  opt = opt || {};
  name = String(name == null ? '' : name);
  const F = SPR.form[name];
  if (F && F[fall + (opt.def ? 'b' : '')]) return F[fall + (opt.def ? 'b' : '')];
  if (F && F[fall]) return F[fall];
  if (!/^[ngda]$/.test(fall) || (fall === 'n' && !opt.def)) return name;
  const P = sprTeile(name, opt.ding),
    w = P.kern.split(' '),
    letzt = w[w.length - 1],
    kopf = x => w.slice(0, -1).concat(x).join(' ');
  /* Geschlecht/Zahl aus Artikel, starker Endung oder Angabe */
  let g = '';
  if (P.art) g = P.art === 'Der' ? 'm' : P.art === 'Das' ? 'n' : opt.pl ? 'p' : 'f';
  else if (P.adj.length) g = opt.pl ? 'p' : /er$/.test(P.adj[0]) ? 'm' : /es$/.test(P.adj[0]) ? 'n' : 'f';
  else if (opt.pl) g = 'p';
  else if (opt.g) g = opt.g;
  if (!g) return name;
  const mitArt = !!P.art || g !== 'p' || !!opt.def,
    sub = SPR.subAdj.test(letzt),
    schwach = g === 'm' && SPR.schwach.test(letzt);
  /* Eigenschaftswörter: mit Artikel schwach (-e im Nominativ Einzahl und Akkusativ weiblich/sächlich, sonst -en),
     ohne Artikel (nur Mehrzahl) stark (-e, Dativ -en, Genitiv -er) */
  const stamm = x => x.replace(/(en|er|es|e)$/, ''),
    e = (fall === 'n' && g !== 'p') || (fall === 'a' && (g === 'f' || g === 'n')),
    endung = mitArt ? (e ? 'e' : 'en') : fall === 'd' ? 'en' : fall === 'g' ? 'er' : 'e',
    adj = P.adj.map(x => stamm(x) + endung);
  /* Kern */
  let kern = P.kern;
  if (sub) kern = kopf(stamm(letzt) + endung);
  else if (g === 'p') kern = fall === 'd' ? kopf(sprN(letzt)) : P.kern;
  else if (schwach && fall !== 'n') kern = kopf(/e$/.test(letzt) ? letzt + 'n' : letzt + 'en');
  else if (fall === 'g' && (g === 'm' || g === 'n')) kern = kopf(/x$/.test(letzt) ? letzt : /(s|ß|z)$/.test(letzt) ? letzt + 'es' : letzt + 's');
  return [mitArt ? SPRART[g][fall] : '', ...adj, kern].filter(Boolean).join(' ') + P.rest;
}
/* Geschlecht/Zahl, wie sprForm es bestimmt: 'm', 'f', 'n', 'p' oder '' */
function sprG(name, opt) {
  opt = opt || {};
  const P = sprTeile(String(name || ''), opt.ding);
  if (P.art) return P.art === 'Der' ? 'm' : P.art === 'Das' ? 'n' : opt.pl ? 'p' : 'f';
  if (opt.pl) return 'p';
  if (P.adj.length) return /er$/.test(P.adj[0]) ? 'm' : /es$/.test(P.adj[0]) ? 'n' : 'f';
  return opt.g || '';
}
/* Fürwort zu Geschlecht/Zahl: sprEs('f', 'd') → „ihr“ */
const SPRES = { n: { m: 'er', f: 'sie', n: 'es', p: 'sie' }, d: { m: 'ihm', f: 'ihr', n: 'ihm', p: 'ihnen' }, a: { m: 'ihn', f: 'sie', n: 'es', p: 'sie' } },
  sprEs = (g, fall) => SPRES[fall || 'n'][g || 'n'];
/* Verb in der 3. Person: Einzahl → Mehrzahl (Florens, 6.12.: „Auch Verben anpassen.“). sprVerb('verliert', 1) →
   „verlieren“. Unregelmäßige stehen in SPRV (auch mit Vorsilbe: „zerbricht“ → „zerbrechen“), der Rest folgt der Regel.
   Trennbare Verben stehen im Satz getrennt („kehrt … zurück“) – übergeben wird nur das gebeugte Wort. */
const SPRV = {
    ist: 'sind', hat: 'haben', wird: 'werden', kann: 'können', muss: 'müssen', will: 'wollen', darf: 'dürfen', soll: 'sollen', mag: 'mögen', weiß: 'wissen', tut: 'tun',
    bricht: 'brechen', spricht: 'sprechen', sticht: 'stechen', trifft: 'treffen', wirft: 'werfen', stirbt: 'sterben', hilft: 'helfen', gibt: 'geben', nimmt: 'nehmen', tritt: 'treten', sieht: 'sehen', liest: 'lesen', frisst: 'fressen', isst: 'essen', vergisst: 'vergessen', misst: 'messen', gilt: 'gelten', birgt: 'bergen', wirbt: 'werben', schmilzt: 'schmelzen', quillt: 'quellen', flicht: 'flechten', ficht: 'fechten',
    fängt: 'fangen', schlägt: 'schlagen', trägt: 'tragen', gräbt: 'graben', fährt: 'fahren', hält: 'halten', fällt: 'fallen', lässt: 'lassen', wächst: 'wachsen', wäscht: 'waschen', lädt: 'laden', rät: 'raten', brät: 'braten', schläft: 'schlafen', bläst: 'blasen', läuft: 'laufen', säuft: 'saufen', stößt: 'stoßen'
  },
  SPRVOR = /^(ver|zer|er|be|ent|emp|ge|miss|über|unter|durch|um|wider|hinter)$/;
function sprVerb(v, pl) {
  if (!pl || !v) return v;
  if (SPRV[v]) return SPRV[v];
  for (const k in SPRV) if (v.length > k.length && v.endsWith(k) && SPRVOR.test(v.slice(0, -k.length))) return v.slice(0, -k.length) + SPRV[k];
  if (/[^e]iert$/.test(v)) return v.slice(0, -1) + 'en';
  if (/(el|er)t$/.test(v)) return v.slice(0, -1) + 'n';
  if (/[td]et$/.test(v)) return v.slice(0, -2) + 'en';
  if (/t$/.test(v)) return v.slice(0, -1) + 'en';
  return v;
}
/* besitzanzeigendes Fürwort zu Geschlecht/Zahl: sprSein('f') → „ihr“ (Endung hängt der Satz an: sprSein(g) + 'e') */
const sprSein = g => (g === 'f' || g === 'p' ? 'ihr' : 'sein');
/* Satzanfang groß */
const gross = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
/* Präposition + fertige Form, mit Verschmelzung (vom, beim, zum, zur, im, am, ins, ans) */
function prForm(p, form) {
  const m = /^(dem|der|das) (.*)$/.exec(form),
    k = m && SPR.kurz[`${p} ${m[1]}`];
  return k ? `${k} ${m[2]}` : `${p} ${form}`;
}
const prFall = (p, fall) => fall || SPR.fall[p] || 'd',
  prDing = (p, name, opt) => prForm(p, sprForm(name, prFall(p, opt && opt.fall), { ...(opt || {}), ding: 1 })),
  prName = (p, name, fall) => prForm(p, sprForm(name, prFall(p, fall), {}));
/* Geschlecht eines Einzahl-Namens aus seiner Endung ('' = unbekannt) */
const sprGeschl = name => {
  const k = sprTeile(name, 1).kern.split(' ').pop(),
    G = SPR.geschl.find(([, r]) => r.test(k));
  return G ? G[0] : '';
};
