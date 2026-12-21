"""QUOI     — la version téléphone d'un décor du Campement : le dessin figé, et le feu (flammes, bûches,
           fumée, étincelles) dans un petit calque animé à part.
POURQUOI — dans une image SVG animée, le téléphone redessine tout le décor à chaque image, même si
           seule la flamme bouge : la scène ramait (Uriel, 21/12). Figé, le décor se dessine une fois ;
           seul le calque du feu, 100 × 230, se redessine. Le PC garde le décor animé entier.
USAGE    — après decor-hiver.py :
           python scripts/decor-fige.py apps/web-v2/src/assets/ui/camp-decor.svg apps/web-v2/src/assets/ui/camp-decor-fige.svg apps/web-v2/src/assets/ui/camp-feu.svg
           python scripts/decor-fige.py apps/web-v2/src/assets/ui/camp-decor-hiver.svg apps/web-v2/src/assets/ui/camp-decor-hiver-fige.svg
"""
import sys

FEU = (118, 60, 100, 230)  # x, y, largeur, hauteur du calque, en coordonnées du décor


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
    """Le décor sans animation, et le feu qu'on en a retiré."""
    feu = ''
    for debut_de in ['<g class="fumee"', '<g transform="translate(168 266)">', '<g fill="#c9753f">']:
        if debut_de in s:
            debut = s.index(debut_de)
            fin = element(s, debut)
            feu += s[debut:fin]
            s = s[:debut] + s[fin:]
    # Les halos et la lueur de la tente gardent leur éclat moyen.
    fige = '*{animation:none!important}.halo{opacity:.85}.lueur-tente{opacity:.5}\n'
    return s.replace('</style>', fige + '</style>', 1), feu


def calque(decor, feu):
    style = decor[decor.index('<style>'):decor.index('</style>') + 8]
    x, y, l, h = FEU
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {l} {h}" width="{l}" height="{h}">\n'
            f'{style}\n{feu}\n</svg>\n')


if __name__ == '__main__':
    anime, sortie = sys.argv[1], sys.argv[2]
    original = open(anime, encoding='utf-8').read()
    fige, feu = figer(original)
    assert '<g class="flammes">' not in fige
    open(sortie, 'w', encoding='utf-8').write(fige)
    if len(sys.argv) > 3:
        open(sys.argv[3], 'w', encoding='utf-8').write(calque(original, feu))
