"""Transforma vídeos de fundo magenta em folhas de animação (imagens/<nome>-anim.webp)
e grava as medidas em js/animacoes.js.

Uso, na pasta do projeto: python ferramentas/quadros.py
Requer as bibliotecas Pillow e NumPy e o programa ffmpeg.
Os vídeos ficam em imagens/originais (fora do Git). Os trechos abaixo são em segundos.
"""
import json
import re
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

VIDEOS = {
    'galo': {'arquivo': 'galo.mkv', 'andar': (5.4, 9.7), 'golpe': (10.2, 11.15)},
    'cabra': {'arquivo': 'cabra.mkv', 'andar': (4.5, 8.9), 'golpe': (9.75, 10.65)},
}
CORPO = 180                 # maior lado do personagem na folha, em pontos
QUADROS_ANDAR, QUADROS_GOLPE = 16, 12
OPACO, VAZIO = 60, 140      # intensidade de magenta (ver recortar.py)
FPS = 30

raiz = Path(__file__).resolve().parent.parent


def ler(caminho, inicio, fim):
    # O ffmpeg descreve o vídeo na saída de erro; dali vêm as dimensões.
    texto = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(caminho)], capture_output=True, text=True, errors='replace').stderr
    largura, altura = map(int, re.search(r'Video:.*?, (\d{2,5})x(\d{2,5})', texto).groups())
    bruto = subprocess.run(
        ['ffmpeg', '-v', 'error', '-ss', str(inicio), '-t', str(fim - inicio), '-i', str(caminho),
         '-vf', 'fps=%d' % FPS, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(bruto, np.uint8).reshape(-1, altura, largura, 3)


def recortar(quadro):
    """Troca o fundo magenta por transparência e retira o reflexo das bordas."""
    r, g, b = (quadro[..., i].astype(np.int32) for i in range(3))
    magenta = np.maximum(np.minimum(r, b) - g, 0)
    alfa = np.clip((VAZIO - magenta) * 255 // (VAZIO - OPACO), 0, 255).astype(np.uint8)
    borda = np.array(Image.fromarray(alfa).filter(ImageFilter.MinFilter(7))) < 250
    r = np.where(borda, r - magenta, r)
    b = np.where(borda, b - magenta, b)
    return np.dstack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255), alfa]).astype(np.uint8)


def caixa(imagem):
    ys, xs = np.nonzero(imagem[..., 3] > 128)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def unir(caixas):
    c = np.array(caixas)
    return c[:, 0].min(), c[:, 1].min(), c[:, 2].max(), c[:, 3].max()


def achar_ciclo(quadros):
    """Escolhe o trecho com mais movimento cujo fim se parece com o começo, para repetir sem solavanco."""
    pequenos = quadros[:, ::4, ::4].astype(np.int16)
    melhor = None
    for tamanho in range(24, 64):
        for i in range(len(pequenos) - tamanho - 2):
            emenda = sum(np.abs(pequenos[i + k] - pequenos[i + tamanho + k]).mean() for k in range(3)) / 3
            amplitude = max(np.abs(pequenos[i + k] - pequenos[i]).mean() for k in range(4, tamanho, 3))
            nota = emenda / amplitude
            if melhor is None or nota < melhor[0]:
                melhor = (nota, i, tamanho)
    return melhor


def montar():
    medidas = {}
    for nome, v in VIDEOS.items():
        origem = raiz / 'imagens' / 'originais' / v['arquivo']
        caminhada = ler(origem, *v['andar'])
        custo, inicio, tamanho = achar_ciclo(caminhada)
        andar = [recortar(caminhada[inicio + round(k * tamanho / QUADROS_ANDAR)]) for k in range(QUADROS_ANDAR)]
        base = unir([caixa(q) for q in andar])
        largura_base = base[2] - base[0]

        ataque = [recortar(q) for q in ler(origem, *v['golpe'])]
        # O risco de velocidade, muito além do corpo, é aparado.
        limite = base[2] + largura_base // 4
        for q in ataque:
            q[:, limite:, 3] = 0
        golpe = [ataque[round(k * (len(ataque) - 1) / (QUADROS_GOLPE - 1))] for k in range(QUADROS_GOLPE)]

        x0, y0, x1, y1 = unir([base] + [caixa(q) for q in golpe])
        x0, y0, x1, y1 = x0 - 4, max(0, y0 - 4), x1 + 4, y1 + 4
        escala = CORPO / max(largura_base, base[3] - base[1])
        w, h = round((x1 - x0) * escala), round((y1 - y0) * escala)
        folha = Image.new('RGBA', (w * (QUADROS_ANDAR + QUADROS_GOLPE), h))
        for n, q in enumerate(andar + golpe):
            recorte = Image.fromarray(q).crop((x0, y0, x1, y1)).convert('RGBa')
            folha.paste(recorte.resize((w, h), Image.LANCZOS).convert('RGBA'), (n * w, 0))
        destino = raiz / 'imagens' / (nome + '-anim.webp')
        folha.save(destino, 'WEBP', quality=86, method=6)
        medidas[nome] = {
            'l': w, 'a': h, 'andar': QUADROS_ANDAR, 'golpe': QUADROS_GOLPE, 'ciclo': round(tamanho * 1000 / FPS),
            # Centro e pés do personagem dentro de cada quadro, e o tamanho do corpo.
            'x': round(((base[0] + base[2]) / 2 - x0) * escala), 'y': round((base[3] - y0) * escala), 'corpo': CORPO,
        }
        print(nome, 'ciclo de', tamanho, 'quadros, diferença', round(float(custo), 2), '| quadros no golpe', len(ataque),
              '| folha', folha.size, destino.stat().st_size, 'bytes')

    (raiz / 'js' / 'animacoes.js').write_text(
        '/* Gerado por ferramentas/quadros.py: não editar à mão. */\nwindow.ANIMACOES = ' + json.dumps(medidas) + ';\n', encoding='utf-8')


if __name__ == '__main__':
    montar()
