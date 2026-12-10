// Seltene Begebenheiten und Gebäude auf den Schlachtkarten (Florens 10.12., claude/karten-details.md) – nur Bild
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
// Zeichenfläche als Ersatz: zählt Zeichenbefehle
let kdStriche = 0;
const KD_G = new Proxy({}, {
  get: (o, k) => (k in o ? o[k] : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => { kdStriche++; }),
  set: (o, k, v) => ((o[k] = v), true)
});
const KD_CV = { width: GW * 4, height: GH * 4, getContext: () => KD_G };
const KD_BIOS = Object.keys(BIOME).map(k => k || 'gras');

// Anmeldung
chk(BEG.arten.length >= 18, 'mindestens 18 Arten: ' + BEG.arten.length);
chk(new Set(BEG.arten.map(a => a.k)).size === BEG.arten.length, 'Schlüssel eindeutig');
chk(BEG.arten.every(a => a.n && typeof a.start === 'function' && typeof a.schritt === 'function'), 'jede Art hat Name, start, schritt');
chk(BEG.arten.every(a => a.b === '*' || a.b.every(b => KD_BIOS.includes(b))), 'nur bekannte Landschaften');
chk(BEG.arten.every(a => (a.b === '*' ? KD_BIOS : a.b).every(b => { const p = begChance(a, b); return p > 0 && p <= 0.2; })), 'Chance je Schlacht 0 < p ≤ 0,2 (selten)');
const kdJe = KD_BIOS.map(b => [b, BEG.arten.filter(a => begPasst(a, b, 'klar')).length]);
chk(kdJe.every(([, n]) => n >= 2), 'jede Landschaft hat mindestens 2 Begebenheiten: ' + kdJe.map(([b, n]) => b + ' ' + n).join(', '));
chk(['einhorn', 'feen'].every(k => begPasst(BEG.arten.find(a => a.k === k), 'gras', 'klar')), 'Grünland: Einhorn und Feen');

// jede Art einmal ablaufen lassen: zeichnet, endet von selbst, zieht nicht am Spielzufall
LIFE.lo = LIFE.hi = KD_CV;
const KD_R0 = { bio: 'gras', ter: new Uint8Array(GW * GH), dep: new Float32Array(GW * GH) };
LIFE.R = KD_R0;
const kdPts = [];
for (let y = 20; y < GH - 20; y += 4) for (let x = 4; x < GW - 4; x += 4) kdPts.push([x + 0.5, y + 0.5, 0.5]);
LIFE.st = { plain: kdPts, forest: kdPts.filter(([x]) => x < 20), lake: kdPts.filter(([x]) => x > GW - 20) };
const mr = Math.random;
let kdSpiel = 0;
Math.random = () => (kdSpiel++, mr());
const lang = [], stumm = [], fehler = [];
for (const a of BEG.arten) {
  BEG.akt = [];
  kdStriche = 0;
  try {
    if (!begNeu(a, begOrte(KD_R0), 0)) { fehler.push(a.k + ' (kein Platz)'); continue; }
    let n = 0;
    while (BEG.akt.length && n < 6000) { LIFE.t += 0.05; begFrame(0.05); n++; }
    if (BEG.akt.length) lang.push(a.k);
    if (!kdStriche) stumm.push(a.k);
  } catch (e) { fehler.push(a.k + ': ' + e.message); }
}
Math.random = mr;
chk(!fehler.length, 'alle Arten laufen ohne Fehler' + (fehler.length ? ': ' + fehler.join('; ') : ''));
chk(!lang.length, 'jede Art endet nach höchstens 5 Minuten' + (lang.length ? ': ' + lang.join(', ') : ''));
chk(!stumm.length, 'jede Art zeichnet etwas' + (stumm.length ? ': ' + stumm.join(', ') : ''));
chk(kdSpiel === 0, 'kein Zug am Spielzufall (Math.random): ' + kdSpiel);

// Würfeln kdJe Karte: höchstens BEG.max, dieselbe Karte neu gemalt würfelt nicht neu
let max = 0, irgendwas = 0;
for (let k = 0; k < 300; k++) {
  BEG.karte = null;
  begSetup({ bio: KD_BIOS[k % KD_BIOS.length] });
  max = Math.max(max, BEG.akt.length);
  if (BEG.akt.length) irgendwas++;
}
chk(max <= BEG.max, 'höchstens ' + BEG.max + ' je Schlacht');
chk(irgendwas > 60 && irgendwas < 240, 'nicht in jeder Schlacht: in ' + irgendwas + ' von 300');
const vor = BEG.akt;
begSetup({ bio: KD_BIOS[299 % KD_BIOS.length] });
chk(BEG.akt === vor, 'Neumalen derselben Karte behält die Begebenheiten');

// Gebäude: neue Fundstücke liegen auf echten Karten jeder Landschaft
const KD_BAU = ['Wegkapelle', 'Bauernkate mit Garten', 'Ziehbrunnen', 'Turmruine', 'Köhlermeiler', 'Jurte', 'Verschneite Blockhütte', 'Lehmhaus', 'Pfahlhaus', 'Gruft', 'Galgen', 'Götzenstatue', 'Verkohlte Hütte'];
chk(KD_BAU.every(k => FINDS.some(f => f.k === k)), 'alle ' + KD_BAU.length + ' Gebäude angemeldet');
const gesehen = {}, ohne = [];
let zf = '';
for (const b of KD_BIOS) {
  const I = MAPS.map((M, i) => i).filter(i => !MAPS[i].site && (bioOf(i) || 'gras') === b).slice(0, 6);
  let n = 0;
  for (const i of I) {
    const R = baked(mkMap(i), false);
    for (const o of findList(R)) {
      if (!KD_BAU.includes(o.f.k)) continue;
      n++;
      gesehen[o.f.k] = 1;
      try { findDraw(KD_G, o, 4); } catch (e) { zf = o.f.k + ': ' + e.message; }
    }
  }
  if (!n) ohne.push(b);
}
chk(!ohne.length, 'Gebäude auf den Karten jeder Landschaft' + (ohne.length ? ' – fehlt: ' + ohne.join(', ') : ''));
chk(Object.keys(gesehen).length >= 10, 'mindestens 10 Gebäudearten tauchen auf: ' + Object.keys(gesehen).join(', '));
chk(!zf, 'Gebäude zeichnen ohne Fehler ' + zf);
