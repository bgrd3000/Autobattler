/* Autobattler · Charakter-Baukasten (Florens, 6.12.: „Bild aus mehreren Teilen zusammensetzen. Textfeld für kurze Bio,
   Eigenschaften. Drop-down für Volkszugehörigkeit, danach die Bauteile. Speichern heißt, ich kriege es … Die bisher
   bestehenden Charaktere können ‚Approved‘ oder verändert werden, wenn man sie über den Vornamen findet.“
   Multiple-Choice: Unterseite /baukasten, Rolle + Freitext, jeder mit Link, etwa 80 neue Bauteile).
   Die Seite ist das Spiel in eigener Ansicht: unter /baukasten (Server) oder mit #baukasten (Test-Build) legt sich der
   Baukasten über alles. Er nutzt die Porträt-Bausteine des Spiels (40-chrpix*.js, cpxMale/cpxBild) und die Helden (HERO).
   Einreichen: POST /api/baukasten (baukasten.js). Prüfen (Florens, mit Schlüssel): Reiter „Prüfen“.
   Übernahme ins Spiel: node tools/baukasten.js uebernehmen <Datei> (33-helden-baukasten.js).
   Reine Teile ohne DOM (für Tests): BAU, bauKatalog, bauNeu, bauEinreichung, bauFehler, bauSuche. */
const BAU = {
  max: { face: 2, xdeko: 2, xruest: 3 } /* Mehrfachwahl je Liste */,
  len: { vorname: 20, beiname: 30, titel: 40, bio: 600, eig: 400, von: 40, notiz: 300 },
  farben: [
    ['sk', 'Haut'],
    ['hr', 'Haar'],
    ['cl', 'Stoff'],
    ['mt', 'Metall'],
    ['ac', 'Zier'],
    ['fur', 'Fell, Leder'],
    ['ey', 'Augen'],
    ['orb', 'Leuchten'],
    ['gem', 'Juwel']
  ],
  an: typeof location !== 'undefined' && (/^\/baukasten\/?$/.test(location.pathname || '') || location.hash === '#baukasten')
};
/* Plätze der Bauteile: k Schlüssel, n Name, L Teile, ohne = darf leer bleiben, viel = Mehrfachwahl (Schicht) */
function bauKatalog() {
  const A = CPX_ART,
    da = L => L.filter(k => A[k]),
    G = CPX_GESICHT,
    alt = ['scar', 'cheekScar', 'eyepatch', 'monocle', 'blindfold', 'bandage', 'goggles', 'halfMask', 'eyesGlow', 'tusks', 'ironJaw', 'tattoo', 'warpaint', 'woad', 'paint', 'earring', 'pipe', 'raven'],
    hats = ['hood', 'crown', 'circlet', 'beret', 'hat', 'furHood', 'helmZw', 'helmBa', 'helmDe', 'helmOr', 'helmHe', 'helmKettle', 'helmNasal', 'helmHorned', 'helmWinged', 'helmCoif', 'helmSallet', 'helmMorion', 'helmSpiked', 'helmSkull', 'helmCrest', 'helmBarbute', 'bandana', 'turban', 'hatWide', 'capSoft', 'capLeather', 'hatTricorn', 'laurel', 'crownSpiked', 'crownThorn', 'tiara', 'headband', ...CPX_AUSR.hat],
    gear = ['sword', 'axe', 'spear', 'staff', 'banner', 'gun', 'hammer', 'spyglass', 'fist', 'bow', 'crossbow', 'dagger', 'mace', 'flail', 'morningstar', 'greatsword', 'scythe', 'torch', 'lantern', 'book', 'wand', 'trident', 'halberd', 'pick', 'warhorn', 'skullStaff', 'potion', 'totem', 'cleaver', ...CPX_AUSR.gear],
    ruest = [...CPX_AUSR.x, 'necklace', 'amulet', 'chainNeck', 'scarf', 'noose', 'skullPauldron', 'stars'];
  return [
    { k: 'head', n: 'Kopf', L: Object.keys(A).filter(k => /^head[A-Z]/.test(k)) },
    { k: 'eyes', n: 'Augen', L: da(G.augen), ohne: 1, gs: 1 },
    { k: 'brows', n: 'Brauen', L: da(G.brauen), ohne: 1, gs: 1 },
    { k: 'nose', n: 'Nase', L: da(G.nase), ohne: 1, gs: 1 },
    { k: 'mouth', n: 'Mund', L: da(G.mund), ohne: 1, gs: 1 },
    { k: 'face', n: 'Zeichen im Gesicht', L: da(G.zeichen), viel: 1 },
    { k: 'xdeko', n: 'Narben, Masken, Bemalung', L: da(alt), viel: 1 },
    { k: 'hair', n: 'Haar', L: Object.keys(A).filter(k => /^hair[A-Z]/.test(k) && k !== 'hairFeathers'), ohne: 1 },
    { k: 'beard', n: 'Bart', L: Object.keys(A).filter(k => /^beard[A-Z]/.test(k)), ohne: 1 },
    { k: 'mask', n: 'Maske', L: da(['beak', 'veil']), ohne: 1 },
    { k: 'hat', n: 'Kopfbedeckung', L: da(hats), ohne: 1 },
    { k: 'top', n: 'Oben drauf', L: da(['feather', 'antler', 'horns', 'hairFeathers']), ohne: 1 },
    { k: 'body', n: 'Kleidung, Rüstung', L: Object.keys(A).filter(k => /^body[A-Z]/.test(k)) },
    { k: 'xruest', n: 'Rüstteile, Schmuck', L: da(ruest), viel: 1 },
    { k: 'back', n: 'Umhang', L: da(CPX_AUSR.back), ohne: 1 },
    { k: 'gear', n: 'Waffe, Gerät', L: da(gear), ohne: 1 },
    { k: 'shield', n: 'Schild', L: da(['shield', ...CPX_AUSR.shield]), ohne: 1 }
  ];
}
/* Wahl im Baukasten: Plätze wie im Katalog; face-Teile getrennt nach Augen, Brauen, Nase, Mund, Zeichen */
const bauGes = ['eyes', 'brows', 'nose', 'mouth'];
/* Farben eines Volkes (wie cpxSpec) */
function bauFarben(fc) {
  const P = CPX_FAC[fc] || CPX_FAC['*'];
  return { sk: P.sk, hr: P.hr, mt: P.mt, cl: P.cl, ac: P.ac, fur: P.fur, ey: cpxHex(P.ey, 1.35), orb: { de: '#c080ff', he: '#fff0a0', ba: '#e0d4b8', or: '#e0d4b8' }[fc] || '#8fe0ff', gem: '#c03040' };
}
/* neuer Charakter: Bauteile eines Volkes, wie das Spiel sie ohne Zufall wählt */
function bauNeu(fc, sex, role) {
  const p = cpxParts(fc, role || 'warrior', sex || 'm', {}, null),
    w = { fc, sex: sex || 'm', role: role || 'warrior', spikes: !!p.spikes, shade: !!p.shade, face: [], xdeko: [], xruest: [] };
  for (const k of ['head', 'hair', 'beard', 'hat', 'top', 'body', 'gear', 'back', 'mask']) w[k] = p[k] || null;
  w.shield = p.shield ? (p.shield === true ? 'shield' : p.shield) : null;
  for (const k of bauGes) w[k] = null;
  w.K = bauFarben(fc);
  return w;
}
/* Wahl aus den Zügen eines bestehenden Helden (cpxSpec) */
function bauAusHeld(c) {
  const B = cpxSpec(c);
  if (!B) return null;
  const p = B.p,
    w = { fc: B.fc, sex: B.sex, role: B.role, spikes: !!p.spikes, shade: !!p.shade, face: [], xdeko: [], xruest: [] };
  for (const k of ['head', 'hair', 'beard', 'hat', 'top', 'body', 'gear', 'back', 'mask']) w[k] = p[k] || null;
  w.shield = p.shield ? (p.shield === true ? 'shield' : p.shield) : null;
  const G = CPX_GESICHT,
    gruppe = { eyes: G.augen, brows: G.brauen, nose: G.nase, mouth: G.mund };
  for (const k of bauGes) w[k] = (p.face || []).find(f => gruppe[k].includes(f)) || null;
  w.face = (p.face || []).filter(f => G.zeichen.includes(f));
  const kat = bauKatalog(),
    deko = kat.find(s => s.k === 'xdeko').L;
  for (const x of p.x || []) (deko.includes(x) ? w.xdeko : w.xruest).push(x);
  w.K = { ...bauFarben(B.fc), ...Object.fromEntries(Object.keys(bauFarben(B.fc)).map(k => [k, B.K[k]])) };
  return w;
}
/* Bauteile p für cpxMale aus der Wahl w */
function bauTeile(w) {
  return {
    head: w.head,
    hair: w.hair,
    beard: w.beard,
    hat: w.hat,
    top: w.top,
    body: w.body,
    gear: w.gear,
    shield: w.shield,
    back: w.back,
    mask: w.mask,
    spikes: !!w.spikes,
    /* Schatten auf den Augen: folgt der Kopfbedeckung (beim Wechsel neu gesetzt) */
    shade: w.shade === undefined ? cpxSchatten(w.hat) : !!w.shade,
    face: [...bauGes.map(k => w[k]).filter(Boolean), ...w.face],
    x: [...w.xdeko, ...w.xruest]
  };
}
/* Raster (32 × 32) der Wahl w */
function bauRaster(w) {
  const t = bauTeile(w),
    K = { gem: '#c03040', ...w.K, lip: w.sex === 'w' ? '#7a2830' : '#4a1818' };
  /* alle Baukasten-Charaktere werden benannte Helden: mit dem Juwel ihres Artefakts auf der Brust (wie cpxSpec) */
  return cpxFinish(cpxMale({ ...t, gem: true }, K, cpxFeinAn()), { ...t, gem: true }, K);
}
/* Einreichung (wie baukasten.js sie erwartet) */
function bauEinreichung(w, f) {
  const t = bauTeile(w),
    teile = {};
  for (const k of ['head', 'hair', 'beard', 'hat', 'top', 'body', 'gear', 'shield', 'back', 'mask']) teile[k] = t[k] || null;
  teile.spikes = t.spikes;
  teile.shade = t.shade;
  teile.face = t.face;
  teile.x = t.x;
  return {
    typ: f.typ || 'neu',
    ziel: f.ziel || '',
    vorname: (f.vorname || '').trim(),
    beiname: (f.beiname || '').trim(),
    titel: (f.titel || '').trim(),
    bio: (f.bio || '').trim(),
    eig: (f.eig || '').trim(),
    von: (f.von || '').trim(),
    notiz: (f.notiz || '').trim(),
    volk: w.fc,
    sex: w.sex,
    rolle: w.role,
    teile,
    farben: { ...w.K }
  };
}
/* Vornamen, die schon jemandem gehören (Helden und Florens' feste Namen) */
const bauVergeben = () => {
  const s = new Set();
  for (const c in HERO) s.add(HERO[c].n.split(' ')[0].toLowerCase());
  if (typeof NAMEN_FEST !== 'undefined') for (const n of NAMEN_FEST) s.add(n.toLowerCase());
  return s;
};
/* Fehler einer Einreichung (leer = in Ordnung) */
function bauFehler(e) {
  const F = [];
  if (e.typ === 'ok') return e.ziel ? F : ['Kein Charakter gewählt.'];
  if (!/^[\p{L}][\p{L}' .-]{1,19}$/u.test(e.vorname)) F.push('Vorname: 2 bis 20 Buchstaben.');
  else if (e.typ === 'neu' && bauVergeben().has(e.vorname.split(' ')[0].toLowerCase())) F.push(`Den Vornamen „${e.vorname}“ trägt schon ein Charakter – such ihn oben und ändere ihn, oder nimm einen anderen.`);
  if (e.bio.length < 10) F.push('Bio: mindestens ein Satz.');
  if (!BAU_ROLLEN[e.rolle]) F.push('Rolle wählen.');
  return F;
}
/* Helden nach Vorname (oder einem Wort des Namens) */
const bauSuche = q => {
  q = (q || '').trim().toLowerCase();
  if (q.length < 2) return [];
  return Object.keys(HERO).filter(c => HERO[c].n.toLowerCase().split(/[\s-]+/).some(t => t.startsWith(q)));
};
const bauVolkN = f => (f === '*' ? 'Wanderer (dient jedem Volk)' : (FAC[f] && FAC[f].n) || f);
const bauEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---------- Oberfläche ---------- */
if (BAU.an && typeof document !== 'undefined' && document.body && document.createElement) bauStart();
function bauStart() {
  const st = document.createElement('style');
  st.textContent = `
#bau{position:fixed;inset:0;z-index:99999;overflow:auto;background:#15171b;color:#e8e2d0;font:16px/1.4 system-ui,sans-serif;-webkit-text-size-adjust:100%}
#bau *{box-sizing:border-box}
#bau .bk-kopf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;background:#1f2228;border-bottom:2px solid #8a6d2c;position:sticky;top:0;z-index:2}
#bau h1{font-size:20px;margin:0 12px 0 0;color:#e8c050;font-weight:600}
#bau button{font:inherit;font-size:16px;min-height:44px;padding:6px 14px;border-radius:6px;border:1px solid #8a6d2c;background:#2a2e36;color:#f0e8d0;cursor:pointer}
#bau button.an{background:#8a6d2c;color:#15171b;font-weight:600}
#bau button.gross{font-size:18px;padding:10px 20px;background:#c9a24a;color:#15171b;font-weight:600}
#bau .bk-haupt{display:flex;flex-wrap:wrap;gap:16px;padding:12px;max-width:1100px;margin:0 auto}
#bau .bk-bild{flex:0 0 280px;position:sticky;top:76px;align-self:flex-start;text-align:center}
#bau .bk-bild img{width:256px;height:256px;image-rendering:pixelated;border-radius:6px;border:3px solid #8a6d2c;background:#000}
#bau .bk-bild .klein{width:64px;height:64px;border-width:2px;margin-top:6px}
#bau .bk-form{flex:1 1 420px;min-width:0}
#bau label{display:block;margin:10px 0 4px;color:#c9b88a;font-size:14px}
#bau input[type=text],#bau select,#bau textarea{width:100%;font:inherit;font-size:16px;padding:8px;border-radius:6px;border:1px solid #555;background:#0f1114;color:#f0e8d0}
#bau textarea{min-height:90px;resize:vertical}
#bau .zeile{display:flex;gap:8px;flex-wrap:wrap}#bau .zeile>*{flex:1 1 140px}
#bau details{border:1px solid #3a3e46;border-radius:6px;margin:6px 0;background:#1b1e23}
#bau summary{padding:10px 12px;cursor:pointer;font-size:17px;min-height:44px}
#bau summary small{color:#9a9080;margin-left:6px}
#bau .teile{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;padding:8px}
#bau .teil{padding:2px;border:2px solid transparent;border-radius:6px;background:#0f1114;min-height:0}
#bau .teil img{width:100%;aspect-ratio:1;image-rendering:pixelated;display:block}
#bau .teil.an{border-color:#e8c050}
#bau .teil.ohne{font-size:14px;color:#c9b88a}
#bau .farben{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}
#bau .farben label{display:flex;align-items:center;gap:6px;margin:0;font-size:15px;color:#e8e2d0}
#bau input[type=color]{width:44px;height:44px;border:none;background:none;padding:0}
#bau .meld{margin:10px 0;padding:10px;border-radius:6px;background:#2a2e36}
#bau .meld.fehl{background:#5a1a1a}#bau .meld.gut{background:#1f4a2a}
#bau .held{display:flex;gap:10px;align-items:center;padding:8px;border:1px solid #3a3e46;border-radius:6px;margin:6px 0;background:#1b1e23;width:100%;text-align:left;min-height:0}
#bau .held img{width:56px;height:56px;image-rendering:pixelated;border-radius:6px;flex:none}
#bau .held b{display:block}#bau .held span{color:#9a9080;font-size:14px}
#bau .karte{border:1px solid #3a3e46;border-radius:8px;padding:10px;margin:10px 0;background:#1b1e23}
#bau .karte .kopf{display:flex;gap:10px;align-items:center}
#bau .karte img{width:96px;height:96px;image-rendering:pixelated;border-radius:6px}
#bau .karte p{margin:6px 0;white-space:pre-wrap}
#bau .s-ja{border-color:#4a9a5a}#bau .s-nein{border-color:#9a3a3a;opacity:.7}
#bau .hinweis{color:#9a9080;font-size:14px}
#bau .handy{display:none}
@media (max-width:700px){#bau .bk-bild{position:static;flex-basis:100%}#bau .bk-bild img{width:192px;height:192px}
#bau .handy{display:block;width:56px;height:56px;image-rendering:pixelated;border-radius:50%;border:2px solid #8a6d2c;margin-left:auto}
#bau .bk-kopf h1{font-size:18px}}`;
  document.head.appendChild(st);
  const root = document.createElement('div');
  root.id = 'bau';
  document.body.appendChild(root);
  document.title = 'Charakter-Baukasten · Die Kampagne';
  const S = { reiter: 'neu', w: bauNeu('*', 'm', 'warrior'), f: { typ: 'neu' }, offen: 'head', meld: null, held: null, liste: null, key: '' };
  try {
    S.key = localStorage.getItem('bauKey') || '';
  } catch (e) {
    S.key = '';
  }
  const kat = bauKatalog(),
    bild = w => cpxBild(bauRaster(w), w.K.cl) || '',
    $ = id => document.getElementById(id);
  /* Teil-Vorschau: der ganze Charakter mit diesem Teil */
  const mitTeil = (s, k) => {
    const w = { ...S.w, face: [...S.w.face], xdeko: [...S.w.xdeko], xruest: [...S.w.xruest] };
    if (s.viel) {
      const L = w[s.k];
      if (k && !L.includes(k)) w[s.k] = [...L.slice(-(BAU.max[s.k] - 1)), k];
    } else w[s.k] = k;
    if (s.k === 'hat') w.shade = cpxSchatten(k);
    return w;
  };
  const wahl = (s, k) => (s.viel ? S.w[s.k].includes(k) : S.w[s.k] === k);
  function teilListe(s) {
    if (S.offen !== s.k) return '';
    const L = s.ohne || s.viel ? [null, ...s.L] : s.L;
    return `<div class="teile">${L.map(k => (k === null ? `<button class="teil ohne${(s.viel ? !S.w[s.k].length : !S.w[s.k]) ? ' an' : ''}" data-s="${s.k}" data-t="">ohne</button>` : `<button class="teil${wahl(s, k) ? ' an' : ''}" data-s="${s.k}" data-t="${k}" title="${k}"><img alt="" src="${bild(mitTeil(s, k))}"></button>`)).join('')}</div>`;
  }
  function editor() {
    const w = S.w,
      f = S.f,
      held = f.ziel && HERO[f.ziel];
    const R = Object.keys(BAU_ROLLEN),
      voelker = ['*', ...FK];
    return `
<div class="bk-haupt"><div class="bk-bild"><img id="bkB" alt="Vorschau" src="${bild(w)}"><br><img class="klein" id="bkBk" alt="" src="${bild(w)}">
<p class="hinweis">So erscheint der Charakter im Spiel (klein: in Listen).</p></div>
<div class="bk-form">
${held ? `<div class="meld">Du änderst <b>${bauEsc(held.n)}</b>. Die Änderung wird geprüft, bevor sie ins Spiel kommt.</div>` : ''}
<label for="bkVolk">Volk</label><select id="bkVolk">${voelker.map(v => `<option value="${v}"${v === w.fc ? ' selected' : ''}>${bauEsc(bauVolkN(v))}</option>`).join('')}</select>
<div class="zeile"><div><label for="bkSex">Geschlecht</label><select id="bkSex"><option value="m"${w.sex === 'm' ? ' selected' : ''}>männlich</option><option value="w"${w.sex === 'w' ? ' selected' : ''}>weiblich</option></select></div>
<div><label for="bkRolle">Rolle</label><select id="bkRolle">${R.map(r => `<option value="${r}"${r === w.role ? ' selected' : ''}>${BAU_ROLLEN[r].n}</option>`).join('')}</select></div></div>
<p class="hinweis">Volk und Geschlecht setzen die Bauteile auf die Grundform des Volkes zurück.</p>
<h2 style="font-size:18px;margin:16px 0 4px;color:#e8c050">Bauteile</h2>
${kat.map(s => `<details data-k="${s.k}"${S.offen === s.k ? ' open' : ''}><summary>${s.n}<small>${s.viel ? `${w[s.k].length} von ${BAU.max[s.k]}` : w[s.k] ? '' : 'ohne'} · ${s.L.length} Teile</small></summary>${teilListe(s)}</details>`).join('')}
<details data-k="farben"${S.offen === 'farben' ? ' open' : ''}><summary>Farben</summary><div class="farben" style="padding:8px">${BAU.farben.map(([k, n]) => `<label><input type="color" data-farbe="${k}" value="${w.K[k]}"> ${n}</label>`).join('')}</div>
<div style="padding:0 8px 8px"><button id="bkFarbVolk">Farben des Volkes</button></div></details>
<h2 style="font-size:18px;margin:16px 0 4px;color:#e8c050">Name und Geschichte</h2>
<div class="zeile"><div><label for="bkVor">Vorname</label><input type="text" id="bkVor" maxlength="${BAU.len.vorname}" value="${bauEsc(f.vorname)}"></div>
<div><label for="bkBei">Beiname</label><input type="text" id="bkBei" maxlength="${BAU.len.beiname}" placeholder="z. B. Eisenfaust" value="${bauEsc(f.beiname)}"></div></div>
<label for="bkTi">Kurz beschrieben</label><input type="text" id="bkTi" maxlength="${BAU.len.titel}" placeholder="z. B. Söldnerkapitänin" value="${bauEsc(f.titel)}">
<label for="bkBio">Bio (kurz, ein paar Sätze)</label><textarea id="bkBio" maxlength="${BAU.len.bio}">${bauEsc(f.bio)}</textarea>
<label for="bkEig">Eigenschaften (was kann er oder sie? Die Werte legt die Spielleitung fest)</label><textarea id="bkEig" maxlength="${BAU.len.eig}">${bauEsc(f.eig)}</textarea>
<label for="bkVon">Dein Name (freiwillig)</label><input type="text" id="bkVon" maxlength="${BAU.len.von}" value="${bauEsc(f.von)}">
${S.meld ? `<div class="meld ${S.meld[0]}">${S.meld[1]}</div>` : ''}
<p><button class="gross" id="bkSenden">Speichern und einreichen</button></p>
<p class="hinweis">Jede Einreichung wird geprüft. Angenommene Charaktere kommen mit dem nächsten Update ins Spiel.</p>
</div></div>`;
  }
  function suche() {
    const q = S.q || '',
      L = bauSuche(q),
      H = S.held && HERO[S.held];
    return `<div class="bk-haupt"><div class="bk-form">
<label for="bkQ">Vorname eines Charakters</label><input type="text" id="bkQ" value="${bauEsc(q)}" placeholder="z. B. Kaelen" autocomplete="off">
${q.length >= 2 && !L.length ? '<p class="hinweis">Niemand gefunden.</p>' : ''}
${L.map(c => `<button class="held" data-held="${c}"><img alt="" src="${cpxURL(c) || ''}"><div><b>${bauEsc(HERO[c].n)}</b><span>${bauEsc(HERO[c].ti || '')} · ${bauEsc(bauVolkN(HERO[c].hf))}</span></div></button>`).join('')}
${H ? `<div class="karte"><div class="kopf"><img alt="" src="${cpxURL(S.held) || ''}"><div><b>${bauEsc(H.n)}</b><br><span class="hinweis">${bauEsc(H.ti || '')} · ${bauEsc(bauVolkN(H.hf))}</span></div></div><p>${bauEsc(H.lore || '')}</p>
<label for="bkNotiz">Anmerkung (freiwillig)</label><input type="text" id="bkNotiz" maxlength="${BAU.len.notiz}">
<label for="bkVon2">Dein Name (freiwillig)</label><input type="text" id="bkVon2" maxlength="${BAU.len.von}" value="${bauEsc(S.f.von)}">
${S.meld ? `<div class="meld ${S.meld[0]}">${S.meld[1]}</div>` : ''}
<p class="zeile"><button class="gross" id="bkOk">✓ Passt so (Approved)</button><button id="bkAendern">✎ Ändern</button></p></div>` : ''}
</div></div>`;
  }
  function pruefen() {
    const L = S.liste;
    return `<div class="bk-haupt"><div class="bk-form">
<label for="bkKey">Schlüssel</label><div class="zeile"><input type="text" id="bkKey" value="${bauEsc(S.key)}" autocomplete="off"><button id="bkLaden">Einreichungen laden</button></div>
${S.meld ? `<div class="meld ${S.meld[0]}">${S.meld[1]}</div>` : ''}
${L ? `<p>${L.length} Einreichungen · ${L.filter(e => e.s === 'ja').length} angenommen · ${L.filter(e => !e.s).length} offen</p><p><button id="bkDatei">Angenommene als Datei herunterladen</button></p>
<p class="hinweis">Die Datei einem Thread geben: <code>node tools/baukasten.js uebernehmen &lt;Datei&gt;</code> – danach ist alles Angenommene mit dem nächsten Push im Spiel.</p>` : ''}
${(L || [])
  .slice()
  .reverse()
  .map(e => {
    const H = e.ziel && HERO[e.ziel],
      img = e.typ === 'ok' ? cpxURL(e.ziel) || '' : bauBildAus(e);
    return `<div class="karte s-${e.s || 'offen'}"><div class="kopf"><img alt="" src="${img}"><div><b>${bauEsc(e.typ === 'ok' ? (H ? H.n : e.ziel) : `${e.vorname} ${e.beiname || ''}`)}</b><br>
<span class="hinweis">${{ neu: 'Neuer Charakter', aenderung: `Änderung ${bauEsc(prName('an', H ? H.n : e.ziel, 'd'))}`, ok: 'Passt so (Approved)' }[e.typ]} · ${bauEsc(e.von || 'ohne Namen')} · ${bauEsc((e.t || '').slice(0, 16).replace('T', ' '))}</span></div></div>
${e.typ !== 'ok' ? `<p>${[e.titel ? `<b>${bauEsc(e.titel)}</b>` : '', bauEsc(bauVolkN(e.volk)), bauEsc((BAU_ROLLEN[e.rolle] || {}).n || e.rolle), e.sex === 'w' ? 'weiblich' : 'männlich'].filter(Boolean).join(' · ')}</p><p>${bauEsc(e.bio)}</p>${e.eig ? `<p><i>Eigenschaften:</i> ${bauEsc(e.eig)}</p>` : ''}` : ''}${e.notiz ? `<p><i>Anmerkung:</i> ${bauEsc(e.notiz)}</p>` : ''}
<p class="zeile"><button data-st="ja" data-id="${bauEsc(e.id)}"${e.s === 'ja' ? ' class="an"' : ''}>Annehmen</button><button data-st="nein" data-id="${bauEsc(e.id)}"${e.s === 'nein' ? ' class="an"' : ''}>Ablehnen</button></p></div>`;
  })
  .join('')}
</div></div>`;
  }
  /* Bild einer Einreichung (Prüfen) */
  function bauBildAus(e) {
    try {
      const t = e.teile,
        w = { fc: e.volk, sex: e.sex, role: e.rolle, K: e.farben, spikes: t.spikes, shade: t.shade, face: [], xdeko: [], xruest: [] };
      for (const k of ['head', 'hair', 'beard', 'hat', 'top', 'body', 'gear', 'shield', 'back', 'mask']) w[k] = t[k];
      for (const k of bauGes) w[k] = null;
      w.face = t.face || [];
      w.xruest = t.x || [];
      return bild(w);
    } catch (err) {
      return '';
    }
  }
  function zeichne() {
    const sy = root.scrollTop;
    root.innerHTML = `<div class="bk-kopf"><h1>Charakter-Baukasten</h1>
<button data-reiter="neu"${S.reiter === 'neu' ? ' class="an"' : ''}>Neu bauen</button><button data-reiter="suche"${S.reiter === 'suche' ? ' class="an"' : ''}>Bestehenden suchen</button><button data-reiter="pruefen"${S.reiter === 'pruefen' ? ' class="an"' : ''}>Prüfen</button>
${S.reiter === 'neu' ? `<img class="handy" id="bkBm" alt="" src="${bild(S.w)}">` : ''}</div>
${S.reiter === 'neu' ? editor() : S.reiter === 'suche' ? suche() : pruefen()}`;
    root.scrollTop = sy;
  }
  /* nur die Vorschau neu malen (beim Tippen) */
  const vorschau = () => {
    const u = bild(S.w);
    if ($('bkB')) $('bkB').src = u;
    if ($('bkBk')) $('bkBk').src = u;
    if ($('bkBm')) $('bkBm').src = u;
  };
  const leseForm = () => {
    const v = id => ($(id) ? $(id).value : '');
    if ($('bkVor')) Object.assign(S.f, { vorname: v('bkVor'), beiname: v('bkBei'), titel: v('bkTi'), bio: v('bkBio'), eig: v('bkEig'), von: v('bkVon') });
    if ($('bkVon2')) S.f.von = v('bkVon2');
  };
  async function senden(e) {
    const F = bauFehler(e);
    if (F.length) {
      S.meld = ['fehl', F.map(bauEsc).join('<br>')];
      return zeichne();
    }
    S.meld = ['', 'Wird gesendet …'];
    zeichne();
    let r = null;
    try {
      r = await fetch('/api/baukasten', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(e) });
    } catch (err) {
      r = null;
    }
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r) S.meld = ['fehl', 'Kein Server erreichbar. Im Test-Build bleibt es bei der Vorschau – eingereicht wird nur unter /baukasten.'];
    else if (r.status === 429) S.meld = ['fehl', 'Zu schnell hintereinander – bitte 20 Sekunden warten und noch einmal speichern.'];
    else if (!r.ok) S.meld = ['fehl', `Speichern ging nicht: ${bauEsc(j.error || 'Fehler ' + r.status)}.`];
    else S.meld = ['gut', e.typ === 'ok' ? 'Danke! Deine Zustimmung ist vermerkt.' : 'Gespeichert. Der Charakter wird geprüft; angenommen kommt er mit dem nächsten Update ins Spiel.'];
    zeichne();
  }
  async function laden() {
    S.key = ($('bkKey') && $('bkKey').value.trim()) || S.key;
    try {
      localStorage.setItem('bauKey', S.key);
    } catch (e) {
      /* ohne Speicher: Schlüssel nur für diese Sitzung */
    }
    try {
      const r = await fetch('/api/baukasten', { headers: { 'X-Bau-Key': S.key } });
      if (!r.ok) throw new Error(r.status === 403 ? 'Schlüssel stimmt nicht' : 'Fehler ' + r.status);
      S.liste = await r.json();
      S.meld = null;
    } catch (err) {
      S.liste = null;
      S.meld = ['fehl', bauEsc(err.message)];
    }
    zeichne();
  }
  root.addEventListener('click', ev => {
    const b = ev.target.closest('button,summary');
    if (!b) return;
    if (b.tagName === 'SUMMARY') {
      ev.preventDefault();
      const k = b.parentElement.dataset.k;
      S.offen = S.offen === k ? null : k;
      leseForm();
      return zeichne();
    }
    const d = b.dataset;
    if (d.reiter) {
      leseForm();
      S.reiter = d.reiter;
      S.meld = null;
      if (d.reiter === 'neu' && S.f.typ === 'ok') S.f = { typ: 'neu' };
      return zeichne();
    }
    if (d.s !== undefined) {
      const s = kat.find(x => x.k === d.s),
        k = d.t || null;
      if (s.viel) {
        const L = S.w[s.k];
        S.w[s.k] = !k ? [] : L.includes(k) ? L.filter(x => x !== k) : [...L.slice(-(BAU.max[s.k] - 1)), k];
      } else S.w[s.k] = k;
      if (s.k === 'hat') S.w.shade = cpxSchatten(k);
      leseForm();
      return zeichne();
    }
    if (d.held) {
      S.held = d.held;
      S.meld = null;
      return zeichne();
    }
    if (d.st) {
      return fetch('/api/baukasten/status', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Bau-Key': S.key }, body: JSON.stringify({ id: d.id, s: d.st }) })
        .then(r => {
          if (!r.ok) throw new Error('Fehler ' + r.status);
          const e = S.liste.find(x => x.id === d.id);
          if (e) e.s = d.st;
          zeichne();
        })
        .catch(err => {
          S.meld = ['fehl', bauEsc(err.message)];
          zeichne();
        });
    }
    switch (b.id) {
      case 'bkFarbVolk':
        S.w.K = bauFarben(S.w.fc);
        leseForm();
        return zeichne();
      case 'bkSenden':
        leseForm();
        return senden(bauEinreichung(S.w, S.f));
      case 'bkOk':
        leseForm();
        return senden({ typ: 'ok', ziel: S.held, von: S.f.von, notiz: $('bkNotiz') ? $('bkNotiz').value : '' });
      case 'bkAendern': {
        const w = bauAusHeld(S.held),
          H = HERO[S.held],
          nm = H.n.split(' ');
        if (!w) return;
        S.w = w;
        S.f = { typ: 'aenderung', ziel: S.held, vorname: nm[0], beiname: nm.slice(1).join(' '), titel: H.ti || '', bio: H.lore || '', eig: '', von: S.f.von || '' };
        S.reiter = 'neu';
        S.meld = null;
        root.scrollTop = 0;
        return zeichne();
      }
      case 'bkLaden':
        return laden();
      case 'bkDatei': {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(S.liste.filter(e => e.s === 'ja'), null, 1)], { type: 'application/json' }));
        a.download = 'baukasten-angenommen.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        return;
      }
    }
  });
  root.addEventListener('change', ev => {
    const t = ev.target;
    if (t.id === 'bkVolk' || t.id === 'bkSex') {
      leseForm();
      const fc = $('bkVolk').value,
        sex = $('bkSex').value;
      S.w = bauNeu(fc, sex, S.w.role);
      return zeichne();
    }
    if (t.id === 'bkRolle') S.w.role = t.value;
  });
  root.addEventListener('input', ev => {
    const t = ev.target;
    if (t.dataset && t.dataset.farbe) {
      S.w.K[t.dataset.farbe] = t.value;
      return vorschau();
    }
    if (t.id === 'bkQ') {
      S.q = t.value;
      S.held = null;
      zeichne();
      const q = $('bkQ');
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
  });
  /* nach dem Ändern einer Farbe die Teil-Vorschauen nachziehen */
  root.addEventListener('change', ev => ev.target.dataset && ev.target.dataset.farbe && (leseForm(), zeichne()));
  zeichne();
}
