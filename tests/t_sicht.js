// Sichtkegel gleiten zwischen den Schlachtschritten (41-sicht.js)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const camp = Object.keys(U).find(k => U[k].king);
  const fr = (x, fa) => ({ us: [{ id: 1, side: 0, t: 'bAX', x, y: 100, fa, d: 4, vr: 30, r: 3 }, { id: 2, side: 0, t: camp, x: 60, y: 140, fa: 0, d: 0, vr: 20, r: 5 }, { id: 3, side: 1, t: 'bAX', x: 60, y: 20, fa: 0, d: 4, vr: 30, r: 3 }] });
  S.fid = 7; S.spd = 200; S.fi = 0;
  const m0 = fogSVG(fr(50, -Math.PI / 2));
  chk(/<mask id="fm">/.test(m0) && /id="fmg"/.test(m0) && /class="fogm"/.test(m0), 'Maske mit eigener Gruppe für die Kegel');
  chk((m0.match(/<path/g) || []).length === 1 && /r="20.0"/.test(m0), 'nur eigene Regimenter: ein Kegel, Lager rundum');
  S.fi = 1;
  fogSVG(fr(70, Math.PI));          /* nächster Schritt: Sprung von 50 auf 70, Blick von oben nach links */
  chk(FG.cur.get(1).x === 50, 'neuer Schritt: Maske beginnt am alten Stand');
  fogStep(FG.t0 + 100);
  const h = FG.cur.get(1);
  chk(Math.abs(h.x - 60) < 1e-9, 'nach halber Schrittzeit halber Weg (x ' + h.x + ')');
  chk(Math.abs(h.fa - (-3 * Math.PI / 4)) < 1e-9, 'Blick dreht auf kürzestem Weg (' + h.fa.toFixed(3) + ')');
  fogStep(FG.t0 + 250);
  chk(FG.cur.get(1).x === 70 && !FG.from, 'nach der Schrittzeit am neuen Stand, Schleife endet');
  S.fi = 1; fogSVG(fr(70, Math.PI));
  chk(FG.cur.get(1).x === 70 && !FG.from, 'derselbe Schritt neu gezeichnet: kein neues Gleiten');
  S.fi = 9; fogSVG(fr(90, 0));
  chk(FG.cur.get(1).x === 90 && !FG.from, 'Sprung (Vorspulen): sofort am Ziel');
  S.fid = 8; S.fi = 10; fogSVG(fr(40, 0));
  chk(FG.cur.get(1).x === 40 && !FG.from, 'neue Schlacht: sofort am Ziel');
}
// Leistung (3.12.): im Browser liegt der Nebel auf einer Zeichenfläche – Löcher werden ausgestanzt
{
  const calls = [];
  const g = {
    canvas: { width: 480, height: 600 }, globalCompositeOperation: 'source-over', fillStyle: '',
    setTransform() {}, clearRect() {}, beginPath() {}, moveTo() {}, closePath() {},
    fillRect(...a) { calls.push(['rect', this.globalCompositeOperation, ...a]); },
    arc(x, y, r) { calls.push(['arc', this.globalCompositeOperation, x, y, r]); },
    fill() { calls.push(['fill', this.globalCompositeOperation]); }
  };
  const m = new Map([[1, { x: 50, y: 100, fa: -Math.PI / 2, d: 4, vr: 30, r: 3, k: 0 }], [2, { x: 60, y: 140, fa: 0, d: 0, vr: 20, r: 5, k: 1 }]]);
  fogPaint(g, m, 4);
  chk(calls[0][0] === 'rect' && calls[0][1] === 'source-over' && g.fillStyle === '#000', 'Zeichenfläche: erst die dunkle Fläche, dann die Löcher');
  const cut = calls.filter(c => c[0] === 'fill' && c[1] === 'destination-out').length;
  chk(cut === 3, 'drei Löcher: Kegel, Nahsicht, Lager (' + cut + ')');
  chk(calls.some(c => c[0] === 'arc' && c[4] === 20 && c[2] === 60), 'Lager rundum mit seiner Sichtweite');
  chk(g.globalCompositeOperation === 'source-over', 'danach wieder normales Zeichnen');
}
