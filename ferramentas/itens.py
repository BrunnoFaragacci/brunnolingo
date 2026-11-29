"""Fatia a folha dos itens (grade 4 x 4 sobre fundo magenta) em imagens/itens.

Uso, na pasta do projeto: python ferramentas/itens.py
Requer as bibliotecas Pillow e NumPy.
"""
from pathlib import Path

import numpy as np
from PIL import Image

from quadros import caixa, recortar

# Na ordem de leitura da folha; a última figura é o baú.
NOMES = ['garra', 'esporao', 'lamina', 'martelo', 'espada', 'colete', 'escudo', 'peitoral',
         'cristal', 'dragao', 'sino', 'trevo', 'anel', 'orbe', 'coroa', 'bau']
LADO = 160

raiz = Path(__file__).resolve().parent.parent


def montar():
    folha = Image.open(raiz / 'imagens' / 'originais' / 'folha-itens.png').convert('RGB')
    pontos = recortar(np.asarray(folha))
    destino = raiz / 'imagens' / 'itens'
    destino.mkdir(exist_ok=True)
    altura, largura = pontos.shape[:2]
    for n, nome in enumerate(NOMES):
        x, y = n % 4, n // 4
        celula = pontos[y * altura // 4:(y + 1) * altura // 4, x * largura // 4:(x + 1) * largura // 4]
        x0, y0, x1, y1 = caixa(celula)
        figura = Image.fromarray(celula[y0:y1, x0:x1]).convert('RGBa')
        maior = max(figura.size)
        quadro = Image.new('RGBa', (maior, maior))
        quadro.paste(figura, ((maior - figura.width) // 2, (maior - figura.height) // 2))
        quadro.resize((LADO, LADO), Image.LANCZOS).convert('RGBA').save(destino / (nome + '.webp'), 'WEBP', quality=88, method=6)
    print('ok', len(NOMES), 'figuras')


if __name__ == '__main__':
    montar()
