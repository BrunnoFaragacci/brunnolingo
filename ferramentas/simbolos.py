"""Fatia as folhas de símbolos (grades 4 x 4 sobre fundo magenta), que substituem os emojis do site, em
imagens/simbolos. Ver js/simbolos.js, que associa cada emoji a uma figura.

Uso, na pasta do projeto: python ferramentas/simbolos.py
Requer as bibliotecas Pillow e NumPy.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

import quadros
from figuras import partes
from quadros import caixa, recortar

raiz = Path(__file__).resolve().parent.parent
originais = raiz / 'imagens' / 'originais'
saida = raiz / 'imagens' / 'simbolos'

# folha-simbolos-N.png: nomes na ordem de leitura. None: figura não aproveitada.
FOLHAS = {
    1: ['agua', 'fogo', 'sombra', 'terra', 'raio', 'neutro', 'gelo', 'clones',
        'pedras', 'investida', 'descarga', 'rolamento', 'redemoinho', 'escavar', 'lancachamas', 'salto'],
    2: ['turbilhao', 'orbes', 'drenar', 'esfera', 'psiquico', 'telecinese', 'tempestade', 'tronco',
        'espirito', 'grito', None, 'reflexo', 'flechas', 'veneno', 'barril', 'anzol'],
    3: ['feixe', 'canhao', 'couraca', 'manto', 'disparada', 'machado', 'porquinho', 'sopro',
        'nevasca', 'trovoada', 'meteoros', 'batalha', 'treino', 'martelo', 'cesta', 'mapa'],
    4: ['moita', 'fusao', 'mochila', 'certo', 'robo', 'amigos', 'pata', 'corrida',
        'festa', 'castelo', 'corrente', 'delicia', 'ver', 'mover', 'lixeira', 'guindaste'],
    5: ['bronze', 'prata', 'ouro', None, 'diamante', 'raposa', 'corvo', 'lobo',
        'dragao', 'presente', 'vila', 'tornado', 'sino', None, None, None],
}
LADO, UTIL = 128, 124


def gravar(desenho, nome):
    x0, y0, x1, y1 = caixa(desenho)
    recorte = Image.fromarray(desenho).crop((max(0, x0 - 2), max(0, y0 - 2), x1 + 2, y1 + 2))
    escala = UTIL / max(recorte.size)
    recorte = recorte.convert('RGBa').resize(tuple(max(1, round(v * escala)) for v in recorte.size), Image.LANCZOS).convert('RGBA')
    quadro = Image.new('RGBA', (LADO, LADO))
    quadro.paste(recorte, ((LADO - recorte.width) // 2, (LADO - recorte.height) // 2))
    quadro.save(saida / (nome + '.webp'), 'WEBP', quality=90, method=6)
    return (saida / (nome + '.webp')).stat().st_size


def montar():
    saida.mkdir(exist_ok=True)
    total = 0
    for numero, nomes in FOLHAS.items():
        folha = np.array(Image.open(originais / ('folha-simbolos-%d.png' % numero)).convert('RGB'))
        # O tom do fundo varia de uma folha para outra: os limites são medidos na margem.
        margem = folha[:8].astype(np.int32)
        fundo = np.median(np.minimum(margem[..., 0], margem[..., 2]) - margem[..., 1])
        quadros.OPACO, quadros.VAZIO = int(fundo * .62), int(fundo * .9)
        recortada = recortar(folha)
        celula = folha.shape[0] / 4
        # Cada região vai para a célula em que está o seu centro, mesmo que ultrapasse a divisão.
        mascaras = [np.zeros(folha.shape[:2], bool) for _ in nomes]
        for regiao in partes(recortada[..., 3] > 128):
            regiao = regiao[:folha.shape[0], :folha.shape[1]]
            ys, xs = np.nonzero(regiao)
            if len(ys) < 60:
                continue
            mascaras[min(3, int(ys.mean() // celula)) * 4 + min(3, int(xs.mean() // celula))] |= regiao
        for nome, mascara in zip(nomes, mascaras):
            if not nome:
                continue
            # A borda suave fica em volta da região, por isso a máscara é alargada.
            larga = np.array(Image.fromarray(mascara).filter(ImageFilter.MaxFilter(7)))
            desenho = recortada.copy()
            desenho[..., 3] = np.where(larga, desenho[..., 3], 0)
            total += gravar(desenho, nome)
    # A insígnia de platina gerada parecia trazer uma letra: usa-se a medalha de prata em tom azulado.
    prata = np.array(Image.open(saida / 'prata.webp').convert('RGBA')).astype(np.float32)
    prata[..., :3] = np.clip(prata[..., :3] * np.array([.68, 1.04, 1.12]), 0, 255)
    Image.fromarray(prata.astype(np.uint8)).save(saida / 'platina.webp', 'WEBP', quality=90, method=6)
    print(len(list(saida.glob('*.webp'))), 'símbolos,', total, 'bytes')


if __name__ == '__main__':
    montar()
