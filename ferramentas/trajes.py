"""Fatia as folhas dos conjuntos da loja (grades 2 x 2 sobre fundo magenta) em imagens/trajes.

Uso, na pasta do projeto: python ferramentas/trajes.py
Requer as bibliotecas Pillow e NumPy.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import quadros
from figuras import partes
from quadros import caixa, recortar

raiz = Path(__file__).resolve().parent.parent
originais = raiz / 'imagens' / 'originais'

# Ordem das figuras nas folhas trajes-<tipo>-1.png a 5, da esquerda para a direita e de cima para baixo.
# None marca a figura que sobrou na última folha.
ORDEM = ['teias', 'noite', 'ferro', 'encanador', 'reino', 'magia', 'ninja', 'guerreiro', 'pirata', 'estelar',
         'sombrio', 'gelo', 'lunar', 'gala', 'sombria', 'desafio', 'rosa', 'explorador', 'plantao', None]
TIPOS = ['capivara', 'pessoa']
LARGURA, ALTURA = 360, 420      # três vezes o quadro do personagem (120 x 140)
UTIL = (344, 396)
BASE = 410
MARGEM = 8                      # descarta as divisórias claras que o gerador desenha entre as células


def retocar(folha, arquivo):
    """Retira os emblemas que imitam marcas, desenhados pelo gerador em duas figuras."""
    if arquivo == 'trajes-pessoa-1.png':
        # Peito do vigilante: o contorno do emblema é coberto com o cinza do traje.
        pontos = [(160, 305), (240, 232), (285, 213), (330, 244), (360, 246), (375, 203), (398, 232), (420, 203),
                  (434, 246), (480, 244), (525, 213), (575, 236), (645, 305), (636, 326), (562, 332), (528, 372),
                  (470, 358), (438, 368), (400, 422), (362, 368), (320, 358), (272, 372), (236, 332), (162, 322)]
        mascara = Image.new('L', (folha.shape[1] * 4, folha.shape[0] * 4))
        ImageDraw.Draw(mascara).polygon([((702 + x / 6) * 4, (240 + y / 6) * 4) for x, y in pontos], fill=255)
        peso = np.array(mascara.resize(folha.shape[1::-1], Image.LANCZOS))[..., None] / 255
        cor = np.median(folha[301:308, 742:752].reshape(-1, 3), axis=0)
        folha = (folha * (1 - peso) + cor * peso).astype(np.uint8)
    if arquivo == 'trajes-pessoa-2.png':
        # Placa da faixa do ninja: cada linha é refeita entre os dois lados do desenho.
        folha = folha.copy()
        x0, x1 = 239, 273
        for y in range(620, 646):
            mistura = np.linspace(0, 1, x1 - x0)[:, None]
            folha[y, x0:x1] = (folha[y, x0 - 1] * (1 - mistura) + folha[y, x1] * mistura).astype(np.uint8)
    return folha


def figura(celula):
    # O tom do fundo muda de uma célula para outra; os limites do recorte acompanham a borda de cada uma.
    r, g, b = (celula[..., i].astype(np.int32) for i in range(3))
    magenta = np.maximum(np.minimum(r, b) - g, 0)
    borda = np.concatenate([magenta[:6].ravel(), magenta[-6:].ravel(), magenta[:, :6].ravel(), magenta[:, -6:].ravel()])
    quadros.VAZIO = int(np.percentile(borda, 2)) - 12
    quadros.OPACO = quadros.VAZIO - 60
    desenho = recortar(celula)
    # Sombra no chão: magenta escurecido na faixa dos pés.
    _, topo, _, fundo = caixa(desenho)
    base = np.minimum(r, b)
    sombra = (base >= 40) & (magenta * 100 >= base * 55)
    sombra[:fundo - (fundo - topo) // 8] = False
    desenho[..., 3] = np.where(sombra, 0, desenho[..., 3])
    # Só a maior região: saem as sobras das células vizinhas.
    regiao = partes(desenho[..., 3] > 128)[0][:desenho.shape[0], :desenho.shape[1]]
    larga = np.array(Image.fromarray(regiao).filter(ImageFilter.MaxFilter(7)))
    desenho[..., 3] = np.where(larga, desenho[..., 3], 0)
    x0, y0, x1, y1 = caixa(desenho)
    recorte = Image.fromarray(desenho).crop((x0, y0, x1, y1))
    escala = min(UTIL[0] / recorte.width, UTIL[1] / recorte.height)
    recorte = recorte.convert('RGBa').resize((round(recorte.width * escala), round(recorte.height * escala)), Image.LANCZOS)
    quadro = Image.new('RGBA', (LARGURA, ALTURA))
    quadro.paste(recorte.convert('RGBA'), ((LARGURA - recorte.width) // 2, BASE - recorte.height))
    return quadro


def montar():
    destino = raiz / 'imagens' / 'trajes'
    destino.mkdir(exist_ok=True)
    total = 0
    for tipo in TIPOS:
        for n, nome in enumerate(ORDEM):
            if nome is None:
                continue
            origem = 'trajes-%s-%d.png' % (tipo, n // 4 + 1)
            folha = retocar(np.array(Image.open(originais / origem).convert('RGB')), origem)
            lado = folha.shape[0] // 2
            x, y = (n % 2) * lado, (n // 2 % 2) * lado
            arquivo = destino / ('%s-%s.webp' % (tipo, nome))
            figura(folha[y + MARGEM:y + lado - MARGEM, x + MARGEM:x + lado - MARGEM]).save(arquivo, 'WEBP', quality=86, method=6)
            total += arquivo.stat().st_size
    return total


if __name__ == '__main__':
    print('trajes:', montar(), 'bytes')
