"""Pixel-Sprites · Neutrale Heere: Banditen (nb), Abtrünnige (nr), Raubritter (nk), Ungeheuer (nm) und ihre Endgegner.

Menschen in Lumpen und zusammengesuchter Rüstung, Landsknechte mit Puffärmeln und Federhut, Raubritter mit Kübelhelm;
Wölfe, Bären, Trolle, Säbelzahnkatzen und Hügelriesen. Neutrale stehen immer auf der Gegnerseite, die Seitenfarben gelten
trotzdem wie bei allen Völkern.
"""
FARBEN = {
    'haut': '#dcb08c', 'haar': '#4a3424', 'bart': '#4a3424', 'metall': '#9a9ea4', 'akzent': '#4a4a2a', 'holz': '#6a4a2c',
    'pferd': '#6a4a34', 'maehne': '#2a2018', 'beine': '#5a4a3a', 'weiss': '#6a5a48', 'feder': '#e8e0d0', 'fell': '#6a6a68',
    'fellhell': '#9a9a94',
}
_M = dict(gestalt='mensch', beine='weiss')
_TROLL = dict(art='riese', gestalt='troll', waffe='keule', ruestung='nackt', beine='leder', bezug=8.8, haar=False,
              farben={'haut': '#7a8a6a', 'haar': '#3a3a2a'})
_RIESE = dict(art='riese', gestalt='riese', waffe='keule', ruestung='stoff', beine='leder', bezug=8.8, fellumhang=True,
              farben={'haut': '#d0a888', 'bart': '#8a6a4a', 'haar': '#8a6a4a'})

EINHEITEN = {
    # Banditen
    'nWL': dict(_M, art='fuss', n='Wegelagerer', waffe='schwert', ruestung='stoff', helm='kapuze', kapuze='akzent', bart='kurz'),
    'nHS': dict(_M, art='fuss', n='Heckenschützen', waffe='armbrust', ruestung='stoff', helm='kappe', hut='leder'),
    'nMS': dict(_M, art='fuss', n='Messerstecher', waffe='dolch', zweitwaffe='dolch', ruestung='stoff', helm='kapuze',
                kapuze='dunkel', umhang='dunkel'),
    'nBR': dict(_M, art='reiter', n='Bandenreiter', waffe='speer', ruestung='stoff', helm='kapuze', kapuze='akzent', bart='kurz',
                ross=dict(stoff='pferd')),
    'nSL': dict(_M, art='fuss', n='Schläger', waffe='keule', ruestung='nackt', helm=None, bart='kurz', kahl=True),
    # Abtrünnige
    'nFF': dict(_M, art='fuss', n='Fahnenflüchtige', waffe='speer', ruestung='halb', helm='morion', wappen=False),
    'nSP': dict(_M, art='fuss', n='Söldnerpiken', waffe='pike', ruestung='stoff', helm='federhut', busch='feder', extra=['puff'],
                hut='dunkel', bart='kurz'),
    'nAA': dict(_M, art='fuss', n='Abtrünnige Armbruster', waffe='armbrust', ruestung='halb', helm='eisenhut', wappen=False),
    'nDS': dict(_M, art='fuss', n='Doppelsöldner', waffe='zweihaender', ruestung='halb', helm='federhut', busch='feder',
                extra=['puff'], wappen=False, bart='kurz'),
    # Raubritter
    'nRR': dict(_M, art='reiter', n='Raubritter', waffe='lanze', ruestung='voll', helm='topfhelm', hoerner=True, schild='drachen',
                wappenrock=True, wappen=False, waffe_st={'wimpel': 'stoff'}, ross=dict(stoff='pferd', decke='stoff', rossstirn=True)),
    'nKN': dict(_M, art='reiter', n='Knappen', waffe='speer', ruestung='halb', helm='eisenhut', wappen=False, ross=dict(stoff='pferd')),
    'nBK': dict(_M, art='fuss', n='Burgknechte', waffe='speer', schild='drachen', ruestung='halb', helm='eisenhut', wappen=False),
    'nGW': dict(_M, art='fuss', n='Gepanzerte Wegzöllner', waffe='schwert', schild='drachen', ruestung='voll', helm='hochhelm',
                busch='stoff'),
    'nWI': dict(_M, art='fuss', n='Wilderer', waffe='armbrust', ruestung='stoff', helm='kapuze', kapuze='akzent', umhang='akzent'),
    # Ungeheuer
    'nWR': dict(art='tier', n='Wolfsrudel', tier='wolf'),
    'nHB': dict(art='tier', n='Höhlenbären', tier='baer', farben={'fell': '#5a4030', 'fellhell': '#7a6048'}),
    'nTR': dict(_TROLL, n='Trolle'),
    'nSZ': dict(art='tier', n='Säbelzahnkatzen', tier='katze', farben={'fell': '#b88a4a'}),
    'nRI': dict(_RIESE, n='Hügelriese'),
    # Endgegner
    'bTK': dict(_TROLL, n='Grimmzahn, der Trollkönig', helm='krone', mass=dict(gross=2.2)),
    'bHK': dict(_RIESE, n='Ymir, König der Hügel', helm='krone', mass=dict(gross=2.9), bart='lang'),
    'bWM': dict(art='tier', n='Die Weiße Mutter', tier='katze', tier_gross=1.55, farben={'fell': '#ece8e0'}),
}
