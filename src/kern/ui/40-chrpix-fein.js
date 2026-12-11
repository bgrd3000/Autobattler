/* Autobattler · Feinere Porträts (Florens, 10.12.: „portraits etwas feiner“).
   Die Bausteine bleiben im 32er-Raster (40-chrpix-art.js usw.); das zusammengesetzte Bild wird vor Ton und Umriss
   auf das doppelte Raster (64 × 64) verfeinert – wie bei den Kulissen „Feinteile auf halben Einheiten“:
     1. Treppen glätten (Scale2x): schräge Kanten laufen in halben Stufen statt in ganzen Blöcken.
     2. Linien halbieren: innere Umrisslinien sind nur noch einen feinen Punkt breit.
     3. Feinteile (fein: [[x, y, Zeichen], …] an einem Baustein, im 64er-Raster) – Nieten, Grate, Glanzlichter.
     4. Kanten modellieren (cpxFinish): oben links ein feiner Lichtsaum, unten rechts ein feiner Schatten.
   Abschalten: CPX_FEIN.an = false (dann wieder 32 × 32 wie vorher). Feinheit: CPX_FEIN unten. */
/* n: Kantenlänge des fertigen Bildes (64 = ganz fein, 48 = Mittelweg: im 64er-Raster gemalt, dann verkleinert);
   duenn: innere Linien halbieren; dither: Körnung der Hautstufen; kanten: Lichtsaum und Schatten an den Kanten */
/* Mittelweg (Florens, 10.12., 22:02: „mittelweg finden. die zu feine pixelgrafik funktioniert auch nicht.“): 48 */
const CPX_FEIN = { an: true, f: 2, n: 48, duenn: false, dither: 0.1, kanten: true, licht: 1.14, schatten: 0.8 };
const CPX_UMR = '#120c0c';
/* Kantenlänge des fertigen Bildes */
const cpxN = () => (CPX_FEIN.an ? CPX_FEIN.n : CPX.n);

/* 32er-Raster a (mit Farbrollen a.rolle) → 64er-Raster (Scale2x) */
function cpxHoch(a) {
  const N = CPX.n,
    M = N * 2,
    R = a.rolle || [],
    ix = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x),
    col = i => (i < 0 ? null : a[i]),
    b = new Array(M * M).fill(null),
    br = new Array(M * M).fill(null);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const iP = ix(x, y),
        iA = ix(x, y - 1),
        iB = ix(x + 1, y),
        iC = ix(x - 1, y),
        iD = ix(x, y + 1),
        P = col(iP),
        A = col(iA),
        B = col(iB),
        C = col(iC),
        D = col(iD);
      /* Scale2x; nur Farben innerhalb der Figur glätten – die Kante nach außen bleibt (sonst frisst der Grund am Umriss) */
      const q = [iP, iP, iP, iP];
      if (P && C === A && C && C !== D && A !== B) q[0] = iA;
      if (P && A === B && A && A !== C && B !== D) q[1] = iB;
      if (P && D === C && D && D !== B && C !== A) q[2] = iC;
      if (P && B === D && B && B !== A && D !== C) q[3] = iD;
      const i = y * 2 * M + x * 2;
      [i, i + 1, i + M, i + M + 1].forEach((j, k) => {
        b[j] = a[q[k]];
        br[j] = R[q[k]] || null;
      });
    }
  b.rolle = br;
  b.kopf = a.kopf;
  return b;
}
/* Innere Umrisse halbieren (b im 64er-Raster, mit b.rolle) */
function cpxDuenn(b) {
  const M = Math.round(Math.sqrt(b.length)),
    br = b.rolle || [];
  /* doppelte Linien: ein Umrisspunkt, dessen eine Seite Farbe und die Gegenseite wieder Umriss ist, nimmt die Farbe an */
  const o = b.slice(),
    orl = br.slice(),
    bt = (x, y) => (x < 0 || y < 0 || x >= M || y >= M ? undefined : b[y * M + x]),
    farbig = c => !!c && c !== CPX_UMR;
  for (let y = 0; y < M; y++)
    for (let x = 0; x < M; x++) {
      if (b[y * M + x] !== CPX_UMR) continue;
      const L = bt(x - 1, y),
        R2 = bt(x + 1, y),
        T = bt(x, y - 1),
        U = bt(x, y + 1);
      /* Licht von oben links: die Linie rückt nach unten rechts */
      if (farbig(L) && R2 === CPX_UMR) (o[y * M + x] = L), (orl[y * M + x] = br[y * M + x - 1]);
      else if (farbig(T) && U === CPX_UMR) (o[y * M + x] = T), (orl[y * M + x] = br[(y - 1) * M + x]);
    }
  o.rolle = orl;
  o.teil = b.teil;
  o.unter = b.unter;
  o.kopf = b.kopf;
  return o;
}
const cpxFein = a => (CPX_FEIN.duenn ? cpxDuenn(cpxHoch(a)) : cpxHoch(a));
/* 64er-Raster b auf n × n verkleinern (nächster Punkt; Farbrollen gehen mit) */
function cpxKlein(b, n) {
  const M = Math.round(Math.sqrt(b.length));
  if (n >= M) return b;
  const o = new Array(n * n).fill(null),
    r = new Array(n * n).fill(null),
    t = new Array(n * n).fill(null),
    u = new Array(n * n).fill(null),
    uh = new Array(n * n).fill(null),
    ub = new Array(n * n).fill(null),
    ug = new Array(n * n).fill(null),
    ur = new Array(n * n).fill(null),
    uk = new Array(n * n).fill(null),
    q = i => Math.min(M - 1, Math.floor(((i + 0.5) * M) / n));
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const j = q(y) * M + q(x);
      o[y * n + x] = b[j];
      r[y * n + x] = b.rolle ? b.rolle[j] : null;
      if (b.teil) t[y * n + x] = b.teil[j];
      if (b.unter) u[y * n + x] = b.unter[j];
      if (b.unterH) uh[y * n + x] = b.unterH[j];
      if (b.unterB) ub[y * n + x] = b.unterB[j];
      if (b.unterG) ug[y * n + x] = b.unterG[j];
      if (b.unterR) ur[y * n + x] = b.unterR[j];
      if (b.unterK) uk[y * n + x] = b.unterK[j];
    }
  o.rolle = r;
  if (b.teil) o.teil = t;
  if (b.unter) o.unter = u;
  if (b.unterH) o.unterH = uh;
  if (b.unterB) o.unterB = ub;
  if (b.unterG) o.unterG = ug;
  if (b.unterR) o.unterR = ur;
  if (b.unterK) o.unterK = uk;
  if (b.unterX) {
    o.unterX = {};
    for (const k in b.unterX) {
      const a = (o.unterX[k] = new Array(n * n).fill(null));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[y * n + x] = b.unterX[k][q(y) * M + q(x)];
    }
  }
  o.zier = b.zier;
  o.kopf = b.kopf;
  o.haar = b.haar;
  o.bart = b.bart;
  o.waffe = b.waffe;
  o.rumpf = b.rumpf;
  o.hut = b.hut;
  return o;
}
const cpxFeinAn = () => typeof CPX_FEIN !== 'undefined' && CPX_FEIN.an;
/* Teil k im feinen Raster auf a (64 × 64) schichten (das grobe Teil verdoppelt); a.teil merkt, welches Teil wo liegt */
function cpxPutFein(a, k, K, f, v) {
  const M = CPX.n * 2,
    N = CPX.n,
    s = new Array(N * N).fill(null);
  s.rolle = new Array(N * N).fill(null);
  cpxPut(s, k, K, f, v);
  const h = cpxHoch(s);
  /* unter Kopf und Haar: was dort vorher lag (Haar, Kragen) – für neu gezeichnete Köpfe und Frisuren, die schmaler sind
     als die groben; beim Haar zählt das erste Auflegen (Elfenhaar wird zweimal gelegt) */
  const kopf = k === a.kopf && a.unter,
    uh = (k === a.haar && a.unterH) || (k === a.bart && a.unterB) || (k === a.waffe && a.unterG) || (k === a.rumpf && a.unterR) || (k === a.hut && a.unterK) || (a.zier && a.zier.has(k) && (a.unterX[k] = a.unterX[k] || new Array(M * M).fill(null))) || null,
    haar = !!uh;
  for (let i = 0; i < M * M; i++)
    if (h[i]) {
      if (kopf && a[i]) a.unter[i] = [a[i], a.rolle[i], a.teil[i]];
      if (haar && a[i] && uh[i] === null) uh[i] = [a[i], a.rolle[i], a.teil[i]];
      if (haar && uh[i] === null) uh[i] = 0;
      a[i] = h[i];
      a.rolle[i] = h.rolle[i];
      if (a.teil) a.teil[i] = k;
    }
}
/* Kopf im 48er-Raster neu gezeichnet (f48, tools/portraet/koepfe.py): ersetzt den verkleinerten Kopf überall dort, wo er
   noch zu sehen ist – Haar, Helm, Bart und Kapuze bleiben darüber. Unter Helmen liegen die Augen wie bisher im Schatten. */
/* Frisur im 48er-Raster neu gezeichnet (f48 je Kopfgruppe, tools/portraet/haare.py): ersetzt das verkleinerte Haar.
   Ohne Helm darf sie über Grund, Kopf, Rumpf und Rücken liegen (Bart, Kopfputz, Gesichtszeichen und Gerät bleiben darüber);
   unter Helm, Hut und Kapuze nur dort, wo vorher schon Haar zu sehen war, die Augenzeile im Schatten. Läuft vor cpxKopfFein. */
const CPX_HAAR_GRUPPE = { headElf: 'elf', headElfW: 'elf', headDwarf: 'zw', headDwarfOld: 'zw', headOrc: 'or', headOrcOld: 'or', headGoblin: 'or' };
function cpxHaarFein(b, p, K) {
  const A = p && p.hair && CPX_ART[p.hair],
    n = Math.round(Math.sqrt(b.length)),
    F = A && A.f48 && A.f48[CPX_HAAR_GRUPPE[p.head] || 'mensch'];
  if (!F || n !== 48 || !b.teil) return b;
  const kapuze = p.hat === 'hood' || !!(CPX_ART[p.hat] && CPX_ART[p.hat].kap),
    schwer = cpxDeckt(p.hat),
    dim = { H: 'h', h: 'j' },
    /* unter Helm/Hut erst ab der Stirn (darüber nur, wo schon Haar lag); nie über Kopfbedeckung, Bart, Zeichen, Gerät –
       das Gesicht selbst spart die Frisur aus (haare.py) */
    darf = (t, y) => t === p.hair || ((t == null || t === p.body || t === p.back || t === p.head) && (!schwer || y >= 15)),
    neu = new Array(n * n).fill(undefined);
  /* 24 Zeichen = linke Hälfte (gespiegelt), 48 = volle Breite (Seitenscheitel) */
  F.L.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      neu[(F.y + j) * n + i] = row[i];
      if (row.length < n) neu[(F.y + j) * n + n - 1 - i] = row[i];
    }
  });
  b.haarNeu = true;
  for (let i = 0; i < n * n; i++) {
    let ch = neu[i];
    const t = b.teil[i];
    if (!ch || ch === '.') {
      if (t !== p.hair) continue;
      const u = b.unterH && b.unterH[i];
      b[i] = u ? u[0] : null;
      b.rolle[i] = u ? u[1] : null;
      b.teil[i] = u ? u[2] : null;
      continue;
    }
    if (!darf(t, (i / n) | 0)) continue;
    const y32 = Math.floor(((i / n) | 0) * 32 / n);
    if (schwer && p.shade && y32 >= 9 && y32 <= 14 && dim[ch]) ch = dim[ch];
    const c = cpxCol(ch, K);
    if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = p.hair);
  }
  /* Haar hinter Kopf, Hals und Schultern (lange Frisuren): nur auf freiem Grund, Kopf und Rumpf liegen davor */
  const Hn = F.hinten;
  if (Hn && !kapuze)
    Hn.L.forEach((row, j) => {
      const y = Hn.y + j;
      if (schwer && y < 15) return;
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        for (const i of [y * n + x, y * n + n - 1 - x]) {
          if (b.teil[i] != null && b.teil[i] !== p.back) continue;
          const c = cpxCol(ch, K);
          if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = p.hair);
        }
      }
    });
  if (schwer) cpxHaarUnterHut(b, p, n);
  return b;
}
/* Haar, das über oder seitlich aus Helm und Hut ragt (Florens, 11.12.: „Bei vielen gucken die Haare oben raus“): oberhalb
   der Stirn fällt Haar weg, über dem in derselben Spalte noch Kopfbedeckung liegt oder das in seiner Zeile weiter
   außen liegt als die Kopfbedeckung; darunter kommt zum Vorschein, was vorher dort lag. */
function cpxHaarUnterHut(b, p, n) {
  const hut = i => b.teil[i] === p.hat;
  for (let y = 0; y < 15; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (b.teil[i] !== p.hair) continue;
      let weg = false;
      for (let yy = y + 1; yy < 15 && !weg; yy++) weg = hut(yy * n + x);
      if (!weg) {
        const r = x < n / 2 ? [x + 1, n / 2] : [n / 2, x];
        for (let xx = r[0]; xx < r[1] && !weg; xx++) weg = hut(y * n + xx);
      }
      if (!weg) continue;
      const u = b.unterH && b.unterH[i];
      b[i] = u && u[2] !== p.hair ? u[0] : null;
      b.rolle[i] = u && u[2] !== p.hair ? u[1] : null;
      b.teil[i] = u && u[2] !== p.hair ? u[2] : null;
    }
}
/* Bart im 48er-Raster neu gezeichnet (f48 je Kopfgruppe, tools/portraet/baerte.py): ersetzt den verkleinerten Bart;
   liegt über Kopf, Haar, Rumpf und Grund, unter Maske, Kopfbedeckung, Zeichen und Gerät. Läuft vor cpxKopfFein. */
function cpxBartFein(b, p, K) {
  const A = p && p.beard && CPX_ART[p.beard],
    n = Math.round(Math.sqrt(b.length)),
    F = A && A.f48 && A.f48[/^headDwarf/.test(p.head) ? 'zw' : 'mensch'];
  if (!F || n !== 48 || !b.teil) return b;
  const darf = t => t == null || t === p.beard || t === p.head || t === p.hair || t === p.body || t === p.back,
    neu = new Array(n * n).fill(undefined);
  F.L.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) neu[(F.y + j) * n + i] = neu[(F.y + j) * n + n - 1 - i] = row[i];
  });
  for (let i = 0; i < n * n; i++) {
    const ch = neu[i],
      t = b.teil[i];
    if (!ch || ch === '.') {
      if (t !== p.beard) continue;
      const u = b.unterB && b.unterB[i];
      b[i] = u ? u[0] : null;
      b.rolle[i] = u ? u[1] : null;
      b.teil[i] = u ? u[2] : null;
      continue;
    }
    if (!darf(t)) continue;
    const c = cpxCol(ch, K);
    if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = p.beard);
  }
  return b;
}
/* Helm oder Hut im 48er-Raster neu gezeichnet (f48, volle Zeilen, tools/portraet/huete.py): ersetzt die verkleinerte
   Kopfbedeckung; liegt wie sie über Kopf, Haar, Bart, Maske und Rumpf, unter Zier, Zeichen, Waffe und Edelstein. Wo die
   grobe größer war, kommt zurück, was darunter lag – die folgenden Schritte (Rumpf, Haar, Kopf) malen es dann fein.
   Läuft als Erstes nach cpxKlein. */
function cpxHutFein(b, p, K) {
  const A = p && p.hat && CPX_ART[p.hat],
    n = Math.round(Math.sqrt(b.length)),
    F = A && A.f48;
  if (!F || n !== 48 || !b.teil) return b;
  const vorn = new Set([p.top, p.gear, 'gem', ...(p.x || [])].filter(Boolean)),
    neu = new Array(n * n).fill(undefined);
  F.L.forEach((row, j) => {
    const y = F.y + j;
    if (y >= 0 && y < n) for (let i = 0; i < row.length; i++) neu[y * n + i] = row[i];
  });
  b.hutNeu = true;
  for (let i = 0; i < n * n; i++) {
    const ch = neu[i],
      t = b.teil[i];
    if (!ch || ch === '.') {
      if (t !== p.hat) continue;
      const u = b.unterK && b.unterK[i];
      b[i] = u ? u[0] : null;
      b.rolle[i] = u ? u[1] : null;
      b.teil[i] = u ? u[2] : null;
      continue;
    }
    if (t != null && vorn.has(t)) continue;
    const c = cpxCol(ch, K);
    if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = p.hat);
  }
  return b;
}
/* Schmuck und Aufsatz im 48er-Raster neu gezeichnet (f48, volle Zeilen, tools/portraet/schmuck.py; die Krone als Aufsatz
   aus huete.py): ersetzt den verkleinerten; liegt über allem außer Waffe und Edelstein. Läuft wie cpxHutFein vor den
   anderen feinen Schritten, damit diese wieder malen, was die grobe Zier verdeckt hatte. */
function cpxZierFein(b, p, K) {
  const n = Math.round(Math.sqrt(b.length));
  if (n !== 48 || !b.teil || !p) return b;
  const vorn = new Set([p.gear, 'gem'].filter(Boolean));
  for (const k of [p.top, ...(p.x || [])]) {
    const F = k && CPX_ART[k] && CPX_ART[k].f48;
    if (!F || !F.L || !F.L[0] || F.L[0].length !== n) continue;
    const neu = new Array(n * n).fill(undefined),
      U = b.unterX && b.unterX[k];
    F.L.forEach((row, j) => {
      const y = F.y + j;
      if (y >= 0 && y < n) for (let i = 0; i < row.length; i++) neu[y * n + i] = row[i];
    });
    for (let i = 0; i < n * n; i++) {
      const ch = neu[i],
        t = b.teil[i];
      if (!ch || ch === '.') {
        if (t !== k) continue;
        const u = U && U[i];
        b[i] = u ? u[0] : null;
        b.rolle[i] = u ? u[1] : null;
        b.teil[i] = u ? u[2] : null;
        continue;
      }
      if (t != null && vorn.has(t)) continue;
      const c = cpxCol(ch, K);
      if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = k);
    }
  }
  return b;
}
/* Rumpf im 48er-Raster neu gezeichnet (f48, linke Hälfte gespiegelt, tools/portraet/ruempfe.py): ersetzt den verkleinerten
   Rumpf; liegt nur auf freiem Grund, Umhang hinten, Schild dahinter und dem alten Rumpf – Kopf, Haar, Bart, Zier und Waffe
   bleiben davor. Läuft als Erstes nach cpxKlein; cpxMuster mustert einen so gezeichneten Rumpf nicht noch einmal. */
/* Statur nach dem Kopf (Florens, 11.12.: „Elfen schmal, Zwerge breit, orks muskulös. Menschen normal“) */
const CPX_STATUR = {
  headElf: 'schmal', headElfW: 'schmal', headRat: 'schmal', headGoblin: 'schmal', headSkull: 'schmal',
  headDwarf: 'breit', headDwarfOld: 'breit',
  headOrc: 'musk', headOrcOld: 'musk', headLizard: 'musk'
};
function cpxRumpfFein(b, p, K) {
  const A = p && p.body && CPX_ART[p.body],
    n = Math.round(Math.sqrt(b.length)),
    F0 = A && A.f48,
    st = F0 && F0.statur && F0.statur[CPX_STATUR[p.head]],
    F = st ? { y: F0.y, L: st } : F0;
  if (!F || n !== 48 || !b.teil) return b;
  const schild = p.shield === true ? 'shield' : p.shield,
    hinten = schild && CPX_ART[schild] && !CPX_ART[schild].vorn ? schild : null,
    darf = t => t == null || t === p.body || t === p.back || (hinten && t === hinten),
    neu = new Array(n * n).fill(undefined);
  F.L.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) neu[(F.y + j) * n + i] = neu[(F.y + j) * n + n - 1 - i] = row[i];
  });
  b.rumpfNeu = true;
  for (let i = 0; i < n * n; i++) {
    const ch = neu[i],
      t = b.teil[i];
    if (!ch || ch === '.') {
      if (t !== p.body) continue;
      const u = b.unterR && b.unterR[i];
      b[i] = u ? u[0] : null;
      b.rolle[i] = u ? u[1] : null;
      b.teil[i] = u ? u[2] : null;
      continue;
    }
    if (!darf(t)) continue;
    const c = cpxCol(ch, K);
    if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = p.body);
  }
  return b;
}
/* Waffe im 48er-Raster neu gezeichnet (f48, volle Zeilen, tools/portraet/waffen.py): ersetzt die verkleinerte Waffe;
   liegt wie sie vor allem außer dem Edelstein. Wo die grobe Waffe breiter war, kommt zurück, was darunter lag. */
function cpxWaffeFein(b, p, K) {
  const A = p && p.gear && CPX_ART[p.gear],
    n = Math.round(Math.sqrt(b.length)),
    F = A && A.f48;
  if (!F || n !== 48 || !b.teil) return b;
  const neu = new Array(n * n).fill(undefined);
  F.L.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) neu[(F.y + j) * n + i] = row[i];
  });
  for (let i = 0; i < n * n; i++) {
    const ch = neu[i],
      t = b.teil[i];
    if (!ch || ch === '.') {
      if (t !== p.gear) continue;
      const u = b.unterG && b.unterG[i];
      b[i] = u ? u[0] : null;
      b.rolle[i] = u ? u[1] : null;
      b.teil[i] = u ? u[2] : null;
      continue;
    }
    if (t === 'gem') continue;
    const c = cpxCol(ch, K);
    if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = p.gear);
  }
  return b;
}
/* Stoff und Rüstung mustern (nach cpxModell): Kettenringe, Schuppen, Plattenkanten mit Nieten, Fellstriche,
   Stofffalten am Rumpf; Waffen bekommen an Klingen und Beschlägen eine helle Schneide links und eine dunkle rechts */
const CPX_MUSTER = [
  [/Chain|chainShoulder/, 'kette'],
  [/Scale|See/, 'schuppe'],
  [/Plate|Armor|Brigandine/, 'platte'],
  [/Fur|Hide/, 'fell'],
  [/Robe|Monk|Noble|Tabard|Lands|Mantle|Magier|Rags|Leather/, 'stoff']
];
function cpxMuster(b, p) {
  const M = Math.round(Math.sqrt(b.length)),
    R = b.rolle,
    T = b.teil;
  if (!R || !T || !p) return b;
  const art = (CPX_MUSTER.find(([re]) => re.test(p.body || '')) || [])[1],
    metall = ch => ch === 'M' || ch === 'm' || ch === 'n',
    stoff = ch => ch === 'C' || ch === 'c' || ch === 'd',
    fell = ch => ch === 'L' || ch === 'l' || ch === 'k',
    ton = (i, f) => (b[i] = cpxHex(b[i], f));
  for (let i = 0; i < M * M; i++) {
    if (!b[i] || !R[i]) continue;
    const x = i % M,
      y = (i / M) | 0,
      ch = R[i];
    if (T[i] === p.body && art && !b.rumpfNeu) {
      if (art === 'kette' && metall(ch)) {
        if ((y % 2 === 0 && (x + (y >> 1)) % 2 === 0) || (y % 2 === 1 && (x + (y >> 1)) % 2 === 1)) ton(i, 0.72);
      } else if (art === 'schuppe' && (metall(ch) || stoff(ch))) {
        const r = Math.floor(y / 3),
          u = (x + (r % 2) * 2) % 4;
        if (y % 3 === 2 && u !== 1) ton(i, 0.7);
        else if (y % 3 === 0 && u === 1) ton(i, 1.22);
      } else if (art === 'platte' && metall(ch)) {
        if (y % 5 === 4) ton(i, 0.66);
        else if (y % 5 === 0) ton(i, (x % 4 === 1 ? 1.4 : 1.16));
      } else if (art === 'fell' && fell(ch)) {
        if ((x * 7 + y * 3) % 5 === 0 || (x * 3 + y * 5) % 7 === 0) ton(i, 0.74);
      } else if (art === 'stoff' && stoff(ch)) {
        if ((x + Math.round(Math.sin(y / 4) * 1.2)) % 6 === 0) ton(i, 0.84);
      }
    } else if (T[i] === p.gear && metall(ch)) {
      const l = R[i - 1],
        r = R[i + 1];
      if (!metall(l) && metall(r)) ton(i, 1.32);
      else if (metall(l) && !metall(r)) ton(i, 0.7);
    }
  }
  return b;
}
/* Kopfbedeckungen, unter denen die Ohren verschwinden */
const CPX_OHR_DECKT = /^(helm|hat|hood|furHood|cowl|wimple|turban|cap)/;
/* deckt die Kopfbedeckung Ohren und Haaransatz? (Kapuzen, Helme, Hüte; leicht: 1 = Reif trotz Helm-Namen) */
const cpxDeckt = hat => !!hat && (hat === 'hood' || !!(CPX_ART[hat] && CPX_ART[hat].kap) || (CPX_OHR_DECKT.test(hat) && !(CPX_ART[hat] && CPX_ART[hat].leicht)));
function cpxKopfFein(b, p, K) {
  const A = p && CPX_ART[p.head],
    n = Math.round(Math.sqrt(b.length));
  if (!A || !A.f48 || n !== 48 || !b.teil) return b;
  const F = A.f48,
    dim = { S: 's', s: 'z', w: 'z', I: 's', u: 's' },
    schatten = p.shade && !p.mask,
    neu = new Array(n * n).fill(undefined);
  F.L.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const y = F.y + j;
      neu[y * n + i] = row[i];
      neu[y * n + n - 1 - i] = CPX_DARK[row[i]] || row[i];
    }
  });
  /* über den groben Umriss hinaus (hohe Elfenohren) auf freiem Grund, über dem Haar und über leichtem Kopfputz
     (Reif, Krone, Kopftuch) – nie über Helm, Hut, Kapuze oder Rumpf. Tierköpfe (tools/portraet/tierkoepfe.py):
     F.frei – überall, nicht nur im äußeren Drittel, bis Zeile 36 auch vor dem Rumpf (Kamm, Ohren, breites Maul); F.durch – Ohren ragen durch die Kapuze */
  const kapuze = p.hat === 'hood' || !!(CPX_ART[p.hat] && CPX_ART[p.hat].kap),
    leicht = p.hat && !cpxDeckt(p.hat),
    frei = t => (!kapuze || F.durch) && (t == null || (t === p.hair && !b.haarNeu) || (leicht && t === p.hat) || (kapuze && t === p.hat) || (F.frei && t === p.body)),
    unten = F.frei ? 36 : 24;
  for (let i = 0; i < n * n; i++) {
    if (b.teil[i] !== p.head) {
      const ch = neu[i];
      const x = i % n;
      if (ch && ch !== '.' && frei(b.teil[i]) && (x < n / 3 || x >= n - n / 3 || (F.frei && b.teil[i] !== p.hat)) && (i / n | 0) < unten) {
        const c = cpxCol(ch, K);
        if (c) (b[i] = c), (b.rolle[i] = ch), (b.teil[i] = p.head);
      }
      continue;
    }
    let ch = neu[i];
    if (!ch || ch === '.') {
      let u = b.unter && b.unter[i];
      if (u && b.haarNeu && u[2] === p.hair) u = null;
      b[i] = u ? u[0] : null;
      b.rolle[i] = u ? u[1] : null;
      b.teil[i] = u ? u[2] : null;
      continue;
    }
    const y32 = Math.floor(((i / n) | 0) * 32 / n);
    if (schatten && y32 >= 9 && y32 <= 14 && dim[ch]) ch = dim[ch];
    const c = cpxCol(ch, K);
    if (c) (b[i] = c), (b.rolle[i] = ch);
  }
  return b;
}
/* ---------- Gesichter modellieren (Florens, 10.12.: „die gesichter an den … paketen orientieren und neu zeichnen“) ----------
   Vorbild Wyrmsun-Porträts: Haut und Haar in vielen Tonstufen statt drei, weiche Übergänge im Raster (geordnetes Dithering),
   Licht von oben links mit warmem Schatten, Augen mit Weiß, Iris und dunklem Lid. Die Form kommt aus dem Umriss jeder
   Fläche (Abstand zum Rand = Wölbung); die Zeichen s/z der Bausteine bleiben als Falten und Schatten erhalten. */
const CPX_MODELL = {
  /* Gruppen von Farbrollen, die als eine Fläche gewölbt werden; Stufe = Versatz für die dunkleren Zeichen */
  gruppen: [
    { rollen: { S: 0, s: -0.1, z: -0.26, I: 0.2, u: 0.02, r: null }, farbe: 'sk', warm: '#6a2a1c', stufen: [0.4, 0.56, 0.72, 0.87, 1, 1.12] },
    { rollen: { H: 0.16, h: -0.06, j: -0.36 }, farbe: 'hr', warm: '#201410', stufen: [0.42, 0.56, 0.7, 0.84, 0.98, 1.14] },
    /* Kleidung, Rüstung, Fell (Florens, 10.12., 23:45: „Kleidung, Rüstung und Waffen überarbeiten“): gewölbt wie Haut und
       Haar; Metall mit größerem Tonumfang und hellem Glanz, Stoff weich, Fell warm */
    { rollen: { C: 0.04, c: -0.1, d: -0.28 }, farbe: 'cl', warm: '#140c18', stufen: [0.42, 0.56, 0.7, 0.85, 1, 1.13], stoff: 1 },
    { rollen: { M: 0.1, m: -0.08, n: -0.3 }, farbe: 'mt', warm: '#0c1018', stufen: [0.34, 0.5, 0.68, 0.86, 1.04, 1.32], stoff: 1 },
    { rollen: { L: 0.06, l: -0.08, k: -0.28 }, farbe: 'fur', warm: '#1a100a', stufen: [0.42, 0.56, 0.7, 0.85, 1, 1.12], stoff: 1 }
  ],
  licht: [-0.62, -0.78],
  bayer: [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
  /* Köpfe ohne Augenweiß */
  ohneWeiss: /Skull|Rat|Lizard/
};
const cpxMisch = (h1, h2, t) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    a = p(h1),
    b = p(h2);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
/* Tonleiter einer Gruppe: dunkle Stufen laufen ins Warme (wie gemalte Haut), helle ins Licht */
function cpxLeiter(G, K) {
  const basis = K[G.farbe];
  return G.stufen.map(f => (f < 1 ? cpxMisch(cpxHex(basis, f), G.warm, (1 - f) * 0.22) : cpxHex(basis, f)));
}
function cpxModell(b, K) {
  const M = Math.round(Math.sqrt(b.length)),
    R = b.rolle;
  if (!R) return b;
  const C = CPX_MODELL;
  for (const G of C.gruppen) {
    if (!K[G.farbe]) continue;
    const drin = i => R[i] != null && G.rollen[R[i]] !== undefined && G.rollen[R[i]] !== null,
      d = new Array(M * M).fill(0),
      q = [];
    /* Abstand zum Rand der Fläche (Breitensuche) */
    for (let i = 0; i < M * M; i++)
      if (drin(i)) {
        const x = i % M,
          y = (i / M) | 0,
          rand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => {
            const xx = x + u,
              yy = y + v;
            return xx < 0 || yy < 0 || xx >= M || yy >= M || !drin(yy * M + xx);
          });
        if (rand) (d[i] = 1), q.push(i);
      }
    if (!q.length) continue;
    for (let h = 0; h < q.length; h++) {
      const i = q[h],
        x = i % M,
        y = (i / M) | 0;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + u,
          yy = y + v,
          j = yy * M + xx;
        if (xx >= 0 && yy >= 0 && xx < M && yy < M && drin(j) && !d[j]) (d[j] = d[i] + 1), q.push(j);
      }
    }
    const L = cpxLeiter(G, K),
      n = L.length,
      dd = (x, y) => (x < 0 || y < 0 || x >= M || y >= M ? 0 : d[y * M + x]),
      [lx, ly] = C.licht;
    for (let i = 0; i < M * M; i++) {
      if (!d[i]) continue;
      const x = i % M,
        y = (i / M) | 0,
        /* Neigung der Fläche aus dem Abstandsfeld: am Rand nach außen, innen flach und hoch */
        gx = dd(x + 1, y) - dd(x - 1, y),
        gy = dd(x, y + 1) - dd(x, y - 1),
        gl = Math.hypot(gx, gy) || 1,
        h = Math.min(d[i], 7) / 7,
        licht = (-(gx * lx + gy * ly) / gl) * (1 - h),
        v = 0.56 + 0.36 * licht + 0.26 * h + G.rollen[R[i]],
        stufe = Math.max(0, Math.min(n - 1, v * (n - 1) + (C.bayer[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * CPX_FEIN.dither));
      b[i] = L[Math.round(stufe)];
      if (R[i] === 'u') b[i] = cpxMisch(b[i], '#c0503c', 0.28); /* warme Wange */
    }
  }
  cpxAugen(b, K, M);
  cpxMund(b, K, M);
  return b;
}
/* Augen: jedes Auge (Rolle e, im feinen Raster 2 × 2) bekommt dunkles Oberlid, Weiß zu beiden Seiten und eine Iris mit Pupille */
function cpxAugen(b, K, M) {
  const R = b.rolle;
  if (C_OHNE(b)) return;
  const weiss = cpxHex('#e8e0d0', 0.82),
    lid = '#2a1810',
    iris = K.ey,
    pupille = cpxHex(K.ey, 0.4),
    set = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < M && y < M && b[y * M + x]) b[y * M + x] = c;
    };
  const fertig = new Set();
  for (let i = 0; i < M * M; i++) {
    if (R[i] !== 'e' || fertig.has(i)) continue;
    const x = i % M,
      y = (i / M) | 0;
    /* Block des Auges (oben links = erster Fund): 2 × 2 (grob gehoben) oder 2 × 1 (neu gezeichnete Köpfe) */
    const hoch = R[i + M] === 'e' ? 2 : 1;
    for (let v = 0; v < hoch; v++) [0, 1].forEach(u => fertig.add((y + v) * M + x + u));
    /* links im Bild liegt das linke Auge: Weiß zur Schläfe hin breiter */
    const links = x < M / 2,
      aussen = links ? -1 : 2,
      innen = links ? 2 : -1;
    for (let u = -1; u <= 2; u++) set(x + u, y - 1, lid);
    set(x + aussen, y, weiss);
    set(x + innen, y, cpxHex(weiss, 0.8));
    set(x, y, links ? iris : pupille);
    set(x + 1, y, links ? pupille : iris);
    if (hoch === 2) {
      set(x, y + 1, cpxHex(iris, 0.7));
      set(x + 1, y + 1, cpxHex(iris, 0.55));
    } else if (!b.kopf || !/Elf/.test(b.kopf)) {
      /* neu gezeichnete Köpfe: Auge drei Zeilen hoch (Florens' Vorlagen 23:39) – Lidschlag außen, Iris zwei Zeilen,
         unten Weiß außen und ein Schatten als Unterlid */
      set(x + aussen + (links ? -1 : 1), y - 1, lid);
      set(x + aussen, y + 1, cpxHex(weiss, 0.78));
      set(x, y + 1, cpxHex(iris, 0.72));
      set(x + 1, y + 1, cpxHex(iris, 0.72));
      for (let u = -1; u <= 2; u++) {
        const j = (y + 2) * M + x + u;
        if (b[j] && R[j] && 'Ssz'.includes(R[j])) b[j] = cpxHex(b[j], 0.84);
      }
    }
  }
}
/* Mund: aus dem groben Block (2 feine Zeilen) wird eine dunkle Lippenlinie über einer helleren Unterlippe */
function cpxMund(b, K, M) {
  const R = b.rolle,
    linie = cpxMisch(K.lip || '#4a1818', '#1a0c0a', 0.4),
    unter = cpxMisch(K.lip || '#4a1818', K.sk, 0.55);
  for (let i = 0; i < M * M - M; i++) {
    if (R[i] !== 'r' || !b[i]) continue;
    if (R[i + M] === 'r') b[i] = linie;
    else if (i >= M && R[i - M] === 'r') b[i] = unter;
  }
}
const C_OHNE = b => !!b.kopf && CPX_MODELL.ohneWeiss.test(b.kopf);
/* Feinteile der Bausteine p (fein: [[x, y, Zeichen]] im 64er-Raster; bei sym gespiegelt) aufs feine Raster setzen */
function cpxFeinTeile(b, p, K) {
  const M = Math.round(Math.sqrt(b.length)),
    sk = M / (CPX.n * 2),
    ks = [p.back, p.body, p.head, p.hair, p.beard, p.mask, p.hat, p.top, ...(p.x || []), p.gear];
  for (const k of ks) {
    const A = k && CPX_ART[k];
    if (!A || !A.fein || A.f48) continue; /* neu gezeichnete Teile tragen ihre Feinheiten selbst */
    for (const [x0, y0, ch] of A.fein) {
      const x = Math.floor(x0 * sk),
        y = Math.floor(y0 * sk),
        c = cpxCol(ch, K);
      if (!c) continue;
      const set = (xx, cc) => {
        if (xx >= 0 && xx < M && y >= 0 && y < M && b[y * M + xx]) b[y * M + xx] = cc;
      };
      set(x, c);
      if (A.sym) set(M - 1 - x, (CPX_DARK[ch] && cpxCol(CPX_DARK[ch], K)) || c);
    }
  }
  return b;
}
