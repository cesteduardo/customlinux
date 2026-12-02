#!/usr/bin/env python3
"""Gera os papéis de parede da solOS (claro e escuro).

Nada de foto nem de textura baixada: a imagem é calculada. São três ou
quatro massas de luz quente, como um sol visto através de vidro fosco,
sobre um fundo de papel (claro) ou de grafite (escuro). O vidro dos
painéis precisa de cor atrás de si para existir; estas manchas são essa
cor, colocadas onde a dock e a barra passam.

Uso:  python3 tools/papel.py [saida_dir] [largura] [altura]
"""
import sys
import numpy as np
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else "assets/wallpapers"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 3840
H = int(sys.argv[3]) if len(sys.argv) > 3 else 2400


def hexrgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float64) / 255.0


def to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


# Coordenadas normalizadas pela altura: as formas não se deformam em telas
# mais largas, só ganham mais margem dos lados.
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
xx = (xx - W / 2) / H
yy = (yy - H / 2) / H


def massa(cx, cy, rx, ry, ang, suav=1.0):
    """Uma mancha elíptica com queda gaussiana, girada em `ang` graus."""
    a = np.deg2rad(ang)
    dx, dy = xx - cx, yy - cy
    u = (dx * np.cos(a) + dy * np.sin(a)) / rx
    v = (-dx * np.sin(a) + dy * np.cos(a)) / ry
    return np.exp(-(u * u + v * v) * 0.5 / suav)




def compor(base_top, base_bot, camadas, escuro):
    # fundo: gradiente vertical suave, em luz linear
    t = (yy - yy.min()) / (yy.max() - yy.min())
    img = to_linear(hexrgb(base_top))[None, None, :] * (1 - t[..., None]) + \
        to_linear(hexrgb(base_bot))[None, None, :] * t[..., None]
    for cor, mask, forca in camadas:
        c = to_linear(hexrgb(cor))[None, None, :]
        m = (mask * forca)[..., None]
        if escuro:
            # no escuro a luz soma (sol aceso no breu)
            img = img + c * m
        else:
            # no claro a cor tinge o papel, como aquarela: mistura, não soma
            img = img * (1 - m) + c * m
    out = to_srgb(img)
    # grão fino e pontilhado: mata a faixa (banding) dos gradientes longos
    rng = np.random.default_rng(7)
    out = out + (rng.standard_normal(out.shape) * (1.1 / 255))
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))


def disco(cx, cy, r, borda):
    """O disco do sol: borda macia, sem contorno duro."""
    d = np.hypot(xx - cx, yy - cy)
    return np.clip((r + borda - d) / (2 * borda), 0, 1) ** 1.6


def luz_interna(cx, cy, r):
    """Gradiente dentro do disco: claro no alto à esquerda, fundo embaixo."""
    hx, hy = cx - 0.35 * r, cy - 0.55 * r
    d = np.hypot(xx - hx, yy - hy) / (1.6 * r)
    return np.clip(1 - d, 0, 1) ** 1.3


def aro(cx, cy, r, larg, dirx=-0.5, diry=-0.86):
    """O fio de luz na borda, mais forte do lado de onde a luz vem."""
    d = np.hypot(xx - cx, yy - cy)
    nx, ny = (xx - cx) / (d + 1e-9), (yy - cy) / (d + 1e-9)
    lado = np.clip(nx * dirx + ny * diry, 0, 1) ** 2.2
    return np.exp(-((d - r) / larg) ** 2) * lado


C = (0.26, 0.86, 0.70)   # o sol nasce embaixo, um pouco à direita do centro
cx, cy, r = C

claro = compor("#f8f8f9", "#f1f0f2", [
    ("#fbe3dc", massa(cx, cy - 0.10, 1.05, 0.55, 0), 0.70),     # halo largo
    ("#ffd0c2", massa(cx, cy - 0.02, 0.62, 0.34, 0), 0.55),
    ("#f0473a", disco(cx, cy, r, 0.018), 0.92),                   # o disco
    ("#ff8a5c", disco(cx, cy, r, 0.018) * luz_interna(cx, cy, r), 0.85),
    ("#ffd6c4", disco(cx, cy, r, 0.018) * luz_interna(cx, cy, r) ** 3, 0.65),
    ("#ffffff", aro(cx, cy, r - 0.010, 0.006), 0.90),
    ("#ffffff", aro(cx, cy, r - 0.045, 0.030), 0.18),            # refração            # aro de vidro
    ("#ece9f3", massa(-0.70, -0.42, 0.55, 0.32, 25), 0.55),      # névoa fria
], escuro=False)

escuro = compor("#0e0e11", "#09090b", [
    ("#2a0b08", massa(cx, cy - 0.10, 1.05, 0.55, 0), 0.90),
    ("#5a140e", massa(cx, cy - 0.02, 0.62, 0.34, 0), 0.42),
    ("#a61f17", disco(cx, cy, r, 0.018), 0.62),
    ("#ff5a3c", disco(cx, cy, r, 0.018) * luz_interna(cx, cy, r), 0.42),
    ("#ffb08a", disco(cx, cy, r, 0.018) * luz_interna(cx, cy, r) ** 4, 0.30),
    ("#ffd2bf", aro(cx, cy, r - 0.010, 0.006), 0.42),
    ("#ff8a66", aro(cx, cy, r - 0.045, 0.030), 0.06),
    ("#17151d", massa(-0.70, -0.42, 0.55, 0.32, 25), 0.75),
], escuro=True)

import os
os.makedirs(OUT, exist_ok=True)
claro.save(f"{OUT}/sol-claro.jpg", quality=92, subsampling=0)
escuro.save(f"{OUT}/sol-escuro.jpg", quality=92, subsampling=0)
print("ok", W, H)
