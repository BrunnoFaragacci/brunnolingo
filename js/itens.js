/* Aba Animais: equipar e evoluir os itens, abrir baús e consultar o glossário (js/glossario.js).
   As regras ficam em itens-regras.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const I = window.Itens;
  const S = BL.sprites;

  let secao = 'itens', escolha = null;

  const num = (n) => BL.vila.formatar(Math.floor(n));
  const dec = (n) => n.toLocaleString('pt-BR');
  const imagem = (id) => '<img class="it-figura" src="imagens/itens/' + id + '.webp" alt="" draggable="false">';
  const raridade = (id) => I.RARIDADES[I.ITENS[id].r];
  const quadro = (id) => '<span class="it-quadro ' + raridade(id).id + '">' + imagem(id) + '</span>';
  const efeitos = (id, nivel) => Object.entries(I.efeitosDe(id, nivel)).map(([e, v]) => '+' + dec(v) + '% ' + I.EFEITOS[e]).join(' · ');
  const nomeDoBicho = (id) => F.PERSONAGENS[id].nome;
  const meusBichos = () => Object.keys(F.PERSONAGENS).filter((id) => F.temBicho(BL.estado, id));
  const meusItens = () => Object.keys(I.ITENS).filter((id) => I.possui(BL.estado, id))
    .sort((a, b) => I.ITENS[b].r - I.ITENS[a].r || I.nivelDe(BL.estado, b) - I.nivelDe(BL.estado, a));

  /* Ícones dos itens que o animal usa, para as listas de escolha. */
  function marcas(bicho) {
    const usados = I.equipados(BL.estado, bicho);
    return usados.length ? '<span class="it-marcas">' + usados.map((x) => '<span class="it-quadro ' + raridade(x.id).id + '" title="' + I.ITENS[x.id].nome + ', nível ' + x.n + '">' + imagem(x.id) + '</span>').join('') + '</span>' : '';
  }

  /* Anúncio de um item recebido, usado nas janelas de prêmio. */
  function premio(r) {
    const it = I.ITENS[r.id], rar = raridade(r.id);
    return '<div class="it-premio ' + rar.id + '">' + quadro(r.id) + '<div><b>' + it.nome + '</b><small>' + rar.nome + ' · ' + I.TIPOS[it.tipo] + '</small><small>' +
      (r.novo ? 'Item novo! Equipe-o na aba Animais.' : 'Você já tinha este item: +' + r.essencia + ' de essência.') + '</small></div></div>';
  }

  /* ---------- Equipar ---------- */
  function opcoes(bicho, tipo) {
    const lista = meusItens().filter((id) => I.ITENS[id].tipo === tipo);
    if (!lista.length) return '<div class="it-opcoes"><p class="sub">Você ainda não tem itens deste tipo. Abra baús ou vença na Arena.</p></div>';
    return '<div class="it-opcoes">' + lista.map((id) => {
      const dono = I.donoDe(BL.estado, id), meu = dono === bicho;
      return '<div class="it-linha">' + quadro(id) + '<div><b>' + I.ITENS[id].nome + ' · nível ' + I.nivelDe(BL.estado, id) + '</b><small>' + efeitos(id, I.nivelDe(BL.estado, id)) + '</small>' +
        (dono && !meu ? '<small>Em uso: ' + nomeDoBicho(dono) + '</small>' : '') + '</div>' +
        (meu ? '<button type="button" class="botao pequeno contorno" data-itens="retirar" data-id="' + id + '">Retirar</button>'
          : '<button type="button" class="botao pequeno" data-itens="equipar" data-id="' + id + ':' + bicho + '">Equipar</button>') + '</div>';
    }).join('') + '</div>';
  }

  function animais() {
    return meusBichos().map((bicho) => {
      const n = F.nivelDoItem(BL.estado.fazenda.bichos[bicho]), usados = I.equipados(BL.estado, bicho);
      const soma = Object.entries(I.bonusDe(BL.estado, bicho)).filter(([, v]) => v > 0).map(([e, v]) => '+' + dec(Math.round(v * 1000) / 10) + '% ' + I.EFEITOS[e]);
      const vagas = Object.entries(I.TIPOS).map(([tipo, nome]) => {
        const x = usados.find((u) => I.ITENS[u.id].tipo === tipo), aberta = escolha === bicho + ':' + tipo;
        return '<button type="button" class="it-vaga' + (x ? ' ' + raridade(x.id).id : ' vazia') + '" data-itens="vaga" data-id="' + bicho + ':' + tipo + '" aria-expanded="' + aberta + '">' +
          (x ? imagem(x.id) + '<b>' + I.ITENS[x.id].nome + '</b><small>nível ' + x.n + '</small>' : '<span aria-hidden="true">＋</span><b>' + nome + '</b><small>vazio</small>') + '</button>';
      }).join('');
      const [aberto, tipo] = (escolha || '').split(':');
      return '<div class="cartao it-animal"><div class="it-topo"><span class="ficha-imagem">' + S.personagem(bicho, n) + '</span><div><strong>' + nomeDoBicho(bicho) + ' · nível ' + n + '</strong><small>' +
        (soma.length ? soma.join(' · ') : 'Sem itens equipados.') + '</small></div></div><div class="it-vagas">' + vagas + '</div>' + (aberto === bicho ? opcoes(bicho, tipo) : '') + '</div>';
    }).join('');
  }

  /* ---------- Mochila e evolução ---------- */
  function cartaoDoItem(id) {
    const it = I.ITENS[id], n = I.nivelDe(BL.estado, id), custo = I.custoDaEvolucao(BL.estado, id), dono = I.donoDe(BL.estado, id), m = I.mochila(BL.estado);
    const falta = custo && (m.essencia < custo.essencia || BL.estado.vila.folhas < custo.folhas);
    return '<div class="cartao it-cartao">' + quadro(id) + '<div><b>' + it.nome + '</b><small class="it-raridade ' + raridade(id).id + '">' + raridade(id).nome + ' · ' + I.TIPOS[it.tipo] + ' · nível ' + n + ' de ' + I.MAX_NIVEL + '</small>' +
      '<small>' + efeitos(id, n) + '</small>' + (custo ? '<small>No nível ' + (n + 1) + ': ' + efeitos(id, n + 1) + '</small>' : '') +
      (dono ? '<small>Em uso: ' + nomeDoBicho(dono) + '</small>' : '') + '</div>' +
      (custo ? '<button type="button" class="botao pequeno" data-itens="evoluir" data-id="' + id + '"' + (falta ? ' disabled' : '') + '>Evoluir<br>' + num(custo.essencia) + ' ✨ · ' + num(custo.folhas) + ' 🍃</button>'
        : '<span class="it-maximo">🏆 Nível máximo</span>') + '</div>';
  }

  function itens() {
    const lista = meusItens();
    return '<p class="sub">Cada animal usa uma arma, uma armadura e um amuleto. Os efeitos valem nos duelos: captura, Arena e combate livre.</p>' +
      '<h2>Equipar</h2>' + animais() + '<h2>Meus itens · ' + lista.length + ' de ' + Object.keys(I.ITENS).length + '</h2>' +
      (lista.length ? '<p class="sub">Evoluir um item custa essência ✨ e folhas. A essência vem das vitórias, das capturas e dos itens repetidos.</p><div class="it-lista">' + lista.map(cartaoDoItem).join('') + '</div>'
        : '<div class="cartao centro"><p>Você ainda não tem itens.</p><button type="button" class="botao azul" data-itens="secao" data-id="baus">Abrir o baú grátis</button></div>');
  }

  /* ---------- Baús ---------- */
  function baus() {
    const cartoes = Object.entries(I.BAUS).map(([id, b]) => {
      const preco = I.precoDoBau(BL.estado, id), tenho = b.moeda === 'folhas' ? BL.estado.vila.folhas : BL.estado.moedas;
      const chances = b.chances.map((c, r) => (c ? '<li class="it-raridade ' + I.RARIDADES[r].id + '">' + I.RARIDADES[r].nome + ': ' + dec(c) + '%</li>' : '')).join('');
      return '<div class="cartao it-bau ' + id + '">' + imagem('bau') + '<h3>' + b.nome + '</h3><ul>' + chances + '</ul><button type="button" class="botao largo" data-itens="bau" data-id="' + id + '"' + (tenho < preco ? ' disabled' : '') + '>' +
        (preco ? 'Abrir · ' + num(preco) + (b.moeda === 'folhas' ? ' 🍃' : ' 🪙') : 'Abrir de graça') + '</button></div>';
    }).join('');
    return '<p class="sub">Cada baú entrega um item. Um item repetido vira essência. Vitórias na Arena e capturas também rendem itens.</p><div class="it-baus">' + cartoes + '</div>' +
      '<div class="cartao"><h3>Raridades</h3><p class="sub">' + I.RARIDADES.map((r) => '<span class="it-raridade ' + r.id + '">' + r.nome + '</span>: repetido vale ' + r.repetido + ' ✨').join(' · ') + '</p></div>';
  }

  function tela() {
    F.criar(BL.estado, Date.now());
    const aba = (id, nome) => '<button type="button" role="tab" data-itens="secao" data-id="' + id + '" aria-selected="' + (id === secao) + '">' + nome + '</button>';
    return '<h1>Animais</h1><div class="abas-livre arena-abas" role="tablist">' + aba('itens', '🎒 Itens') + aba('baus', '🎁 Baús') + aba('glossario', '📖 Glossário') + '</div>' +
      (secao === 'glossario' ? BL.glossario.painel() : '<p class="it-saldo"><b>✨ ' + num(I.mochila(BL.estado).essencia) + '</b> de essência · <b>🍃 ' + num(BL.estado.vila.folhas) + '</b> folhas · <b>🪙 ' + num(BL.estado.moedas) + '</b> moedas</p>' +
        (secao === 'baus' ? baus() : itens()));
  }

  function redesenhar() {
    BL.salvar();
    BL.desenhar();
  }

  async function abrirBau(id) {
    const r = I.abrirBau(BL.estado, id, Date.now());
    if (!r) return;
    redesenhar();
    BL.som('vitoria');
    if (r.novo && I.ITENS[r.id].r >= 2) BL.confete();
    await BL.dialogo({ titulo: I.BAUS[id].nome, texto: '', corpo: premio(r), botoes: [{ rotulo: 'Continuar', valor: true }] });
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-itens]');
    if (!el || el.disabled) return;
    const acao = el.dataset.itens, id = el.dataset.id;
    if (acao === 'secao') { secao = id; escolha = null; BL.som('toque'); BL.desenhar(); }
    else if (acao === 'vaga') { escolha = escolha === id ? null : id; BL.som('toque'); BL.desenhar(); }
    else if (acao === 'equipar') {
      const [item, bicho] = id.split(':');
      if (I.equipar(BL.estado, item, bicho, Date.now())) { escolha = null; BL.som('certo'); redesenhar(); }
    } else if (acao === 'retirar') {
      if (I.retirar(BL.estado, id, Date.now())) { escolha = null; BL.som('toque'); redesenhar(); }
    } else if (acao === 'evoluir') {
      if (I.evoluir(BL.estado, id, Date.now())) { BL.som('certo'); redesenhar(); BL.aviso(I.ITENS[id].nome + ' subiu para o nível ' + I.nivelDe(BL.estado, id) + '.'); }
    } else if (acao === 'bau') abrirBau(id);
  });

  BL.itens = { tela, marcas, premio };
})();
