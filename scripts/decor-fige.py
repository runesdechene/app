"""QUOI     — la version téléphone d'un décor du Campement : le dessin figé, ses couleurs cuites sur le
           parchemin, sans flammes, fumée ni étincelles (le composant Feu les anime par-dessus).
POURQUOI — une image SVG animée se redessine entière, sur le processeur, à chaque image : la scène
           ramait et saccadait au défilement (Uriel, 21/12). Le PC garde le décor animé entier.
USAGE    — après decor-hiver.py :
           python scripts/decor-fige.py apps/web-v2/src/assets/ui/camp-decor.svg apps/web-v2/src/assets/ui/camp-decor-fige.svg
           python scripts/decor-fige.py apps/web-v2/src/assets/ui/camp-decor-hiver.svg apps/web-v2/src/assets/ui/camp-decor-hiver-fige.svg
"""
import re
import sys

PARCHEMIN = (228, 215, 192)  # la teinte moyenne de fond-parchemin.webp


def cuire(s):
    """Chaque couleur multipliée par le parchemin : le « multiply » du PC, sans mélange à recalculer.
    Au téléphone, ce mélange sur un parchemin fixe se redessinait à chaque pas du défilement (21/12)."""
    def fois(m):
        rgb = [int(m.group(1)[i:i + 2], 16) * p // 255 for i, p in zip((0, 2, 4), PARCHEMIN)]
        return '#' + ''.join(f'{c:02x}' for c in rgb)
    return re.sub(r'#([0-9a-fA-F]{6})\b', fois, s)


def element(s, debut):
    """La fin de l'élément qui commence à `debut` : sa balise s'il se ferme seul, sinon son </g>."""
    fin = s.index('>', debut) + 1
    if s[fin - 2] == '/':
        return fin
    profondeur, i = 1, fin
    while profondeur:
        ouvre, ferme = s.find('<g', i), s.find('</g>', i)
        if ouvre != -1 and ouvre < ferme:
            profondeur += s[s.index('>', ouvre) - 1] != '/'
            i = s.index('>', ouvre) + 1
        else:
            profondeur -= 1
            i = ferme + 4
    return i


def figer(s):
    """Le décor sans animation ni ce qui bouge du feu (les bûches et les pierres restent)."""
    for debut_de in ['<g class="fumee"', '<g class="flammes">', '<g fill="#c9753f">']:
        debut = s.index(debut_de)
        s = s[:debut] + s[element(s, debut):]
    # Les halos et la lueur de la tente gardent leur éclat moyen.
    fige = '*{animation:none!important}.halo{opacity:.85}.lueur-tente{opacity:.5}\n'
    return cuire(s.replace('</style>', fige + '</style>', 1))


if __name__ == '__main__':
    anime, sortie = sys.argv[1], sys.argv[2]
    open(sortie, 'w', encoding='utf-8').write(figer(open(anime, encoding='utf-8').read()))
