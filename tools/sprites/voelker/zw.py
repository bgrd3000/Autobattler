"""Pixel-Sprites · Zwerge: Farben und eine Beschreibung je Einheit (Kürzel wie in zw-einheiten.js).

Farben aus zw-tabellen.js (figurfarben): wettergegerbte Haut, kupferrote Bärte, Stahl und Gold, Königsblau.
Stil nach Warhammer-Zwergen, eigene Zeichnung: kurze Beine, breite Brust, lange Bärte mit Zöpfen, runde Helme mit
Nasenschutz und Wangenklappen, Gromril-Platte; Steinkrieger aus gemeißeltem Granit; viel Gerät (Kanonen, Orgel,
Raketen, Bolzenkarren).
"""
FARBEN = {
    'haut': '#d6a272', 'haar': '#7a4a24', 'bart': '#b8642a', 'metall': '#9aa1a8', 'gold': '#d9a441', 'fell': '#8a6a3a',
    'holz': '#8a5a2a', 'akzent': '#2a4a7a', 'feder': '#d9a441', 'beine': '#4a3a2a', 'weiss': '#5a4a3a', 'pferd': '#b08a52',
    'stein': '#8a8478', 'adler': '#b08a52',
}
_Z = dict(gestalt='zwerg', beine='weiss')
_GARDE = dict(_Z, art='fuss', ruestung='voll', helm='zwergenhelm', kamm=True, umhang='stoff')
# Steinkrieger ganz aus Stein (Florens 10.12.: „Steinkrieger aus Stein“): Rüstung, Helm, Schild und Waffe gemeißelt,
# Kanten und Runen in hellerem Stein, glühende Augen
_STEIN = dict(_Z, art='fuss', ruestung='halb', helm='zwergenhelm', augen='glut', wappen=False,
              farben={'knochen': '#aaa496'},
              stoffe={'haut': 'stein', 'bart': 'stein', 'haar': 'stein', 'auge': 'glut', 'metall': 'stein', 'eisen': 'stein',
                      'gold': 'knochen', 'bronze': 'knochen', 'stoff': 'stein', 'leder': 'stein',
                      'holz': 'stein', 'akzent': 'knochen', 'beine': 'stein', 'weiss': 'stein', 'fell': 'stein'},
              wappenrock=True)  # Saum in der Seitenfarbe, damit Freund und Feind zu unterscheiden sind
_CREW = dict(_Z, waffe='hammer', ruestung='stoff', helm='zwergenhelm', waffe_st={'lang': 7.0})

EINHEITEN = {
    # Stufe 1
    'zHB': dict(_Z, art='fuss', n='Hellebardiere', waffe='hellebarde', ruestung='halb', helm='zwergenhelm'),
    'zRA': dict(_Z, art='fuss', n='Repetierarmbrust', waffe='armbrust', ruestung='stoff', helm='zwergenhelm',
                waffe_st={'magazin': True}),
    'zKA': dict(art='geraet', n='Bronzekanone', geraet='kanone', lauf='bronze', skala=2.0, bedienung=_CREW),
    'zMO': dict(_Z, art='fuss', n='Runenpriester', waffe='stab', ruestung='robe', helm='zwergenhelm', hoerner=True,
                bart='zopf', waffe_st={'kopf': 'rune', 'licht': 'blitz'}),
    'zTK': dict(_STEIN, n='Steinkrieger', waffe='speer', schild='rund'),
    'zGD': dict(_GARDE, n='Bergkönigsgarde', waffe='streitaxt', bart='zopf'),
    # Stufe 2
    'zPS': dict(_Z, art='fuss', n='Pavesenschützen', waffe='armbrust', schild='turm', ruestung='halb', helm='zwergenhelm'),
    # Dampfwagen (Florens 10.12.: „Der Dampfwagen ist genau das“): Kessel auf Rädern mit Fahrer, Bezug wie Fußvolk
    # Einzelmodell in Monstergröße (Werte-Thread 11.12.: tr 1), etwa so groß wie der Hügelriese; bezug gilt nur, solange
    # sie noch ein Regiment sind (Einzelmodelle zeichnet das Spiel im festen Maßstab, pxSoloSz)
    'zDW': dict(art='geraet', n='Dampfwagen', geraet='dampfwagen', skala=1.25, gross=3.0, bezug=19.5, bedienung=_CREW),
    'zFB': dict(art='geraet', n='Orgelgeschütz', geraet='kanone', laeufe=7, lauf='eisen', skala=2.0, bedienung=_CREW),
    'zES': dict(_Z, art='fuss', n='Eisenschildwall', waffe='speer', schild='turm', ruestung='voll', helm='zwergenhelm'),
    'zDG': dict(_GARDE, n='Königliche Leibwache', waffe='hellebarde', hoerner=True),
    'zRW': dict(art='geraet', n='Raketenwerfer', geraet='raketen', skala=2.0, bedienung=_CREW),
    # Stufe 3
    'zJG': dict(_STEIN, n='Granitgarde', waffe='speer', schild='turm', kamm=True),
    'zKK': dict(_Z, art='fuss', n='Königliche Kanonade', waffe='buechse', schild='turm', ruestung='voll', helm='zwergenhelm',
                kamm=True, waffe_st={'lauf': 'bronze'}),
    # Wandelnde Festung (Florens 10.12.: „ein dampf Wagen voller schützen“): Dampfwagen mit Plattform und drei
    # Armbrustschützen; Bezug wie schweres Fußvolk, damit die Schützen Zwergengröße haben
    # Einzelmodell in Monstergröße (Werte-Thread 11.12.: tr 1), etwa so groß wie Der Uralte
    'zWF': dict(art='geraet', n='Wandelnde Festung', geraet='festungswagen', skala=1.25, gross=3.2, bezug=22.4,
                schuetzen=dict(_Z, waffe='armbrust', ruestung='voll', helm='zwergenhelm', kamm=True)),
    # seltene
    'zPR': dict(_Z, art='reiter', n='Panzerreiter', tier='bock', waffe='lanze', ruestung='voll', helm='zwergenhelm',
                busch='stoff', tier_mass=dict(schabracke=True), waffe_st={'wimpel': 'stoff'}, tier_gross=1.2),
    'zKH': dict(_Z, art='fuss', n='Runenhellebarden', waffe='hellebarde', ruestung='voll', helm='zwergenhelm', hoerner=True,
                farben={'gold': '#7ad0ff'}),
    'zPW': dict(art='geraet', n='Salvenkarren', geraet='karren', skala=2.0, bedienung=_CREW),
    'zTA': dict(_STEIN, n='Ewige Wacht', waffe='speer', schild='rund', ruestung='voll', farben={'stein': '#6a6a70'}),
    'zAG': dict(_GARDE, n='Ahnenschwertgarde', waffe='zweihaender', bart='zopf', farben={'metall': '#c8ccd4'}),
    'zKC': dict(_Z, art='flieger', n='Greifenreiter', tier='greif', waffe='wurfspeer', ruestung='halb', helm='zwergenhelm',
                hoerner=True),
    'zBK': dict(art='geraet', n='Bolzenkarren', geraet='balliste', skala=2.0, bedienung=_CREW),
}

# Charaktere (CHR) und Helden des Volkes (HERO mit hf) als eigene Figur neben dem Regiment (Florens 11.12.: „ein eigenes
# modell“; claude/helden-pixel.md). Größe wie die Männer, Waffen in Lebensgröße. Bau: bau.py held-<volk> --atlas
HELDEN = {
    'zZF': dict(_Z, art='fuss', n='Schildwart', waffe='speer', schild='turm', ruestung='voll', helm='zwergenhelm', kamm=True,
                umhang='stoff', bart='lang'),
    'zPM': dict(_Z, art='fuss', n='Donnermeister', waffe='buechse', ruestung='halb', helm='zwergenhelm', bart='zopf',
                extra=['bandelier'], waffe_st={'lauf': 'bronze', 'baender': True}),
    'zIN': dict(_Z, art='fuss', n='Maschinenmeister', waffe='hammer', ruestung='stoff', helm='zwergenhelm', bart='lang',
                extra=['bandelier'], waffe_st={'lang': 9.0}),
    'zKP': dict(_Z, art='fuss', n='Eisenbrecher', waffe='zweihaender', ruestung='voll', helm='zwergenhelm', hoerner=True,
                bart='zopf', farben={'metall': '#6e747c'}),
    'zFH': dict(_Z, art='fuss', n='Thain', waffe='hammer', schild='rund', ruestung='voll', helm='krone', bart='zopf',
                umhang='stoff', waffe_st={'lang': 10.0}),
    'zFW': dict(_Z, art='fuss', n='Kommandant', waffe='fahne', ruestung='voll', helm='zwergenhelm', kamm=True, bart='lang'),
    'hZW1': dict(_Z, art='fuss', n='Borin Steinbart', waffe='hammer', schild='turm', ruestung='voll', helm='zwergenhelm',
                 kamm=True, bart='lang', umhang='stoff', farben={'bart': '#9a9488'}),
    'hZW2': dict(_Z, art='fuss', n='Durgrim Funkenbart', waffe='buechse', ruestung='halb', helm='zwergenhelm', hoerner=True,
                 bart='zopf', extra=['bandelier'], farben={'bart': '#d8642a'}, waffe_st={'lauf': 'gold', 'baender': True}),
    'hZW3': dict(_Z, art='fuss', n='Grimnir Eisenkrone', waffe='streitaxt', schild='rund', ruestung='voll', helm='krone',
                 bart='zopf', umhang='akzent', farben={'metall': '#e0bc5a', 'bart': '#e8e0d0'}),
}
