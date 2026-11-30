/* Telas principais e navegação. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const A = window.Arena;
  const esc = BL.escapar;

  const abas = [
    ['vila', 'celeiro', 'Fazenda'],
    ['arena', 'trofeu', 'Arena'],
    ['animais', 'estrela', 'Animais'],
    ['loja', 'carrinho', 'Loja'],
    ['personagem', 'paleta', 'Personagem'],
    ['perfil', 'perfil', 'Perfil']
  ];
  const num = (n) => BL.vila.formatar(Math.floor(n));

  /* ---------- Barra de indicadores ---------- */
  function indicadores() {
    const e = BL.estado, mestre = BL.mestre.ativo();
    return (mestre ? '<a href="#/perfil" class="ind amarelo" title="Modo game master ligado">👑</a>' : '') +
      '<a href="#/loja" class="ind amarelo" title="Moedas">' + BL.icone('moeda') + ' ' + (mestre ? '∞' : Number(e.moedas)) + '</a>' +
      '<a href="#/vila" class="ind verde" title="Folhas">' + BL.sprites.icone('item-folha', 'ic') + ' ' + (mestre ? '∞' : num(e.vila.folhas)) + '</a>' +
      '<a href="#/arena" class="ind azul" title="Bots vencidos na Arena">' + BL.icone('trofeu') + ' ' + A.vencidos(e) + ' / ' + A.BOTS.length + '</a>';
  }

  /* ---------- Loja e personagem ---------- */
  let categoriaLoja = 'colecoes';
  const comItem = (it) => Object.assign({}, BL.estado.personagem, { [it.tipo]: it.chave });
  const emUso = (it) => BL.estado.personagem[it.tipo] === it.chave;
  const removivel = (tipo) => tipo === 'chapeu' || tipo === 'oculos';

  function cartaoItem(it) {
    let botao;
    if (!BL.temItem(it)) {
      botao = '<button type="button" class="botao pequeno contorno" data-acao="comprar-item" data-id="' + it.id + '"' +
        (BL.estado.moedas < it.preco ? ' disabled' : '') + '>' + it.preco + ' ' + BL.icone('moeda') + '</button>';
    } else if (emUso(it)) {
      botao = removivel(it.tipo) ? '<button type="button" class="botao pequeno azul" data-acao="retirar" data-id="' + it.tipo + '">Retirar</button>'
        : '<button type="button" class="botao pequeno" disabled>Em uso</button>';
    } else {
      botao = '<button type="button" class="botao pequeno" data-acao="usar" data-id="' + it.id + '">Usar</button>';
    }
    return '<div class="produto' + (emUso(it) ? ' em-uso' : '') + '">' + BL.avatar(comItem(it), 92, { rotulo: it.nome }) +
      '<strong>' + esc(it.nome) + '</strong>' + botao + '</div>';
  }
  function cartaoColecao(c) {
    const faltam = BL.colecao.faltam(c), vestido = BL.colecao.itens(c).every(emUso);
    const botao = faltam.length
      ? '<button type="button" class="botao pequeno contorno" data-acao="comprar-colecao" data-id="' + c.id + '"' +
        (BL.estado.moedas < BL.colecao.preco(c) ? ' disabled' : '') + '>' + BL.colecao.preco(c) + ' ' + BL.icone('moeda') + '</button>'
      : '<button type="button" class="botao pequeno" data-acao="vestir-colecao" data-id="' + c.id + '"' + (vestido ? ' disabled' : '') + '>' + (vestido ? 'Em uso' : 'Vestir') + '</button>';
    return '<div class="produto' + (vestido ? ' em-uso' : '') + '">' + BL.avatar(BL.colecao.personagem(c, BL.estado.personagem), 104, { rotulo: c.nome }) +
      '<strong>' + esc(c.nome) + '</strong><small>' + esc(c.referencia) + '</small>' + botao + '</div>';
  }
  const categorias = () => Object.assign({ colecoes: 'Conjuntos' }, BL.CATEGORIAS);
  const chipsCategoria = () => '<div class="chips">' + Object.entries(categorias()).map(([id, nome]) =>
    '<button type="button" class="chip' + (id === categoriaLoja ? ' ativa' : '') + '" data-acao="categoria" data-id="' + id + '">' + nome + '</button>').join('') + '</div>';

  /* Quem anda e trabalha no campo: comprado com moedas e trocado a qualquer momento. */
  function cartaoFazendeiro(f) {
    const usado = BL.fazendeiro() === f.chave;
    const botao = !BL.temItem(f)
      ? '<button type="button" class="botao pequeno contorno" data-acao="comprar-fazendeiro" data-id="' + f.chave + '"' +
        (BL.estado.moedas < f.preco ? ' disabled' : '') + '>' + f.preco + ' ' + BL.icone('moeda') + '</button>'
      : '<button type="button" class="botao pequeno" data-acao="usar-fazendeiro" data-id="' + f.chave + '"' + (usado ? ' disabled' : '') + '>' + (usado ? 'Em uso' : 'Usar') + '</button>';
    return '<div class="produto' + (usado ? ' em-uso' : '') + '">' + retratoFazendeiro(f, 104) + '<strong>' + esc(f.nome) + '</strong><small>' + esc(f.descricao) + '</small>' + botao + '</div>';
  }
  const retratoFazendeiro = (f, tamanho) => '<svg class="fazendeiro-retrato" width="' + tamanho + '" height="' + tamanho + '" viewBox="-52 -100 104 104" role="img" aria-label="' +
    esc(f.nome) + '">' + BL.sprites.folha(f.chave, 96) + '</svg>';
  const secaoFazendeiros = () => '<h2>Personagem da fazenda</h2><p class="sub">Quem anda e trabalha no campo.</p><div class="vitrine">' +
    BL.FAZENDEIROS.filter((f) => window.ANIMACOES[f.chave]).map(cartaoFazendeiro).join('') + '</div>';

  function telaLoja() {
    return '<h1>Loja</h1><p class="sub">Você tem <b>' + Number(BL.estado.moedas) + ' moedas</b>. Elas são obtidas com vitórias na Arena, níveis da fazenda, prêmios da vila e ataques a fazendas rivais.</p>' +
      '<p class="sub">Os itens dos animais são obtidos em baús, na aba <a href="#/animais">Animais</a>.</p>' +
      secaoFazendeiros() + '<h2>Para o seu avatar</h2>' + chipsCategoria() +
      (categoriaLoja === 'colecoes' ? '<p class="sub">Conjuntos inspirados na cultura pop, com 15% de desconto sobre as peças que faltam.</p>' : '') + '<div class="vitrine">' +
      (categoriaLoja === 'colecoes' ? BL.COLECOES.map(cartaoColecao).join('') : BL.ITENS.filter((i) => i.tipo === categoriaLoja && i.preco > 0).map(cartaoItem).join('')) + '</div>';
  }

  function telaPersonagem() {
    const p = BL.estado.personagem;
    const grupos = Object.entries(BL.OPCOES).filter(([, g]) => !g.para || g.para === p.tipo).map(([id, g]) =>
      '<h3>' + g.rotulo + '</h3><div class="chips">' + Object.entries(g.itens).map(([chave, [nome, cor]]) =>
        cor ? '<button type="button" class="amostra' + (p[id] === chave ? ' ativa' : '') + '" style="--cor:' + cor + '" data-acao="opcao" data-id="' + id + ':' + chave + '" title="' + nome + '" aria-label="' + g.rotulo + ': ' + nome + '" aria-pressed="' + (p[id] === chave) + '"></button>'
          : '<button type="button" class="chip' + (p[id] === chave ? ' ativa' : '') + '" data-acao="opcao" data-id="' + id + ':' + chave + '" aria-pressed="' + (p[id] === chave) + '">' + nome + '</button>').join('') + '</div>').join('');
    const meus = categoriaLoja === 'colecoes' ? BL.COLECOES.filter((c) => !BL.colecao.faltam(c).length).map(cartaoColecao)
      : BL.ITENS.filter((i) => i.tipo === categoriaLoja && BL.temItem(i)).map(cartaoItem);
    return '<h1>Meu personagem</h1>' + secaoFazendeiros() + '<h2>Seu avatar</h2><div class="palco">' + BL.avatar(p, 190, { rotulo: 'Seu personagem' }) + '</div>' +
      (BL.colecao.vestida(p) ? '<p class="sub centro">Com um conjunto completo, o personagem usa uma ilustração própria. As cores e o cabelo escolhidos voltam a aparecer quando uma das peças é trocada ou retirada.</p>' : '') +
      '<div class="cartao">' + grupos + '</div>' +
      '<h2>Meus itens</h2>' + chipsCategoria() +
      (meus.length ? '<div class="vitrine">' + meus.join('') + '</div>' : '<div class="cartao centro">Você ainda não tem itens nesta categoria.</div>') +
      '<a class="botao azul largo" href="#/loja">' + BL.icone('carrinho') + ' Ir para a loja</a>';
  }

  /* ---------- Perfil ---------- */
  const meusAnimais = () => Object.keys(BL.estado.fazenda.bichos);
  function conquistas() {
    const e = BL.estado;
    const niveis = meusAnimais().reduce((t, id) => t + F.nivelDoItem(e.fazenda.bichos[id]), 0);
    return [
      [BL.icone('celeiro'), 'Fazendeiro', F.nivel(e), [5, 10, 20, 40], 'níveis da fazenda'],
      [BL.icone('estrela'), 'Colecionador', meusAnimais().length, [1, 2, 3, 5], 'animais capturados'],
      [BL.icone('raio'), 'Treinador', niveis, [5, 15, 30, 60], 'níveis somados dos animais'],
      [BL.icone('trofeu'), 'Campeão', A.vencidos(e), [5, 10, 20, 30], 'bots vencidos'],
      [BL.icone('medalha'), 'Rival', e.arena.amigos.v, [1, 5, 15, 50], 'vitórias contra amigos']
    ];
  }
  function cartaoConta() {
    const s = BL.conta.sessao();
    if (s) {
      return '<div class="cartao"><p><strong>Usuário: ' + esc(s.usuario) + '</strong></p><p class="sub" data-situacao>' +
        esc(BL.mestre.ativo() ? 'Modo game master: este progresso fica somente neste aparelho.' : BL.conta.situacao || 'Progresso salvo na sua conta.') + '</p><div class="acoes">' +
        (BL.mestre.ativo() ? '' : '<button type="button" class="botao azul" data-acao="sincronizar">Sincronizar agora</button>') +
        '<button type="button" class="botao contorno" data-acao="sair">Sair da conta</button></div></div>';
    }
    return '<div class="cartao"><p class="sub">Você está sem conta: o progresso fica somente neste navegador.</p>' +
      '<button type="button" class="botao azul" data-acao="sair">Entrar ou criar conta</button></div>';
  }
  function cartaoSom() {
    const d = BL.diagnosticoDeSom();
    return '<h2>Teste de som</h2><div class="cartao"><p class="sub">Confira o áudio neste aparelho.</p><div class="acoes">' +
      '<button type="button" class="botao azul" data-acao="testar-efeitos">🔔 Testar efeitos</button></div>' +
      '<p class="situacao-som" role="status"></p><ul class="dicas-som">' + d.dicas.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></div>';
  }
  const situacaoSom = (texto) => { const p = document.querySelector('.situacao-som'); if (p) p.textContent = texto; };
  function telaPerfil() {
    const e = BL.estado, c = e.config, amigos = e.arena.amigos;
    const stat = (icone, valor, rotulo) => '<div class="stat"><span>' + icone + '</span><div><strong>' + esc(valor) + '</strong><small>' + rotulo + '</small></div></div>';
    const opcao = (v, rotulo, atual) => '<option value="' + v + '"' + (String(v) === String(atual) ? ' selected' : '') + '>' + rotulo + '</option>';
    return '<div class="perfil-topo"><a href="#/personagem" title="Personalizar">' + BL.avatar(e.personagem, 100, { rotulo: 'Seu personagem' }) + '</a><div><h1>' + esc(e.nome || 'Meu perfil') + '</h1><p class="sub">Jogando desde ' +
      esc(String(e.criado).split('-').reverse().join('/')) + '</p></div></div>' +
      '<h2>Minha conta</h2>' + cartaoConta() + BL.mestre.cartao() +
      '<h2>Estatísticas</h2><div class="stats">' + stat(BL.icone('celeiro'), F.nivel(e), 'Nível da fazenda') + stat(BL.icone('estrela'), meusAnimais().length, 'Animais capturados') +
      stat(BL.icone('trofeu'), Number(e.arena.vitorias), 'Vitórias contra bots') + stat(BL.icone('medalha'), Number(amigos.v) + ' – ' + Number(amigos.d), 'Vitórias e derrotas contra amigos') + '</div>' +
      '<h2>Conquistas</h2><div class="cartao">' + conquistas().map(([icone, nome, valor, metas, un]) => {
        const nivel = metas.filter((m) => valor >= m).length;
        const alvo = metas[Math.min(nivel, metas.length - 1)];
        return '<div class="missao"><span class="medalha n' + nivel + '">' + icone + '<small>Nv ' + nivel + '</small></span><div class="missao-meio"><strong>' + nome + '</strong>' +
          '<div class="barra amarela"><div class="barra-cheia" style="width:' + Math.min(100, 100 * valor / alvo) + '%"></div><em>' + Math.min(Number(valor), alvo) + ' / ' + alvo + '</em></div>' +
          '<small>' + (nivel === metas.length ? 'Concluída' : 'Alcance ' + alvo + ' ' + un) + '</small></div></div>';
      }).join('') + '</div>' +
      '<h2>Configurações</h2><div class="cartao">' +
      '<label class="linha-config"><span>Seu nome</span><input type="text" maxlength="30" data-nome value="' + esc(e.nome) + '"></label>' +
      '<label class="linha-config"><span>Aparência</span><select data-config="tema">' + opcao('auto', 'Automática', c.tema) + opcao('claro', 'Clara', c.tema) + opcao('escuro', 'Escura', c.tema) + '</select></label>' +
      '<label class="linha-config"><span>Efeitos sonoros e vibração</span><input type="checkbox" data-config="som"' + (c.som ? ' checked' : '') + '></label>' +
      '</div>' + cartaoSom() + (BL.mestre.ativo() ? '' : cartaoCopia());
  }
  function cartaoCopia() {
    return '<h2>Cópia de segurança</h2><div class="cartao"><p class="sub">Guarde uma cópia do progresso em um arquivo.</p>' +
      '<div class="acoes"><button type="button" class="botao azul" data-acao="exportar">Exportar</button>' +
      '<label class="botao contorno">Importar<input type="file" accept="application/json,.json" data-importar hidden></label>' +
      '<button type="button" class="botao texto vermelho" data-acao="zerar">Apagar progresso</button></div></div>';
  }

  /* ---------- Desenho e eventos ---------- */
  const telas = { vila: () => BL.fazenda.tela(), arena: () => BL.arena.tela(), animais: () => BL.itens.tela(), loja: telaLoja, personagem: telaPersonagem, perfil: telaPerfil };
  const rota = () => { const r = location.hash.replace('#/', ''); return Object.prototype.hasOwnProperty.call(telas, r) ? r : 'vila'; };
  let rotaDesenhada = '';

  function aplicarAparencia() {
    const t = BL.estado.config.tema;
    if (t === 'claro' || t === 'escuro') document.documentElement.dataset.tema = t;
    else delete document.documentElement.dataset.tema;
  }

  /* Coluna lateral das telas largas: o próximo adversário e a Capi. */
  function lateral(r) {
    const n = A.vencidos(BL.estado), bot = A.BOTS[n];
    const proximo = r === 'arena' || !bot ? '' : '<div class="cartao centro"><h3>Próximo adversário</h3>' + BL.sprites.personagem(bot.id, bot.nivel) +
      '<p><strong>' + bot.nome + '</strong><br>' + A.DIVISOES[bot.divisao].icone + ' ' + A.DIVISOES[bot.divisao].nome + '</p><a class="botao azul largo" href="#/arena">Ir para a Arena</a></div>';
    return proximo + '<div class="cartao centro">' + BL.mascote(bot ? 'normal' : 'comemorando', 100) + '<p>' +
      (!bot ? 'Toda a Arena foi vencida. Excelente!' : 'Cuide da fazenda para juntar folhas, capturar animais e subir na Arena.') + '</p></div>';
  }

  /* Atualizações pontuais, usadas pela fazenda sem redesenhar a página. */
  BL.atualizarIndicadores = () => {
    const el = document.getElementById('indicadores'), html = indicadores();
    if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; }
  };
  BL.atualizarAlerta = () => {
    const link = document.querySelector('#menu a[href="#/vila"]');
    if (!link) return;
    const marca = link.querySelector('.alerta'), precisa = BL.fazenda.alerta() || BL.vila.alerta();
    if (precisa && !marca) link.appendChild(BL.el('<i class="alerta" title="Há algo a receber na fazenda"></i>'));
    else if (!precisa && marca) marca.remove();
  };

  /* Com "doInicio", a tela é posicionada como na primeira abertura. */
  BL.desenhar = function (doInicio) {
    const r = rota(), mudou = doInicio || r !== rotaDesenhada, rolagem = window.scrollY;
    aplicarAparencia();
    document.getElementById('menu').innerHTML = abas.map(([id, icone, nome]) =>
      '<a href="#/' + id + '"' + (id === r ? ' class="ativa" aria-current="page"' : '') + '><span>' + BL.icone(icone) + '</span><b>' + nome + '</b></a>').join('');
    BL.atualizarAlerta();
    /* A fazenda ocupa também a coluna lateral nas telas largas. */
    document.body.classList.toggle('na-fazenda', r === 'vila');
    document.getElementById('conteudo').innerHTML = telas[r]();
    if (r === 'perfil') BL.mestre.preencher();
    BL.atualizarIndicadores();
    BL.vila.atualizar();
    document.getElementById('lateral').innerHTML = lateral(r);
    if (mudou) {
      rotaDesenhada = r;
      window.scrollTo(0, 0);
    } else window.scrollTo(0, rolagem);
  };

  async function comprarItem(id) {
    const it = BL.ITENS.find((i) => i.id === id);
    if (!it || BL.temItem(it) || BL.estado.moedas < it.preco) return;
    const ok = await BL.dialogo({
      titulo: it.nome, texto: 'Comprar por ' + it.preco + ' moedas?',
      conteudo: BL.avatar(comItem(it), 130, { rotulo: it.nome }),
      botoes: [{ rotulo: 'Comprar', valor: true }, { rotulo: 'Cancelar', valor: false, classe: 'texto' }]
    });
    if (!ok || BL.temItem(it) || BL.estado.moedas < it.preco) return;
    BL.estado.moedas -= it.preco;
    BL.estado.itens[it.id] = true;
    BL.estado.personagem[it.tipo] = it.chave;
    BL.salvar();
    BL.som('vitoria');
    BL.desenhar();
    BL.aviso('Item adquirido e já em uso.');
  }

  async function comprarFazendeiro(chave) {
    const f = BL.FAZENDEIROS.find((x) => x.chave === chave);
    if (!f || BL.temItem(f) || BL.estado.moedas < f.preco) return;
    const ok = await BL.dialogo({
      titulo: f.nome, texto: 'Comprar por ' + f.preco + ' moedas?', conteudo: retratoFazendeiro(f, 150),
      botoes: [{ rotulo: 'Comprar', valor: true }, { rotulo: 'Cancelar', valor: false, classe: 'texto' }]
    });
    if (!ok || BL.temItem(f) || BL.estado.moedas < f.preco) return;
    BL.estado.moedas -= f.preco;
    BL.estado.itens[f.id] = true;
    BL.estado.fazendeiro = f.chave;
    BL.salvar();
    BL.som('vitoria');
    BL.desenhar();
    BL.aviso('Personagem adquirido: já está na fazenda.');
  }

  function vestirColecao(c) {
    BL.estado.personagem = BL.colecao.personagem(c, BL.estado.personagem);
    BL.salvar();
  }

  async function comprarColecao(id) {
    const c = BL.COLECOES.find((x) => x.id === id);
    if (!c || !BL.colecao.faltam(c).length || BL.estado.moedas < BL.colecao.preco(c)) return;
    const ok = await BL.dialogo({
      titulo: c.nome, texto: 'Comprar por ' + BL.colecao.preco(c) + ' moedas? Peças: ' + BL.colecao.faltam(c).map((i) => i.nome.toLowerCase()).join(', ') + '.',
      conteudo: BL.avatar(BL.colecao.personagem(c, BL.estado.personagem), 130, { rotulo: c.nome }),
      botoes: [{ rotulo: 'Comprar', valor: true }, { rotulo: 'Cancelar', valor: false, classe: 'texto' }]
    });
    const faltam = BL.colecao.faltam(c), preco = BL.colecao.preco(c);
    if (!ok || !faltam.length || BL.estado.moedas < preco) return;
    BL.estado.moedas -= preco;
    faltam.forEach((i) => { BL.estado.itens[i.id] = true; });
    vestirColecao(c);
    BL.som('vitoria');
    BL.desenhar();
    BL.aviso('Conjunto adquirido e já em uso.');
  }

  async function agir(acao, id) {
    const e = BL.estado;
    if (acao === 'categoria') { categoriaLoja = id; BL.desenhar(); }
    else if (acao === 'comprar-item') comprarItem(id);
    else if (acao === 'comprar-colecao') comprarColecao(id);
    else if (acao === 'comprar-fazendeiro') comprarFazendeiro(id);
    else if (acao === 'usar-fazendeiro') {
      const f = BL.FAZENDEIROS.find((x) => x.chave === id);
      if (f && BL.temItem(f)) { e.fazendeiro = f.chave; BL.salvar(); BL.som('toque'); BL.desenhar(); }
    }
    else if (acao === 'vestir-colecao') {
      const c = BL.COLECOES.find((x) => x.id === id);
      if (c && !BL.colecao.faltam(c).length) { vestirColecao(c); BL.som('toque'); BL.desenhar(); }
    } else if (acao === 'usar') {
      const it = BL.ITENS.find((i) => i.id === id);
      if (it && BL.temItem(it)) { e.personagem[it.tipo] = it.chave; BL.salvar(); BL.som('toque'); BL.desenhar(); }
    } else if (acao === 'retirar') {
      if (removivel(id)) { e.personagem[id] = ''; BL.salvar(); BL.desenhar(); }
    } else if (acao === 'opcao') {
      const [grupo, chave] = id.split(':');
      if (BL.OPCOES[grupo] && BL.OPCOES[grupo].itens[chave]) { e.personagem[grupo] = chave; BL.salvar(); BL.som('toque'); BL.desenhar(); }
    } else if (acao === 'testar-efeitos') {
      BL.som('vitoria');
      situacaoSom(e.config.som ? 'O som foi enviado. Se não o ouviu, siga as orientações abaixo.' : 'Os efeitos sonoros estão desativados nas Configurações.');
    } else if (acao === 'sair') BL.conta.sair();
    else if (acao === 'sincronizar') {
      await BL.conta.sincronizar();
      if (BL.conta.sessao()) { BL.desenhar(); BL.aviso(BL.conta.situacao); }
    } else if (acao === 'exportar') {
      const url = URL.createObjectURL(new Blob([JSON.stringify(e)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'feragacci-progresso-' + BL.dia() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (acao === 'zerar') {
      const ok = await BL.dialogo({
        titulo: 'Apagar todo o progresso?',
        texto: BL.conta.sessao() ? 'O progresso salvo na sua conta também será apagado. Esta ação não pode ser desfeita.' : 'Esta ação não pode ser desfeita.',
        botoes: [{ rotulo: 'Cancelar', valor: false, classe: 'azul' }, { rotulo: 'Apagar', valor: true, classe: 'texto vermelho' }]
      });
      if (ok) { BL.zerar(); BL.desenhar(); BL.aviso('Progresso apagado.'); }
    }
  }

  document.addEventListener('click', (ev) => {
    const acao = ev.target.closest('[data-acao]');
    if (acao && !acao.disabled) agir(acao.dataset.acao, acao.dataset.id);
  });
  document.addEventListener('change', async (ev) => {
    const t = ev.target;
    if (t.dataset.config) {
      BL.estado.config[t.dataset.config] = t.type === 'checkbox' ? t.checked : t.value;
      BL.salvar(); BL.desenhar();
    } else if (t.hasAttribute('data-nome')) {
      BL.estado.nome = t.value.trim();
      BL.salvar(); BL.desenhar();
    } else if (t.hasAttribute('data-importar') && t.files[0]) {
      try {
        const texto = await t.files[0].text();
        const ok = await BL.dialogo({
          titulo: 'Importar progresso?', texto: 'O progresso atual será substituído.',
          botoes: [{ rotulo: 'Importar', valor: true, classe: 'azul' }, { rotulo: 'Cancelar', valor: false, classe: 'texto' }]
        });
        if (ok) { BL.importar(texto); BL.desenhar(); BL.aviso('Progresso importado.'); }
      } catch (erro) {
        BL.aviso('Não foi possível importar este arquivo.');
      }
      t.value = '';
    }
  });

  const naEntrada = () => !BL.estado || document.body.classList.contains('na-entrada');
  window.addEventListener('hashchange', () => { if (!naEntrada()) BL.desenhar(); });
  setInterval(() => {
    if (naEntrada() || document.hidden || document.body.classList.contains('em-sessao') || document.querySelector('.veu')) return;
    const antes = BL.estado.diario.data;
    BL.atualizarDia();
    if (antes !== BL.estado.diario.data) BL.desenhar();
    else BL.atualizarIndicadores();
  }, 30000);
})();
