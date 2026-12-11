"""Pixel-Sprites · Hochelfen: Farben und eine Beschreibung je Einheit (Kürzel wie in he-einheiten.js).

Farben aus he-tabellen.js (figurfarben): helle Haut, blondes Haar, Silber; Akzent Königsblau, Federbusch Gold.
Felder einer Beschreibung: siehe figur.py (art) und koerper.py (Rüstung, Helm, Waffe, Extras).
Stil nach Warhammer-Hochelfen (Florens 10.12.: „warhammer stil übernehmen. hohe helme, roben. hellebarden gerne lang
und deutlich“): hohe Elfenhelme mit Kamm und Wangenflügeln, lange Roben unter Schuppen- und Plattenharnisch.
"""
FARBEN = {
    'haut': '#f0d4b4', 'haar': '#e6cc84', 'metall': '#c9ced6', 'akzent': '#2f4f9a', 'feder': '#f2c64c',
    'pferd': '#e4e0d8', 'maehne': '#d8d2c4', 'weiss': '#ece6d6', 'adler': '#8a6440',
}

_PIKE = dict(art='fuss', waffe='pike', ruestung='halb', helm='elfenhelm', busch='feder', robe=True)
_BUECHSE = dict(art='fuss', waffe='buechse', ruestung='stoff', helm='federhut', busch='weiss', extra=['bandelier'], robe=True)

EINHEITEN = {
    # Grundeinheiten
    'hPI': dict(_PIKE, n='Langpikeniere'),
    'hAK': dict(_BUECHSE, n='Hakenbüchsen', extra=['bandelier', 'gabel']),
    'hLA': dict(art='reiter', n='Lanzenreiter', waffe='lanze', ruestung='halb', helm='elfenhelm', busch='feder',
                ross=dict(decke='stoff')),
    'hKG': dict(art='fuss', n='Schildwache', waffe='schwert', schild=True, ruestung='voll', helm='elfenhelm', busch='akzent',
                robe=True),
    'hMA': dict(art='fuss', n='Sternmagier', waffe='stab', ruestung='robe', helm='kapuze', kapuze='akzent',
                waffe_st={'schaft': 'weiss'}),
    'hHW': dict(art='fuss', n='Hellebardenwache', waffe='hellebarde', ruestung='halb', helm='elfenhelm', busch='akzent',
                robe=True),
    'hAD': dict(art='flieger', n='Adler', tier='adler'),
    # Stufe 2
    'hKA': dict(_PIKE, n='Stachelkarree', ruestung='voll', umhang='akzent'),
    'hFR': dict(art='fuss', n='Feuerreihe', waffe='buechse', ruestung='halb', helm='elfenhelm', busch='feder', extra=['bandelier'],
                robe=True),
    'hKU': dict(art='reiter', n='Kürassiere', waffe='lanze', ruestung='voll', helm='elfenhelm', busch='akzent',
                ross=dict(decke='stoff', rossstirn=True)),
    'hHM': dict(art='fuss', n='Hochmagier', waffe='stab', ruestung='robe', helm='elfenhelm', umhang='weiss',
                farben={'metall': '#d8b04a'}, waffe_st={'schaft': 'gold', 'kopf': 'mond', 'licht': 'stern'}),
    'hHG': dict(art='fuss', n='Königsgarde', waffe='hellebarde', ruestung='voll', helm='elfenhelm', busch='feder',
                umhang='akzent', robe=True),
    'hAG': dict(art='flieger', n='Adlerreiter', tier='adler', waffe='lanze', ruestung='halb', helm='elfenhelm', busch='feder'),
    # Stufe 3
    'hGK': dict(_PIKE, n='Großes Karree', ruestung='voll', umhang='stoff', busch='akzent'),
    'hSS': dict(art='flieger', n='Sturmschwadron', tier='pferd', waffe='lanze', ruestung='voll', helm='elfenhelm',
                busch='akzent', ross=dict(decke='akzent', rossstirn=True, schwingen='akzent')),
    'hKD': dict(art='fuss', n='Silberbüchsen', waffe='buechse', ruestung='halb', helm='kapuze', kapuze='akzent',
                umhang='akzent', extra=['bandelier'], waffe_st={'baender': True}, robe=True),
    # seltene
    'hDS': dict(art='fuss', n='Doppelsöldner', waffe='zweihaender', ruestung='stoff', helm='federhut', busch='feder',
                extra=['puff']),
    'hKX': dict(art='fuss', n='Kronschützen', waffe='buechse', ruestung='stoff', helm='federhut', hut='akzent',
                busch='weiss', extra=['bandelier', 'kronhut']),
    'hDU': dict(art='fuss', n='Duellanten', waffe='degen', ruestung='stoff', helm='barett', busch='weiss',
                umhang='akzent', extra=['dolch']),
    'hKO': dict(art='fuss', n='Kronstandarte', waffe='fahne', ruestung='voll', helm='krone', waffe_st={'krone': True}, robe=True),
    'hPX': dict(art='flieger', n='Phönixreiter', tier='phoenix', waffe='wurfspeer', ruestung='halb', helm='elfenhelm',
                busch='feuer'),
    'hBO': dict(art='geraet', n='Bolzenorgel', geraet='bolzenorgel', skala=2.0,
                bedienung=dict(waffe='schwert', ruestung='halb', helm='elfenhelm', busch='akzent', robe=True)),
}

# Charaktere (CHR, he-tabellen.js) und Helden des Volkes (HERO mit hf 'he') als eigene Figur neben dem Regiment
# (Florens 11.12.: „ein eigenes modell“; claude/helden-pixel.md). Kenntlich an Umhang, Gold und eigener Waffe,
# Größe wie die Männer (realistisch), Waffen in Lebensgröße. Bau: bau.py held-he --atlas
_HELD = dict(art='fuss', helm='elfenhelm', robe=True)
HELDEN = {
    'hRM': dict(_HELD, n='Pikenmeisterin', waffe='pike', ruestung='voll', busch='feder', umhang='akzent', haar=True),
    'hBM': dict(_HELD, n='Sonnenbüchsner', waffe='buechse', ruestung='halb', helm='federhut', busch='feder', umhang='weiss',
                extra=['bandelier'], waffe_st={'lauf': 'gold', 'baender': True}),
    'hFC': dict(_HELD, n='Klingentänzerin', waffe='schwert', zweitwaffe='schwert', ruestung='stoff', helm=None, robe=False,
                haar=True, umhang='akzent'),
    'hLM': dict(_HELD, n='Lichtmagierin', waffe='stab', ruestung='robe', helm='krone', haar=True, umhang='weiss',
                waffe_st={'schaft': 'weiss', 'kopf': 'stern', 'licht': 'stern'}),
    'hMS': dict(_HELD, n='Hochprinz', waffe='schwert', schild=True, ruestung='voll', busch='feder', umhang='akzent',
                farben={'metall': '#d8b04a'}),
    'hFH': dict(_HELD, n='Hauptmann', waffe='fahne', ruestung='halb', busch='akzent', umhang='akzent'),
    # Helden
    'hHE1': dict(_HELD, n='Aelith Morgentau', waffe='speer', schild=True, ruestung='voll', busch='feder', umhang='weiss',
                 haar=True, farben={'metall': '#e6e0c8'}, waffe_st={'spitze': 'gold'}),
    'hHE2': dict(_HELD, n='Ithriel Sonnenweber', waffe='stab', ruestung='robe', helm='elfenhelm', haar=True, umhang='weiss',
                 farben={'metall': '#d8b04a'}, waffe_st={'schaft': 'gold', 'kopf': 'sonne', 'licht': 'stern'}),
    'hHE3': dict(_HELD, art='reiter', n='Caelan Weißflamme', waffe='schwert', schild=True, ruestung='voll', busch='weiss',
                 umhang='weiss', robe=False, farben={'metall': '#e8ecf4'},
                 ross=dict(decke='akzent', rossstirn=True)),
}
