/* Itens dos animais: raridades, baús, prêmios, evolução, tier de forja e o efeito nas lutas. Cada item
   existe uma única vez na mochila; um repetido vira essência (usada com folhas para evoluir) e uma cópia
   (usada com essência para forjar o tier seguinte). Ver testes/itens.js. */
(function (raiz) {
  'use strict';

  const node = typeof module !== 'undefined' && module.exports;
  const F = node ? require('./fazenda-regras.js') : raiz.Fazenda;

  const MAX_NIVEL = 10;
  /* Cada nível acrescenta 10% do efeito inicial. */
  const POR_NIVEL = 0.1;
  /* Tier de forja: de I a V. Cada tier acima do primeiro multiplica os efeitos em mais 15%. */
  const TIERS = ['I', 'II', 'III', 'IV', 'V'];
  const MAX_TIER = TIERS.length;
  const POR_TIER = 0.15;
  /* Essência para sair do tier I em um item comum; cresce com o tier e com a raridade. */
  const ESSENCIA_DA_FORJA = 15;
  const RARIDADES = [
    { id: 'comum', nome: 'Comum', cor: '#8f9aa6', repetido: 5, peso: 1 },
    { id: 'raro', nome: 'Raro', cor: '#1cb0f6', repetido: 15, peso: 1.5 },
    { id: 'epico', nome: 'Épico', cor: '#a855f7', repetido: 40, peso: 2 },
    { id: 'lendario', nome: 'Lendário', cor: '#f5a300', repetido: 100, peso: 3 }
  ];
  /* Cada animal usa um item de cada tipo. */
  const TIPOS = { arma: 'Arma', armadura: 'Armadura', amuleto: 'Amuleto' };
  const EFEITOS = {
    vida: 'de vida', golpe: 'de dano nos golpes comuns', especial: 'de força nas habilidades',
    energia: 'de recarga de energia', furia: 'de ganho de fúria', vel: 'de velocidade'
  };

  /* "r": raridade; "efeitos": percentuais no nível 1. */
  const ITENS = {
    garra: { nome: 'Garra de ferro', tipo: 'arma', r: 0, efeitos: { golpe: 5 } },
    esporao: { nome: 'Esporão de bronze', tipo: 'arma', r: 0, efeitos: { golpe: 3, vel: 3 } },
    lamina: { nome: 'Lâmina de prata', tipo: 'arma', r: 1, efeitos: { golpe: 8, vel: 3 } },
    martelo: { nome: 'Martelo do trovão', tipo: 'arma', r: 2, efeitos: { golpe: 11, energia: 6 } },
    espada: { nome: 'Espada solar', tipo: 'arma', r: 3, efeitos: { golpe: 14, especial: 6, energia: 5 } },
    colete: { nome: 'Colete de couro', tipo: 'armadura', r: 0, efeitos: { vida: 5 } },
    escudo: { nome: 'Escudo de madeira', tipo: 'armadura', r: 0, efeitos: { vida: 3, furia: 4 } },
    peitoral: { nome: 'Peitoral de aço', tipo: 'armadura', r: 1, efeitos: { vida: 8, furia: 3 } },
    cristal: { nome: 'Escudo de cristal', tipo: 'armadura', r: 2, efeitos: { vida: 11, furia: 8 } },
    dragao: { nome: 'Armadura do dragão', tipo: 'armadura', r: 3, efeitos: { vida: 14, golpe: 5, furia: 6 } },
    sino: { nome: 'Sino de latão', tipo: 'amuleto', r: 0, efeitos: { especial: 5 } },
    trevo: { nome: 'Trevo da sorte', tipo: 'amuleto', r: 0, efeitos: { especial: 3, energia: 3 } },
    anel: { nome: 'Anel de safira', tipo: 'amuleto', r: 1, efeitos: { especial: 8, energia: 4 } },
    orbe: { nome: 'Orbe da tempestade', tipo: 'amuleto', r: 2, efeitos: { especial: 11, energia: 8 } },
    coroa: { nome: 'Coroa da lenda', tipo: 'amuleto', r: 3, efeitos: { especial: 14, vida: 5, furia: 8 } }
  };

  /* "chances": comum, raro, épico e lendário, em porcentagem. */
  const BAUS = {
    madeira: { nome: 'Baú de madeira', moeda: 'folhas', preco: 200, chances: [70, 25, 4.5, 0.5] },
    prata: { nome: 'Baú de prata', moeda: 'moedas', preco: 60, chances: [30, 50, 16, 4] },
    ouro: { nome: 'Baú de ouro', moeda: 'moedas', preco: 180, chances: [0, 40, 45, 15] }
  };
  /* Prêmios da Arena, por divisão, na primeira vitória; o campeão entrega uma raridade acima. */
  const CHANCES_ARENA = [[75, 22, 3, 0], [55, 35, 9, 1], [35, 45, 17, 3], [20, 45, 28, 7], [10, 40, 38, 12], [0, 35, 45, 20]];
  /* Vitórias repetidas e capturas: nem sempre há item. */
  const REPETIDA = { chance: 0.15, chances: [85, 14, 1, 0], essencia: 3 };
  const CAPTURA = { chance: 0.25, chances: [80, 17, 3, 0], essencia: 3 };

  const tem = (objeto, chave) => Object.prototype.hasOwnProperty.call(objeto, chave);
  const nivelValido = (n) => Math.max(1, Math.min(MAX_NIVEL, Math.floor(Number(n)) || 1));

  function mochila(estado) {
    if (!estado.mochila || typeof estado.mochila !== 'object') estado.mochila = {};
    const m = estado.mochila;
    if (!m.itens || typeof m.itens !== 'object') m.itens = {};
    m.essencia = Math.max(0, Math.floor(Number(m.essencia)) || 0);
    return m;
  }
  const possui = (estado, id) => tem(ITENS, id) && tem(mochila(estado).itens, id);
  const nivelDe = (estado, id) => (possui(estado, id) ? nivelValido(mochila(estado).itens[id].n) : 0);
  const tierValido = (t) => Math.max(1, Math.min(MAX_TIER, Math.floor(Number(t)) || 1));
  const copiasValidas = (c) => Math.max(0, Math.floor(Number(c)) || 0);
  const tierDe = (estado, id) => (possui(estado, id) ? tierValido(mochila(estado).itens[id].t) : 0);
  const copiasDe = (estado, id) => (possui(estado, id) ? copiasValidas(mochila(estado).itens[id].c) : 0);
  const donoDe = (estado, id) => {
    const em = possui(estado, id) ? mochila(estado).itens[id].em : '';
    return em && F.temBicho(estado, em) ? em : '';
  };

  /* Efeito de um item em um nível e em um tier, em porcentagem com uma casa decimal. */
  function efeitosDe(id, nivel, tier) {
    const k = (1 + POR_NIVEL * (nivelValido(nivel) - 1)) * (1 + POR_TIER * (tierValido(tier) - 1));
    return Object.fromEntries(Object.entries(ITENS[id].efeitos).map(([e, v]) => [e, Math.round(v * k * 10) / 10]));
  }

  /* Itens que o animal usa, um por tipo: [{ id, n, t }]. */
  function equipados(estado, bicho) {
    const usados = {};
    Object.keys(ITENS).forEach((id) => {
      if (donoDe(estado, id) === bicho && !usados[ITENS[id].tipo]) usados[ITENS[id].tipo] = { id, n: nivelDe(estado, id), t: tierDe(estado, id) };
    });
    return Object.values(usados);
  }

  /* Soma dos efeitos de uma lista [{ id, n, t }], como frações. Aceita listas recebidas de outro aparelho:
     ignora o que não conhece e conta um só item de cada tipo. */
  function bonus(lista) {
    const soma = Object.fromEntries(Object.keys(EFEITOS).map((e) => [e, 0])), usados = new Set();
    (Array.isArray(lista) ? lista : []).forEach((x) => {
      if (!x || !tem(ITENS, x.id) || usados.has(ITENS[x.id].tipo)) return;
      usados.add(ITENS[x.id].tipo);
      Object.entries(efeitosDe(x.id, x.n, x.t)).forEach(([e, v]) => { soma[e] += v / 100; });
    });
    return soma;
  }
  const bonusDe = (estado, bicho) => bonus(equipados(estado, bicho));

  /* Equipa o item no animal, retirando o que ele usava no mesmo tipo e levando o item de quem o usava. */
  function equipar(estado, id, bicho, agora) {
    if (!possui(estado, id) || !F.temBicho(estado, bicho) || donoDe(estado, id) === bicho) return false;
    const m = mochila(estado);
    Object.keys(m.itens).forEach((outro) => {
      if (tem(ITENS, outro) && m.itens[outro].em === bicho && ITENS[outro].tipo === ITENS[id].tipo) m.itens[outro].em = '';
    });
    m.itens[id].em = bicho;
    estado.vila.mexido = agora;
    return true;
  }
  function retirar(estado, id, agora) {
    if (!donoDe(estado, id)) return false;
    mochila(estado).itens[id].em = '';
    estado.vila.mexido = agora;
    return true;
  }

  /* Custo para subir do nível atual ao seguinte. */
  function custoDaEvolucao(estado, id) {
    const n = nivelDe(estado, id);
    if (!n || n >= MAX_NIVEL) return null;
    const peso = RARIDADES[ITENS[id].r].peso;
    return { essencia: Math.round((4 + 3 * n) * peso), folhas: Math.round(60 * n * peso) };
  }
  function evoluir(estado, id, agora) {
    const c = custoDaEvolucao(estado, id), m = mochila(estado);
    if (!c || m.essencia < c.essencia || estado.vila.folhas < c.folhas) return false;
    m.essencia -= c.essencia;
    estado.vila.folhas -= c.folhas;
    m.itens[id].n = nivelDe(estado, id) + 1;
    estado.vila.mexido = agora;
    return true;
  }

  /* Custo para forjar o tier seguinte: cópias do próprio item e essência. */
  function custoDaForja(estado, id) {
    const t = tierDe(estado, id);
    if (!t || t >= MAX_TIER) return null;
    return { copias: t, essencia: Math.round(ESSENCIA_DA_FORJA * t * RARIDADES[ITENS[id].r].peso) };
  }
  function forjar(estado, id, agora) {
    const c = custoDaForja(estado, id), m = mochila(estado);
    if (!c || copiasDe(estado, id) < c.copias || m.essencia < c.essencia) return false;
    m.essencia -= c.essencia;
    m.itens[id].c = copiasDe(estado, id) - c.copias;
    m.itens[id].t = tierDe(estado, id) + 1;
    estado.vila.mexido = agora;
    return true;
  }

  /* Sorteia um item conforme as chances de cada raridade; "acima" sobe a raridade sorteada. */
  function sortear(chances, sorteio, acima = 0) {
    let resto = sorteio() * chances.reduce((t, v) => t + v, 0), r = chances.length - 1;
    for (let k = 0; k < chances.length; k++) {
      if ((resto -= chances[k]) < 0) { r = k; break; }
    }
    r = Math.min(RARIDADES.length - 1, r + acima);
    const lista = Object.keys(ITENS).filter((id) => ITENS[id].r === r);
    return lista[Math.floor(sorteio() * lista.length) % lista.length];
  }

  /* Guarda o item. Um repetido vira essência e uma cópia para a forja. */
  function receber(estado, id) {
    const m = mochila(estado);
    if (tem(m.itens, id)) {
      const essencia = RARIDADES[ITENS[id].r].repetido;
      m.essencia += essencia;
      m.itens[id].c = copiasDe(estado, id) + 1;
      return { id, novo: false, essencia };
    }
    m.itens[id] = { n: 1, em: '', t: 1, c: 0 };
    return { id, novo: true, essencia: 0 };
  }

  /* O primeiro baú de madeira é de graça. */
  const precoDoBau = (estado, tipo) => (tipo === 'madeira' && !mochila(estado).presente ? 0 : BAUS[tipo].preco);
  const saldo = (estado, moeda) => (moeda === 'folhas' ? estado.vila.folhas : estado.moedas);
  function abrirBau(estado, tipo, agora, sorteio = Math.random) {
    if (!tem(BAUS, tipo)) return null;
    const bau = BAUS[tipo], preco = precoDoBau(estado, tipo);
    if (saldo(estado, bau.moeda) < preco) return null;
    if (bau.moeda === 'folhas') estado.vila.folhas -= preco;
    else estado.moedas -= preco;
    if (!preco) mochila(estado).presente = true;
    estado.vila.mexido = agora;
    return receber(estado, sortear(bau.chances, sorteio));
  }

  /* Prêmio de uma vitória sobre um bot: essência e, às vezes, um item. */
  function premiarBot(estado, n, divisao, campeao, primeira, sorteio = Math.random) {
    const essencia = primeira ? 10 + n : REPETIDA.essencia;
    mochila(estado).essencia += essencia;
    let item = null;
    if (primeira) item = receber(estado, sortear(CHANCES_ARENA[divisao], sorteio, campeao ? 1 : 0));
    else if (sorteio() < REPETIDA.chance) item = receber(estado, sortear(REPETIDA.chances, sorteio));
    return { essencia, item };
  }
  function premiarCaptura(estado, sorteio = Math.random) {
    mochila(estado).essencia += CAPTURA.essencia;
    const item = sorteio() < CAPTURA.chance ? receber(estado, sortear(CAPTURA.chances, sorteio)) : null;
    return { essencia: CAPTURA.essencia, item };
  }

  /* União de dois aparelhos: nenhum item se perde e valem o maior nível e o maior tier (com as cópias de
     quem forjou mais); a essência e quem usa cada item são os do aparelho usado por último. */
  function unir(destino, outro) {
    const meu = mochila(destino), dele = mochila(outro);
    Object.entries(dele.itens).forEach(([id, d]) => {
      if (!meu.itens[id]) { meu.itens[id] = { n: nivelValido(d.n), em: '', t: tierValido(d.t), c: copiasValidas(d.c) }; return; }
      const m = meu.itens[id];
      m.n = Math.max(nivelValido(m.n), nivelValido(d.n));
      /* Quem forjou gastou cópias: a contagem acompanha o tier que vale. */
      if (tierValido(d.t) > tierValido(m.t)) Object.assign(m, { t: tierValido(d.t), c: copiasValidas(d.c) });
    });
    if (dele.presente) meu.presente = true;
  }

  const Itens = {
    MAX_NIVEL, TIERS, MAX_TIER, tierDe, copiasDe, custoDaForja, forjar, RARIDADES, TIPOS, EFEITOS, ITENS, BAUS, CHANCES_ARENA, REPETIDA, CAPTURA,
    mochila, possui, nivelDe, donoDe, efeitosDe, equipados, bonus, bonusDe, equipar, retirar, custoDaEvolucao, evoluir,
    sortear, receber, precoDoBau, abrirBau, premiarBot, premiarCaptura, unir
  };
  if (node) module.exports = Itens;
  else raiz.Itens = Itens;
})(typeof window !== 'undefined' ? window : globalThis);
