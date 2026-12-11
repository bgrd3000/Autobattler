"""Pixel-Sprites · Orks: Farben und eine Beschreibung je Einheit (Kürzel wie in or-einheiten.js).

Farben aus or-tabellen.js (figurfarben): grüne Haut, dunkles Haar, graues Eisen; Wappen Rot und Schwarz.
Florens: echte ritterliche Ork-Ritter (keine Nachahmung von Menschen-Rittern), Orks reiten Keiler, keine Pferde.
Stil eigene Zeichnung nach Warhammer-Ritterorden: Kübelhelme mit Hörnern, Kronen oder Flügeln, Waffenröcke,
Drachenschilde; Ritter auf Keilern mit langer Schabracke; Knechte mit Eisenhut und Spieß, Bauern mit Langbogen.
"""
FARBEN = {
    'haut': '#6f8f3c', 'haar': '#2e2a22', 'metall': '#8a9098', 'fell': '#4e3e2a', 'holz': '#5a4028', 'akzent': '#1a1614',
    'feder': '#d8d0c0', 'beine': '#3a3a3e', 'leder': '#4a3424', 'weiss': '#55585e', 'haarhell': '#6a5a40',
}
_O = dict(gestalt='ork', beine='weiss')
_KNECHT = dict(_O, art='fuss', ruestung='halb', helm='eisenhut', wappenrock=True, wappen=False)
# Ork-Ritter nach Stufe deutlich verschieden (Florens 10.12.: „Stufe 1 wenige rüstung. Stufe zwei mehr, Stufe drei mit
# Schabracke und wehendem Helmbusch“; Paladine gold)
_RITTER1 = dict(_O, art='reiter', tier='keiler', waffe='lanze', ruestung='halb', helm='eisenhut', schild='rund',
                wappen=False, tier_mass=dict(geschirr=True))
_RITTER2 = dict(_O, art='reiter', tier='keiler', waffe='lanze', ruestung='voll', helm='topfhelm', schild='drachen',
                wappenrock=True, wappen=False, waffe_st={'wimpel': 'stoff'}, tier_mass=dict(panzer=True, geschirr=True))
_RITTER = dict(_RITTER2, busch='stoff', wehend=True, tier_mass=dict(schabracke=True, panzer=True))
_KNAPPE = dict(_O, art='reiter', tier='keiler', ruestung='halb', helm='eisenhut', wappen=False, tier_mass=dict(geschirr=True))

EINHEITEN = {
    # Stufe 1
    'oBW': dict(_O, art='fuss', n='Langbogenschützen', waffe='bogen', ruestung='stoff', helm='eisenhut', extra=['koecher'],
                waffe_st={'lang': 11.0}),
    'oKR': dict(_KNAPPE, n='Keilerknappen', waffe='speer'),
    'oHR': dict(_RITTER1, n='Hauerritter', hoerner=True),
    'oBG': dict(_KNECHT, n='Spießknechte', waffe='pike'),
    'oHA': dict(_O, art='fuss', n='Axtknechte', waffe='axt', schild='rund', ruestung='stoff', helm='kappe', hut='leder'),
    'oKP': dict(_O, art='fuss', n='Feldkaplan', waffe='stab', ruestung='robe', helm=None, kahl=True,
                waffe_st={'kopf': 'kelch', 'licht': 'sonne'}),
    # Stufe 2
    'oRF': dict(_O, art='fuss', n='Ritter zu Fuß', waffe='zweihaender', ruestung='voll', helm='topfhelm', busch='stoff',
                wappenrock=True, wappen=False),
    'oLS': dict(_RITTER2, n='Lanzenschar', helmzier='fluegel'),
    'oPA': dict(_RITTER2, n='Paladine', busch='feder', umhang='stoff', schild='turm',
                farben={'metall': '#d8b04a', 'gold': '#f0d070'}),  # Paladine in Gold
    'oBU': dict(_KNECHT, n='Burggarde', waffe='hellebarde', ruestung='voll', helm='morion', busch='stoff'),
    'oAR': dict(_KNAPPE, n='Armbrustreiter', waffe='armbrust'),
    # Stufe 3
    'oRO': dict(_RITTER, n='Großer Ritterorden', helmzier='krone', umhang='stoff'),
    'oGS': dict(_RITTER, n='Glaubenssturm', waffe='hammer', busch='stoff', waffe_st={'lang': 9.0}),
    'oKJ': dict(_RITTER, n='Königliche Jagd', ruestung='halb', helm='federhut', hut='akzent', busch='feder', schild=None),
    # seltene
    'oGR': dict(_RITTER, n='Gralsritter', helmzier='krone', busch='feder', farben={'metall': '#c8c0a0'}),
    'oQR': dict(_RITTER, n='Questritter', waffe='zweihaender', schild=None, hoerner=True, busch='stoff'),
    'oSK': dict(_KNAPPE, n='Sturmkeiler', waffe='speer', helm='kappe', hut='leder'),
    'oRT': dict(_O, art='fuss', n='Reliquienträger', waffe='fahne', ruestung='robe', helm=None, kahl=True,
                waffe_st={'krone': True}),
    'oWR': dict(_O, art='flieger', n='Wyvernritter', tier='drache', waffe='lanze', ruestung='voll', helm='topfhelm',
                hoerner=True, wappenrock=True, wappen=False, tier_mass=dict(stoff='schuppe', haut='leder'),
                farben={'schuppe': '#4a5a3a', 'bauch': '#8a8a5a'}),
    'oSS': dict(art='geraet', n='Speerschleuder', geraet='balliste', skala=2.0,
                bedienung=dict(_O, waffe='schwert', ruestung='stoff', helm='eisenhut')),
}

# Charaktere (CHR) und Helden des Volkes (HERO mit hf) als eigene Figur neben dem Regiment (Florens 11.12.: „ein eigenes
# modell“; claude/helden-pixel.md). Größe wie die Männer, Waffen in Lebensgröße. Bau: bau.py held-<volk> --atlas
HELDEN = {
    'oKA': dict(_O, art='fuss', n='Eisenvogt', waffe='flegel', schild='drachen', ruestung='voll', helm='topfhelm', wappenrock=True,
                wappen=False, umhang='stoff'),
    'oBT': dict(_KNECHT, n='Bannerork', waffe='fahne', ruestung='voll', helm='topfhelm', busch='stoff'),
    'oHM': dict(_KNAPPE, n='Keilermeister', waffe='speer', helm='kappe', hut='leder', umhang='stoff', tier_mass=dict(geschirr=True)),
    'oCH': dict(_RITTER, n='Schwarzritter', farben={'metall': '#5e626c'}, busch='stoff'),
    'oBF': dict(_RITTER, n='Hauerfürst', helmzier='krone', umhang='stoff', busch='feder'),
    'oFH': dict(_O, art='fuss', n='Hauerhauptmann', waffe='zweihaender', ruestung='voll', helm='morion', busch='stoff',
                wappenrock=True, wappen=False, umhang='stoff'),
    'hOR1': dict(_O, art='fuss', n='Gorbag Eisenkiefer', waffe='flegel', ruestung='halb', helm='eisenhut', wappen=False,
                 fellumhang=True, extra=['bandelier']),
    'hOR2': dict(_RITTER, n='Skarnak der Schwarze', waffe='lanze', helmzier='fluegel', busch='akzent',
                 farben={'metall': '#2e2e36', 'gold': '#8a1a1a'}),
    'hOR3': dict(_RITTER, n='Grimzag Hauerkönig', helmzier='krone', umhang='stoff', tier_gross=1.2,
                 farben={'metall': '#d8b04a', 'gold': '#f0d070'}),
}
