"""Remove o fundo magenta das imagens de imagens/originais e grava os sprites em imagens/.

Uso, na pasta do projeto: python ferramentas/recortar.py
Requer a biblioteca Pillow.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

TAMANHO = 256
MARGEM = 4
# Intensidade de magenta (menor entre vermelho e azul, menos o verde):
# abaixo de OPACO o ponto é do personagem; acima de VAZIO é fundo.
OPACO, VAZIO = 60, 150

raiz = Path(__file__).resolve().parent.parent / 'imagens'


def recortar(origem):
    r, g, b = Image.open(origem).convert('RGB').split()
    magenta = ImageChops.subtract(ImageChops.darker(r, b), g)
    alfa = magenta.point(lambda m: max(0, min(255, round(255 * (VAZIO - m) / (VAZIO - OPACO)))))
    # Nas bordas, retira o reflexo magenta deixado pelo fundo.
    borda = alfa.filter(ImageFilter.MinFilter(7)).point(lambda a: 255 if a < 250 else 0)
    r = Image.composite(ImageChops.subtract(r, magenta), r, borda)
    b = Image.composite(ImageChops.subtract(b, magenta), b, borda)
    imagem = Image.merge('RGBA', (r, g, b, alfa))

    imagem = imagem.crop(alfa.point(lambda a: 255 if a > 24 else 0).getbbox())
    util = TAMANHO - 2 * MARGEM
    escala = util / max(imagem.size)
    largura, altura = (max(1, round(v * escala)) for v in imagem.size)
    imagem = imagem.convert('RGBa').resize((largura, altura), Image.LANCZOS).convert('RGBA')
    # Centralizado na largura e apoiado na base, para os pés tocarem o chão.
    quadro = Image.new('RGBA', (TAMANHO, TAMANHO))
    quadro.paste(imagem, ((TAMANHO - largura) // 2, TAMANHO - MARGEM - altura))
    destino = raiz / (origem.stem + '.webp')
    quadro.save(destino, 'WEBP', quality=90, method=6)
    print(destino.name, largura, 'x', altura, destino.stat().st_size, 'bytes')


for arquivo in sorted((raiz / 'originais').glob('*.[jp][pn]g')):
    recortar(arquivo)
