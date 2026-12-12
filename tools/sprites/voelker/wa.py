"""Pixel-Sprites · Wanderer und freie Charaktere (Charakter mit fac '*', ohne eigenes Volk): Sternbund (a…) und
Wanderhelden (w…, 33-helden-wanderer.js). Nur HELDEN – Gruppe held-wa (bau.py held-wa --atlas), Modul
src/inhalt/helden/held-wa-sprites.js. Je Figur eigene Tracht und Waffe nach Klasse und Geschichte (33-klassen-helden.js);
Florens 11.12.: Helden mit „eigenem modell“ (claude/helden-pixel.md).
"""
FARBEN = {
    'haut': '#dcb08c', 'haar': '#5a4030', 'bart': '#5a4030', 'metall': '#a8aeb8', 'akzent': '#5a4a7a', 'feder': '#e8d8a0',
    'weiss': '#d8d0bc', 'beine': '#4a4038', 'pferd': '#7a5a40',
}
EINHEITEN = {}
_M = dict(art='fuss', gestalt='mensch', beine='weiss')
_MAGIER = dict(_M, waffe='stab', ruestung='robe', helm='kapuze', kapuze='akzent')
HELDEN = {
    # Sternbund: Zauberkundige ohne Volk (Element im Stab und in der Robe)
    'aLB': dict(_MAGIER, n='Sonnenorakel', helm='federkrone', umhang='gold', farben={'akzent': '#c8902a'}, haar=True,
                waffe_st={'kopf': 'sonne', 'licht': 'sonne', 'schaft': 'gold'}),
    'aSR': dict(_MAGIER, n='Gewitterhexe', helm='magierhut', haar=True, umhang='dunkel', farben={'akzent': '#3a4a7a'},
                waffe_st={'kopf': 'stern', 'licht': 'blitz'}),
    'aDR': dict(_MAGIER, n='Hainmutter', kapuze='moos', haar=True, umhang='blatt',
                waffe_st={'kopf': 'pilz', 'licht': 'glut'}),
    'aTB': dict(_MAGIER, n='Knochenkönig', helm='krone', umhang='dunkel', bart='lang', farben={'haut': '#c8c0a8'},
                waffe_st={'kopf': 'schaedel', 'licht': 'glut', 'schaft': 'knochen'}),
    'aGS': dict(_MAGIER, n='Seelenhirte', kapuze='weiss', umhang='weiss', waffe_st={'kopf': 'laterne', 'licht': 'eis'}),
    'aTW': dict(_MAGIER, n='Abgrundrufer', kapuze='dunkel', umhang='dunkel', waffe_st={'kopf': 'schaedel', 'licht': 'rotauge'}),
    'aLW': dict(_MAGIER, n='Nichtsprecher', kapuze='schatten', umhang='schatten', waffe_st={'kopf': 'stern', 'licht': 'mond',
                                                                                          'schaft': 'dunkel'}),
    'aCH': dict(_MAGIER, n='Stundenweber', helm='magierhut', bart='lang', umhang='akzent',
                waffe_st={'kopf': 'mond', 'licht': 'stern'}),
    'aBF': dict(_M, n='Blutgräfin', waffe='degen', ruestung='stoff', helm=None, haar=True, umhang='akzent', robe=True,
                farben={'akzent': '#7a1a24', 'haut': '#e8d8d0'}, extra=['dolch']),
    # Wanderhelden
    'wKA': dict(_M, n='Kaelen der Graue', waffe='schwert', ruestung='halb', helm='kapuze', kapuze='rauch', umhang='rauch',
                bart='kurz', wappen=False),
    'wMI': dict(_M, n='Mira Sturmfeder', waffe='fahne', ruestung='halb', helm='federhut', busch='feder', haar=True,
                extra=['puff'], umhang='akzent'),
    'wAN': dict(_M, n='Bruder Anselm', waffe='stab', ruestung='robe', helm='kapuze', kapuze='dunkel', umhang='dunkel',
                farben={'akzent': '#2e2e3a'}, waffe_st={'kopf': 'laterne', 'licht': 'gift'}),
    'wNA': dict(_MAGIER, n='Die Namenlose', kapuze='weiss', umhang='weiss', haar=True,
                waffe_st={'kopf': 'stern', 'licht': 'mond', 'schaft': 'weiss'}),
    'wMT': dict(_M, art='reiter', n='Malte Wegbereiter', waffe='speer', ruestung='stoff', helm='federhut', busch='feder',
                umhang='akzent', ross=dict(stoff='pferd')),
    'wRE': dict(_M, n='René Würfelglück', waffe='degen', ruestung='stoff', helm='barett', busch='feder', extra=['puff', 'dolch']),
    'wMH': dict(_M, n='Mathis Fehdehandschuh', waffe='zweihaender', ruestung='voll', helm='hochhelm', busch='akzent',
                umhang='akzent'),
    'wPH': dict(_MAGIER, n='Philipp Grübelstein', helm='magierhut', bart='lang', umhang='akzent',
                waffe_st={'kopf': 'stern', 'licht': 'stern'}),
    'wKV': dict(_M, n='Kevin Paragraf', waffe='schwert', schild='turm', ruestung='voll', helm='hochhelm', busch='weiss'),
    'wSI': dict(_M, n='Silvia Nachtpinsel', waffe='degen', ruestung='stoff', helm='kapuze', kapuze='schatten', umhang='schatten',
                haar=True, extra=['dolch']),
    'wMC': dict(_M, n='Marcus Kennerblick', waffe='hellebarde', ruestung='halb', helm='morion', busch='akzent', bart='kurz'),
    'wFR': dict(_M, n='Frederick Ohnerast', waffe='speer', ruestung='stoff', helm='kappe', hut='leder', umhang='leder',
                extra=['bandelier'], bart='kurz'),
    'wFL': dict(_MAGIER, n='Florens Weltenbauer', helm='magierhut', umhang='akzent', farben={'akzent': '#2a4a8a'},
                waffe_st={'kopf': 'stern', 'licht': 'stern', 'schaft': 'gold'}),
    'wQU': dict(_M, n='Quarto Allerlei', waffe='schwert', schild='rund', ruestung='stoff', helm='kappe', hut='akzent',
                extra=['bandelier']),
    'wBE': dict(_MAGIER, n='Berthold Schwarzwort', kapuze='dunkel', umhang='dunkel', bart='kurz',
                waffe_st={'kopf': 'schaedel', 'licht': 'mond', 'schaft': 'dunkel'}),
    'wNI': dict(_M, n='Nils Eilig', waffe='degen', ruestung='stoff', helm='federhut', busch='feder', umhang='akzent'),
    'wGE': dict(_MAGIER, n='Georg Tintenfass', helm='barett', busch='feder', bart='kurz', umhang='leder',
                waffe_st={'kopf': 'stern', 'licht': 'sonne'}),
    'wPL': dict(_M, n='Pierre Le Grand', gestalt='zwergling', waffe='degen', ruestung='stoff', helm='federhut', busch='feder',
                umhang='akzent', extra=['puff']),
    'wLR': dict(_MAGIER, n='Leopold Ranke', kapuze='weiss', umhang='gold', bart='lang',
                waffe_st={'kopf': 'sonne', 'licht': 'sonne', 'schaft': 'gold'}),
    'wRS': dict(_M, n='Raffax Schädelspalter', gestalt='ork', waffe='streitaxt', ruestung='halb', helm='eisenhut', wappen=False,
                fellumhang=True, farben={'haut': '#6f8f3c'}),
    'wGU': dict(_MAGIER, n='Gurkolf', gestalt='ork', mass=dict(gross=0.8), kapuze='pilz', farben={'haut': '#8aa04a'},
                waffe_st={'kopf': 'pilz', 'licht': 'blitz'}),
    'wOC': dict(_M, n='Océane', waffe='hammer', schild='turm', ruestung='voll', helm='topfhelm', haar=True, umhang='akzent',
                farben={'metall': '#7a8a9a'}),
    'wIL': dict(_M, n='Der Iltis', waffe='bogen', ruestung='stoff', helm='kapuze', kapuze='moos', umhang='moos',
                extra=['koecher']),
    # Octave, das Wunderkind (12.12.): junger Magier, großer Hut des Lehrmeisters, grünes Licht im Stab
    'wOT': dict(_MAGIER, n='Octave', mass=dict(gross=0.9), helm='magierhut', haar=True, umhang='dunkel',
                farben={'haut': '#b07850', 'haar': '#1a1a1e', 'akzent': '#4a5450'},
                waffe_st={'kopf': 'mond', 'licht': 'glut', 'schaft': 'holz'}),
}
