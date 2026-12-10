"""Schrift-Check: misst je Knopf-/Feld-Art, wie viel Platz die Schrift noch hat.
Je Element: Schriftgröße, freie Breite/Höhe um den Text. Ausgabe je Gruppe (Klassen-Signatur):
kleinster Spielraum (Faktor, um den die Schrift wachsen könnte), engster Text.
Aufruf: python3 fit.py <skin> <breite> [--shots]
Schriften: Barlow Semi Condensed ist hier nicht installiert -> Fira Sans als etwas breiterer Ersatz (vorsichtig)."""
import asyncio, sys, json, re
import os, pathlib
PKG = pathlib.Path(__file__).resolve().parent.parent / 'index.html'  # gebautes Paket im Repo (Fehlerrunde 10.12.)
OUT = '/tmp/au'
os.makedirs(OUT, exist_ok=True)
from playwright.async_api import async_playwright
SK, W = sys.argv[1], int(sys.argv[2])
src = open('audit.py').read()
STEPS = eval(src[src.index('STEPS = [')+8: src.index('async def main')])
FONT = """
@font-face{font-family:'Barlow Semi Condensed';src:local('Fira Sans');font-weight:400}
@font-face{font-family:'Barlow Semi Condensed';src:local('Fira Sans SemiBold'),local('Fira Sans');font-weight:600}
@font-face{font-family:'Barlow Semi Condensed';src:local('Fira Sans Bold'),local('Fira Sans');font-weight:700}
@font-face{font-family:'Pixelify Sans';src:url('file:///mnt/skills/examples/canvas-design/canvas-fonts/PixelifySans-Medium.ttf')}
"""
MEAS = r"""
() => { const out=[]; const SEL='button, .btn, [role=button], summary, input, select, textarea, .tag, .chip, .rolt, .svc, label';
 const vis=e=>{const r=e.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return false; let p=e; while(p&&p!==document.documentElement){const s=getComputedStyle(p); if(s.visibility==='hidden'||s.display==='none'||s.opacity==='0') return false; p=p.parentElement} return true};
 for (const e of document.querySelectorAll(SEL)) { if(!vis(e)) continue; const r=e.getBoundingClientRect(), s=getComputedStyle(e);
   const cx=r.left+r.width/2, cy=r.top+r.height/2; if (cy>0&&cy<innerHeight&&cx>0&&cx<innerWidth){ const top=document.elementFromPoint(cx,cy); if (top && !e.contains(top) && !top.contains(e)) continue; }
   const bl=parseFloat(s.borderLeftWidth)||0, br=parseFloat(s.borderRightWidth)||0, bt=parseFloat(s.borderTopWidth)||0, bb=parseFloat(s.borderBottomWidth)||0;
   const inner={l:r.left+bl,r:r.right-br,t:r.top+bt,b:r.bottom-bb};
   if (e.matches('input,select,textarea')) { out.push({g:e.tagName.toLowerCase()+'.'+e.className, a:e.id||'', t:(e.value||e.placeholder||'').slice(0,30), fs:parseFloat(s.fontSize), w:Math.round(r.width), h:Math.round(r.height), ml:9,mr:9,mt:Math.round((r.height-bt-bb-parseFloat(s.fontSize)*1.2)/2),mb:9, lines:1, tw:0}); continue; }
   // Textzeilen einsammeln (nur eigene, nicht absolut positionierte)
   const tw=document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; const rects=[]; let fsMin=99, fsMax=0;
   while ((n=tw.nextNode())) { if(!n.textContent.trim()) continue; const pe=n.parentElement; const ps=getComputedStyle(pe); if(ps.position==='absolute'||ps.visibility==='hidden') continue; if(pe.closest('svg')) continue;
     const rg=document.createRange(); rg.selectNodeContents(n); for(const q of rg.getClientRects()){ if(q.width<1||q.height<1) continue; rects.push(q); }
     const f=parseFloat(ps.fontSize); fsMin=Math.min(fsMin,f); fsMax=Math.max(fsMax,f); }
   if(!rects.length) continue;
   const L=Math.min(...rects.map(q=>q.left)), R=Math.max(...rects.map(q=>q.right)), T=Math.min(...rects.map(q=>q.top)), B=Math.max(...rects.map(q=>q.bottom));
   const lines=new Set(rects.map(q=>Math.round(q.top/4))).size;
   const hasPic=!!e.querySelector('svg,img,canvas,.ic,.ti');
   out.push({g:e.tagName.toLowerCase()+'.'+[...e.classList].filter(c=>!/^(sel|on|open|dim|act|hl|cur|done|todo|pulse|ok|no|d\d+)$/.test(c)).sort().join('.'), a:e.dataset.a||'', t:(e.innerText||'').replace(/\s+/g,' ').trim().slice(0,34), fs:fsMin===fsMax?fsMin:fsMin+'-'+fsMax, w:Math.round(r.width), h:Math.round(r.height),
     ml:Math.round(L-inner.l), mr:Math.round(inner.r-R), mt:Math.round(T-inner.t), mb:Math.round(inner.b-B), lines, tw:Math.round(R-L), pic:hasPic, ws:s.whiteSpace}); }
 return out; }
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':W,'height':850}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        await pg.goto(PKG.as_uri()); await pg.add_style_tag(content=FONT); await pg.wait_for_timeout(1200)
        await pg.evaluate("(k) => { localStorage.setItem('kampagne.skin', k); skinApply() }", SK)
        res={}
        for i,(name, js) in enumerate(STEPS):
            try: await pg.evaluate(js)
            except Exception as e: print('FEHLER', name, str(e)[:160]); continue
            await pg.wait_for_timeout(350)
            if '--shots' in sys.argv: await pg.screenshot(path=f'{OUT}/fit_{SK}_{W}_{i:02d}.png')
            res[name]=await pg.evaluate(MEAS)
        json.dump(res, open(f'{OUT}/fit_{SK}_{W}.json','w'), ensure_ascii=False)
        print('Elemente', sum(len(v) for v in res.values()), 'ERR', errs[:3])
        await b.close()
asyncio.run(main())
