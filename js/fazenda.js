/* Fazenda da Capi: campo interativo, ferramentas, pedidos em inglês e celeiro. As regras ficam em fazenda-regras.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const esc = BL.escapar;

  const FERRAMENTAS = [['cuidar', '🖐️', 'Cuidar'], ['plantar', '🌱', 'Plantar'], ['adubar', '🧪', 'Adubar'], ['construir', '🏗️', 'Construir'], ['mover', '↔️', 'Mover']];
  const PAINEIS = [['pedidos', '📜', 'Pedidos'], ['batalha', '⚔️', 'Batalha'], ['celeiro', '📦', 'Celeiro'], ['vila', '🏘️', 'Vila'], ['premios', '🎁', 'Prêmios']];

  /* Escolhas da tela; não fazem parte do progresso salvo. */
  let ferramenta = 'cuidar', semente = 'cenoura', obra = { tipo: 'solo', id: '' };
  let selecionado = '', foco = '', painel = 'pedidos';
  const traduzidos = new Set();
  let gesto = null;
  let ondeCapi = '';
  let passoDaCapi = 0;

  const faz = () => BL.estado.fazenda;
  const folhas = () => BL.estado.vila.folhas;
  const num = (n) => BL.vila.formatar(n);

  function preparar() {
    const agora = Date.now();
    F.criar(BL.estado, agora);
    if (F.atualizarPedidos(BL.estado, agora)) BL.salvar();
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
  const emoji = (e, x, y, tamanho, extra = '') => '<text x="' + x + '" y="' + y + '" font-size="' + tamanho + '" ' + extra + '>' + e + '</text>';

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

  const estagio = (s) => (s.tipo === 'crescendo' ? (s.parte < 0.45 ? 'broto' : 'planta') : s.tipo);
  const assinatura = (item, s) => (item ? [item.t, item.c || item.a || item.e, estagio(s), item.a === true].join('|') : '');
  const barra = (parte) => '<rect class="trilho" x="-22" y="14" width="44" height="6" rx="3"/><rect class="avanco" x="-22" y="14" width="' + (44 * parte).toFixed(1) + '" height="6" rx="3"/>';
  const bolha = (icone, classe) => '<g class="bolha ' + classe + '"><circle cx="24" cy="-40" r="15"/>' + emoji(icone, 24, -39, 17) + '</g>';

  function desenhoDoItem(item, s) {
    if (!item) return '';
    if (item.t === 'enfeite') {
      return '<ellipse class="sombra" cx="0" cy="7" rx="22" ry="8"/><g class="enfeite ' + item.e + '">' + emoji(F.ENFEITES[item.e].icone, 0, -13, 46) + '</g>';
    }
    if (item.t === 'defesa') {
      return '<ellipse class="sombra" cx="0" cy="7" rx="22" ry="8"/><g class="defesa ' + item.e + '">' + (BL.pose(item.e, 52, 11) || emoji(F.DEFESAS[item.e].icone, 0, -12, item.e === 'cerca' ? 34 : 44)) + '</g>';
    }
    if (item.t === 'animal') {
      const a = F.ANIMAIS[item.a];
      let extra = '';
      if (s.tipo === 'faminto') extra = bolha(F.PRODUTOS[a.come].icone, 'fome');
      else if (s.tipo === 'pronto') extra = bolha(F.PRODUTOS[a.produto].icone, 'maduro');
      else extra = barra(s.parte);
      return '<polygon class="cercado" points="' + losango(0, 0, 44, 22) + '"/><ellipse class="sombra" cx="0" cy="6" rx="18" ry="6"/>' +
        '<g class="animal ' + s.tipo + '">' + emoji(a.icone, 0, -10, 36) + '</g>' + extra;
    }
    let html = '<polygon class="terra' + (item.a ? ' regada' : '') + '" points="' + losango(0, 0, 44, 22) + '"/>' +
      '<path class="sulco" d="M-29,-7L7,11M-18,-13L18,5M-7,-18L29,-1"/>';
    if (s.tipo === 'vazio') return html;
    const pontos = [[-19, -3], [1, -12], [19, -3], [0, 4]];
    const [icone, tamanho] = s.tipo === 'maduro' ? [F.PRODUTOS[item.c].icone, 23] : s.parte < 0.45 ? ['🌱', 14] : ['🌿', 20];
    html += '<g class="' + s.tipo + '">' + pontos.map(([x, y]) => emoji(icone, x, y, tamanho)).join('') + '</g>';
    if (s.tipo === 'maduro') return html + emoji('✨', 27, -22, 15, 'class="brilho"');
    return html + barra(s.parte) + (item.a ? emoji('💧', -30, -14, 13) : '');
  }

  function capi() {
    const a = F.area(BL.estado);
    const [cx, cy] = ondeCapi && F.dentro(BL.estado, ondeCapi) ? centro(ondeCapi) : centro('0,' + (a.linhas - 1));
    return 'translate(' + (cx - 38) + 'px,' + (cy + 10) + 'px)';
  }

  function campo() {
    const agora = Date.now(), a = F.area(BL.estado), lista = chaves();
    const esquerda = -a.linhas * 50, direita = a.colunas * 50, fundo = (a.colunas + a.linhas) * 25 - 25;
    const base = [esquerda, (a.linhas - 1) * 25];
    const ponta = [(a.colunas - a.linhas) * 50, fundo];
    const lado = [direita, (a.colunas - 1) * 25];
    const par = ([x, y], d = 0) => x + ',' + (y + d);
    /* As construções da vila aparecem ao fundo. */
    const construidas = BL.vila.construidas();
    const cenario = construidas.map((icone, i) => {
      const direitaDoCampo = i % 2 === 1, t = 0.42 + 0.26 * Math.floor(i / 2);
      const x = direitaDoCampo ? t * a.colunas * 50 : -t * a.linhas * 50;
      const y = -25 + t * (direitaDoCampo ? a.colunas : a.linhas) * 25 - 34;
      return '<ellipse class="sombra" cx="' + x.toFixed(0) + '" cy="' + (y + 15).toFixed(0) + '" rx="20" ry="6"/>' + emoji(icone, x.toFixed(0), y.toFixed(0), 34);
    }).join('');

    return '<svg class="terreno" viewBox="' + (esquerda - 10) + ' -100 ' + (direita - esquerda + 20) + ' ' + (fundo + 124) + '" role="group" aria-label="Campo da fazenda">' +
      '<g class="cenario" aria-hidden="true">' + cenario + '</g>' +
      '<polygon class="lateral-terra" points="' + [par(base), par(ponta), par(lado), par(lado, 16), par(ponta, 16), par(base, 16)].join(' ') + '"/>' +
      lista.map((k) => {
        const [cx, cy] = centro(k), [x, y] = k.split(',').map(Number);
        return '<polygon class="lote' + ((x + y) % 2 ? ' impar' : '') + '" data-lote="' + k + '" points="' + losango(cx, cy) + '" tabindex="0" role="button" aria-label="' + esc(descricao(k, true)) + '"/>';
      }).join('') +
      '<polygon class="selecao" points="' + (selecionado ? losango(...centro(selecionado)) : '') + '"/>' +
      '<g class="itens" aria-hidden="true">' + lista.map((k) => {
        const [cx, cy] = centro(k), item = faz().lotes[k], s = F.situacao(item, agora);
        return '<g transform="translate(' + cx + ',' + cy + ')"><g data-item="' + k + '" data-assinatura="' + assinatura(item, s) + '">' + desenhoDoItem(item, s) + '</g></g>';
      }).join('') + '</g>' +
      '<g class="fazendeiro" style="transform:' + capi() + '" aria-hidden="true">' +
      '<g class="capi-corpo">' + BL.mascote('feliz', 32).replace('<svg ', '<svg x="-16" y="-30" ') + emoji('👒', 0, -29, 18) + '</g></g>' +
      '<g class="flutuantes" aria-hidden="true"></g></svg>';
  }

  function descricao(chave, semMarcacao) {
    const agora = Date.now(), item = faz().lotes[chave], s = F.situacao(item, agora);
    const en = (t) => (semMarcacao ? t : '<b lang="en">' + esc(t) + '</b>');
    if (s.tipo === 'grama') return 'Terreno livre';
    if (s.tipo === 'vazio') return 'Lote vazio: pronto para plantar';
    if (item.t === 'enfeite') { const e = F.ENFEITES[item.e]; return e.icone + ' ' + en(e.palavra) + ' (' + e.nome.toLowerCase() + ')'; }
    if (item.t === 'defesa') { const d = F.DEFESAS[item.e]; return d.icone + ' ' + en(d.palavra) + ' (' + d.nome.toLowerCase() + ') · ' + d.dica; }
    if (item.t === 'solo') {
      const p = F.PRODUTOS[item.c];
      return p.icone + ' ' + en(p.palavra) + ' (' + p.nome.toLowerCase() + ') · ' +
        (s.tipo === 'maduro' ? 'hora de colher' : 'colheita em ' + tempo(s.resta) + (item.a ? ' · com água' : ''));
    }
    const a = F.ANIMAIS[item.a], p = F.PRODUTOS[a.produto];
    return a.icone + ' ' + en(a.palavra) + ' (' + a.nome.toLowerCase() + ') · ' +
      (s.tipo === 'faminto' ? 'precisa comer ' + a.quantidade + ' ' + F.PRODUTOS[a.come].icone
        : s.tipo === 'pronto' ? p.icone + ' ' + en(p.palavra) + ' para recolher' : p.icone + ' em ' + tempo(s.resta));
  }

  /* ---------- Cabeçalho, ferramentas e paleta ---------- */
  function status() {
    const f = faz(), n = F.nivel(BL.estado), de = F.xpDoNivel(n), ate = F.xpDoNivel(n + 1);
    return '<span class="nivel-fazenda">Nível ' + n + '</span><div class="barra amarela" title="Experiência da fazenda"><div class="barra-cheia" style="width:' +
      (100 * (f.xp - de) / (ate - de)) + '%"></div><em>' + (f.xp - de) + ' / ' + (ate - de) + '</em></div>' +
      '<span class="recurso" title="Folhas">🍃 ' + num(folhas()) + '</span><span class="recurso" title="Porções de adubo">🧪 ' + Number(f.adubo) + '</span>';
  }

  const ferramentas = () => FERRAMENTAS.map(([id, icone, nome], i) =>
    '<button type="button" data-faz="ferramenta" data-id="' + id + '" aria-pressed="' + (id === ferramenta) + '" title="' + nome + ' (tecla ' + (i + 1) + ')"><span>' + icone + '</span>' + nome + '</button>').join('');

  function cartela(acao, id, icone, nome, detalhe, marcado, bloqueado) {
    return '<button type="button" class="cartela" data-faz="' + acao + '" data-id="' + id + '" aria-pressed="' + marcado + '"' + (bloqueado ? ' disabled' : '') + '>' +
      '<span>' + (bloqueado ? '🔒' : icone) + '</span><b>' + nome + '</b><small>' + (bloqueado || detalhe) + '</small></button>';
  }

  function paleta() {
    const n = F.nivel(BL.estado), bloqueio = (m) => (m.nivel && n < m.nivel ? 'Nível ' + m.nivel : '');
    if (ferramenta === 'cuidar') {
      const p = F.PRODUTOS[semente];
      return '<p class="sub">Toque ou arraste sobre o campo para colher, regar, plantar e alimentar.</p>' +
        '<button type="button" class="chip" data-faz="ferramenta" data-id="plantar">Semente atual: ' + p.icone + ' ' + p.nome + '</button>';
    }
    if (ferramenta === 'plantar') {
      return '<div class="cartelas">' + Object.entries(F.CULTURAS).map(([id, c]) => {
        const p = F.PRODUTOS[id];
        return cartela('semente', id, p.icone, '<span lang="en">' + p.palavra + '</span>', c.custo + ' 🍃 · ' + tempo(c.tempo) + '<br>vende por ' + p.venda, id === semente, bloqueio(c));
      }).join('') + '</div><p class="sub">Plantar na grama abre um novo lote (+' + F.CUSTO_LOTE + ' 🍃).</p>';
    }
    if (ferramenta === 'adubar') {
      return '<p class="sub">Você tem <b>' + Number(faz().adubo) + '</b> porções. Toque em uma plantação para amadurecê-la na hora. Cada lição concluída rende ' +
        F.ADUBO_POR_LICAO + ' porções.</p><a class="botao azul pequeno" href="#/aprender">Fazer uma lição</a>';
    }
    if (ferramenta === 'construir') {
      const marcado = (tipo, id) => obra.tipo === tipo && obra.id === id;
      const proxima = F.AREAS[faz().area + 1];
      const falta = proxima && (n < proxima.nivel ? 'nível ' + proxima.nivel : folhas() < proxima.custo ? 'faltam folhas' : '');
      return '<div class="cartelas">' + cartela('obra', 'solo:', '🟫', 'Lote', F.CUSTO_LOTE + ' 🍃', marcado('solo', '')) +
        Object.entries(F.DEFESAS).map(([id, d]) => cartela('obra', 'defesa:' + id, d.icone, '<span lang="en">' + d.palavra + '</span>',
          num(d.custo) + ' 🍃<br>' + F.quantasDefesas(BL.estado, id) + ' de ' + F.limiteDeDefesa(id, n), marcado('defesa', id), bloqueio(d))).join('') +
        Object.entries(F.ANIMAIS).map(([id, a]) => cartela('obra', 'animal:' + id, a.icone, '<span lang="en">' + a.palavra + '</span>',
          num(a.custo) + ' 🍃<br>' + F.PRODUTOS[a.come].icone + ' → ' + F.PRODUTOS[a.produto].icone, marcado('animal', id), bloqueio(a))).join('') +
        Object.entries(F.ENFEITES).map(([id, e]) => cartela('obra', 'enfeite:' + id, e.icone, '<span lang="en">' + e.palavra + '</span>',
          num(e.custo) + ' 🍃', marcado('enfeite', id))).join('') + '</div>' +
        (proxima ? '<button type="button" class="botao contorno pequeno" data-faz="expandir"' + (falta ? ' disabled' : '') + '>🗺️ Ampliar para ' + proxima.colunas + '×' + proxima.linhas +
          ' · ' + num(proxima.custo) + ' 🍃' + (falta ? ' (' + falta + ')' : '') + '</button>' : '<p class="sub">O terreno está no tamanho máximo.</p>');
    }
    const item = faz().lotes[selecionado];
    if (!item) return '<p class="sub">Toque em um item do campo para movê-lo ou removê-lo.</p>';
    const valor = F.valorDeVenda(item);
    return '<p class="sub">Toque em um espaço de grama para mover o item selecionado.</p><div class="acoes">' +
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
          return '<span class="' + (tem >= n ? 'tem' : '') + '">' + F.PRODUTOS[id].icone + ' ' + Math.min(tem, n) + '/' + n + '</span>';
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
      return '<div class="item produto-celeiro"><span class="icone">' + p.icone + '</span><div><strong>' + p.nome + ' × ' + Number(n) + '</strong><small lang="en">' + p.palavra + '</small></div>' +
        '<button type="button" class="botao pequeno contorno" data-faz="vender" data-id="' + id + '">1 por ' + num(p.venda) + '</button>' +
        '<button type="button" class="botao pequeno" data-faz="vender-tudo" data-id="' + id + '">Tudo +' + num(p.venda * n) + '</button></div>';
    }).join('') + '</div>';
  }

  const conteudoDoPainel = () => ({ pedidos, celeiro, batalha: () => BL.batalha.painel(), vila: () => BL.vila.producao(), premios: () => BL.vila.premios() })[painel]();

  function abas() {
    const aviso = { pedidos: faz().pedidos.some((p) => F.podeEntregar(BL.estado, p)), vila: BL.vila.armazemCheio(), premios: BL.vila.temPremio() };
    return PAINEIS.map(([id, icone, nome]) => '<button type="button" role="tab" data-faz="painel" data-id="' + id + '" aria-selected="' + (id === painel) + '"><span>' + icone + '</span>' + nome +
      (aviso[id] ? '<i class="alerta"></i>' : '') + '</button>').join('');
  }

  function tela() {
    preparar();
    return '<div class="fazenda"><div class="coluna-campo"><h1>Fazenda da Capi</h1><div class="status-fazenda">' + status() + '</div>' +
      '<div class="campo">' + campo() + '</div><p class="info-lote" aria-live="polite">' + info() + '</p>' +
      '<div class="ferramentas" role="group" aria-label="Ferramentas">' + ferramentas() + '</div><div class="paleta">' + paleta() + '</div></div>' +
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
      const chave = g.dataset.item, item = faz().lotes[chave], s = F.situacao(item, agora), nova = assinatura(item, s);
      if (g.dataset.assinatura !== nova) {
        g.dataset.assinatura = nova;
        g.innerHTML = desenhoDoItem(item, s);
        const lote = $('.campo [data-lote="' + chave + '"]');
        if (lote) lote.setAttribute('aria-label', descricao(chave, true));
      } else {
        const avanco = g.querySelector('.avanco');
        if (avanco) avanco.setAttribute('width', (44 * s.parte).toFixed(1));
      }
    });
    const selecao = $('.campo .selecao');
    if (selecao) selecao.setAttribute('points', selecionado ? losango(...centro(selecionado)) : '');
    const fazendeiro = $('.campo .fazendeiro');
    if (!fazendeiro) return;
    const antes = fazendeiro.style.transform;
    fazendeiro.style.transform = capi();
    /* A Capi saltita enquanto caminha até o lote. */
    if (fazendeiro.style.transform !== antes) {
      fazendeiro.classList.add('andando');
      clearTimeout(passoDaCapi);
      passoDaCapi = setTimeout(() => fazendeiro.classList.remove('andando'), 450);
    }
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
    if (['pedidos', 'celeiro', 'batalha'].includes(painel)) trocar('.painel-fazenda', conteudoDoPainel());
    BL.atualizarIndicadores();
  }

  /* ---------- Ações no campo ---------- */
  function flutuar(chave, texto) {
    const camada = $('.campo .flutuantes');
    if (!camada) return;
    const [cx, cy] = centro(chave);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', 'translate(' + cx + ',' + (cy - 20) + ')');
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('class', 'sobe-campo');
    t.textContent = texto;
    g.appendChild(t);
    camada.appendChild(g);
    setTimeout(() => g.remove(), 1100);
  }

  function efeito(r, chave) {
    const p = r.produto && F.PRODUTOS[r.produto];
    const textos = {
      colher: () => '+1 ' + p.palavra + ' ' + p.icone,
      plantar: () => '−' + r.custo + ' 🍃',
      regar: () => '💧 water',
      adubar: () => '✨',
      alimentar: () => '😋',
      construir: () => '−' + num(r.custo) + ' 🍃'
    };
    if (textos[r.acao]) flutuar(chave, textos[r.acao]());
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
    } else if (primeiro) {
      if (item) selecionado = selecionado === chave ? '' : chave;
      else if (selecionado) { r = F.mover(BL.estado, selecionado, chave, agora); selecionado = ''; }
    }
    if (r && r.ok) { ondeCapi = chave; efeito(r, chave); }
    else if (r && r.motivo && !gesto.avisou) { gesto.avisou = true; BL.som('errado'); BL.aviso(r.motivo); }
    atualizarCampo();
    trocar('.status-fazenda', status());
    trocar('.info-lote', info());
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
    if (acao === 'ferramenta') { ferramenta = id; selecionado = ''; BL.som('toque'); }
    else if (acao === 'semente') { semente = id; BL.som('toque'); BL.falar(F.PRODUTOS[id].palavra); }
    else if (acao === 'obra') {
      const [tipo, nome] = id.split(':');
      obra = { tipo, id: nome };
      BL.som('toque');
      const modelo = tipo === 'animal' ? F.ANIMAIS[nome] : tipo === 'enfeite' ? F.ENFEITES[nome] : tipo === 'defesa' ? F.DEFESAS[nome] : null;
      if (modelo) BL.falar(modelo.palavra);
      BL.aviso('Toque em um espaço de grama para colocar.');
    } else if (acao === 'cancelar') selecionado = '';
    else if (acao === 'expandir') {
      if (resultado(F.expandir(e, agora), 'vitoria')) { BL.desenhar(); return; }
    } else if (acao === 'remover') {
      const chave = selecionado, item = faz().lotes[chave];
      if (!item) return;
      const valor = F.valorDeVenda(item);
      const ok = await BL.dialogo({
        titulo: 'Remover este item?',
        texto: valor ? 'Você receberá ' + num(valor) + ' folhas.' : 'O lote e o que estiver plantado serão perdidos.',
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
    } else if (/^[1-5]$/.test(ev.key) && !/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) {
      agir('ferramenta', FERRAMENTAS[Number(ev.key) - 1][0]);
    }
  });

  /* ---------- Relógio ---------- */
  function relogio() {
    if (!BL.estado || document.hidden || document.body.classList.contains('na-entrada')) return;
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
      BL.aviso('Escolha uma defesa e toque em um espaço de grama.');
      $('.coluna-campo').scrollIntoView({ block: 'start', behavior: 'smooth' });
    },
    alerta: () => { F.criar(BL.estado, Date.now()); return F.prontos(BL.estado, Date.now()) > 0; },
    prontos: () => { F.criar(BL.estado, Date.now()); return F.prontos(BL.estado, Date.now()); }
  };
})();
