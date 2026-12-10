# Inklusive Zeit je Funktion aus einem CPU-Profil (tools/browser/leistung.py): python3 tools/browser/profil-summe.py /tmp/prof_<name>.json [anzahl] [-a = mit PixiJS]
import json,sys
p=json.load(open(sys.argv[1])); N=int(sys.argv[2]) if len(sys.argv)>2 else 40
nodes={n['id']:n for n in p['nodes']}; par={}
for n in p['nodes']:
  for c in n.get('children',[]): par[c]=n['id']
dt={}
for i,s in enumerate(p['samples']): dt[s]=dt.get(s,0)+(p['timeDeltas'][i] if i<len(p['timeDeltas']) else 0)
tot=sum(dt.values()); inc={}
for nid,t in dt.items():
  seen=set(); x=nid
  while x:
    c=nodes[x]['callFrame']; k='%s %s:%d'%(c['functionName'] or 'anon',c['url'].split('/')[-1],c['lineNumber']+1)
    if k not in seen: seen.add(k); inc[k]=inc.get(k,0)+t
    x=par.get(x)
for k,t in sorted(inc.items(),key=lambda x:-x[1])[:N]:
  if 'pixi' in k and '-a' not in sys.argv: continue
  print('%5.1f%%  %s'%(100*t/tot,k))
