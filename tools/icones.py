#!/usr/bin/env python3
"""Gera os ícones próprios da solOS, por cima do Adwaita e do MoreWaita.

Quase tudo é Adwaita: o instalador ainda copia os ícones oficiais do
GNOME (Arquivos, Editor de Texto, Configurações) para os apps
equivalentes do XFCE. Aqui ficam só as três peças da casa: Terminal,
Busca e Dock. Azulejo de tinta com aro de luz, glifo branco de traço
único no desenho do Lucide (ISC) e um acento no vermelho da marca.

Uso: python3 tools/icones.py  (escreve assets/icons/solOS e solOS-Escuro)
"""
import os
import shutil

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, "..", "assets", "icons")

# glifos do Lucide 0.555.0 (grade de 24, traço 2, pontas redondas)
LUCIDE = {
    "folder": ['<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'],
    "terminal": ['<path d="m4 17 6-6-6-6"/>', '<path d="M12 19h8"/>'],
    "settings-2": ['<path d="M14 17H5"/>', '<path d="M19 7h-9"/>', '<circle cx="17" cy="17" r="3"/>', '<circle cx="7" cy="7" r="3"/>'],
    "shopping-bag": ['<path d="M16 10a4 4 0 0 1-8 0"/>', '<path d="M3.103 6.034h17.794"/>',
                     '<path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>'],
    "pen-line": ['<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>'],
    "search": ['<circle cx="11" cy="11" r="8"/>'],
    "panel-bottom": ['<rect width="18" height="18" x="3" y="3" rx="2"/>'],
}

PAPEL = ("#ffffff", "#efeff2")
TINTA = ("#2a2a2f", "#111114")
VERMELHO = ("#ff5247", "#d42a22")


def azulejo(id_, cores, aro_forte=False):
    a, b = cores
    aro = ".9" if not aro_forte else ".5"
    return f'''  <defs>
    <linearGradient id="f{id_}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/>
    </linearGradient>
    <linearGradient id="a{id_}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="{aro}"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="8" y="8" width="112" height="112" rx="30" fill="url(#f{id_})"/>
  <rect x="8" y="8" width="112" height="112" rx="30" fill="none" stroke="#0e0e10" stroke-opacity=".10"/>
  <rect x="8.75" y="8.75" width="110.5" height="110.5" rx="29.25" fill="none" stroke="url(#a{id_})" stroke-width="1.5"/>
'''


def glifo(nome, cor, escala=3.1, extra=""):
    """O glifo do Lucide centrado no azulejo (24 * escala px de lado)."""
    lado = 24 * escala
    o = (128 - lado) / 2
    corpo = "".join(LUCIDE[nome]) + extra
    return (f'  <g transform="translate({o:.2f} {o:.2f}) scale({escala})" fill="none" stroke="{cor}" '
            f'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">{corpo}</g>\n')


def svg(corpo):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">\n{corpo}</svg>\n'


ICONES = {
    # Terminal: azulejo em tinta, prompt branco, cursor vermelho
    "org.xfce.terminal": svg(azulejo("ter", TINTA, aro_forte=True) + glifo("terminal", "#f3f3f5", 2.7)
        + '  <rect x="62" y="80" width="28" height="7" rx="3.5" fill="#ff4a3f"/>\n'),
    # Busca (Super + Espaço): a mesma família, lupa branca e cabo vermelho
    "solos-busca": svg(azulejo("bus", TINTA, aro_forte=True) + glifo("search", "#f3f3f5", 2.8)
        + '  <path d="M78 78l13 13" stroke="#ff4a3f" stroke-width="7" stroke-linecap="round"/>\n'),
    # Dock: o quadro com a faixa de baixo acesa
    "solos-dock": svg(azulejo("dck", TINTA, aro_forte=True) + glifo("panel-bottom", "#f3f3f5", 2.8)
        + '  <rect x="41" y="72" width="46" height="10" rx="5" fill="#ff4a3f"/>\n'),
}


def tema(nome, herda):
    d = os.path.join(SAIDA, nome)
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(os.path.join(d, "apps", "scalable"))
    with open(os.path.join(d, "index.theme"), "w") as f:
        f.write(f"""[Icon Theme]
Name={nome}
Comment=Ícones da solOS sobre o Adwaita e o MoreWaita
Inherits={herda},hicolor
Directories=apps/scalable

[apps/scalable]
Size=128
MinSize=16
MaxSize=512
Type=Scalable
Context=Applications
""")
    for nome_icone, txt in ICONES.items():
        with open(os.path.join(d, "apps", "scalable", nome_icone + ".svg"), "w") as f:
            f.write(txt)


tema("solOS", "MoreWaita,Adwaita,AdwaitaLegacy")
tema("solOS-Escuro", "MoreWaita,Adwaita,AdwaitaLegacy")
print("ok", len(ICONES), "ícones")
