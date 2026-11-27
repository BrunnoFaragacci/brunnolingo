/* Telas principais e navegação. */
(function () {
  'use strict';

  const BL = window.BL;
  const esc = BL.escapar;
  const CURSO = window.CURSO;

  const abas = [
    ['aprender', '🏠', 'Aprender'],
    ['praticar', '🏋️', 'Praticar'],
    ['ranking', '🏆', 'Ranking'],
    ['missoes', '🎯', 'Missões'],
    ['loja', '💎', 'Loja'],
    ['perfil', '👤', 'Perfil']
  ];

  /* Desenhada em SVG porque o Windows não exibe emojis de bandeira. */
  const BANDEIRA = '<svg viewBox="0 0 26 18" width="29" height="20" role="img" aria-label="Inglês">' +
    '<rect width="26" height="18" rx="3" fill="#fff"/>' +
    [0, 4, 8, 12, 16].map((y) => '<rect y="' + y + '" width="26" height="2" fill="#d22f3d"/>').join('') +
    '<rect width="12" height="10" fill="#2b4a8b"/><g fill="#fff"><circle cx="3" cy="3" r="1"/><circle cx="8.5" cy="3" r="1"/><circle cx="5.8" cy="5.5" r="1"/><circle cx="3" cy="8" r="1"/><circle cx="8.5" cy="8" r="1"/></g></svg>';

  /* ---------- Progresso na trilha ---------- */
  /* Nós de cada unidade, em ordem: duas lições, baú, duas lições, revisão. */
  function nos() {
    const lista = [];
    CURSO.forEach((u) => {
      u.licoes.forEach((l, i) => {
        if (i === 2) lista.push({ tipo: 'bau', id: u.id + '-b', unidade: u });
        lista.push({ tipo: 'licao', id: l.id, unidade: u, licao: l });
      });
      lista.push({ tipo: 'revisao', id: u.id + '-r', unidade: u });
    });
    return lista;
  }
  const feito = (n) => (n.tipo === 'bau' ? !!BL.estado.baus[n.id] : !!BL.estado.progresso[n.id]);
  /* O nó atual é o primeiro ainda não concluído; baús não bloqueiam o avanço. */
  const noAtual = (lista) => lista.find((n) => !feito(n) && n.tipo !== 'bau');

  /* ---------- Missões ---------- */
  function missoes() {
    const d = BL.estado.diario, meta = BL.estado.config.meta;
    return [
      { id: 'xp', icone: '⚡', nome: 'Ganhe ' + meta + ' XP', atual: d.xp, alvo: meta, premio: 20 },
      { id: 'licoes', icone: '📘', nome: 'Conclua 3 lições', atual: d.licoes, alvo: 3, premio: 15 },
      { id: 'perfeita', icone: '🎯', nome: 'Conclua 1 lição sem erros', atual: d.perfeitas, alvo: 1, premio: 25 }
    ];
  }
  function cartaoMissoes() {
    return '<div class="lista-missoes">' + missoes().map((m) => {
      const pronto = m.atual >= m.alvo, resgatada = BL.estado.diario.resgatadas[m.id];
      return '<div class="missao"><span class="icone">' + m.icone + '</span><div class="missao-meio"><strong>' + esc(m.nome) + '</strong>' +
        '<div class="barra amarela"><div class="barra-cheia" style="width:' + Math.min(100, 100 * m.atual / m.alvo) + '%"></div><em>' +
        Math.min(m.atual, m.alvo) + ' / ' + m.alvo + '</em></div></div>' +
        (resgatada ? '<span class="premio">✅</span>'
          : pronto ? '<button type="button" class="botao pequeno" data-acao="resgatar" data-id="' + m.id + '">+' + m.premio + ' 💎</button>'
            : '<span class="premio">🎁</span>') + '</div>';
    }).join('') + '</div>';
  }

  BL.semanaOfensiva = function () {
    const e = BL.estado, inicio = BL.inicioSemana(), hoje = BL.dia();
    return '<div class="semana">' + ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((letra, i) => {
      const dia = BL.somarDias(inicio, i);
      const classe = e.xpPorDia[dia] ? 'ativo' : e.ofensiva.protegidos[dia] ? 'protegido' : '';
      return '<div class="' + classe + (dia === hoje ? ' hoje' : '') + '"><span>' + letra + '</span><b>' +
        (e.xpPorDia[dia] ? '✓' : e.ofensiva.protegidos[dia] ? '❄' : '') + '</b></div>';
    }).join('') + '</div>';
  };

  /* ---------- Corações ---------- */
  const PRECO_CORACOES = 350;
  const PRECO_PROTECAO = 200;

  function tempoCoracao() {
    const resta = Math.max(0, BL.MS_CORACAO - (Date.now() - BL.estado.coracaoEm));
    return Math.ceil(resta / 60000) + ' min';
  }

  /* Resolve como verdadeiro quando os corações são recuperados e a lição pode continuar. */
  BL.avisarSemCoracoes = async function () {
    const escolha = await BL.dialogo({
      titulo: 'Você está sem corações',
      texto: 'O próximo coração chega em ' + tempoCoracao() + '. Recupere todos com gemas ou faça uma prática para ganhar um.',
      conteudo: BL.mascote('triste', 110),
      botoes: [
        { rotulo: 'Recarregar (' + PRECO_CORACOES + ' 💎)', valor: 'comprar', classe: 'azul', desativado: BL.estado.gemas < PRECO_CORACOES },
        { rotulo: 'Praticar para ganhar ❤️', valor: 'praticar', classe: 'contorno' },
        { rotulo: 'Agora não', valor: '', classe: 'texto' }
      ]
    });
    if (escolha === 'comprar') {
      BL.estado.gemas -= PRECO_CORACOES;
      BL.ganharCoracao(BL.MAX_CORACOES);
      if (!document.body.classList.contains('em-sessao')) BL.desenhar();
      return true;
    }
    if (escolha === 'praticar') {
      const emSessao = document.body.classList.contains('em-sessao');
      if (emSessao) setTimeout(() => BL.iniciarSessao({ tipo: 'pratica', modo: 'geral' }), 0);
      else BL.iniciarSessao({ tipo: 'pratica', modo: 'geral' });
    }
    return false;
  };

  /* ---------- Barra de indicadores e painel lateral ---------- */
  function indicadores() {
    const e = BL.estado, ativoHoje = e.ofensiva.ultimo === BL.dia();
    return '<a href="#/perfil" class="ind" title="Curso de inglês">' + BANDEIRA + '</a>' +
      '<a href="#/perfil" class="ind laranja ' + (ativoHoje ? '' : 'apagado') + '" title="Ofensiva em dias">🔥 ' + e.ofensiva.dias + '</a>' +
      '<a href="#/loja" class="ind azul" title="Gemas">💎 ' + e.gemas + '</a>' +
      '<a href="#/loja" class="ind vermelho" title="Corações">❤️ ' + (e.config.coracoesInfinitos ? '∞' : e.coracoes) + '</a>' +
      '<a href="#/ranking" class="ind amarelo" title="XP total">⚡ ' + e.xp + '</a>';
  }

  /* ---------- Aprender ---------- */
  function telaAprender() {
    const lista = nos(), atual = noAtual(lista);
    const deslocamentos = [0, 45, 70, 45, 0, -45, -70, -45];
    let posicao = 0;
    let html = '';
    CURSO.forEach((u, ui) => {
      const daUnidade = lista.filter((n) => n.unidade === u);
      const alcancada = daUnidade.some(feito) || (atual && atual.unidade === u) || !atual;
      html += '<section class="unidade cor-' + u.cor + '"><header class="faixa"><div><span>Unidade ' + u.numero + ' · ' + u.nivel + '</span>' +
        '<h2>' + esc(u.titulo) + '</h2></div><button type="button" class="botao-guia" data-acao="guia" data-id="' + ui + '">📖 Guia</button></header>';
      if (!alcancada) html += '<button type="button" class="botao contorno pular-para" data-acao="teste" data-id="' + ui + '">⏩ Fazer teste e começar aqui</button>';
      html += '<div class="trilha">';
      daUnidade.forEach((n, i) => {
        const concluido = feito(n), eAtual = n === atual;
        const aberto = concluido || eAtual ||
          (n.tipo === 'bau' && daUnidade.slice(0, i).every(feito));
        const vezes = BL.estado.progresso[n.id] || 0;
        const icone = n.tipo === 'bau' ? (concluido ? '📭' : '🎁') : !aberto ? '🔒'
          : n.tipo === 'revisao' ? '🏆' : concluido ? '👑' : '⭐';
        const nome = n.tipo === 'bau' ? 'Baú de gemas' : n.tipo === 'revisao' ? 'Revisão da unidade' : n.licao.titulo;
        const x = deslocamentos[posicao++ % deslocamentos.length];
        html += '<div class="passo" style="--x:' + x + 'px">' +
          (eAtual ? '<span class="comecar">Começar</span>' : '') +
          '<button type="button" class="no ' + (concluido ? 'concluido' : aberto ? 'aberto' : 'bloqueado') + (eAtual ? ' atual' : '') + ' ' + n.tipo + '"' +
          ' data-acao="no" data-id="' + n.id + '" aria-label="' + esc(nome + (aberto ? '' : ' (bloqueado)')) + '">' + icone + '</button>' +
          (vezes && n.tipo === 'licao' ? '<span class="estrelas">' + '★'.repeat(Math.min(3, vezes)) + '☆'.repeat(3 - Math.min(3, vezes)) + '</span>' : '') +
          (i === 1 ? '<span class="capi ' + (x > 0 ? 'lado-esquerdo' : 'lado-direito') + '">' + BL.mascote(concluido ? 'feliz' : 'normal', 90) + '</span>' : '') +
          '</div>';
      });
      html += '</div></section>';
    });
    if (!atual) html = '<div class="cartao centro">' + BL.mascote('feliz', 120) + '<h2>Curso concluído!</h2><p>Continue praticando para manter o domínio.</p></div>' + html;
    return html;
  }

  async function abrirNo(id) {
    const lista = nos(), atual = noAtual(lista), n = lista.find((x) => x.id === id);
    const daUnidade = lista.filter((x) => x.unidade === n.unidade);
    const aberto = feito(n) || n === atual || (n.tipo === 'bau' && daUnidade.slice(0, daUnidade.indexOf(n)).every(feito));
    if (!aberto) { BL.aviso('Conclua as etapas anteriores para desbloquear.'); return; }

    if (n.tipo === 'bau') {
      if (feito(n)) { BL.aviso('Este baú já foi aberto.'); return; }
      const premio = 20 + Math.floor(Math.random() * 31);
      BL.estado.baus[n.id] = true;
      BL.estado.gemas += premio;
      BL.salvar();
      BL.som('vitoria');
      BL.desenhar();
      await BL.dialogo({ titulo: 'Você ganhou ' + premio + ' gemas!', conteudo: '<div class="chama">💎</div>', botoes: [{ rotulo: 'Continuar', valor: true }] });
      return;
    }

    const vezes = BL.estado.progresso[n.id] || 0;
    const ok = await BL.dialogo({
      titulo: n.tipo === 'revisao' ? 'Revisão da unidade ' + n.unidade.numero : n.licao.titulo,
      texto: n.tipo === 'revisao' ? 'Exercícios variados com todo o conteúdo da unidade.'
        : vezes >= 3 ? 'Nível máximo atingido. Revise quando desejar.'
          : 'Nível ' + (vezes + 1) + ' de 3. A cada nível, os exercícios ficam mais difíceis.',
      botoes: [{ rotulo: (vezes ? 'Revisar' : 'Começar') + ' (+' + (n.tipo === 'revisao' ? 15 : 10) + ' XP)', valor: true }, { rotulo: 'Voltar', valor: false, classe: 'texto' }]
    });
    if (!ok) return;
    if (n.tipo === 'revisao') BL.iniciarSessao({ tipo: 'revisao', unidade: n.unidade });
    else BL.iniciarSessao({ tipo: 'licao', licao: n.licao });
  }

  async function abrirGuia(ui) {
    const u = CURSO[ui];
    const frases = u.licoes.map((l) => l.listaFrases[0]);
    const conteudo = '<div class="guia"><h3>Dicas</h3><ul>' + u.dicas.map((d) => '<li>' + esc(d) + '</li>').join('') + '</ul>' +
      '<h3>Frases-chave</h3>' + frases.map((f) => '<button type="button" class="frase-guia" data-falar="' + esc(f.en) + '">🔊 <span><b lang="en">' +
        esc(f.en) + '</b><i>' + esc(f.pt) + '</i></span></button>').join('') + '</div>';
    await BL.dialogo({ titulo: 'Unidade ' + u.numero + ': ' + u.titulo, conteudo, botoes: [{ rotulo: 'Fechar', valor: true, classe: 'azul' }] });
  }

  async function iniciarTeste(ui) {
    const anteriores = CURSO.slice(0, ui).flatMap((u) => u.licoes);
    const ok = await BL.dialogo({
      titulo: 'Começar na unidade ' + (ui + 1) + '?',
      texto: 'Responda a um teste sobre as unidades anteriores. São permitidos até dois erros; no terceiro, o teste é encerrado.',
      conteudo: BL.mascote('normal', 100),
      botoes: [{ rotulo: 'Fazer o teste', valor: true }, { rotulo: 'Voltar', valor: false, classe: 'texto' }]
    });
    if (ok) BL.iniciarSessao({ tipo: 'teste', ate: anteriores });
  }

  /* ---------- Praticar ---------- */
  function telaPraticar() {
    const erros = BL.estado.erros.filter((id) => BL.frases.has(id)).length;
    const modos = [
      ['geral', '🏋️', 'Prática geral', 'Exercícios variados sobre o que você já estudou.', true],
      ['erros', '🩹', 'Revisar erros', erros ? erros + (erros === 1 ? ' frase para revisar.' : ' frases para revisar.') : 'Nenhum erro pendente.', erros > 0],
      ['palavras', '🧠', 'Palavras fracas', 'Reforce o vocabulário que está sendo esquecido.', true],
      ['escuta', '🎧', 'Treino de escuta', 'Ouça e monte as frases.', BL.temVoz && BL.estado.config.escuta],
      ['fala', '🎤', 'Treino de fala', BL.Reconhecimento ? 'Pronuncie frases em voz alta.' : 'Disponível no Chrome, no Edge e no Safari.', !!BL.Reconhecimento && BL.estado.config.fala],
      ['escrita', '✍️', 'Treino de escrita', 'Escreva as frases em inglês.', true]
    ];
    const vistas = Array.from(BL.palavras.values()).filter((p) => BL.estado.palavras[p.en])
      .sort((a, b) => BL.forca(a.en) - BL.forca(b.en));
    return '<h1>Praticar</h1><p class="sub">Cada prática concluída devolve um coração.</p><div class="modos">' +
      modos.map(([id, icone, nome, desc, ativo]) => '<button type="button" class="modo" data-acao="praticar" data-id="' + id + '"' + (ativo ? '' : ' disabled') + '>' +
        '<span class="icone">' + icone + '</span><span><strong>' + nome + '</strong><small>' + desc + '</small></span></button>').join('') +
      '</div><h2>Meu vocabulário (' + vistas.length + ')</h2>' +
      (vistas.length ? '<input type="search" class="busca" placeholder="Pesquisar palavra" aria-label="Pesquisar palavra"><div class="vocabulario">' +
        vistas.map((p) => '<button type="button" class="termo" data-falar="' + esc(p.en) + '" data-busca="' + esc((p.en + ' ' + p.pt).toLowerCase()) + '">' +
          '<span class="emoji">' + p.emoji + '</span><span><b lang="en">' + esc(p.en) + '</b><i>' + esc(p.pt) + '</i></span>' +
          '<span class="forca" aria-label="Domínio ' + BL.forca(p.en) + ' de 5">' + '<u></u>'.repeat(BL.forca(p.en)) + '<s></s>'.repeat(5 - BL.forca(p.en)) + '</span></button>').join('') + '</div>'
        : '<div class="cartao centro">As palavras aparecerão aqui após a primeira lição.</div>');
  }

  /* ---------- Ranking semanal com competidores simulados ---------- */
  const rivais = [['Ana', 62], ['Carlos', 48], ['Mariana', 40], ['João', 31], ['Beatriz', 26], ['Lucas', 19], ['Fernanda', 14], ['Rafael', 9], ['Juliana', 5]];
  function pontuacoes() {
    const agora = new Date(), inicio = BL.inicioSemana(agora);
    const decorrido = Math.min(7, BL.diasEntre(inicio, BL.dia(agora)) + agora.getHours() / 24);
    let semente = Array.from(inicio).reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
    const lista = rivais.map(([nome, ritmo]) => {
      semente = (semente * 1103515245 + 12345) >>> 0;
      const fator = 0.6 + (semente % 800) / 1000;
      return { nome, xp: Math.round(ritmo * fator * decorrido / 5) * 5, voce: false };
    });
    let meu = 0;
    for (let i = 0; i < 7; i++) meu += BL.estado.xpPorDia[BL.somarDias(inicio, i)] || 0;
    lista.push({ nome: BL.estado.nome || 'Você', xp: meu, voce: true });
    return lista.sort((a, b) => b.xp - a.xp || (b.voce ? 1 : 0) - (a.voce ? 1 : 0));
  }
  function telaRanking() {
    const restam = 7 - BL.diasEntre(BL.inicioSemana(), BL.dia());
    return '<h1>Ranking semanal</h1><p class="sub">Competidores simulados para incentivar o estudo. ' +
      (restam === 1 ? 'Último dia da semana.' : 'Restam ' + restam + ' dias.') + '</p><ol class="ranking">' +
      pontuacoes().map((p, i) => '<li class="' + (p.voce ? 'voce' : '') + '"><span class="pos">' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</span>' +
        '<span class="avatar">' + esc(p.nome.charAt(0).toUpperCase()) + '</span><strong>' + esc(p.nome) + '</strong><span>' + p.xp + ' XP</span></li>').join('') + '</ol>';
  }

  /* ---------- Missões ---------- */
  function telaMissoes() {
    return '<h1>Missões do dia</h1><p class="sub">As missões são renovadas à meia-noite.</p><div class="cartao">' + cartaoMissoes() + '</div>';
  }

  /* ---------- Loja ---------- */
  function telaLoja() {
    const e = BL.estado, cheio = e.coracoes >= BL.MAX_CORACOES || e.config.coracoesInfinitos;
    const item = (icone, nome, desc, botao) => '<div class="item"><span class="icone">' + icone + '</span><div><strong>' + nome + '</strong><small>' + desc + '</small></div>' + botao + '</div>';
    const comprar = (id, preco, bloqueio) => '<button type="button" class="botao pequeno contorno" data-acao="comprar" data-id="' + id + '"' +
      (bloqueio || e.gemas < preco ? ' disabled' : '') + '>' + (bloqueio || preco + ' 💎') + '</button>';
    return '<h1>Loja</h1><p class="sub">Você tem ' + e.gemas + ' gemas. Elas são obtidas ao concluir lições, missões e baús.</p><div class="cartao">' +
      item('❤️', 'Recarregar corações', cheio ? 'Seus corações estão completos.' : 'Próximo coração gratuito em ' + tempoCoracao() + '.', comprar('coracoes', PRECO_CORACOES, cheio ? 'Cheio' : '')) +
      item('🧊', 'Proteção de ofensiva', 'Preserva a ofensiva em um dia sem estudo. Você tem ' + e.ofensiva.protecoes + ' de 2.', comprar('protecao', PRECO_PROTECAO, e.ofensiva.protecoes >= 2 ? 'Máximo' : '')) +
      '</div>';
  }

  /* ---------- Perfil ---------- */
  function conquistas() {
    const e = BL.estado;
    const palavras = Object.keys(e.palavras).length;
    return [
      ['🔥', 'Constância', e.ofensiva.recorde, [3, 7, 30, 100], 'dias de ofensiva'],
      ['⚡', 'Experiência', e.xp, [100, 500, 1500, 5000], 'XP'],
      ['📚', 'Vocabulário', palavras, [25, 75, 150, 280], 'palavras'],
      ['🎯', 'Precisão', e.contadores.perfeitas, [1, 10, 30, 100], 'lições sem erros'],
      ['🏋️', 'Dedicação', e.contadores.praticas, [1, 10, 30, 100], 'práticas']
    ];
  }
  function graficoSemana() {
    const hoje = BL.dia();
    const dias = Array.from({ length: 7 }, (_, i) => BL.somarDias(hoje, i - 6));
    const maximo = Math.max(BL.estado.config.meta, ...dias.map((d) => BL.estado.xpPorDia[d] || 0));
    return '<div class="grafico">' + dias.map((d) => {
      const xp = Number(BL.estado.xpPorDia[d]) || 0;
      const [a, m, dia] = d.split('-').map(Number);
      const nome = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(a, m - 1, dia).getDay()];
      return '<div><em>' + xp + '</em><span class="coluna"><i style="height:' + (100 * xp / maximo) + '%"></i></span><small>' + nome + '</small></div>';
    }).join('') + '</div>';
  }
  function telaPerfil() {
    const e = BL.estado, c = e.config;
    const stat = (icone, valor, rotulo) => '<div class="stat"><span>' + icone + '</span><div><strong>' + valor + '</strong><small>' + rotulo + '</small></div></div>';
    const chave = (id, rotulo) => '<label class="linha-config"><span>' + rotulo + '</span><input type="checkbox" data-config="' + id + '"' + (c[id] ? ' checked' : '') + '></label>';
    const opcao = (v, rotulo, atual) => '<option value="' + v + '"' + (String(v) === String(atual) ? ' selected' : '') + '>' + rotulo + '</option>';
    return '<div class="perfil-topo">' + BL.mascote('feliz', 110) + '<div><h1>' + esc(e.nome || 'Meu perfil') + '</h1><p class="sub">Estudando inglês desde ' +
      esc(e.criado.split('-').reverse().join('/')) + '</p></div></div>' +
      '<h2>Estatísticas</h2><div class="stats">' + stat('🔥', e.ofensiva.dias, 'Ofensiva atual') + stat('🏅', e.ofensiva.recorde, 'Maior ofensiva') +
      stat('⚡', e.xp, 'XP total') + stat('📘', e.contadores.licoes, 'Lições concluídas') + '</div>' +
      '<h2>Esta semana</h2><div class="cartao">' + BL.semanaOfensiva() + graficoSemana() + '</div>' +
      '<h2>Conquistas</h2><div class="cartao">' + conquistas().map(([icone, nome, valor, metas, un]) => {
        const nivel = metas.filter((m) => valor >= m).length;
        const alvo = metas[Math.min(nivel, metas.length - 1)];
        return '<div class="missao"><span class="medalha n' + nivel + '">' + icone + '<small>Nv ' + nivel + '</small></span><div class="missao-meio"><strong>' + nome + '</strong>' +
          '<div class="barra amarela"><div class="barra-cheia" style="width:' + Math.min(100, 100 * valor / alvo) + '%"></div><em>' + Math.min(valor, alvo) + ' / ' + alvo + '</em></div>' +
          '<small>' + (nivel === metas.length ? 'Concluída' : 'Alcance ' + alvo + ' ' + un) + '</small></div></div>';
      }).join('') + '</div>' +
      '<h2>Configurações</h2><div class="cartao">' +
      '<label class="linha-config"><span>Seu nome</span><input type="text" maxlength="30" data-nome value="' + esc(e.nome) + '"></label>' +
      '<label class="linha-config"><span>Meta diária</span><select data-config="meta">' +
      opcao(10, 'Leve (10 XP)', c.meta) + opcao(20, 'Regular (20 XP)', c.meta) + opcao(30, 'Séria (30 XP)', c.meta) + opcao(50, 'Intensa (50 XP)', c.meta) + '</select></label>' +
      '<label class="linha-config"><span>Tema</span><select data-config="tema">' + opcao('auto', 'Automático', c.tema) + opcao('claro', 'Claro', c.tema) + opcao('escuro', 'Escuro', c.tema) + '</select></label>' +
      chave('som', 'Efeitos sonoros e vibração') + chave('escuta', 'Exercícios de escuta') + chave('fala', 'Exercícios de fala') + chave('coracoesInfinitos', 'Corações ilimitados') +
      '</div><h2>Meu progresso</h2><div class="cartao"><p class="sub">O progresso é salvo somente neste navegador. Exporte uma cópia para não perdê-lo ou para usá-lo em outro aparelho.</p>' +
      '<div class="acoes"><button type="button" class="botao azul" data-acao="exportar">Exportar</button>' +
      '<label class="botao contorno">Importar<input type="file" accept="application/json,.json" data-importar hidden></label>' +
      '<button type="button" class="botao texto vermelho" data-acao="zerar">Apagar progresso</button></div></div>';
  }

  /* ---------- Desenho e eventos ---------- */
  const telas = { aprender: telaAprender, praticar: telaPraticar, ranking: telaRanking, missoes: telaMissoes, loja: telaLoja, perfil: telaPerfil };
  const rota = () => { const r = location.hash.replace('#/', ''); return telas[r] ? r : 'aprender'; };
  let rotaDesenhada = '';

  function aplicarTema() {
    const t = BL.estado.config.tema;
    if (t === 'auto') delete document.documentElement.dataset.tema;
    else document.documentElement.dataset.tema = t;
  }

  BL.desenhar = function () {
    const r = rota(), mudou = r !== rotaDesenhada, rolagem = window.scrollY;
    aplicarTema();
    document.getElementById('menu').innerHTML = abas.map(([id, icone, nome]) =>
      '<a href="#/' + id + '"' + (id === r ? ' class="ativa" aria-current="page"' : '') + '><span>' + icone + '</span><b>' + nome + '</b></a>').join('');
    document.getElementById('indicadores').innerHTML = indicadores();
    document.getElementById('conteudo').innerHTML = telas[r]();
    const meta = BL.estado.config.meta, hoje = BL.estado.diario.xp;
    document.getElementById('lateral').innerHTML =
      '<div class="cartao"><h3>Meta diária</h3><div class="barra amarela"><div class="barra-cheia" style="width:' + Math.min(100, 100 * hoje / meta) + '%"></div><em>' + hoje + ' / ' + meta + ' XP</em></div></div>' +
      (r === 'missoes' ? '' : '<div class="cartao"><h3>Missões do dia</h3>' + cartaoMissoes() + '</div>') +
      '<div class="cartao centro">' + BL.mascote(hoje >= meta ? 'feliz' : 'normal', 90) + '<p>' +
      (hoje >= meta ? 'Meta de hoje alcançada. Excelente!' : 'Faça uma lição hoje para avançar em direção à sua meta.') + '</p></div>';
    if (mudou) {
      rotaDesenhada = r;
      const atual = r === 'aprender' && document.querySelector('.no.atual');
      if (atual && innerHeight > 300 && atual.getBoundingClientRect().top + window.scrollY > innerHeight * 0.75) atual.scrollIntoView({ block: 'center' });
      else window.scrollTo(0, 0);
    } else window.scrollTo(0, rolagem);
  };

  async function agir(acao, id) {
    const e = BL.estado;
    if (acao === 'no') abrirNo(id);
    else if (acao === 'guia') abrirGuia(Number(id));
    else if (acao === 'teste') iniciarTeste(Number(id));
    else if (acao === 'praticar') BL.iniciarSessao({ tipo: 'pratica', modo: id });
    else if (acao === 'resgatar') {
      const m = missoes().find((x) => x.id === id);
      if (m && m.atual >= m.alvo && !e.diario.resgatadas[id]) {
        e.diario.resgatadas[id] = true;
        e.gemas += m.premio;
        BL.salvar(); BL.som('certo'); BL.desenhar();
      }
    } else if (acao === 'comprar') {
      if (id === 'coracoes' && e.gemas >= PRECO_CORACOES && e.coracoes < BL.MAX_CORACOES) { e.gemas -= PRECO_CORACOES; BL.ganharCoracao(BL.MAX_CORACOES); BL.aviso('Corações recarregados.'); }
      if (id === 'protecao' && e.gemas >= PRECO_PROTECAO && e.ofensiva.protecoes < 2) { e.gemas -= PRECO_PROTECAO; e.ofensiva.protecoes++; BL.aviso('Proteção de ofensiva adquirida.'); }
      BL.salvar(); BL.desenhar();
    } else if (acao === 'exportar') {
      const url = URL.createObjectURL(new Blob([JSON.stringify(e)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'brunnolingo-progresso-' + BL.dia() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (acao === 'zerar') {
      const ok = await BL.dialogo({
        titulo: 'Apagar todo o progresso?', texto: 'Esta ação não pode ser desfeita.',
        botoes: [{ rotulo: 'Cancelar', valor: false, classe: 'azul' }, { rotulo: 'Apagar', valor: true, classe: 'texto vermelho' }]
      });
      if (ok) { BL.zerar(); BL.desenhar(); BL.aviso('Progresso apagado.'); }
    }
  }

  document.addEventListener('click', (ev) => {
    const acao = ev.target.closest('[data-acao]');
    if (acao && !acao.disabled) { agir(acao.dataset.acao, acao.dataset.id); return; }
    const falar = ev.target.closest('[data-falar]');
    if (falar) BL.falar(falar.dataset.falar);
  });
  document.addEventListener('input', (ev) => {
    if (ev.target.matches('.busca')) {
      const q = ev.target.value.trim().toLowerCase();
      document.querySelectorAll('.termo').forEach((t) => { t.hidden = !t.dataset.busca.includes(q); });
    }
  });
  document.addEventListener('change', async (ev) => {
    const t = ev.target;
    if (t.dataset.config) {
      const k = t.dataset.config;
      BL.estado.config[k] = t.type === 'checkbox' ? t.checked : k === 'meta' ? Number(t.value) : t.value;
      BL.salvar(); BL.desenhar();
    } else if (t.hasAttribute('data-nome')) {
      BL.estado.nome = t.value.trim();
      BL.salvar(); BL.desenhar();
    } else if (t.hasAttribute('data-importar') && t.files[0]) {
      try {
        const texto = await t.files[0].text();
        const ok = await BL.dialogo({
          titulo: 'Importar progresso?', texto: 'O progresso atual deste navegador será substituído.',
          botoes: [{ rotulo: 'Importar', valor: true, classe: 'azul' }, { rotulo: 'Cancelar', valor: false, classe: 'texto' }]
        });
        if (ok) { BL.importar(texto); BL.desenhar(); BL.aviso('Progresso importado.'); }
      } catch (erro) {
        BL.aviso('Não foi possível importar este arquivo.');
      }
      t.value = '';
    }
  });

  window.addEventListener('hashchange', () => BL.desenhar());
  setInterval(() => {
    if (document.body.classList.contains('em-sessao') || document.querySelector('.veu')) return;
    const antes = BL.estado.coracoes + BL.estado.diario.data;
    BL.atualizarDia();
    if (antes !== BL.estado.coracoes + BL.estado.diario.data) BL.desenhar();
  }, 30000);

  BL.carregar();
  BL.desenhar();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
