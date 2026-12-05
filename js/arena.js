/* Tela Batalhar: a Arena, os ataques a fazendas e as salas contra um amigo. As regras ficam em arena-regras.js;
   a luta, em duelo.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const A = window.Arena;
  const D = window.Duelo;
  const S = BL.sprites;

  let modo = 'bots', conectando = false, outrasAbertas = false;

  const golpes = (lista) => lista.map((g) => '<span title="' + D.GOLPES_ESPECIAIS[g].nome + '">' + D.GOLPES_ESPECIAIS[g].icone + '</span>').join(' ');
  const premioDe = (n, primeira) => {
    const p = A.premio(n, primeira);
    return p.folhas + ' 🍃' + (p.moedas ? ' e ' + p.moedas + ' 🪙' : '');
  };
  const lutar = (n, rotulo, classe) => '<button type="button" class="botao ' + classe + '" data-arena="bot" data-id="' + n + '">' + rotulo + '</button>';

  /* O próximo adversário em destaque; vencidos todos, uma mensagem de conquista. */
  function proximo() {
    const n = A.vencidos(BL.estado), b = A.BOTS[n];
    if (!b) return '<div class="cartao centro">' + BL.mascote('comemorando', 110) + '<h2>Você venceu toda a Arena!</h2><p>Escolha qualquer adversário para uma revanche.</p></div>';
    const divisao = A.DIVISOES[b.divisao];
    return '<div class="cartao arena-proximo"><div class="du-adversario">' + S.personagem(b.id, b.nivel, 'surge') + '</div><div><small>' + divisao.icone + ' ' + divisao.nome + ' · adversário ' + (n + 1) + ' de ' + A.BOTS.length + '</small>' +
      '<h2>' + b.nome + '</h2><p>' + F.PERSONAGENS[b.id].nome + ' · nível ' + b.nivel + ' · ' + golpes(b.golpes) + (b.ia.transforma ? ' · ✨ transforma-se' : '') + '</p>' +
      '<p class="sub">Prêmio: ' + premioDe(n, true) + ', adubo, fôlego e produção em dobro na vila.</p>' + lutar(n, 'Lutar', 'vermelho') + '</div></div>';
  }

  function divisao(d) {
    const vencidos = A.vencidos(BL.estado), dados = A.DIVISOES[d];
    const bots = A.BOTS.filter((b) => b.divisao === d), feitos = bots.filter((b) => b.n < vencidos).length;
    return '<h3>' + dados.icone + ' ' + dados.nome + ' <small>' + feitos + ' de ' + bots.length + '</small></h3><div class="cartao">' + bots.map((b) => {
      const vencido = b.n < vencidos, atual = b.n === vencidos;
      return '<div class="item arena-linha' + (atual ? ' atual' : '') + (b.n > vencidos ? ' bloqueada' : '') + '"><span class="icone">' + (vencido ? '✅' : atual ? '⚔️' : '🔒') + '</span><div><strong>' + b.nome + '</strong>' +
        '<small>' + F.PERSONAGENS[b.id].nome + ' · nível ' + b.nivel + (vencido ? ' · revanche: ' + premioDe(b.n, false) : '') + '</small></div>' +
        (vencido ? lutar(b.n, 'Revanche', 'pequeno contorno') : atual ? lutar(b.n, 'Lutar', 'pequeno vermelho') : '') + '</div>';
    }).join('') + '</div>';
  }

  /* À vista, somente a divisão em disputa; as demais ficam recolhidas. */
  function escada() {
    const bot = A.BOTS[A.vencidos(BL.estado)], atual = bot ? bot.divisao : -1;
    const outras = A.DIVISOES.map((_, d) => d).filter((d) => d !== atual);
    return (bot ? divisao(atual) : '') + '<details class="arena-outras"' + (outrasAbertas ? ' open' : '') + '><summary>' + (bot ? 'Ver as outras divisões' : 'Ver todas as divisões') + '</summary>' +
      outras.map(divisao).join('') + '</details>';
  }

  function bots() {
    return '<p class="sub">Vença os adversários em ordem para subir do Bronze à Lenda. Perder não tira posições.</p>' + proximo() + escada();
  }

  function amigo() {
    const r = BL.estado.arena.amigos;
    return '<p class="sub">Uma pessoa cria a sala e envia o código à outra. As duas precisam estar com o site aberto ao mesmo tempo.</p>' +
      '<div class="cartao"><h2>Criar uma sala</h2><p class="sub">Você recebe um código de cinco caracteres.</p><button type="button" class="botao largo vermelho" data-arena="criar"' + (conectando ? ' disabled' : '') + '>Criar sala</button></div>' +
      '<div class="cartao"><h2>Entrar na sala de um amigo</h2><form class="arena-entrar" data-arena-form><input type="text" name="codigo" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código" aria-label="Código da sala">' +
      '<button type="submit" class="botao azul"' + (conectando ? ' disabled' : '') + '>Entrar</button></form></div>' +
      '<div class="cartao centro"><p><strong>Contra amigos:</strong> ' + Number(r.v) + (r.v === 1 ? ' vitória' : ' vitórias') + ' e ' + Number(r.d) + (r.d === 1 ? ' derrota' : ' derrotas') + '.</p></div>';
  }

  function tela() {
    F.criar(BL.estado, Date.now());
    const aba = (id, nome) => '<button type="button" role="tab" data-arena="modo" data-id="' + id + '" aria-selected="' + (id === modo) + '">' + nome + '</button>';
    return '<h1>Batalhar</h1><div class="abas-livre arena-abas" role="tablist">' + aba('bots', '🏆 Arena') + aba('atacar', '⚔️ Atacar fazendas') + aba('amigo', '🤝 Contra um amigo') + '</div>' +
      (modo === 'amigo' ? amigo() : modo === 'atacar' ? BL.batalha.atacar() : bots());
  }

  async function conectar(codigo, anfitriao) {
    if (conectando) return;
    conectando = true;
    BL.desenhar();
    BL.aviso('Conectando...');
    try {
      const sala = await BL.rede.entrar(codigo);
      BL.duelo.amigo(sala, anfitriao);
    } catch (erro) {
      BL.aviso(erro.message);
    } finally {
      conectando = false;
      BL.desenhar();
    }
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-arena]');
    if (!el || el.disabled) return;
    const acao = el.dataset.arena, id = el.dataset.id;
    if (acao === 'modo') { modo = id; BL.som('toque'); BL.desenhar(); }
    else if (acao === 'bot') BL.duelo.enfrentarBot(Number(id));
    else if (acao === 'criar') conectar(A.novoCodigo(), true);
  });
  /* O "toggle" não sobe na árvore: é ouvido na descida. */
  document.addEventListener('toggle', (ev) => { if (ev.target.matches && ev.target.matches('.arena-outras')) outrasAbertas = ev.target.open; }, true);
  document.addEventListener('submit', (ev) => {
    if (!ev.target.matches('[data-arena-form]')) return;
    ev.preventDefault();
    const codigo = A.lerCodigo(ev.target.elements.codigo.value);
    if (!codigo) { BL.aviso('Digite os cinco caracteres do código.'); return; }
    conectar(codigo, false);
  });

  BL.arena = { tela };
})();
