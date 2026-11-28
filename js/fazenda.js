/* Fazenda da Capi: campo interativo, ferramentas, pedidos em inglês e celeiro. As regras ficam em fazenda-regras.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const S = BL.sprites;
  const esc = BL.escapar;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');

  const FERRAMENTAS = [['cuidar', '🖐️', 'Cuidar', 'Colher e regar'], ['plantar', '🌱', 'Plantar', 'Semear'], ['adubar', '🧪', 'Adubar', 'Amadurecer já'],
    ['construir', '🏗️', 'Construir', 'Colocar itens'], ['evoluir', '⬆️', 'Evoluir', 'Subir de nível'], ['mover', '↔️', 'Mover', 'Mudar ou tirar']];
  /* Painéis ao lado do campo, reunidos por assunto. Cada um: ícone, nome da aba e título. */
  const PAINEIS = {
    pedidos: ['📜', 'Pedidos', 'Pedidos dos vizinhos'], celeiro: ['📦', 'Celeiro', 'Celeiro'], animais: ['🐾', 'Capturar', 'Capturar animais'],
    batalha: ['⚔️', 'Atacar', 'Batalhas'], vila: ['🏘️', 'Vila', 'Vila da Capi'], premios: ['🎁', 'Prêmios', 'Prêmios']
  };
  const GRUPOS = [['Produção', ['pedidos', 'celeiro']], ['Batalhas', ['animais', 'batalha']], ['Extras', ['vila', 'premios']]];

  /* Escolhas da tela; não fazem parte do progresso salvo. */
  let ferramenta = 'cuidar', semente = 'cenoura', obra = { tipo: 'solo', id: '' };
  let selecionado = '', foco = '', painel = 'pedidos';
  /* O que está aberto na ferramenta Evoluir: ['item' | 'cultura' | 'bicho', id]. */
  let emFoco = null;
  const traduzidos = new Set();
  let gesto = null;
  let ondeCapi = '', quandoCapi = 0;
  /* Tempo, em ms, que a Capi permanece no lote antes de voltar para a beira do terreno. */
  const PAUSA_CAPI = 5000;

  const faz = () => BL.estado.fazenda;
  const folhas = () => BL.estado.vila.folhas;
  const num = (n) => BL.vila.formatar(n);

  function preparar() {
    const agora = Date.now();
    F.criar(BL.estado, agora);
    const mudou = F.atualizarPedidos(BL.estado, agora);
    if (concluir(agora, true) || mudou) BL.salvar();
  }

  /* Aplica as obras encerradas e avisa. Devolve se houve alguma. */
  function concluir(agora, semRedesenhar) {
    F.criar(BL.estado, agora);
    const daFazenda = F.concluirObras(BL.estado, agora);
    const prontas = daFazenda.concat(BL.vila.concluir(agora));
    if (!prontas.length) return false;
    BL.salvar();
    BL.aviso('🔨 ' + (prontas.length === 1 ? prontas[0].nome + ' agora está no nível ' + prontas[0].nivel + '.' : prontas.length + ' obras concluídas.'));
    const nova = daFazenda.find((o) => o.tipo === 'bicho' && o.nivel % 5 === 0);
    if (nova) novaAparencia(nova.id, nova.nivel);
    if (!semRedesenhar && $('.fazenda')) {
      refazer();
      trocar('.painel-fazenda', conteudoDoPainel());
      BL.vila.atualizar();
    }
    return true;
  }

  async function novaAparencia(id, nivel) {
    while (document.querySelector('.veu, .entrada, .sessao, .batalha-tela')) await new Promise((r) => setTimeout(r, 500));
    BL.som('vitoria');
    BL.confete();
    await BL.dialogo({
      titulo: 'Nova aparência!', texto: F.PERSONAGENS[id].nome + ' chegou ao nível ' + nivel + ' e mudou de visual.',
      conteudo: '<div class="premio-bicho">' + S.personagem(id, nivel, 'surge') + '</div>', botoes: [{ rotulo: 'Continuar', valor: true }]
    });
  }

  function tempo(ms) {
    const s = Math.max(1, Math.ceil(ms / 1000));
    if (s < 60) return s + ' s';
    const min = Math.ceil(s / 60);
    if (min < 60) return min + ' min';
    return Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + (min % 60) + ' min' : '');
  }

  /* ---------- Desenho do campo (visão isométrica) ---------- */
  const centro = (chave) => { const [x, y] = chave.split(',').map(Number); return [(x - y) * 50, (x + y) * 25]; };
  const losango = (cx, cy, l = 50, a = 25) => cx + ',' + (cy - a) + ' ' + (cx + l) + ',' + cy + ' ' + cx + ',' + (cy + a) + ' ' + (cx - l) + ',' + cy;

  /* Lotes do fundo para a frente, para a sobreposição correta. */
  function chaves() {
    const a = F.area(BL.estado), lista = [];
    for (let soma = 0; soma < a.colunas + a.linhas - 1; soma++) {
      for (let x = 0; x < a.colunas; x++) {
        const y = soma - x;
        if (y >= 0 && y < a.linhas) lista.push(x + ',' + y);
      }
    }
    return lista;
  }

  const estagio = (s) => (s.tipo === 'crescendo' ? (s.parte < 0.35 ? 'muda' : 'broto') : s.tipo);
  /* O cão de guarda usa o nível da coleção; os demais itens, o próprio. */
  const dadosDoNivel = (item) => (item.t === 'defesa' && item.e === 'cao' ? (faz().bichos || {}).cao : item);
  const ehCerca = (item) => !!item && item.t === 'defesa' && item.e === 'cerca';
  function sentido(chave) {
    const [x, y] = chave.split(',').map(Number), a = F.area(BL.estado);
    return S.sentidoDaCerca((i, j) => F.dentro(BL.estado, i + ',' + j) && ehCerca(faz().lotes[i + ',' + j]), x, y, a.colunas, a.linhas);
  }
  const assinatura = (item, s, chave) => (item ? [item.t, item.c || item.a || item.e, estagio(s), item.a === true, item.t === 'solo' ? '' : F.nivelDoItem(dadosDoNivel(item)), !!(dadosDoNivel(item) || {}).o, ehCerca(item) ? sentido(chave) : ''].join('|') : '');
  /* Marca do nível e, durante a obra, do martelo. */
  function selo(item) {
    const d = dadosDoNivel(item) || {}, n = F.nivelDoItem(d);
    return (n > 1 ? '<g class="selo"><circle cx="-31" cy="7" r="10"/><text x="-31" y="11">' + n + '</text></g>' : '') +
      (d.o ? '<g class="selo-obra"><text x="-27" y="-30">🔨</text></g>' : '');
  }
  const barra = (parte) => '<rect class="trilho" x="-22" y="18" width="44" height="6" rx="3"/><rect class="avanco" x="-22" y="18" width="' + (44 * parte).toFixed(1) + '" height="6" rx="3"/>';
  const bolha = (id, classe) => '<g class="bolha ' + classe + '"><circle cx="25" cy="-44" r="15"/>' + S.figura('item-' + id, 23, 25, -34) + '</g>';
  const sombra = (rx, ry, y = 7) => '<ellipse class="sombra" cx="0" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>';
  /* Figura de um produto nas listas. */
  const produto = (id) => S.icone('item-' + id);

  function desenhoDoItem(item, s, chave) {
    if (!item) return '';
    if (item.t === 'enfeite') return sombra(24, 8) + '<g class="enfeite ' + item.e + '">' + S.enfeite(item.e) + '</g>' + selo(item);
    if (item.t === 'defesa') return sombra(22, 8) + '<g class="defesa ' + item.e + '">' + S.defesa(item.e, F.nivelDoItem(dadosDoNivel(item)), ehCerca(item) ? sentido(chave) : '') + '</g>' + selo(item);
    if (item.t === 'animal') {
      const a = F.ANIMAIS[item.a];
      let extra = '';
      if (s.tipo === 'faminto') extra = bolha(a.come, 'fome');
      else if (s.tipo === 'pronto') extra = bolha(a.produto, 'maduro');
      else extra = barra(s.parte);
      const corpo = item.a === 'abelha' ? sombra(20, 7) + '<g class="animal ' + s.tipo + '">' + S.colmeia() + '</g>'
        : '<g class="animal ' + s.tipo + '"><g class="ator" data-ator="' + item.a + '" data-situacao="' + s.tipo + '">' + sombra(17, 5, 6) +
          '<g class="ator-corpo">' + S.animal(item.a) + '</g></g></g>';
      return '<polygon class="cercado" points="' + losango(0, 0, 44, 22) + '"/>' + corpo + extra + selo(item);
    }
    let html = '<polygon class="terra' + (item.a ? ' regada' : '') + '" points="' + losango(0, 0, 44, 22) + '"/>' +
      '<path class="sulco" d="M-29,-7L7,11M-18,-13L18,5M-7,-18L29,-1"/>';
    if (s.tipo === 'vazio') return html;
    html += '<g class="' + s.tipo + '">' + S.cultura(item.c, estagio(s)) + '</g>';
    if (s.tipo === 'maduro') return html + S.figura('item-brilho', 21, 29, -20, 'brilho');
    return html + barra(s.parte) + (item.a ? S.figura('item-agua', 18, -32, -8, 'pingo') : '');
  }

  /* Faixa de grama ao redor dos lotes, em fração de lote. */
  const MARGEM = 0.45;
  /* Lugar da Capi: ao lado do lote em que está trabalhando; depois, na faixa de grama à esquerda. */
  function capi() {
    if (ondeCapi && Date.now() - quandoCapi < PAUSA_CAPI && F.dentro(BL.estado, ondeCapi)) {
      const [cx, cy] = centro(ondeCapi);
      return [cx - 33, cy + 10];
    }
    const u = -0.72, v = F.area(BL.estado).linhas - 0.45;
    return [(u - v) * 50, (u + v) * 25];
  }

  /* Céu e borboletas dão vida ao campo; os movimentos estão no CSS. */
  const nuvem = (y, escala, i) => '<g transform="translate(0,' + y + ') scale(' + escala + ')"><g class="nuvem n' + i + '"><ellipse rx="30" ry="11"/><ellipse cx="-14" cy="-6" rx="16" ry="11"/><ellipse cx="10" cy="-9" rx="19" ry="13"/></g></g>';
  const borboleta = (x, y, i) => '<g transform="translate(' + x + ',' + y + ')"><g class="borboleta b' + i + '"><g class="asas"><path d="M0,0C-4,-10 -14,-7 -9,0C-13,6 -4,8 0,1C4,8 13,6 9,0C14,-7 4,-10 0,0Z"/></g><path class="corpinho" d="M0,-5V5"/></g></g>';

  function campo() {
    const agora = Date.now(), a = F.area(BL.estado), lista = chaves();
    /* Contorno do terreno: os lotes mais a faixa de grama. */
    const ponto = (u, v) => [(u - v) * 50, (u + v) * 25];
    const min = -0.5 - MARGEM, maxU = a.colunas - 0.5 + MARGEM, maxV = a.linhas - 0.5 + MARGEM;
    const topo = ponto(min, min), lado = ponto(maxU, min), ponta = ponto(maxU, maxV), base = ponto(min, maxV);
    const esquerda = base[0], direita = lado[0], fundo = ponta[1];
    const par = ([x, y], d = 0) => x + ',' + (y + d);
    BL.vidaFazenda.irPara(...capi());
    const onde = BL.vidaFazenda.posicao();

    return '<svg class="terreno" viewBox="' + (esquerda - 8) + ' -100 ' + (direita - esquerda + 16) + ' ' + (fundo + 122) + '" role="group" aria-label="Campo da fazenda">' +
      '<g class="ceu" aria-hidden="true">' + nuvem(-82, 1, 1) + nuvem(-62, 0.7, 2) + nuvem(-90, 0.55, 3) + '</g>' +
      '<polygon class="lateral-terra" points="' + [par(base), par(ponta), par(lado), par(lado, 16), par(ponta, 16), par(base, 16)].join(' ') + '"/>' +
      '<polygon class="gramado" points="' + [topo, lado, ponta, base].map((p) => par(p)).join(' ') + '"/>' +
      lista.map((k) => {
        const [cx, cy] = centro(k), [x, y] = k.split(',').map(Number);
        return '<polygon class="lote' + ((x + y) % 2 ? ' impar' : '') + '" data-lote="' + k + '" points="' + losango(cx, cy) + '" tabindex="0" role="button" aria-label="' + esc(descricao(k, true)) + '"/>';
      }).join('') +
      '<polygon class="selecao" points="' + (selecionado ? losango(...centro(selecionado)) : '') + '"/>' +
      '<g class="itens" aria-hidden="true">' + lista.map((k) => {
        const [cx, cy] = centro(k), item = faz().lotes[k], s = F.situacao(item, agora);
        return '<g transform="translate(' + cx + ',' + cy + ')"><g data-item="' + k + '" data-assinatura="' + assinatura(item, s, k) + '">' + desenhoDoItem(item, s, k) + '</g></g>';
      }).join('') + '</g>' +
      /* As marcas ficam sobre os itens, para aparecerem também nos lotes ocupados. */
      '<g class="alvos" aria-hidden="true" data-lista="' + alvos().join(';') + '">' + marcas(alvos()) + '</g>' +
      '<g class="fazendeiro parada" transform="translate(' + onde.x + ',' + onde.y + ')" aria-hidden="true">' + sombra(15, 5, 2) +
      '<g class="vira"><g class="capi-corpo">' + S.folha('capi', 60, 3) + '</g></g></g>' +
      '<g class="borboletas" aria-hidden="true">' + borboleta(esquerda * 0.55, -12, 1) + borboleta(direita * 0.5, fundo * 0.55, 2) + '</g>' +
      '<g class="flutuantes" aria-hidden="true"></g></svg>';
  }

  /* Com "semMarcacao" (rótulo para leitores de tela), usa texto e emojis; senão, as figuras. */
  function descricao(chave, semMarcacao) {
    const agora = Date.now(), item = faz().lotes[chave], s = F.situacao(item, agora);
    const en = (t) => (semMarcacao ? t : '<b lang="en">' + esc(t) + '</b>');
    const dos = (id) => (semMarcacao ? F.PRODUTOS[id].icone : produto(id));
    const de = (id, modelo) => (semMarcacao ? modelo.icone : S.retrato(id));
    if (s.tipo === 'grama') return 'Terreno livre';
    if (s.tipo === 'vazio') return 'Lote vazio: pronto para plantar';
    const nivelAtual = () => {
      const d = dadosDoNivel(item) || {};
      return ' · nível ' + F.nivelDoItem(d) + (d.o ? ' · em obra (' + tempo(d.o - agora) + ')' : '');
    };
    if (item.t === 'enfeite') { const e = F.ENFEITES[item.e]; return de(item.e, e) + ' ' + en(e.palavra) + ' (' + e.nome.toLowerCase() + ')' + nivelAtual(); }
    if (item.t === 'defesa') { const d = F.DEFESAS[item.e]; return de(item.e, d) + ' ' + en(d.palavra) + ' (' + d.nome.toLowerCase() + ') · ' + d.dica + nivelAtual(); }
    if (item.t === 'solo') {
      const p = F.PRODUTOS[item.c];
      return dos(item.c) + ' ' + en(p.palavra) + ' (' + p.nome.toLowerCase() + ') · nível ' + F.nivelDaCultura(BL.estado, item.c) + ' · ' +
        (s.tipo === 'maduro' ? 'hora de colher' : 'colheita em ' + tempo(s.resta) + (item.a ? ' · com água' : ''));
    }
    const a = F.ANIMAIS[item.a], p = F.PRODUTOS[a.produto];
    return de(item.a, a) + ' ' + en(a.palavra) + ' (' + a.nome.toLowerCase() + ') · ' +
      (s.tipo === 'faminto' ? 'precisa comer ' + a.quantidade + ' ' + dos(a.come)
        : s.tipo === 'pronto' ? dos(a.produto) + ' ' + en(p.palavra) + ' para recolher' : dos(a.produto) + ' em ' + tempo(s.resta)) + nivelAtual();
  }

  /* ---------- Onde a ferramenta atual pode agir ---------- */
  /* Devolve o que impede de colocar o item escolhido, ou vazio. */
  function impedimento() {
    if (obra.tipo === 'solo') return folhas() < F.CUSTO_LOTE ? 'Folhas insuficientes para um lote.' : '';
    const m = (obra.tipo === 'animal' ? F.ANIMAIS : obra.tipo === 'enfeite' ? F.ENFEITES : F.DEFESAS)[obra.id], n = F.nivel(BL.estado);
    if (m.nivel && n < m.nivel) return 'Disponível no nível ' + m.nivel + ' da fazenda.';
    if (m.bicho && !F.temBicho(BL.estado, obra.id)) return 'Capture o ' + m.nome.toLowerCase() + ' para colocá-lo na fazenda.';
    if (obra.tipo === 'defesa' && F.quantasDefesas(BL.estado, obra.id) >= F.limiteDeDefesa(obra.id, n)) return 'Limite deste item atingido neste nível da fazenda.';
    return folhas() < m.custo ? 'Folhas insuficientes para este item.' : '';
  }
  function ehAlvo(chave, agora) {
    const item = faz().lotes[chave], s = F.situacao(item, agora).tipo;
    const semear = F.CULTURAS[semente].custo, liberada = !F.CULTURAS[semente].nivel || F.nivel(BL.estado) >= F.CULTURAS[semente].nivel;
    if (ferramenta === 'cuidar') {
      const acao = F.acaoDe(item, agora);
      return !!acao && (acao !== 'plantar' || folhas() >= semear);
    }
    if (ferramenta === 'plantar') return liberada && ((s === 'vazio' && folhas() >= semear) || (s === 'grama' && folhas() >= semear + F.CUSTO_LOTE));
    if (ferramenta === 'adubar') return s === 'crescendo' && faz().adubo >= 1;
    if (ferramenta === 'construir') return !item && !impedimento();
    if (ferramenta === 'evoluir') {
      if (!item || (item.t === 'solo' && !item.c)) return false;
      const e = item.t === 'solo' ? F.evolucao(BL.estado, 'cultura', item.c) : item.t === 'defesa' && item.e === 'cao' ? F.evolucao(BL.estado, 'bicho', 'cao') : F.evolucao(BL.estado, 'item', chave);
      return !!e && !e.maximo && !e.obra;
    }
    return faz().lotes[selecionado] ? !item : !!item;
  }
  const alvos = () => { const agora = Date.now(); return chaves().filter((k) => ehAlvo(k, agora)); };
  const marcas = (lista) => lista.map((k) => '<polygon class="alvo" points="' + losango(...centro(k), 43, 21.5) + '"/>').join('');

  /* O que fazer agora, em uma frase. */
  function instrucao() {
    const n = alvos().length;
    if (ferramenta === 'cuidar') return n ? 'Toque nos lotes marcados para colher, regar, plantar ou alimentar.' : 'Nada para cuidar agora. Use "Plantar" ou "Construir".';
    if (ferramenta === 'plantar') return n ? 'Escolha a semente e toque nos lotes marcados.' : 'Não há lote livre ou faltam folhas para esta semente.';
    if (ferramenta === 'adubar') {
      if (faz().adubo < 1) return 'Você está sem adubo. Cada lição concluída rende ' + F.ADUBO_POR_LICAO + ' porções.';
      return n ? 'Toque em uma plantação marcada para amadurecê-la na hora.' : 'Não há plantação crescendo agora.';
    }
    if (ferramenta === 'construir') return impedimento() || (n ? 'Escolha o item e toque em um lote marcado.' : 'Não há espaço livre. Mova ou remova um item, ou amplie o terreno.');
    if (ferramenta === 'evoluir') return 'Toque em um item marcado no campo ou escolha uma plantação.';
    return faz().lotes[selecionado] ? 'Toque em um lote marcado para mover o item, ou remova-o.' : 'Toque no item que deseja mover ou remover.';
  }

  /* ---------- Cabeçalho, ferramentas e paleta ---------- */
  function status() {
    const f = faz(), n = F.nivel(BL.estado), de = F.xpDoNivel(n), ate = F.xpDoNivel(n + 1);
    return '<span class="nivel-fazenda">Nível ' + n + '</span><div class="barra amarela" title="Experiência da fazenda"><div class="barra-cheia" style="width:' +
      (100 * (f.xp - de) / (ate - de)) + '%"></div><em>' + (f.xp - de) + ' / ' + (ate - de) + '</em></div>' +
      '<span class="recurso" title="Folhas">' + S.icone('item-folha') + num(folhas()) + '</span><span class="recurso" title="Porções de adubo">' + S.icone('item-adubo') + Number(f.adubo) + '</span>';
  }

  const ferramentas = () => FERRAMENTAS.map(([id, icone, nome, resumo], i) =>
    '<button type="button" data-faz="ferramenta" data-id="' + id + '" aria-pressed="' + (id === ferramenta) + '" title="' + nome + ' (tecla ' + (i + 1) + ')"><span>' + icone + '</span><b>' + nome + '</b><small>' + resumo + '</small></button>').join('');

  function cartela(acao, id, icone, nome, detalhe, marcado, bloqueado) {
    return '<button type="button" class="cartela" data-faz="' + acao + '" data-id="' + id + '" aria-pressed="' + marcado + '"' + (bloqueado ? ' disabled' : '') + '>' +
      '<span>' + (bloqueado ? '🔒' : icone) + '</span><b>' + nome + '</b><small>' + (bloqueado || detalhe) + '</small></button>';
  }

  const paleta = () => '<p class="instrucao" aria-live="polite">' + esc(instrucao()) + '</p>' + opcoes();

  function opcoes() {
    const n = F.nivel(BL.estado), bloqueio = (m) => (m.nivel && n < m.nivel ? 'Nível ' + m.nivel : '');
    if (ferramenta === 'cuidar') {
      const p = F.PRODUTOS[semente];
      return '<button type="button" class="chip" data-faz="ferramenta" data-id="plantar">Em lote vazio, plantar: ' + produto(semente) + ' ' + p.nome + ' (trocar)</button>';
    }
    if (ferramenta === 'plantar') {
      return '<h3>Sementes</h3><div class="cartelas">' + Object.entries(F.CULTURAS).map(([id, c]) => {
        const p = F.PRODUTOS[id];
        return cartela('semente', id, produto(id), '<span lang="en">' + p.palavra + '</span>', c.custo + ' 🍃 · ' + tempo(F.tempoDaCultura(BL.estado, id)) + '<br>vende por ' + F.vendaDe(BL.estado, id), id === semente, bloqueio(c));
      }).join('') + '</div><p class="sub">Plantar na grama abre um novo lote (+' + F.CUSTO_LOTE + ' 🍃).</p>';
    }
    if (ferramenta === 'adubar') {
      return '<p class="sub">Você tem <b>' + Number(faz().adubo) + '</b> porções de adubo.</p><a class="botao azul pequeno" href="#/aprender">Fazer uma lição</a>';
    }
    if (ferramenta === 'construir') {
      const marcado = (tipo, id) => obra.tipo === tipo && obra.id === id;
      const proxima = F.AREAS[faz().area + 1];
      const falta = proxima && (n < proxima.nivel ? 'nível ' + proxima.nivel : folhas() < proxima.custo ? 'faltam folhas' : '');
      const grupo = (titulo, cartelas) => '<h3>' + titulo + '</h3><div class="cartelas">' + cartelas + '</div>';
      return grupo('Terreno e defesas', cartela('obra', 'solo:', '<i class="ico-lote"></i>', 'Lote', F.CUSTO_LOTE + ' 🍃', marcado('solo', '')) +
        Object.entries(F.DEFESAS).map(([id, d]) => cartela('obra', 'defesa:' + id, S.retrato(id), '<span lang="en">' + d.palavra + '</span>',
          (d.bicho ? 'Seu animal' : num(d.custo) + ' 🍃') + '<br>' + F.quantasDefesas(BL.estado, id) + ' de ' + F.limiteDeDefesa(id, n), marcado('defesa', id),
          d.bicho && !F.temBicho(BL.estado, id) ? 'Capture-o' : bloqueio(d))).join('')) +
        grupo('Animais da fazenda', Object.entries(F.ANIMAIS).map(([id, a]) => cartela('obra', 'animal:' + id, S.retrato(id), '<span lang="en">' + a.palavra + '</span>',
          num(a.custo) + ' 🍃<br>' + produto(a.come) + ' → ' + produto(a.produto), marcado('animal', id), bloqueio(a))).join('')) +
        grupo('Enfeites', Object.entries(F.ENFEITES).map(([id, e]) => cartela('obra', 'enfeite:' + id, S.retrato(id), '<span lang="en">' + e.palavra + '</span>',
          num(e.custo) + ' 🍃', marcado('enfeite', id))).join('')) +
        (proxima ? '<button type="button" class="botao contorno pequeno" data-faz="expandir"' + (falta ? ' disabled' : '') + '>🗺️ Ampliar para ' + proxima.colunas + '×' + proxima.linhas +
          ' · ' + num(proxima.custo) + ' 🍃' + (falta ? ' (' + falta + ')' : '') + '</button>' : '<p class="sub">O terreno está no tamanho máximo.</p>');
    }
    if (ferramenta === 'evoluir') {
      const aberta = emFoco ? BL.bichos.ficha(...emFoco) : '';
      return aberta + '<h3>Plantações</h3><div class="cartelas">' + Object.entries(F.CULTURAS).map(([id, c]) => cartela('cultura', id, produto(id), '<span lang="en">' + F.PRODUTOS[id].palavra + '</span>',
          'nível ' + F.nivelDaCultura(BL.estado, id), !!emFoco && emFoco[0] === 'cultura' && emFoco[1] === id, bloqueio(c))).join('') + '</div>';
    }
    const item = faz().lotes[selecionado];
    if (!item) return '';
    const valor = F.valorDeVenda(item);
    return '<div class="acoes">' +
      '<button type="button" class="botao vermelho pequeno" data-faz="remover">Remover' + (valor ? ' (+' + num(valor) + ' 🍃)' : '') + '</button>' +
      '<button type="button" class="botao contorno pequeno" data-faz="cancelar">Cancelar</button></div>';
  }

  /* ---------- Painéis ---------- */
  function pedidos() {
    return '<p class="sub">Leia ou ouça o pedido em inglês e entregue os produtos do celeiro.</p>' + faz().pedidos.map((p, i) => {
      if (!p.itens) return '<div class="cartao pedido vazio">⏳ Novo pedido em <span data-espera="' + i + '">' + tempo(p.espera - Date.now()) + '</span></div>';
      const t = F.textoDoPedido(p), premio = F.premioDoPedido(BL.estado, p, BL.dia()), aberto = traduzidos.has(t.en);
      return '<div class="cartao pedido"><div class="vizinho"><span>' + t.vizinho[0] + '</span><strong>' + t.vizinho[1] + '</strong></div>' +
        '<div class="fala-pedido"><button type="button" class="audio mini" data-falar="' + esc(t.en) + '" aria-label="Ouvir o pedido">🔊</button><p lang="en">' + esc(t.en) + '</p></div>' +
        (aberto ? '<p class="traducao">' + esc(t.pt) + '</p>' : '<button type="button" class="ligacao" data-faz="traduzir" data-id="' + i + '">Ver tradução</button>') +
        '<div class="itens-pedido">' + Object.entries(p.itens).map(([id, n]) => {
          const tem = faz().celeiro[id] || 0;
          return '<span class="' + (tem >= n ? 'tem' : '') + '">' + produto(id) + ' ' + Math.min(tem, n) + '/' + n + '</span>';
        }).join('') + '</div><p class="recompensa">🍃 ' + num(premio.folhas) + (premio.moedas ? ' · 🪙 ' + premio.moedas : '') + ' · ⭐ ' + premio.xp + '</p><div class="acoes">' +
        '<button type="button" class="botao pequeno" data-faz="entregar" data-id="' + i + '"' + (F.podeEntregar(BL.estado, p) ? '' : ' disabled') + '>Entregar</button>' +
        '<button type="button" class="botao texto pequeno" data-faz="dispensar" data-id="' + i + '">Dispensar</button></div></div>';
    }).join('');
  }

  function celeiro() {
    const guardados = Object.entries(faz().celeiro).filter(([id, n]) => F.PRODUTOS[id] && n > 0);
    if (!guardados.length) return '<div class="cartao centro">O celeiro está vazio. Colha plantações para enchê-lo.</div>';
    return '<p class="sub">Venda os produtos ou guarde-os para os pedidos e os animais.</p><div class="cartao">' + guardados.map(([id, n]) => {
      const p = F.PRODUTOS[id];
      return '<div class="item produto-celeiro"><span class="icone">' + produto(id) + '</span><div><strong>' + p.nome + ' × ' + Number(n) + '</strong><small lang="en">' + p.palavra + '</small></div>' +
        '<button type="button" class="botao pequeno contorno" data-faz="vender" data-id="' + id + '">1 por ' + num(F.vendaDe(BL.estado, id)) + '</button>' +
        '<button type="button" class="botao pequeno" data-faz="vender-tudo" data-id="' + id + '">Tudo +' + num(F.vendaDe(BL.estado, id) * n) + '</button></div>';
    }).join('') + '</div>';
  }

  const conteudoDoPainel = () => '<h2 class="titulo-painel">' + PAINEIS[painel][2] + '</h2>' +
    ({ pedidos, celeiro, animais: () => BL.bichos.painel(), batalha: () => BL.batalha.painel(), vila: () => BL.vila.producao(), premios: () => BL.vila.premios() })[painel]();

  function abas() {
    const aviso = { animais: BL.bichos.haCaptura(), pedidos: faz().pedidos.some((p) => F.podeEntregar(BL.estado, p)), vila: BL.vila.armazemCheio(), premios: BL.vila.temPremio() };
    const aba = (id) => '<button type="button" role="tab" data-faz="painel" data-id="' + id + '" aria-selected="' + (id === painel) + '"><span>' + PAINEIS[id][0] + '</span>' + PAINEIS[id][1] +
      (aviso[id] ? '<i class="alerta"></i>' : '') + '</button>';
    return GRUPOS.map(([nome, ids]) => '<div class="grupo-abas" role="presentation"><small>' + nome + '</small><div role="presentation">' + ids.map(aba).join('') + '</div></div>').join('');
  }

  function tela() {
    preparar();
    BL.vidaFazenda.ligar();
    return '<div class="fazenda"><div class="coluna-campo"><h1>Fazenda da Capi</h1><div class="status-fazenda">' + status() + '</div>' +
      '<div class="campo">' + campo() + '</div><p class="info-lote" aria-live="polite">' + info() + '</p>' +
      '<div class="caixa-ferramentas"><div class="ferramentas" role="group" aria-label="Ferramentas">' + ferramentas() + '</div><div class="paleta">' + paleta() + '</div></div></div>' +
      '<div class="coluna-painel"><div class="abas-fazenda" role="tablist">' + abas() + '</div><div class="painel-fazenda">' + conteudoDoPainel() + '</div></div></div>';
  }

  function info() {
    if (foco && F.dentro(BL.estado, foco)) return descricao(foco);
    const n = F.prontos(BL.estado, Date.now());
    return n ? n + (n === 1 ? ' item pronto para colher.' : ' itens prontos para colher.') : 'Toque em um lote para ver os detalhes.';
  }

  const $ = (s) => document.querySelector(s);
  function trocar(seletor, html) {
    const el = $(seletor);
    if (el && el.innerHTML !== html) el.innerHTML = html;
  }

  /* Atualiza somente o que mudou, sem redesenhar a página (o arraste continua válido). */
  function atualizarCampo() {
    const agora = Date.now();
    document.querySelectorAll('.campo [data-item]').forEach((g) => {
      const chave = g.dataset.item, item = faz().lotes[chave], s = F.situacao(item, agora), nova = assinatura(item, s, chave);
      if (g.dataset.assinatura !== nova) {
        g.dataset.assinatura = nova;
        g.innerHTML = desenhoDoItem(item, s, chave);
        /* O que mudou surge com um pequeno salto. */
        if (g.animate && !calmo.matches) g.animate([{ transform: 'scale(.72)' }, { transform: 'scale(1.1)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' });
        const lote = $('.campo [data-lote="' + chave + '"]');
        if (lote) lote.setAttribute('aria-label', descricao(chave, true));
      } else {
        const avanco = g.querySelector('.avanco');
        if (avanco) avanco.setAttribute('width', (44 * s.parte).toFixed(1));
      }
    });
    const camada = $('.campo .alvos'), lista = alvos();
    if (camada && camada.dataset.lista !== lista.join(';')) {
      camada.dataset.lista = lista.join(';');
      camada.innerHTML = marcas(lista);
    }
    const aviso = $('.paleta .instrucao');
    if (aviso && aviso.textContent !== instrucao()) aviso.textContent = instrucao();
    const selecao = $('.campo .selecao');
    if (selecao) selecao.setAttribute('points', selecionado ? losango(...centro(selecionado)) : '');
    BL.vidaFazenda.irPara(...capi());
  }

  function refazer() {
    if (!$('.fazenda')) return;
    atualizarCampo();
    trocar('.status-fazenda', status());
    trocar('.info-lote', info());
    trocar('.ferramentas', ferramentas());
    trocar('.paleta', paleta());
    trocar('.abas-fazenda', abas());
    /* A vila atualiza os próprios números; redesenhar o painel a cada toque atrapalharia a Capi. */
    if (['pedidos', 'celeiro', 'animais', 'batalha'].includes(painel)) trocar('.painel-fazenda', conteudoDoPainel());
    BL.atualizarIndicadores();
  }

  /* ---------- Ações no campo ---------- */
  const SVG = 'http://www.w3.org/2000/svg';
  /* Aviso que sobe do lote: figura e, abaixo dela, um texto curto. */
  function flutuar(chave, texto, figura) {
    const camada = $('.campo .flutuantes');
    if (!camada) return;
    const [cx, cy] = centro(chave);
    const g = document.createElementNS(SVG, 'g');
    g.setAttribute('transform', 'translate(' + cx + ',' + (cy - 20) + ')');
    g.innerHTML = '<g class="sobe-campo">' + (figura ? S.figura(figura, 30, 0, -8) : '') + '<text y="0"></text></g>';
    g.querySelector('text').textContent = texto;
    camada.appendChild(g);
    setTimeout(() => g.remove(), 1100);
  }

  /* Partículas que saltam do lote: terra, água ou brilho, conforme a cor. */
  function estalo(chave, cor) {
    const camada = $('.campo .flutuantes');
    if (!camada || calmo.matches) return;
    const [cx, cy] = centro(chave);
    for (let i = 0; i < 9; i++) {
      const p = document.createElementNS(SVG, 'circle');
      p.setAttribute('r', (2 + Math.random() * 2.5).toFixed(1));
      p.setAttribute('fill', cor);
      camada.appendChild(p);
      const x = cx + (Math.random() - 0.5) * 70, alto = cy - 18 - Math.random() * 34;
      p.animate([{ transform: 'translate(' + cx + 'px,' + (cy - 4) + 'px)', opacity: 1 },
        { transform: 'translate(' + (cx + x) / 2 + 'px,' + alto + 'px)', opacity: 1, offset: 0.5 },
        { transform: 'translate(' + x + 'px,' + (cy + Math.random() * 12) + 'px)', opacity: 0 }], { duration: 560, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(() => p.remove(), 580);
    }
  }

  /* O produto colhido voa até a aba do celeiro. */
  function voar(chave, id) {
    const svg = $('.campo .terreno'), alvo = $('.abas-fazenda [data-id="celeiro"]');
    if (!svg || !alvo || calmo.matches) return;
    const de = new DOMPoint(...centro(chave)).matrixTransform(svg.getScreenCTM()), r = alvo.getBoundingClientRect();
    const img = BL.el(produto(id));
    img.classList.add('voador');
    img.style.left = de.x + 'px';
    img.style.top = de.y + 'px';
    document.body.appendChild(img);
    const dx = r.left + r.width / 2 - de.x, dy = r.top + r.height / 2 - de.y;
    const em = (x, y, escala) => ({ transform: 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) scale(' + escala + ')' });
    img.animate([em(0, 0, 0.6), Object.assign(em(dx * 0.4, dy * 0.4 - 80, 1.3), { offset: 0.45 }), em(dx, dy, 0.5)], { duration: 750, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => img.remove(), 770);
  }

  function efeito(r, chave) {
    const p = r.produto && F.PRODUTOS[r.produto];
    /* Texto, figura e cor das partículas de cada ação. */
    const avisos = {
      colher: () => ['+1 ' + p.palavra, 'item-' + r.produto, '#ffd21f'],
      plantar: () => ['−' + r.custo, 'item-folha', '#8a5a30'],
      regar: () => ['water', 'item-agua', '#4fc3f7'],
      adubar: () => ['', 'item-brilho', '#ffd21f'],
      alimentar: () => ['😋', '', '#ff8a80'],
      construir: () => ['−' + num(r.custo), 'item-folha', '#c89a64']
    };
    if (avisos[r.acao]) {
      const [texto, figura, cor] = avisos[r.acao]();
      flutuar(chave, texto, figura);
      estalo(chave, cor);
      BL.vidaFazenda.trabalho();
    }
    if (r.acao === 'colher') voar(chave, r.produto);
    const agora = Date.now();
    if (!gesto || agora - gesto.som > 120) {
      BL.som(r.acao === 'colher' ? 'certo' : 'toque');
      BL.vibrar(15);
      if (gesto) gesto.som = agora;
    }
    /* A palavra em inglês é falada uma vez por gesto. */
    if (gesto && !gesto.falou && (r.acao === 'colher' || r.acao === 'plantar') && p) {
      gesto.falou = true;
      BL.falar(p.palavra);
    }
    if (r.subiu && gesto) gesto.subiu = r.subiu;
  }

  function aplicar(chave, primeiro) {
    if (!gesto || gesto.feitos.has(chave)) return;
    gesto.feitos.add(chave);
    foco = chave;
    const agora = Date.now(), item = faz().lotes[chave], s = F.situacao(item, agora);
    let r = null;
    if (ferramenta === 'cuidar') {
      const acao = F.acaoDe(item, agora);
      /* O arraste repete somente a primeira ação do gesto. */
      if (acao && (!gesto.acao || gesto.acao === acao)) { gesto.acao = acao; r = F.cuidar(BL.estado, chave, semente, agora); }
    } else if (ferramenta === 'plantar') {
      if (s.tipo === 'grama' || s.tipo === 'vazio') r = F.plantar(BL.estado, chave, semente, agora);
    } else if (ferramenta === 'adubar') {
      if (s.tipo === 'crescendo') r = F.adubar(BL.estado, chave, agora);
    } else if (ferramenta === 'construir') {
      /* Somente lotes e cercas podem ser criados em sequência, arrastando. */
      if (!item && (primeiro || obra.tipo === 'solo' || obra.id === 'cerca')) r = F.construir(BL.estado, chave, obra.tipo, obra.id, agora);
    } else if (ferramenta === 'evoluir') {
      if (primeiro && item) {
        emFoco = item.t === 'solo' ? (item.c ? ['cultura', item.c] : null) : item.t === 'defesa' && item.e === 'cao' ? ['bicho', 'cao'] : ['item', chave];
        selecionado = emFoco ? chave : '';
        BL.som('toque');
      }
    } else if (primeiro) {
      if (item) selecionado = selecionado === chave ? '' : chave;
      else if (selecionado) { r = F.mover(BL.estado, selecionado, chave, agora); selecionado = ''; }
    }
    if (r && r.ok) { ondeCapi = chave; quandoCapi = Date.now(); efeito(r, chave); }
    else if (r && r.motivo && !gesto.avisou) { gesto.avisou = true; BL.som('errado'); BL.aviso(r.motivo); }
    atualizarCampo();
    trocar('.status-fazenda', status());
    trocar('.info-lote', info());
    if (ferramenta === 'evoluir') trocar('.paleta', paleta());
  }

  async function celebrar(subiu) {
    BL.som('vitoria');
    BL.confete();
    await BL.dialogo({
      titulo: 'Fazenda no nível ' + subiu.nivel + '!',
      texto: 'Você ganhou ' + subiu.moedas + ' moedas e adubo.',
      conteudo: '<div class="chama">🎉</div>',
      corpo: subiu.novidades.length ? '<p><strong>Novidades:</strong> ' + subiu.novidades.map(esc).join(' · ') + '</p>' : '',
      botoes: [{ rotulo: 'Continuar', valor: true }]
    });
  }

  const iniciarGesto = () => { gesto = { feitos: new Set(), acao: '', avisou: false, falou: false, som: 0, subiu: null }; };
  function encerrarGesto() {
    if (!gesto) return;
    const subiu = gesto.subiu;
    gesto = null;
    F.atualizarPedidos(BL.estado, Date.now());
    BL.salvar();
    refazer();
    if (subiu) celebrar(subiu);
  }

  const loteEm = (el) => (el && el.closest ? el.closest('.campo [data-lote]') : null);
  document.addEventListener('pointerdown', (ev) => {
    const lote = loteEm(ev.target);
    if (!lote || ev.button > 0 || !ev.isPrimary) return;
    ev.preventDefault();
    iniciarGesto();
    aplicar(lote.dataset.lote, true);
  });
  document.addEventListener('pointermove', (ev) => {
    if (!gesto || !ev.isPrimary) return;
    const lote = loteEm(document.elementFromPoint(ev.clientX, ev.clientY));
    if (lote) aplicar(lote.dataset.lote, false);
  });
  document.addEventListener('pointerup', encerrarGesto);
  document.addEventListener('pointercancel', encerrarGesto);
  /* Computador: passar o mouse mostra os detalhes do lote. */
  document.addEventListener('pointerover', (ev) => {
    const lote = loteEm(ev.target);
    if (!lote || ev.pointerType !== 'mouse') return;
    foco = lote.dataset.lote;
    trocar('.info-lote', info());
  });

  /* ---------- Botões ---------- */
  function resultado(r, som) {
    if (!r.ok) { if (r.motivo) BL.aviso(r.motivo); return false; }
    BL.som(som || 'certo');
    BL.salvar();
    return true;
  }

  async function agir(acao, id) {
    const agora = Date.now(), e = BL.estado;
    if (acao === 'ferramenta') { ferramenta = id; selecionado = ''; emFoco = null; BL.som('toque'); }
    else if (acao === 'cultura') { emFoco = ['cultura', id]; selecionado = ''; BL.som('toque'); BL.falar(F.PRODUTOS[id].palavra); }
    else if (acao === 'evoluir') {
      const [tipo, ...resto] = id.split(':');
      const r = F.evoluir(e, tipo, resto.join(':'), agora);
      if (resultado(r)) {
        BL.aviso('Obra iniciada: ' + r.nome + ' fica pronto em ' + tempo(r.tempo) + '.');
        if (painel === 'animais') trocar('.painel-fazenda', conteudoDoPainel());
      }
    } else if (acao === 'procurar') {
      const r = window.Batalha.procurar(e, BL.dia(), agora);
      if (resultado(r, 'vitoria')) BL.falar('A wild ' + F.PERSONAGENS[r.selvagem].palavra + ' appeared!');
    } else if (acao === 'enfrentar') BL.batalha.capturar();
    else if (acao === 'semente') { semente = id; BL.som('toque'); BL.falar(F.PRODUTOS[id].palavra); }
    else if (acao === 'obra') {
      const [tipo, nome] = id.split(':');
      obra = { tipo, id: nome };
      BL.som('toque');
      const modelo = tipo === 'animal' ? F.ANIMAIS[nome] : tipo === 'enfeite' ? F.ENFEITES[nome] : tipo === 'defesa' ? F.DEFESAS[nome] : null;
      if (modelo) BL.falar(modelo.palavra);
      BL.aviso('Toque em um lote marcado para colocar.');
    } else if (acao === 'cancelar') selecionado = '';
    else if (acao === 'expandir') {
      if (resultado(F.expandir(e, agora), 'vitoria')) { BL.desenhar(); return; }
    } else if (acao === 'remover') {
      const chave = selecionado, item = faz().lotes[chave];
      if (!item) return;
      const valor = F.valorDeVenda(item);
      const ok = await BL.dialogo({
        titulo: 'Remover este item?',
        texto: valor ? 'Você receberá ' + num(valor) + ' folhas. Os níveis do item serão perdidos.'
          : item.t === 'defesa' ? 'O cão de guarda volta para a sua coleção, com o mesmo nível.' : 'O lote e o que estiver plantado serão perdidos.',
        botoes: [{ rotulo: 'Cancelar', valor: false, classe: 'azul' }, { rotulo: 'Remover', valor: true, classe: 'texto vermelho' }]
      });
      selecionado = '';
      if (ok && faz().lotes[chave] === item) resultado(F.remover(BL.estado, chave, Date.now()), 'toque');
    } else if (acao === 'painel') {
      painel = id;
      BL.som('toque');
      trocar('.abas-fazenda', abas());
      trocar('.painel-fazenda', conteudoDoPainel());
      BL.vila.atualizar();
      return;
    } else if (acao === 'traduzir') {
      const p = faz().pedidos[Number(id)];
      if (p && p.itens) traduzidos.add(F.textoDoPedido(p).en);
    } else if (acao === 'entregar') {
      const r = F.entregar(e, Number(id), BL.dia(), agora);
      if (resultado(r, 'vitoria')) {
        BL.aviso('Pedido entregue: +' + num(r.premio.folhas) + ' folhas' + (r.premio.moedas ? ' e +' + r.premio.moedas + ' moedas' : '') + '.');
        BL.falar('Thank you!');
        if (r.subiu) celebrar(r.subiu);
      }
    } else if (acao === 'dispensar') resultado(F.dispensar(e, Number(id), agora), 'toque');
    else if (acao === 'vender' || acao === 'vender-tudo') {
      const r = F.vender(e, id, acao === 'vender' ? 1 : Infinity, agora);
      if (resultado(r)) BL.aviso('Venda: +' + num(r.folhas) + ' folhas.');
    }
    refazer();
  }

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-faz]');
    if (b && !b.disabled) agir(b.dataset.faz, b.dataset.id);
  });
  document.addEventListener('keydown', (ev) => {
    if (!$('.fazenda') || document.querySelector('.veu, .sessao, .batalha-tela') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const lote = loteEm(ev.target);
    if (lote && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      iniciarGesto();
      aplicar(lote.dataset.lote, true);
      encerrarGesto();
    } else if (/^[1-6]$/.test(ev.key) && !/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) {
      agir('ferramenta', FERRAMENTAS[Number(ev.key) - 1][0]);
    }
  });

  /* ---------- Relógio ---------- */
  function relogio() {
    if (!BL.estado || document.hidden || document.body.classList.contains('na-entrada')) return;
    if (!gesto && !document.body.classList.contains('em-sessao')) concluir(Date.now());
    BL.atualizarAlerta();
    if (!$('.fazenda') || document.body.classList.contains('em-sessao')) return;
    const agora = Date.now();
    if (!gesto && F.atualizarPedidos(BL.estado, agora)) {
      BL.salvar();
      if (painel === 'pedidos') trocar('.painel-fazenda', conteudoDoPainel());
    }
    atualizarCampo();
    trocar('.status-fazenda', status());
    trocar('.info-lote', info());
    document.querySelectorAll('.fazenda [data-obra]').forEach((el) => { el.textContent = tempo(Number(el.dataset.obra) - agora); });
    document.querySelectorAll('[data-espera]').forEach((el) => {
      const p = faz().pedidos[Number(el.dataset.espera)];
      if (p) el.textContent = tempo(p.espera - agora);
    });
  }
  setInterval(relogio, 1000);

  BL.fazenda = {
    tela,
    refazer,
    atualizarPainel(qual) { if ($('.fazenda') && painel === qual) trocar('.painel-fazenda', conteudoDoPainel()); },
    construirDefesas() {
      ferramenta = 'construir';
      obra = { tipo: 'defesa', id: 'cerca' };
      refazer();
      BL.aviso('Escolha uma defesa e toque em um lote marcado.');
      $('.coluna-campo').scrollIntoView({ block: 'start', behavior: 'smooth' });
    },
    alerta: () => { F.criar(BL.estado, Date.now()); return F.prontos(BL.estado, Date.now()) > 0 || BL.bichos.haCaptura(); },
    prontos: () => { F.criar(BL.estado, Date.now()); return F.prontos(BL.estado, Date.now()); }
  };
})();
