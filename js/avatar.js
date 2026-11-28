/* Personagem do usuário: opções, itens da loja e desenho em SVG. */
(function () {
  'use strict';

  const BL = window.BL;
  const TRACO = '#3a1a0e';
  /* Contorno das formas maiores, no mesmo estilo das figuras prontas. */
  const BORDA = 'stroke="' + TRACO + '" stroke-width="1.8" stroke-linejoin="round"';

  /* Opções gratuitas. Cada uma: id → [nome, cor]. */
  BL.OPCOES = {
    tipo: { rotulo: 'Quem é você', itens: { capivara: ['Capivara'], pessoa: ['Pessoa'] } },
    pelo: {
      rotulo: 'Cor do pelo', para: 'capivara',
      itens: { caramelo: ['Caramelo', '#b57a47'], chocolate: ['Chocolate', '#7b4a2a'], mel: ['Mel', '#d9a058'], cinza: ['Cinza', '#8f8a86'], rosa: ['Rosa', '#e79bb0'], azul: ['Azul', '#6fa8d6'] }
    },
    pele: {
      rotulo: 'Tom de pele', para: 'pessoa',
      itens: { clara: ['Clara', '#ffdcc2'], media: ['Média', '#eab48e'], morena: ['Morena', '#c68a5e'], escura: ['Escura', '#8d5a3b'], retinta: ['Retinta', '#5c3825'] }
    },
    cabelo: {
      rotulo: 'Cabelo', para: 'pessoa',
      itens: { curto: ['Curto'], longo: ['Longo'], cacheado: ['Cacheado'], coque: ['Coque'], moicano: ['Moicano'], sem: ['Sem cabelo'] }
    },
    corCabelo: {
      rotulo: 'Cor do cabelo', para: 'pessoa',
      itens: { preto: ['Preto', '#1f1a17'], castanho: ['Castanho', '#6b4226'], loiro: ['Loiro', '#e8bf56'], ruivo: ['Ruivo', '#c0532a'], grisalho: ['Grisalho', '#b9bcc2'], azulado: ['Azul', '#2f7fd8'] }
    }
  };

  /* ---------- Desenhos ---------- */
  const caminho = (d, cor, extra = '') => '<path d="' + d + '" fill="' + cor + '" ' + extra + '/>';
  const ret = (x, y, l, a, r, cor) => '<rect x="' + x + '" y="' + y + '" width="' + l + '" height="' + a + '" rx="' + r + '" fill="' + cor + '"/>';
  const circ = (x, y, r, cor, extra = '') => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + cor + '" ' + extra + '/>';
  const elip = (x, y, a, b, cor) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + cor + '"/>';
  const linha = (d, cor, l) => '<path d="' + d + '" fill="none" stroke="' + cor + '" stroke-width="' + l + '" stroke-linecap="round" stroke-linejoin="round"/>';

  const texto = (x, y, t, tamanho, cor) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="' + tamanho + '" fill="' + cor + '">' + t + '</text>';

  /* Tronco comum às roupas: ocupa a parte inferior do quadro. */
  const TRONCO = 'M24 140V121Q27 99 48 95L60 93L72 95Q93 99 96 121V140Z';
  const gola = (cor) => caminho('M47 95Q60 108 73 95L66 93H54Z', cor);

  /* Chapéus: origem no topo da cabeça. Óculos: origem entre os olhos. */
  const CHAPEUS = {
    bone: () => caminho('M-28 8Q-27-16 0-17Q27-16 28 8Q0-1-28 8Z', '#e53935') + caminho('M-8-16Q0-19 8-16L6 2Q0 0-6 2Z', '#ffffff') + caminho('M-30 8Q0-4 30 8Q34 15 24 14Q0 5-24 14Q-34 15-30 8Z', '#b71c1c'),
    gorro: () => caminho('M-29 10Q-28-20 0-20Q28-20 29 10Z', '#1cb0f6') + ret(-31, 6, 62, 11, 5, '#1486bd') + circ(0, -22, 7, '#ffffff'),
    palha: () => elip(0, 9, 46, 9, '#e6c15c') + caminho('M-24 9Q-23-17 0-17Q23-17 24 9Z', '#f0d27a') + ret(-24, 0, 48, 7, 2, '#a0522d'),
    cartola: () => elip(0, 8, 38, 7, '#1f1f24') + ret(-22, -30, 44, 38, 4, '#2c2c33') + ret(-22, -4, 44, 8, 0, '#c62828'),
    fone: () => linha('M-33 26Q-34-12 0-12Q34-12 33 26', '#37474f', 6) + ret(-41, 17, 13, 24, 6, '#ff4b4b') + ret(28, 17, 13, 24, 6, '#ff4b4b'),
    capelo: () => ret(-19, -4, 38, 14, 4, '#263238') + caminho('M-38-8L0-21L38-8L0 5Z', '#37474f') + linha('M0-8L30-3V12', '#ffc800', 3) + circ(30, 14, 4, '#ffc800'),
    coroa: () => caminho('M-26 8L-30-20L-14-7L0-26L14-7L30-20L26 8Z', '#ffc800', 'stroke="#d99e00" stroke-width="2" stroke-linejoin="round"') + circ(0, -2, 4, '#ff4b4b') + circ(-15, 0, 3, '#1cb0f6') + circ(15, 0, 3, '#58cc02')
  };
  const lentes = (forma) => forma(-12) + forma(12) + linha('M-3 0Q0-3 3 0', '#222', 2.5);
  const OCULOS = {
    redondos: () => lentes((x) => '<circle cx="' + x + '" cy="0" r="9" fill="rgba(255,255,255,.25)" stroke="#222" stroke-width="2.5"/>'),
    quadrados: () => lentes((x) => '<rect x="' + (x - 9) + '" y="-8" width="18" height="15" rx="3" fill="rgba(120,190,255,.3)" stroke="#8d2c2c" stroke-width="2.8"/>'),
    escuros: () => lentes((x) => '<path d="M' + (x - 10) + '-6H' + (x + 10) + 'Q' + (x + 9) + ' 9 ' + x + ' 9Q' + (x - 9) + ' 9 ' + (x - 10) + '-6Z" fill="#15171c"/>') + linha('M-17-3L-13-4M7-3L11-4', '#ffffff', 2),
    estrela: () => lentes((x) => '<path transform="translate(' + x + ' 0)" d="M0-11L3-4L11-3L5 2L7 10L0 6L-7 10L-5 2L-11-3L-3-4Z" fill="#ff7ac6" stroke="#b0287a" stroke-width="1.5" stroke-linejoin="round"/>')
  };
  const ROUPAS = {
    verde: () => caminho(TRONCO, '#58cc02') + gola('#46a302'),
    azul: () => caminho(TRONCO, '#1cb0f6') + gola('#1486bd'),
    listrada: () => caminho(TRONCO, '#ffffff') + linha('M28 112H92M25 124H95M25 135H95', '#1e5aa8', 5) + gola('#1e5aa8'),
    moletom: () => caminho(TRONCO, '#8e5bd6') + gola('#6c3fae') + linha('M53 103V118M67 103V118', '#ffffff', 2.5) + ret(44, 124, 32, 12, 5, '#7a49c0'),
    jaqueta: () => caminho(TRONCO, '#5d4037') + caminho('M50 95L60 140L70 95L60 93Z', '#eceff1') + linha('M50 95L60 140L70 95', '#3e2723', 3),
    esporte: () => caminho(TRONCO, '#ffc800') + gola('#1e7d32') + texto(60, 130, '10', 22, '#1e7d32'),
    terno: () => caminho(TRONCO, '#263248') + caminho('M48 95L60 122L72 95L60 93Z', '#ffffff') + caminho('M57 101H63L66 119L60 128L54 119Z', '#c62828') + linha('M48 95L56 124M72 95L64 124', '#151d2e', 3),
    heroi: () => caminho('M32 100L12 140H108L88 100Z', '#d32f2f') + caminho(TRONCO, '#1565c0') + caminho('M60 108L73 119L60 134L47 119Z', '#ffc800') + gola('#0d47a1')
  };
  /* Todo cenário recebe um clarão central, que destaca o personagem. */
  const quadro = (cor) => ret(0, 0, 120, 140, 18, cor) + circ(60, 66, 54, 'rgba(255,255,255,.1)') + circ(60, 66, 36, 'rgba(255,255,255,.1)');
  const nuvem = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#fff"><circle cx="-9" cy="2" r="7"/><circle cx="0" cy="-3" r="10"/><circle cx="10" cy="2" r="7"/><rect x="-9" y="2" width="19" height="7"/></g>';
  const chao = (cor) => caminho('M0 112Q60 102 120 112V122Q120 140 102 140H18Q0 140 0 122Z', cor);
  const FUNDOS = {
    ceu: () => quadro('#bfe6ff') + nuvem(21, 28, 1) + nuvem(100, 52, .8) + caminho('M0 104Q28 84 58 106T120 98V122Q120 140 102 140H18Q0 140 0 122Z', '#a6dd7e') + chao('#86cc5e'),
    cinza: () => quadro('#e4e7ea') + chao('#d2d8df'),
    praia: () => quadro('#aee4ff') + circ(97, 24, 12, '#ffd54f') + caminho('M0 88Q30 78 60 88T120 88V108H0Z', '#29a9e0') + caminho('M0 104Q60 92 120 104V122Q120 140 102 140H18Q0 140 0 122Z', '#f4d58d') + linha('M3 103Q60 91 117 103', '#ffffff', 2.5) + nuvem(26, 24, .7),
    floresta: () => quadro('#d9f2d0') + caminho('M-4 104L18 44L40 104ZM80 104L102 38L124 104Z', '#4c9a54') + caminho('M10 108L28 70L46 108ZM72 108L90 66L108 108Z', '#2e7d4f') + caminho('M0 104H120V122Q120 140 102 140H18Q0 140 0 122Z', '#7cb668'),
    cidade: () => quadro('#ffd9c2') + ret(6, 58, 20, 82, 2, '#6d6f8f') + ret(28, 78, 16, 62, 2, '#8b8dab') + ret(78, 70, 18, 70, 2, '#8b8dab') + ret(98, 46, 17, 94, 2, '#575a7c') +
      [64, 76, 88].map((y) => ret(11, y, 4, 5, 0, '#ffe58a') + ret(103, y - 10, 4, 5, 0, '#ffe58a')).join(''),
    bolsa: () => quadro('#102a22') + linha('M8 40H112M8 70H112M8 100H112', '#21493b', 1) + linha('M8 108L28 88L42 96L62 58L76 70L108 22', '#58cc02', 4) + linha('M94 22H108V36', '#58cc02', 4),
    arena: () => quadro('#3a2d6b') + circ(60, 148, 70, '#c9a15a') + circ(60, 148, 52, '#e6c27d') + circ(14, 22, 4, '#fff59d') + circ(104, 30, 5, '#fff59d') + circ(88, 12, 3, '#fff59d'),
    espaco: () => quadro('#141a3c') + [[14, 20], [34, 44], [100, 18], [88, 62], [18, 80], [106, 96], [64, 14]].map(([x, y]) => circ(x, y, 1.6, '#fff')).join('') + circ(96, 38, 10, '#ff9a62') + linha('M80 44Q96 34 112 32', '#ffd0a8', 2.5)
  };

  /* ---------- Itens da loja (preço 0 = já incluído) ---------- */
  const item = (id, tipo, nome, preco) => ({ id: tipo + '-' + id, chave: id, tipo, nome, preco });
  BL.CATEGORIAS = { chapeu: 'Chapéus', oculos: 'Óculos', roupa: 'Roupas', fundo: 'Cenários' };
  BL.ITENS = [
    item('bone', 'chapeu', 'Boné de treinador', 80), item('gorro', 'chapeu', 'Gorro', 100), item('palha', 'chapeu', 'Chapéu de palha', 150),
    item('fone', 'chapeu', 'Fones de ouvido', 200), item('capelo', 'chapeu', 'Capelo', 300), item('cartola', 'chapeu', 'Cartola', 400), item('coroa', 'chapeu', 'Coroa', 1000),
    item('redondos', 'oculos', 'Óculos redondos', 60), item('quadrados', 'oculos', 'Óculos quadrados', 90), item('escuros', 'oculos', 'Óculos escuros', 180), item('estrela', 'oculos', 'Óculos de estrela', 350),
    item('verde', 'roupa', 'Camiseta verde', 0), item('azul', 'roupa', 'Camiseta azul', 0), item('listrada', 'roupa', 'Camiseta listrada', 70), item('esporte', 'roupa', 'Uniforme esportivo', 150),
    item('moletom', 'roupa', 'Moletom', 200), item('jaqueta', 'roupa', 'Jaqueta', 300), item('terno', 'roupa', 'Terno', 500), item('heroi', 'roupa', 'Traje de herói', 800),
    item('ceu', 'fundo', 'Céu', 0), item('cinza', 'fundo', 'Liso', 0), item('praia', 'fundo', 'Praia', 120), item('floresta', 'fundo', 'Floresta', 120),
    item('cidade', 'fundo', 'Cidade', 200), item('bolsa', 'fundo', 'Bolsa de valores', 350), item('arena', 'fundo', 'Arena', 450), item('espaco', 'fundo', 'Espaço', 600)
  ];
  const DESENHOS = { chapeu: CHAPEUS, oculos: OCULOS, roupa: ROUPAS, fundo: FUNDOS };
  /* Usados por colecoes.js para acrescentar peças. */
  BL.DESENHOS = DESENHOS;
  BL.formas = { caminho, ret, circ, elip, linha, texto, TRONCO, gola, quadro };

  BL.personagemPadrao = () => ({
    tipo: 'capivara', pelo: 'caramelo', pele: 'media', cabelo: 'curto', corCabelo: 'castanho',
    chapeu: '', oculos: '', roupa: 'verde', fundo: 'ceu'
  });

  BL.temItem = (it) => it.preco === 0 || BL.estado.itens[it.id] === true;

  /* Somente chaves conhecidas chegam ao desenho, mesmo que os dados salvos venham alterados. */
  const tem = (objeto, chave) => Object.prototype.hasOwnProperty.call(objeto, chave);
  function opcao(grupo, valor) {
    const itens = BL.OPCOES[grupo].itens;
    return tem(itens, valor) ? valor : BL.personagemPadrao()[grupo];
  }
  const peca = (tipo, chave) => (tem(DESENHOS[tipo], chave) ? DESENHOS[tipo][chave]() : '');

  const contorno = (forma) => forma.replace('/>', ' ' + BORDA + '/>');
  const olho = (x, y) => elip(x, y, 5.6, 6.8, '#2b120a') + elip(x, y + 2.4, 3.8, 3.4, '#6e3518') +
    circ(x - 1.9, y - 2.6, 2.3, '#fff') + circ(x + 2.2, y + 2.8, 1.1, '#fff');
  const olhosDe = (a, b, y, humor) => '<g class="olhos">' + (humor === 'feliz'
    ? linha('M' + (a - 6) + ' ' + (y + 2) + 'q6-9 12 0M' + (b - 6) + ' ' + (y + 2) + 'q6-9 12 0', TRACO, 3.2)
    : olho(a, y) + olho(b, y)) + '</g>';
  const bochechas = (a, b, y) => [a, b].map((x) => elip(x, y, 5.6, 3.8, 'rgba(255,92,84,.42)')).join('');

  function rostoPessoa(pele, humor) {
    return [30, 90].map((x) => circ(x, 64, 7, pele, BORDA) + circ(x, 65, 3, 'rgba(150,60,30,.28)')).join('') +
      contorno(elip(60, 62, 31, 33, pele)) +
      caminho('M79 37Q94 52 90 70Q85 90 64 94Q83 82 84 62Q85 48 79 37Z', 'rgba(150,50,20,.14)') +
      olhosDe(48, 72, 62, humor) + linha('M41 51q7-5 13-1M66 50q6-4 13 1', '#5a2e18', 2.3) +
      linha('M58 72q2 2 4 0', 'rgba(140,60,30,.6)', 1.8) +
      (humor === 'feliz' ? caminho('M50 77Q60 93 70 77Q60 80 50 77Z', '#8a2a22', BORDA) : linha('M52 79q8 7 16 0', TRACO, 2.4)) +
      bochechas(39, 81, 73);
  }

  function cabelos(estilo, cor) {
    const forma = (d) => caminho(d, cor, BORDA);
    const brilho = (d) => linha(d, 'rgba(255,255,255,.32)', 3);
    const franja = forma('M28 62Q21 24 60 23Q99 24 92 62Q89 50 81 42Q79 50 68 50Q73 45 71 39Q56 53 39 45Q31 51 28 62Z') + brilho('M38 35Q47 28 59 29');
    if (estilo === 'curto') return { atras: '', frente: franja };
    if (estilo === 'longo') return { atras: forma('M25 58Q22 19 60 19Q98 19 95 58Q95 82 103 100Q91 113 77 102L75 90H45L43 102Q29 113 17 100Q25 82 25 58Z'), frente: franja };
    if (estilo === 'coque') return { atras: circ(60, 21, 14, cor, BORDA) + brilho('M52 17Q58 11 66 14'), frente: franja };
    if (estilo === 'cacheado') {
      const cachos = (pontos, r) => pontos.map(([x, y]) => circ(x, y, r, cor, BORDA) + linha('M' + (x - 5) + ' ' + (y - 3) + 'q3-5 8-3', 'rgba(255,255,255,.28)', 2)).join('');
      return { atras: cachos([[29, 70], [91, 70], [27, 55], [93, 55], [30, 43], [90, 43]], 10), frente: cachos([[35, 39], [85, 39], [44, 30], [76, 30], [55, 26], [66, 26]], 11) };
    }
    if (estilo === 'moicano') return { atras: '', frente: forma('M49 41Q40 9 62 8Q81 12 71 41Q60 33 49 41Z') + brilho('M52 24Q53 15 61 13') };
    return { atras: '', frente: '' };
  }

  function rostoCapivara(pelo, humor) {
    const orelha = (x) => contorno(elip(x, 32, 8, 9.5, pelo)) + elip(x, 33, 3.6, 5, 'rgba(95,30,15,.5)');
    return orelha(35) + orelha(85) +
      caminho('M60 28Q87 28 89 47Q92 62 92 77Q91 100 60 100Q29 100 28 77Q28 62 31 47Q33 28 60 28Z', pelo, BORDA) +
      caminho('M79 33Q89 40 89 52Q93 68 91 82Q87 98 66 99Q85 88 84 68Q85 46 79 33Z', 'rgba(70,20,0,.15)') +
      elip(46, 39, 12, 5.5, 'rgba(255,255,255,.2)') + linha('M54 29q1-7 6-4q3-5 7 2', TRACO, 1.8) +
      caminho('M60 60Q81 60 83 78Q84 96 60 96Q36 96 37 78Q39 60 60 60Z', 'rgba(255,238,210,.55)', 'stroke="rgba(58,26,14,.35)" stroke-width="1.2"') +
      olhosDe(45, 75, 54, humor) +
      caminho('M49 68Q60 63 71 68Q69 75 60 75Q51 75 49 68Z', '#8a5138', BORDA) + elip(54.5, 69.5, 2.4, 1.8, '#2b120a') + elip(65.5, 69.5, 2.4, 1.8, '#2b120a') +
      (humor === 'feliz' ? caminho('M51 82Q60 97 69 82Q60 85 51 82Z', '#8a2a22', BORDA) : linha('M60 75V82M52 83q4 5 8-1q4 6 8 1', TRACO, 2)) +
      bochechas(36, 84, 68);
  }

  /* Cores da manga e da parte de baixo de cada roupa; nos vestidos, a terceira cor é a da saia. */
  const CORPO = {
    verde: ['#58cc02', '#3f4a5c'], azul: ['#1cb0f6', '#3f4a5c'], listrada: ['#ffffff', '#1e5aa8'], moletom: ['#8e5bd6', '#4a4560'],
    jaqueta: ['#5d4037', '#3f4a5c'], esporte: ['#ffc800', '#1e7d32'], terno: ['#263248', '#1f2a3d'], heroi: ['#1565c0', '#0d47a1'],
    teia: ['#1e4fa3', '#1e4fa3'], noite: ['#4a4e57', '#2d3038'], armadura: ['#b3261e', '#b3261e'], macacao: ['#e53935', '#1e5ab8'],
    tunica: ['#3f8f46', '#6d4c33'], veste: ['#1d1b26', '#1d1b26'], ninja: ['#f57c1f', '#1e3f7a'], quimono: ['#f57c1f', '#f57c1f'],
    colete: ['#d32f2f', '#3b6ea8'], manto: ['#6b4a2f', '#4a3524'], negra: ['#1c1d22', '#1c1d22'], gelo: ['#59b7e0', '', '#59b7e0'],
    marinheira: ['#ffffff', '', '#2454a6'], perolas: ['#17171c', '', '#17171c'], sombria: ['#1b1b20', '', '#1b1b20'], agasalho: ['#127a6b', '#127a6b'],
    rosa: ['#ff5fa8', '', '#ff5fa8'], aventura: ['#8a5a35', '#b29a73'], plantao: ['#2f9c95', '#25807a']
  };
  /* A cabeça é desenhada em um quadro próprio e reduzida sobre o corpo; o tronco das roupas é ajustado ao corpo. */
  const NA_CABECA = 'matrix(.85 0 0 .85 9 6)';
  const NO_TRONCO = 'translate(60 86) scale(.64 .68) translate(-60 -93)';

  function corpo(chave, pele, sombraDaMao) {
    const [manga, calca, saia] = CORPO[chave];
    const perna = (x) => contorno(ret(x, 111, 11, 23, 4, saia ? pele : calca));
    const sapato = (x) => contorno(elip(x, 133.5, 9, 4.8, '#4a2c20')) + elip(x - 3, 131.8, 3.4, 1.4, 'rgba(255,255,255,.35)');
    const braco = (d, x) => linha(d, TRACO, 11.6) + linha(d, manga, 8.4) + circ(x, 111, 5.2, pele) + circ(x, 111, 5.2, sombraDaMao, BORDA);
    return perna(46) + perna(63) + sapato(50) + sapato(70) +
      '<g transform="' + NO_TRONCO + '">' + ROUPAS[chave]() + caminho('M96 140V121Q93 99 72 95Q86 112 82 140Z', 'rgba(0,0,0,.14)') +
      linha(TRONCO, TRACO, 2.7) + '</g>' +
      (saia ? caminho('M42 108L33 125Q60 133 87 125L78 108Z', saia, BORDA) + linha('M50 112L46 126M70 112L74 126', 'rgba(0,0,0,.18)', 2) : '') +
      braco('M43.5 94Q35 99 33 109', 33) + braco('M76.5 94Q85 99 87 109', 87);
  }

  /* opcoes: { humor, semFundo, rotulo } */
  BL.avatar = function (p, tamanho = 100, opcoes = {}) {
    const tipo = opcao('tipo', p.tipo);
    const pessoa = tipo === 'pessoa';
    const cor = (grupo) => BL.OPCOES[grupo].itens[opcao(grupo, p[grupo])][1];
    /* Um conjunto completo usa a ilustração pronta (imagens/trajes); o cenário continua o escolhido. */
    const conjunto = BL.colecao && BL.colecao.vestida(p);
    let figura;
    if (conjunto) {
      figura = '<image class="av-traje" href="imagens/trajes/' + tipo + '-' + conjunto.id + '.webp" width="120" height="140"/>';
    } else {
      /* O pescoço e a parte de trás do cabelo ficam sob o corpo; a cabeça, sobre a gola. */
      let cabeca, atras = '', pele, sombraDaMao = 'rgba(0,0,0,0)';
      if (pessoa) {
        pele = cor('pele');
        const cabelo = cabelos(opcao('cabelo', p.cabelo), cor('corCabelo'));
        atras = cabelo.atras + ret(51, 84, 18, 16, 6, pele);
        cabeca = rostoPessoa(pele, opcoes.humor) + cabelo.frente;
      } else {
        pele = cor('pelo');
        sombraDaMao = 'rgba(0,0,0,.22)';
        cabeca = rostoCapivara(pele, opcoes.humor);
      }
      const naCabeca = (conteudo) => '<g transform="' + NA_CABECA + '"><g class="av-cabeca">' + conteudo + '</g></g>';
      figura = naCabeca(atras) + corpo(tem(CORPO, p.roupa) ? p.roupa : 'verde', pele, sombraDaMao) + naCabeca(cabeca +
        (p.oculos ? '<g transform="translate(60 ' + (pessoa ? 61 : 55) + ')">' + peca('oculos', p.oculos) + '</g>' : '') +
        (p.chapeu ? '<g transform="translate(60 ' + (pessoa ? 31 : 32) + ')" ' + BORDA + '>' + peca('chapeu', p.chapeu) + '</g>' : ''));
    }
    /* Em tamanhos pequenos, o quadro se aproxima do rosto. */
    const visivel = tamanho > 50 ? '0 0 120 140' : conjunto ? '16 0 88 102.7' : '16 18 88 102.7';
    return '<svg class="avatar-svg" viewBox="' + visivel + '" width="' + tamanho + '" height="' + Math.round(tamanho * 7 / 6) + '" role="img" aria-label="' + BL.escapar(opcoes.rotulo || 'Personagem') + '">' +
      (opcoes.semFundo ? '' : peca('fundo', p.fundo) || FUNDOS.ceu()) + elip(60, 135.5, 32, 4.2, 'rgba(0,0,0,.18)') + figura + '</svg>';
  };

  /* Personagem estável a partir de um texto, usado nos competidores simulados. */
  BL.personagemSorteado = function (texto) {
    let n = Array.from(texto).reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 11);
    const de = (lista) => { n = (n * 1103515245 + 12345) >>> 0; return lista[(n >>> 8) % lista.length]; };
    const chaves = (g) => Object.keys(BL.OPCOES[g].itens);
    const doTipo = (t) => BL.ITENS.filter((i) => i.tipo === t).map((i) => i.chave);
    return {
      tipo: de(['pessoa', 'pessoa', 'capivara']), pelo: de(chaves('pelo')), pele: de(chaves('pele')), cabelo: de(chaves('cabelo')),
      corCabelo: de(chaves('corCabelo')), chapeu: de(['', '', '', ...doTipo('chapeu')]), oculos: de(['', '', ...doTipo('oculos')]),
      roupa: de(doTipo('roupa')), fundo: de(doTipo('fundo'))
    };
  };
})();
