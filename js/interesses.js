/* Escolha dos temas de interesse: no primeiro acesso e sempre que o usuário desejar. */
(function () {
  'use strict';

  const BL = window.BL;
  const esc = BL.escapar;

  /* Resolve como verdadeiro quando a escolha é salva; como falso se for cancelada. */
  BL.escolherInteresses = function (primeiraVez) {
    return new Promise((resolver) => {
      document.querySelectorAll('.entrada, .veu').forEach((e) => e.remove());
      /* A ordem da escolha é preservada: o primeiro tema marcado é o que abre. */
      const escolhidos = primeiraVez ? [] : BL.estado.config.interesses.filter((id) => window.TEMAS.some((t) => t.id === id));
      const nome = BL.estado.nome;
      const tela = BL.el(
        '<div class="entrada interesses"><div class="entrada-caixa">' + BL.mascote('acenando', 110) +
        '<h1>' + (primeiraVez ? 'Do que você gosta' + (nome ? ', ' + esc(nome) : '') + '?' : 'Meus interesses') + '</h1>' +
        '<p class="sub">Escolha um ou mais temas. É possível alterar a escolha depois.</p>' +
        '<div class="grade-temas">' + window.TEMAS.map((t) =>
          '<button type="button" class="cartao-tema" data-tema-id="' + t.id + '" aria-pressed="false"><span>' + BL.icone('tema-' + t.id) + '</span><strong>' + esc(t.nome) +
          '</strong><small>' + esc(t.descricao) + '</small></button>').join('') + '</div>' +
        '<div class="rodape-interesses"><button type="button" class="botao largo confirmar"></button>' +
        (primeiraVez ? '' : '<button type="button" class="botao texto cancelar">Cancelar</button>') + '</div>' +
        '</div></div>');

      const confirmar = tela.querySelector('.confirmar');
      function atualizar() {
        tela.querySelectorAll('.cartao-tema').forEach((b) => b.setAttribute('aria-pressed', escolhidos.includes(b.dataset.temaId)));
        confirmar.disabled = !escolhidos.length;
        confirmar.textContent = !escolhidos.length ? 'Escolha ao menos um tema'
          : (primeiraVez ? 'Começar' : 'Salvar') + ' (' + escolhidos.length + (escolhidos.length === 1 ? ' tema)' : ' temas)');
      }
      function fechar(salvou) {
        tela.remove();
        document.body.classList.remove('na-entrada');
        BL.desenhar(true);
        resolver(salvou);
      }
      tela.querySelectorAll('.cartao-tema').forEach((b) => b.addEventListener('click', () => {
        const id = b.dataset.temaId, i = escolhidos.indexOf(id);
        if (i < 0) escolhidos.push(id); else escolhidos.splice(i, 1);
        BL.som('toque');
        atualizar();
      }));
      confirmar.addEventListener('click', () => {
        if (!escolhidos.length) return;
        const config = BL.estado.config;
        config.interesses = escolhidos.slice();
        if (primeiraVez || !escolhidos.includes(config.curso)) config.curso = escolhidos[0];
        BL.salvar();
        location.hash = '#/aprender';
        fechar(true);
      });
      tela.querySelector('.cancelar')?.addEventListener('click', () => fechar(false));

      atualizar();
      document.body.classList.add('na-entrada');
      document.body.appendChild(tela);
    });
  };
})();
