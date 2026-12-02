#!/usr/bin/env python3
"""Gera as peças da marca da solOS: o sol nascendo sobre a linha.

Um disco vermelho, cortado embaixo, apoiado numa linha clara: o sol no
horizonte. No ícone, o disco tem a luz do vidro (brilho em cima, aro
fino na borda) sobre um azulejo de grafite.

Gera:
  assets/brand/solos.svg           ícone do sistema (azulejo grafite)
  assets/brand/solos-symbolic.svg  uma cor, para a barra (o tema recolore)
  assets/brand/solos-marca.svg     disco e linha soltos, brancos (boot, entrada)
  assets/brand/grbrands-symbolic.svg  a marca da GR Brands, uma cor, para o canto
                                      da barra (o "maçã" da solOS)
"""
import os

AQUI = os.path.join(os.path.dirname(__file__), "..", "assets", "brand")

DISCO = "M64 26a38 38 0 0 0-37 46.5h74A38 38 0 0 0 64 26z"

icone = f'''<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b1b21"/><stop offset="1" stop-color="#0b0b0d"/>
    </linearGradient>
    <radialGradient id="disco" cx=".38" cy=".3" r=".85">
      <stop offset="0" stop-color="#ffb08a"/><stop offset=".45" stop-color="#ff5a3c"/><stop offset="1" stop-color="#c8281f"/>
    </radialGradient>
    <linearGradient id="aro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#fundo)"/>
  <rect x="6.5" y="6.5" width="115" height="115" rx="27.5" fill="none" stroke="#fff" stroke-opacity=".14"/>
  <path d="{DISCO}" fill="url(#disco)"/>
  <path d="{DISCO}" fill="none" stroke="url(#aro)" stroke-width="1.6"/>
  <rect x="22" y="82" width="84" height="9" rx="4.5" fill="#f3f3f5"/>
</svg>
'''

simbolico = '''<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
  <path fill="#1c1c1e" d="M8 2.25a5.75 5.75 0 0 0-5.6 7.05h11.2A5.75 5.75 0 0 0 8 2.25z"/>
  <rect fill="#1c1c1e" x="1.5" y="11" width="13" height="1.6" rx=".8"/>
</svg>
'''

marca = f'''<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="16 16 96 96">
  <defs>
    <radialGradient id="disco" cx=".38" cy=".3" r=".85">
      <stop offset="0" stop-color="#ffb08a"/><stop offset=".45" stop-color="#ff5a3c"/><stop offset="1" stop-color="#c8281f"/>
    </radialGradient>
  </defs>
  <path d="{DISCO}" fill="url(#disco)"/>
  <rect x="22" y="82" width="84" height="9" rx="4.5" fill="#f3f3f5"/>
</svg>
'''

# a marca da GR Brands (geometria do arquivo original da marca): dois
# meios-discos, o de cima deslocado, cortados por um vão e girados -22 graus
grbrands = '''<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="22.5 22 84 84">
  <g transform="translate(25.30,24.00)"><g transform="scale(1.00125) translate(-16.0,-8.2)">
    <defs>
      <clipPath id="ft"><rect x="-60" y="-60" width="220" height="107"/></clipPath>
      <clipPath id="fb"><rect x="-60" y="53" width="220" height="160"/></clipPath>
    </defs>
    <g fill="#1c1c1e" transform="rotate(-22 50 50)">
      <g clip-path="url(#ft)"><circle cx="50" cy="50" r="38" transform="translate(10,0)"/></g>
      <g clip-path="url(#fb)"><circle cx="50" cy="50" r="38"/></g>
    </g>
  </g></g>
</svg>
'''

for nome, txt in [("solos.svg", icone), ("solos-symbolic.svg", simbolico), ("solos-marca.svg", marca),
                  ("grbrands-symbolic.svg", grbrands)]:
    with open(os.path.join(AQUI, nome), "w") as f:
        f.write(txt)
print("ok")
