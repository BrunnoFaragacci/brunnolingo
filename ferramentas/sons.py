# -*- coding: utf-8 -*-
"""Gera a pasta sons/ a partir das gravações do Gemini em imagens/originais/sons/ (fora do Git).

Músicas e vinhetas: faixas MP3 da ferramenta "Criar música". Efeitos: áudio de vídeos com os sons
separados por silêncio. Uso, na raiz do projeto: python ferramentas/sons.py
"""
import pathlib
import subprocess

import numpy as np

ORIGEM = pathlib.Path('imagens/originais/sons')
DESTINO = pathlib.Path('sons')
TAXA = 44100


def ler(arquivo):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ORIGEM / arquivo), '-vn', '-f', 'f32le', '-ac', '1', '-ar', str(TAXA), '-'],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype='<f4').astype(np.float64)


def gravar(amostras, nome, bits):
    dados = np.clip(amostras, -1, 1).astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(TAXA), '-i', '-', '-b:a', bits,
                    '-map_metadata', '-1', str(DESTINO / (nome + '.mp3'))], input=dados, check=True)


def nivelar(x, rms_db, pico_db=-1.5):
    """Ajusta o volume médio, sem deixar o pico estourar."""
    ganho = 10 ** (rms_db / 20) / (np.sqrt(np.mean(x ** 2)) + 1e-12)
    return x * min(ganho, 10 ** (pico_db / 20) / (np.abs(x).max() + 1e-12))


def ponto_de_volta(x, minimo, maximo):
    """Instante mais parecido com o começo (mesmo compasso), para a repetição não soar quebrada."""
    passo = 441  # 10 ms
    energia = np.array([np.sqrt(np.mean(x[i:i + 1024] ** 2)) for i in range(0, len(x) - 1024, passo)])
    ataque = np.maximum(0, np.diff(energia))
    n = 600  # compara 6 s
    inicio = ataque[:n] - ataque[:n].mean()
    melhor = (-9.0, 0)
    for k in range(int(minimo * 100), min(int(maximo * 100), len(ataque) - n)):
        trecho = ataque[k:k + n] - ataque[k:k + n].mean()
        nota = float(np.dot(inicio, trecho) / (np.linalg.norm(inicio) * np.linalg.norm(trecho) + 1e-9))
        if nota > melhor[0]:
            melhor = (nota, k)
    return melhor[1] * passo


def musica(arquivo, nome, minimo, maximo):
    """Trecho que se repete, com um segundo a mais no fim (ver MARGEM em js/audio.js)."""
    x = ler(arquivo)
    volta = ponto_de_volta(x, minimo, maximo)
    mistura = int(0.12 * TAXA)
    t = np.linspace(0, np.pi / 2, mistura)
    trecho = x[:volta].copy()
    trecho[:mistura] = x[:mistura] * np.sin(t) + x[volta:volta + mistura] * np.cos(t)
    trecho = nivelar(trecho, -18)
    gravar(np.concatenate([trecho, trecho[:TAXA]]), nome, '80k')
    print('%s: repete a cada %.2f s' % (nome, volta / TAXA))


def recorte(arquivo, nome, inicio, fim, some, rms_db, bits='96k'):
    x = ler(arquivo)[int(inicio * TAXA):int(fim * TAXA)].copy()
    entra, sai = int(0.004 * TAXA), int(some * TAXA)
    x[:entra] *= np.linspace(0, 1, entra)
    x[-sai:] *= np.linspace(1, 0, sai)
    gravar(nivelar(x, rms_db), nome, bits)
    print('%s: %.2f s' % (nome, len(x) / TAXA))


DESTINO.mkdir(exist_ok=True)
musica('Blue_Skies_and_Barley.mp3', 'musica-fazenda', 28, 57)
musica('Threshers_Gambit.mp3', 'musica-batalha', 30, 75)
recorte('Crown_of_Valor.mp3', 'vitoria', 0, 3.8, 0.45, -15)
recorte('Barnyard_Misstep.mp3', 'derrota', 0, 4.4, 0.45, -16)

# Efeitos: (vídeo, nome, início, fim, desaparecimento no final, volume médio em dB)
for video, nome, inicio, fim, some, volume in [
    ('efeitos-fazenda.mp4', 'toque', 0.02, 0.28, 0.14, -20),
    ('efeitos-fazenda.mp4', 'certo', 2.53, 3.35, 0.35, -18),
    ('efeitos-fazenda.mp4', 'errado', 6.86, 7.80, 0.20, -19),
    ('efeitos-fazenda.mp4', 'agua', 8.63, 9.55, 0.25, -17),
    ('efeitos-batalha.mp4', 'impacto', 1.18, 1.90, 0.30, -14),
    ('efeitos-batalha.mp4', 'desvio', 3.14, 3.99, 0.20, -18),
    ('efeitos-batalha.mp4', 'explosao', 5.15, 6.55, 0.60, -14),
    ('efeitos-batalha.mp4', 'raio', 7.14, 8.20, 0.40, -16),
    ('efeitos-batalha.mp4', 'fogo', 8.98, 10.02, 0.30, -16),
    ('efeitos-golpes.mp4', 'gelo', 0.02, 1.10, 0.35, -18),
    ('efeitos-golpes.mp4', 'pedras', 2.51, 3.80, 0.45, -15),
    ('efeitos-golpes.mp4', 'carga', 5.22, 6.70, 0.45, -18),
    ('efeitos-golpes.mp4', 'queda', 8.66, 9.55, 0.30, -14),
]:
    recorte(video, nome, inicio, fim, some, volume)

print('total: %d KB' % (sum(p.stat().st_size for p in DESTINO.glob('*.mp3')) / 1024))
