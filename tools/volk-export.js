/* Soll-Tabelle der Einheiten (Umbau, claude/umbau-stufe-4.md): schreibt aus dem geladenen Spiel für jedes Volk eine
   Tabelle aller Einheiten, wie sie im Spiel stehen – Werte, Rolle, Rezept(e), Formation, Krit, Platz in der Liste.
   Je Einheit eine Zeile, lesbar im Diff. Quelle der Werte sind die Pakete (src/inhalt/voelker/<kürzel>/).

     node tools/volk-export.js            schreibt tests/golden/werte/<volk>.json
     node tools/volk-export.js pruef      vergleicht das Spiel mit den Dateien; nennt Einheit und Feld jeder Abweichung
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
