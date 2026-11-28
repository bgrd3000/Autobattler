/* Autobattler · Aufstellbares aus Sammelboni: Wachtürme (Stein) und Arkane Augen (Arkan)
   Spieler: S.pieces = [{ k: 'twr' | 'eye', x, y }] – beim Aufstellen per Ziehen verschiebbar.
   Gegner: werden automatisch gesetzt. */
const EYER = [0, 15, 22, 30] /* Radius des Arkanen Auges je Arkan-Stufe */,
  PIECE_HIT = 3.2;
const eyeCount = L => (L >= 3 ? 2 : L >= 1 ? 1 : 0);
/* Zahl der Türme und Augen an die Sammelboni anpassen; neue bekommen Standardplätze */
function syncPieces(reset) {
  const b = bonus(S.col),
    want = { twr: b.towers, eye: eyeCount(b.eye) };
  if (reset || !S.pieces) S.pieces = [];
  for (const k of ['twr', 'eye']) {
    const have = S.pieces.filter(p => p.k === k);
    for (let i = have.length; i < want[k]; i++) S.pieces.push(defaultPiece(k, i));
    for (let i = want[k]; i < have.length; i++) S.pieces.splice(S.pieces.indexOf(have[i]), 1);
  }
}
function defaultPiece(k, i) {
  if (latBuild()) return withFrame(S.map, () => defaultPiece(k, i));
  if (k === 'eye') return { k, x: GW * (i ? 0.7 : 0.35), y: GH * 0.3 };
  const R = baked(S.map);
  for (let n = 0; n < 200; n++) {
    const x = GW * (0.2 + 0.3 * i) + (Math.random() - 0.5) * (6 + n * 0.3),
      y = ZY + 6 + Math.random() * 10;
    if (pieceOK({ k }, x, y, R)) return { k, x: +x.toFixed(1), y: +y.toFixed(1) };
  }
  return { k, x: GW * (0.2 + 0.3 * i), y: ZY + 8 };
}
/* Türme nur in der eigenen Aufstellungszone auf festem Boden, Augen überall */
function pieceOK(p, x, y, R) {
  if (latBuild()) return withFrame(S.map, () => pieceOK(p, x, y, R));
  if (x < 1 || x > GW - 1 || y < 1 || y > GH - 1) return false;
  if (p.k === 'eye') return true;
  return y >= ZY + 2 && spotRect(R || baked(S.map), 'siege', x, y, 3.6, 3.6);
}
function movePiece(p, x, y) {
  if (latBuild()) return withFrame(S.map, () => movePiece(p, x, y));
  if (!pieceOK(p, x, y)) {
    S.msg = p.k === 'twr' ? 'Türme nur in deinem Aufstellungsstreifen und nicht im Wasser.' : '';
    return;
  }
  p.x = +x.toFixed(1);
  p.y = +y.toFixed(1);
  S.msg = '';
}
const pieceAt = (x, y) => (S.pieces || []).find(p => Math.hypot(p.x - x, p.y - y) <= PIECE_HIT);
/* Für die Schlacht: Turm-Einheiten und Augen einer Seite */
function towerUnits(pcs) {
  return pcs
    .filter(p => p.k === 'twr')
    .map(p => {
      const u = mk('TWR', '');
      u.pos = { x: p.x, y: p.y };
      return u;
    });
}
const eyeList = (pcs, L) =>
  pcs.filter(p => p.k === 'eye').map(p => ({ x: p.x, y: p.y, r: EYER[Math.min(3, L)] }));
/* Gegner: Türme vor dem eigenen Lager, Augen über deiner Seite */
function aiPieces(col) {
  const b = bonus(col),
    T = Array.from({ length: b.towers }, () => mk('TWR', ''));
  place(T, 1, S.map);
  const pcs = T.map(u => ({ k: 'twr', x: u.pos.x, y: u.pos.y }));
  for (let i = 0; i < eyeCount(b.eye); i++) pcs.push({ k: 'eye', x: GW * (i ? 0.3 : 0.65), y: GH * 0.7 });
  return pcs;
}
/* Zeichnen (Aufstellung): Turm als Zinnen-Symbol, Auge mit Sichtkreis */
function piecesSVG(pcs, live) {
  const L = lvl(S.col, 'a');
  return (pcs || [])
    .map(p =>
      p.k === 'eye'
        ? `<g class="peye"><circle cx="${p.x}" cy="${p.y}" r="${EYER[Math.min(3, L)]}" class="peyr"/><ellipse cx="${p.x}" cy="${p.y}" rx="2.4" ry="1.4" class="peyo"/><circle cx="${p.x}" cy="${p.y}" r="0.8" class="peyp"/></g>`
        : live
          ? ''
          : `<g class="ptwr"><rect x="${p.x - 1.6}" y="${p.y - 1.6}" width="3.2" height="3.2" rx="0.3"/><path d="M${p.x - 1.6} ${p.y - 1.6}v-0.8h0.8v0.5h0.8v-0.5h0.8v0.5h0.8v-0.5h0.8v0.8z"/></g>`
    )
    .join('');
}
