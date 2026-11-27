/* Personagem do usuário: opções, itens da loja e desenho em SVG. */
(function () {
  'use strict';

  const BL = window.BL;
  const TRACO = '#2b1a10';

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
    esporte: () => caminho(TRONCO, '#ffc800') + gola('#1e7d32') + '<text x="60" y="130" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#1e7d32">10</text>',
    terno: () => caminho(TRONCO, '#263248') + caminho('M48 95L60 122L72 95L60 93Z', '#ffffff') + caminho('M57 101H63L66 119L60 128L54 119Z', '#c62828') + linha('M48 95L56 124M72 95L64 124', '#151d2e', 3),
    heroi: () => caminho('M32 100L12 140H108L88 100Z', '#d32f2f') + caminho(TRONCO, '#1565c0') + caminho('M60 108L73 119L60 134L47 119Z', '#ffc800') + gola('#0d47a1')
  };
  const quadro = (cor) => ret(0, 0, 120, 140, 18, cor);
  const FUNDOS = {
    ceu: () => quadro('#cdeeff') + elip(22, 26, 15, 8, '#fff') + elip(100, 52, 13, 7, '#fff'),
    cinza: () => quadro('#e4e7ea'),
    praia: () => quadro('#aee4ff') + circ(97, 24, 12, '#ffd54f') + caminho('M0 88Q30 78 60 88T120 88V108H0Z', '#29a9e0') + caminho('M0 104Q60 92 120 104V122Q120 140 102 140H18Q0 140 0 122Z', '#f4d58d'),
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
  const texto = (x, y, t, tamanho, cor) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="' + tamanho + '" fill="' + cor + '">' + t + '</text>';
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

  function rostoPessoa(pele, humor) {
    const olhos = humor === 'feliz'
      ? linha('M43 62q6-8 12 0M65 62q6-8 12 0', TRACO, 3.2)
      : circ(49, 61, 4, TRACO) + circ(71, 61, 4, TRACO) + circ(50.5, 59.5, 1.3, '#fff') + circ(72.5, 59.5, 1.3, '#fff');
    return circ(30, 63, 6, pele) + circ(90, 63, 6, pele) + elip(60, 62, 30, 33, pele) + '<g class="olhos">' + olhos + '</g>' +
      linha('M43 51q6-3 12-1M65 50q6-2 12 1', TRACO, 2.2) + linha('M59 66q-2 6 2 6', 'rgba(0,0,0,.28)', 2) +
      (humor === 'feliz' ? caminho('M49 78q11 15 22 0z', '#7a2e24') : linha('M51 79q9 8 18 0', TRACO, 2.8)) +
      circ(41, 72, 4.5, '#ff6f61', 'opacity=".35"') + circ(79, 72, 4.5, '#ff6f61', 'opacity=".35"');
  }

  function cabelos(estilo, cor) {
    const franja = caminho('M29 60Q25 27 60 26Q95 27 91 60Q86 43 76 40Q58 50 36 42Q31 48 29 60Z', cor);
    if (estilo === 'curto') return { atras: '', frente: franja };
    if (estilo === 'longo') return { atras: caminho('M26 58Q24 22 60 22Q96 22 94 58L99 104Q82 112 76 94H44Q38 112 21 104Z', cor), frente: franja };
    if (estilo === 'coque') return { atras: circ(60, 22, 13, cor), frente: franja };
    if (estilo === 'cacheado') {
      return {
        atras: [[31, 62], [89, 62], [30, 48], [90, 48]].map(([x, y]) => circ(x, y, 10, cor)).join(''),
        frente: [[34, 40], [43, 31], [55, 27], [67, 27], [78, 31], [86, 40]].map(([x, y]) => circ(x, y, 11, cor)).join('')
      };
    }
    if (estilo === 'moicano') return { atras: '', frente: caminho('M50 40Q46 14 60 12Q74 14 70 40Q60 34 50 40Z', cor) };
    return { atras: '', frente: '' };
  }

  function rostoCapivara(pelo, humor) {
    const olhos = humor === 'feliz'
      ? linha('M41 57q6-8 12 0M67 57q6-8 12 0', TRACO, 3.4)
      : circ(47, 55, 4.3, TRACO) + circ(73, 55, 4.3, TRACO) + circ(48.5, 53.5, 1.4, '#fff') + circ(74.5, 53.5, 1.4, '#fff');
    return elip(36, 35, 9, 11, pelo) + elip(84, 35, 9, 11, pelo) + elip(36, 37, 4, 6, 'rgba(0,0,0,.35)') + elip(84, 37, 4, 6, 'rgba(0,0,0,.35)') +
      ret(29, 29, 62, 70, 29, pelo) + ret(39, 63, 42, 33, 16, pelo) + ret(39, 63, 42, 33, 16, 'rgba(255,255,255,.32)') +
      '<g class="olhos">' + olhos + '</g>' + elip(52, 71, 3.2, 2.5, TRACO) + elip(68, 71, 3.2, 2.5, TRACO) +
      (humor === 'feliz' ? caminho('M51 81q9 12 18 0z', '#7a2e24') : linha('M52 82q8 7 16 0', TRACO, 2.6)) +
      circ(37, 68, 4.5, '#ff6f61', 'opacity=".4"') + circ(83, 68, 4.5, '#ff6f61', 'opacity=".4"');
  }

  /* opcoes: { humor, semFundo, rotulo } */
  BL.avatar = function (p, tamanho = 100, opcoes = {}) {
    const pessoa = opcao('tipo', p.tipo) === 'pessoa';
    const cor = (grupo) => BL.OPCOES[grupo].itens[opcao(grupo, p[grupo])][1];
    /* O pescoço e a parte de trás do cabelo ficam sob a roupa; a cabeça, sobre a gola. */
    let cabeca, atras = '';
    if (pessoa) {
      const pele = cor('pele');
      const cabelo = cabelos(opcao('cabelo', p.cabelo), cor('corCabelo'));
      atras = cabelo.atras + ret(51, 84, 18, 16, 6, pele);
      cabeca = rostoPessoa(pele, opcoes.humor) + cabelo.frente;
    } else {
      cabeca = rostoCapivara(cor('pelo'), opcoes.humor);
    }
    return '<svg class="avatar-svg" viewBox="0 0 120 140" width="' + tamanho + '" height="' + Math.round(tamanho * 7 / 6) + '" role="img" aria-label="' + BL.escapar(opcoes.rotulo || 'Personagem') + '">' +
      (opcoes.semFundo ? '' : peca('fundo', p.fundo) || FUNDOS.ceu()) + '<g class="av-cabeca">' + atras + '</g>' + (peca('roupa', p.roupa) || ROUPAS.verde()) + '<g class="av-cabeca">' + cabeca +
      (p.oculos ? '<g transform="translate(60 ' + (pessoa ? 61 : 55) + ')">' + peca('oculos', p.oculos) + '</g>' : '') +
      (p.chapeu ? '<g transform="translate(60 ' + (pessoa ? 31 : 32) + ')">' + peca('chapeu', p.chapeu) + '</g>' : '') +
      '</g></svg>';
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
