# Leistung messen mit echtem PixiJS (Leistung, Runde 3 – claude/leistung.md)
# Aufruf: python3 tools/browser/leistung.py <pfad zu src> <name>
#   PixiJS 8.20.1 vorher nach /home/user/perf laden (jsDelivr ist gesperrt):
#     github.com/pixijs/pixijs/releases/download/v8.20.1/pixi.min.js und unsafe-eval.min.js
#   Umgebung: SEED (fester Zufall, gleiche Karte), THR (CPU-Drosselung, 4 ≈ Handy), BIG=1 + BIGJS (großes Heer),
#   PHASE=build|deploy (statt Schlacht), MOB=1 VW=390 VH=844 (Handy), SECS (Messdauer), TRACE=1 (Chrome-Trace),
#   GLC=1 (WebGL-Aufrufe je Sekunde), STARTM=1 (Standbild zu Schlachtbeginn), PROBE='()=>…' (Ausdruck in der Schlacht).
#   Ausgabe: Bildzeiten, Abschnitte des Spiels (PSEC), Rechenzeit je Datei; CPU-Profil unter /tmp/prof_<name>.json.
# Grenze: ohne Grafikkarte zeichnet Chrome WebGL in Software und liest das Bild zurück („(program)“, texSubImage2D) –
#   diese Anteile gelten nicht für echte Geräte. Verlässlich sind die Skript-Anteile.

import asyncio,shutil,os,re,sys,json
from playwright.async_api import async_playwright
SRC=sys.argv[1]; TAG=sys.argv[2] if len(sys.argv)>2 else 'x'
VW=int(os.environ.get('VW','1600')); VH=int(os.environ.get('VH','900'))
THR=float(os.environ.get('THR','1')); BIG=os.environ.get('BIG')=='1'; FAC=os.environ.get('FAC','he')
SECS=int(os.environ.get('SECS','10')); MOB=os.environ.get('MOB')=='1'
SITE='/tmp/site_'+TAG
if os.path.exists(SITE):shutil.rmtree(SITE)
shutil.copytree(SRC,SITE)
for f in ('pixi.min.js','unsafe-eval.min.js'): shutil.copy('/home/user/perf/'+f,SITE+'/'+f)
h=open(SITE+'/index.html').read()
h=h.replace('https://cdn.jsdelivr.net/npm/pixi.js@8.20.1/dist/pixi.min.js','pixi.min.js').replace('https://cdn.jsdelivr.net/npm/pixi.js@8.20.1/dist/packages/unsafe-eval.min.js','unsafe-eval.min.js')
h=h.replace('</body>','<script>window.EV=s=>eval(s);</script></body>');open(SITE+'/index.html','w').write(h)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':VW,'height':VH},device_scale_factor=(3 if MOB else 1),is_mobile=MOB,has_touch=MOB)
    pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.add_init_script("try{localStorage.setItem('tutDone','1')}catch(e){}")
    await pg.add_init_script("(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()"%int(os.environ.get('SEED','7')))
    if os.environ.get('GLC'):
      await pg.add_init_script('''window.GLC={on:false,c:{}};for(const P of [WebGL2RenderingContext.prototype,WebGLRenderingContext.prototype])for(const n of ['texImage2D','texSubImage2D','drawElements','drawArrays','bufferData','bufferSubData','readPixels','compileShader','useProgram','bindTexture']){const f=P[n];P[n]=function(...a){if(GLC.on){let k=n;if(n.startsWith('tex')){const src=a.find(x=>x&&typeof x==='object'&&'width' in x);const w=src?src.width:a[3],h=src?src.height:a[4];k=n+' '+(src?(src.id||src.className||src.constructor.name):'raw')+' '+w+'x'+h}const e=GLC.c[k]||(GLC.c[k]={n:0});e.n++}return f.apply(this,a)}}''')
    await pg.goto('file://'+SITE+'/index.html');await pg.wait_for_timeout(2500)
    cdp=await ctx.new_cdp_session(pg)
    if THR>1: await cdp.send('Emulation.setCPUThrottlingRate',{'rate':THR})
    print('pixi',await pg.evaluate("()=>typeof PIXI+' '+(window.GFX&&!!GFX.app)"))
    await pg.evaluate("""()=>{const d=document.querySelector('[data-a="fac"][data-v="%s"]');d&&d.click()}"""%FAC);await pg.wait_for_timeout(800)
    await pg.evaluate("()=>EV(`START.v=\x27\x27;startRender();autoDraft();render()`)");await pg.wait_for_timeout(500)
    if os.environ.get('PHASE')!='build': await pg.evaluate("()=>{const d=document.querySelector('[data-a=\"go\"][data-v=\"deploy\"]');d&&d.click()}");await pg.wait_for_timeout(500)
    if BIG: await pg.evaluate(os.environ.get('BIGJS','()=>0'))
    if os.environ.get('PHASE')!='build': await pg.evaluate("()=>EV(`autoPlace();render()`)");await pg.wait_for_timeout(1200)
    print('step',await pg.evaluate("()=>EV('S.phase+\" \"+S.step+\" onboard \"+onboard().length')"))
    if os.environ.get('STARTM'):
      await pg.wait_for_timeout(int(os.environ.get('WAITD','4000')))
      await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{'interval':200});await cdp.send('Profiler.start')
      print('gf vor', await pg.evaluate("()=>EV('[...GF.tex.keys()].join(\" ; \")+\" OPP \"+S.opp.army.map(u=>u.t).join(\",\")')"))
      await pg.evaluate("()=>{window.__s=[];let l=performance.now();const f=()=>{const n=performance.now();__s.push(n-l);l=n;if(__s.length<400)requestAnimationFrame(f)};requestAnimationFrame(f)}")
    if os.environ.get('PHASE') not in('deploy','build'): await pg.evaluate("()=>{const d=document.querySelector('[data-a=\"fight\"]');if(d)d.click();else EV('fight();render()')}")
    if os.environ.get('STARTM'):
      await pg.wait_for_timeout(3000)
      json.dump((await cdp.send('Profiler.stop'))['profile'],open('/tmp/prof_start.json','w'))
      r=await pg.evaluate("()=>{const a=__s.slice(1);return {n:a.length,max:Math.max(...a),top3:a.slice().sort((x,y)=>y-x).slice(0,3).map(Math.round),over50:a.filter(x=>x>50).reduce((s,x)=>s+x,0)}}")
      print('start',json.dumps(r),'gf nach',await pg.evaluate("()=>EV('[...GF.tex.keys()].join(\" ; \")')"))
    await pg.wait_for_timeout(1500)
    print('phase',await pg.evaluate("()=>EV('S.phase+\" \"+S.step+\" frames \"+(S.phase==\"battle\"?S.frames.length+\" regs \"+S.frames[0].us.length:\"-\")')"))
    if os.environ.get('GLC'):
      await pg.evaluate("()=>{GLC.c={};GLC.on=true}");await pg.wait_for_timeout(5000)
      r=await pg.evaluate("()=>{GLC.on=false;return GLC.c}")
      for k,v in sorted(r.items(),key=lambda x:-x[1]['n']): print('GL %6.1f/s  %s'%(v['n']/5,k))
    if os.environ.get('PROBE'): print('probe',await pg.evaluate(os.environ['PROBE']))
    if os.environ.get('TRACE'):
      ev=[];done=asyncio.Event()
      cdp.on('Tracing.dataCollected',lambda p:ev.extend(p['value']))
      cdp.on('Tracing.tracingComplete',lambda p:done.set())
      await cdp.send('Tracing.start',{'traceConfig':{'includedCategories':['devtools.timeline','disabled-by-default-devtools.timeline','v8.execute','toplevel','gpu','disabled-by-default-gpu.service','blink','cc']},'transferMode':'ReportEvents'})
      await pg.wait_for_timeout(SECS*1000)
      await cdp.send('Tracing.end');await done.wait()
      main=[e for e in ev if e.get('ph')=='X' and e.get('dur')]
      # pid/tid des Renderer-Hauptthreads
      tn={(e['pid'],e['tid']):e['args']['name'] for e in ev if e.get('name')=='thread_name'}
      agg={}
      for e in main:
        th=tn.get((e['pid'],e['tid']),'?')
        k=(th,e['name']); agg[k]=agg.get(k,0)+e['dur']
      for (th,n),d in sorted(agg.items(),key=lambda x:-x[1])[:45]: print('%8.1f ms  %-22s %s'%(d/1000,th[:22],n))
      json.dump(ev,open('/tmp/trace_%s.json'%TAG,'w'))
      await b.close();return
    await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{'interval':200})
    await pg.evaluate("()=>{window.__ft=[];let l=performance.now();const f=()=>{const n=performance.now();__ft.push(n-l);l=n;if(window.__ft.length<5000)requestAnimationFrame(f)};requestAnimationFrame(f)}")
    await cdp.send('Profiler.start')
    await pg.wait_for_timeout(SECS*1000)
    prof=(await cdp.send('Profiler.stop'))['profile']
    ft=await pg.evaluate("()=>{const a=__ft.slice(1).sort((x,y)=>x-y);window.__ft=[1e9];return {n:a.length,mean:a.reduce((s,x)=>s+x,0)/a.length,p50:a[a.length>>1],p90:a[Math.floor(a.length*.9)],max:a[a.length-1]}}")
    print('frames',json.dumps({k:round(v,1) for k,v in ft.items()}))
    print('psec',await pg.evaluate("()=>EV('Object.entries(PSEC).map(([k,P])=>k+\" \"+(P.sum/Math.max(1,P.n)).toFixed(2)+\"/\"+P.max.toFixed(0)+\" n\"+P.n).join(\" | \")')"))
    print('phase2',await pg.evaluate("()=>EV('S.phase+\" fi \"+S.fi')"))
    json.dump(prof,open('/tmp/prof_%s.json'%TAG,'w'))
    # Selbstzeit je Funktion
    nodes={n['id']:n for n in prof['nodes']}; dt={}
    ts=prof['timeDeltas']; smp=prof['samples']
    for i,s in enumerate(smp): dt[s]=dt.get(s,0)+(ts[i] if i<len(ts) else 0)
    agg={}; tot=sum(dt.values())
    for nid,t in dt.items():
      cf=nodes[nid]['callFrame']; u=cf['url'].split('/')[-1]
      k='%s %s:%d'%(cf['functionName'] or '(anon)',u,cf['lineNumber']+1)
      agg[k]=agg.get(k,0)+t
    print('total ms',round(tot/1000))
    js={k:t for k,t in agg.items() if not k.startswith(('(program)','(idle)'))}; jt=sum(js.values())
    print('JS+native ohne program/idle ms/frame',round(jt/1000/max(1,ft['n']),2))
    fa={}
    for k,t in js.items(): f=k.split(' ')[-1].split(':')[0] or 'native'; fa[f]=fa.get(f,0)+t
    print('per file ms/frame:',', '.join('%s %.2f'%(f,t/1000/ft['n']) for f,t in sorted(fa.items(),key=lambda x:-x[1])[:15]))
    for k,t in sorted(agg.items(),key=lambda x:-x[1])[:40]: print('%6.1f%%  %s'%(100*t/tot,k))
    print('ERR',errs[:5]);await b.close()
asyncio.run(main())
