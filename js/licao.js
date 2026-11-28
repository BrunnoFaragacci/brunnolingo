/* Montagem e execução das sessões de exercícios. */
(function () {
  'use strict';

  const BL = window.BL;
  const esc = BL.escapar;
  const semPontuacao = (t) => t.replace(/[.,!?;:"“”]/g, '');
  const fichas = (t) => semPontuacao(t).split(/\s+/).filter(Boolean);

  const vocabulario = new Set();
  BL.frases.forEach((f) => f.ensAceitos.forEach((en) =>
    Correcao.normalizarEN(en).split(' ').forEach((p) => vocabulario.add(p))));

  /* ---------- Montagem dos exercícios ---------- */
  /* A dificuldade fica fixa durante toda a sessão. */
  let dif = BL.DIFICULDADES.medio;

  function exPalavra(palavra, conjunto) {
    const usadas = new Set([palavra.pt]);
    const outras = BL.embaralhar(conjunto).filter((p) => {
      if (p.en === palavra.en || usadas.has(p.pt)) return false;
      usadas.add(p.pt);
      return true;
    }).slice(0, dif.opcoes - 1);
    const opcoes = BL.embaralhar([palavra, ...outras]);
    const comImagem = opcoes.every((p) => p.emoji) && new Set(opcoes.map((p) => p.emoji)).size === opcoes.length;
    return { tipo: comImagem && Math.random() < 0.6 ? 'imagem' : 'significado', palavra, opcoes };
  }

  function exPares(palavras) {
    const vistos = new Set(), pares = [];
    BL.embaralhar(palavras).forEach((p) => {
      if (pares.length < 5 && !vistos.has(p.pt) && !vistos.has(p.en)) { vistos.add(p.pt); vistos.add(p.en); pares.push(p); }
    });
    return { tipo: 'pares', pares };
  }

  function banco(frase, idioma) {
    const certas = fichas(idioma === 'en' ? frase.en : frase.pt);
    const usadas = new Set(certas.map((f) => f.toLowerCase()));
    const fonte = [];
    frase.licao.unidade.licoes.forEach((l) => l.listaFrases.forEach((o) =>
      fichas(idioma === 'en' ? o.en : o.pt).forEach((f) => {
        const k = f.toLowerCase();
        if (!usadas.has(k)) { usadas.add(k); fonte.push(f); }
      })));
    const [minimo, maximo] = dif.distratores;
    return BL.embaralhar([...certas, ...BL.amostra(fonte, Math.min(maximo, Math.max(minimo, 8 - certas.length)))]);
  }

  function exBanco(frase, alvo) {
    return { tipo: 'banco', frase, alvo, banco: banco(frase, alvo) };
  }
  const exOuvir = (frase) => ({ tipo: 'ouvir', frase, alvo: 'en', banco: banco(frase, 'en') });
  const exEscrever = (frase) => ({ tipo: 'escrever', frase });
  const exDitado = (frase) => ({ tipo: 'ditado', frase });
  const exFalar = (frase) => ({ tipo: 'falar', frase });

  /* Lacuna: omite da frase uma palavra de conteúdo e oferece três opções. */
  function exLacuna(frase) {
    const partes = frase.en.split(' ');
    const candidatas = partes.map((p, i) => ({ i, limpa: semPontuacao(p) })).filter((c) => c.limpa.length > 2);
    if (!candidatas.length) return exBanco(frase, 'en');
    const alvo = BL.amostra(candidatas, 1)[0];
    const usadas = new Set(fichas(frase.en).map((f) => f.toLowerCase()));
    const fonte = [];
    frase.licao.unidade.licoes.forEach((l) => l.listaFrases.forEach((o) => fichas(o.en).forEach((f) => {
      const k = f.toLowerCase();
      if (f.length > 2 && !usadas.has(k)) { usadas.add(k); fonte.push(f.toLowerCase()); }
    })));
    const minuscula = (t) => (alvo.i === 0 ? t.charAt(0).toUpperCase() + t.slice(1) : t);
    const opcoes = BL.embaralhar([alvo.limpa, ...BL.amostra(fonte, 2).map(minuscula)]);
    const exibicao = partes.map((p, i) => (i === alvo.i ? p.replace(alvo.limpa, '_____') : p)).join(' ');
    return { tipo: 'lacuna', frase, exibicao, resposta: alvo.limpa, opcoes };
  }

  const podeOuvir = () => BL.estado.config.escuta && BL.temVoz;
  const podeFalar = () => BL.estado.config.fala && !!BL.Reconhecimento && navigator.onLine;

  /* Um exercício para uma frase, de acordo com o nível de domínio (0, 1 ou 2). */
  function exFrase(frase, tipo) {
    if (tipo === 'ouvir' && !podeOuvir()) tipo = 'pt';
    if (tipo === 'ditado' && !podeOuvir()) tipo = 'escrever';
    if (tipo === 'falar' && !podeFalar()) tipo = 'en';
    if (tipo === 'ditado') return exDitado(frase);
    if (tipo === 'pt') return exBanco(frase, 'pt');
    if (tipo === 'en') return exBanco(frase, 'en');
    if (tipo === 'ouvir') return exOuvir(frase);
    if (tipo === 'lacuna') return exLacuna(frase);
    if (tipo === 'escrever') return exEscrever(frase);
    return exFalar(frase);
  }

  /* Tipos de exercício de frase por dificuldade e nível de domínio da lição. */
  const roteiros = {
    facil: [
      ['pt', 'pt', 'lacuna', 'pt', 'en', 'ouvir'],
      ['pt', 'en', 'lacuna', 'ouvir', 'en', 'pt'],
      ['en', 'ouvir', 'en', 'lacuna', 'en', 'falar']
    ],
    medio: [
      ['pt', 'pt', 'en', 'ouvir', 'lacuna', 'en'],
      ['pt', 'en', 'ouvir', 'escrever', 'lacuna', 'falar'],
      ['escrever', 'ouvir', 'escrever', 'falar', 'en', 'ouvir']
    ],
    dificil: [
      ['en', 'ouvir', 'lacuna', 'escrever', 'ditado', 'en'],
      ['escrever', 'ditado', 'escrever', 'falar', 'en', 'ditado'],
      ['escrever', 'ditado', 'escrever', 'falar', 'ditado', 'escrever']
    ]
  };
  const mistos = {
    facil: ['en', 'pt', 'lacuna', 'pt', 'ouvir', 'pt'],
    medio: ['en', 'pt', 'ouvir', 'lacuna', 'escrever', 'en'],
    dificil: ['escrever', 'ditado', 'en', 'lacuna', 'escrever', 'ouvir']
  };
  const nivelAtual = () => (BL.DIFICULDADES[BL.estado.config.dificuldade] ? BL.estado.config.dificuldade : 'medio');

  function montarLicao(licao) {
    const nivel = Math.min(2, BL.estado.progresso[licao.id] || 0);
    const frases = BL.embaralhar(licao.listaFrases);
    const palavras = BL.embaralhar(licao.listaPalavras);
    const exFrases = roteiros[nivelAtual()][nivel].map((t, i) => exFrase(frases[i % frases.length], t));
    const inicio = [exPalavra(palavras[0], licao.listaPalavras), exPalavra(palavras[1], licao.listaPalavras)];
    const meio = exPares(licao.listaPalavras);
    return [...inicio, ...exFrases.slice(0, 2), meio, exPalavra(palavras[2], licao.listaPalavras), ...exFrases.slice(2)];
  }

  function montarMista(licoes, quantidade) {
    const frases = BL.amostra(licoes.flatMap((l) => l.listaFrases), quantidade - 3);
    const palavras = licoes.flatMap((l) => l.listaPalavras);
    const tipos = mistos[nivelAtual()];
    const lista = frases.map((f, i) => exFrase(f, tipos[i % tipos.length]));
    lista.push(exPares(palavras), ...BL.amostra(palavras, 2).map((p) => exPalavra(p, palavras)));
    return BL.embaralhar(lista);
  }

  /* Lições já estudadas no tema atual. */
  BL.licoesConhecidas = () => {
    const doTema = BL.licoesDoTema();
    const feitas = doTema.filter((l) => BL.estado.progresso[l.id]);
    return feitas.length ? feitas : [doTema[0]];
  };

  function montarPratica(modo) {
    const conhecidas = BL.licoesConhecidas();
    const frases = conhecidas.flatMap((l) => l.listaFrases);
    const palavras = conhecidas.flatMap((l) => l.listaPalavras);
    if (modo === 'erros') {
      return BL.amostra(BL.errosDoTema(), 10).map((id, i) => {
        const ex = exFrase(BL.frases.get(id), ['en', 'pt', 'en'][i % 3]);
        ex.erroOrigem = id;
        return ex;
      });
    }
    if (modo === 'escuta') return BL.amostra(frases, 8).map((f) => exFrase(f, nivelAtual() === 'dificil' ? 'ditado' : 'ouvir'));
    if (modo === 'fala') return BL.amostra(frases, 6).map((f) => exFrase(f, 'falar'));
    if (modo === 'escrita') return BL.amostra(frases, 7).map(exEscrever);
    if (modo === 'palavras') {
      const fracas = BL.embaralhar(palavras).sort((a, b) => BL.forca(a.en) - BL.forca(b.en)).slice(0, 10);
      const lista = fracas.slice(0, 8).map((p) => exPalavra(p, palavras));
      lista.splice(4, 0, exPares(fracas));
      return lista;
    }
    return montarMista(conhecidas, 10);
  }

  /* ---------- Sessão ---------- */
  let s = null;

  /* config: { tipo: 'licao' | 'revisao' | 'pratica' | 'teste', licao, unidade, modo, ate } */
  BL.iniciarSessao = function (config) {
    BL.atualizarDia();
    dif = BL.dificuldade();
    const usaCoracoes = dif.coracoes && (config.tipo === 'licao' || config.tipo === 'revisao');
    if (usaCoracoes && BL.semCoracoes()) { BL.avisarSemCoracoes(); return; }
    let fila;
    if (config.tipo === 'licao') fila = montarLicao(config.licao);
    else if (config.tipo === 'revisao') fila = montarMista(config.unidade.licoes, 12);
    else if (config.tipo === 'teste') fila = montarMista(config.ate, 15);
    else fila = montarPratica(config.modo);
    if (!fila.length) { BL.aviso('Não há exercícios para revisar no momento.'); return; }

    s = Object.assign({}, config, {
      fila, total: fila.length, feitos: 0, erros: 0, respostas: 0, seguidos: 0,
      inicio: Date.now(), usaCoracoes, vidas: 3
    });
    s.raiz = BL.el(
      '<div class="sessao" role="dialog" aria-modal="true" aria-label="Lição">' +
      '<header class="sessao-topo"><button type="button" class="fechar" aria-label="Sair da lição">✕</button>' +
      '<div class="barra"><div class="barra-cheia"></div></div><span class="vidas"></span></header>' +
      '<main class="sessao-corpo"></main>' +
      '<footer class="sessao-rodape"><div class="rodape-interno"></div></footer></div>');
    document.body.appendChild(s.raiz);
    document.body.classList.add('em-sessao');
    s.raiz.querySelector('.fechar').addEventListener('click', confirmarSaida);
    proximo();
  };

  async function confirmarSaida() {
    if (s.terminada) { encerrar(); return; }
    const sair = await BL.dialogo({
      titulo: 'Deseja sair?', texto: 'O progresso desta lição será perdido.',
      conteudo: BL.mascote('triste', 100),
      botoes: [{ rotulo: 'Continuar a lição', valor: false, classe: 'azul' }, { rotulo: 'Sair', valor: true, classe: 'texto vermelho' }]
    });
    if (sair) encerrar();
  }

  function encerrar() {
    if (!s) return;
    pararMicrofone();
    BL.calar();
    s.raiz.remove();
    s = null;
    document.body.classList.remove('em-sessao');
    BL.salvar();
    BL.desenhar();
  }

  function atualizarTopo() {
    s.raiz.querySelector('.barra-cheia').style.width = (100 * s.feitos / s.total) + '%';
    const v = s.raiz.querySelector('.vidas');
    if (s.tipo === 'teste') v.textContent = '🛡️ ' + s.vidas;
    else if (s.usaCoracoes) v.innerHTML = BL.icone('coracao') + ' ' + (BL.estado.config.coracoesInfinitos ? '∞' : Number(BL.estado.coracoes));
    else v.textContent = '';
  }

  function proximo() {
    if (!s.fila.length) { concluir(); return; }
    s.atual = s.fila.shift();
    s.respondido = false;
    s.verificar = null;
    atualizarTopo();
    const corpo = s.raiz.querySelector('.sessao-corpo');
    corpo.innerHTML = '';
    const caixa = BL.el('<div class="exercicio"></div>');
    corpo.appendChild(caixa);
    corpo.scrollTop = 0;

    const rodape = s.raiz.querySelector('.sessao-rodape');
    rodape.className = 'sessao-rodape';
    rodape.firstElementChild.innerHTML =
      '<button type="button" class="botao contorno pular">Pular</button>' +
      '<button type="button" class="botao verificar" disabled>Verificar</button>';
    rodape.querySelector('.pular').addEventListener('click', () => responder(false, { pulou: true }));
    rodape.querySelector('.verificar').addEventListener('click', () => s.verificar && s.verificar());

    desenhos[s.atual.tipo](caixa, s.atual);
  }

  function habilitar(sim) {
    const b = s.raiz.querySelector('.verificar');
    if (b) b.disabled = !sim;
  }

  const titulo = (t) => '<h1>' + esc(t) + '</h1>';
  const botoesAudio = () =>
    '<div class="audios"><button type="button" class="audio grande" aria-label="Ouvir">🔊</button>' +
    '<button type="button" class="audio" aria-label="Ouvir devagar">🐢</button></div>';
  function ligarAudio(caixa, texto) {
    const [normal, lento] = caixa.querySelectorAll('.audios .audio');
    normal.addEventListener('click', () => BL.falar(texto));
    lento.addEventListener('click', () => BL.falar(texto, true));
    setTimeout(() => { if (s && caixa.isConnected) BL.falar(texto); }, 350);
  }
  const balao = (html) => '<div class="fala-mascote">' + BL.mascote('falando', 110) + '<div class="balao">' + html + '</div></div>';

  /* Escolha única entre cartões ou linhas. */
  function escolhas(caixa, itens, classe, conteudo, aoEscolher, conferir) {
    const grupo = BL.el('<div class="' + classe + '"></div>');
    let escolhido = null;
    itens.forEach((item, i) => {
      const b = BL.el('<button type="button" class="opcao" data-tecla="' + (i + 1) + '">' + conteudo(item) +
        '<kbd>' + (i + 1) + '</kbd></button>');
      b.addEventListener('click', () => {
        if (s.respondido) return;
        grupo.querySelectorAll('.opcao').forEach((o) => o.classList.remove('escolhida'));
        b.classList.add('escolhida');
        escolhido = item;
        BL.som('toque');
        if (aoEscolher) aoEscolher(item);
        habilitar(true);
      });
      grupo.appendChild(b);
    });
    caixa.appendChild(grupo);
    s.verificar = () => { if (escolhido !== null) conferir(escolhido); };
  }

  const desenhos = {
    imagem(caixa, ex) {
      caixa.innerHTML = titulo('Qual destas opções é “' + ex.palavra.pt + '”?');
      escolhas(caixa, ex.opcoes, 'cartoes',
        (p) => '<span class="emoji">' + p.emoji + '</span><span lang="en">' + esc(p.en) + '</span>',
        (p) => BL.falar(p.en),
        (p) => { BL.registrarPalavra(ex.palavra.en, p === ex.palavra); responder(p === ex.palavra, { solucao: ex.palavra.en }); });
    },

    significado(caixa, ex) {
      caixa.innerHTML = titulo('O que significa esta palavra?') +
        balao('<button type="button" class="audio mini" aria-label="Ouvir">🔊</button> <span lang="en">' + esc(ex.palavra.en) + '</span>');
      caixa.querySelector('.mini').addEventListener('click', () => BL.falar(ex.palavra.en));
      BL.falar(ex.palavra.en);
      escolhas(caixa, ex.opcoes, 'linhas', (p) => '<span>' + esc(p.pt) + '</span>', null,
        (p) => { BL.registrarPalavra(ex.palavra.en, p === ex.palavra); responder(p === ex.palavra, { solucao: ex.palavra.pt }); });
    },

    lacuna(caixa, ex) {
      caixa.innerHTML = titulo('Complete a frase') +
        balao('<span lang="en">' + esc(ex.exibicao) + '</span>') +
        '<p class="traducao">' + esc(ex.frase.pt) + '</p>';
      escolhas(caixa, ex.opcoes, 'linhas', (o) => '<span lang="en">' + esc(o) + '</span>', (o) => BL.falar(o),
        (o) => responder(o === ex.resposta, { solucao: ex.frase.en, ouvir: ex.frase.en }));
    },

    pares(caixa, ex) {
      caixa.innerHTML = titulo('Combine os pares');
      s.raiz.querySelector('.verificar').remove();
      const grade = BL.el('<div class="pares"><div></div><div></div></div>');
      let marcado = null, restantes = ex.pares.length;
      const criar = (par, lado) => {
        const b = BL.el('<button type="button" class="opcao"' + (lado === 'en' ? ' lang="en"' : '') + '></button>');
        b.textContent = par[lado];
        b.addEventListener('click', () => {
          if (b.classList.contains('feita')) return;
          if (lado === 'en') BL.falar(par.en);
          if (!marcado || marcado.lado === lado) {
            if (marcado) marcado.b.classList.remove('escolhida');
            marcado = { b, par, lado };
            b.classList.add('escolhida');
            return;
          }
          const primeiro = marcado;
          marcado = null;
          primeiro.b.classList.remove('escolhida');
          if (primeiro.par === par) {
            [primeiro.b, b].forEach((x) => { x.classList.add('feita'); x.disabled = true; });
            BL.registrarPalavra(par.en, true);
            BL.som('toque');
            if (--restantes === 0) responder(true, {});
          } else {
            [primeiro.b, b].forEach((x) => {
              x.classList.add('errada');
              setTimeout(() => x.classList.remove('errada'), 600);
            });
            BL.registrarPalavra(par.en, false);
            BL.vibrar(80);
          }
        });
        return b;
      };
      BL.embaralhar(ex.pares).forEach((p) => grade.children[0].appendChild(criar(p, 'pt')));
      BL.embaralhar(ex.pares).forEach((p) => grade.children[1].appendChild(criar(p, 'en')));
      caixa.appendChild(grade);
    },

    banco(caixa, ex) {
      const paraIngles = ex.alvo === 'en';
      const origem = paraIngles ? ex.frase.pt : ex.frase.en;
      caixa.innerHTML = titulo(paraIngles ? 'Escreva em inglês' : 'Traduza esta frase') +
        balao((paraIngles ? '' : '<button type="button" class="audio mini" aria-label="Ouvir">🔊</button> ') +
          '<span lang="' + (paraIngles ? 'pt-BR' : 'en') + '">' + esc(origem) + '</span>');
      if (!paraIngles) {
        caixa.querySelector('.mini').addEventListener('click', () => BL.falar(ex.frase.en));
        BL.falar(ex.frase.en);
      }
      montarBanco(caixa, ex);
    },

    ouvir(caixa, ex) {
      caixa.innerHTML = titulo('Toque no que você ouvir') + botoesAudio() +
        '<button type="button" class="ligacao">Não posso ouvir agora</button>';
      ligarAudio(caixa, ex.frase.en);
      caixa.querySelector('.ligacao').addEventListener('click', () => semAudio(ex));
      montarBanco(caixa, ex);
    },

    ditado(caixa, ex) {
      caixa.innerHTML = titulo('Escreva o que você ouvir') + botoesAudio() + campoIngles('Digite a frase ouvida') +
        '<button type="button" class="ligacao">Não posso ouvir agora</button>';
      ligarAudio(caixa, ex.frase.en);
      caixa.querySelector('.ligacao').addEventListener('click', () => semAudio(ex));
      conferirEscrita(caixa, ex);
    },

    escrever(caixa, ex) {
      caixa.innerHTML = titulo('Escreva em inglês') + balao(esc(ex.frase.pt)) + campoIngles('Digite em inglês');
      conferirEscrita(caixa, ex);
    },

    falar(caixa, ex) {
      caixa.innerHTML = titulo('Fale esta frase') +
        balao('<button type="button" class="audio mini" aria-label="Ouvir">🔊</button> <span lang="en">' + esc(ex.frase.en) + '</span>') +
        '<p class="traducao">' + esc(ex.frase.pt) + '</p>' +
        '<button type="button" class="botao contorno microfone">🎤 Toque para falar</button>' +
        '<p class="ouvido" aria-live="polite"></p>' +
        '<button type="button" class="ligacao">Não posso falar agora</button>';
      s.raiz.querySelector('.verificar').remove();
      caixa.querySelector('.mini').addEventListener('click', () => BL.falar(ex.frase.en));
      BL.falar(ex.frase.en);
      const mic = caixa.querySelector('.microfone');
      const saida = caixa.querySelector('.ouvido');
      let tentativas = 0;
      mic.addEventListener('click', () => {
        if (s.respondido) return;
        if (s.microfone) { s.microfone.stop(); return; }
        BL.calar();
        BL.audioParaMicrofone(true);
        const rec = new BL.Reconhecimento();
        rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 5;
        rec.onresult = (ev) => {
          const alternativas = Array.from(ev.results[0]).map((a) => a.transcript);
          const melhor = Math.max(...alternativas.map((a) => Correcao.semelhancaFala(a, ex.frase.en)));
          saida.textContent = 'Reconhecido: “' + alternativas[0] + '”';
          if (melhor >= dif.fala) responder(true, { solucao: ex.frase.en });
          else if (++tentativas >= 3) responder(false, { solucao: ex.frase.en, semCoracao: true });
          else saida.textContent += ' Tente novamente.';
        };
        rec.onerror = (ev) => {
          saida.textContent = ev.error === 'not-allowed' || ev.error === 'service-not-allowed'
            ? 'O acesso ao microfone não foi autorizado.' : 'Não foi possível reconhecer a fala. Tente novamente.';
        };
        rec.onend = () => { BL.audioParaMicrofone(false); if (s && s.microfone === rec) s.microfone = null; mic.classList.remove('gravando'); mic.textContent = '🎤 Toque para falar'; };
        s.microfone = rec;
        mic.classList.add('gravando');
        mic.textContent = '⏺ Ouvindo...';
        rec.start();
      });
      caixa.querySelector('.ligacao').addEventListener('click', () => {
        pararMicrofone();
        s.fila = s.fila.filter((o) => o.tipo !== 'falar');
        s.total = s.feitos + s.fila.length;
        /* Sem nenhum exercício realizado, a sessão termina sem pontuação. */
        if (!s.total) { encerrar(); BL.aviso('Nenhum exercício foi realizado.'); return; }
        proximo();
      });
    }
  };

  const campoIngles = (dica) => '<textarea lang="en" rows="3" placeholder="' + dica + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Sua resposta em inglês"></textarea>';

  function conferirEscrita(caixa, ex) {
    const campo = caixa.querySelector('textarea');
    campo.addEventListener('input', () => habilitar(campo.value.trim().length > 0));
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => campo.focus(), 50);
    s.verificar = () => {
      if (!campo.value.trim()) return;
      const r = Correcao.corrigir(campo.value, ex.frase.ensAceitos, 'en', { digitacao: dif.digitacao, vocabulario });
      campo.disabled = true;
      responder(r.certo, { solucao: ex.frase.en, ouvir: ex.frase.en, digitacao: r.digitacao });
    };
  }

  /* Troca os exercícios de escuta restantes por equivalentes escritos. */
  function semAudio(ex) {
    const trocar = (o) => (o.tipo === 'ouvir' ? exBanco(o.frase, 'pt') : o.tipo === 'ditado' ? exEscrever(o.frase) : o);
    s.fila = [trocar(ex), ...s.fila.map(trocar)];
    proximo();
  }

  /* Dica do nível fácil: destaca a próxima palavra correta do banco. */
  function mostrarDica(area, reserva, ex) {
    const certas = fichas(ex.alvo === 'en' ? ex.frase.en : ex.frase.pt).map((f) => f.toLowerCase());
    const postas = Array.from(area.children);
    let i = 0;
    while (i < postas.length && postas[i].textContent.toLowerCase() === certas[i]) i++;
    if (i < postas.length) { BL.aviso('Retire a palavra “' + postas[i].textContent + '” da resposta.'); return; }
    const ficha = Array.from(reserva.children).find((f) => !f.classList.contains('usada') && f.textContent.toLowerCase() === certas[i]);
    if (!ficha) return;
    ficha.classList.remove('dica');
    void ficha.offsetWidth;
    ficha.classList.add('dica');
  }

  function pararMicrofone() {
    if (s && s.microfone) {
      const rec = s.microfone;
      s.microfone = null;
      rec.onresult = rec.onerror = null;
      rec.abort();
    }
  }

  /* Banco de palavras: toque para levar à resposta, toque novamente para devolver. */
  function montarBanco(caixa, ex) {
    const area = BL.el('<div class="resposta" aria-label="Sua resposta"></div>');
    const reserva = BL.el('<div class="banco"></div>');
    const lang = ex.alvo === 'en' ? 'en' : 'pt-BR';
    ex.banco.forEach((texto) => {
      const origem = BL.el('<button type="button" class="ficha" lang="' + lang + '"></button>');
      origem.textContent = texto;
      origem.addEventListener('click', () => {
        if (s.respondido || origem.classList.contains('usada')) return;
        origem.classList.add('usada');
        if (ex.alvo === 'en') BL.falar(texto); else BL.som('toque');
        const copia = BL.el('<button type="button" class="ficha" lang="' + lang + '"></button>');
        copia.textContent = texto;
        copia.addEventListener('click', () => {
          if (s.respondido) return;
          copia.remove();
          origem.classList.remove('usada');
          habilitar(area.children.length > 0);
        });
        area.appendChild(copia);
        habilitar(true);
      });
      reserva.appendChild(origem);
    });
    caixa.append(area, reserva);
    if (dif.dica) {
      const botao = BL.el('<button type="button" class="ligacao">💡 Dica</button>');
      botao.addEventListener('click', () => mostrarDica(area, reserva, ex));
      caixa.appendChild(botao);
    }
    s.verificar = () => {
      const texto = Array.from(area.children).map((c) => c.textContent).join(' ');
      if (!texto) return;
      const aceitas = ex.alvo === 'en' ? ex.frase.ensAceitos : ex.frase.ptsAceitos;
      const r = Correcao.corrigir(texto, aceitas, ex.alvo);
      responder(r.certo, { solucao: ex.alvo === 'en' ? ex.frase.en : ex.frase.pt, ouvir: ex.frase.en });
    };
  }

  const elogios = ['Muito bem!', 'Excelente!', 'Correto!', 'Ótimo trabalho!', 'Perfeito!'];

  function responder(certo, info) {
    if (!s || s.respondido) return;
    s.respondido = true;
    pararMicrofone();
    const ex = s.atual;
    s.respostas++;
    if (info.pulou) {
      info.solucao = ex.tipo === 'banco' ? (ex.alvo === 'en' ? ex.frase.en : ex.frase.pt)
        : ex.frase ? ex.frase.en
          : ex.palavra ? (ex.tipo === 'imagem' ? ex.palavra.en : ex.palavra.pt) : '';
    }

    if (ex.frase && ex.tipo !== 'falar') {
      const palavras = ' ' + Correcao.normalizarEN(ex.frase.en) + ' ';
      ex.frase.licao.listaPalavras.forEach((p) => {
        if (palavras.includes(' ' + Correcao.normalizarEN(p.en) + ' ')) BL.registrarPalavra(p.en, certo);
      });
      const erros = BL.estado.erros;
      const i = erros.indexOf(ex.frase.id);
      if (!certo && i < 0) { erros.push(ex.frase.id); if (erros.length > 60) erros.shift(); }
      if (certo && ex.erroOrigem && i >= 0) erros.splice(i, 1);
    }

    if (certo) {
      s.feitos++;
      s.seguidos++;
      BL.som('certo'); BL.vibrar(30);
    } else {
      s.erros++;
      s.seguidos = 0;
      BL.som('errado'); BL.vibrar([60, 50, 60]);
      if (s.tipo === 'teste') {
        s.vidas--;
        s.total = Math.max(s.total - 1, s.feitos);
      } else {
        if (s.usaCoracoes && !info.semCoracao) BL.perderCoracao();
        if (ex.tipo === 'falar') s.total = Math.max(s.total - 1, s.feitos);
        else s.fila.push(ex);
      }
    }
    BL.salvar();
    atualizarTopo();

    s.raiz.querySelectorAll('.sessao-corpo .opcao, .sessao-corpo .ficha, .sessao-corpo .ligacao').forEach((b) => { b.disabled = true; });

    const rodape = s.raiz.querySelector('.sessao-rodape');
    rodape.className = 'sessao-rodape ' + (certo ? 'certo' : 'errado');
    const cabecalho = certo
      ? (s.seguidos >= 5 ? s.seguidos + ' acertos seguidos!' : BL.amostra(elogios, 1)[0])
      : (info.pulou ? 'Resposta correta:' : 'Não foi desta vez. Resposta correta:');
    let detalhe = '';
    if (!certo && info.solucao) detalhe = info.solucao;
    else if (info.digitacao) detalhe = 'Atenção à grafia: ' + info.solucao;
    else if (certo && (ex.tipo === 'ouvir' || ex.tipo === 'ditado')) detalhe = 'Tradução: ' + ex.frase.pt;
    rodape.firstElementChild.innerHTML =
      '<div class="retorno" role="status"><span class="selo">' + (certo ? '✓' : '✕') + '</span><div><strong></strong><span></span></div>' +
      (info.ouvir ? '<button type="button" class="audio mini" aria-label="Ouvir a frase">🔊</button>' : '') + '</div>' +
      '<button type="button" class="botao continuar ' + (certo ? '' : 'vermelho') + '">Continuar</button>';
    rodape.querySelector('strong').textContent = cabecalho;
    rodape.querySelector('.retorno div span').textContent = detalhe;
    if (info.ouvir) rodape.querySelector('.retorno .audio').addEventListener('click', () => BL.falar(info.ouvir));
    const continuar = rodape.querySelector('.continuar');
    continuar.addEventListener('click', avancar);
    continuar.focus({ preventScroll: true });
  }

  async function avancar() {
    if (s.tipo === 'teste' && s.vidas <= 0) {
      await BL.dialogo({
        titulo: 'Teste não concluído', texto: 'Continue praticando e tente novamente quando desejar.',
        conteudo: BL.mascote('triste', 110), botoes: [{ rotulo: 'Voltar', valor: true, classe: 'azul' }]
      });
      encerrar();
      return;
    }
    if (s.usaCoracoes && BL.semCoracoes() && s.fila.length) {
      const sessao = s;
      const continuar = await BL.avisarSemCoracoes();
      if (s !== sessao) return;
      if (!continuar) { encerrar(); return; }
      atualizarTopo();
    }
    proximo();
  }

  /* ---------- Conclusão ---------- */
  function concluir() {
    s.terminada = true;
    const perfeita = s.erros === 0;
    const xp = dif.xp + (s.tipo === 'teste' ? 10 : s.tipo === 'revisao' ? 5 : 0) + (perfeita ? 5 : 0);
    const precisao = s.respostas ? Math.round(100 * (s.respostas - s.erros) / s.respostas) : 100;
    const segundos = Math.round((Date.now() - s.inicio) / 1000);
    const e = BL.estado;
    let moedas = dif.moedas;

    if (s.tipo === 'licao') e.progresso[s.licao.id] = (e.progresso[s.licao.id] || 0) + 1;
    if (s.tipo === 'revisao') { e.progresso[s.unidade.id + '-r'] = (e.progresso[s.unidade.id + '-r'] || 0) + 1; moedas *= 2; }
    if (s.tipo === 'teste') {
      s.ate.forEach((l) => {
        e.progresso[l.id] = Math.max(1, e.progresso[l.id] || 0);
        e.progresso[l.unidade.id + '-r'] = Math.max(1, e.progresso[l.unidade.id + '-r'] || 0);
        l.listaPalavras.forEach((p) => { if (!e.palavras[p.en]) e.palavras[p.en] = { f: 2, visto: Date.now() }; });
      });
      moedas += 20;
    }

    const aumentou = BL.registrarAtividade(xp);
    e.moedas += moedas;
    e.diario.licoes++;
    e.contadores.licoes++;
    if (perfeita) { e.diario.perfeitas++; e.contadores.perfeitas++; }
    let coracao = false;
    if (s.tipo === 'pratica') {
      e.contadores.praticas++;
      if (!e.config.coracoesInfinitos && e.coracoes < BL.MAX_CORACOES) { BL.ganharCoracao(); coracao = true; }
    }
    const vila = BL.vila.aoEstudar();
    BL.salvar();

    BL.som('vitoria');
    BL.confete();
    s.raiz.querySelector('.barra-cheia').style.width = '100%';
    const tempo = Math.floor(segundos / 60) + ':' + String(segundos % 60).padStart(2, '0');
    const cartao = (cor, rotulo, valor) => '<div class="resumo ' + cor + '"><span>' + rotulo + '</span><strong>' + valor + '</strong></div>';
    telaFinal(
      BL.avatar(e.personagem, 150, { humor: 'feliz', rotulo: 'Seu personagem' }) +
      '<h1 class="dourado">' + (s.tipo === 'teste' ? 'Teste concluído!' : s.tipo === 'pratica' ? 'Prática concluída!' : 'Lição concluída!') + '</h1>' +
      '<div class="resumos">' + cartao('amarelo', 'XP ganho', BL.icone('raio') + ' ' + xp) + cartao('verde', perfeita ? 'Sem erros' : 'Precisão', BL.icone('alvo') + ' ' + precisao + '%') +
      cartao('azul', 'Tempo', '⏱️ ' + tempo) + '</div>' +
      '<p class="traducao">' + BL.icone('moeda') + ' +' + moedas + ' &nbsp; 🍃 +' + BL.vila.formatar(vila.folhas) + (coracao ? ' &nbsp; ' + BL.icone('coracao') + ' +1' : '') + ' &nbsp; ' + dif.icone + ' Nível ' + dif.nome.toLowerCase() + '</p>' +
      '<p class="sub">' + (vila.adubo ? '🧪 +' + vila.adubo + ' de adubo para a fazenda. ' : '') + (vila.folego ? '⚔️ +1 fôlego de batalha. ' : '') + (vila.obras ? '🔨 Obras adiantadas em 30 minutos. ' : '') + (vila.treinos ? '🥋 Treinos adiantados em 30 minutos. ' : '') + '⚡ A vila produz em dobro pelos próximos ' + vila.impulso + '.</p>',
      aumentou ? telaOfensiva : encerrar);
  }

  function telaFinal(html, depois) {
    s.raiz.querySelector('.sessao-topo').style.visibility = 'hidden';
    s.raiz.querySelector('.sessao-corpo').innerHTML = '<div class="final">' + html + '</div>';
    const rodape = s.raiz.querySelector('.sessao-rodape');
    rodape.className = 'sessao-rodape';
    rodape.firstElementChild.innerHTML = '<button type="button" class="botao continuar unico">Continuar</button>';
    const b = rodape.querySelector('button');
    b.addEventListener('click', depois);
    b.focus({ preventScroll: true });
  }

  function telaOfensiva() {
    const dias = BL.estado.ofensiva.dias;
    BL.som('vitoria');
    telaFinal(
      '<div class="chama">' + BL.icone('chama') + '</div><h1 class="laranja">' + dias + (dias === 1 ? ' dia de ofensiva!' : ' dias de ofensiva!') + '</h1>' +
      BL.semanaOfensiva() +
      '<p class="traducao">Pratique todos os dias para manter a sua ofensiva.</p>', encerrar);
  }

  /* ---------- Teclado ---------- */
  document.addEventListener('keydown', (ev) => {
    if (document.querySelector('.veu')) return;
    if (!s) return;
    if (ev.key === 'Escape') { confirmarSaida(); return; }
    if (ev.key === 'Enter' && !ev.shiftKey) {
      const alvo = ev.target.closest && ev.target.closest('button');
      const principal = s.raiz.querySelector('.continuar, .verificar:not(:disabled)');
      if (principal && (!alvo || s.raiz.querySelector('.verificar:not(:disabled)') || alvo === principal)) {
        ev.preventDefault();
        principal.click();
      }
      return;
    }
    if (/^[1-9]$/.test(ev.key) && ev.target.tagName !== 'TEXTAREA') {
      const o = s.raiz.querySelector('.opcao[data-tecla="' + ev.key + '"]');
      if (o && !o.disabled) o.click();
    }
  });
})();
