#!/usr/bin/env python3
"""Gera as peças da marca da solOS a partir do símbolo da GR Brands.

A geometria é a do arquivo original (assets/brand/grbrands-icon-white.svg):
dois meios-discos de raio 38, o de cima deslocado 10 para a direita,
separados por um vão de 6 e girados -22 graus. Nada é redesenhado; muda
só a cor e a moldura em volta.

Gera:
  assets/brand/solos-symbolic.svg  uma cor, para a barra (o tema pinta)
  assets/brand/solos.svg           ícone do sistema: azulejo vermelho, aro de vidro
  assets/brand/solos-marca.svg     a marca branca solta (boot e tela de entrada)
"""
import os

AQUI = os.path.join(os.path.dirname(__file__), "..", "assets", "brand")
CAIXA = "22.5 22 84 84"   # o viewBox do símbolo original


def simbolo(fill, uid):
    """O símbolo da GR Brands, com ids próprios para poder repetir no arquivo."""
    return f'''<g transform="translate(25.30,24.00)"><g transform="scale(1.00125) translate(-16.0,-8.2)">
    <defs>
      <clipPath id="ft{uid}"><rect x="-60" y="-60" width="220" height="107"/></clipPath>
      <clipPath id="fb{uid}"><rect x="-60" y="53" width="220" height="160"/></clipPath>
    </defs>
    <g fill="{fill}" transform="rotate(-22 50 50)">
      <g clip-path="url(#ft{uid})"><circle cx="50" cy="50" r="38" transform="translate(10,0)"/></g>
      <g clip-path="url(#fb{uid})"><circle cx="50" cy="50" r="38"/></g>
    </g></g></g>'''


def aninhado(x, y, lado, fill, uid):
    return (f'<svg x="{x}" y="{y}" width="{lado}" height="{lado}" viewBox="{CAIXA}">'
            f'{simbolo(fill, uid)}</svg>')


# 1. simbólico: a cor do texto do tema claro; o GTK recolore os -symbolic
simbolico = f'''<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="{CAIXA}">
  {simbolo("#1c1c1e", "s")}
</svg>
'''

# 2. ícone do sistema: o vermelho da marca, com o aro de luz do vidro líquido
icone = f'''<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="tinta" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff5247"/>
      <stop offset="1" stop-color="#d42a22"/>
    </linearGradient>
    <linearGradient id="aro" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
      <stop offset=".35" stop-color="#fff" stop-opacity=".08"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".18"/>
    </linearGradient>
    <radialGradient id="brilho" cx=".3" cy=".08" r=".75">
      <stop offset="0" stop-color="#fff" stop-opacity=".28"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#tinta)"/>
  <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#brilho)"/>
  <rect x="6.75" y="6.75" width="114.5" height="114.5" rx="27.25" fill="none" stroke="url(#aro)" stroke-width="1.5"/>
  {aninhado(27, 27, 74, "#ffffff", "i")}
</svg>
'''

# 3. a marca solta, branca, para fundo escuro
marca = f'''<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="{CAIXA}">
  {simbolo("#ffffff", "m")}
</svg>
'''

for nome, txt in [("solos-symbolic.svg", simbolico), ("solos.svg", icone), ("solos-marca.svg", marca)]:
    with open(os.path.join(AQUI, nome), "w") as f:
        f.write(txt)
print("ok")
