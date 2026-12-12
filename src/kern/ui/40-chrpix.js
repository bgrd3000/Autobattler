/* Autobattler · Pixelbilder der Charaktere (32 × 32, Brustbild von vorn) für Menüs und Leisten.
   Jedes Bild wird beim ersten Gebrauch aus von Hand gepixelten Bausteinen (40-chrpix-art.js) zusammengesetzt – Volk (Haut, Haar, Helmform, Farben), Aufgabe
   (General, Magier, Heiler, Kämpfer, Verteidiger, Bannerträger, Schütze, Tiermeister, Tüftler, Späher) und Rang –
   und als Bild zwischengespeichert. Neue Charaktere bekommen damit automatisch ein passendes Bild; eigene Züge
   über CPX_OWN (z. B. Helden). Ohne DOM (Tests, Server) bleibt das alte Symbol.
   Genutzt von chSVG (40-icons). */
const CPX = { n: 32, cache: new Map() };
/* Grundton (Florens, 3.12.: „satter in der Farbe“, düster in der Stimmung, „weniger niedlich“): Farben kräftig (sat > 1),
   harter Kontrast um die Mitte (con), Licht von oben links, Schatten fallen tief und kühl nach unten rechts (fall, cool) */
const CPX_TONE = { sat: 1.3, lum: 0.94, con: 1.22, fall: 0.8, cool: [0.86, 0.92, 1.12] };

/* Farben je Volk: sk Haut, hr Haar, mt Metall, cl Stoff, ac Zier, ey Augen */
const CPX_FAC = {
  ...volkTeil('heldfarben'),
  '*': { sk: '#d8b090', hr: '#5a4a3a', mt: '#9aa0a8', cl: '#4a4a52', fur: '#5a4a3a', ac: '#c9a24a', ey: '#3a3a3a' }
};
/* neue Völker (19-volk-*.js): Farben, eigene Züge der Helden */
for (const f in VOLK) if (VOLK[f].cpx) CPX_FAC[f] = VOLK[f].cpx;
/* eigene Züge einzelner Charaktere: sex 'w' (Frau), hr Haarfarbe, cl Stoff, mask, beard, hood … */
const CPX_OWN = {
  wKA: { hr: '#8a8a8a', cl: '#5a5f66', beard: 'stubble' },
  wMI: { sex: 'w', hr: '#c84a2a', cl: '#2a6a8a' },
  wAN: { mask: 'beak', cl: '#2a2a2a' },
  wNA: { sex: 'w', mask: 'veil', cl: '#3a2a4a' },
  /* Gefährten (33-gefaehrten.js) */
  wSI: { sex: 'w', fc: 'de', hr: '#e8e0f4', cl: '#4a2a5a' },
  wBE: { cl: '#2a1a30', hr: '#2a2a2a', beard: 'long' },
  wGE: { cl: '#6a5a3a', hr: '#8a7a6a', beard: 'stubble' },
  hBA2: { sex: 'w', hr: '#d8d0c0' },
  hDE1: { sex: 'w' },
  hDE2: { sex: 'w', hr: '#cfe8ff', cl: '#2a4a7a' },
  hDE3: { sex: 'w', hr: '#e0d8f0', cl: '#6a1020' },
  hHE1: { sex: 'w' },
  hHE2: { sex: 'w', hr: '#fff2b0' },
  hZW2: { hr: '#e07a2a' },
  hZW3: { hr: '#d8d8d8' },
  hOR2: { cl: '#1a1a1e' },
  hHE3: { hr: '#f4f4f0', cl: '#e8ecf4' },
  /* Elementar-Charaktere (Alchemie): eigene Farbe je Zauber */
  aLB: { cl: '#e0a020', orb: '#fff0a0', hr: '#f2d060' },
  aSR: { sex: 'w', cl: '#3a4a8a', orb: '#a0e0ff', hr: '#c8d0e0' },
  aDR: { sex: 'w', cl: '#3a6a2a', orb: '#9ae07a', hr: '#6a4a2a', antler: 1 },
  aTB: { cl: '#3a3428', orb: '#c8ffb0', sk: '#e8e0c8', skull: 1 },
  aGS: { cl: '#5a7a8a', orb: '#c0f0ff', sk: '#c8e0e8', hr: '#e8f4f8' },
  aTW: { cl: '#5a3a24', orb: '#ff8a3a', hr: '#2a2420' },
  aLW: { cl: '#1a1420', orb: '#b070ff', sk: '#9a90a8', mask: 'veil' },
  aCH: { cl: '#6a5a8a', orb: '#ffe8a0', hr: '#e0e0e0', beard: 'long' },
  aBF: { sex: 'w', cl: '#5a0a18', orb: '#ff3040', sk: '#ece4ec', hr: '#1a1014' }
};
for (const f in VOLK) Object.assign(CPX_OWN, VOLK[f].cpxOwn || {});
/* Benannte Helden: jeder mit eigenem Merkmal (Florens, 4.12.: „Jeder Held mit festem Namen ein eigenes Icon“ – „Porträts
   unverwechselbar“). Ergänzt CPX_OWN; Schlüssel wie dort, dazu hat/hair/top/gear/shield (Teil aus CPX_ART oder null),
   beard (Teil), x (Liste zusätzlicher Teile: Narbe, Augenklappe, Rabe …), mt/fur (Metall-, Fellfarbe). */
const CPX_HERO = {
  wKA: { hat: 'hood', cl: '#6a6e74', x: ['scar'] },
  wMI: { hat: null, top: 'feather', gear: 'banner', ac: '#8fe0ff' },
  wAN: { gear: 'staff' },
  hBA1: { hat: null, hr: '#a8321e', cl: '#6a1418', x: ['scar'] },
  hBA2: { cl: '#6a6a66', x: ['paint'] },
  hBA3: { x: ['horns'] },
  hDE1: { hat: 'hood', cl: '#1a1824', x: ['scarf'] },
  hDE2: { orb: '#bfe8ff' },
  hZW1: { hr: '#9a9a96', mt: '#7a7e86' },
  hZW2: { x: ['goggles'] },
  hOR1: { hat: null, x: ['ironJaw'] },
  hOR2: { mt: '#2a2a30', x: ['horns'] },
  hOR3: { hat: null, top: 'crown', x: ['tusks'] },
  hHE1: { gear: 'spear', cl: '#e8d8a0' },
  hGR1: { x: ['noose'] },
  hGR3: { x: ['raven'] },
  hMB1: { x: ['eyepatch'] },
  hMB2: { cl: '#5a1020', orb: '#ff4060' },
  wMT: { hat: null, hair: null, gear: 'fist', sk: '#c89a78' },
  wRE: { hat: 'hood', cl: '#3a5a2a', gear: 'spyglass' },
  wMH: { hat: null, hr: '#2a2420', x: ['goggles'], gear: 'gun', cl: '#8a3a14' },
  wPH: { hat: 'helmZw', gear: 'hammer', cl: '#7a7e86', beard: 'beardBarb', hr: '#8a6a40' },
  wKV: { hat: 'furHood', fur: '#8a8a8a', beard: 'beardBarb', gear: 'axe', hr: '#6a4a30' },
  wSI: { sex: 'w', hat: 'hood', cl: '#e8e2d0', hr: '#f2e2a0', top: 'circlet' },
  wMC: { gear: 'banner', cl: '#2a2a34', ac: '#9a9aa8', x: ['raven'] },
  wFR: { hat: 'hood', cl: '#2a3a7a', beard: 'beardDwarf', hr: '#e8e8f0', x: ['stars'] }
};
/* Porträts der neuen Wanderer (33-helden-wanderer.js) */
if (typeof HELDW_PIX !== 'undefined') Object.assign(CPX_HERO, HELDW_PIX);
/* Porträts aus dem Baukasten (33-helden-baukasten.js) – ersetzen die Züge bestehender Helden ganz */
if (typeof bauPix === 'function') for (const [c, q] of Object.entries(bauPix())) CPX_HERO[c] = q;
/* ganz: 1 (Baukasten) – alle Züge stehen im Eintrag, ältere Züge aus CPX_OWN gelten nicht mehr */
for (const c in CPX_HERO) CPX_OWN[c] = CPX_HERO[c].ganz ? { ...CPX_HERO[c] } : { ...(CPX_OWN[c] || {}), ...CPX_HERO[c] };
/* Frau am Namen erkennen (Endungen der deutschen Berufsbezeichnungen), sonst Mann */
const cpxSex = (c, C) => (CPX_OWN[c] && CPX_OWN[c].sex) || (/(in|schwester|hexe|herrin|zauberin)$/i.test(C.n.split(' ').pop()) ? 'w' : 'm');
/* Aufgabe aus Symbol und Wirkung */
function cpxRole(C) {
  const ic = C.ic || '',
    fx = C.fx || {};
  if (C.free) return 'captain';
  if (fx.spell) return C.ic === 'ic-KL' ? 'priest' : 'mage';
  if (C.gen || ic === 'ic-GE') return 'general';
  if (fx.heal || ic === 'ic-KL') return 'priest';
  if (fx.bolt || ic === 'ic-MA' || /star|world/.test(ic)) return 'mage';
  if (/banner/.test(ic)) return 'banner';
  if (/cannon|gun/.test(ic)) return 'gunner';
  if (/wolf|boar|bear/.test(ic) || /meister$/i.test(C.n) && /Bestien|Keiler/.test(C.n)) return 'beast';
  if (/gear/.test(ic)) return 'tinker';
  if (/shoe|hood/.test(ic)) return 'scout';
  if (ic === 'ic-SI' || /lance/.test(ic) || fx.arm) return 'guard';
  return 'warrior';
}

/* Farbe sättigen, Kontrast anheben, Schatten kühl */
const cpxTone = h => {
  const n = parseInt(h.slice(1, 7), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255],
    l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2],
    T = CPX_TONE,
    k = l < 90 ? T.cool : [1, 1, 1],
    /* Helligkeit um die Mitte spreizen: Dunkles dunkler, Helles bleibt */
    l2 = Math.max(0, 128 + (l - 128) * T.con) * T.lum,
    f = l > 0 ? l2 / l : 0;
  return '#' + c.map((v, i) => Math.max(0, Math.min(255, Math.round((l + (v - l) * T.sat) * f * k[i]))).toString(16).padStart(2, '0')).join('');
};
const cpxHex = (h, f) => {
  const n = parseInt(h.slice(1, 7), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};


/* ---------- Bausteine setzen (Bilder in 40-chrpix-art.js) ---------- */
/* Farbe einer Farbrolle; K = Farben des Charakters */
function cpxCol(ch, K) {
  const x = cpxHex;
  switch (ch) {
    case 'o': return '#120c0c';
    case 'S': return K.sk;
    case 's': return x(K.sk, 0.8);
    case 'z': return x(K.sk, 0.62);
    case 'H': return x(K.hr, 1.12);
    case 'h': return x(K.hr, 0.85);
    case 'j': return x(K.hr, 0.6);
    case 'M': return x(K.mt, 1.15);
    case 'm': return x(K.mt, 0.85);
    case 'n': return x(K.mt, 0.6);
    case 'C': return x(K.cl, 1.12);
    case 'c': return x(K.cl, 0.85);
    case 'd': return x(K.cl, 0.6);
    case 'A': return K.ac;
    case 'a': return x(K.ac, 0.7);
    case 'L': return x(K.fur, 1.15);
    case 'l': return x(K.fur, 0.9);
    case 'k': return x(K.fur, 0.6);
    case 'Y': return '#e8c050';
    case 'y': return '#a07a28';
    case 'W': return '#6a4a2c';
    case 'B': return '#e0d4b8';
    case 'b': return '#9a8c70';
    case 'w': return '#e8e0d0';
    case 'e': return K.ey;
    case 'r': return K.lip;
    case 'G': return K.orb;
    case 'g': return x(K.orb, 0.75);
    case 'X': return K.gem;
    case 'Q': return '#4a4658';
    case 'q': return '#26222c';
    case 'V': return '#2e2a33'; /* schwarzer Samt (Magierrobe) */
    case 'v': return '#1a171e';
    case 'I': return x(K.sk, 1.12); /* Glanzlicht auf Stirn, Nase, Wangenknochen (tools/portraet/koepfe.py) */
    case 'u': return K.sk; /* warme Wange: cpxModell färbt sie rötlich */
    case 'p': return '#c8847c'; /* Rosa: Rattennase, Innenohr (tools/portraet/tierkoepfe.py) */
    case 'F': return '#d8602c'; /* Echsenkamm */
    case 'f': return '#8a3418';
  }
  return null;
}
/* Baustein k ins Raster a setzen; f(ch, x, y) darf ein Zeichen ändern (z. B. Schatten unter dem Helm);
   v = [dx, dy] verschiebt (Gesichtszüge, 40-chrpix-gesicht.js): bei sym die linke Hälfte um dx, die rechte gespiegelt */
function cpxPut(a, k, K, f, v) {
  const A = CPX_ART[k],
    N = CPX.n;
  if (!A) return;
  const set = (x, y, ch) => {
    if (ch === '.' || x < 0 || y < 0 || x >= N || y >= N) return;
    if (f) ch = f(ch, x, y);
    const c = cpxCol(ch, K);
    if (c) {
      a[y * N + x] = c;
      /* Farbrolle merken: die Feinstufe (40-chrpix-fein.js) modelliert Haut und Haar danach */
      if (a.rolle) a.rolle[y * N + x] = ch;
    }
  };
  const dx = v ? v[0] : 0,
    dy = v ? v[1] : 0;
  A.L.forEach((row, j) => {
    const y = A.y + j + dy;
    for (let i = 0; i < row.length; i++) {
      if (A.sym) {
        set(i + dx, y, row[i]);
        set(N - 1 - i - dx, y, CPX_DARK[row[i]] || row[i]);
      } else set(A.x + i + dx, y, row[i]);
    }
  });
}
/* Was ein Charakter trägt: Rumpf, Kopf, Haar, Bart, Kopfbedeckung, Gerät */
function cpxParts(fc, role, sex, own, rnd) {
  const robe = role === 'mage' || role === 'priest' || role === 'scout',
    p = {};
  p.body = robe ? 'bodyRobe' : fc === 'ba' || role === 'beast' ? 'bodyFur' : fc === 'he' ? 'bodyLands' : 'bodyArmor';
  p.head = own.skull ? 'headSkull' : fc === 'or' ? 'headOrc' : fc === 'zw' ? 'headDwarf' : fc === 'he' || fc === 'de' ? 'headElf' : 'headMan';
  const elf = fc === 'he' || fc === 'de',
    longHair = sex === 'w' || fc === 'ba';
  p.hair = own.skull || fc === 'or' ? null : elf ? 'hairElf' : longHair ? 'hairLong' : fc === 'zw' ? null : 'hairShort';
  p.beard = sex === 'm' && !own.skull && (own.beard === 'long' || fc === 'zw' ? 'beardDwarf' : fc === 'ba' ? 'beardBarb' : null);
  const helm = { ba: 'helmBa', de: 'helmDe', zw: 'helmZw', or: 'helmOr', he: 'helmHe' }[fc] || 'helmZw';
  p.hat = robe ? (role === 'mage' && fc === 'he' ? 'circlet' : 'hood')
    : fc === 'he' ? 'beret'
    : role === 'general' ? (fc === 'or' ? 'helmOr' : 'crown')
    : role === 'captain' ? (fc === 'or' ? 'helmOr' : null)
    : role === 'gunner' || role === 'tinker' ? 'hat'
    : role === 'beast' ? 'furHood'
    : helm;
  p.top = role === 'general' && fc === 'or' ? 'crown' : own.antler ? 'antler' : role === 'gunner' && fc !== 'he' ? 'feather' : null;
  p.shade = ['helmZw', 'helmBa', 'helmDe', 'helmHe', 'furHood', 'hat'].includes(p.hat);
  p.gear =
    role === 'mage' || role === 'priest' ? 'staff'
    : role === 'banner' ? 'banner'
    : role === 'gunner' ? 'gun'
    : role === 'tinker' ? 'hammer'
    : role === 'guard' ? 'spear'
    : (fc === 'ba' || fc === 'zw' || role === 'beast') && role !== 'general' ? 'axe'
    : 'sword';
  p.shield = role === 'guard';
  /* Dunkelelfen: Dornen auf der Rüstung */
  p.spikes = fc === 'de' && p.body === 'bodyArmor';
  /* Vielfalt je Charakter (40-chrpix-vielfalt.js) – vor den Völkern, damit deren eigene Köpfe bleiben */
  if (rnd) cpxVary(p, fc, role, sex, rnd);
  /* neue Völker: eigener Kopf, eigene Kleidung (19-volk-*.js) */
  if (typeof VOLK !== 'undefined' && VOLK[fc] && VOLK[fc].cpxParts) VOLK[fc].cpxParts(p, role, sex, own);
  /* eigene Teile eines Charakters (CPX_HERO): Kopfbedeckung, Haar, Bart, Gerät, Schild, Zier – null nimmt ein Teil weg */
  /* head, face (Gesichtszüge), back (Umhang hinten): aus dem Baukasten (33-helden-baukasten.js) */
  for (const k of ['body', 'head', 'hair', 'hat', 'top', 'gear', 'shield', 'back']) if (k in own) p[k] = own[k];
  if (own.beard === null) p.beard = null;
  else if (own.beard && CPX_ART[own.beard]) p.beard = own.beard;
  if ('hat' in own) p.shade = cpxSchatten(p.hat);
  if ('spikes' in own) p.spikes = own.spikes;
  if ('shade' in own) p.shade = own.shade;
  p.face = own.face || p.face || [];
  p.x = own.x || p.x || [];
  return p;
}

/* Kopfbedeckungen, die Schatten auf die Augen werfen (neue Teile: sh: 1) */
const cpxSchatten = k => !!k && (['helmZw', 'helmBa', 'helmDe', 'helmHe', 'furHood', 'hat'].includes(k) || !!(CPX_ART[k] && CPX_ART[k].sh));

/* ---------- Bild eines Charakters ---------- */
/* id: Kennung im Heer (ch.id) – macht zwei Charaktere derselben Art verschieden; ohne id gilt die Art */
function cpxPaint(c, id) {
  const B = cpxSpec(c, id);
  if (!B) return null;
  CPX.bg = B.K.cl; /* Farbe des Hintergrunds (cpxURL) */
  return cpxFinish(cpxMale(B.p, B.K, cpxFeinAn()), B.p, B.K);
}
/* Bauteile p und Farben K eines Charakters (auch der Baukasten liest so die Züge bestehender Helden) */
function cpxSpec(c, id) {
  const C = CHR[c];
  if (!C) return null;
  /* own.fc: Aussehen eines anderen Volkes (Silvia als Dunkelelfe, Florens 4.12.) */
  const own = { ...(CPX_OWN[c] || {}) },
    fc = own.fc || C.hf || C.fac || '*',
    P = CPX_FAC[fc] || CPX_FAC['*'],
    /* Helden: Rolle wie ihre Vorlage, Umhangfarbe aus ihrem Artefakt, Zier in Gold */
    H = typeof HERO !== 'undefined' && HERO[c],
    B = H && H.base ? CHR[H.base] : C,
    role = cpxRole({ ...B, n: B.n, gen: C.gen || B.gen, free: C.free }),
    sex = cpxSex(c, C),
    art = H && H.art && H.art[5];
  const K = {
    sk: own.sk || P.sk,
    hr: own.hr || P.hr,
    mt: own.mt || P.mt,
    cl: own.cl || (art ? cpxHex(art, 0.7) : P.cl),
    ac: own.ac || (H ? '#e8c050' : P.ac),
    fur: own.fur || P.fur,
    /* das Auge ist nur ein Punkt: hell genug, um aus der dunklen Höhle zu stechen */
    ey: own.ey || cpxHex(P.ey, 1.35),
    lip: sex === 'w' ? '#7a2830' : '#4a1818',
    orb: own.orb || { de: '#c080ff', he: '#fff0a0', ba: '#e0d4b8', or: '#e0d4b8' }[fc] || '#8fe0ff',
    gem: own.gem || art || '#c03040'
  };
  /* benannte Helden und Charaktere mit eigenen Zügen bleiben, wie sie sind */
  const rnd = !H && !CPX_OWN[c] && typeof cpxVary === 'function' ? cpxRng(c + '|' + (id == null ? '' : id)) : null,
    p = cpxParts(fc, role, sex, own, rnd);
  if (own.mask) p.mask = own.mask;
  p.gem = !!H;
  return { p, K, fc, role, sex };
}
/* Bauteile p mit den Farben K ins Raster legen (auch vom Baukasten gebraucht, 60-baukasten.js).
   Reihenfolge: Umhang hinten, Schild, Rumpf, Kopf, Gesichtszüge, Haar, Dornen, Bart, Maske, Kopfbedeckung, Zier, Zeichen, Waffe.
   fein: jedes Teil einzeln ins 64er-Raster heben und dort schichten (40-chrpix-fein.js); a.teil merkt, welches Teil
   wo zu sehen ist – dort setzt cpxKopfFein später den neu gezeichneten Kopf ein */
function cpxMale(p, K, fein) {
  const N = CPX.n * (fein ? 2 : 1),
    a = new Array(N * N).fill(null);
  a.rolle = new Array(N * N).fill(null);
  if (fein) (a.teil = new Array(N * N).fill(null)), (a.unter = new Array(N * N).fill(null)), (a.unterH = new Array(N * N).fill(null)), (a.unterB = new Array(N * N).fill(null)), (a.unterG = new Array(N * N).fill(null)), (a.unterR = new Array(N * N).fill(null)), (a.unterK = new Array(N * N).fill(null));
  a.kopf = p.head;
  a.haar = p.hair;
  a.bart = p.beard;
  a.waffe = p.gear;
  a.rumpf = p.body;
  a.hut = p.hat;
  if (fein) (a.zier = new Set([p.top, ...(p.x || [])].filter(Boolean))), (a.unterX = {});
  const put = (k, f, v) => k && CPX_ART[k] && (fein ? cpxPutFein(a, k, K, f, v) : cpxPut(a, k, K, f, v));
  /* Augen unter Helm und Kapuze im Schatten – nur das Auge selbst bleibt hell */
  const dim = { S: 's', s: 'z', H: 'h', h: 'j', w: 'z' },
    shade = p.shade && !p.mask ? (ch, x, y) => (y >= 9 && y <= 14 && dim[ch]) || ch : null,
    kapuze = p.hat === 'hood' || !!(CPX_ART[p.hat] && CPX_ART[p.hat].kap);
  const schild = p.shield === true ? 'shield' : p.shield,
    vorn = !!(schild && CPX_ART[schild] && CPX_ART[schild].vorn);
  put(p.back);
  if (schild && !vorn) put(schild);
  put(p.body);
  if (vorn) put(schild);
  const elf = /^headElf/.test(p.head);
  if (elf) put(p.hair, shade);
  /* unter der Kapuze bleiben auch Elfenohren verborgen */
  put(p.head, kapuze ? (ch, x, y) => (x < 6 || x > 25 ? '.' : shade ? shade(ch, x, y) : ch) : shade);
  for (const k of p.face || []) put(k, shade, typeof cpxGesichtVers === 'function' ? cpxGesichtVers(k, p.head) : null);
  if (!elf) put(p.hair, shade);
  else if (p.hair && !kapuze) put(p.hair, (ch, x, y) => (y <= 10 ? ch : '.'));
  if (p.spikes) put('spikes');
  put(p.beard);
  put(p.mask);
  put(p.hat);
  put(p.top);
  for (const k of p.x || []) put(k);
  put(p.gear);
  if (p.gem) put('gem');
  return a;
}
/* Ton, Lichtabfall und Umriss nach außen; mit p und K (Bauteile, Farben) auch die Feinteile.
   Fein (40-chrpix-fein.js): erst auf 64 × 64 verfeinern, dann Ton; Umriss nur einen feinen Punkt breit, Kanten modelliert */
function cpxFinish(a0, p, K) {
  const fein = cpxFeinAn(),
    fertig = !fein ? a0 : a0.length > CPX.n * CPX.n ? (CPX_FEIN.duenn ? cpxDuenn(a0) : a0) : cpxFein(a0);
  /* fein: im 64er-Raster geschichtet, auf CPX_FEIN.n verkleinert, Kopf dort neu gezeichnet, dann modelliert */
  const src = fein ? cpxKlein(fertig, CPX_FEIN.n) : fertig;
  if (fein && p && K) cpxHutFein(src, p, K);
  if (fein && p && K) cpxZierFein(src, p, K);
  if (fein && p && K) cpxRumpfFein(src, p, K);
  if (fein && p && K) cpxHaarFein(src, p, K);
  if (fein && p && K) cpxBartFein(src, p, K);
  if (fein && p && K) cpxWaffeFein(src, p, K);
  if (fein && p && K) cpxKopfFein(src, p, K);
  if (fein && K) cpxModell(src, K);
  if (fein && p && K) cpxMuster(src, p);
  if (fein && p && K) cpxFeinTeile(src, p, K);
  const N = Math.round(Math.sqrt(src.length)),
    a = src.map(c => c && cpxTone(c)),
    T = CPX_TONE,
    out = a.slice(),
    at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? null : a[y * N + x]),
    /* fein: zählt als Figur nur, was nicht selbst Umriss ist (sonst wird der Umriss doppelt) */
    rand = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? true : !src[y * N + x] || src[y * N + x] === CPX_UMR),
    voll = (x, y) => !!at(x, y) && (!fein || !rand(x, y));
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const c = at(x, y);
      if (c) {
        let f = Math.min(1, 1 + T.fall * (0.35 - (x + y * 1.3) / (2.3 * N)));
        if (fein && CPX_FEIN.kanten && !rand(x, y)) {
          if (rand(x - 1, y) || rand(x, y - 1)) f *= CPX_FEIN.licht;
          else if (rand(x + 1, y) || rand(x, y + 1)) f *= CPX_FEIN.schatten;
        }
        out[y * N + x] = cpxHex(c, f);
      } else if (voll(x - 1, y) || voll(x + 1, y) || voll(x, y - 1) || voll(x, y + 1)) out[y * N + x] = CPX_UMR;
    }
  return out;
}
/* Bild als Daten-URL (zwischengespeichert); null ohne DOM */
function cpxURL(c, id) {
  const key = id == null ? c : c + '|' + id;
  if (CPX.cache.has(key)) return CPX.cache.get(key);
  if (typeof document === 'undefined' || !document.createElement) return null;
  const cv = document.createElement('canvas');
  if (!cv || !cv.getContext) return null;
  const px = cpxPaint(c, id);
  if (!px) return null;
  const u = cpxBild(px, CPX.bg, cv);
  if (u) CPX.cache.set(key, u);
  return u;
}
/* Raster px als Bild (Daten-URL) auf dunklem Grund in der Farbe bg; cv = Leinwand (sonst neu) */
function cpxBild(px, bg0, cv) {
  const N = Math.round(Math.sqrt(px.length));
  cv = cv || (typeof document !== 'undefined' && document.createElement ? document.createElement('canvas') : null);
  if (!cv || !cv.getContext) return null;
  cv.width = cv.height = N;
  const g = cv.getContext && cv.getContext('2d');
  if (!g || !cv.toDataURL) return null;
  /* dunkler Grund in der Farbe des Charakters (Stoff), Licht von oben links, Ränder fast schwarz */
  const tint = cpxTone(bg0 || '#3a3034'),
    bg = g.createRadialGradient(N * 0.3, N * 0.25, 1, N * 0.5, N * 0.5, N * 0.8);
  bg.addColorStop(0, cpxHex(tint, 0.62));
  bg.addColorStop(0.55, cpxHex(tint, 0.3));
  bg.addColorStop(1, '#070506');
  g.fillStyle = bg;
  g.fillRect(0, 0, N, N);
  px.forEach((col, i) => {
    if (!col) return;
    g.fillStyle = col;
    g.fillRect(i % N, (i / N) | 0, 1, 1);
  });
  return cv.toDataURL('image/png');
}
/* Bild als SVG-Teil für chSVG (x, y, Breite in viewBox-Einheiten) */
const chPix = (c, x, y, w, id) => {
  /* fertiges Bild (inhalt/portraets/40-portraet.js) vor dem gezeichneten */
  const b = typeof porPic === 'function' ? porPic(c, x, y, w) : '';
  if (b) return b;
  const u = cpxURL(c, id);
  return u
    ? `<clipPath id="cpxc"><rect x="3" y="3" width="34" height="34" rx="1.5"/></clipPath><image href="${u}" x="${x}" y="${y}" width="${w}" height="${w}" clip-path="url(#cpxc)" style="image-rendering:pixelated"/>`
    : '';
};
