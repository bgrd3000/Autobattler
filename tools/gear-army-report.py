"""Auswertung zu tools/gear-army.js: Siegquote je Variante gegenüber „basis“ (gleiche Paarung, gleicher Zufall).
Aufruf: python3 tools/gear-army-report.py <Ordner mit .jsonl>"""
import json,glob,sys
from collections import defaultdict
D=sys.argv[1]; V=None; G=[]
for f in glob.glob(D+'/*.jsonl'):
    cur={}
    for l in open(f):
        try:r=json.loads(l)
        except: continue
        if r['v']=='basis':
            if cur and 'basis' in cur: G.append(cur)
            cur={}
        cur[r['v']]=r
    # letzte Gruppe nur wenn vollständig
    if cur: G.append(cur)
names=[k for k in G[0]]
G=[g for g in G if all(n in g and 'out' in g[n] for n in names)]
print(len(G),'Paarungen')
w=lambda r:1 if r['out']=='win' else 0.5 if r['out']=='draw' else 0
for n in names:
    win=sum(w(g[n]) for g in G)/len(G)
    flip_up=sum(1 for g in G if w(g[n])>w(g['basis'])); flip_dn=sum(1 for g in G if w(g[n])<w(g['basis']))
    dd=sum(g[n]['dd'][0]-g['basis']['dd'][0] for g in G)/sum(g['basis']['dd'][0] for g in G)
    dt=sum(g[n]['dd'][1]-g['basis']['dd'][1] for g in G)/sum(g['basis']['dd'][1] for g in G)
    print('%-8s Sieg %4.1f%%  besser %3d schlechter %3d  eig.Schaden %+5.1f%%  erlitten %+5.1f%%'%(n,100*win,flip_up,flip_dn,100*dd,100*dt))
for lo,hi in [(1,3),(4,8)]:
    H=[g for g in G if lo<=g['basis']['r']<=hi]
    if H: print('Runde %d-%d (%d):'%(lo,hi,len(H)),'  '.join('%s %.0f%%'%(n,100*sum(w(g[n]) for g in H)/len(H)) for n in names))
