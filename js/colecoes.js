/* Conjuntos inspirados em personagens da cultura pop. Os desenhos são próprios: sem logotipos nem nomes de marcas. */
(function () {
  'use strict';

  const BL = window.BL;
  const { caminho, ret, circ, elip, linha, texto, TRONCO, gola, quadro } = BL.formas;
  const traco = (d, cor, l = 2) => linha(d, cor, l);
  const capa = (cor) => caminho('M32 100L10 140H110L88 100Z', cor);
  const estrelas = (pontos, cor = '#fff') => pontos.map(([x, y, r]) => circ(x, y, r || 1.6, cor)).join('');
  const floco = (x, y, r) => traco('M' + (x - r) + ' ' + y + 'H' + (x + r) + 'M' + x + ' ' + (y - r) + 'V' + (y + r) +
    'M' + (x - r * 0.7) + ' ' + (y - r * 0.7) + 'L' + (x + r * 0.7) + ' ' + (y + r * 0.7) + 'M' + (x + r * 0.7) + ' ' + (y - r * 0.7) + 'L' + (x - r * 0.7) + ' ' + (y + r * 0.7), '#ffffff', 1.4);

  const ROUPAS = {
    teia: () => caminho(TRONCO, '#d32f2f') + caminho('M24 140V121Q27 104 40 99L44 140ZM96 140V121Q93 104 80 99L76 140Z', '#1e4fa3') +
      traco('M60 96V140M60 96L45 140M60 96L75 140M50 108Q60 114 70 108M47 120Q60 127 73 120M45 132Q60 139 75 132', '#5c0d0d', 1.3),
    noite: () => capa('#17171c') + caminho(TRONCO, '#4a4e57') + circ(60, 113, 8, '#f6c945') + circ(63.5, 110.5, 6.5, '#4a4e57') + ret(30, 129, 60, 8, 2, '#f6c945') + gola('#2d3038'),
    armadura: () => caminho(TRONCO, '#b3261e') + caminho('M38 100L60 106L82 100L76 140H44Z', '#e8a81c') + caminho('M44 104L60 110L76 104L70 130H50Z', '#b3261e') + circ(60, 118, 8, '#e8fbff', 'stroke="#58d5ff" stroke-width="3"') + gola('#7d1a15'),
    macacao: () => caminho(TRONCO, '#e53935') + caminho('M42 140V112H78V140Z', '#1e5ab8') + traco('M44 114L38 99M76 114L82 99', '#1e5ab8', 7) + circ(46, 117, 4, '#ffd54f') + circ(74, 117, 4, '#ffd54f') + gola('#b71c1c'),
    tunica: () => caminho(TRONCO, '#3f8f46') + caminho('M48 95L60 112L72 95L66 93H54Z', '#f1e6c8') + traco('M42 102L82 134', '#6d4c33', 6) + ret(28, 129, 64, 8, 2, '#6d4c33') + ret(54, 128, 12, 10, 2, '#e6b93c'),
    veste: () => caminho(TRONCO, '#1d1b26') + caminho('M46 95L60 130L74 95L60 93Z', '#ffffff') + caminho('M56 101H64L66 124L60 132L54 124Z', '#8c1d2c') + traco('M55 108L65 112M55 117L65 121', '#e6b93c', 2.5) + traco('M46 95L55 140M74 95L65 140', '#8c1d2c', 4),
    ninja: () => caminho(TRONCO, '#f57c1f') + caminho('M24 121Q27 99 48 95L54 94Q50 112 25 118ZM96 121Q93 99 72 95L66 94Q70 112 95 118Z', '#1e3f7a') + traco('M60 104V140', '#eceff1', 3) + caminho('M46 94L60 108L74 94L68 92H52Z', '#ffffff') + circ(38, 122, 5, '#d32f2f') + circ(38, 122, 2, '#ffffff'),
    quimono: () => caminho(TRONCO, '#f57c1f') + caminho('M46 95L60 120L74 95L60 93Z', '#1e4fa3') + traco('M46 95L66 128M74 95L56 128', '#c75c0f', 3) + ret(28, 126, 64, 10, 3, '#1e4fa3') + traco('M52 131L48 140M58 131L60 140', '#1e4fa3', 4) + circ(79, 112, 7, '#ffffff') + texto(79, 116, 'A', 11, '#1f1f24'),
    colete: () => caminho(TRONCO, '#e7b58f') + caminho('M24 140V121Q27 99 48 95L56 140ZM96 140V121Q93 99 72 95L64 140Z', '#d32f2f') + circ(53, 120, 2.5, '#ffd54f') + circ(55, 130, 2.5, '#ffd54f') + ret(40, 133, 40, 7, 2, '#f6c945') + gola('#c98f66'),
    manto: () => caminho(TRONCO, '#d9c7a3') + caminho('M24 140V121Q27 99 48 95L54 140ZM96 140V121Q93 99 72 95L66 140Z', '#6b4a2f') + traco('M48 95L62 124M72 95L58 124', '#b7a27a', 3) + ret(46, 124, 28, 9, 2, '#3d2a1c') + ret(55, 125, 10, 7, 1, '#b9bec7'),
    negra: () => capa('#0c0c0f') + caminho(TRONCO, '#1c1d22') + traco('M34 104L46 140M86 104L74 140', '#43464f', 3) + ret(46, 108, 28, 20, 3, '#33363e') + ret(50, 112, 6, 5, 1, '#e53935') + ret(58, 112, 6, 5, 1, '#43a047') + ret(66, 112, 4, 5, 1, '#b9bec7') + traco('M50 122H70', '#b9bec7', 2) + ret(30, 131, 60, 7, 2, '#43464f'),
    gelo: () => capa('rgba(190,235,255,.75)') + caminho(TRONCO, '#59b7e0') + caminho('M40 101Q60 116 80 101L76 96L60 93L44 96Z', '#c9f0ff') + floco(60, 122, 7) + floco(42, 130, 4) + floco(80, 128, 4) + traco('M30 112Q60 128 90 112', '#a8e2f7', 2),
    marinheira: () => caminho(TRONCO, '#ffffff') + caminho('M36 99L60 124L84 99L72 95L60 106L48 95Z', '#2454a6') + traco('M40 100L60 120L80 100', '#ffffff', 1.5) + caminho('M60 119L44 110V130ZM60 119L76 110V130Z', '#e53956') + circ(60, 119, 5, '#ffd54f') + ret(26, 132, 68, 8, 2, '#2454a6'),
    perolas: () => caminho(TRONCO, '#17171c') + [[46, 100], [49, 105], [53, 109], [60, 111], [67, 109], [71, 105], [74, 100], [52, 115], [60, 119], [68, 115]].map(([x, y]) => circ(x, y, 2.8, '#fbf7ec', 'stroke="#d8cfba" stroke-width=".6"')).join(''),
    sombria: () => caminho(TRONCO, '#1b1b20') + caminho('M45 95L60 108L49 112L38 100ZM75 95L60 108L71 112L82 100Z', '#ffffff') + circ(60, 116, 2.5, '#d8d8de') + circ(60, 127, 2.5, '#d8d8de') + traco('M34 106V140M86 106V140', '#34343c', 3),
    agasalho: () => caminho(TRONCO, '#127a6b') + traco('M60 100V140', '#e9f5f2', 3) + traco('M33 104L28 140M87 104L92 140', '#e9f5f2', 5) + ret(66, 114, 22, 13, 2, '#ffffff') + texto(77, 124, '218', 10, '#127a6b') + gola('#0c5c50'),
    rosa: () => caminho(TRONCO, '#ff5fa8') + caminho('M44 98Q60 110 76 98L72 95L60 93L48 95Z', '#ffd3e7') + ret(32, 124, 56, 7, 3, '#ffffff') + [[40, 112], [80, 112], [50, 136], [70, 136], [60, 117]].map(([x, y]) => circ(x, y, 2.4, '#ffffff')).join(''),
    aventura: () => caminho(TRONCO, '#8a5a35') + caminho('M48 95L60 140L72 95L60 93Z', '#d9c7a3') + traco('M48 95L54 118L44 108M72 95L66 118L76 108', '#5f3b20', 3) + traco('M34 102L84 140', '#4a2f1a', 5) + ret(76, 126, 16, 14, 3, '#6b4a2f'),
    plantao: () => caminho(TRONCO, '#2f9c95') + caminho('M48 95L60 112L72 95L66 93H54Z', '#c9a98f') + traco('M46 97Q38 122 52 128M74 97Q82 116 74 122', '#37474f', 3) + circ(54, 129, 5.5, '#cfd8dc', 'stroke="#37474f" stroke-width="2"') + ret(66, 124, 16, 12, 2, '#25807a')
  };

  const CHAPEUS = {
    capuz: () => caminho('M-33 38Q-39-10-20-20Q0-31 20-20Q39-10 33 38Q26 16 18 15Q8 12 0 19Q-8 12-18 15Q-26 16-33 38Z', '#31466b') + traco('M-26 29Q-21 14-8 14Q0 18 8 14Q21 14 26 29', '#1f2f4c', 3.5) + traco('M-20-12Q-9-22 6-21', 'rgba(255,255,255,.28)', 3),
    bonevermelho: () => caminho('M-29 8Q-28-21 0-21Q28-21 29 8Q0-2-29 8Z', '#e53935') + circ(0, -6, 9, '#ffffff') + caminho('M0-12L2-7L7-7L3-4L5 1L0-2L-5 1L-3-4L-7-7L-2-7Z', '#e53935') + caminho('M-31 8Q0-6 31 8Q34 16 22 14Q0 4-22 14Q-34 16-31 8Z', '#b71c1c'),
    touca: () => caminho('M-30 12Q-30-18 0-18Q26-18 36-4Q50 14 46 34Q36 12 26 8Q0-4-30 12Z', '#3f8f46') + traco('M-28 9Q0-5 26 7', '#2e6d34', 3),
    mago: () => elip(0, 8, 42, 8, '#2c2440') + caminho('M-24 8Q-8-14 2-42Q12-44 24-34Q12-32 11-26Q16-8 24 8Q0 2-24 8Z', '#3b3058') + traco('M-20 2Q0-5 20 2', '#e6b93c', 4) + caminho('M-4-20L-2-15L3-15L-1-12L1-7L-4-10L-9-7L-7-12L-11-15L-6-15Z', '#ffe27a'),
    bandana: () => caminho('M-31 3Q0-7 31 3L31 15Q0 5-31 15Z', '#1e3f7a') + ret(-16, -1, 32, 12, 3, '#c9ced6') + circ(-11, 5, 1.6, '#6b6f7a') + circ(11, 5, 1.6, '#6b6f7a') + traco('M30 8L42 20M30 11L38 28', '#1e3f7a', 4),
    superluz: () => caminho('M-30 18L-42-4L-27 0L-34-24L-16-10L-14-38L0-15L12-40L16-12L36-28L27-2L43-8L30 18Q24 2 10 8L4 0L-4 10L-14 1Q-24 4-30 18Z', '#ffd83d', 'stroke="#e0a800" stroke-width="1.5" stroke-linejoin="round"'),
    palhafita: () => elip(0, 9, 47, 9, '#e6c15c') + caminho('M-24 9Q-23-18 0-18Q23-18 24 9Z', '#f0d27a') + ret(-24, -2, 48, 9, 2, '#d32f2f') + traco('M-38 9H-26M26 9H38', '#c99f38', 1.5),
    capacete: () => caminho('M-34 26Q-38-22 0-23Q38-22 34 26L44 40L24 34Q24 8 16 6Q0 2-16 6Q-24 8-24 34L-44 40Z', '#14151a') + traco('M0-22V4', '#43464f', 3),
    tiaragelo: () => caminho('M-22 8L-18-6L-10 3L-6-14L0 1L6-14L10 3L18-6L22 8Q0-1-22 8Z', '#c9f0ff', 'stroke="#59b7e0" stroke-width="1.5" stroke-linejoin="round"') + circ(0, 0, 3, '#59b7e0'),
    tiaralua: () => traco('M-28 10Q0-4 28 10', '#ffc800', 4) + circ(0, 3, 8, '#ffd83d') + circ(0, 0, 6.5, '#e53956') + circ(-24, -2, 8, '#ff7aa8') + circ(24, -2, 8, '#ff7aa8'),
    trancas: () => caminho('M-31 22Q-32-14 0-14Q32-14 31 22Q22 0 4 2L0 8L-4 2Q-22 0-31 22Z', '#17171c') + [-1, 1].map((s) => [22, 33, 44, 55].map((y, i) => elip(s * (34 + i), y, 7 - i * 0.7, 7, '#17171c')).join('') + circ(s * 37, 63, 3, '#4a4e57')).join(''),
    laco: () => caminho('M14-4L-2-17Q-8-10-2 2ZM14-4L32-17Q38-10 31 2Z', '#ff5fa8', 'stroke="#d6337f" stroke-width="2" stroke-linejoin="round"') + circ(14, -4, 5.5, '#d6337f'),
    fedora: () => elip(0, 9, 45, 8, '#6b4a2f') + caminho('M-23 9L-20-16Q-10-24 0-17Q10-24 20-16L23 9Z', '#8a6340') + ret(-23, 0, 46, 8, 1, '#3d2a1c')
  };

  const OCULOS = {
    mascarateia: () => elip(0, 6, 31, 35, '#d32f2f') + traco('M0-29V41M-31 6H31M-22-19L22 31M22-19L-22 31M-14-8Q0 0 14-8M-20 20Q0 10 20 20', '#5c0d0d', 1) +
      [-1, 1].map((s) => caminho('M' + s * 4 + ' 2Q' + s * 12 + '-14 ' + s * 25 + '-9Q' + s * 24 + ' 9 ' + s * 4 + ' 2Z', '#ffffff', 'stroke="#161616" stroke-width="3" stroke-linejoin="round"')).join(''),
    visor: () => caminho('M-30-18Q0-30 30-18L28 20Q18 40 0 40Q-18 40-28 20Z', '#e8a81c', 'stroke="#b3261e" stroke-width="5" stroke-linejoin="round"') + caminho('M-19-3L-5 0L-6 5L-18 3ZM19-3L5 0L6 5L18 3Z', '#dff8ff') + traco('M-10 27H10M-20-14L-14 14M20-14L14 14', '#b07d0f', 2),
    bigode: () => circ(0, 9, 6.5, '#f0a58a') + caminho('M0 14Q-8 10-16 15Q-22 19-26 13Q-24 27-13 24Q-6 28 0 21Q6 28 13 24Q24 27 26 13Q22 19 16 15Q8 10 0 14Z', '#2b1a10'),
    mascaranegra: () => caminho('M-28-14Q0-26 28-14L30 18L16 38H-16L-30 18Z', '#1c1d22') + caminho('M-21-4Q-10-8-4 0Q-10 10-20 6ZM21-4Q10-8 4 0Q10 10 20 6Z', '#050507', 'stroke="#6b6f7a" stroke-width="1.5"') + caminho('M0 8L-13 32H13Z', '#33363e') + traco('M-7 29V22M0 30V18M7 29V22', '#b9bec7', 2),
    mascaraguarda: () => elip(0, 6, 29, 34, '#17171c') + circ(0, 4, 15, 'none', 'stroke="#ffffff" stroke-width="3.5"')
  };

  const FUNDOS = {
    luar: () => quadro('#1f2452') + circ(94, 28, 15, '#fff3b0') + estrelas([[14, 20], [38, 14], [26, 46], [108, 62], [12, 76]]) + ret(4, 92, 22, 48, 1, '#10132e') + ret(94, 82, 22, 58, 1, '#10132e') + ret(28, 108, 14, 32, 1, '#161a3d') + [[9, 100], [16, 112], [101, 92], [107, 106]].map(([x, y]) => ret(x, y, 4, 5, 0, '#ffe58a')).join(''),
    blocos: () => quadro('#8fd3ff') + [4, 22, 98].map((x) => ret(x, 30, 17, 17, 2, '#c8702d') + traco('M' + x + ' 38H' + (x + 17) + 'M' + (x + 8) + ' 30V38', '#7d3f12', 1.2)).join('') + ret(80, 30, 17, 17, 3, '#f6c945') + texto(88.5, 44, '?', 13, '#ffffff') + elip(18, 116, 30, 22, '#4caf50') + elip(104, 120, 28, 18, '#43a047') + ret(0, 128, 120, 12, 0, '#b8622a'),
    castelo: () => quadro('#38306b') + estrelas([[16, 18], [102, 14], [60, 10], [86, 40]]) + ret(8, 72, 26, 68, 0, '#171233') + ret(86, 62, 28, 78, 0, '#171233') + caminho('M6 72L21 40L36 72ZM84 62L100 28L116 62Z', '#2a2155') + [[18, 86], [98, 78], [98, 98]].map(([x, y]) => ret(x, y, 5, 8, 2, '#ffd54f')).join(''),
    duelo: () => quadro('#0b0f26') + estrelas([[12, 16], [30, 40], [96, 20], [108, 60], [14, 82], [70, 12], [104, 104]]) + traco('M10 112L44 30', '#58d5ff', 7) + traco('M10 112L44 30', '#ffffff', 2.5) + traco('M110 112L76 30', '#ff4b4b', 7) + traco('M110 112L76 30', '#ffffff', 2.5),
    neve: () => quadro('#bfe8fb') + floco(18, 24, 7) + floco(100, 40, 9) + floco(30, 66, 4) + floco(90, 14, 4) + caminho('M-4 112L26 52L56 112ZM66 112L92 60L124 112Z', '#e9f8ff') + caminho('M0 108Q30 96 60 108T120 108V122Q120 140 102 140H18Q0 140 0 122Z', '#ffffff'),
    rosado: () => quadro('#ffd3e7') + [[18, 24], [100, 18], [14, 82], [106, 74], [60, 12]].map(([x, y]) => caminho('M' + x + ' ' + y + 'c-9-6-6-13 0-8 6-5 9 2 0 8Z', '#ff5fa8')).join('') + caminho('M0 108H120V122Q120 140 102 140H18Q0 140 0 122Z', '#ff9cc9'),
    deserto: () => quadro('#ffdca8') + circ(96, 28, 13, '#ff9d3d') + caminho('M6 106L34 58L62 106ZM48 106L70 74L92 106Z', '#d9a05a') + caminho('M0 102Q30 90 66 104T120 100V122Q120 140 102 140H18Q0 140 0 122Z', '#efc079')
  };

  Object.assign(BL.DESENHOS.roupa, ROUPAS);
  Object.assign(BL.DESENHOS.chapeu, CHAPEUS);
  Object.assign(BL.DESENHOS.oculos, OCULOS);
  Object.assign(BL.DESENHOS.fundo, FUNDOS);

  const novo = (tipo, chave, nome, preco) => BL.ITENS.push({ id: tipo + '-' + chave, chave, tipo, nome, preco });
  [
    ['teia', 'Traje das teias', 700], ['noite', 'Traje do vigilante', 700], ['armadura', 'Armadura dourada', 900], ['macacao', 'Macacão de encanador', 350],
    ['tunica', 'Túnica do reino', 350], ['veste', 'Veste de aprendiz de magia', 450], ['ninja', 'Jaqueta ninja', 450], ['quimono', 'Quimono laranja', 450],
    ['colete', 'Colete de pirata', 300], ['manto', 'Manto estelar', 500], ['negra', 'Armadura sombria', 800], ['gelo', 'Vestido de gelo', 600],
    ['marinheira', 'Uniforme lunar', 450], ['perolas', 'Vestido preto com pérolas', 500], ['sombria', 'Vestido de gola branca', 350], ['agasalho', 'Agasalho do desafio', 300],
    ['rosa', 'Vestido cor-de-rosa', 400], ['aventura', 'Jaqueta de explorador', 400], ['plantao', 'Uniforme de plantão', 350]
  ].forEach((i) => novo('roupa', ...i));
  [
    ['capuz', 'Capuz do vigilante', 350], ['bonevermelho', 'Boné vermelho', 180], ['touca', 'Touca do reino', 180], ['mago', 'Chapéu de mago', 300],
    ['bandana', 'Bandana ninja', 200], ['superluz', 'Cabelo dourado espetado', 500], ['palhafita', 'Chapéu de palha com fita', 250], ['capacete', 'Capacete sombrio', 400],
    ['tiaragelo', 'Tiara de gelo', 300], ['tiaralua', 'Tiara lunar', 300], ['trancas', 'Tranças escuras', 250], ['laco', 'Laço cor-de-rosa', 150], ['fedora', 'Chapéu de explorador', 250]
  ].forEach((i) => novo('chapeu', ...i));
  [
    ['mascarateia', 'Máscara das teias', 400], ['visor', 'Máscara dourada', 450], ['bigode', 'Bigode de encanador', 120], ['mascaranegra', 'Máscara sombria', 400], ['mascaraguarda', 'Máscara do desafio', 250]
  ].forEach((i) => novo('oculos', ...i));
  [
    ['luar', 'Noite de luar', 250], ['blocos', 'Mundo de blocos', 250], ['castelo', 'Castelo', 350], ['duelo', 'Duelo de luzes', 400], ['neve', 'Montanhas de gelo', 250], ['rosado', 'Mundo rosa', 150], ['deserto', 'Deserto', 200]
  ].forEach((i) => novo('fundo', ...i));

  /* [id, nome, referência, peças] */
  BL.COLECOES = [
    ['teias', 'Herói das teias', 'Quadrinhos: o herói aracnídeo', ['roupa-teia', 'oculos-mascarateia', 'fundo-cidade']],
    ['noite', 'Vigilante noturno', 'Quadrinhos: o cavaleiro das trevas', ['roupa-noite', 'chapeu-capuz', 'fundo-luar']],
    ['ferro', 'Inventor blindado', 'Cinema: o herói de armadura', ['roupa-armadura', 'oculos-visor', 'fundo-cidade']],
    ['encanador', 'Encanador saltador', 'Videogame: o encanador mais famoso', ['roupa-macacao', 'chapeu-bonevermelho', 'oculos-bigode', 'fundo-blocos']],
    ['reino', 'Herói do reino', 'Videogame: o guerreiro de túnica verde', ['roupa-tunica', 'chapeu-touca', 'fundo-floresta']],
    ['magia', 'Aprendiz de magia', 'Livros: o jovem bruxo', ['roupa-veste', 'chapeu-mago', 'oculos-redondos', 'fundo-castelo']],
    ['ninja', 'Ninja laranja', 'Anime: o ninja persistente', ['roupa-ninja', 'chapeu-bandana', 'fundo-floresta']],
    ['guerreiro', 'Guerreiro dourado', 'Anime: o lutador de cabelo dourado', ['roupa-quimono', 'chapeu-superluz', 'fundo-arena']],
    ['pirata', 'Capitão de palha', 'Anime: o pirata do chapéu de palha', ['roupa-colete', 'chapeu-palhafita', 'fundo-praia']],
    ['estelar', 'Guardião das estrelas', 'Cinema: os cavaleiros espaciais', ['roupa-manto', 'fundo-duelo']],
    ['sombrio', 'Lorde sombrio', 'Cinema: o vilão espacial', ['roupa-negra', 'chapeu-capacete', 'oculos-mascaranegra', 'fundo-duelo']],
    ['gelo', 'Rainha do gelo', 'Animação: a rainha das neves', ['roupa-gelo', 'chapeu-tiaragelo', 'fundo-neve']],
    ['lunar', 'Guardiã da lua', 'Anime: a guerreira lunar', ['roupa-marinheira', 'chapeu-tiaralua', 'fundo-luar']],
    ['gala', 'Elegância clássica', 'Cinema clássico: café da manhã com joias', ['roupa-perolas', 'chapeu-coroa', 'oculos-escuros']],
    ['sombria', 'Estudante sombria', 'Série: a jovem de tranças', ['roupa-sombria', 'chapeu-trancas', 'fundo-castelo']],
    ['desafio', 'Participante do desafio', 'Série: os jogos de sobrevivência', ['roupa-agasalho', 'oculos-mascaraguarda']],
    ['rosa', 'Mundo cor-de-rosa', 'Cinema: a boneca mais famosa', ['roupa-rosa', 'chapeu-laco', 'fundo-rosado']],
    ['explorador', 'Caçador de relíquias', 'Cinema: o arqueólogo aventureiro', ['roupa-aventura', 'chapeu-fedora', 'fundo-deserto']],
    ['plantao', 'Plantão médico', 'Série: o drama no hospital', ['roupa-plantao', 'oculos-quadrados']]
  ].map(([id, nome, referencia, pecas]) => ({ id, nome, referencia, pecas }));

  const DESCONTO = 0.15;
  const itensDe = (c) => c.pecas.map((id) => BL.ITENS.find((i) => i.id === id)).filter(Boolean);
  BL.colecao = {
    itens: itensDe,
    faltam: (c) => itensDe(c).filter((i) => !BL.temItem(i)),
    /* Conjunto que o personagem veste por inteiro: mesma roupa, chapéu e óculos. O cenário é livre. */
    vestida: (p) => BL.COLECOES.find((c) => {
      const pecas = itensDe(c);
      return ['roupa', 'chapeu', 'oculos'].every((tipo) => {
        const peca = pecas.find((i) => i.tipo === tipo);
        return peca ? p[tipo] === peca.chave : !p[tipo];
      });
    }),
    preco: (c) => Math.round(BL.colecao.faltam(c).reduce((t, i) => t + i.preco, 0) * (1 - DESCONTO) / 10) * 10,
    /* Peças fora do conjunto, como um chapéu anterior, são retiradas ao vesti-lo. */
    personagem: (c, base) => itensDe(c).reduce((p, i) => Object.assign(p, { [i.tipo]: i.chave }), Object.assign({}, base, { chapeu: '', oculos: '' }))
  };
})();
