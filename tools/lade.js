/* Ladehilfe für Tests und Werkzeuge: Liste und Quelltext der Spielmodule in Ladereihenfolge.
   Neuer Aufbau (seit dem Umbau, claude/umbau-geruest-module.md): <RD>/module.json mit Pfaden unter <RD> und "hold".
   Alter Aufbau (frühere Stände, z. B. ein aus dem Test-Build geladener Ordner): <RD>/order.json + <RD>/js/ + build.json.
     const { quelle, liste } = require('./lade');   quelle(RD)  → ein Text, ohne die Module unter "hold"
     quelle(RD, { hold: true })  → mit den zurückgehaltenen Modulen;   liste(RD) → Pfade relativ zu RD */
const fs = require('fs'),
  path = require('path');
const SRC = path.join(__dirname, '..', 'src');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
function liste(RD = SRC, opt = {}) {
  const mj = path.join(RD, 'module.json');
  let L, hold;
  if (fs.existsSync(mj)) {
    const m = json(mj);
    L = m.module;
    hold = m.hold || [];
  } else {
    const bj = path.join(RD, 'build.json');
    L = json(path.join(RD, 'order.json')).map(f => 'js/' + f);
    hold = (fs.existsSync(bj) ? json(bj).hold || [] : []).map(f => 'js/' + f);
  }
  return opt.hold ? L : L.filter(f => !hold.includes(f));
}
const quelle = (RD = SRC, opt = {}) =>
  liste(RD, opt)
    .map(f => fs.readFileSync(path.join(RD, f), 'utf8'))
    .join('\n');
/* Pfad eines Moduls nach seinem Dateinamen (z. B. '40-itemspr.js') */
const pfad = (name, RD = SRC) => {
  const f = liste(RD, { hold: true }).find(x => path.basename(x) === name);
  if (!f) throw new Error('Modul nicht in der Ladeliste: ' + name);
  return path.join(RD, f);
};
module.exports = { SRC, liste, quelle, pfad };
