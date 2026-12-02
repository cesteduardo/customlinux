#!/usr/bin/env python3
"""Gera o tema de moldura (xfwm4) da solOS, claro e escuro.

A barra de título tem a cor do corpo da janela: janela e barra viram uma
peça só, como no Escritor, onde a barra de ferramentas mora na própria
folha. Os botões são três círculos pequenos à direita, quase invisíveis
em repouso; o de fechar acende em vermelho só sob o cursor. Os cantos e
a sombra ficam por conta do picom.

Uso: python3 tools/xfwm4.py   (escreve em assets/themes/*/xfwm4)
"""
import os
from PIL import Image, ImageDraw

AQUI = os.path.join(os.path.dirname(__file__), "..", "assets", "themes")
ALTURA = 38          # altura da barra, em px
BOTAO_L = 30         # largura de cada botão
DIAM = 18            # diâmetro do círculo
SS = 4               # superamostragem, para o anti-serrilhado

TEMAS = {
    "solOS": dict(
        fundo="#f7f7f8", fundo_inativo="#f7f7f8",
        glifo="#5f5f67", glifo_inativo="#b4b4bc",
        disco=(28, 28, 30, 14), disco_hover=(28, 28, 30, 30), disco_press=(28, 28, 30, 48),
        fechar="#e4322a", titulo="#1c1c1e", titulo_inativo="#a0a0a8",
    ),
    "solOS-Escuro": dict(
        fundo="#17171b", fundo_inativo="#17171b",
        glifo="#b9b9c2", glifo_inativo="#5d5d66",
        disco=(243, 243, 245, 16), disco_hover=(243, 243, 245, 34), disco_press=(243, 243, 245, 54),
        fechar="#ff4a3f", titulo="#f3f3f5", titulo_inativo="#6b6b75",
    ),
}


def rgba(h, a=255):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def liso(w, h, cor):
    return Image.new("RGBA", (w, h), rgba(cor))


def botao(t, tipo, estado):
    W, H = BOTAO_L * SS, ALTURA * SS
    base = Image.new("RGBA", (W, H), rgba(t["fundo"] if estado != "inactive" else t["fundo_inativo"]))
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))     # camada: compõe por alfa no fim
    d = ImageDraw.Draw(img)
    cx, cy, r = W / 2, H / 2, DIAM * SS / 2

    glifo = rgba(t["glifo"])
    if estado == "inactive":
        disco, glifo = (0, 0, 0, 0), rgba(t["glifo_inativo"])
    elif estado == "active":
        disco = t["disco"]
    elif estado == "prelight":
        disco = t["disco_hover"]
    else:
        disco = t["disco_press"]
    if tipo == "close" and estado in ("prelight", "pressed"):
        disco, glifo = rgba(t["fechar"], 255 if estado == "prelight" else 220), (255, 255, 255, 255)

    if disco[3]:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=disco)

    s = 1.45 * SS            # espessura do traço
    k = 3.6 * SS             # meia-medida do glifo
    if tipo == "close":
        q = k * 0.86
        d.line([cx - q, cy - q, cx + q, cy + q], fill=glifo, width=round(s))
        d.line([cx - q, cy + q, cx + q, cy - q], fill=glifo, width=round(s))
    elif tipo == "hide":
        d.line([cx - k, cy, cx + k, cy], fill=glifo, width=round(s))
    elif tipo == "maximize":
        q = k * 0.8
        d.rounded_rectangle([cx - q, cy - q, cx + q, cy + q], radius=2 * SS, outline=glifo, width=round(s))
    elif tipo == "maximize-toggled":
        # restaurar: o mesmo quadrado, menor e com o canto marcado
        q = k * 0.55
        d.rounded_rectangle([cx - q, cy - q, cx + q, cy + q], radius=1.4 * SS, outline=glifo, width=round(s))
        d.line([cx - q - 2.2 * SS, cy - q + 1.2 * SS, cx - q - 2.2 * SS, cy - q - 2.2 * SS], fill=glifo, width=round(s))
        d.line([cx - q - 2.2 * SS, cy - q - 2.2 * SS, cx + q - 1.2 * SS, cy - q - 2.2 * SS], fill=glifo, width=round(s))
    elif tipo in ("menu", "shade", "shade-toggled", "stick", "stick-toggled"):
        pass  # fora do layout padrão: ficam como círculo vazio, por segurança
    out = Image.alpha_composite(base, img)
    return out.reduce(SS)


def gerar(nome, t):
    D = os.path.join(AQUI, nome, "xfwm4")
    os.makedirs(D, exist_ok=True)
    for estado_arq, cor in (("active", t["fundo"]), ("inactive", t["fundo_inativo"])):
        liso(1, ALTURA, cor).save(f"{D}/top-left-{estado_arq}.png")
        liso(1, ALTURA, cor).save(f"{D}/top-right-{estado_arq}.png")
        for i in range(1, 6):
            liso(4, ALTURA, cor).save(f"{D}/title-{i}-{estado_arq}.png")
        liso(1, 16, cor).save(f"{D}/left-{estado_arq}.png")
        liso(1, 16, cor).save(f"{D}/right-{estado_arq}.png")
        liso(16, 1, cor).save(f"{D}/bottom-{estado_arq}.png")
        liso(1, 1, cor).save(f"{D}/bottom-left-{estado_arq}.png")
        liso(1, 1, cor).save(f"{D}/bottom-right-{estado_arq}.png")
    for tipo in ("close", "hide", "maximize", "maximize-toggled", "menu",
                 "shade", "shade-toggled", "stick", "stick-toggled"):
        for estado in ("active", "inactive", "prelight", "pressed"):
            botao(t, tipo, estado).save(f"{D}/{tipo}-{estado}.png")
    with open(f"{D}/themerc", "w") as f:
        f.write(f"""# solOS: moldura gerada por tools/xfwm4.py
active_text_color={t['titulo']}
inactive_text_color={t['titulo_inativo']}
title_alignment=center
full_width_title=true
title_shadow_active=false
title_shadow_inactive=false
title_vertical_offset_active=0
title_vertical_offset_inactive=0
title_horizontal_offset=0
button_offset=6
button_spacing=0
show_app_icon=false
maximized_offset=0
""")


for nome, t in TEMAS.items():
    gerar(nome, t)
print("ok")
