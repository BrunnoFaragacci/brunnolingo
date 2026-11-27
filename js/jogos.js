/* Minijogos de vocabulário: recompensa entre as fases da trilha. */
(function () {
  'use strict';

  const BL = window.BL;
  const esc = BL.escapar;

  BL.JOGOS = {
    memoria: { nome: 'Jogo da memória', icone: '🃏', desc: 'Encontre o par de cada palavra.' },
    baloes: { nome: 'Chuva de balões', icone: '🎈', desc: 'Estoure o balão com a tradução certa antes que ele escape.' },
    letras: { nome: 'Soletrando', icone: '🔤', desc: 'Monte a palavra em inglês, letra por letra.' }
  };
  /* Prêmios por número de estrelas (índices de 0 a 3). */
  const PREMIO_FASE = { moedas: [0, 15, 25, 40], minutos: [0, 20, 40, 60] };
  const PREMIO_REPETICAO = { moedas: [0, 3, 5, 8], minutos: [0, 5, 10, 15] };
  BL.PARTIDAS_PREMIADAS = 3;

  /* Palavras distintas (sem inglês ou português repetido), completadas com o restante do tema. */
  function sortear(preferidas, quantidade, filtro = () => true) {
    const ens = new Set(), pts = new Set(), saida = [];
    const reserva = BL.licoesDoTema().flatMap((l) => l.listaPalavras);
    [...BL.embaralhar(preferidas), ...BL.embaralhar(reserva)].forEach((p) => {
      if (saida.length < quantidade && filtro(p) && !ens.has(p.en) && !pts.has(p.pt)) {
        ens.add(p.en); pts.add(p.pt); saida.push(p);
      }
    });
    return saida;
  }

  /* config: { jogo, palavras, fase (identificador do nó da trilha, se houver) } */
  BL.iniciarJogo = function (config) {
    BL.atualizarDia();
    const info = BL.JOGOS[config.jogo];
    const raiz = BL.el(
      '<div class="sessao jogo" role="dialog" aria-modal="true" aria-label="' + info.nome + '">' +
      '<header class="sessao-topo"><button type="button" class="fechar" aria-label="Sair do jogo">✕</button>' +
      '<strong class="jogo-nome">' + info.icone + ' ' + info.nome + '</strong><span class="placar" aria-live="polite"></span></header>' +
      '<main class="sessao-corpo"></main></div>');
    document.body.appendChild(raiz);
    document.body.classList.add('em-sessao');

    let ativo = true;
    const tempos = new Set();
    const jogo = {
      corpo: raiz.querySelector('.sessao-corpo'),
      vivo: () => ativo && raiz.isConnected,
      placar: (t) => { raiz.querySelector('.placar').textContent = t; },
      depois(ms, fn) { const t = setTimeout(() => { tempos.delete(t); if (jogo.vivo()) fn(); }, ms); tempos.add(t); },
      terminar: (estrelas, detalhe) => { if (jogo.vivo()) concluir(estrelas, detalhe); }
    };
    function parar() {
      ativo = false;
      tempos.forEach(clearTimeout);
      document.removeEventListener('keydown', teclado);
    }
    function sair() {
      parar();
      raiz.remove();
      document.body.classList.remove('em-sessao');
      BL.salvar();
      BL.desenhar();
    }
    function teclado(ev) {
      if (ev.key === 'Escape') { sair(); return; }
      if (jogo.tecla && jogo.vivo() && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey) jogo.tecla(ev.key.toLowerCase());
    }
    document.addEventListener('keydown', teclado);
    raiz.querySelector('.fechar').addEventListener('click', sair);

    function concluir(estrelas, detalhe) {
      ativo = false;
      const e = BL.estado;
      const primeiraVez = !!config.fase && !e.jogos[config.fase];
      let moedas = 0, folhas = 0, nota = '';
      if (estrelas > 0) {
        if (primeiraVez) {
          moedas = PREMIO_FASE.moedas[estrelas];
          folhas = BL.vila.bonus(PREMIO_FASE.minutos[estrelas]);
        } else if (e.diario.partidas < BL.PARTIDAS_PREMIADAS) {
          e.diario.partidas++;
          moedas = PREMIO_REPETICAO.moedas[estrelas];
          folhas = BL.vila.bonus(PREMIO_REPETICAO.minutos[estrelas]);
        } else nota = 'Os prêmios por repetição de hoje já foram recebidos. Amanhã há mais.';
        if (config.fase) e.jogos[config.fase] = Math.max(e.jogos[config.fase] || 0, estrelas);
        e.moedas += moedas;
        BL.som('vitoria');
        BL.confete();
      } else {
        BL.som('errado');
        nota = 'Conquiste ao menos uma estrela para receber o prêmio.';
      }
      BL.salvar();
      jogo.placar('');
      jogo.corpo.innerHTML = '<div class="final">' + BL.avatar(e.personagem, 130, { humor: estrelas ? 'feliz' : 'normal', rotulo: 'Seu personagem' }) +
        '<h1 class="dourado">' + (estrelas ? 'Muito bem!' : 'Quase!') + '</h1>' +
        '<div class="estrelas-grandes" aria-label="' + estrelas + ' de 3 estrelas">' + '★'.repeat(estrelas) + '<i>' + '★'.repeat(3 - estrelas) + '</i></div>' +
        '<p class="traducao">' + esc(detalhe) + '</p>' +
        (moedas || folhas ? '<p class="premios">🪙 +' + moedas + ' &nbsp; 🍃 +' + BL.vila.formatar(folhas) + '</p>' : '') +
        (nota ? '<p class="sub">' + nota + '</p>' : '') +
        '<div class="acoes-finais"><button type="button" class="botao continuar">Continuar</button>' +
        '<button type="button" class="botao contorno outra">Jogar novamente</button></div></div>';
      jogo.corpo.querySelector('.continuar').addEventListener('click', sair);
      jogo.corpo.querySelector('.outra').addEventListener('click', () => { parar(); raiz.remove(); BL.iniciarJogo(config); });
      jogo.corpo.querySelector('.continuar').focus({ preventScroll: true });
    }

    motores[config.jogo](jogo, config.palavras || []);
  };

  const motores = {
    /* ---------- Jogo da memória ---------- */
    memoria(jogo, preferidas) {
      const palavras = sortear(preferidas, 6);
      const cartas = BL.embaralhar(palavras.flatMap((p) => [{ p, lado: 'en' }, { p, lado: 'pt' }]));
      jogo.corpo.innerHTML = '<div class="exercicio"><p class="sub centro">Combine a palavra em inglês com o significado.</p><div class="memoria"></div></div>';
      const mesa = jogo.corpo.querySelector('.memoria');
      let abertas = [], achados = 0, jogadas = 0, travado = false;
      jogo.placar('Jogadas: 0');
      cartas.forEach((carta) => {
        const b = BL.el('<button type="button" class="carta" aria-label="Carta fechada"><span class="verso">?</span><span class="frente"></span></button>');
        b.querySelector('.frente').innerHTML = carta.lado === 'en'
          ? '<b lang="en">' + esc(carta.p.en) + '</b>' : '<em>' + carta.p.emoji + '</em><b>' + esc(carta.p.pt) + '</b>';
        b.addEventListener('click', () => {
          if (travado || b.classList.contains('virada')) return;
          b.classList.add('virada');
          b.setAttribute('aria-label', carta.lado === 'en' ? carta.p.en : carta.p.pt);
          if (carta.lado === 'en') BL.falar(carta.p.en); else BL.som('toque');
          abertas.push({ b, carta });
          if (abertas.length < 2) return;
          jogadas++;
          jogo.placar('Jogadas: ' + jogadas);
          const [x, y] = abertas;
          if (x.carta.p === y.carta.p) {
            abertas = [];
            [x.b, y.b].forEach((c) => { c.classList.add('achada'); c.disabled = true; });
            BL.registrarPalavra(carta.p.en, true);
            if (++achados === palavras.length) {
              jogo.depois(700, () => jogo.terminar(jogadas <= 10 ? 3 : jogadas <= 15 ? 2 : 1, 'Pares encontrados em ' + jogadas + ' jogadas.'));
            }
          } else {
            travado = true;
            jogo.depois(1100, () => {
              [x.b, y.b].forEach((c) => { c.classList.remove('virada'); c.setAttribute('aria-label', 'Carta fechada'); });
              abertas = [];
              travado = false;
            });
          }
        });
        mesa.appendChild(b);
      });
    },

    /* ---------- Chuva de balões ---------- */
    baloes(jogo, preferidas) {
      const RODADAS = 12;
      const palavras = sortear(preferidas, 12);
      const todas = sortear([...preferidas, ...palavras], 30);
      const ordem = BL.embaralhar(palavras);
      jogo.corpo.innerHTML = '<div class="baloes"><p class="alvo" aria-live="polite"></p><div class="ceu"></div>' +
        '<p class="sub centro so-teclado">No teclado, use as teclas 1, 2 e 3, da esquerda para a direita.</p></div>';
      const alvoEl = jogo.corpo.querySelector('.alvo');
      const ceu = jogo.corpo.querySelector('.ceu');
      let rodada = 0, acertos = 0, vidas = 3, altura = 0, antes = 0, alvo = null, baloes = [], pausado = true;
      const placar = () => jogo.placar('🎯 ' + acertos + '   ' + '❤️'.repeat(vidas));

      function novaRodada() {
        if (vidas <= 0 || rodada >= RODADAS) {
          jogo.terminar(acertos >= 11 ? 3 : acertos >= 8 ? 2 : acertos >= 5 ? 1 : 0, acertos + ' de ' + RODADAS + ' balões certos.');
          return;
        }
        alvo = ordem[rodada++ % ordem.length];
        const outras = BL.amostra(todas.filter((p) => p.en !== alvo.en && p.pt !== alvo.pt), 2);
        alvoEl.innerHTML = '<span>' + alvo.emoji + '</span> ' + esc(alvo.pt);
        ceu.innerHTML = '';
        const faixas = BL.embaralhar([0, 1, 2]);
        baloes = [alvo, ...outras].map((p, i) => {
          const el = BL.el('<button type="button" class="balao-jogo cor' + faixas[i] + '" lang="en"></button>');
          el.textContent = p.en;
          /* Centraliza o balão em uma das três faixas (a largura segue o estilo). */
          el.style.left = 'calc(' + (faixas[i] * 33.33 + 16.67) + '% - min(15.5%, 62px))';
          const b = { el, p, faixa: faixas[i], desvio: Math.random() * 0.18 };
          el.addEventListener('pointerdown', (ev) => { ev.preventDefault(); estourar(b); });
          /* Teclado: o evento de clique sem ponteiro tem detalhe igual a zero. */
          el.addEventListener('click', (ev) => { if (ev.detail === 0) estourar(b); });
          el.style.transform = 'translateY(9999px)';
          ceu.appendChild(el);
          return b;
        });
        altura = 0;
        pausado = false;
      }
      function estourar(b) {
        if (pausado || !jogo.vivo() || b.el.disabled) return;
        b.el.disabled = true;
        if (b.p === alvo) {
          pausado = true;
          acertos++;
          b.el.classList.add('certo');
          BL.registrarPalavra(alvo.en, true);
          BL.som('certo');
          BL.falar(alvo.en);
          placar();
          jogo.depois(600, novaRodada);
        } else {
          b.el.classList.add('errado');
          perder(false);
        }
      }
      function perder(escapou) {
        vidas--;
        BL.registrarPalavra(alvo.en, false);
        BL.som('errado');
        BL.vibrar(80);
        placar();
        if (escapou || vidas <= 0) {
          pausado = true;
          alvoEl.innerHTML = '<span>' + alvo.emoji + '</span> ' + esc(alvo.pt) + ' = <b lang="en">' + esc(alvo.en) + '</b>';
          jogo.depois(1400, novaRodada);
        }
      }
      function quadro(agora) {
        if (!jogo.vivo()) return;
        const passo = antes ? Math.min(50, agora - antes) : 0;
        antes = agora;
        if (!pausado) {
          /* O percurso começa em 8 s e fica mais rápido a cada rodada. */
          altura += passo / (8000 - 350 * (rodada - 1));
          const h = ceu.clientHeight;
          baloes.forEach((b) => {
            const y = h - (altura * (h + 110) - b.desvio * 110);
            b.el.style.transform = 'translateY(' + y + 'px)';
          });
          if (altura > 1) perder(true);
        }
        requestAnimationFrame(quadro);
      }
      jogo.tecla = (tecla) => {
        const b = baloes.find((x) => String(x.faixa + 1) === tecla);
        if (b) estourar(b);
      };
      placar();
      novaRodada();
      requestAnimationFrame(quadro);
    },

    /* ---------- Soletrando ---------- */
    letras(jogo, preferidas) {
      const raiz = (p) => p.en.replace(/^to /, '');
      const serve = (p) => /^[a-z]{3,9}$/i.test(raiz(p));
      const palavras = sortear(preferidas, 5, serve);
      let n = 0, erros = 0;

      function rodada() {
        if (n >= palavras.length) {
          jogo.terminar(erros <= 2 ? 3 : erros <= 6 ? 2 : 1, palavras.length + ' palavras soletradas com ' + erros + (erros === 1 ? ' erro.' : ' erros.'));
          return;
        }
        const p = palavras[n], certa = raiz(p);
        jogo.placar((n + 1) + ' / ' + palavras.length + '   ✖ ' + erros);
        let embaralhadas = BL.embaralhar(certa.split(''));
        if (embaralhadas.join('') === certa) embaralhadas = embaralhadas.reverse();
        jogo.corpo.innerHTML = '<div class="exercicio soletrar"><div class="dica-palavra"><span>' + p.emoji + '</span><strong>' + esc(p.pt) + '</strong></div>' +
          '<div class="casas" lang="en">' + (p.en !== certa ? '<small>to</small>' : '') + certa.split('').map(() => '<i></i>').join('') + '</div>' +
          '<div class="letras" lang="en"></div><p class="sub so-teclado">Você também pode digitar as letras no teclado.</p></div>';
        const casas = jogo.corpo.querySelectorAll('.casas i');
        const area = jogo.corpo.querySelector('.letras');
        let i = 0;
        embaralhadas.forEach((letra) => {
          const b = BL.el('<button type="button" class="ficha letra"></button>');
          b.textContent = letra;
          b.addEventListener('click', () => {
            if (b.classList.contains('usada') || i >= certa.length) return;
            if (letra.toLowerCase() === certa[i].toLowerCase()) {
              casas[i].textContent = certa[i];
              b.classList.add('usada');
              i++;
              BL.som('toque');
              if (i === certa.length) {
                n++;
                BL.registrarPalavra(p.en, true);
                BL.som('certo');
                BL.falar(p.en);
                jogo.corpo.querySelector('.casas').classList.add('completa');
                jogo.depois(1100, rodada);
              }
            } else {
              erros++;
              jogo.placar((n + 1) + ' / ' + palavras.length + '   ✖ ' + erros);
              b.classList.remove('errada');
              void b.offsetWidth;
              b.classList.add('errada');
              BL.som('errado');
              BL.vibrar(60);
            }
          });
          area.appendChild(b);
        });
      }
      jogo.tecla = (tecla) => {
        const ficha = Array.from(jogo.corpo.querySelectorAll('.letra:not(.usada)')).find((b) => b.textContent.toLowerCase() === tecla);
        if (ficha) ficha.click();
      };
      rodada();
    }
  };
})();
