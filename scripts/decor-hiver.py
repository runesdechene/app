"""QUOI     — fabrique apps/web-v2/src/assets/ui/camp-decor-hiver.svg depuis camp-decor.svg (thème « hiver »).
POURQUOI — le décor d'hiver suit le décor ordinaire : s'il change, relancer
           python scripts/decor-hiver.py apps/web-v2/src/assets/ui/camp-decor.svg apps/web-v2/src/assets/ui/camp-decor-hiver.svg
"""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

# 0. Le grand sapin sombre du bord gauche gênait le sapin de Noël : il part (Uriel, 21/12).
s, n = re.subn(r'<path [^>]*d="M-2 66Q[^"]*"[^>]*/>', '', s)
assert n == 1

# 1. Les couleurs de l'hiver : sol et collines enneigés, sapins plus sombres pour trancher.
couleurs = {
    '#ebe0c8': '#ccd3d3',  # montagnes, bleutées (leurs cimes blanchissent au filtre)
    '#ddd2b6': '#e9eae4',  # collines
    '#cdc4a6': '#b9c2ba',  # sapins lointains, givrés
    '#bdb693': '#dfe2dc',  # plaine
    '#a09d7f': '#8d998e',  # sapins du milieu
    '#6d6c57': '#4c5a4d',  # sapins proches
    '#cdbd92': '#d3d8d2',  # le sentier tassé
    '#4f4c36': '#8f9c9e',  # ombres, bleutées
}
for a, b in couleurs.items():
    s = s.replace(f'fill="{a}"', f'fill="{b}"')
s = s.replace('<stop offset="0" stop-color="#9c9675"/><stop offset="1" stop-color="#7b775d"/>',
              '<stop offset="0" stop-color="#f4f3ed"/><stop offset="1" stop-color="#d6dbd6"/>')

# Des montagnes à pics (Uriel, 21/12), à la place des collines arrondies ; un épaulement sur chaque flanc.
def pics(points):
    d = f"M{points[0][0]} {points[0][1]}"
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2 + (4 if y1 < y0 else -3)
        d += f"L{mx:g} {my:g}L{x1} {y1}"
    return d + "V240H0Z"
s = s.replace('d="M0 168C22 160 34 142 58 134C74 129 84 141 102 137C126 131 138 108 164 104C184 101 194 122 214 126C238 131 250 112 276 108C302 104 318 128 342 130C362 132 376 122 390 118V240H0Z"',
              'd="' + pics([(0,160),(30,118),(52,138),(84,88),(112,132),(140,108),(168,140),(200,72),(236,128),(262,102),(290,136),(322,82),(352,126),(375,108),(390,122)]) + '"')
s = s.replace('d="M0 118C26 110 44 128 72 132C104 136 118 104 152 100C184 97 200 126 232 130C262 133 286 112 318 116C350 120 368 140 390 150V240H0Z"',
              'd="' + pics([(0,122),(22,98),(48,132),(80,80),(108,124),(140,66),(176,126),(204,96),(232,130),(262,76),(300,128),(330,94),(356,130),(390,150)]) + '"')

# Le sapin de Noël prend la place du grand sapin sombre de gauche (Uriel, 21/12).
debut = s.index('<path class="vent" style="animation-delay:-5.6s"')
s = s[:debut] + s[s.index('/>', debut) + 2:]

# 2. La neige posée sur le haut de chaque forme (branches, toile, toits) ; plus épaisse sur les cimes.
filtres = '''
 <filter id="givre" x="-5%" y="-5%" width="110%" height="110%">
  <feOffset in="SourceAlpha" dy="2.4" result="bas"/>
  <feComposite in="SourceAlpha" in2="bas" operator="out" result="bord"/>
  <feFlood flood-color="#fbfaf6"/><feComposite in2="bord" operator="in" result="neige"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="neige"/></feMerge>
 </filter>
 <filter id="cimes" x="-5%" y="-5%" width="110%" height="110%">
  <feOffset in="SourceAlpha" dy="13" result="bas"/>
  <feComposite in="SourceAlpha" in2="bas" operator="out" result="bord"/>
  <feFlood flood-color="#f8f7f2"/><feComposite in2="bord" operator="in" result="neige"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="neige"/></feMerge>
 </filter>
 <radialGradient id="lueur"><stop offset="0" stop-color="#f6cd84" stop-opacity=".9"/><stop offset="1" stop-color="#f6cd84" stop-opacity="0"/></radialGradient>
</defs>'''
s = s.replace('</defs>', filtres, 1)
s = s.replace('fill="#ccd3d3"', 'filter="url(#cimes)" fill="#ccd3d3"')
for c in ['#b9c2ba', '#8d998e', '#4c5a4d']:
    s = s.replace(f'fill="{c}"', f'filter="url(#givre)" fill="{c}"')
s = s.replace('<g class="tente">', '<g class="tente" filter="url(#givre)">')
# le toit du tableau et le râtelier
s = s.replace('<path fill="#6b5340" d="M36 182L50 160H154L168 182Z"/>', '<path filter="url(#givre)" fill="#6b5340" d="M36 182L50 160H154L168 182Z"/>')
s = s.replace('<path stroke="#4b4b4b" stroke-width="6"', '<path filter="url(#givre)" stroke="#4b4b4b" stroke-width="6"')
s = s.replace('<path fill="#676767" d="M244 202H366V210H244Z"/>', '<path filter="url(#givre)" fill="#676767" d="M244 202H366V210H244Z"/>')

# 3. Les animations de l'hiver : guirlandes qui scintillent, vapeur des grogs.
anim = '''.scintille{animation:scintille 1.8s ease-in-out infinite alternate}
.scintille:nth-child(3n){animation-delay:-.6s}.scintille:nth-child(3n+1){animation-delay:-1.2s}
@keyframes scintille{from{opacity:.45}to{opacity:1}}
.vapeur path{opacity:0;animation:vapeur 4.5s linear infinite}
.vapeur path:nth-child(2){animation-delay:-1.5s}.vapeur path:nth-child(3){animation-delay:-3s}
@keyframes vapeur{0%{opacity:0;transform:translateY(4px)}30%{opacity:.5}100%{opacity:0;transform:translate(3px,-16px)}}
@media (prefers-reduced-motion:reduce)'''
s = s.replace('@media (prefers-reduced-motion:reduce)', anim, 1)

def boules(points):
    teintes = ['#a94842', '#d9a441', '#f3e6c8', '#4f7a4a']
    return ''.join(f'<circle class="scintille" cx="{x}" cy="{y}" r="{r}" fill="{teintes[i % 4]}"/>' for i, (x, y, r) in enumerate(points))

# Une rondelle de tronc, posée debout : un siège autour du feu (Uriel, 21/12), coiffée de neige.
def rondelle(x, y, r):
    h = r * .75
    return (f'<g transform="translate({x} {y})">'
            f'<ellipse cx="0" cy="1" rx="{r+3}" ry="{r*.32+1.5}" fill="#8f9c9e" opacity=".5"/>'
            f'<path fill="#6b4f38" d="M{-r} {-h}V0A{r} {r*.32} 0 0 0 {r} 0V{-h}Z"/>'
            f'<path fill="#57402e" d="M{r*.35} {-h}V{r*.3}A{r} {r*.32} 0 0 0 {r} 0V{-h}Z"/>'
            f'<path fill="none" stroke="#4a3727" stroke-width=".7" d="M{-r*.55} {-h+2}V{-1}M{-r*.1} {-h+3}V{1}"/>'
            f'<ellipse cx="0" cy="{-h}" rx="{r}" ry="{r*.32}" fill="#c9a77c"/>'
            f'<ellipse cx="0" cy="{-h}" rx="{r*.62}" ry="{r*.2}" fill="none" stroke="#a8865c" stroke-width=".7"/>'
            f'<ellipse cx="0" cy="{-h}" rx="{r*.28}" ry="{r*.09}" fill="none" stroke="#a8865c" stroke-width=".7"/>'
            f'<path fill="#fbfaf6" d="M{-r*.8} {-h-1}C{-r*.4} {-h-r*.36} {r*.5} {-h-r*.36} {r*.85} {-h-.5}C{r*.4} {-h+1.5} {-r*.4} {-h+1.5} {-r*.8} {-h-1}Z"/>'
            '</g>')

def houx(x, y, s=1.0, a=0):
    return (f'<g transform="translate({x} {y}) rotate({a}) scale({s})">'
            '<path fill="#3f5a3e" d="M0 0C-3 -2 -6 -1 -9 -3C-8 -5 -10 -7 -12 -7C-10 -9 -7 -9 -5 -8C-4 -10 -2 -10 0 -9C-1 -6 1 -3 0 0Z"/>'
            '<path fill="#4f6d4b" d="M0 0C3 -2 6 -1 9 -3C8 -5 10 -7 12 -7C10 -9 7 -9 5 -8C4 -10 2 -10 0 -9C1 -6 -1 -3 0 0Z"/>'
            '<circle cx="-1.6" cy="-1" r="1.8" fill="#a94842"/><circle cx="1.6" cy="-1.2" r="1.8" fill="#b9524a"/><circle cx="0" cy="1.4" r="1.8" fill="#a94842"/></g>')

def gui(x, y):
    return (f'<g transform="translate({x} {y})">'
            '<path stroke="#a94842" stroke-width=".8" d="M0 -12V0"/>'
            '<path fill="#a94842" d="M0 -1L-3 -4L-3 1ZM0 -1L3 -4L3 1Z"/>'
            '<path fill="#7f9563" d="M0 0C-5 1 -8 5 -7 9C-4 7 -1 4 0 0ZM0 0C5 1 8 5 7 9C4 7 1 4 0 0ZM0 0C-2 4 -2 8 0 11C2 8 2 4 0 0Z"/>'
            '<circle cx="-2" cy="4" r="1.4" fill="#f6f2e4"/><circle cx="2" cy="4.5" r="1.4" fill="#f6f2e4"/><circle cx="0" cy="6.5" r="1.4" fill="#f6f2e4"/></g>')

def grogs(x, y):
    tasse = lambda dx: (f'<g transform="translate({dx} 0)"><path fill="#8a5a3a" d="M-3.5 -9H3.5V0H-3.5Z"/>'
                        '<path fill="none" stroke="#8a5a3a" stroke-width="1.3" d="M3.5 -7C6.5 -7 6.5 -2.5 3.5 -2.5"/>'
                        '<path fill="#c9753f" d="M-3.5 -9H3.5V-7.6H-3.5Z"/></g>')
    return (f'<g transform="translate({x} {y})">'
            '<ellipse cx="0" cy="22" rx="30" ry="3" fill="#8f9c9e" opacity=".45"/>'
            '<path fill="#5d4634" d="M-24 0H-20V21H-24ZM20 0H24V21H20Z"/>'
            '<rect x="-28" y="-3" width="56" height="5" rx="1.5" fill="#7d5c40"/>'
            '<rect x="-28" y="-4.5" width="56" height="2.2" rx="1.1" fill="#fbfaf6"/>'
            + tasse(-14) + tasse(0) + tasse(14) +
            '<path fill="#5a5a5a" d="M-25 -4V-13C-25 -16 -19 -16 -19 -13V-4Z"/>'
            '<g class="vapeur" fill="none" stroke="#b8b2a6" stroke-width="1.4" stroke-linecap="round">'
            '<path d="M-14 -11C-16 -14 -12 -16 -14 -19"/><path d="M0 -11C-2 -14 2 -16 0 -19"/><path d="M14 -11C12 -14 16 -16 14 -19"/></g></g>')

def guirlande(x1, y1, x2, y2, creux, n):
    pts = []
    for i in range(1, n):
        t = i / n
        x = x1 + (x2 - x1) * t
        y = y1 + (y2 - y1) * t + creux * 4 * t * (1 - t)
        pts.append((round(x, 1), round(y + 1.6, 1), 1.5))
    cx, cy = (x1 + x2) / 2, (y1 + y2) / 2 + creux * 2
    return (f'<path fill="none" stroke="#5f4e3f" stroke-width=".6" d="M{x1} {y1}Q{cx} {cy} {x2} {y2}"/>'
            f'<g>{boules(pts)}</g>')

def sapin(x, y, e):
    k = 1.2  # plus élancé (Uriel, 21/12) : tout ce qui monte s'allonge d'autant
    etages = [(b * k, w, h * k) for b, w, h in [(0, 52, 30), (-14, 42, 26), (-27, 32, 22), (-38, 22, 18)]]
    # Des étages aux flancs creusés, pointes tombantes (Uriel, 21/12 : « moins droites, plus courbées »).
    corps = ''.join(f'<path fill="#3f5a40" d="M{-w/2} {b}Q{-w/5} {b-h*.3} 0 {b-h}Q{w/5} {b-h*.3} {w/2} {b}Q{w/4} {b-4} 0 {b-2}Q{-w/4} {b-4} {-w/2} {b}Z"/>'
                    f'<path fill="#34493a" d="M0 {b-h}Q{w/5} {b-h*.3} {w/2} {b}Q{w/3} {b-3.4} {w/6} {b-2.6}Z"/>' for b, w, h in etages)
    corps = f'<g filter="url(#givre)">{corps}</g>'
    guir = ''.join(f'<path fill="none" stroke="#d9a441" stroke-width="1" d="M{-w/2+4} {b-4}Q0 {b+2} {w/2-4} {b-9}"/>' for b, w, h in etages[:3])
    balls = boules([(bx, by * k, br) for bx, by, br in [(-14, -3, 2.4), (9, -6, 2.4), (-4, 1, 2.2), (17, 0, 2.2), (-9, -18, 2.2), (8, -20, 2.2), (-1, -14, 2),
                    (-6, -31, 2), (6, -33, 2), (0, -44, 1.8), (-19, -4, 2), (13, -16, 2)]])
    voeux = ''.join(f'<g transform="translate({vx} {vy}) rotate({va})"><path stroke="#8a6d52" stroke-width=".5" d="M0 -4V0"/><path fill="#fbeccb" d="M-3 0H3V6.5L0 8L-3 6.5Z"/></g>'
                    for vx, vy, va in [(-20, -8 * k, -6), (12, -25 * k, 5), (-12, -24 * k, -4), (3, -6 * k, 3)])
    etoile = '<path class="scintille" fill="#e3b65a" d="M0 -66L2.4 -60.6 8 -60 3.8 -56.3 5 -50.6 0 -53.6 -5 -50.6 -3.8 -56.3 -8 -60 -2.4 -60.6Z"/>'
    return (f'<g transform="translate({x} {y}) scale({e})">'
            '<path fill="#8f9c9e" opacity=".4" d="M3 4.5C-10 3 -30 2.5 -50 4.5C-30 7.5 -10 8 3 7Z"/>'  # l'ombre part du pied vers la gauche, à l'opposé du feu
            '<path fill="#5d4634" d="M-3 -2H3V6H-3Z"/>'
            f'{corps}{guir}{balls}{voeux}'
            f'<g transform="translate(0 {-66 * (k - 1)})"><circle cx="0" cy="-58" r="11" fill="url(#lueur)" opacity=".7"/>'
            f'{etoile}</g></g>')

# La rune de Runes de Chêne, en discret sur le flanc de la tente (Uriel, 21/12) : la toile un peu foncée.
rune = re.search(r'd="([^"]+)"', open(src.replace('camp-decor.svg', 'rune.svg'), encoding='utf-8').read()).group(1)
marque = (f'<g style="transform-box:view-box;transform-origin:0 0" transform="translate(307 208) skewX(14) scale(.12)">'
          f'<path fill="#a58a66" opacity=".55" d="{rune}"/></g>')
s = s.replace('<path fill="none" stroke="#a58a66" stroke-width=".9" opacity=".7"', marque + '<path fill="none" stroke="#a58a66" stroke-width=".9" opacity=".7"', 1)

# Premier paysage (coordonnées de la page) : bûches, table aux grogs, guirlande de la tente, gui, houx.
premier = (rondelle(116, 292, 11) + rondelle(153, 306, 12) + rondelle(196, 306, 12) + rondelle(232, 292, 11)
           + guirlande(267, 168, 340, 180, 10, 11) + guirlande(340, 180, 378, 196, 8, 6)
           + gui(266, 188)
           + sapin(69, 265, 1.9)
           + '<ellipse cx="75" cy="296" rx="34" ry="5" fill="#fbfaf6"/><ellipse cx="300" cy="300" rx="40" ry="5" fill="#fbfaf6"/>')
# Les groupes ajoutés se transforment depuis l'origine du dessin, comme ceux d'origine (la feuille
# de style du décor met transform-box:fill-box partout).
VUE = '<g style="transform-box:view-box;transform-origin:0 0" transform="'
premier = premier.replace('<g transform="', VUE)
s = s.replace('<svg x="389"', premier + '\n<svg x="389"', 1)

# Second paysage (coordonnées de son cadre) : le tableau décoré et le sapin, entre lui et le râtelier.
tableau = (guirlande(40, 183, 102, 183, 7, 0) + '<path fill="none" stroke="#3f5a3e" stroke-width="3.6" stroke-linecap="round" d="M40 183Q71 197 102 183Q133 197 164 183"/>'
           + boules([(55, 189, 1.6), (71, 191.5, 1.6), (87, 189, 1.6), (117, 189, 1.6), (133, 191.5, 1.6), (149, 189, 1.6)])
           + houx(47, 183, 1.1, -15) + houx(164, 181, 1.1, 15) + gui(158, 196))
fin = s.rindex('</svg>', 0, s.rindex('</svg>'))  # fin du second paysage
s = s[:fin] + (tableau + grogs(206, 276)).replace('<g transform="', VUE) + '<ellipse cx="120" cy="292" rx="46" ry="5" fill="#fbfaf6"/>' + s[fin:]
# 4. Les filtres figés (Uriel, 21/12 : « inutilisable sur téléphone tellement ça lag ») : dans une
#    image animée, le navigateur redessine tout le dessin à chaque image, et 74 filtres le rendaient
#    2,5 fois plus lent. La neige devient une copie blanche de la forme : posée 2,4 px plus haut,
#    derrière elle (le givre) ; en dessous, la forme redescendue de 13 px la recouvre (les cimes).
BLANC = '.blanc [fill]:not([fill=none]){fill:#fbfaf6}.blanc [stroke]:not([stroke=none]){stroke:#fbfaf6}\n'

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

for nom, devant in [('givre', False), ('cimes', True)]:
    marque = f' filter="url(#{nom})"'
    while marque in s:
        debut = s.rindex('<', 0, s.index(marque))
        fin = element(s, debut)
        forme = s[debut:fin].replace(marque, '', 1)
        if devant:  # la neige en haut de la forme : le blanc, puis la forme 13 px plus bas
            neuf = f'<g class="blanc">{forme}</g><g transform="translate(0 13)">{forme}</g>'
        else:  # la neige sur la forme : le blanc 2,4 px plus haut, derrière elle
            neuf = f'<g class="blanc" transform="translate(0 -2.4)">{forme}</g>{forme}'
        s = s[:debut] + neuf + s[fin:]
s = re.sub(r'\s*<filter id="(givre|cimes)".*?</filter>', '', s, flags=re.S)
s = s.replace('<style>\n', '<style>\n' + BLANC, 1)
assert 'url(#givre)' not in s and 'url(#cimes)' not in s
open(dst, 'w', encoding='utf-8').write(s)
print(len(s))
