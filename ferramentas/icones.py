"""Fatia as folhas da Capi e dos ícones (grades sobre fundo magenta) em imagens/capi e imagens/icones.

Uso, na pasta do projeto: python ferramentas/icones.py
Requer as bibliotecas Pillow e NumPy.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

import quadros
from figuras import partes
from quadros import caixa, recortar

# Limites mais altos que os dos vídeos, para as pedras rosadas da coroa continuarem opacas.
quadros.OPACO, quadros.VAZIO = 140, 220

raiz = Path(__file__).resolve().parent.parent
originais = raiz / 'imagens' / 'originais'

CAPI = ['normal', 'piscando', 'feliz', 'triste', 'comemorando', 'acenando', 'falando', 'pensando', 'lendo']
TEMAS = ['geral', 'pokemon', 'investimentos', 'saude', 'etiqueta', 'viagens', 'culinaria', 'filmes', 'esportes',
         'trabalho', 'tecnologia', 'musica', 'natureza']
ICONES = {
    'folha-menu.png': ['casa', 'celeiro', 'haltere', 'trofeu', 'alvo', 'carrinho', 'paleta', 'perfil',
                       'chama', 'moeda', 'coracao', 'raio', 'estrela', 'coroa', 'cadeado', 'bau'],
    'folha-temas.png': ['tema-' + t for t in TEMAS] + ['bau-aberto', 'livro', 'medalha'],
}
LADO_ICONE, UTIL_ICONE = 128, 124
LADO_CAPI = 320


def abrir(arquivo):
    return np.array(Image.open(originais / arquivo).convert('RGB'))


def gravar(imagem, destino):
    destino.parent.mkdir(exist_ok=True)
    imagem.convert('RGBA').save(destino, 'WEBP', quality=90, method=6)
    return destino.stat().st_size


def icones():
    total = 0
    for arquivo, nomes in ICONES.items():
        folha = abrir(arquivo)
        celula = folha.shape[0] / 4
        for n, nome in enumerate(nomes):
            x, y = round((n % 4) * celula), round((n // 4) * celula)
            desenho = recortar(folha[y:round(y + celula), x:round(x + celula)])
            x0, y0, x1, y1 = caixa(desenho)
            recorte = Image.fromarray(desenho).crop((max(0, x0 - 2), max(0, y0 - 2), x1 + 2, y1 + 2))
            escala = UTIL_ICONE / max(recorte.size)
            recorte = recorte.convert('RGBa').resize(tuple(round(v * escala) for v in recorte.size), Image.LANCZOS).convert('RGBA')
            quadro = Image.new('RGBA', (LADO_ICONE, LADO_ICONE))
            quadro.paste(recorte, ((LADO_ICONE - recorte.width) // 2, (LADO_ICONE - recorte.height) // 2))
            total += gravar(quadro, raiz / 'imagens' / 'icones' / (nome + '.webp'))
    return total


def capi():
    folha = abrir('folha-capi.png')
    celula = folha.shape[0] / 3
    total = 0
    for n, nome in enumerate(CAPI):
        x, y = round((n % 3) * celula), round((n // 3) * celula)
        desenho = recortar(folha[y:round(y + celula), x:round(x + celula)])
        # Só a maior região: saem a sombra do salto e sobras das células vizinhas.
        regiao = partes(desenho[..., 3] > 128)[0][:desenho.shape[0], :desenho.shape[1]]
        larga = np.array(Image.fromarray(regiao).filter(ImageFilter.MaxFilter(7)))
        desenho[..., 3] = np.where(larga, desenho[..., 3], 0)
        x0, y0, x1, y1 = caixa(desenho)
        # O centro é medido nos pés, para o braço levantado não deslocar o corpo.
        pes = np.nonzero(desenho[y1 - (y1 - y0) // 10:y1, :, 3] > 128)[1]
        centro = (pes.min() + pes.max()) / 2
        # Todas as poses na mesma escala e apoiadas na base; no salto, os pés ficam acima do chão.
        base = round(celula) - (24 if nome == 'comemorando' else 6)
        quadro = Image.new('RGBA', (round(celula), round(celula)))
        recorte = Image.fromarray(desenho).crop((x0, y0, x1, y1))
        quadro.paste(recorte, (round(celula / 2 - (centro - x0)), base - recorte.height))
        quadro = quadro.convert('RGBa').resize((LADO_CAPI, LADO_CAPI), Image.LANCZOS)
        total += gravar(quadro, raiz / 'imagens' / 'capi' / (nome + '.webp'))
    return total


if __name__ == '__main__':
    print('ícones:', icones(), 'bytes | capi:', capi(), 'bytes')
