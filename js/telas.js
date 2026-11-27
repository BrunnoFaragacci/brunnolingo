/* Telas principais e navegação. */
(function () {
  'use strict';

  const BL = window.BL;
  const esc = BL.escapar;
  const TEMAS = window.TEMAS;

  const abas = [
    ['aprender', '🏠', 'Aprender'],
    ['vila', '🚜', 'Fazenda'],
    ['praticar', '🏋️', 'Praticar'],
    ['ranking', '🏆', 'Ranking'],
    ['missoes', '🎯', 'Missões'],
    ['loja', '🛒', 'Loja'],
    ['personagem', '🎨', 'Personagem'],
    ['perfil', '👤', 'Perfil']
  ];

  /* Desenhada em SVG porque o Windows não exibe emojis de bandeira. */
  const BANDEIRA = '<svg viewBox="0 0 26 18" width="29" height="20" aria-hidden="true">' +
    '<rect width="26" height="18" rx="3" fill="#fff"/>' +
    [0, 4, 8, 12, 16].map((y) => '<rect y="' + y + '" width="26" height="2" fill="#d22f3d"/>').join('') +
    '<rect width="12" height="10" fill="#2b4a8b"/><g fill="#fff"><circle cx="3" cy="3" r="1"/><circle cx="8.5" cy="3" r="1"/><circle cx="5.8" cy="5.5" r="1"/><circle cx="3" cy="8" r="1"/><circle cx="8.5" cy="8" r="1"/></g></svg>';

  /* ---------- Progresso na trilha ---------- */
  const SEQUENCIA_JOGOS = Object.keys(BL.JOGOS);
  /* Nós de cada unidade, em ordem: lição, minijogo, lição, baú, lição, minijogo, lição, revisão. */
  function nos() {
    const lista = [];
    BL.tema().unidades.forEach((u, ui) => {
      const jogo = (ordem) => ({
        tipo: 'jogo', id: u.id + '-j' + ordem, unidade: u, ordem,
        jogo: SEQUENCIA_JOGOS[(ui * 2 + ordem - 1) % SEQUENCIA_JOGOS.length]
      });
      u.licoes.forEach((l, i) => {
        if (i === 1) lista.push(jogo(1));
        if (i === 2) lista.push({ tipo: 'bau', id: u.id + '-b', unidade: u });
        if (i === 3) lista.push(jogo(2));
        lista.push({ tipo: 'licao', id: l.id, unidade: u, licao: l });
      });
      lista.push({ tipo: 'revisao', id: u.id + '-r', unidade: u });
    });
    return lista;
  }
  /* Baús e minijogos são recompensas: não bloqueiam o avanço. */
  const recompensa = (n) => n.tipo === 'bau' || n.tipo === 'jogo';
  const feito = (n) => (n.tipo === 'bau' ? !!BL.estado.baus[n.id] : n.tipo === 'jogo' ? !!BL.estado.jogos[n.id] : !!BL.estado.progresso[n.id]);
  /* O nó atual é a primeira lição ou revisão ainda não concluída. */
  const noAtual = (lista) => lista.find((n) => !feito(n) && !recompensa(n));
  function aberto(lista, n) {
    if (feito(n) || n === noAtual(lista)) return true;
    if (!recompensa(n)) return false;
    const daUnidade = lista.filter((x) => x.unidade === n.unidade);
    return daUnidade.slice(0, daUnidade.indexOf(n)).filter((x) => !recompensa(x)).every(feito);
  }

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
        Math.min(Number(m.atual), m.alvo) + ' / ' + m.alvo + '</em></div></div>' +
        (resgatada ? '<span class="premio">✅</span>'
          : pronto ? '<button type="button" class="botao pequeno" data-acao="resgatar" data-id="' + m.id + '">+' + m.premio + ' 🪙</button>'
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
      texto: 'O próximo coração chega em ' + tempoCoracao() + '. Recupere todos com moedas, faça uma prática para ganhar um ou use o nível fácil, que não gasta corações.',
      conteudo: BL.mascote('triste', 110),
      botoes: [
        { rotulo: 'Recarregar (' + PRECO_CORACOES + ' 🪙)', valor: 'comprar', classe: 'azul', desativado: BL.estado.moedas < PRECO_CORACOES },
        { rotulo: 'Praticar para ganhar ❤️', valor: 'praticar', classe: 'contorno' },
        { rotulo: 'Agora não', valor: '', classe: 'texto' }
      ]
    });
    if (escolha === 'comprar') {
      BL.estado.moedas -= PRECO_CORACOES;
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

  /* ---------- Barra de indicadores ---------- */
  const iconeTema = (t) => (t.id === 'geral' ? BANDEIRA : '<span class="icone-tema">' + t.icone + '</span>');
  function indicadores() {
    const e = BL.estado, ativoHoje = e.ofensiva.ultimo === BL.dia(), tema = BL.tema();
    return '<button type="button" class="ind tema-atual" data-acao="temas" title="Tema: ' + esc(tema.nome) + '" aria-label="Trocar de tema. Atual: ' + esc(tema.nome) + '">' + iconeTema(tema) + '</button>' +
      '<a href="#/perfil" class="ind laranja ' + (ativoHoje ? '' : 'apagado') + '" title="Ofensiva em dias">🔥 ' + Number(e.ofensiva.dias) + '</a>' +
      '<a href="#/loja" class="ind amarelo" title="Moedas">🪙 ' + Number(e.moedas) + '</a>' +
      '<a href="#/loja" class="ind vermelho" title="Corações">❤️ ' + (e.config.coracoesInfinitos ? '∞' : Number(e.coracoes)) + '</a>' +
      '<a href="#/ranking" class="ind azul" title="XP total">⚡ ' + Number(e.xp) + '</a>';
  }

  /* ---------- Temas de interesse ---------- */
  const progressoDoTema = (t) => {
    const licoes = t.unidades.flatMap((u) => u.licoes);
    return { feitas: licoes.filter((l) => BL.estado.progresso[l.id]).length, total: licoes.length };
  };
  function trocarTema(id) {
    if (!TEMAS.some((t) => t.id === id) || id === BL.tema().id) return;
    BL.estado.config.curso = id;
    BL.salvar();
    BL.desenhar(true);
  }
  async function escolherTema() {
    const escolha = await BL.dialogo({
      titulo: 'Temas de interesse', texto: 'Cada tema tem a sua própria trilha. O XP e as moedas são compartilhados.',
      botoes: [
        ...BL.meusTemas().map((t) => {
          const p = progressoDoTema(t);
          return { rotulo: t.icone + ' ' + t.nome + ' · ' + p.feitas + '/' + p.total, valor: t.id, classe: t.id === BL.tema().id ? 'azul' : 'contorno' };
        }),
        { rotulo: '✏️ Alterar interesses', valor: 'interesses', classe: 'texto' },
        { rotulo: 'Fechar', valor: '', classe: 'texto' }
      ]
    });
    if (escolha === 'interesses') BL.escolherInteresses(false);
    else if (escolha) trocarTema(escolha);
  }
  function seletorTemas() {
    return '<div class="chips" role="group" aria-label="Temas de interesse">' + BL.meusTemas().map((t) =>
      '<button type="button" class="chip' + (t.id === BL.tema().id ? ' ativa' : '') + '" data-acao="tema" data-id="' + t.id + '" aria-pressed="' + (t.id === BL.tema().id) + '">' +
      t.icone + ' ' + esc(t.nome) + '</button>').join('') +
      '<button type="button" class="chip adicionar" data-acao="interesses">✏️ Interesses</button></div><p class="sub descricao-tema">' + esc(BL.tema().descricao) + '</p>';
  }

  /* ---------- Aprender ---------- */
  function telaAprender() {
    const lista = nos(), atual = noAtual(lista);
    const deslocamentos = [0, 45, 70, 45, 0, -45, -70, -45];
    let posicao = 0;
    let html = '';
    BL.tema().unidades.forEach((u, ui) => {
      const daUnidade = lista.filter((n) => n.unidade === u);
      const unidadeAtual = !!atual && atual.unidade === u;
      const alcancada = daUnidade.some(feito) || unidadeAtual || !atual;
      html += '<section class="unidade cor-' + u.cor + '"><header class="faixa"><div><span>Unidade ' + u.numero + ' · ' + u.nivel + '</span>' +
        '<h2>' + esc(u.titulo) + '</h2></div><button type="button" class="botao-guia" data-acao="guia" data-id="' + ui + '">📖 Guia</button></header>';
      if (!alcancada) html += '<button type="button" class="botao contorno pular-para" data-acao="teste" data-id="' + ui + '">⏩ Fazer teste e começar aqui</button>';
      html += '<div class="trilha">';
      daUnidade.forEach((n, i) => {
        const concluido = feito(n), eAtual = n === atual, livre = aberto(lista, n);
        const vezes = Number(BL.estado.progresso[n.id]) || 0;
        const icone = n.tipo === 'bau' ? (concluido ? '📭' : '🎁') : !livre ? '🔒'
          : n.tipo === 'jogo' ? BL.JOGOS[n.jogo].icone : n.tipo === 'revisao' ? '🏆' : concluido ? '👑' : '⭐';
        const nome = n.tipo === 'bau' ? 'Baú de moedas' : n.tipo === 'jogo' ? 'Minijogo: ' + BL.JOGOS[n.jogo].nome
          : n.tipo === 'revisao' ? 'Revisão da unidade' : n.licao.titulo;
        const notaJogo = n.tipo === 'jogo' ? Math.min(3, Number(BL.estado.jogos[n.id]) || 0) : 0;
        const x = deslocamentos[posicao++ % deslocamentos.length];
        const lado = x > 0 ? 'lado-esquerdo' : 'lado-direito';
        let figura = '';
        /* O personagem do usuário marca a posição atual; a Capi acompanha as demais unidades. */
        if (eAtual) figura = '<span class="figura voce ' + lado + '">' + BL.avatar(BL.estado.personagem, 70, { rotulo: 'Seu personagem' }) + '</span>';
        else if (!unidadeAtual && i === 1) figura = '<span class="figura ' + lado + '">' + BL.mascote(concluido ? 'feliz' : 'normal', 90) + '</span>';
        html += '<div class="passo" style="--x:' + x + 'px">' +
          (eAtual ? '<span class="comecar">Começar</span>' : '') +
          '<button type="button" class="no ' + (concluido ? 'concluido' : livre ? 'aberto' : 'bloqueado') + (eAtual ? ' atual' : '') + ' ' + n.tipo + '"' +
          ' data-acao="no" data-id="' + n.id + '" aria-label="' + esc(nome + (livre ? '' : ' (bloqueado)')) + '">' + icone + '</button>' +
          (vezes && n.tipo === 'licao' ? '<span class="estrelas">' + '★'.repeat(Math.min(3, vezes)) + '☆'.repeat(3 - Math.min(3, vezes)) + '</span>' : '') +
          (notaJogo ? '<span class="estrelas">' + '★'.repeat(notaJogo) + '☆'.repeat(3 - notaJogo) + '</span>' : '') +
          figura + '</div>';
      });
      html += '</div></section>';
    });
    if (!atual) html = '<div class="cartao centro">' + BL.mascote('feliz', 120) + '<h2>Tema concluído!</h2><p>Escolha outro tema ou continue praticando.</p></div>' + html;
    const semAudio = BL.navegadorEmbutido || !BL.temVoz
      ? '<div class="cartao centro">🔇 Este navegador pode não reproduzir áudio. Abra o site no Chrome ou no Safari.</div>' : '';
    return semAudio + seletorTemas() + html;
  }

  function opcoesDificuldade() {
    const atual = BL.estado.config.dificuldade;
    return '<fieldset class="dificuldades"><legend>Nível de dificuldade</legend>' + Object.entries(BL.DIFICULDADES).map(([id, d]) =>
      '<label><input type="radio" name="dificuldade" data-config="dificuldade" value="' + id + '"' + (id === atual ? ' checked' : '') + '>' +
      '<span><strong>' + d.icone + ' ' + d.nome + '</strong><small>' + d.desc + '</small></span><em>' + d.xp + ' XP<br>' + d.moedas + ' 🪙</em></label>').join('') + '</fieldset>';
  }

  async function abrirNo(id) {
    const lista = nos(), n = lista.find((x) => x.id === id);
    if (!n) return;
    if (!aberto(lista, n)) { BL.aviso('Conclua as etapas anteriores para desbloquear.'); return; }

    if (n.tipo === 'bau') {
      if (feito(n)) { BL.aviso('Este baú já foi aberto.'); return; }
      const premio = 20 + Math.floor(Math.random() * 31);
      BL.estado.baus[n.id] = true;
      BL.estado.moedas += premio;
      BL.salvar();
      BL.som('vitoria');
      BL.desenhar();
      await BL.dialogo({ titulo: 'Você ganhou ' + premio + ' moedas!', conteudo: '<div class="chama">🪙</div>', botoes: [{ rotulo: 'Continuar', valor: true }] });
      return;
    }

    if (n.tipo === 'jogo') {
      const j = BL.JOGOS[n.jogo];
      const ok = await BL.dialogo({
        titulo: j.nome,
        texto: j.desc + (feito(n) ? ' Você já recebeu o prêmio desta fase; repetir rende um prêmio menor.' : ' Conquiste estrelas para ganhar moedas e folhas.'),
        conteudo: '<div class="chama">' + j.icone + '</div>',
        botoes: [{ rotulo: 'Jogar', valor: true }, { rotulo: 'Voltar', valor: false, classe: 'texto' }]
      });
      if (ok) {
        /* O jogo usa as palavras das lições da unidade que antecedem a fase. */
        const licoes = n.unidade.licoes.slice(0, n.ordem === 1 ? 1 : 3);
        BL.iniciarJogo({ jogo: n.jogo, fase: n.id, palavras: licoes.flatMap((l) => l.listaPalavras) });
      }
      return;
    }

    const vezes = Number(BL.estado.progresso[n.id]) || 0;
    const ok = await BL.dialogo({
      titulo: n.tipo === 'revisao' ? 'Revisão da unidade ' + n.unidade.numero : n.licao.titulo,
      texto: n.tipo === 'revisao' ? 'Exercícios variados com todo o conteúdo da unidade.'
        : vezes >= 3 ? 'Nível máximo de domínio atingido. Revise quando desejar.'
          : 'Etapa ' + (vezes + 1) + ' de 3. A cada etapa, os exercícios exigem um pouco mais.',
      corpo: opcoesDificuldade(),
      botoes: [{ rotulo: vezes ? 'Revisar' : 'Começar', valor: true }, { rotulo: 'Voltar', valor: false, classe: 'texto' }]
    });
    if (!ok) return;
    if (n.tipo === 'revisao') BL.iniciarSessao({ tipo: 'revisao', unidade: n.unidade });
    else BL.iniciarSessao({ tipo: 'licao', licao: n.licao });
  }

  async function abrirGuia(ui) {
    const u = BL.tema().unidades[ui];
    const frases = u.licoes.map((l) => l.listaFrases[0]);
    const conteudo = '<div class="guia"><h3>Dicas</h3><ul>' + u.dicas.map((d) => '<li>' + esc(d) + '</li>').join('') + '</ul>' +
      '<h3>Frases-chave</h3>' + frases.map((f) => '<button type="button" class="frase-guia" data-falar="' + esc(f.en) + '">🔊 <span><b lang="en">' +
        esc(f.en) + '</b><i>' + esc(f.pt) + '</i></span></button>').join('') + '</div>';
    await BL.dialogo({ titulo: 'Unidade ' + u.numero + ': ' + u.titulo, corpo: conteudo, botoes: [{ rotulo: 'Fechar', valor: true, classe: 'azul' }] });
  }

  async function iniciarTeste(ui) {
    const anteriores = BL.tema().unidades.slice(0, ui).flatMap((u) => u.licoes);
    const ok = await BL.dialogo({
      titulo: 'Começar na unidade ' + (ui + 1) + '?',
      texto: 'Responda a um teste sobre as unidades anteriores. São permitidos até dois erros; no terceiro, o teste é encerrado.',
      corpo: opcoesDificuldade(),
      botoes: [{ rotulo: 'Fazer o teste', valor: true }, { rotulo: 'Voltar', valor: false, classe: 'texto' }]
    });
    if (ok) BL.iniciarSessao({ tipo: 'teste', ate: anteriores });
  }

  /* ---------- Praticar ---------- */
  function telaPraticar() {
    const erros = BL.errosDoTema().length;
    const modos = [
      ['geral', '🏋️', 'Prática geral', 'Exercícios variados sobre o que você já estudou.', true],
      ['erros', '🩹', 'Revisar erros', erros ? erros + (erros === 1 ? ' frase para revisar.' : ' frases para revisar.') : 'Nenhum erro pendente.', erros > 0],
      ['palavras', '🧠', 'Palavras fracas', 'Reforce o vocabulário que está sendo esquecido.', true],
      ['escuta', '🎧', 'Treino de escuta', 'Ouça e monte as frases.', BL.temVoz && BL.estado.config.escuta],
      ['fala', '🎤', 'Treino de fala', BL.Reconhecimento ? 'Pronuncie frases em voz alta.' : 'Disponível no Chrome, no Edge e no Safari.', !!BL.Reconhecimento && BL.estado.config.fala],
      ['escrita', '✍️', 'Treino de escrita', 'Escreva as frases em inglês.', true]
    ];
    const doTema = new Map(BL.licoesDoTema().flatMap((l) => l.listaPalavras).map((p) => [p.en, p]));
    const vistas = Array.from(doTema.values()).filter((p) => BL.estado.palavras[p.en])
      .sort((a, b) => BL.forca(a.en) - BL.forca(b.en));
    const d = BL.dificuldade();
    return '<h1>Praticar</h1><p class="sub">Tema: ' + esc(BL.tema().nome) + ' · ' + d.icone + ' ' + d.nome + '. Cada prática concluída devolve um coração.</p><div class="modos">' +
      modos.map(([id, icone, nome, desc, ativo]) => '<button type="button" class="modo" data-acao="praticar" data-id="' + id + '"' + (ativo ? '' : ' disabled') + '>' +
        '<span class="icone">' + icone + '</span><span><strong>' + nome + '</strong><small>' + desc + '</small></span></button>').join('') +
      '</div><h2>Meu vocabulário (' + vistas.length + ')</h2>' +
      (vistas.length ? '<input type="search" class="busca" placeholder="Pesquisar palavra" aria-label="Pesquisar palavra"><div class="vocabulario">' +
        vistas.map((p) => '<button type="button" class="termo" data-falar="' + esc(p.en) + '" data-busca="' + esc((p.en + ' ' + p.pt).toLowerCase()) + '">' +
          '<span class="emoji">' + p.emoji + '</span><span><b lang="en">' + esc(p.en) + '</b><i>' + esc(p.pt) + '</i></span>' +
          '<span class="forca" aria-label="Domínio ' + BL.forca(p.en) + ' de 5">' + '<u></u>'.repeat(BL.forca(p.en)) + '<s></s>'.repeat(5 - BL.forca(p.en)) + '</span></button>').join('') + '</div>'
        : '<div class="cartao centro">As palavras aparecerão aqui após a primeira lição deste tema.</div>');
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
      return { nome, xp: Math.round(ritmo * fator * decorrido / 5) * 5, voce: false, personagem: BL.personagemSorteado(nome) };
    });
    let meu = 0;
    for (let i = 0; i < 7; i++) meu += Number(BL.estado.xpPorDia[BL.somarDias(inicio, i)]) || 0;
    lista.push({ nome: BL.estado.nome || 'Você', xp: meu, voce: true, personagem: BL.estado.personagem });
    return lista.sort((a, b) => b.xp - a.xp || (b.voce ? 1 : 0) - (a.voce ? 1 : 0));
  }
  function telaRanking() {
    const restam = 7 - BL.diasEntre(BL.inicioSemana(), BL.dia());
    return '<h1>Ranking semanal</h1><p class="sub">Competidores simulados para incentivar o estudo. ' +
      (restam === 1 ? 'Último dia da semana.' : 'Restam ' + restam + ' dias.') + '</p><ol class="ranking">' +
      pontuacoes().map((p, i) => '<li class="' + (p.voce ? 'voce' : '') + '"><span class="pos">' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</span>' +
        '<span class="retrato">' + BL.avatar(p.personagem, 42, { rotulo: 'Personagem de ' + p.nome }) + '</span><strong>' + esc(p.nome) + '</strong><span>' + p.xp + ' XP</span></li>').join('') + '</ol>';
  }

  /* ---------- Missões ---------- */
  function telaMissoes() {
    return '<h1>Missões do dia</h1><p class="sub">As missões são renovadas à meia-noite.</p><div class="cartao">' + cartaoMissoes() + '</div>';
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
        (BL.estado.moedas < it.preco ? ' disabled' : '') + '>' + it.preco + ' 🪙</button>';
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
        (BL.estado.moedas < BL.colecao.preco(c) ? ' disabled' : '') + '>' + BL.colecao.preco(c) + ' 🪙</button>'
      : '<button type="button" class="botao pequeno" data-acao="vestir-colecao" data-id="' + c.id + '"' + (vestido ? ' disabled' : '') + '>' + (vestido ? 'Em uso' : 'Vestir') + '</button>';
    return '<div class="produto' + (vestido ? ' em-uso' : '') + '">' + BL.avatar(BL.colecao.personagem(c, BL.estado.personagem), 104, { rotulo: c.nome }) +
      '<strong>' + esc(c.nome) + '</strong><small>' + esc(c.referencia) + '</small>' + botao + '</div>';
  }
  const categorias = () => Object.assign({ colecoes: 'Conjuntos' }, BL.CATEGORIAS);
  const chipsCategoria = () => '<div class="chips">' + Object.entries(categorias()).map(([id, nome]) =>
    '<button type="button" class="chip' + (id === categoriaLoja ? ' ativa' : '') + '" data-acao="categoria" data-id="' + id + '">' + nome + '</button>').join('') + '</div>';

  function telaLoja() {
    const e = BL.estado, cheio = e.coracoes >= BL.MAX_CORACOES || e.config.coracoesInfinitos;
    const poder = (icone, nome, desc, botao) => '<div class="item"><span class="icone">' + icone + '</span><div><strong>' + nome + '</strong><small>' + desc + '</small></div>' + botao + '</div>';
    const comprar = (id, preco, bloqueio) => '<button type="button" class="botao pequeno contorno" data-acao="comprar" data-id="' + id + '"' +
      (bloqueio || e.moedas < preco ? ' disabled' : '') + '>' + (bloqueio || preco + ' 🪙') + '</button>';
    return '<h1>Loja</h1><p class="sub">Você tem <b>' + Number(e.moedas) + ' moedas</b>. Elas são obtidas ao concluir lições, missões e baús.</p>' +
      '<h2>Para o seu personagem</h2>' + chipsCategoria() +
      (categoriaLoja === 'colecoes' ? '<p class="sub">Conjuntos inspirados na cultura pop, com 15% de desconto sobre as peças que faltam.</p>' : '') + '<div class="vitrine">' +
      (categoriaLoja === 'colecoes' ? BL.COLECOES.map(cartaoColecao).join('') : BL.ITENS.filter((i) => i.tipo === categoriaLoja && i.preco > 0).map(cartaoItem).join('')) + '</div>' +
      '<h2>Ajuda nos estudos</h2><div class="cartao">' +
      poder('❤️', 'Recarregar corações', cheio ? 'Seus corações estão completos.' : 'Próximo coração gratuito em ' + tempoCoracao() + '.', comprar('coracoes', PRECO_CORACOES, cheio ? 'Cheio' : '')) +
      poder('🧊', 'Proteção de ofensiva', 'Preserva a ofensiva em um dia sem estudo. Você tem ' + Number(e.ofensiva.protecoes) + ' de 2.', comprar('protecao', PRECO_PROTECAO, e.ofensiva.protecoes >= 2 ? 'Máximo' : '')) +
      '</div>';
  }

  function telaPersonagem() {
    const p = BL.estado.personagem;
    const grupos = Object.entries(BL.OPCOES).filter(([, g]) => !g.para || g.para === p.tipo).map(([id, g]) =>
      '<h3>' + g.rotulo + '</h3><div class="chips">' + Object.entries(g.itens).map(([chave, [nome, cor]]) =>
        cor ? '<button type="button" class="amostra' + (p[id] === chave ? ' ativa' : '') + '" style="--cor:' + cor + '" data-acao="opcao" data-id="' + id + ':' + chave + '" title="' + nome + '" aria-label="' + g.rotulo + ': ' + nome + '" aria-pressed="' + (p[id] === chave) + '"></button>'
          : '<button type="button" class="chip' + (p[id] === chave ? ' ativa' : '') + '" data-acao="opcao" data-id="' + id + ':' + chave + '" aria-pressed="' + (p[id] === chave) + '">' + nome + '</button>').join('') + '</div>').join('');
    const meus = categoriaLoja === 'colecoes' ? BL.COLECOES.filter((c) => !BL.colecao.faltam(c).length).map(cartaoColecao)
      : BL.ITENS.filter((i) => i.tipo === categoriaLoja && BL.temItem(i)).map(cartaoItem);
    return '<h1>Meu personagem</h1><div class="palco">' + BL.avatar(p, 190, { rotulo: 'Seu personagem' }) + '</div>' +
      '<div class="cartao">' + grupos + '</div>' +
      '<h2>Meus itens</h2>' + chipsCategoria() +
      (meus.length ? '<div class="vitrine">' + meus.join('') + '</div>' : '<div class="cartao centro">Você ainda não tem itens nesta categoria.</div>') +
      '<a class="botao azul largo" href="#/loja">🛒 Ir para a loja</a>';
  }

  /* ---------- Perfil ---------- */
  function conquistas() {
    const e = BL.estado;
    const palavras = Object.keys(e.palavras).length;
    return [
      ['🔥', 'Constância', e.ofensiva.recorde, [3, 7, 30, 100], 'dias de ofensiva'],
      ['⚡', 'Experiência', e.xp, [100, 500, 1500, 5000], 'XP'],
      ['📚', 'Vocabulário', palavras, [25, 100, 250, 450], 'palavras'],
      ['🎯', 'Precisão', e.contadores.perfeitas, [1, 10, 30, 100], 'lições sem erros'],
      ['🏋️', 'Dedicação', e.contadores.praticas, [1, 10, 30, 100], 'práticas']
    ];
  }
  function graficoSemana() {
    const hoje = BL.dia();
    const dias = Array.from({ length: 7 }, (_, i) => BL.somarDias(hoje, i - 6));
    const maximo = Math.max(BL.estado.config.meta, ...dias.map((d) => Number(BL.estado.xpPorDia[d]) || 0));
    return '<div class="grafico">' + dias.map((d) => {
      const xp = Number(BL.estado.xpPorDia[d]) || 0;
      const [a, m, dia] = d.split('-').map(Number);
      const nome = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(a, m - 1, dia).getDay()];
      return '<div><em>' + xp + '</em><span class="coluna"><i style="height:' + (100 * xp / maximo) + '%"></i></span><small>' + nome + '</small></div>';
    }).join('') + '</div>';
  }
  function cartaoConta() {
    const s = BL.conta.sessao();
    if (s) {
      return '<div class="cartao"><p><strong>Usuário: ' + esc(s.usuario) + '</strong></p><p class="sub" data-situacao>' +
        esc(BL.conta.situacao || 'Progresso salvo na sua conta.') + '</p><div class="acoes">' +
        '<button type="button" class="botao azul" data-acao="sincronizar">Sincronizar agora</button>' +
        '<button type="button" class="botao contorno" data-acao="sair">Sair da conta</button></div></div>';
    }
    return '<div class="cartao"><p class="sub">Você está sem conta: o progresso fica somente neste navegador.</p>' +
      '<button type="button" class="botao azul" data-acao="sair">Entrar ou criar conta</button></div>';
  }
  function cartaoSom() {
    const d = BL.diagnosticoDeSom();
    return '<h2>Teste de som</h2><div class="cartao"><p class="sub">Confira o áudio neste aparelho.' +
      (d.vozes ? ' Vozes em inglês encontradas: ' + d.vozes + '.' : '') + '</p><div class="acoes">' +
      '<button type="button" class="botao azul" data-acao="testar-efeitos">🔔 Testar efeitos</button>' +
      '<button type="button" class="botao azul" data-acao="testar-voz">🗣️ Testar voz</button></div>' +
      '<p class="situacao-som" role="status"></p><ul class="dicas-som">' + d.dicas.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></div>';
  }
  const situacaoSom = (texto) => { const p = document.querySelector('.situacao-som'); if (p) p.textContent = texto; };
  function telaPerfil() {
    const e = BL.estado, c = e.config;
    const stat = (icone, valor, rotulo) => '<div class="stat"><span>' + icone + '</span><div><strong>' + Number(valor) + '</strong><small>' + rotulo + '</small></div></div>';
    const chave = (id, rotulo) => '<label class="linha-config"><span>' + rotulo + '</span><input type="checkbox" data-config="' + id + '"' + (c[id] ? ' checked' : '') + '></label>';
    const opcao = (v, rotulo, atual) => '<option value="' + v + '"' + (String(v) === String(atual) ? ' selected' : '') + '>' + rotulo + '</option>';
    return '<div class="perfil-topo"><a href="#/personagem" title="Personalizar">' + BL.avatar(e.personagem, 100, { rotulo: 'Seu personagem' }) + '</a><div><h1>' + esc(e.nome || 'Meu perfil') + '</h1><p class="sub">Estudando inglês desde ' +
      esc(String(e.criado).split('-').reverse().join('/')) + '</p></div></div>' +
      '<h2>Minha conta</h2>' + cartaoConta() +
      '<h2>Meus interesses</h2><div class="cartao"><p class="sub">' +
      (c.interesses.length ? esc(TEMAS.filter((t) => c.interesses.includes(t.id)).map((t) => t.nome).join(', ')) : 'Nenhum tema escolhido.') +
      '</p><button type="button" class="botao contorno" data-acao="interesses">Alterar interesses</button></div>' +
      cartaoSom() +
      '<h2>Estatísticas</h2><div class="stats">' + stat('🔥', e.ofensiva.dias, 'Ofensiva atual') + stat('🏅', e.ofensiva.recorde, 'Maior ofensiva') +
      stat('⚡', e.xp, 'XP total') + stat('📘', e.contadores.licoes, 'Lições concluídas') + '</div>' +
      '<h2>Esta semana</h2><div class="cartao">' + BL.semanaOfensiva() + graficoSemana() + '</div>' +
      '<h2>Conquistas</h2><div class="cartao">' + conquistas().map(([icone, nome, valor, metas, un]) => {
        const nivel = metas.filter((m) => valor >= m).length;
        const alvo = metas[Math.min(nivel, metas.length - 1)];
        return '<div class="missao"><span class="medalha n' + nivel + '">' + icone + '<small>Nv ' + nivel + '</small></span><div class="missao-meio"><strong>' + nome + '</strong>' +
          '<div class="barra amarela"><div class="barra-cheia" style="width:' + Math.min(100, 100 * valor / alvo) + '%"></div><em>' + Math.min(Number(valor), alvo) + ' / ' + alvo + '</em></div>' +
          '<small>' + (nivel === metas.length ? 'Concluída' : 'Alcance ' + alvo + ' ' + un) + '</small></div></div>';
      }).join('') + '</div>' +
      '<h2>Configurações</h2><div class="cartao">' +
      '<label class="linha-config"><span>Seu nome</span><input type="text" maxlength="30" data-nome value="' + esc(e.nome) + '"></label>' +
      '<label class="linha-config"><span>Dificuldade</span><select data-config="dificuldade">' +
      Object.entries(BL.DIFICULDADES).map(([id, d]) => opcao(id, d.nome, c.dificuldade)).join('') + '</select></label>' +
      '<label class="linha-config"><span>Meta diária</span><select data-config="meta">' +
      opcao(10, 'Leve (10 XP)', c.meta) + opcao(20, 'Regular (20 XP)', c.meta) + opcao(30, 'Séria (30 XP)', c.meta) + opcao(50, 'Intensa (50 XP)', c.meta) + '</select></label>' +
      '<label class="linha-config"><span>Aparência</span><select data-config="tema">' + opcao('auto', 'Automática', c.tema) + opcao('claro', 'Clara', c.tema) + opcao('escuro', 'Escura', c.tema) + '</select></label>' +
      chave('som', 'Efeitos sonoros e vibração') + chave('escuta', 'Exercícios de escuta') + chave('fala', 'Exercícios de fala') + chave('coracoesInfinitos', 'Corações ilimitados') +
      '</div><h2>Cópia de segurança</h2><div class="cartao"><p class="sub">Guarde uma cópia do progresso em um arquivo.</p>' +
      '<div class="acoes"><button type="button" class="botao azul" data-acao="exportar">Exportar</button>' +
      '<label class="botao contorno">Importar<input type="file" accept="application/json,.json" data-importar hidden></label>' +
      '<button type="button" class="botao texto vermelho" data-acao="zerar">Apagar progresso</button></div></div>';
  }

  /* ---------- Desenho e eventos ---------- */
  const telas = { aprender: telaAprender, vila: () => BL.fazenda.tela(), praticar: telaPraticar, ranking: telaRanking, missoes: telaMissoes, loja: telaLoja, personagem: telaPersonagem, perfil: telaPerfil };
  const rota = () => { const r = location.hash.replace('#/', ''); return Object.prototype.hasOwnProperty.call(telas, r) ? r : 'aprender'; };
  let rotaDesenhada = '';

  function aplicarAparencia() {
    const t = BL.estado.config.tema;
    if (t === 'claro' || t === 'escuro') document.documentElement.dataset.tema = t;
    else delete document.documentElement.dataset.tema;
  }

  const haNaFazenda = () => BL.fazenda.alerta() || BL.vila.alerta();
  /* Atualizações pontuais, usadas pela fazenda sem redesenhar a página. */
  BL.atualizarIndicadores = () => {
    const el = document.getElementById('indicadores'), html = indicadores();
    if (el.innerHTML !== html) el.innerHTML = html;
  };
  BL.atualizarAlerta = () => {
    const link = document.querySelector('#menu a[href="#/vila"]');
    if (!link) return;
    const marca = link.querySelector('.alerta'), precisa = haNaFazenda();
    if (precisa && !marca) link.appendChild(BL.el('<i class="alerta" title="Há algo a receber na fazenda"></i>'));
    else if (!precisa && marca) marca.remove();
  };

  /* Com "doInicio", a tela é posicionada como na primeira abertura. */
  BL.desenhar = function (doInicio) {
    const r = rota(), mudou = doInicio || r !== rotaDesenhada, rolagem = window.scrollY;
    aplicarAparencia();
    document.getElementById('menu').innerHTML = abas.map(([id, icone, nome]) =>
      '<a href="#/' + id + '"' + (id === r ? ' class="ativa" aria-current="page"' : '') + '><span>' + icone + '</span><b>' + nome + '</b></a>').join('');
    BL.atualizarAlerta();
    /* A fazenda ocupa também a coluna lateral nas telas largas. */
    document.body.classList.toggle('na-fazenda', r === 'vila');
    document.getElementById('indicadores').innerHTML = indicadores();
    document.getElementById('conteudo').innerHTML = telas[r]();
    BL.vila.atualizar();
    const meta = BL.estado.config.meta, hoje = Number(BL.estado.diario.xp);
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
    if (acao === 'no') abrirNo(id);
    else if (acao === 'guia') abrirGuia(Number(id));
    else if (acao === 'teste') iniciarTeste(Number(id));
    else if (acao === 'temas') escolherTema();
    else if (acao === 'interesses') BL.escolherInteresses(false);
    else if (acao === 'tema') trocarTema(id);
    else if (acao === 'praticar') BL.iniciarSessao({ tipo: 'pratica', modo: id });
    else if (acao === 'categoria') { categoriaLoja = id; BL.desenhar(); }
    else if (acao === 'comprar-item') comprarItem(id);
    else if (acao === 'comprar-colecao') comprarColecao(id);
    else if (acao === 'vestir-colecao') {
      const c = BL.COLECOES.find((x) => x.id === id);
      if (c && !BL.colecao.faltam(c).length) { vestirColecao(c); BL.som('toque'); BL.desenhar(); }
    }
    else if (acao === 'usar') {
      const it = BL.ITENS.find((i) => i.id === id);
      if (it && BL.temItem(it)) { e.personagem[it.tipo] = it.chave; BL.salvar(); BL.som('toque'); BL.desenhar(); }
    } else if (acao === 'retirar') {
      if (removivel(id)) { e.personagem[id] = ''; BL.salvar(); BL.desenhar(); }
    } else if (acao === 'opcao') {
      const [grupo, chave] = id.split(':');
      if (BL.OPCOES[grupo] && BL.OPCOES[grupo].itens[chave]) { e.personagem[grupo] = chave; BL.salvar(); BL.som('toque'); BL.desenhar(); }
    } else if (acao === 'resgatar') {
      const m = missoes().find((x) => x.id === id);
      if (m && m.atual >= m.alvo && !e.diario.resgatadas[id]) {
        e.diario.resgatadas[id] = true;
        e.moedas += m.premio;
        BL.salvar(); BL.som('certo'); BL.desenhar();
      }
    } else if (acao === 'comprar') {
      if (id === 'coracoes' && e.moedas >= PRECO_CORACOES && e.coracoes < BL.MAX_CORACOES) { e.moedas -= PRECO_CORACOES; BL.ganharCoracao(BL.MAX_CORACOES); BL.aviso('Corações recarregados.'); }
      if (id === 'protecao' && e.moedas >= PRECO_PROTECAO && e.ofensiva.protecoes < 2) { e.moedas -= PRECO_PROTECAO; e.ofensiva.protecoes++; BL.aviso('Proteção de ofensiva adquirida.'); }
      BL.salvar(); BL.desenhar();
    } else if (acao === 'testar-efeitos') {
      BL.som('vitoria');
      situacaoSom(e.config.som ? 'O som foi enviado. Se não o ouviu, siga as orientações abaixo.' : 'Os efeitos sonoros estão desativados nas Configurações.');
    } else if (acao === 'testar-voz') {
      situacaoSom('Reproduzindo a voz...');
      BL.falar('Hello! Nice to meet you.', false, (ok) => situacaoSom(ok ? 'A voz foi reproduzida. Se não a ouviu, siga as orientações abaixo.' : 'A voz não respondeu. Siga as orientações abaixo.'));
    } else if (acao === 'sair') BL.conta.sair();
    else if (acao === 'sincronizar') {
      await BL.conta.sincronizar();
      if (BL.conta.sessao()) { BL.desenhar(); BL.aviso(BL.conta.situacao); }
    } else if (acao === 'exportar') {
      const url = URL.createObjectURL(new Blob([JSON.stringify(e)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'brunnolingo-progresso-' + BL.dia() + '.json';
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
    const antes = BL.estado.coracoes + BL.estado.diario.data;
    BL.atualizarDia();
    if (antes !== BL.estado.coracoes + BL.estado.diario.data) BL.desenhar();
  }, 30000);
})();
