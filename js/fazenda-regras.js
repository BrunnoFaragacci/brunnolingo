/* Regras da fazenda: tabelas e operações sobre o estado salvo. Não depende da tela (ver testes/fazenda.js). */
(function (raiz) {
  'use strict';

  const MIN = 60000, HORA = 60 * MIN;
  const CUSTO_LOTE = 10;
  const MAX_ADUBO = 30;
  const ADUBO_POR_LICAO = 3;
  const ENTREGAS_COM_MOEDAS = 10;
  const ESPERA_PEDIDO = 3 * MIN;

  /* "en" e "pt": singular e plural usados nos pedidos. */
  const PRODUTOS = {
    cenoura: { icone: '🥕', nome: 'Cenoura', palavra: 'carrot', en: ['carrot', 'carrots'], pt: ['cenoura', 'cenouras'], venda: 10, xp: 2 },
    trigo: { icone: '🌾', nome: 'Trigo', palavra: 'wheat', en: ['bunch of wheat', 'bunches of wheat'], pt: ['feixe de trigo', 'feixes de trigo'], venda: 18, xp: 3 },
    milho: { icone: '🌽', nome: 'Milho', palavra: 'corn', en: ['ear of corn', 'ears of corn'], pt: ['espiga de milho', 'espigas de milho'], venda: 50, xp: 6 },
    batata: { icone: '🥔', nome: 'Batata', palavra: 'potato', en: ['potato', 'potatoes'], pt: ['batata', 'batatas'], venda: 100, xp: 10 },
    tomate: { icone: '🍅', nome: 'Tomate', palavra: 'tomato', en: ['tomato', 'tomatoes'], pt: ['tomate', 'tomates'], venda: 180, xp: 15 },
    morango: { icone: '🍓', nome: 'Morango', palavra: 'strawberry', en: ['strawberry', 'strawberries'], pt: ['morango', 'morangos'], venda: 380, xp: 22 },
    girassol: { icone: '🌻', nome: 'Girassol', palavra: 'sunflower', en: ['sunflower', 'sunflowers'], pt: ['girassol', 'girassóis'], venda: 700, xp: 35 },
    abobora: { icone: '🎃', nome: 'Abóbora', palavra: 'pumpkin', en: ['pumpkin', 'pumpkins'], pt: ['abóbora', 'abóboras'], venda: 1500, xp: 55 },
    ovo: { icone: '🥚', nome: 'Ovo', palavra: 'egg', en: ['egg', 'eggs'], pt: ['ovo', 'ovos'], venda: 45, xp: 5 },
    leite: { icone: '🥛', nome: 'Leite', palavra: 'milk', en: ['bottle of milk', 'bottles of milk'], pt: ['garrafa de leite', 'garrafas de leite'], venda: 140, xp: 10 },
    la: { icone: '🧶', nome: 'Lã', palavra: 'wool', en: ['ball of wool', 'balls of wool'], pt: ['novelo de lã', 'novelos de lã'], venda: 350, xp: 20 },
    mel: { icone: '🍯', nome: 'Mel', palavra: 'honey', en: ['jar of honey', 'jars of honey'], pt: ['pote de mel', 'potes de mel'], venda: 1600, xp: 40 }
  };

  const CULTURAS = {
    cenoura: { nivel: 1, custo: 5, tempo: MIN },
    trigo: { nivel: 1, custo: 8, tempo: 3 * MIN },
    milho: { nivel: 2, custo: 20, tempo: 10 * MIN },
    batata: { nivel: 3, custo: 35, tempo: 30 * MIN },
    tomate: { nivel: 4, custo: 60, tempo: HORA },
    morango: { nivel: 5, custo: 120, tempo: 2 * HORA },
    girassol: { nivel: 6, custo: 200, tempo: 4 * HORA },
    abobora: { nivel: 7, custo: 400, tempo: 8 * HORA }
  };

  const ANIMAIS = {
    galinha: { icone: '🐔', nome: 'Galinha', palavra: 'chicken', nivel: 2, custo: 150, come: 'trigo', quantidade: 1, produto: 'ovo', tempo: 5 * MIN },
    vaca: { icone: '🐄', nome: 'Vaca', palavra: 'cow', nivel: 3, custo: 600, come: 'milho', quantidade: 1, produto: 'leite', tempo: 20 * MIN },
    ovelha: { icone: '🐑', nome: 'Ovelha', palavra: 'sheep', nivel: 5, custo: 1500, come: 'cenoura', quantidade: 3, produto: 'la', tempo: HORA },
    abelha: { icone: '🐝', nome: 'Colmeia', palavra: 'beehive', nivel: 7, custo: 3000, come: 'girassol', quantidade: 1, produto: 'mel', tempo: 2 * HORA }
  };

  const ENFEITES = {
    flor: { icone: '🌷', nome: 'Tulipa', palavra: 'tulip', custo: 40 },
    arvore: { icone: '🌳', nome: 'Árvore', palavra: 'tree', custo: 100 },
    pinheiro: { icone: '🌲', nome: 'Pinheiro', palavra: 'pine tree', custo: 120 },
    lanterna: { icone: '🏮', nome: 'Lanterna', palavra: 'lantern', custo: 200 },
    barraca: { icone: '⛺', nome: 'Barraca', palavra: 'tent', custo: 300 },
    fonte: { icone: '⛲', nome: 'Fonte', palavra: 'fountain', custo: 800 },
    estatua: { icone: '🗿', nome: 'Estátua', palavra: 'statue', custo: 1000 },
    casa: { icone: '🏡', nome: 'Casa de campo', palavra: 'cottage', custo: 2000 }
  };

  /* Protegem a fazenda nas batalhas. "limite": quantidade permitida em cada nível. */
  const DEFESAS = {
    cerca: { icone: '🚧', nome: 'Cerca', palavra: 'fence', nivel: 1, custo: 30, vida: 420, muro: true, limite: (n) => 4 + 2 * n, dica: 'barra os animais' },
    cao: { icone: '🐕', nome: 'Cão de guarda', palavra: 'guard dog', nivel: 1, custo: 120, vida: 380, dano: 20, ritmo: 0.8, alcance: 1.8, limite: (n) => 1 + Math.floor(n / 3), dica: 'morde quem se aproxima' },
    torre: { icone: '🗼', nome: 'Torre de vigia', palavra: 'watchtower', nivel: 3, custo: 700, vida: 500, dano: 26, ritmo: 0.9, alcance: 2.8, antiaerea: true, limite: (n) => Math.floor((n - 1) / 2), dica: 'alcança o falcão' },
    canhao: { icone: '💣', nome: 'Canhão de abóboras', palavra: 'cannon', nivel: 5, custo: 2200, vida: 600, dano: 50, ritmo: 1.8, alcance: 3.2, area: 0.9, limite: (n) => Math.floor((n - 3) / 2), dica: 'atinge vários de uma vez' }
  };
  const limiteDeDefesa = (id, nivel) => (DEFESAS[id] && nivel >= DEFESAS[id].nivel ? Math.max(0, DEFESAS[id].limite(nivel)) : 0);
  const quantasDefesas = (estado, id) => Object.values(estado.fazenda.lotes || {}).filter((i) => i.t === 'defesa' && i.e === id).length;

  const AREAS = [
    { colunas: 4, linhas: 4, custo: 0, nivel: 1 },
    { colunas: 5, linhas: 4, custo: 300, nivel: 2 },
    { colunas: 5, linhas: 5, custo: 1000, nivel: 3 },
    { colunas: 6, linhas: 5, custo: 3000, nivel: 5 },
    { colunas: 6, linhas: 6, custo: 8000, nivel: 6 }
  ];

  const XP_NIVEIS = [0, 20, 60, 140, 280, 500, 850, 1300];
  const xpDoNivel = (n) => (n <= XP_NIVEIS.length ? XP_NIVEIS[n - 1] : XP_NIVEIS[XP_NIVEIS.length - 1] + 600 * (n - XP_NIVEIS.length));
  const nivelDe = (xp) => { let n = 1; while (xp >= xpDoNivel(n + 1)) n++; return n; };

  /* O que passa a estar disponível em um nível. */
  function novidades(nivel) {
    const lista = [];
    Object.entries(CULTURAS).forEach(([id, c]) => { if (c.nivel === nivel) lista.push(PRODUTOS[id].icone + ' ' + PRODUTOS[id].nome); });
    Object.values(ANIMAIS).forEach((a) => { if (a.nivel === nivel) lista.push(a.icone + ' ' + a.nome); });
    Object.values(DEFESAS).forEach((d) => { if (d.nivel === nivel && nivel > 1) lista.push(d.icone + ' ' + d.nome); });
    if (AREAS.some((a) => a.nivel === nivel && a.custo)) lista.push('🗺️ Ampliação do terreno');
    return lista;
  }

  /* ---------- Criação ---------- */
  function criar(estado, agora) {
    const f = estado.fazenda;
    if (f.criada) return f;
    f.criada = true;
    const solo = (c, idade) => ({ t: 'solo', c: c || '', p: c ? agora - idade : 0, d: c ? CULTURAS[c].tempo : 0, a: false });
    f.lotes = {
      '1,1': solo('cenoura', CULTURAS.cenoura.tempo), '2,1': solo('cenoura', CULTURAS.cenoura.tempo),
      '1,2': solo('trigo', MIN), '2,2': solo(),
      '0,0': { t: 'enfeite', e: 'arvore' }, '3,0': { t: 'enfeite', e: 'flor' }
    };
    return f;
  }

  /* ---------- Consultas ---------- */
  const area = (estado) => AREAS[Math.max(0, Math.min(AREAS.length - 1, estado.fazenda.area))];
  const nivel = (estado) => nivelDe(estado.fazenda.xp);
  function dentro(estado, chave) {
    const [x, y] = String(chave).split(',').map(Number), a = area(estado);
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < a.colunas && y < a.linhas;
  }
  /* Situação de um lote: grama, vazio, crescendo, maduro, faminto, produzindo, pronto, enfeite ou defesa. */
  function situacao(item, agora) {
    if (!item) return { tipo: 'grama' };
    if (item.t === 'enfeite' || item.t === 'defesa') return { tipo: item.t };
    if (item.t === 'solo') {
      if (!item.c || !CULTURAS[item.c]) return { tipo: 'vazio' };
      const resta = item.p + item.d - agora;
      return resta <= 0 ? { tipo: 'maduro', resta: 0, parte: 1 } : { tipo: 'crescendo', resta, parte: Math.max(0, 1 - resta / item.d) };
    }
    const animal = ANIMAIS[item.a];
    if (!item.f) return { tipo: 'faminto' };
    const resta = item.f + animal.tempo - agora;
    return resta <= 0 ? { tipo: 'pronto', resta: 0, parte: 1 } : { tipo: 'produzindo', resta, parte: Math.max(0, 1 - resta / animal.tempo) };
  }
  const prontos = (estado, agora) => Object.entries(estado.fazenda.lotes || {})
    .filter(([k, item]) => dentro(estado, k) && ['maduro', 'pronto'].includes(situacao(item, agora).tipo)).length;

  /* Ação que o toque executa com a ferramenta "Cuidar". */
  function acaoDe(item, agora) {
    const s = situacao(item, agora).tipo;
    if (s === 'maduro' || s === 'pronto') return 'colher';
    if (s === 'crescendo') return item.a ? '' : 'regar';
    if (s === 'vazio') return 'plantar';
    if (s === 'faminto') return 'alimentar';
    return '';
  }

  /* ---------- Operações ---------- */
  const falha = (motivo) => ({ ok: false, motivo });
  function marcar(estado, agora) { estado.vila.mexido = agora; }
  function ganharXp(estado, xp) {
    const antes = nivel(estado);
    estado.fazenda.xp += xp;
    const depois = nivel(estado);
    if (depois === antes) return null;
    const moedas = 25 * (depois - antes);
    estado.moedas += moedas;
    estado.fazenda.adubo = Math.min(MAX_ADUBO, estado.fazenda.adubo + 2 * (depois - antes));
    let lista = [];
    for (let n = antes + 1; n <= depois; n++) lista = lista.concat(novidades(n));
    return { nivel: depois, moedas, novidades: lista };
  }

  function plantar(estado, chave, cultura, agora) {
    const f = estado.fazenda, c = CULTURAS[cultura], item = f.lotes[chave];
    if (!c || !dentro(estado, chave)) return falha('');
    if (item && (item.t !== 'solo' || item.c)) return falha('');
    if (nivel(estado) < c.nivel) return falha('Disponível no nível ' + c.nivel + ' da fazenda.');
    const custo = c.custo + (item ? 0 : CUSTO_LOTE);
    if (estado.vila.folhas < custo) return falha('Folhas insuficientes.');
    estado.vila.folhas -= custo;
    f.lotes[chave] = { t: 'solo', c: cultura, p: agora, d: c.tempo, a: false };
    marcar(estado, agora);
    return { ok: true, acao: 'plantar', custo, produto: cultura };
  }

  function colher(estado, chave, agora) {
    const f = estado.fazenda, item = f.lotes[chave], s = situacao(item, agora).tipo;
    if (!dentro(estado, chave) || (s !== 'maduro' && s !== 'pronto')) return falha('');
    const produto = s === 'maduro' ? item.c : ANIMAIS[item.a].produto;
    f.celeiro[produto] = (f.celeiro[produto] || 0) + 1;
    if (s === 'maduro') f.lotes[chave] = { t: 'solo', c: '', p: 0, d: 0, a: false };
    else item.f = 0;
    marcar(estado, agora);
    return { ok: true, acao: 'colher', produto, subiu: ganharXp(estado, PRODUTOS[produto].xp) };
  }

  /* Regar reduz em 30% o tempo que falta; vale uma vez por plantio. */
  function regar(estado, chave, agora) {
    const item = estado.fazenda.lotes[chave], s = situacao(item, agora);
    if (!dentro(estado, chave) || s.tipo !== 'crescendo' || item.a) return falha('');
    item.d = Math.round(agora - item.p + s.resta * 0.7);
    item.a = true;
    marcar(estado, agora);
    return { ok: true, acao: 'regar' };
  }

  /* O adubo amadurece a plantação na hora. */
  function adubar(estado, chave, agora) {
    const f = estado.fazenda, item = f.lotes[chave];
    if (!dentro(estado, chave) || situacao(item, agora).tipo !== 'crescendo') return falha('');
    if (f.adubo < 1) return falha('Você está sem adubo. Conclua uma lição para receber mais.');
    f.adubo--;
    item.d = Math.max(1, agora - item.p);
    marcar(estado, agora);
    return { ok: true, acao: 'adubar' };
  }

  function alimentar(estado, chave, agora) {
    const f = estado.fazenda, item = f.lotes[chave];
    if (!dentro(estado, chave) || situacao(item, agora).tipo !== 'faminto') return falha('');
    const a = ANIMAIS[item.a], tem = f.celeiro[a.come] || 0;
    if (tem < a.quantidade) {
      const p = PRODUTOS[a.come];
      return falha('Para alimentar, colha ' + a.quantidade + ' ' + p.pt[a.quantidade > 1 ? 1 : 0] + ' ' + p.icone + '.');
    }
    f.celeiro[a.come] = tem - a.quantidade;
    item.f = agora;
    marcar(estado, agora);
    return { ok: true, acao: 'alimentar', produto: a.come };
  }

  function cuidar(estado, chave, semente, agora) {
    const acao = dentro(estado, chave) ? acaoDe(estado.fazenda.lotes[chave], agora) : '';
    if (acao === 'colher') return colher(estado, chave, agora);
    if (acao === 'regar') return regar(estado, chave, agora);
    if (acao === 'plantar') return plantar(estado, chave, semente, agora);
    if (acao === 'alimentar') return alimentar(estado, chave, agora);
    return falha('');
  }

  const catalogo = (tipo, id) => (tipo === 'animal' ? ANIMAIS[id] : tipo === 'enfeite' ? ENFEITES[id] : tipo === 'defesa' ? DEFESAS[id] : tipo === 'solo' ? { custo: CUSTO_LOTE } : null);

  function construir(estado, chave, tipo, id, agora) {
    const f = estado.fazenda, modelo = catalogo(tipo, id);
    if (!modelo || !dentro(estado, chave) || f.lotes[chave]) return falha('');
    if (modelo.nivel && nivel(estado) < modelo.nivel) return falha('Disponível no nível ' + modelo.nivel + ' da fazenda.');
    if (tipo === 'defesa' && quantasDefesas(estado, id) >= limiteDeDefesa(id, nivel(estado))) return falha('Limite atingido neste nível: ' + limiteDeDefesa(id, nivel(estado)) + '.');
    if (estado.vila.folhas < modelo.custo) return falha('Folhas insuficientes.');
    estado.vila.folhas -= modelo.custo;
    f.lotes[chave] = tipo === 'animal' ? { t: 'animal', a: id, f: 0 } : tipo === 'solo' ? { t: 'solo', c: '', p: 0, d: 0, a: false } : { t: tipo, e: id };
    marcar(estado, agora);
    return { ok: true, acao: 'construir', custo: modelo.custo };
  }

  function mover(estado, de, para, agora) {
    const lotes = estado.fazenda.lotes;
    if (!dentro(estado, de) || !dentro(estado, para) || !lotes[de] || lotes[para]) return falha('');
    lotes[para] = lotes[de];
    delete lotes[de];
    marcar(estado, agora);
    return { ok: true, acao: 'mover' };
  }

  /* Animais, enfeites e defesas devolvem metade do preço; lotes não devolvem nada. */
  const valorDeVenda = (item) => (!item || item.t === 'solo' ? 0 : Math.floor(catalogo(item.t, item.a && item.t === 'animal' ? item.a : item.e).custo / 2));
  function remover(estado, chave, agora) {
    const item = estado.fazenda.lotes[chave];
    if (!dentro(estado, chave) || !item) return falha('');
    const folhas = valorDeVenda(item);
    estado.vila.folhas += folhas;
    delete estado.fazenda.lotes[chave];
    marcar(estado, agora);
    return { ok: true, acao: 'remover', folhas };
  }

  function vender(estado, produto, quantidade, agora) {
    const f = estado.fazenda, p = PRODUTOS[produto];
    const n = p ? Math.min(quantidade, f.celeiro[produto] || 0) : 0;
    if (n < 1) return falha('');
    f.celeiro[produto] -= n;
    const folhas = n * p.venda;
    estado.vila.folhas += folhas;
    marcar(estado, agora);
    return { ok: true, acao: 'vender', folhas };
  }

  function expandir(estado, agora) {
    const proxima = AREAS[estado.fazenda.area + 1];
    if (!proxima) return falha('O terreno já está no tamanho máximo.');
    if (nivel(estado) < proxima.nivel) return falha('Disponível no nível ' + proxima.nivel + ' da fazenda.');
    if (estado.vila.folhas < proxima.custo) return falha('Folhas insuficientes.');
    estado.vila.folhas -= proxima.custo;
    estado.fazenda.area++;
    marcar(estado, agora);
    return { ok: true, acao: 'expandir' };
  }

  function darAdubo(estado, n, agora) {
    const antes = estado.fazenda.adubo;
    estado.fazenda.adubo = Math.min(MAX_ADUBO, antes + n);
    marcar(estado, agora);
    return estado.fazenda.adubo - antes;
  }

  /* ---------- Pedidos dos vizinhos, em inglês ---------- */
  const VIZINHOS = [['👩‍🌾', 'Emma'], ['👨‍🍳', 'Mr. Baker'], ['👵', 'Grandma Rose'], ['👨‍🏫', 'Teacher Sam'], ['👩‍⚕️', 'Dr. Lucy'], ['👦', 'Tom']];
  const MODELOS = [
    ['Hi! I need {x}, please.', 'Olá! Preciso de {x}, por favor.'],
    ['Hello! Can I have {x}, please?', 'Olá! Pode me dar {x}, por favor?'],
    ['Good morning! I would like {x}.', 'Bom dia! Eu gostaria de {x}.'],
    ['Could you bring me {x}, please?', 'Pode me trazer {x}, por favor?']
  ];
  const NUMEROS = ['', 'one', 'two', 'three', 'four', 'five', 'six'];

  /* Só entram nos pedidos produtos que o usuário já consegue obter. */
  function disponiveis(estado) {
    const n = nivel(estado);
    const lista = Object.keys(CULTURAS).filter((id) => CULTURAS[id].nivel <= n);
    Object.values(estado.fazenda.lotes || {}).forEach((item) => {
      if (item.t === 'animal' && !lista.includes(ANIMAIS[item.a].produto)) lista.push(ANIMAIS[item.a].produto);
    });
    return lista;
  }

  function novoPedido(estado, sorteio) {
    const inteiro = (n) => Math.floor(sorteio() * n);
    const opcoes = disponiveis(estado), itens = {};
    const tipos = 1 + (opcoes.length > 1 && sorteio() < 0.5 ? 1 : 0);
    for (let i = 0; i < tipos; i++) {
      const restantes = opcoes.filter((id) => !itens[id]);
      const id = restantes[inteiro(restantes.length)];
      /* Produtos demorados são pedidos em menor quantidade. */
      const maximo = PRODUTOS[id].venda >= 300 ? 2 : PRODUTOS[id].venda >= 100 ? 3 : 6;
      itens[id] = 1 + inteiro(maximo);
    }
    return { v: inteiro(VIZINHOS.length), m: inteiro(MODELOS.length), itens, espera: 0 };
  }

  function atualizarPedidos(estado, agora, sorteio = Math.random) {
    const f = estado.fazenda;
    let mudou = false;
    for (let i = 0; i < 3; i++) {
      const p = f.pedidos[i];
      if (!p || (!p.itens && p.espera <= agora)) { f.pedidos[i] = novoPedido(estado, sorteio); mudou = true; }
    }
    return mudou;
  }

  function textoDoPedido(pedido) {
    const juntar = (partes, e) => partes.join(' ' + e + ' ');
    const en = Object.entries(pedido.itens).map(([id, n]) => NUMEROS[n] + ' ' + PRODUTOS[id].en[n > 1 ? 1 : 0]);
    const pt = Object.entries(pedido.itens).map(([id, n]) => n + ' ' + PRODUTOS[id].pt[n > 1 ? 1 : 0]);
    const modelo = MODELOS[pedido.m] || MODELOS[0];
    return { en: modelo[0].replace('{x}', juntar(en, 'and')), pt: modelo[1].replace('{x}', juntar(pt, 'e')), vizinho: VIZINHOS[pedido.v] || VIZINHOS[0] };
  }

  function premioDoPedido(estado, pedido, hoje) {
    const valor = Object.entries(pedido.itens).reduce((t, [id, n]) => t + PRODUTOS[id].venda * n, 0);
    const folhas = Math.round(valor * 1.5);
    const feitas = estado.fazenda.entregas.data === hoje ? estado.fazenda.entregas.n : 0;
    return { folhas, moedas: feitas < ENTREGAS_COM_MOEDAS ? Math.max(3, Math.min(15, Math.round(folhas / 60))) : 0, xp: Math.max(5, Math.round(folhas / 12)) };
  }

  const podeEntregar = (estado, pedido) => !!pedido && !!pedido.itens &&
    Object.entries(pedido.itens).every(([id, n]) => (estado.fazenda.celeiro[id] || 0) >= n);

  function entregar(estado, i, hoje, agora) {
    const f = estado.fazenda, pedido = f.pedidos[i];
    if (!podeEntregar(estado, pedido)) return falha('Ainda faltam produtos para este pedido.');
    const premio = premioDoPedido(estado, pedido, hoje);
    Object.entries(pedido.itens).forEach(([id, n]) => { f.celeiro[id] -= n; });
    estado.vila.folhas += premio.folhas;
    estado.moedas += premio.moedas;
    f.entregas = { data: hoje, n: (f.entregas.data === hoje ? f.entregas.n : 0) + 1 };
    f.pedidos[i] = { espera: agora + ESPERA_PEDIDO };
    marcar(estado, agora);
    return { ok: true, acao: 'entregar', premio, subiu: ganharXp(estado, premio.xp) };
  }

  function dispensar(estado, i, agora) {
    if (!estado.fazenda.pedidos[i] || !estado.fazenda.pedidos[i].itens) return falha('');
    estado.fazenda.pedidos[i] = { espera: agora + ESPERA_PEDIDO };
    marcar(estado, agora);
    return { ok: true, acao: 'dispensar' };
  }

  const Fazenda = {
    PRODUTOS, CULTURAS, ANIMAIS, ENFEITES, DEFESAS, AREAS, CUSTO_LOTE, MAX_ADUBO, ADUBO_POR_LICAO, limiteDeDefesa, quantasDefesas,
    xpDoNivel, nivelDe, nivel, area, dentro, situacao, acaoDe, prontos, valorDeVenda,
    criar, plantar, colher, regar, adubar, alimentar, cuidar, construir, mover, remover, vender, expandir, darAdubo,
    atualizarPedidos, textoDoPedido, premioDoPedido, podeEntregar, entregar, dispensar
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Fazenda;
  else raiz.Fazenda = Fazenda;
})(typeof window !== 'undefined' ? window : globalThis);
