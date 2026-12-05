// Große Karten: Aufstellungszone, KI-Aufstellung und Strategie-Aufstellung am eigenen Rand, nicht in der Mitte
const click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});
const chk=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok',m)};
globalThis.clearTimeout=()=>0;const LS={};globalThis.localStorage={getItem:k=>(k in LS?LS[k]:null),setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
cfgStore({n:2,nb:3,facs:FK.slice(),seat:[],army:'T'});newRun();click('fac','ba');click('autoD');
const big=MAPS.findIndex(M=>M.big),small=MAPS.findIndex(M=>!M.big);
for(const [i,v] of [[small,0],[small,4],[big,0],[big,4]]){
  S.map={i,n:MAPS[i].n,mods:[],v};
  const nm=MAPS[i].n+(v?' seitlich':'');
  withFrame(S.map,()=>{
    chk(Math.abs(ZY/GH-102/150)<1e-9&&Math.abs(ZC/GH-129/150)<1e-9,nm+': Zone ab '+ZY.toFixed(1)+' von '+GH);
  });
  const ai=S.ai[0];aiBuild(ai,3);
  /* Aufklärer der KI dürfen wie die des Spielers SCOUT_Y Schritt ins Vorfeld (32-ai-vorfeld.js) */
  const sc=u=>typeof isScout==='function'&&isScout(u.t);
  const ay=ai.army.filter(u=>!isK(u)&&!sc(u)).map(u=>u.pos.y),as=ai.army.filter(u=>!isK(u)&&sc(u)).map(u=>u.pos.y);
  let lim=0;withFrame(S.map,()=>{lim=GH-ZY});
  chk(Math.max(0,...ay)<=lim+0.5&&Math.max(0,...as)<=lim+SCOUT_Y+0.5,nm+': KI in ihrer Zone (y bis '+Math.max(0,...ay).toFixed(0)+', Aufklärer bis '+Math.max(0,...as).toFixed(0)+', Grenze '+lim.toFixed(0)+')');
  const my=ai.army.map(u=>({...u,pos:{x:0,y:0}}));
  for(const k of ['linie','keil','hammer']){
    formPos(my,0,S.map,k);
    let z=0;withFrame(S.map,()=>{z=ZY});
    const ys=my.filter(u=>!isK(u)).map(u=>u.pos.y);
    chk(Math.min(...ys)>=z-0.5,nm+': Strategie '+k+' in der eigenen Zone (y ab '+Math.min(...ys).toFixed(0)+', Zone ab '+z.toFixed(0)+')');
  }
}
// Drehen am Wasser: ein breiter Block am Ufer dreht sich nicht mit den Ecken in den Fluss (21-combat.js, shoreOk)
{
  const wetMap = MAPS.findIndex((M, i) => { const R = baked(mkMap(i)); return R.dep.filter(d => d > 1.2).length > 40; });
  const m = mkMap(wetMap); mapDims(m); const R = baked(m);
  /* trockene Stelle, deren Nachbar 5 Schritt weiter rechts tiefes Wasser ist */
  let spot = null;
  const dry = (x, y) => dR(R, x, y) < 0.1;
  for (let y = 15; y < GH - 15 && !spot; y += 1) for (let x = 15; x < GW - 15 && !spot; x += 1)
    for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      if (!spot && dry(x, y) && dR(R, x + 6 * ex, y + 6 * ey) > 1.2 && dry(x - 9 * ex, y - 9 * ey) && dry(x + 3 * ey, y + 3 * ex) && dry(x - 3 * ey, y - 3 * ex))
        spot = { x, y, a: Math.atan2(ey, ex) };
  chk(!!spot, 'Ufer gefunden auf ' + m.n);
  const wetN = u => [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1]].filter(([a, b]) => dR(R, u.x + u.ca * a * u.d * 0.42 - u.sa * b * u.w * 0.42, u.y + u.sa * a * u.d * 0.42 + u.ca * b * u.w * 0.42) > CL.foot.wd).length;
  if (spot) {
    for (const nw of [true, false]) {
      CTX = { R, t: 10, us: [] };
      const u = { id: 1, side: 0, hp: 50, x: spot.x, y: spot.y, w: 16, d: 4, r: 8, cls: 'foot', spd: 4, dis: 6, t: 'bAX' };
      setFa(u, spot.a + Math.PI); /* Rücken zum Wasser, Breite längs des Ufers … */
      CTX.us.push(u);
      const n0 = wetN(u);
      for (let k = 0; k < 60; k++) { CTX.t += DT; turnTo(u, spot.a + Math.PI / 2, nw); } /* … und soll sich längs des Ufers drehen: ein Flügel zeigt dann zum Wasser */
      const n1 = wetN(u);
      chk(n1 <= n0 && canStand('foot', u.x, u.y), (nw ? 'auf der Stelle' : 'schwenkend') + ': Umriss nicht nasser (' + n0 + ' → ' + n1 + ' Punkte im Wasser), Blick ' + Math.round(u.fa * 57.3) + '°');
    }
    /* Marschieren am Ufer (moveU, shoreStep): auf das Wasser zu bleibt der Umriss trocken; längs des Ufers kommt der Block voran */
    for (const [nm, ang, far] of [['schräg zum Ufer', spot.a + Math.PI / 2 - 0.35, 1], ['schräg zum Ufer, andere Seite', spot.a - Math.PI / 2 + 0.35, 1]]) {
      CTX = { R, t: 10, us: [], ev: [] };
      const u = { id: 2, side: 0, hp: 50, max: 50, x: spot.x, y: spot.y, w: 16, d: 4, r: 8, cls: 'foot', spd: 4, dis: 6, t: 'bAX', stl: 0 };
      setFa(u, ang);
      /* Start trocken: notfalls ein paar Schritt vom Ufer zurück */
      for (let b = 0; b < 12 && wetN(u) > 0; b++) { u.x -= Math.cos(spot.a); u.y -= Math.sin(spot.a); }
      CTX.us.push(u);
      let wmax = wetN(u);
      const x0 = u.x, y0 = u.y;
      for (let k = 0; k < 30; k++) { CTX.t += DT; moveU(u, Math.cos(ang) * 30, Math.sin(ang) * 30); if (dR(R, u.x, u.y) <= SHOREMV.wetC) wmax = Math.max(wmax, wetN(u)); /* in der Furt (Mitte im Wasser) darf der Umriss nass sein – je nach Kartenvariante führt der Weg hinein */ }
      const gone = Math.hypot(u.x - x0, u.y - y0);
      chk(wmax === 0 && (!far || gone > 8), nm + ': Umriss bleibt trocken (höchstens ' + wmax + ' Punkte im Wasser), Weg ' + gone.toFixed(1));
    }
    /* Furten bleiben passierbar: breite Blöcke jeder Klasse kommen über die „Furt am Weißen Fluss“ */
    {
      const mi = MAPS.findIndex(M => M.n === 'Furt am Weißen Fluss'), mf = mkMap(mi);
      mf.v = 0; mapDims(mf);
      const RF = baked(mf), bad = [];
      for (const [cls, w] of [['foot', 16], ['heavy', 14], ['cav', 12], ['siege', 8]]) for (const sx of [0.3, 0.7]) {
        CTX = { R: RF, t: 10, us: [], ev: [], ff: new Map() };
        const u = { id: 3, side: 0, hp: 50, max: 50, x: GW * sx, y: GH * 0.2, w, d: 4, r: w / 2, cls, spd: 4, dis: 6, t: 'bAX', stl: 0 };
        setFa(u, Math.PI / 2); CTX.us.push(u);
        const tx = GW * (1 - sx), ty = GH * 0.8;
        let k = 0;
        for (; k < 300 && Math.hypot(u.x - tx, u.y - ty) > 3; k++) { CTX.t += DT; const v = steer(u, tx, ty); moveU(u, v[0], v[1]); }
        if (k >= 300) bad.push(cls + ' ' + sx);
      }
      chk(mi >= 0 && !bad.length, 'Furt: alle Klassen kommen hinüber' + (bad.length ? ' – hängen: ' + bad.join(', ') : ''));
      mapDims(m);
    }
    CTX = null;
  }
}
// SVG-Ebenen (#ovl Nebel/Kegel/Zonen/Pfeile, #fx Geschosse) folgen der Kartengröße (41-board.js, ovlDims)
{
  const vbx = {};
  const mk = id => ({ getAttribute: () => vbx[id] || '0 0 120 150', setAttribute: (k, v) => (vbx[id] = v) });
  const els = { ovl: mk('ovl'), fx: mk('fx') };
  const ge = document.getElementById;
  document.getElementById = id => els[id] || ge.call(document, id);
  for (const big of [true, false]) {
    S.map = mkMap(MAPS.findIndex(M => !!M.big === big && !M.site));
    mapDims(S.map);
    ovlDims();
    chk(vbx.ovl === `0 0 ${GWD} ${GHD}` && vbx.fx === vbx.ovl, (big ? 'große' : 'normale') + ' Karte: Nebel- und Effektebene ' + vbx.ovl);
  }
  document.getElementById = ge;
}
