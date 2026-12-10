"""Tutorial-Prüfung: spielt das Tutorial im Browser durch (Volk, Draft, Bauen, Aufstellen, Schlacht, Kartenwahl,
Runde 2) und klickt jede Karte weiter.  Aufruf:  KSRC=<pfad zu src> python3 tools/browser/tutorial.py BREITE HÖHE
Erwartet am Ende: done {"done":1} ERR []  (Rückgabewert 0; sonst 1 und „HAKT bei …“ mit dem Schritt, an dem es hing).
  ZEIT=60   längste Wartezeit je Zustand in Sekunden (Standard 30)
  BILDER=1  Bildschirmfoto je Tutorial-Karte nach $OUT (Standard /tmp/e2e)

Wartet auf Zustände statt auf feste Zeiten (10.12.: lief einmal mit done {} durch – der Auftakt vor der Schlacht
braucht 2,4 s, das Skript wartete fest 1,5 s; unter Last, etwa neben dem vollen Testlauf, reichte das erst recht nicht).
"""
import asyncio, shutil, os, re, sys
from playwright.async_api import async_playwright

SITE = '/tmp/site_tut'
OUT = os.environ.get('OUT', '/tmp/e2e')
W, H = int(sys.argv[1]), int(sys.argv[2])
ZEIT = int(os.environ.get('ZEIT', '30')) * 1000  # längste Wartezeit je Zustand (ms)


def seite_bauen():
    if os.path.exists(SITE):
        shutil.rmtree(SITE)
    shutil.copytree(os.environ.get('KSRC', '/home/claude/re'), SITE, ignore=shutil.ignore_patterns('node_modules', '.git'))
    shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pixmock.js'), SITE + '/pixmock.js')
    h = open(SITE + '/index.html').read()
    h = re.sub(r'<script defer src="https://cdn.jsdelivr.net/npm/pixi[^"]*"></script>', '', h)
    h = h.replace('<script src="js/01-util.js"></script>', '<script src="pixmock.js"></script>\n<script src="js/01-util.js"></script>', 1)
    h = h.replace('</body>', '<script>window.EV=s=>eval(s);</script></body>')
    open(SITE + '/index.html', 'w').write(h)


class Hakt(Exception):
    pass


async def main():
    seite_bauen()
    log = []
    shots = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': W, 'height': H})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + SITE + '/index.html')
        await pg.wait_for_function("()=>typeof window.EV==='function'", timeout=ZEIT)

        async def zustand(js, was):
            """warten, bis der Ausdruck im Spiel wahr ist (z. B. S.phase==='battle')"""
            try:
                await pg.wait_for_function("()=>{try{return !!EV(%r)}catch(e){return false}}" % js, timeout=ZEIT, polling=100)
            except Exception:
                raise Hakt(f'{was}: {js} nach {ZEIT // 1000} s nicht erreicht')

        async def click(a, v=None, muss=False):
            sel = f'[data-a="{a}"]' + (f'[data-v="{v}"]' if v is not None else '')
            last = None
            for _ in range(2):  # Knopf kann beim Neuzeichnen kurz verschwinden: einmal nachfassen
                for c in await pg.query_selector_all(sel):
                    try:
                        if not await c.is_visible():
                            continue
                        await c.scroll_into_view_if_needed()
                        await c.click(timeout=5000)
                        await pg.wait_for_timeout(150)
                        return True
                    except Exception as e:
                        last = 'BLOCK ' + sel + ' ' + str(e).splitlines()[0][:80]
                await pg.wait_for_timeout(400)
            if last and muss:
                # unter Last meldet Playwright „nicht stabil“/„verdeckt“, obwohl der Knopf da ist: per DOM klicken
                # (das Spiel hört auf click am Dokument) und es im Protokoll vermerken
                if await pg.evaluate("s=>{const e=[...document.querySelectorAll(s)].find(x=>x.offsetParent);if(e)e.click();return !!e}", sel):
                    log.append('JS-Klick ' + sel + ' (' + last + ')')
                    await pg.wait_for_timeout(150)
                    return True
            log.append(last or 'FEHLT ' + sel)
            if muss:
                raise Hakt(log[-1])
            return False

        async def drain(tag):
            """alle Tutorial-Karten dieses Schritts weiterklicken; die erste Karte darf bis zu 3 s auf sich warten lassen"""
            nonlocal shots
            warte = 0
            for i in range(20):
                t = await pg.evaluate("()=>{const b=document.getElementById('tutP');if(!b||b.hidden)return null;const h=b.querySelector('.tuth b');const hl=document.querySelector('.tut-hl');return (h?h.textContent:'?')+' | '+(hl?(hl.id||hl.className.split(' ')[0]):'-')}")
                if not t:
                    if i == 0 and warte < 3000:
                        warte += 250
                        await pg.wait_for_timeout(250)
                        continue
                    return
                log.append(tag + ': ' + t)
                if os.environ.get('BILDER'):
                    os.makedirs(OUT, exist_ok=True)
                    shots += 1
                    await pg.screenshot(path=f'{OUT}/tut{W}_{shots:02d}.png')
                if not await click('tutNext'):
                    return
                await pg.wait_for_timeout(200)
            raise Hakt(tag + ': Tutorial-Karten hören nicht auf')

        schritt = 'Start'
        try:
            await click('tutGo', muss=True); await drain('start')
            schritt = 'Volk'
            await click('fac', 'he', muss=True); await zustand("S&&S.fac==='he'", schritt); await drain('nach Volk')
            schritt = 'Draft'
            await pg.evaluate("()=>EV(`autoDraft();render()`)")
            await zustand("S.step==='build'", schritt); await drain('nach Draft')
            schritt = 'Bauen'
            for t in ['units', 'ench', 'gear']:
                await click('btab', t, muss=True); await drain('Reiter ' + t)
            schritt = 'Aufstellen'
            await click('go', 'deploy', muss=True); await drain('aufstellen')
            await pg.evaluate("()=>EV(`autoPlace();render()`)")
            await pg.wait_for_timeout(200)
            schritt = 'Schlacht'
            await click('fight', muss=True)
            await zustand("S.phase==='battle'", schritt)  # nach dem Auftakt (AUFQ.ms) und der Vorausberechnung
            await drain('schlacht')
            schritt = 'Ergebnis'
            await click('skip', muss=True); await zustand("S.phase==='result'", schritt); await drain('ergebnis')
            schritt = 'Kartenwahl'
            await click('next', muss=True); await zustand("S.phase==='route'", schritt); await drain('route')
            rsel = '#routeM [data-a^="route"], #navb [data-a^="route"]'
            await pg.wait_for_selector(rsel, state='visible', timeout=ZEIT)
            # nach einem Sieg kann zufällig ein Held/Fund-Fenster (#heroM) über der Kartenwahl liegen: erst bestätigen
            for _ in range(5):
                if not await pg.is_visible('#heroM.on [data-a="heroOk"], #heroM.on'):
                    break
                log.append('Held/Fund-Fenster bestätigt')
                await pg.evaluate("()=>{const e=document.querySelector('#heroM [data-a=\"heroOk\"]');if(e)e.click()}")
                await pg.wait_for_timeout(300)
            await pg.click(rsel, timeout=ZEIT)
            schritt = 'Runde 2'
            await zustand("S.round===2&&S.phase!=='route'", schritt); await drain('runde 2')
            await zustand('tutLoad().done', 'Abschluss')
        except Hakt as e:
            log.append(f'HAKT bei „{schritt}“: {e}')
        done = await pg.evaluate("()=>EV('JSON.stringify(tutLoad())')")
        log.append('done ' + str(done) + ' ERR ' + str(errs[:5]))
        await b.close()
    print('\n'.join(log))
    return 0 if '"done":1' in str(done) and not errs else 1


sys.exit(asyncio.run(main()))
