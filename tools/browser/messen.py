import asyncio,shutil,os,re,sys,json
from playwright.async_api import async_playwright
SRC=sys.argv[1];SITE='/tmp/site_mess'
if os.path.exists(SITE):shutil.rmtree(SITE)
shutil.copytree(SRC,SITE)
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pixmock.js'),SITE+'/pixmock.js')
h=open(SITE+'/index.html').read()
h=re.sub(r'<script defer src="https://cdn.jsdelivr.net/npm/pixi[^"]*"></script>','',h)
h=h.replace('<script src="js/01-util.js"></script>','<script src="pixmock.js"></script>\n<script src="js/01-util.js"></script>',1)
if 'pixmock' not in h: h=h.replace('<script','<script src="pixmock.js"></script>\n<script',1)
h=h.replace('</head>','<script>window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(e.duration))).observe({type:"longtask",buffered:true});</script></head>',1)
h=h.replace('</body>','<script>window.EV=s=>eval(s);</script></body>');open(SITE+'/index.html','w').write(h)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg=await b.new_page(viewport={'width':1600,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:100]))
    await pg.goto('file://'+SITE+'/index.html');await pg.wait_for_timeout(1500)
    async def idle(tag):
      r=await pg.evaluate("""async()=>{__lt.length=0;let n=0,t0=performance.now();await new Promise(res=>{const f=()=>{n++;performance.now()-t0<3000?requestAnimationFrame(f):res()};requestAnimationFrame(f)});
        const T=[];for(let i=0;i<5;i++){const a=performance.now();EV('render()');T.push(performance.now()-a)}
        return {fps:Math.round(n/3),busy:Math.round(__lt.reduce((a,b)=>a+b,0)/30),render:Math.round(T.sort((a,b)=>a-b)[2]),dom:document.getElementsByTagName('*').length}}""")
      print(tag,json.dumps(r),flush=True)
    await idle('start')
    async def dc(sel):
      for c in await pg.query_selector_all(sel):
        if await c.is_visible():
          try: await c.click(timeout=3000); return
          except Exception: pass
      await pg.evaluate("s=>{const e=document.querySelector(s);e&&e.click()}",sel)
    await pg.evaluate("()=>{try{localStorage.setItem('tutDone','1')}catch(e){}}")
    await dc('[data-a="fac"][data-v="he"]');await pg.wait_for_timeout(800);await idle('draft')
    await pg.evaluate("()=>EV(`autoDraft();render()`)");await pg.wait_for_timeout(800);await idle('bauen')
    await dc('[data-a="go"][data-v="deploy"]');await pg.evaluate("()=>EV(`autoPlace();render()`)");await pg.wait_for_timeout(800);await idle('aufstellen')
    await dc('[data-a="fight"]');await pg.wait_for_timeout(500);await idle('schlacht')
    print('phase',await pg.evaluate("()=>EV('S.phase')"))
    print('ERR',errs[:3]);await b.close()
asyncio.run(main())
