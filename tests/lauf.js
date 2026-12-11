/* Kern des Testlaufs: eine Testdatei im VM-Kontext ausführen (Spielmodule + DOM-Ersatz + Testcode).
   Benutzt von tests/run.js (normaler Lauf), tools/abdeckung.js (welche Module braucht welcher Test) und tools/schnell.js.

   Feste Zufallssaat (Florens, 5.12., Ideenliste Punkt 18): Math.random ist im Testlauf ein Zufallsgenerator mit fester
   Saat je Testdatei – derselbe Lauf ergibt immer dasselbe, ein Fehler lässt sich nachstellen.
     SAAT=<zahl>   andere Saat (alle Dateien)          SAAT=zufall   echter Zufall wie früher
   Die Saat steht in der Ausgabe, wenn sie nicht die Standard-Saat ist. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const lade = require('../tools/lade');

const STUB = `const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;`;

/* Ereignisse (33-events) sind aus; t_events.js stellt sie mit EVQ0 wieder her. Benannte Helden (33-heroes) kommen
   zufällig ins Pack, nach Siegen und auf besonderen Feldern; damit die übrigen Tests nicht zufällig scheitern, sind diese
   Funde im Testlauf aus. t_heroes.js stellt sie wieder her. Ebenso neutrale Heere, Boss-Schlachten und Gefährten als Feldherren der
   KI-Heere (FOEQ.gef; t_gefaehrten und t_feldherren setzen es selbst). */
const HOFF =
  "const HEROQ0 = typeof HEROQ !== 'undefined' ? { ...HEROQ } : {}; if (typeof HEROQ !== 'undefined') Object.assign(HEROQ, { pack: 0, rec: 0, win: 0, spec: 0 }); const EVQ0 = typeof EVQ !== 'undefined' ? { ...EVQ } : {}; if (typeof EVQ !== 'undefined') EVQ.p = 0; if (typeof TMQ !== 'undefined') TMQ.win = 0; if (typeof GLQ !== 'undefined') GLQ.scar = 0; if (typeof NEUQ !== 'undefined') NEUQ.p = 0; if (typeof BOSSQ !== 'undefined') BOSSQ.on = 0; if (typeof KOMPQ !== 'undefined') KOMPQ.aus = 1; if (typeof FOEQ !== 'undefined') FOEQ.gef = 0;";

/* Saat je Datei: Standard 1, gemischt mit dem Dateinamen (jede Datei bekommt ihre eigene, feste Folge) */
const SAAT = process.env.SAAT || '1';
const saatVon = f => {
  let h = 2166136261 >>> 0;
  for (const c of path.basename(f) + ':' + SAAT) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
};
/* mulberry32 – kurz, schnell, gut genug für Spieltests */
const zufall = s => `Math.random=(()=>{let a=${s}>>>0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();`;

/* Spielmodule einmal je Prozess lesen; mit Lage jedes Moduls im Gesamttext (für die Abdeckung) */
let SPIEL = null;
function spiel() {
  if (SPIEL) return SPIEL;
  const L = lade.liste(),
    SRC = path.join(__dirname, '..', 'src'),
    teile = [],
    lage = [];
  let pos = 0;
  for (const f of L) {
    const t = fs.readFileSync(path.join(SRC, f), 'utf8');
    lage.push({ f, a: pos, b: pos + t.length });
    teile.push(t);
    pos += t.length + 1;
  }
  return (SPIEL = { text: teile.join('\n'), lage });
}

/* Eine Testdatei ausführen. opt.marke(): wird aufgerufen, wenn die Module geladen sind und der Test beginnt
   (tools/abdeckung.js setzt dort die Zählung zurück). Ergebnis: { name, ok, bad: [Zeilen], ms, fehler, kopf } */
function laufe(f, opt = {}) {
  const test = fs.readFileSync(f, 'utf8'),
    out = [],
    G = spiel(),
    ctx = vm.createContext({ console: { log: (...a) => out.push(a.join(' ')) }, process: { exitCode: 0, env: process.env }, URL, __marke: opt.marke || (() => 0) }),
    rnd = SAAT === 'zufall' ? '' : zufall(saatVon(f)),
    kopf = `${STUB}\n${rnd}\n{\n`,
    quelle = `${kopf}${G.text}\n${HOFF}\n__marke();\n${test}\n}`,
    t0 = Date.now();
  try {
    vm.runInContext(quelle, ctx, { filename: path.basename(f) });
  } catch (e) {
    out.push('FAIL Absturz: ' + e.message + ' @' + String(e.stack).split('\n').slice(1, 9).join(' | '));
  }
  const bad = out.filter(l => l.startsWith('FAIL')),
    ok = out.filter(l => l.startsWith('ok')).length;
  return { name: path.basename(f), ok, bad, ms: Date.now() - t0, fehler: !!(bad.length || ctx.process.exitCode), kopf: kopf.length, out };
}

const alleTests = () =>
  fs
    .readdirSync(__dirname)
    .filter(f => /^t_.*\.js$/.test(f))
    .map(f => path.join(__dirname, f));

const zeile = r => `${r.name}: ${r.ok} ok, ${r.bad.length} Fehler (${(r.ms / 1000).toFixed(1).replace('.', ',')} s)` + (SAAT !== '1' ? ` [Saat ${SAAT}]` : '');

module.exports = { laufe, spiel, alleTests, zeile, SAAT };
