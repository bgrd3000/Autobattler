"""Pfad eines Spielmoduls nach seinem Dateinamen, aus der Ladeliste <Spielordner>/module.json
(Spielordner = src/). Für alte Stände ohne module.json: <Spielordner>/js/<Name>."""
import json, os


def modpfad(G, name):
    mj = os.path.join(G, 'module.json')
    if not os.path.exists(mj):
        return os.path.join(G, 'js', name)
    for f in json.load(open(mj, encoding='utf-8'))['module']:
        if os.path.basename(f) == name:
            return os.path.join(G, *f.split('/'))
    raise SystemExit('Modul nicht in module.json: ' + name)
