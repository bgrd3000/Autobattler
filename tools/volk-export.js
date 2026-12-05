/* Fertige Werte je Einheit (Umbau Stufe 3+4, claude/umbau-stufe-3.md): schreibt aus dem geladenen Spiel für jedes Volk
   eine Tabelle aller Einheiten mit ihren Endwerten – so, wie sie nach allen Wertschichten (UBASE, derive, tune, SPD, TR,
   TRX, HORDE, SPF, UDX, setDens, UDROP, UCUT, BALFIX, CRITU, Rollen, seltene Einheiten, Balance, geheime Abarten) im
   Spiel stehen. Dazu, was das Völker-Register für eine Anmeldung braucht: Rolle, Rezept(e), Eltern, Formation, Art.
   Die Dateien sind die Soll-Tabelle für den Umbau (je Einheit eine Zeile, lesbar im Diff) und später die Quelle der
   Volkspakete unter src/inhalt/voelker/<kürzel>/.

     node tools/volk-export.js            schreibt tests/golden/werte/<volk>.json
     node tools/volk-export.js pruef      vergleicht das Spiel mit den Dateien; nennt Einheit und Feld jeder Abweichung
     node tools/volk-export.js paket zw   schreibt src/inhalt/voelker/zw/zw-einheiten.js: die Einheiten des Volkes mit den
                                          Werten am Ende der alten Wertfolge (nach 19-fertig-ende.js) als UFERTIG-Zeilen
   Umgebung: RD (Quellordner, Standard src/) */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const { quelle } = require('./lade');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const OUT = path.join(__dirname, '..', 'tests', 'golden', 'werte');
const stub = `const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'x'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;globalThis.performance={now:()=>0};`;
/* im Spiel: je Einheit die Zeile zusammenstellen (Reihenfolge wie in U) */
const sammeln = `
const rez = {};
for (const f in RECF) for (const r in RECF[f]) (rez[RECF[f][r]] = rez[RECF[f][r]] || []).push(r);
const ohneF = o => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'function' ? 'ƒ' + v.toString().length : v)));
const T = {};
Object.keys(U).forEach((t, i) => {
  const u = U[t],
    f = u.fac || (u.king ? 'lager' : u.cre ? 'wesen' : 'ohne');
  (T[f] = T[f] || {})[t] = {
    nr: i,
    art: u.king ? 'lager' : u.cre ? 'wesen' : u.rsec ? 'geheim' : u.rare ? 'selten' : u.tier === 1 ? 'grund' : 'kombi',
    rolle: typeof ROLE !== 'undefined' ? ROLE[t] : undefined,
    rezept: rez[t],
    form: typeof FMX !== 'undefined' ? FMX[t] : undefined,
    krit: typeof CRITU !== 'undefined' && CRITU[t] ? CRITU[t] : undefined,
    werte: ohneF(u)
  };
});
__out(JSON.stringify(T));`;
if (process.argv[2] === 'paket') {
  const { liste } = require('./lade');
  const f = process.argv[3],
    L = liste(RD),
    ende = L.findIndex(x => path.basename(x) === '19-fertig-ende.js');
  if (!f || ende < 0) throw new Error('Aufruf: paket <volk>; die Ladeliste braucht 19-fertig-ende.js');
  let snap = null,
    form = {};
  const src = L.map((x, i) => fs.readFileSync(path.join(RD, x), 'utf8') + (i === ende ? `\n;__snap(JSON.stringify(Object.fromEntries(Object.entries(U).filter(([t, u]) => (${JSON.stringify(f)} === 'lager' ? u.king : u.fac === ${JSON.stringify(f)})))), ${JSON.stringify(f)} === 'lager' ? 'Armeelager' : FAC[${JSON.stringify(f)}].n, JSON.stringify(FMX));` : '')).join('\n');
  let name = f;
  const c2 = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { env: {} }, URL, __snap: (s, n, fm) => ((snap = JSON.parse(s)), (name = n), (form = JSON.parse(fm))) });
  vm.runInContext(`${stub}\n{\n${src}\n}`, c2, { filename: 'volk-paket' });
  const ids = Object.keys(snap);
  const js = (v, top) => (Array.isArray(v) ? '[' + v.map(x => js(x)).join(', ') + ']' : v && typeof v === 'object' ? '{ ' + Object.entries(v).map(([k, x]) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + js(x)).join(', ') + ' }' : typeof v === 'string' ? "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" : String(v));
  const art = u => (u.king ? 'Armeelager' : u.cre ? 'Elementarwesen' : u.rare ? 'seltene Einheiten' : u.tier === 1 ? 'Grundeinheiten' : 'Kombinationen · Stufe ' + u.tier);
  let out = `/* Autobattler · ${name}: Einheiten mit fertigen Werten (Umbau Stufe 3+4, claude/umbau-stufe-3.md).\n   Eine Zeile je Einheit ist ihr ganzer Wertesatz – LP (hp), Angriff (atk), Rüstung (arm), Initiative (ini), Wert (val),\n   Tempo (spd), Mann (tr), Glieder (rk), LP je Mann (lpm), Dichte (den), Disziplin (dis) und alle Fähigkeiten.\n   Ändern: die Zahl in der Zeile ändern (hp und lpm gehören zusammen: hp = tr × lpm). Keine Korrekturtabelle dahinter.\n   Rezepte, Eltern, Rollen und die Reihenfolge stehen noch in 11-units.js / 18-roles.js / 18-rare.js (Übergang, 10-fertig.js).\n   Erzeugt mit: node tools/volk-export.js paket ${f} */\nObject.assign(UFERTIG, {\n`;
  let last = '';
  ids.forEach((t, i) => {
    const a = art(snap[t]);
    if (a !== last) out += `  /* ${a} */\n`;
    last = a;
    out += `  ${t}: ${js(snap[t])}${i < ids.length - 1 ? ',' : ''}\n`;
  });
  out += '});\n' + (ids.some(t => form[t]) ? '/* Formation je Einheit */\nObject.assign(UFORM, { ' + ids.filter(t => form[t]).map(t => `${t}: '${form[t]}'`).join(', ') + ' });\n' : '');
  const dir = path.join(RD, 'inhalt', 'voelker', f);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, f + '-einheiten.js'), out);
  console.log(`${f}: ${ids.length} Einheiten → inhalt/voelker/${f}/${f}-einheiten.js`);
  process.exit(0);
}
let T = null;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { env: {} }, URL, __out: s => (T = JSON.parse(s)) });
vm.runInContext(`${stub}\n{\n${quelle(RD)}\n${sammeln}\n}`, ctx, { filename: 'volk-export' });

/* eine Zeile je Einheit, Felder in fester Reihenfolge – damit ein Diff genau die geänderte Einheit zeigt */
const zeile = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v));
const text = V => '{\n' + Object.keys(V).map(t => `${JSON.stringify(t)}: ${zeile(V[t])}`).join(',\n') + '\n}\n';

if (process.argv[2] === 'pruef') {
  let bad = 0,
    n = 0;
  const soll = Object.fromEntries(fs.readdirSync(OUT).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8'))]));
  for (const f of new Set([...Object.keys(soll), ...Object.keys(T)])) {
    const A = soll[f] || {},
      B = T[f] || {};
    for (const t of new Set([...Object.keys(A), ...Object.keys(B)])) {
      n++;
      if (!A[t] || !B[t]) {
        bad++;
        console.log(`FAIL ${f} ${t}: ${A[t] ? 'fehlt im Spiel' : 'neu im Spiel (nicht in der Soll-Tabelle)'}`);
        continue;
      }
      const a = { ...A[t], ...Object.fromEntries(Object.entries(A[t].werte).map(([k, v]) => ['werte.' + k, v])) },
        b = { ...B[t], ...Object.fromEntries(Object.entries(B[t].werte).map(([k, v]) => ['werte.' + k, v])) };
      delete a.werte;
      delete b.werte;
      const ks = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
      if (ks.length) {
        bad++;
        console.log(`FAIL ${f} ${t} (${B[t].werte.n}): ` + ks.map(k => `${k} ${JSON.stringify(a[k])} → ${JSON.stringify(b[k])}`).join('; '));
      }
    }
  }
  console.log(`werte: ${n - bad} ok, ${bad} Fehler`);
  process.exit(bad ? 1 : 0);
}
fs.mkdirSync(OUT, { recursive: true });
for (const f in T) fs.writeFileSync(path.join(OUT, f + '.json'), text(T[f]));
console.log(Object.entries(T).map(([f, V]) => `${f} ${Object.keys(V).length}`).join(', '));
