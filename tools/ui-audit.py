"""UI-Check: geht durch die Bildschirme des Spiels und meldet Knöpfe, deren Inhalt nicht hineinpasst
(abgeschnitten, überlaufend, gekürzt mit …). Aufruf: python3 tools/ui-audit.py <name> <breite> [--shots]
Prüft das gebaute Paket im Repo (index.html; vorher python3 tools/build.py), Ergebnis unter /tmp/au/<name>_<breite>.json.
Fehlerrunde 10.12.: vorher fest auf eine alte Kopie (/home/claude/tb5) und /home/claude/tools/au."""
import asyncio, sys, json, os, pathlib
PKG = pathlib.Path(__file__).resolve().parent.parent / 'index.html'
OUT = '/tmp/au'
os.makedirs(OUT, exist_ok=True)
from playwright.async_api import async_playwright
SK, W = sys.argv[1], int(sys.argv[2])
AUD = r"""
() => { const out=[]; const vis=e=>{const r=e.getBoundingClientRect(); const s=getComputedStyle(e); return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
 const els=[...document.querySelectorAll('button, .btn, [role=button], summary')].filter(vis);
 for (const e of els) { const r=e.getBoundingClientRect(), s=getComputedStyle(e); const why=[];
   // verdeckte Vorfahren (zugeklappt, hinter Fenster) überspringen
   let p=e, hid=false; while(p&&p!==document.body){ const ps=getComputedStyle(p); if(ps.visibility==='hidden'||ps.display==='none'||ps.opacity==='0') hid=true; p=p.parentElement } if(hid) continue;
   const cx=r.left+r.width/2, cy=r.top+r.height/2; if (cy>0&&cy<innerHeight&&cx>0&&cx<innerWidth){ const top=document.elementFromPoint(cx,cy); if (top && !e.contains(top) && !top.contains(e)) continue; }
   const hasImg=!!e.querySelector('image,canvas');
   if (!hasImg && e.scrollWidth>e.clientWidth+1 && !e.querySelector('.tbn')) why.push('breit '+e.scrollWidth+'>'+e.clientWidth);
   if (!hasImg && e.scrollHeight>e.clientHeight+3) why.push('hoch '+e.scrollHeight+'>'+e.clientHeight);
   // Text ragt über den Innenraum hinaus (nur Textknoten, keine Bilder)
   const bl=parseFloat(s.borderLeftWidth), br=parseFloat(s.borderRightWidth);
   const tw=document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let far=0, n;
   while ((n=tw.nextNode())) { if (!n.textContent.trim()) continue; const pe=n.parentElement; if (pe.closest('.tbn,.wantm,.rarem,[hidden]')) continue; const ps=getComputedStyle(pe); if (ps.position==='absolute') continue;
     let clip=pe, cr=null; while (clip && clip!==e) { const cs=getComputedStyle(clip); if (cs.overflow!=='visible') { cr=clip.getBoundingClientRect(); break; } clip=clip.parentElement; }
     const rg=document.createRange(); rg.selectNodeContents(n);
     for (const q of rg.getClientRects()) { if(q.width<1||q.height<1) continue; if (cr && (q.left>=cr.right||q.right>cr.right+1)) continue;
       far=Math.max(far, (r.left+Math.min(bl,3))-q.left, q.right-(r.right-Math.min(br,3)), r.top-q.top, q.bottom-r.bottom); } }
   if (far>1.5) why.push('Text ragt '+Math.round(far)+'px raus');
   // gekürzt mit … (Kind mit text-overflow)
   for (const c of [e,...e.querySelectorAll('*')]) { const cs=getComputedStyle(c); if (cs.textOverflow==='ellipsis' && c.scrollWidth>c.clientWidth+1) { why.push('gekürzt „'+c.textContent.trim().slice(0,24)+'“'); break; } }
   // Text berührt den Rahmen (kein Luft)
   if (why.length) out.push({t:(e.innerText||e.title||e.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().slice(0,40), a:e.dataset.a||e.className.toString().slice(0,30), w:Math.round(r.width), h:Math.round(r.height), why:why.join('; ')}); }
 return out; }
"""
STEPS = [
 ('Start: Titel', "() => {}"),
 ('Start: Hauptmenü', "() => STARTA.stGo()"),
 ('Start: Was ist neu', "() => STARTA.stLog()"),
 ('Start: Bestenliste', "() => { STARTA.stBack&&STARTA.stBack(); STARTA.stLB() }"),
 ('Spieloptionen', "() => { startShow('mode'); STARTA.stSP() }"),
 ('Volkswahl', "() => { STARTA.stRun(); TUT.on=false; render() }"),
 ('Draft', "() => { setFac('de'); render() }"),
 ('Draft: Karte offen', "() => { S.dinf=0; render() }"),
 ('Bauen: Truppen', "() => { S.dinf=null; autoDraft(); Object.keys(U).filter(t=>U[t].fac==='de'&&U[t].tier).slice(0,6).forEach(t=>S.units.push(mk(t,''))); goStep('build'); S.btab='units'; render() }"),
 ('Bauen: Charaktere', "() => { S.btab='off'; render() }"),
 ('Bauen: Alchemie', "() => { const k=e=>Object.keys(RES).find(x=>RES[x].el===e); ['f','i','b'].forEach(e=>S.stash.push({type:'st',k:k(e),q:1})); S.btab='ench'; render() }"),
 ('Bauen: Ausrüsten', "() => { S.btab='gear'; render() }"),
 ('Einheitenbaum', "() => { const b=document.querySelector('[data-a=treeOpen]'); b&&b.click() }"),
 ('Menü', "() => { const x=document.querySelector('[data-a=treeClose]'); x&&x.click(); document.body.classList.add('menuOn'); hookEmit('menu') }"),
 ('Aufstellen', "() => { document.body.classList.remove('menuOn'); S.units.forEach(u=>{ if(!isK(u)) u.pos=null }); goStep('deploy'); render() }"),
 ('Aufstellen: Strategie-Fenster', "() => { S.stratM=true; render() }"),
 ('Aufstellen: aufgestellt', "() => { S.stratM=false; autoPlace(); render() }"),
 ('Schlacht', "() => { fight(); render() }"),
 ('Ergebnis-Fenster', "() => { skip(); render() }"),
 ('Nach der Schlacht (Fenster zu)', "() => { S.showRep=false; render() }"),
 ('Kartenwahl', "() => { next(); render() }"),
 ('Rangliste (Fenster zu)', "() => { S.routeHide=true; render() }"),
 ('Feldzug beenden', "() => { STARTA.stQuit&&STARTA.stQuit() }"),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':W,'height':850}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        await pg.goto(PKG.as_uri()); await pg.wait_for_timeout(1200)
        await pg.evaluate("(k) => { localStorage.setItem('kampagne.skin', k); skinApply() }", SK)
        res={}
        for name, js in STEPS:
            try:
                await pg.evaluate(js)
            except Exception as e:
                res[name]=[{'t':'FEHLER '+str(e)[:160],'a':'','w':0,'h':0,'why':''}]; continue
            await pg.wait_for_timeout(350)
            if '--shots' in sys.argv: await pg.screenshot(path=f'{OUT}/{SK}_{W}_{len(res):02d}.png')
            res[name]=await pg.evaluate(AUD)
        json.dump(res, open(f'{OUT}/{SK}_{W}.json','w'), ensure_ascii=False)
        n=0
        seen=set()
        for k,v in res.items():
            for o in v:
                key=(o['a'],o['t'][:18],o['why'].split(' ')[0])
                if key in seen: continue
                seen.add(key); n+=1
                print(f"{k} | {o['t']!r} [{o['a']}] {o['w']}x{o['h']} | {o['why']}")
        print('SUMME', n, 'ERR', errs[:3])
        await b.close()
asyncio.run(main())
