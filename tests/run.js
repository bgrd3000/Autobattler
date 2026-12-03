/* Testlauf ohne Browser: lädt alle Spielmodule in Ladereihenfolge mit einem DOM-Ersatz und führt die Testdateien aus.
   Aufruf: node tests/run.js [datei ...]   (ohne Angabe: alle t_*.js) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* Quellmodule: im Repo unter src/ (Reihenfolge src/order.json), im alten Deploy-Ordner unter public/js */
const SRC = path.join(__dirname, '..', 'src');
const JS = fs.existsSync(SRC) ? path.join(SRC, 'js') : path.join(__dirname, '..', 'public', 'js');
const order = JSON.parse(fs.readFileSync(fs.existsSync(SRC) ? path.join(SRC, 'order.json') : path.join(JS, 'order.json'), 'utf8'));
/* Module, die das Release noch zurückhält (src/build.json, "hold"), fehlen auch im Test – geprüft wird, was ausgeliefert wird */
const BJ = path.join(SRC, 'build.json');
const hold = fs.existsSync(BJ) ? JSON.parse(fs.readFileSync(BJ, 'utf8')).hold || [] : [];
const game = order.filter(f => !hold.includes(f)).map(f => fs.readFileSync(path.join(JS, f), 'utf8')).join('\n');

const stub = `const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;`;

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.readdirSync(__dirname).filter(f => /^t_.*\.js$/.test(f)).map(f => path.join(__dirname, f));

/* Ereignisse (33-events) sind ebenso aus; t_events.js stellt sie mit EVQ0 wieder her.
   Benannte Helden (33-heroes) kommen zufällig ins Pack, nach Siegen und auf besonderen Feldern; damit die übrigen Tests
   (z. B. „14 Steine bekommen“) nicht zufällig scheitern, sind diese Funde im Testlauf aus. t_heroes.js stellt sie wieder her. */
const HOFF = "const HEROQ0 = typeof HEROQ !== 'undefined' ? { ...HEROQ } : {}; if (typeof HEROQ !== 'undefined') Object.assign(HEROQ, { pack: 0, rec: 0, win: 0, spec: 0 }); const EVQ0 = typeof EVQ !== 'undefined' ? { ...EVQ } : {}; if (typeof EVQ !== 'undefined') EVQ.p = 0; if (typeof TMQ !== 'undefined') TMQ.win = 0; if (typeof GLQ !== 'undefined') GLQ.scar = 0; if (typeof NEUQ !== 'undefined') NEUQ.p = 0; if (typeof WELTQ !== 'undefined') WELTQ.off = 1;";
let fail = 0;
for (const f of files) {
  const test = fs.readFileSync(f, 'utf8');
  const out = [];
  const ctx = vm.createContext({ console: { log: (...a) => out.push(a.join(' ')) }, process: { exitCode: 0, env: process.env }, URL });
  try {
    vm.runInContext(`${stub}\n{\n${game}\n${HOFF}\n${test}\n}`, ctx, { filename: path.basename(f) });
  } catch (e) {
    out.push('FAIL Absturz: ' + e.message + ' @' + String(e.stack).split('\n').slice(1, 9).join(' | '));
  }
  const bad = out.filter(l => l.startsWith('FAIL'));
  const ok = out.filter(l => l.startsWith('ok')).length;
  if (ctx.process.exitCode) fail++;
  fail += bad.length ? 1 : 0;
  console.log(`${path.basename(f)}: ${ok} ok, ${bad.length} Fehler`);
  bad.forEach(l => console.log('  ' + l));
}
process.exit(fail ? 1 : 0);
