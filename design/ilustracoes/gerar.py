#!/usr/bin/env python3
"""Gera as ilustrações originais do Curió (SVG, 200x200, fundo transparente).

Estilo: formas cheias e arredondadas, contorno escuro de espessura única,
um assunto por figura, sem degradês. Licença: GPL-3.0.

Uso: python3 gerar.py   (escreve os .svg e folha.html nesta pasta)
"""
import math
import pathlib

AQUI = pathlib.Path(__file__).resolve().parent

K = "#2B2730"      # contorno
W = "#FFFFFF"
SKIN = "#C98B62"
SKIN_D = "#A96F4A"
SKIN_L = "#EDB996"
HAIR = "#3A2620"
RED = "#E5533D"
ORANGE = "#F29438"
YELLOW = "#FFCB3D"
GREEN = "#4DAF62"
TEAL = "#2BA7A0"
BLUE = "#3D84D6"
SKY = "#A9D8F5"
PURPLE = "#8D6BC9"
PINK = "#F08BA8"
BROWN = "#9A5B34"
TAN = "#E7B66B"
CHEST = "#A4472A"  # barriga do curió
GREY = "#C9CCD3"


def svg(corpo):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">'
        f'<g stroke="{K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">{corpo}</g></svg>'
    )


# ---------- primitivas ----------
def c(x, y, r, f=W, extra=""):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {extra}/>'


def e(x, y, rx, ry, f=W, extra=""):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" {extra}/>'


def r(x, y, w, h, rx=10, f=W, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" {extra}/>'


def p(d, f="none", extra=""):
    return f'<path d="{d}" fill="{f}" {extra}/>'


def limb(d, cor, esp=18):
    """Braço/perna: traço grosso colorido com contorno."""
    return (
        f'<path d="{d}" fill="none" stroke="{K}" stroke-width="{esp + 10}"/>'
        f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="{esp}"/>'
    )


def dot(x, y, rr=5):
    return f'<circle cx="{x}" cy="{y}" r="{rr}" fill="{K}" stroke="none"/>'


def g(corpo, t):
    return f'<g transform="{t}">{corpo}</g>'


# ---------- rosto e personagens ----------
def olhos(x, y, d=19, estilo="abertos"):
    if estilo == "abertos":
        return "".join(dot(x + s * d, y, 6) + f'<circle cx="{x + s * d + 2}" cy="{y - 2}" r="2" fill="{W}" stroke="none"/>' for s in (-1, 1))
    if estilo == "fechados":
        return "".join(p(f"M{x + s * d - 8} {y}q8 8 16 0") for s in (-1, 1))
    if estilo == "felizes":
        return "".join(p(f"M{x + s * d - 8} {y + 3}q8 -10 16 0") for s in (-1, 1))
    return ""


def boca(x, y, tipo):
    return {
        "sorriso": p(f"M{x - 17} {y}q17 17 34 0"),
        "riso": p(f"M{x - 20} {y - 3}q20 34 40 0z", "#8C2F2B"),
        "triste": p(f"M{x - 16} {y + 10}q16 -16 32 0"),
        "reta": p(f"M{x - 12} {y + 4}h24"),
        "o": e(x, y + 6, 9, 11, "#8C2F2B"),
        "calma": p(f"M{x - 11} {y + 1}q11 9 22 0"),
    }[tipo]


def bochechas(x, y):
    return "".join(f'<circle cx="{x + s * 33}" cy="{y}" r="8" fill="{PINK}" stroke="none" opacity=".65"/>' for s in (-1, 1))


def cabeca(x=100, y=95, olho="abertos", bc="sorriso", pele=SKIN, extra_rosto=""):
    """Cabeça do menino (cabelo cacheado curto)."""
    orelhas = c(x - 52, y + 8, 12, pele) + c(x + 52, y + 8, 12, pele)
    rosto = e(x, y + 4, 52, 54, pele)
    cachos = [(-40, -30, 18), (-18, -46, 21), (10, -50, 21), (34, -38, 19), (46, -18, 13), (-49, -12, 13)]
    contorno = "".join(c(x + dx, y + dy, rr, HAIR) for dx, dy, rr in cachos)
    miolo = f'<path d="M{x - 47} {y - 14}C{x - 36} {y - 54} {x + 36} {y - 54} {x + 47} {y - 14}C{x + 20} {y - 34} {x - 20} {y - 34} {x - 47} {y - 14}z" fill="{HAIR}" stroke="none"/>'
    return orelhas + rosto + contorno + miolo + olhos(x, y + 4, 19, olho) + bochechas(x, y + 22) + boca(x, y + 27, bc) + extra_rosto


def tronco(cor=BLUE, x=100, y=150):
    return p(f"M{x - 46} {y + 46}v-16c0-22 18-34 46-34s46 12 46 34v16z", cor)


def mulher(x=100, y=92, pele=SKIN):
    cabelo = p(f"M{x - 62} {y + 62}C{x - 78} {y - 40} {x - 40} {y - 66} {x} {y - 66}S{x + 78} {y - 40} {x + 62} {y + 62}z", HAIR)
    rosto = e(x, y + 4, 46, 50, pele)
    franja = p(f"M{x - 46} {y - 4}C{x - 40} {y - 54} {x + 20} {y - 56} {x + 46} {y - 12}C{x + 14} {y - 16} {x - 8} {y - 26} {x - 16} {y - 36}C{x - 22} {y - 20} {x - 34} {y - 8} {x - 46} {y - 4}z", HAIR)
    brinco = c(x - 47, y + 22, 5, YELLOW) + c(x + 47, y + 22, 5, YELLOW)
    return cabelo + tronco(PINK, x, 150) + rosto + franja + olhos(x, y + 4, 17) + bochechas(x, y + 20) + boca(x, y + 25, "sorriso") + brinco


def homem(x=100, y=90, pele=SKIN_D):
    orelhas = c(x - 46, y + 8, 11, pele) + c(x + 46, y + 8, 11, pele)
    rosto = e(x, y + 4, 46, 52, pele)
    barba = p(f"M{x - 44} {y + 12}C{x - 42} {y + 74} {x + 42} {y + 74} {x + 44} {y + 12}C{x + 24} {y + 30} {x - 24} {y + 30} {x - 44} {y + 12}z", HAIR)
    cabelo = p(f"M{x - 46} {y}C{x - 52} {y - 66} {x + 52} {y - 66} {x + 46} {y}C{x + 30} {y - 30} {x - 30} {y - 30} {x - 46} {y}z", HAIR)
    return tronco(GREEN, x, 150) + orelhas + rosto + barba + cabelo + olhos(x, y + 2, 17) + f'<path d="M{x - 14} {y + 33}q14 12 28 0" fill="{W}"/>'


def mao_aberta(x, y, s=1.0, pele=SKIN):
    corpo = "".join(limb(d, pele, 17) for d in ("M-27 8V-34", "M-8 2V-48", "M11 2V-45", "M30 8V-30", "M-28 30L-52 6"))
    corpo += p("M-38 0H41V28C41 52 24 62 2 62S-38 52 -38 28z", pele)
    corpo += f'<path d="M-33 -2h69v14h-69z" fill="{pele}" stroke="none"/>'
    return g(corpo, f"translate({x} {y}) scale({s})")


def estrela(x, y, R, f=YELLOW):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = R if i % 2 == 0 else R * 0.5
        pts.append(f"{x + rr * math.cos(a):.1f},{y + rr * math.sin(a):.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{f}"/>'


def coracao(x, y, s=1.0, f=RED):
    return g(p("M0 22C-34 2-30-28-12-28C-4-28 0-20 0-16C0-20 4-28 12-28C30-28 34 2 0 22z", f), f"translate({x} {y}) scale({s})")


def curio(x=100, y=105, s=1.0, cantando=False, olho="abertos"):
    """Mascote: curió (costas escuras, barriga castanha, marca branca na asa)."""
    corpo = limb("M-14 56v18", ORANGE, 5) + limb("M18 56v18", ORANGE, 5)
    corpo += p("M-44 26L-84 56L-62 62L-34 48z", "#2F2B38")
    corpo += p("M-56 10C-56 -42 -28 -66 8 -66C44 -66 62 -40 58 -8C56 36 32 62 -4 62C-38 62 -56 44 -56 10z", "#3A3545")
    corpo += p("M-24 14C-8 -6 38 -6 54 4C48 40 28 60 -2 60C-22 60 -34 40 -24 14z", CHEST)
    corpo += p("M-48 0C-22 -8 2 6 6 26C-14 42 -40 36 -48 0z", "#2F2B38")
    corpo += p("M-34 14l24 12", "none", f'style="stroke:{W}"')
    if cantando:
        corpo += p("M52 -40L86 -50L56 -28z", TAN) + p("M54 -24L80 -14L50 -14z", TAN)
    else:
        corpo += p("M52 -38L84 -26L52 -14z", TAN)
    if olho == "abertos":
        corpo += c(28, -32, 12, W) + dot(31, -32, 6)
    else:
        corpo += p("M18 -32q10 -10 20 0", "none", f'style="stroke:{W}"')
    return g(corpo, f"translate({x} {y}) scale({s})")


def nota(x, y, cor=PURPLE):
    return g(p("M8 18V-22L30 -28V10", "none") + e(0, 20, 11, 8, cor) + e(22, 12, 11, 8, cor), f"translate({x} {y})")


F = {}

# ---------- núcleo ----------
F["eu"] = tronco(BLUE, 100, 148) + cabeca(100, 80, "felizes") + limb("M146 190C170 158 140 148 112 168", SKIN, 17) + c(110, 169, 12, SKIN)
F["quero"] = estrela(152, 48, 42) + p("M104 30l-10-8M182 100l12 6M190 22l8-10") + tronco(TEAL, 78, 150) + g(cabeca(100, 95, "abertos", "riso"), "translate(6 24) scale(.74)") + limb("M104 172C132 160 140 128 146 102", SKIN, 17) + limb("M56 174C60 196 150 178 172 106", SKIN, 17) + c(146, 100, 12, SKIN) + c(173, 104, 12, SKIN)
F["mais"] = r(22, 112, 62, 62, 12, GREEN) + r(92, 112, 62, 62, 12, BLUE) + r(56, 44, 62, 62, 12, YELLOW) + c(152, 54, 34, W) + p("M152 36v36M134 54h36", "none", 'style="stroke-width:10"')
F["ajuda"] = limb("M14 168C44 150 56 130 92 118", SKIN, 26) + limb("M186 168C158 156 142 128 108 112", SKIN_L, 26) + e(100, 116, 34, 24, SKIN_L) + p("M78 118c16-16 34-14 46-2", "none") + coracao(100, 56, 1.15)
F["nao"] = c(100, 100, 82, RED) + p("M68 68l64 64M132 68l-64 64", "none", f'style="stroke:{W};stroke-width:22"')
F["sim"] = c(100, 100, 82, GREEN) + p("M60 104l28 28 54-60", "none", f'style="stroke:{W};stroke-width:22"')
F["parar"] = p("M65 16h70l49 49v70l-49 49H65l-49-49V65z", RED) + mao_aberta(100, 108, 0.95)
F["acabou"] = tronco(ORANGE, 100, 150) + cabeca(100, 78, "fechados", "calma") + limb("M60 168C40 164 28 150 28 134", SKIN, 16) + limb("M140 168C160 164 172 150 172 134", SKIN, 16) + mao_aberta(26, 122, 0.38) + mao_aberta(174, 122, 0.38)
F["ir"] = p("M30 52h66V28l78 56-78 56v-26H30z", GREEN) + e(52, 168, 22, 12, BLUE) + e(112, 168, 22, 12, BLUE)

F["comer"] = e(100, 140, 84, 34, W) + e(100, 134, 62, 22, SKY) + c(78, 122, 20, GREEN) + c(110, 118, 24, ORANGE) + c(132, 130, 14, YELLOW) + g(e(0, -52, 18, 26, GREY) + r(-6, -28, 12, 86, 6, GREY), "translate(146 90) rotate(32) scale(.84)")
F["beber"] = p("M112 70L134 14h32", "none", f'style="stroke:{K};stroke-width:16"') + p("M112 70L134 14h32", "none", f'style="stroke:{PINK};stroke-width:7"') + p("M48 56h104l-14 126H62z", W) + p("M55 94h90l-9 80H64z", SKY, 'style="stroke:none"') + p("M55 94q22 12 45 0t45 0", "none") + p("M48 56h104l-14 126H62z", "none")
F["brincar"] = c(140, 130, 46, RED) + p("M96 130h88M140 84c-30 28-30 64 0 92M140 84c30 28 30 64 0 92", "none") + r(18, 122, 60, 60, 10, BLUE) + p("M30 122l18-50 18 50z", YELLOW) + c(48, 152, 13, W) + estrela(76, 46, 26)
F["banheiro"] = r(50, 22, 66, 66, 10, W) + r(66, 36, 34, 10, 5, GREY) + p("M40 98h126c0 36-22 54-52 58l6 28H68l4-34C50 138 40 120 40 98z", W) + e(103, 98, 66, 15, SKY) + c(160, 40, 6, BLUE) + c(176, 62, 5, BLUE)
F["dormir"] = r(14, 126, 172, 36, 12, BLUE) + limb("M24 164v18", BROWN, 8) + limb("M176 164v18", BROWN, 8) + r(18, 100, 60, 34, 16, W) + g(cabeca(100, 95, "fechados", "calma"), "translate(0 40) scale(.62)") + p("M88 112h74c14 0 24 10 24 24H88z", PURPLE) + p("M120 30h22l-22 24h22M156 62h16l-16 18h16", "none") + p("M62 18c-30 8-34 48-4 56-34 14-62-30-28-56 10-6 22-6 32 0z", YELLOW)
F["mamae"] = mulher()
F["papai"] = homem()

# ---------- pastas ----------
F["comidas"] = p("M132 46c8-22 26-28 40-22-4 18-20 28-40 22z", GREEN) + p("M100 62C66 34 24 58 30 108c6 46 36 78 70 66 34 12 64-20 70-66 6-50-36-74-70-46z", RED) + p("M100 62c0-18 4-30 14-40", "none") + p("M52 96c2-14 10-22 22-24", "none", f'style="stroke:{W}"')
F["brinquedos"] = c(100, 112, 62, TAN) + c(46, 52, 28, TAN) + c(154, 52, 28, TAN) + c(46, 52, 13, PINK) + c(154, 52, 13, PINK) + e(100, 134, 34, 28, W) + e(100, 122, 13, 9, K) + p("M100 132v14M86 148q14 12 28 0", "none") + dot(76, 96, 7) + dot(124, 96, 7)
F["sentimentos"] = coracao(100, 112, 2.9, PINK) + olhos(100, 94, 22, "felizes") + boca(100, 116, "sorriso")

# ---------- comidas ----------
F["agua"] = p("M52 40h96l-12 144H64z", W) + p("M58 90h84l-8 88H66z", SKY, 'style="stroke:none"') + p("M58 90q21 12 42 0t42 0", "none") + p("M52 40h96l-12 144H64z", "none") + p("M162 62c14 20 20 30 20 40a20 20 0 01-40 0c0-10 6-20 20-40z", BLUE)
F["suco"] = p("M52 56h96l-12 126H64z", W) + p("M57 86h86l-9 90H66z", ORANGE, 'style="stroke:none"') + p("M52 56h96l-12 126H64z", "none") + p("M112 100L140 16", "none", 'style="stroke-width:9"') + c(52, 52, 34, ORANGE) + c(52, 52, 24, YELLOW) + p("M52 28v48M28 52h48M35 35l34 34M69 35L35 69", "none", 'style="stroke-width:3"')
F["leite"] = p("M56 70l22-34h52l18 34v112H56z", W) + r(78, 18, 52, 18, 4, BLUE) + r(56, 104, 92, 52, 0, BLUE) + e(88, 128, 16, 13, W) + e(122, 134, 10, 8, W) + p("M56 70h92", "none")
F["banana"] = p("M150 26c22 42 14 100-26 132-30 24-70 28-94 10-6-6-2-14 8-16 34-4 56-20 74-46 14-22 24-48 22-76 0-8 12-12 16-4z", YELLOW) + p("M138 54c0 44-34 100-96 112", "none") + p("M134 26l2-16h14v16", BROWN)
F["maca"] = F["comidas"]  # maçã desenhada acima, antes da pasta ser recomposta
F["pao"] = p("M26 96C14 56 56 36 100 36s86 20 74 60c-2 8-10 12-14 14v62c0 6-4 10-10 10H50c-6 0-10-4-10-10v-62c-4-2-12-6-14-14z", TAN) + p("M54 98c0-26 22-36 46-36s46 10 46 36v68H54z", "#FBE3B4") + dot(82, 116, 5) + dot(118, 116, 5) + p("M86 134q14 12 28 0")
F["arroz"] = p("M18 98h164c0 52-36 86-82 86S18 150 18 98z", BLUE) + p("M30 98c0-34 28-54 52-50 14 2 22 14 22 50z", W) + p("M96 98c-4-34 16-54 40-52 22 2 36 22 34 52z", BROWN) + e(18 + 108, 72, 8, 6, "#6E3B1F") + e(150, 82, 8, 6, "#6E3B1F") + e(120, 90, 8, 6, "#6E3B1F") + p("M56 72l8 4M72 64l8-3M62 86l9-2", "none", 'style="stroke-width:4"') + p("M18 98h164", "none")
F["biscoito"] = c(100, 104, 76, TAN) + "".join(c(x, y, rr, BROWN) for x, y, rr in [(72, 76, 12), (122, 66, 10), (136, 112, 13), (92, 122, 11), (66, 142, 8), (116, 150, 9)])
F["pao-de-queijo"] = e(66, 132, 48, 42, TAN) + e(136, 134, 46, 40, TAN) + e(102, 82, 50, 44, YELLOW) + p("M78 64q10-12 24-10M44 118q8-10 20-10M116 120q10-10 22-6", "none", f'style="stroke:{W}"') + dot(88, 84, 5) + dot(118, 84, 5) + p("M90 98q13 11 26 0")
F["iogurte"] = p("M50 76h100l-14 104H64z", PINK) + r(42, 60, 116, 20, 8, W) + p("M100 60c-22-4-22-34 0-34 26 0 22 34 0 34z", RED) + p("M92 26q8-14 20-12", "none") + coracao(100, 128, 0.9, W)

F["comidas"] = g(F["banana"], "translate(66 4) scale(.66)") + g(F["maca"], "translate(2 38) scale(.68)") + g(F["pao-de-queijo"], "translate(74 98) scale(.54)")
F["lanche"] = F["comidas"]

# ---------- brinquedos ----------
F["bola"] = c(100, 104, 78, W) + p("M100 26c-40 20-60 48-64 112M100 26c40 20 60 48 64 112", "none") + p("M100 26c-34 4-62 28-74 56 0 24 4 42 10 56 4-64 24-92 64-112z", RED) + p("M100 26c34 4 62 28 74 56 0 24-4 42-10 56-4-64-24-92-64-112z", BLUE) + p("M36 138c34 24 94 24 128 0-14 26-38 44-64 44s-50-18-64-44z", YELLOW) + c(100, 28, 10, GREEN)
F["carrinho"] = p("M20 142v-30c0-10 6-14 14-16l18-4 22-36c4-6 10-8 16-8h44c8 0 14 4 18 10l20 36c10 2 14 8 14 16v32z", RED) + p("M80 66h30v30H62zM122 66h16l18 30h-34z", SKY) + c(58, 148, 24, K) + c(146, 148, 24, K) + c(58, 148, 9, GREY) + c(146, 148, 9, GREY) + c(176, 118, 7, YELLOW)
F["blocos"] = r(26, 114, 68, 68, 8, RED) + r(106, 114, 68, 68, 8, GREEN) + r(64, 42, 72, 72, 8, YELLOW) + estrela(100, 80, 22, W) + c(60, 148, 17, W) + p("M140 130l18 34h-36z", W)
F["dinossauro"] = p("M60 52l10-22 12 18 14-22 10 22 16-14 2 26z", ORANGE) + p("M34 180v-30C10 150 10 120 12 108c14 14 26 14 36 10 0-34 14-66 56-70 20-26 60-28 78-8 12 14 8 40-14 42h-26c10 14 12 30 10 46l-6 52h-28v-24H82v24z", GREEN) + e(98, 126, 30, 26, "#BDE3A8") + c(146, 46, 11, W) + dot(149, 46, 6) + p("M150 68h28", "none") + p("M138 108l20 10", "none")
F["bolhas"] = c(124, 66, 42, SKY) + c(160, 134, 26, SKY) + c(96, 140, 18, SKY) + c(64, 58, 15, SKY) + p("M104 52q8-14 22-14M150 126q6-8 14-8", "none", f'style="stroke:{W}"') + c(42, 108, 24, "none", f'style="stroke:{PURPLE};stroke-width:10"') + limb("M50 132l18 52", PURPLE, 8)
F["massinha"] = r(28, 96, 76, 84, 10, YELLOW) + e(66, 96, 38, 12, ORANGE) + c(66, 78, 26, RED) + p("M116 180c-6-40 4-68 30-68s40 26 34 68z", BLUE) + c(136, 142, 7, W) + c(162, 142, 7, W) + dot(137, 143, 3) + dot(161, 143, 3) + p("M138 160q11 10 22 0") + p("M136 114l-8-22M160 114l8-22", "none") + c(127, 88, 7, GREEN) + c(169, 88, 7, GREEN)
F["livro"] = p("M100 52C76 32 42 30 16 40v128c28-10 60-8 84 12 24-20 56-22 84-12V40c-26-10-60-8-84 12z", BLUE) + p("M100 58C80 42 52 40 28 46v106c26-6 52-2 72 14zM100 58c20-16 48-18 72-12v106c-26-6-52-2-72 14z", W) + estrela(64, 100, 24) + coracao(136, 102, 0.8) + p("M100 58v108", "none")
F["musica"] = curio(86, 118, 0.95, cantando=True) + nota(150, 34) + nota(26, 30, TEAL)

# ---------- animais (pacote de tema) ----------
def olho(x, y, rr=9):
    return c(x, y, rr, W) + dot(x + 2, y + 1, rr * 0.55)


F["cachorro"] = (
    e(40, 118, 20, 44, BROWN) + e(160, 118, 20, 44, BROWN) + e(100, 104, 60, 62, TAN)
    + e(100, 134, 34, 28, W) + olho(76, 92) + olho(124, 92)
    + p("M100 120h0", "none") + e(100, 122, 14, 10, K, 'stroke="none"') + p("M100 132v10M82 142q18 14 36 0", "none")
    + p("M92 146q8 22 16 0z", PINK)
)
F["gato"] = (
    p("M44 96L38 30L86 62z", ORANGE) + p("M156 96L162 30L114 62z", ORANGE)
    + p("M50 84L48 48L72 64z", PINK, 'stroke="none"') + p("M150 84L152 48L128 64z", PINK, 'stroke="none"')
    + e(100, 118, 62, 56, ORANGE) + p("M100 64v18M80 68l6 14M120 68l-6 14", "none", f'style="stroke:{BROWN}"')
    + olho(74, 108) + olho(126, 108) + p("M94 124h12l-6 9z", PINK)
    + p("M100 133q-10 12 -20 6M100 133q10 12 20 6", "none")
    + p("M30 118l30 6M30 138l30-4M170 118l-30 6M170 138l-30-4", "none")
)
F["passarinho"] = (
    p("M30 120L6 100L10 138z", BLUE) + e(98, 112, 66, 54, YELLOW) + e(84, 126, 36, 24, "#FFE7A0")
    + p("M60 100C80 70 120 84 118 120C96 122 74 118 60 100z", ORANGE) + c(140, 74, 32, YELLOW)
    + p("M166 66L192 76L168 86z", ORANGE) + olho(148, 68, 8) + p("M82 166v16M110 166v16M72 184h20M100 184h20", "none")
)
F["peixe"] = (
    p("M142 100L190 60V140z", ORANGE) + e(92, 100, 64, 46, BLUE) + p("M62 56C80 40 104 40 114 58", ORANGE)
    + p("M84 148C96 168 112 164 122 146z", ORANGE) + olho(60, 90, 10) + p("M44 108q-8 6 -4 14", "none")
    + p("M104 80q10 20 0 40M124 82q10 18 0 36", "none", 'style="stroke-width:4"')
)
F["vaca"] = (
    p("M52 62C36 34 30 22 40 14C58 22 66 40 70 56z", W) + p("M148 62C164 34 170 22 160 14C142 22 134 40 130 56z", W)
    + e(34, 92, 24, 14, W, 'transform="rotate(-20 34 92)"') + e(166, 92, 24, 14, W, 'transform="rotate(20 166 92)"')
    + e(100, 100, 60, 64, W) + p("M54 70C68 48 92 52 90 78C80 96 56 94 54 70z", K, 'stroke="none"')
    + e(100, 142, 44, 32, PINK) + e(84, 142, 8, 11, "#C9577A", 'stroke="none"') + e(116, 142, 8, 11, "#C9577A", 'stroke="none"')
    + olho(74, 94) + olho(126, 94)
)
F["cavalo"] = (
    p("M64 50L56 10L90 40z", BROWN) + p("M136 50L144 10L110 40z", BROWN)
    + p("M72 40C60 80 66 120 74 166C88 190 112 190 126 166C134 120 140 80 128 40z", BROWN)
    + p("M72 40C86 22 114 22 128 40C112 60 88 60 72 40z", "#3A2620")
    + e(100, 156, 36, 28, TAN) + e(88, 154, 6, 9, K, 'stroke="none"') + e(112, 154, 6, 9, K, 'stroke="none"')
    + p("M78 98h0", "none") + olho(80, 92, 8) + olho(120, 92, 8)
    + p("M58 70C40 100 44 140 56 166", "none", 'style="stroke-width:14"') + p("M58 70C40 100 44 140 56 166", "none", f'style="stroke:#3A2620;stroke-width:6"')
)
F["pato"] = (
    p("M20 124C30 176 140 190 172 138C184 118 168 100 150 102C140 80 112 86 96 100C70 98 30 100 20 124z", YELLOW)
    + p("M54 128C70 156 112 160 134 134C112 128 80 130 54 128z", ORANGE, 'stroke="none"') + c(146, 62, 34, YELLOW)
    + p("M168 56C190 54 198 66 190 76C180 82 168 80 164 72z", ORANGE) + olho(148, 54, 8)
    + p("M72 118C90 140 120 138 132 118C112 110 90 110 72 118z", "#F5B83A")
    + p("M10 186q20 -14 40 0t40 0t40 0t40 0", "none", f'style="stroke:{BLUE}"')
)
F["galinha"] = (
    p("M80 40q-8 -26 8 -26q6 -14 16 -2q14 -10 14 10q8 14 -8 28z", RED) + c(106, 62, 36, W)
    + p("M140 58L168 68L142 78z", YELLOW) + p("M128 78q6 22 -4 24q-14 -4 -4 -24z", RED) + olho(118, 54, 8)
    + p("M24 124C20 84 70 76 112 96C150 106 170 140 150 160C128 184 56 186 32 152z", W)
    + p("M44 112C68 100 100 112 110 140C84 156 52 150 44 112z", "#F4E3C6")
    + p("M86 176v14M116 174v16M74 192h24M104 192h24", "none")
)
F["porco"] = (
    p("M48 78L34 34L82 56z", PINK) + p("M152 78L166 34L118 56z", PINK) + e(100, 108, 66, 62, PINK)
    + e(100, 126, 34, 26, "#F5A3B8") + e(88, 126, 5, 8, K, 'stroke="none"') + e(112, 126, 5, 8, K, 'stroke="none"')
    + olho(70, 90) + olho(130, 90)
)
F["sapo"] = (
    e(100, 126, 82, 58, GREEN) + c(58, 70, 28, GREEN) + c(142, 70, 28, GREEN) + olho(58, 68, 15) + olho(142, 68, 15)
    + p("M42 132q58 44 116 0", "none") + e(76, 112, 4, 5, K, 'stroke="none"') + e(124, 112, 4, 5, K, 'stroke="none"')
    + p("M26 168q-14 12 0 20M174 168q14 12 0 20", "none")
)
F["borboleta"] = (
    p("M100 96C70 30 20 30 24 80C26 110 70 124 100 108z", PURPLE) + p("M100 96C130 30 180 30 176 80C174 110 130 124 100 108z", PURPLE)
    + p("M100 112C70 112 36 130 48 164C60 186 92 160 100 130z", ORANGE) + p("M100 112C130 112 164 130 152 164C140 186 108 160 100 130z", ORANGE)
    + c(58, 76, 11, W) + c(142, 76, 11, W) + c(62, 160, 8, YELLOW) + c(138, 160, 8, YELLOW)
    + e(100, 108, 10, 50, K) + p("M96 62C88 40 78 30 70 28M104 62C112 40 122 30 130 28", "none")
)
F["macaco"] = (
    c(32, 106, 24, TAN) + c(168, 106, 24, TAN) + c(32, 106, 11, PINK) + c(168, 106, 11, PINK)
    + e(100, 100, 62, 66, BROWN) + p("M56 94C56 62 84 62 100 82C116 62 144 62 144 94C144 120 126 138 100 138C74 138 56 120 56 94z", TAN)
    + olho(78, 96, 8) + olho(122, 96, 8) + e(100, 118, 7, 5, K, 'stroke="none"') + p("M78 130q22 18 44 0", "none")
)
F["animais"] = g(F["cachorro"], "translate(-2 6) scale(.56)") + g(F["gato"], "translate(92 4) scale(.58)") + g(F["passarinho"], "translate(36 92) scale(.58)")

# ---------- escola (pacote de tema) ----------
F["professora"] = mulher(100, 92) + c(80, 96, 15, "none") + c(120, 96, 15, "none") + p("M95 96h10", "none")
F["colega"] = g(cabeca(100, 95, pele=SKIN_D), "translate(-24 26) scale(.72)") + g(cabeca(100, 95, pele=SKIN_L), "translate(46 26) scale(.72)") + g(tronco(ORANGE, 100, 150), "translate(-26 24) scale(.7)") + g(tronco(GREEN, 100, 150), "translate(44 24) scale(.7)")
F["lapis"] = g(
    r(30, 84, 118, 32, 4, YELLOW) + p("M148 84L184 100L148 116z", TAN) + p("M170 94L184 100L170 106z", K, 'stroke="none"')
    + r(18, 84, 24, 32, 6, PINK) + r(40, 84, 12, 32, 0, GREY) + p("M60 92h70M60 108h70", "none", 'style="stroke-width:3"'),
    "rotate(-35 100 100)",
)
F["caderno"] = (
    r(40, 24, 124, 152, 12, BLUE) + r(56, 24, 108, 152, 8, W) + r(76, 44, 68, 34, 6, YELLOW)
    + p("M80 104h64M80 124h64M80 144h50", "none") + "".join(c(48, y, 8, GREY) for y in (46, 80, 114, 148))
)
F["mochila"] = (
    p("M74 56C74 28 126 28 126 56", "none")
    + r(40, 50, 120, 132, 34, RED) + r(60, 112, 80, 56, 14, ORANGE) + p("M60 132h80", "none") + c(100, 132, 6, YELLOW)
    + p("M40 100q-20 4 -20 30t20 30M160 100q20 4 20 30t-20 30", "none", f'style="stroke-width:10"')
)
F["tesoura"] = (
    p("M92 100L40 24C34 14 46 8 54 18L110 94z", GREY) + p("M108 100L160 24C166 14 154 8 146 18L90 94z", GREY)
    + c(66, 150, 26, W, f'style="stroke:{RED};stroke-width:12"') + c(134, 150, 26, W, f'style="stroke:{BLUE};stroke-width:12"')
    + p("M86 128L100 100L114 128", "none") + c(100, 98, 6, K)
)
F["cola"] = (
    p("M64 80h72l8 96c0 6-4 10-10 10H66c-6 0-10-4-10-10z", W) + r(76, 40, 48, 44, 8, ORANGE) + r(88, 18, 24, 26, 6, YELLOW)
    + r(62, 114, 76, 40, 6, BLUE) + c(100, 134, 8, W) + p("M106 182c8 -12 8 -22 0 -22", "none")
)
F["lousa"] = (
    r(14, 36, 172, 120, 8, TAN) + r(26, 48, 148, 96, 4, "#3C7A5A") + p("M44 80h56M44 104h82", "none", f'style="stroke:{W};stroke-width:5"')
    + estrela(144, 82, 14, YELLOW) + r(34, 156, 132, 12, 4, BROWN) + r(120, 142, 22, 10, 3, W)
)
F["desenhar"] = (
    r(20, 36, 130, 128, 8, W) + c(66, 92, 20, YELLOW) + p("M66 62v-10M66 132v10M36 92h-10M96 92h10", "none", f'style="stroke:{ORANGE};stroke-width:6"')
    + p("M30 150C60 120 90 160 124 128", "none", f'style="stroke:{GREEN};stroke-width:8"')
    + g(r(0, -12, 82, 24, 4, YELLOW) + p("M82 -12L108 0L82 12z", TAN) + p("M98 -4L108 0L98 4z", K, 'stroke="none"') + r(-12, -12, 18, 24, 6, PINK), "translate(100 150) rotate(-40)")
)

# ---------- mais coisas (pasta) ----------
F["mais-coisas"] = g(F["bola"], "translate(60 2) scale(.62)") + g(F["livro"], "translate(0 70) scale(.6)") + g(F["blocos"], "translate(92 80) scale(.56)")

# ---------- sentimentos ----------


def rosto_sent(bc, olho="abertos", cor_fundo=None, extra="", sob=""):
    fundo = c(100, 100, 94, cor_fundo, 'style="stroke:none"') if cor_fundo else ""
    return fundo + g(cabeca(100, 95, olho, bc, SKIN, extra) + sob, "translate(-6 -4) scale(1.06)")


F["feliz"] = rosto_sent("riso", "felizes", "#FFE9A6")
F["triste"] = rosto_sent("triste", "abertos", "#CFE3F8", p("M76 112c8 11 10 16 10 21a9 9 0 01-18 0c0-5 2-10 8-21z", BLUE), p("M70 84l20-8M130 84l-20-8"))
F["bravo"] = rosto_sent("triste", "abertos", "#F8CFC7", "", p("M68 74l24 12M132 74l-24 12", "none", 'style="stroke-width:7"'))
F["medo"] = rosto_sent("o", "abertos", "#E3D8F5", "", p("M70 78q10-10 20-4M130 78q-10-10-20-4") + c(81, 99, 11, "none") + c(119, 99, 11, "none"))
F["cansado"] = rosto_sent("o", "fechados", "#DDE1E8", "", p("M150 30h18l-18 20h18"))
F["calmo"] = rosto_sent("calma", "fechados", "#CDEBD9")
F["dor"] = rosto_sent("triste", "fechados", "#F8CFC7", r(112, 62, 40, 18, 9, TAN, 'transform="rotate(-24 132 71)"'), p("M30 54l14 10M24 80h18M170 54l-14 10"))

# ---------- rotina ----------
F["acordar"] = "".join(p(f"M{100 + 62 * math.cos(math.radians(a)):.0f} {118 - 62 * math.sin(math.radians(a)):.0f}L{100 + 84 * math.cos(math.radians(a)):.0f} {118 - 84 * math.sin(math.radians(a)):.0f}", "none", f'style="stroke:{ORANGE};stroke-width:10"') for a in (20, 55, 90, 125, 160)) + c(100, 124, 50, YELLOW) + olhos(100, 116, 17, "felizes") + boca(100, 134, "sorriso") + p("M12 150h176v32H12z", GREEN)
F["escovar"] = g(r(-82, -9, 164, 18, 9, BLUE) + r(34, -34, 46, 28, 6, W) + p("M45 -34v24M57 -34v24M69 -34v24", "none", 'style="stroke-width:3"') + p("M30 -36c4-22 22-14 24-18 12-8 22 4 18 8 16-4 18 12 10 14z", SKY), "translate(98 112) rotate(-18)") + estrela(40, 52, 18) + estrela(164, 160, 14)
F["roupa"] = p("M68 28L24 52 8 96l32 14 10-18v90h100V92l10 18 32-14-16-44-44-24c-4 16-18 26-32 26S72 44 68 28z", TEAL) + estrela(100, 116, 30)
F["escola"] = p("M100 18l84 56H16z", RED) + r(30, 74, 140, 108, 4, YELLOW) + r(80, 122, 40, 60, 4, BROWN) + r(44, 92, 30, 28, 4, SKY) + r(126, 92, 30, 28, 4, SKY) + c(100, 52, 13, W) + p("M100 45v7h7", "none", 'style="stroke-width:3"')
F["parque"] = r(48, 100, 18, 82, 6, BROWN) + c(56, 66, 46, GREEN) + p("M104 182l22-120h14l-14 120", BLUE) + p("M126 62h14c14 40 20 96 52 100v20c-40 0-52-52-66-120z", YELLOW) + p("M106 160h18M110 136h19M115 112h18", "none") + c(168, 36, 20, ORANGE)
F["banho"] = c(52, 38, 14, GREY) + p("M52 52v10M36 66l-6 14M52 68v16M68 66l6 14", "none", f'style="stroke:{BLUE}"') + g(cabeca(100, 95, "felizes", "riso"), "translate(54 24) scale(.66)") + "".join(c(x, y, rr, W) for x, y, rr in [(52, 112, 17), (78, 106, 21), (156, 110, 19), (176, 118, 13), (130, 116, 14)]) + p("M12 118h176v14c0 26-20 40-44 40H56c-24 0-44-14-44-40z", SKY) + limb("M46 174l-6 12", GREY, 8) + limb("M154 174l6 12", GREY, 8)

# ---------- calma ----------
F["respirar"] = tronco(TEAL, 92, 150) + cabeca(92, 82, "fechados", "o") + p("M156 96q22-6 30 4M158 120q20 0 30 12M154 72q16-16 32-10", "none", f'style="stroke:{BLUE};stroke-width:8"')
F["abraco"] = g(mulher(), "translate(2 -2) scale(.82)") + g(cabeca(100, 95, "felizes", "sorriso"), "translate(70 66) scale(.64)") + limb("M62 160C80 200 150 198 176 150", SKIN, 18) + coracao(168, 44, 0.9)
F["fone"] = tronco(PURPLE, 100, 150) + cabeca(100, 92, "fechados", "calma") + p("M38 100C30 8 170 8 162 100", "none", f'style="stroke:{K};stroke-width:20"') + p("M38 100C30 8 170 8 162 100", "none", f'style="stroke:{ORANGE};stroke-width:10"') + r(22, 82, 34, 56, 16, ORANGE) + r(144, 82, 34, 56, 16, ORANGE)
F["cantinho"] = p("M100 20L18 182h164z", TEAL) + p("M100 62l-40 120h80z", "#FFE9A6") + p("M100 20V8M100 20l-12-16M100 20l12-16", "none") + e(100, 172, 32, 12, PINK) + estrela(100, 126, 17)

# ---------- ações de interface ----------
F["casa"] = p("M100 22L18 94h22v86h46v-50h28v50h46V94h22z", ORANGE)
F["falar"] = p("M28 76h36l48-42v132l-48-42H28z", W) + p("M134 72q22 28 0 56M154 50q42 50 0 100", "none", 'style="stroke-width:11"')

# ---------- mascote ----------
F["curio"] = curio(104, 100, 1.1)
F["curio-cantando"] = curio(86, 112, 1.0, cantando=True) + nota(152, 30)
F["curio-calmo"] = curio(104, 100, 1.1, olho="fechados")


def main():
    for nome, corpo in F.items():
        (AQUI / f"{nome}.svg").write_text(svg(corpo), encoding="utf-8")
    cel = "".join(f'<figure><img src="{n}.svg"><figcaption>{n}</figcaption></figure>' for n in F)
    (AQUI / "folha.html").write_text(
        "<!doctype html><meta charset=utf-8><title>Ilustrações Curió</title>"
        "<style>body{margin:12px;background:#fff;font:12px sans-serif;display:grid;grid-template-columns:repeat(8,1fr);gap:8px}"
        "figure{margin:0;text-align:center;border:1px solid #ddd;border-radius:10px;padding:6px}img{width:100%}</style>" + cel,
        encoding="utf-8",
    )
    print(len(F), "figuras")


if __name__ == "__main__":
    main()
