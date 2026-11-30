/* Papéis (master e game master): consulta ao servidor, modo com tudo liberado e painel de usuários.
   Quem decide os papéis é o banco (supabase/migrations/0003_papeis.sql). */
(function () {
  'use strict';

  const BL = window.BL;
  const M = window.Mestre;
  const esc = BL.escapar;

  const ler = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const gravar = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } };
  const sessao = () => BL.conta.sessao();
  /* O papel fica guardado no aparelho para valer também sem internet. */
  const chavePapel = (id) => 'feragacci.papel.' + id;
  /* Preferência de quem tem papel: "0" quando preferiu jogar com o progresso normal. */
  const chaveModo = (id) => 'feragacci.gm.' + id;
  const perfilDoModo = (id) => id + '.gm';

  const papel = () => { const s = sessao(); return (s && ler(chavePapel(s.id))) || ''; };
  /* O modo está em uso quando o perfil aberto é a cópia liberada. */
  const ativo = () => /\.gm$/.test(BL.perfilAtual() || '');

  const itensDaLoja = () => BL.ITENS.concat(BL.FAZENDEIROS).map((i) => i.id);
  BL.antesDeSalvar = () => { if (ativo()) M.manter(BL.estado, Date.now()); };

  /* Abre a cópia liberada. Na primeira vez, ela parte do progresso normal. */
  function abrir() {
    const s = sessao(), id = perfilDoModo(s.id);
    /* Garante que o progresso normal esteja gravado antes de ser copiado. */
    BL.salvar();
    const novo = !BL.existePerfil(id);
    const normal = novo ? BL.espiar(s.id) : null;
    BL.carregar(id);
    if (normal) BL.receber(normal, false);
    M.liberar(BL.estado, Date.now(), itensDaLoja());
    BL.atualizarDia();
    BL.salvar();
  }
  function fechar() {
    const s = sessao();
    if (!s || !ativo()) return;
    BL.carregar(s.id);
    BL.atualizarDia();
  }

  /* Consulta o papel no servidor; sem conexão, mantém o último conhecido. Devolve se mudou. */
  async function consultar() {
    const s = sessao();
    if (!s) return false;
    const antes = papel();
    try {
      const linhas = await BL.conta.consultar('/rest/v1/papeis?select=papel&user_id=eq.' + s.id);
      if (!sessao() || sessao().id !== s.id) return false;
      gravar(chavePapel(s.id), (linhas[0] && linhas[0].papel) || null);
    } catch (e) {
      return false;
    }
    return papel() !== antes;
  }

  const deveAtivar = () => !!papel() && ler(chaveModo(sessao().id)) !== '0';

  /* Põe o perfil aberto de acordo com o papel e a preferência. */
  function ajustar() {
    if (!sessao() || deveAtivar() === ativo()) return;
    if (deveAtivar()) abrir(); else fechar();
  }
  /* Um perfil liberado já aberto recebe o que tiver sido acrescentado ao jogo desde a última vez. */
  function renovar() {
    if (!sessao() || !ativo()) return;
    M.liberar(BL.estado, Date.now(), itensDaLoja());
    BL.salvar();
  }

  /* Na abertura do site e na entrada: não espera mais que alguns segundos pelo servidor. */
  async function iniciar() {
    await Promise.race([consultar(), new Promise((r) => setTimeout(r, 4000))]);
    ajustar();
    renovar();
    mostrado = papel();
  }

  /* Com o site aberto: aplica uma concessão ou uma retirada feita pelo master. */
  const ocupado = () => document.body.classList.contains('em-sessao') || !!document.querySelector('.veu, .entrada, .batalha-tela');
  let conferindo = false, conferido = 0, mostrado = '';
  async function atualizar() {
    if (conferindo || !sessao() || ocupado() || Date.now() - conferido < 30000) return;
    conferindo = true;
    try {
      conferido = Date.now();
      await consultar();
      if (!sessao() || (papel() === mostrado && deveAtivar() === ativo())) return;
      if (deveAtivar() && !ativo()) await BL.conta.sincronizar();
      if (!sessao() || ocupado()) { conferido = 0; return; }
      const antes = mostrado;
      mostrado = papel();
      ajustar();
      BL.desenhar();
      if (!antes && mostrado) BL.aviso('👑 Você agora é game master.');
      else if (antes && !mostrado) BL.aviso('O modo game master foi retirado desta conta.');
    } finally {
      conferindo = false;
    }
  }

  async function ligar(sim) {
    const s = sessao();
    if (!s || !papel()) return;
    gravar(chaveModo(s.id), sim ? null : '0');
    /* Envia o progresso normal antes de sair dele; ao voltar, recebe o de outros aparelhos. */
    if (sim) await BL.conta.sincronizar();
    ajustar();
    if (!sim) await BL.conta.sincronizar();
    BL.desenhar(true);
    BL.aviso(sim ? '👑 Modo game master ligado.' : 'Você voltou ao progresso normal.');
  }

  /* ---------- Telas ---------- */
  function cartao() {
    if (!papel()) return '';
    const master = papel() === 'master';
    return '<h2>👑 ' + (master ? 'Usuário master' : 'Game master') + '</h2><div class="cartao">' +
      '<label class="linha-config"><span>Modo game master (tudo liberado)</span><input type="checkbox" data-mestre="modo"' + (ativo() ? ' checked' : '') + '></label>' +
      '<p class="sub">Com o modo ligado, há moedas, folhas e essência ilimitadas, todos os animais, habilidades, itens, trajes e bots, sem esperas. ' +
      'Esse progresso fica somente neste aparelho e não altera o normal, que volta ao desligar o modo. Os ataques a fazendas de outras pessoas ficam desativados.</p></div>' +
      (master ? '<h2>Usuários</h2><div class="cartao" data-usuarios><p class="sub">Carregando os usuários...</p></div>' : '');
  }

  function linha(u) {
    const nome = '<span><strong>' + esc(u.usuario) + '</strong><br><small>' +
      (u.papel === 'master' ? 'Usuário master' : u.papel === 'game_master' ? '👑 Game master' : 'Jogador') + '</small></span>';
    const botao = u.papel === 'master' ? '' :
      '<button type="button" class="botao pequeno ' + (u.papel ? 'contorno' : '') + '" data-mestre="papel" data-id="' + esc(u.user_id) + '" data-valor="' + (u.papel ? '0' : '1') + '">' +
      (u.papel ? 'Remover game master' : 'Tornar game master') + '</button>';
    return '<div class="linha-config">' + nome + botao + '</div>';
  }

  /* Preenche a lista de usuários depois que a tela é desenhada. */
  async function preencher() {
    if (papel() !== 'master' || !document.querySelector('[data-usuarios]')) return;
    let html;
    try {
      const lista = await BL.conta.consultar('/rest/v1/rpc/listar_usuarios', { metodo: 'POST', corpo: {} });
      html = lista.map(linha).join('');
    } catch (e) {
      html = '<p class="sub">' + esc(e.message) + '</p>';
    }
    const caixa = document.querySelector('[data-usuarios]');
    if (caixa) caixa.innerHTML = html;
  }

  async function definir(botao) {
    botao.disabled = true;
    try {
      await BL.conta.consultar('/rest/v1/rpc/definir_game_master', { metodo: 'POST', corpo: { p_usuario: botao.dataset.id, p_ativo: botao.dataset.valor === '1' } });
      BL.aviso(botao.dataset.valor === '1' ? 'Game master concedido.' : 'Game master removido.');
    } catch (e) {
      BL.aviso(e.message);
    }
    preencher();
  }

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-mestre="papel"]');
    if (b && !b.disabled) definir(b);
  });
  document.addEventListener('change', (ev) => {
    if (ev.target.dataset.mestre === 'modo') ligar(ev.target.checked);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && BL.estado) atualizar(); });
  window.addEventListener('hashchange', () => { if (BL.estado) atualizar(); });

  BL.mestre = { papel, ativo, iniciar, atualizar, ligar, fechar, cartao, preencher };
})();
