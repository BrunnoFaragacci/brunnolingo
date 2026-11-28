"""Coloca no cão agachado de imagens/originais/cao-1-poses.jpg o capacete da pose do salto.

O gerador de imagens omitiu o capacete em uma das quatro poses. Este ajuste copia o capacete
da pose 4, girado e ampliado para acompanhar a cabeça, e grava cao-1-poses-ajustada.png.

Uso, na pasta do projeto: python ferramentas/capacete.py
Requer as bibliotecas Pillow e NumPy.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

raiz = Path(__file__).resolve().parent.parent / 'imagens' / 'originais'
imagem = Image.open(raiz / 'cao-1-poses.jpg').convert('RGB')
MEIO = imagem.height // 2          # as coordenadas abaixo são da metade inferior
FUNDO = imagem.getpixel((20, MEIO + 20))

# Contorno do capacete com pluma e orelhas, na ampliação de 3 vezes a partir de (1550, 40).
CONTORNO = [(60, 298), (175, 238), (170, 228), (335, 148), (335, 130), (440, 92), (560, 68), (605, 72), (625, 102),
            (765, 125), (835, 228), (855, 300), (848, 350), (870, 340), (930, 190), (972, 194), (996, 300), (1000, 400),
            (1060, 448), (1105, 540), (1122, 585), (1095, 592), (1020, 548), (920, 566), (830, 604), (750, 655),
            (700, 705), (688, 735), (680, 800), (682, 885), (702, 962), (680, 978), (636, 954), (550, 906),
            (470, 828), (410, 762), (376, 718), (390, 698), (434, 680), (452, 636), (474, 558), (508, 486),
            (508, 420), (515, 340), (530, 308), (440, 318), (385, 404), (362, 398), (372, 358), (300, 398),
            (228, 400), (222, 376), (250, 368), (148, 356), (86, 330)]
OLHO_DE, FOCINHO_DE = np.array([1865, 264]), np.array([1983, 298])     # pose do salto
OLHO_PARA, FOCINHO_PARA = np.array([850, 385]), np.array([972, 428])   # pose agachada
# Orelhas da pose agachada, apagadas antes de colar o capacete.
ORELHAS = [(600, 255), (905, 255), (905, 326), (866, 318), (800, 312), (742, 324), (702, 344), (662, 382), (645, 372), (600, 362)]

mascara = Image.new('L', imagem.size, 0)
ImageDraw.Draw(mascara).polygon([(1550 + x / 3, MEIO + 40 + y / 3) for x, y in CONTORNO], fill=255)
pontos = np.array(imagem).astype(int)
fundo = (pontos[..., 0] > 190) & (pontos[..., 1] < 100) & (pontos[..., 2] > 190)
mascara = Image.fromarray(np.where(fundo, 0, np.array(mascara)).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))

a, b = FOCINHO_DE - OLHO_DE, FOCINHO_PARA - OLHO_PARA
escala = np.hypot(*b) / np.hypot(*a)
angulo = np.arctan2(b[1], b[0]) - np.arctan2(a[1], a[0])
de = OLHO_DE + (0, MEIO)
para = OLHO_PARA + (0, MEIO)
# Pillow pede a transformação inversa: do ponto de destino para o ponto de origem.
c, s = np.cos(angulo) / escala, np.sin(angulo) / escala
matriz = (c, s, de[0] - c * para[0] - s * para[1], -s, c, de[1] + s * para[0] - c * para[1])
colar = lambda img: img.transform(imagem.size, Image.AFFINE, matriz, Image.BICUBIC)

saida = imagem.copy()
ImageDraw.Draw(saida).polygon([(x, MEIO + y) for x, y in ORELHAS], fill=FUNDO)
saida.paste(colar(imagem), (0, 0), colar(mascara))
saida.save(raiz / 'cao-1-poses-ajustada.png')
print('escala', round(float(escala), 3), 'giro', round(float(np.degrees(angulo)), 1))
