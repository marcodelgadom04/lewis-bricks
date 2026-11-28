"""Lewis Bricks · marca. Concepto: las iniciales LB construidas con bloques vistos desde arriba.

L en ámbar (acento de la app) y B en papel, sobre tinta. Bloques genéricos de construcción:
sin el nombre LEGO, sin logotipo, sin minifigura y sin letras en los studs.

Uso:  python3 brand.py svg        → escribe svg/
      ./render.sh                  → svg/ → png/ (Chrome sin interfaz)
"""
import os, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else 'svg'
INK = '#15181B'; INK2 = '#23282D'; AMB = '#FF8A4C'; AMB_L = '#B83F0B'; PAPER = '#ECEDEA'

STEP = 128          # celda de la retícula de bloques
CELL = 120          # tamaño del bloque (deja 8 de junta)
# Coordenadas (columna, fila) de cada letra en una retícula 7 × 5.
L_CELLS = [(0, 0), (0, 1), (0, 2), (0, 3), (0, 4), (1, 4), (2, 4)]
B_CELLS = [(4, 0), (4, 1), (4, 2), (4, 3), (4, 4), (5, 0), (6, 1), (5, 2), (6, 3), (5, 4)]
GW, GH = 7 * STEP - (STEP - CELL), 5 * STEP - (STEP - CELL)   # tamaño total del glifo

PALETTE = {
    'amb':   dict(face=AMB,   stud='#FFA46A', shade='#C8601F', edge='#E2732F'),
    'paper': dict(face=PAPER, stud='#FFFFFF', shade='#A9ADA7', edge='#D3D5D0'),
    'amb_l': dict(face=AMB_L, stud='#D45A22', shade='#7E2A06', edge='#9C350A'),
    'ink':   dict(face='#2A2F34', stud='#3A4148', shade='#0E1012', edge='#22272B'),
}

def block(x, y, p):
    """Bloque visto desde arriba: cara con bisel inferior y un stud con sombra."""
    c = CELL; r = 24; cx = x + c / 2; cy = y + c / 2
    return (f'<rect x="{x}" y="{y + 6}" width="{c}" height="{c}" rx="{r}" fill="{p["edge"]}"/>'
            f'<rect x="{x}" y="{y}" width="{c}" height="{c - 6}" rx="{r}" fill="{p["face"]}"/>'
            f'<circle cx="{cx + 3}" cy="{cy + 6}" r="34" fill="{p["shade"]}" opacity=".55"/>'
            f'<circle cx="{cx}" cy="{cy}" r="34" fill="{p["stud"]}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="34" fill="none" stroke="{p["shade"]}" stroke-opacity=".25" stroke-width="3"/>')

def glyph(scale=0.66, l='amb', b='paper'):
    """Glifo LB centrado en un lienzo de 1024."""
    blocks = ''.join(block(cx * STEP, cy * STEP, PALETTE[l]) for cx, cy in L_CELLS)
    blocks += ''.join(block(cx * STEP, cy * STEP, PALETTE[b]) for cx, cy in B_CELLS)
    tx = 512 - GW * scale / 2; ty = 512 - GH * scale / 2
    return f'<g transform="translate({tx:.1f} {ty:.1f}) scale({scale})">{blocks}</g>'

def mono_glyph(scale=0.66, color='#FFFFFF'):
    """Silueta de un solo color (Android temático / iOS teñido): bloques con el contorno del stud calado."""
    out = []
    for cx, cy in L_CELLS + B_CELLS:
        x, y = cx * STEP, cy * STEP; c = CELL
        out.append(f'<rect x="{x}" y="{y}" width="{c}" height="{c}" rx="24" fill="{color}"/>')
    mask = ''.join(f'<circle cx="{cx * STEP + CELL / 2}" cy="{cy * STEP + CELL / 2}" r="34" fill="none" stroke="#000" stroke-width="10"/>' for cx, cy in L_CELLS + B_CELLS)
    tx = 512 - GW * scale / 2; ty = 512 - GH * scale / 2
    return (f'<defs><mask id="m" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1000"><rect x="-200" y="-200" width="1400" height="1000" fill="#fff"/>{mask}</mask></defs>'
            f'<g transform="translate({tx:.1f} {ty:.1f}) scale({scale})" mask="url(#m)">{"".join(out)}</g>')

def bg(dark=True):
    if dark:
        return ('<defs><radialGradient id="bg" cx=".5" cy=".36" r=".85"><stop offset="0" stop-color="#2A3036"/>'
                f'<stop offset=".6" stop-color="{INK2}"/><stop offset="1" stop-color="#0E1012"/></radialGradient>'
                '<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".08"/>'
                '<stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs>'
                '<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#gl)"/>')
    return ('<defs><radialGradient id="bg" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#F6F6F3"/>'
            '<stop offset="1" stop-color="#DCDED9"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#bg)"/>')

def svg(body, w=1024, h=1024):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'

files = {
    'icon.svg':                svg(bg(True) + glyph(0.78)),                        # iOS y general
    'icon-light.svg':          svg(bg(False) + glyph(0.78, 'amb_l', 'ink')),       # variante clara
    'icon-tinted.svg':         svg('<rect width="1024" height="1024" fill="#000"/>' + mono_glyph(0.78)),
    'adaptive-foreground.svg': svg(glyph(0.52)),                                    # Android: zona segura 66 %
    'adaptive-background.svg': svg(bg(True)),
    'monochrome.svg':          svg(mono_glyph(0.52)),
    'splash-icon.svg':         svg(glyph(0.7)),
}

# ---- Logotipo: LEWIS en papel/tinta + BRICKS en ámbar, trazos sobre retícula de 100 ----
G = {
    'L': (60, "M8,0 V92 H60"),
    'E': (60, "M60,8 H8 V92 H60 M8,50 H50"),
    'W': (96, "M4,0 L26,100 L48,34 L70,100 L92,0"),
    'I': (16, "M8,0 V100"),
    'S': (62, "M58,16 C54,4 44,0 32,0 C14,0 6,10 6,25 C6,42 20,47 32,50 C46,53 58,58 58,75 C58,91 48,100 30,100 C16,100 6,94 2,82"),
    'B': (62, "M8,0 V92 H38 C52,92 60,84 60,71 C60,58 52,50 38,50 H8 M8,50 H34 C46,50 54,43 54,29 C54,15 46,8 34,8 H8"),
    'R': (62, "M8,100 V8 H36 C50,8 58,16 58,29 C58,43 50,50 36,50 H8 M34,50 L62,100"),
    'C': (62, "M60,18 C54,6 44,0 34,0 C14,0 4,20 4,50 C4,80 14,100 34,100 C44,100 54,94 60,82"),
    'K': (62, "M8,0 V100 M58,0 L10,58 M27,38 L60,100"),
}

def word(text, x, y, size, color, sw=16, track=30):
    sc = size / 100; out = []; cx = x
    for ch in text:
        w, d = G[ch]
        out.append(f'<g transform="translate({cx:.1f} {y}) scale({sc})"><path d="{d}" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="butt" stroke-linejoin="round"/></g>')
        cx += (w + track) * sc
    return ''.join(out), cx

def wordmark(dark):
    ink = PAPER if dark else '#121416'; acc = AMB if dark else AMB_L
    l1, x1 = word('LEWIS', 40, 40, 100, ink)
    l2, x2 = word('BRICKS', x1 + 44, 40, 100, acc)
    W = int(x2 + 40)
    return svg(l1 + l2, W, 180), W

for k, dark in (('wordmark-dark.svg', True), ('wordmark-light.svg', False)):
    files[k] = wordmark(dark)[0]

def lockup(dark):
    w, W = wordmark(dark)
    icon_g = bg(True) + glyph(0.78) if dark else bg(False) + glyph(0.78, 'amb_l', 'ink')
    inner = w.split('>', 1)[1].rsplit('</svg>', 1)[0]
    return svg(f'<g transform="scale(.1953)"><clipPath id="r"><rect width="1024" height="1024" rx="230"/></clipPath>'
               f'<g clip-path="url(#r)">{icon_g}</g></g><g transform="translate(240 10)">{inner}</g>', 240 + W, 200)

files['lockup-dark.svg'] = lockup(True); files['lockup-light.svg'] = lockup(False)

os.makedirs(OUT, exist_ok=True)
for k, v in files.items():
    open(os.path.join(OUT, k), 'w').write(v)
print('\n'.join(files))
