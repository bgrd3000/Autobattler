/* Liste aller Gegenstände für tools/uikit/apply.py (rel.json): id, Name, Platz, Element.
   Aufruf: node tools/uikit/rel_json.js > rel.json   (lädt das Spiel wie tests/run.js, ohne Browser) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', '..', 'src'), JS = path.join(SRC, 'js');
const order = JSON.parse(fs.readFileSync(path.join(SRC, 'order.json'), 'utf8'));
const hold = (JSON.parse(fs.readFileSync(path.join(SRC, 'build.json'), 'utf8')).hold || []);
const game = order.filter(f => !hold.includes(f)).map(f => fs.readFileSync(path.join(JS, f), 'utf8')).join('\n');
const stub = `const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
globalThis.document={currentScript:{src:'x'},getElementById:()=>mkEl(),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;`;
let out = [];
const ctx = vm.createContext({ console: { log() {} }, process: { env: {} }, URL, OUT: o => (out = o) });
vm.runInContext(`${stub}\n{\n${game}\nOUT(Object.keys(RELI).filter(id => !id.startsWith('fx') && RELI[id]).map(id => ({ id, n: RELI[id].n, sl: RELI[id].sl, el: RELI[id].el || '' })));\n}`, ctx);
process.stdout.write(JSON.stringify(out, null, 0) + '\n');
