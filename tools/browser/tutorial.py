import asyncio,shutil,os,re,sys
from playwright.async_api import async_playwright
SITE='/tmp/site_tut'; OUT='/home/claude/e2e'; os.makedirs(OUT,exist_ok=True)
W,H=int(sys.argv[1]),int(sys.argv[2])
async def main():
    if os.path.exists(SITE):shutil.rmtree(SITE)
    shutil.copytree(os.environ.get('KSRC','/home/claude/re'),SITE,ignore=shutil.ignore_patterns('node_modules','.git'))
    shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pixmock.js'),SITE+'/pixmock.js')
    h=open(SITE+'/index.html').read()
    h=re.sub(r'<script defer src="https://cdn.jsdelivr.net/npm/pixi[^"]*"></script>','',h)
    h=h.replace('<script src="js/01-util.js"></script>','<script src="pixmock.js"></script>\n<script src="js/01-util.js"></script>',1)
    h=h.replace('</body>','<script>window.EV=s=>eval(s);</script></body>');open(SITE+'/index.html','w').write(h)
    log=[];shots=0
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':W,'height':H})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+SITE+'/index.html');await pg.wait_for_timeout(700)
        async def click(a,v=None):
            sel=f'[data-a="{a}"]'+(f'[data-v="{v}"]' if v is not None else '')
            for c in await pg.query_selector_all(sel):
                if await c.is_visible():
                    try:
                        await c.scroll_into_view_if_needed(); await c.click(timeout=1500); await pg.wait_for_timeout(150); return True
                    except Exception as e:
                        last='BLOCK '+sel+' '+str(e).splitlines()[0][:80]; continue
            log.append(locals().get('last') or 'FEHLT '+sel); return False
        async def drain(tag):
            nonlocal shots
            for i in range(12):
                await pg.wait_for_timeout(250)
                t=await pg.evaluate("()=>{const b=document.getElementById('tutP');if(!b||b.hidden)return null;const h=b.querySelector('.tuth b');const hl=document.querySelector('.tut-hl');return (h?h.textContent:'?')+' | '+(hl?(hl.id||hl.className.split(' ')[0]):'-')}")
                if not t: return
                log.append(tag+': '+t)
                if i==0:
                    shots+=1; await pg.screenshot(path=f'{OUT}/tut{W}_{shots:02d}.png')
                if not await click('tutNext'): return
        await click('tutGo'); await drain('start')
        await click('fac','he'); await drain('nach Volk')
        await pg.evaluate("()=>EV(`autoDraft();render()`)")
        await pg.wait_for_timeout(300); await drain('nach Draft')
        for t in ['off','ench','gear']:
            await click('btab',t); await drain('Reiter '+t)
        await click('go','deploy'); await drain('aufstellen')
        await pg.evaluate("()=>EV(`autoPlace();render()`)"); await pg.wait_for_timeout(200); await click('fight'); await pg.wait_for_timeout(1500); await drain('schlacht')
        await click('skip'); await pg.wait_for_timeout(400); await drain('ergebnis')
        await click('next'); await pg.wait_for_timeout(300); await drain('route')
        r=await pg.query_selector('#routeM [data-a^="route"], #navb [data-a^="route"]')
        if r: await r.click(); await pg.wait_for_timeout(400)
        await drain('runde 2')
        log.append('done '+str(await pg.evaluate("()=>EV('JSON.stringify(tutLoad())')"))+' ERR '+str(errs[:5]))
        await b.close()
    print('\n'.join(log))
asyncio.run(main())
