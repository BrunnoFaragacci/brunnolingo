/* Campo de treino da Fazenda: os animais treinando, a ficha de cada um e o combate livre.
   As regras ficam em treino-regras.js; o duelo, em duelo.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const D = window.Duelo;
  const T = window.Treino;
  const S = BL.sprites;
  const G = D.GOLPES_ESPECIAIS;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  /* Posição de cada vaga no pátio e ampliação das figuras. */
  const VAGAS_X = [165, 480, 795];
  const CHAO = 196;
  const ESCALA = 1.6;
  const CICLO = 2.4;

  let tela = null, escolhido = '', pedido = 0, relogio = 0, pintado = '';

  const num = (n) => BL.vila.formatar(Math.floor(n));
  const meus = () => Object.keys(F.PERSONAGENS).filter((id) => F.temBicho(BL.estado, id));
  const bicho = (id) => BL.estado.fazenda.bichos[id];
  const nivelDe = (id) => F.nivelDoItem(bicho(id));
  const nomeDe = (id) => F.PERSONAGENS[id].nome;
  const tempo = (ms) => BL.bichos.tempo(ms);

  /* O que está sendo treinado, em uma frase curta. */
  function assunto(tr) {
    if (tr.t === 'golpe') return G[tr.q] ? G[tr.q].icone + ' ' + G[tr.q].nome : 'Golpe';
    const s = T.SESSOES[tr.q];
    return s ? s.icone + ' ' + s.nome : 'Treino';
  }

  const andamento = (id) => {
    const tr = bicho(id).tr, agora = Date.now();
    return '<span class="barra amarela"><span class="barra-cheia" data-progresso="' + id + '" style="width:' + (100 * T.progresso(tr, agora)).toFixed(1) + '%"></span>' +
      '<em data-resta="' + id + '">' + tempo(tr.fim - agora) + '</em></span>';
  };

  /* ---------- Boneco de treino ---------- */
  /* Desenhado com os pés na origem; usado no pátio e no combate livre. */
  function boneco() {
    return '<g class="boneco"><rect x="-5" y="-30" width="10" height="32" rx="3" fill="#8b5a2b"/><rect x="-22" y="-1" width="44" height="7" rx="3" fill="#6b4220"/>' +
      '<rect x="-38" y="-66" width="76" height="9" rx="4" fill="#b9833f" stroke="#7a5128" stroke-width="2"/>' +
      '<path d="M-23 -26Q-31 -58 -17 -72H17Q31 -58 23 -26Z" fill="#e7bf6e" stroke="#8b5a2b" stroke-width="3"/>' +
      '<path d="M-19 -30l-5 12M-9 -27l-2 13M10 -27l3 13M19 -30l6 11" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cy="-87" r="17" fill="#e7bf6e" stroke="#8b5a2b" stroke-width="3"/>' +
      '<path d="M-10 -92l6 6M-4 -92l-6 6M4 -92l6 6M10 -92l-6 6M-7 -78q7 4 14 0" stroke="#6b4220" stroke-width="2.5" stroke-linecap="round" fill="none"/>' +
      '<circle cy="-48" r="13" fill="#fff" stroke="#dc2626" stroke-width="5"/><circle cy="-48" r="4.5" fill="#dc2626"/></g>';
  }

  /* ---------- Pátio ---------- */
  function figura(id) {
    return '<g transform="scale(' + ESCALA + ') translate(0,-11)" class="bt-' + id + ((window.ANIMACOES || {})[id] ? ' bt-video' : '') + '">' + BL.batalha.figura(id, nivelDe(id)) + '</g>';
  }

  function patio() {
    const ocupadas = T.treinando(BL.estado);
    const tufos = Array.from({ length: 30 }, (_, i) => {
      const x = 20 + (i * 197) % 920, y = 92 + (i * 71) % 140;
      return '<path d="M' + x + ' ' + y + 'l4 -9 3 9 4 -7 2 7"/>';
    }).join('');
    const cerca = Array.from({ length: 25 }, (_, i) => '<rect x="' + (6 + i * 39.5) + '" y="52" width="9" height="34" rx="3"/>').join('');
    return '<svg viewBox="0 0 960 240" role="img" aria-label="Pátio de treino: ' + ocupadas.length + ' de ' + T.VAGAS + ' vagas em uso">' +
      '<rect width="960" height="240" fill="#bfe6ff"/><rect y="70" width="960" height="170" fill="#7fc043"/>' +
      '<g fill="#b9833f"><rect y="60" width="960" height="6"/><rect y="75" width="960" height="6"/>' + cerca + '</g>' +
      '<g fill="none" stroke="#4f8a2a" stroke-width="2.5" stroke-linecap="round" opacity=".55">' + tufos + '</g>' +
      S.figura('arvore', 62, 52, 112) + S.figura('pinheiro', 58, 912, 108) + S.figura('lanterna', 46, 322, 112) + S.figura('lanterna', 46, 638, 112) +
      VAGAS_X.map((x, k) => {
        const id = ocupadas[k] || '';
        return '<g transform="translate(' + x + ',' + CHAO + ')" data-vaga="' + id + '">' +
          '<ellipse cy="2" rx="140" ry="34" fill="#c9553f"/><ellipse cy="0" rx="122" ry="28" fill="#e9c27a"/><ellipse cy="0" rx="46" ry="11" fill="none" stroke="#fff6d8" stroke-width="3"/>' +
          (id ? '<ellipse class="tr-aura" cx="-52" cy="-34" rx="0" ry="0"/><ellipse cx="62" cy="2" rx="28" ry="7" fill="rgba(40,30,10,.28)"/><g class="tr-boneco" transform="translate(62,0)">' + boneco() + '</g>' +
            '<g class="tr-figura" transform="translate(-52,0)"><ellipse cy="0" rx="40" ry="9" fill="rgba(40,30,10,.28)"/>' + figura(id) + '</g>' +
            '<g class="tr-tiro" opacity="0">' + (bicho(id).tr.t === 'golpe' ? BL.simboloSVG(G[bicho(id).tr.q].icone, 0, 0, 38) : '') + '</g>' +
            '<g class="tr-impacto" opacity="0">' + BL.simboloSVG('💥', 48, -52, 44) + '</g>'
            : '<g opacity=".55" transform="translate(40,0)">' + boneco() + '</g><text class="tr-livre" x="-48" y="-46" text-anchor="middle">Vaga livre</text>') +
          '</g>';
      }).join('') + '</svg>';
  }

  /* Mostra o quadro de caminhada ou de golpe da figura. p: avanço do movimento, de 0 a 1. */
  function quadroDe(g, modo, p) {
    const video = g.querySelector('[data-anim]');
    if (video) {
      const a = window.ANIMACOES[video.dataset.anim];
      const n = modo === 'golpe' ? a.andar + Math.max(0, Math.min(a.golpe - 1, Math.floor(p * a.golpe))) : modo === 'andar' ? Math.floor(p * a.andar) % a.andar : 0;
      video.firstChild.setAttribute('x', -n * a.l);
      return;
    }
    const imagem = g.querySelector('.pose image');
    if (!imagem) return;
    const n = modo === 'golpe' ? (p < 0.4 ? 2 : 3) : Math.floor(p * 4) % 2;
    imagem.style.transform = 'translateX(' + -n * g.querySelector('.pose').viewBox.baseVal.width + 'px)';
  }

  function animar(agora) {
    if (!tela) return;
    pedido = requestAnimationFrame(animar);
    if (calmo.matches) return;
    tela.querySelectorAll('[data-vaga]').forEach((vaga, k) => {
      const id = vaga.dataset.vaga, figuraDele = vaga.querySelector('.tr-figura');
      if (!id || !figuraDele || !bicho(id) || !bicho(id).tr) return;
      const t = (agora / 1000 + k * 0.8) % CICLO, golpe = bicho(id).tr.t === 'golpe';
      let x = -52, y = 0, vira = 1, modo = 'parado', p = 0, bate = -1, tiro = -1, aura = 0;
      if (golpe) {
        /* Concentra a energia, solta o golpe no boneco e descansa. */
        if (t < 1.2) { aura = t / 1.2; modo = 'golpe'; p = 0.22 * Math.min(1, t / 0.4); x += Math.sin(agora / 16) * 2.5 * aura; }
        else if (t < 1.65) { modo = 'golpe'; p = 0.55; x -= 8; tiro = (t - 1.2) / 0.35; }
        bate = t - 1.52;
      } else if (t < 0.8) { x += 66 * (t / 0.8); modo = 'andar'; p = t * 2 % 1; }
      else if (t < 1.3) { const k1 = (t - 0.8) / 0.5; modo = 'golpe'; p = k1; x += 66 + Math.sin(Math.PI * k1) * 16; y = -Math.sin(Math.PI * k1) * 12; bate = t - 1.05; }
      else if (t < 2.05) { const k1 = (t - 1.3) / 0.75; x += 66 * (1 - k1); vira = -1; modo = 'andar'; p = k1 * 1.6 % 1; bate = t - 1.05; }
      figuraDele.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + vira + ',1)');
      quadroDe(figuraDele, modo, p);
      const balanco = bate >= 0 && bate < 0.5 ? Math.sin(bate * 30) * 14 * (1 - bate / 0.5) : 0;
      vaga.querySelector('.tr-boneco').setAttribute('transform', 'translate(62,0) rotate(' + balanco.toFixed(1) + ')');
      vaga.querySelector('.tr-impacto').setAttribute('opacity', bate >= 0 && bate < 0.22 ? 1 : 0);
      const solto = vaga.querySelector('.tr-tiro');
      solto.setAttribute('opacity', tiro >= 0 && tiro < 1 ? 1 : 0);
      if (tiro >= 0) solto.setAttribute('transform', 'translate(' + (-16 + 74 * tiro).toFixed(1) + ',' + (-34 - Math.sin(Math.PI * tiro) * 18).toFixed(1) + ')');
      const brilho = vaga.querySelector('.tr-aura');
      brilho.setAttribute('rx', (aura * (52 + Math.sin(agora / 60) * 5)).toFixed(1));
      brilho.setAttribute('ry', (aura * (44 + Math.sin(agora / 60) * 4)).toFixed(1));
    });
  }

  function legendas() {
    const ocupadas = T.treinando(BL.estado);
    return VAGAS_X.map((_, k) => {
      const id = ocupadas[k];
      if (!id) return '<div class="tr-vaga vazia"><small>Vaga livre. Escolha um animal abaixo.</small></div>';
      return '<div class="tr-vaga"><button type="button" class="ligacao" data-treino="ver" data-id="' + id + '">' + nomeDe(id) + '</button><small>' + assunto(bicho(id).tr) + '</small>' + andamento(id) + '</div>';
    }).join('');
  }

  /* ---------- Animais e ficha ---------- */
  function animais() {
    return Object.keys(F.PERSONAGENS).map((id) => {
      if (!F.temBicho(BL.estado, id)) {
        return '<button type="button" class="cartela tr-bicho ausente" disabled>' + S.personagem(id, 1) + '<b>' + nomeDe(id) + '</b><small>ainda não capturado</small></button>';
      }
      const b = bicho(id);
      return '<button type="button" class="cartela tr-bicho" data-treino="ver" data-id="' + id + '" aria-pressed="' + (id === escolhido) + '">' + S.personagem(id, nivelDe(id)) + '<b>' + nomeDe(id) + '</b><small>nível ' + nivelDe(id) +
        '<br>' + (b.tr ? '🥋 treinando' : 'disponível') + '</small></button>';
    }).join('');
  }

  function sessoes(id) {
    return Object.entries(T.SESSOES).map(([chave, s]) => {
      const motivo = T.impedimento(BL.estado, id, 'nivel', chave);
      return '<button type="button" class="cartela tr-sessao" data-treino="iniciar" data-id="nivel:' + chave + '"' + (motivo ? ' disabled' : '') + '><span>' + s.icone + '</span><b>' + s.nome + '</b>' +
        '<small>' + tempo(s.tempo) + ' · +' + s.xp + ' XP</small></button>';
    }).join('');
  }

  const botaoDeVer = (golpe, rotulo) => '<button type="button" class="botao pequeno contorno" data-treino="demo" data-id="' + golpe + '">▶ ' + rotulo + '</button>';

  function golpes(id) {
    const b = bicho(id), sabidos = T.conhecidos(b, id);
    return D.APRENDIVEIS.slice().sort((a, c) => (sabidos.includes(c) - sabidos.includes(a)) || (G[a].aula || 0) - (G[c].aula || 0)).map((g) => {
      const m = G[g], sabe = sabidos.includes(g), agora = b.tr && b.tr.t === 'golpe' && b.tr.q === g;
      const motivo = sabe ? '' : T.impedimento(BL.estado, id, 'golpe', g);
      const rodape = sabe ? '<u class="tr-sabido">✓ Aprendido</u>' : agora ? '<u data-resta="' + id + '">' + tempo(b.tr.fim - Date.now()) + '</u>'
        : '<button type="button" class="botao pequeno" data-treino="iniciar" data-id="golpe:' + g + '"' + (motivo ? ' disabled' : '') + '>Treinar · ' + tempo(T.duracao('golpe', g)) + '</button>';
      return '<div class="du-carta tr-golpe' + (sabe ? ' sabido' : '') + (agora ? ' agora' : '') + '" data-golpe="' + g + '"><span>' + m.icone + '</span><b>' + m.nome + '</b>' + BL.elemento(m.el) + '<small>' + m.resumo + '</small>' +
        '<small class="tr-energia">⚡ ' + m.custo + ' de energia</small>' +
        botaoDeVer(g, 'Ver golpe') + rodape + '</div>';
    }).join('');
  }

  function ficha() {
    const id = escolhido, b = bicho(id), n = nivelDe(id), a = D.atributos(id, n), itens = window.Itens.bonusDe(BL.estado, id), maximo = n >= F.MAX_NIVEL;
    const de = T.xpDe(b), ate = T.xpNecessario(n), total = D.APRENDIVEIS.length, forma = D.TRANSFORMACOES[id], final = G[forma.especial];
    const ocupado = !b.tr && T.treinando(BL.estado).length >= T.VAGAS;
    return '<div class="cartao tr-ficha"><div class="tr-topo"><span class="ficha-imagem">' + S.personagem(id, n) + '</span><div><strong>' + nomeDe(id) + ' · nível ' + n + ' de ' + F.MAX_NIVEL + '</strong>' +
      '<span class="barra amarela"><span class="barra-cheia" style="width:' + (maximo ? 100 : Math.min(100, 100 * de / ate)) + '%"></span><em>' + (maximo ? 'Nível máximo' : num(de) + ' / ' + num(ate) + ' XP') + '</em></span>' +
      '<small>❤️ ' + Math.round(a.vida * (1 + itens.vida)) + ' de vida · ⚔️ ' + Math.round(a.golpe * (1 + itens.golpe)) + ' de força</small>' + BL.itens.marcas(id) +
      '<small>Elemento: ' + BL.elementosDe(id) + ' ' + BL.afinidade(window.Duelo.elementosDe(id)[0]) + '</small>' +
      '<small>✨ Transformação: <b>' + forma.nome + '</b> · ' + final.icone + ' ' + final.nome + '</small>' +
      '<div class="tr-ver">' + botaoDeVer('transformacao', 'Ver transformação') + botaoDeVer(forma.especial, 'Ver especial') + '</div></div>' +
      '<button type="button" class="botao vermelho pequeno" data-treino="combate">⚔️ Combate livre</button></div>' +
      (b.tr ? '<div class="tr-andamento"><div><strong>' + assunto(b.tr) + '</strong>' + andamento(id) + '<small>Cada vitória inédita na Arena adianta 30 minutos.</small></div>' +
        '<button type="button" class="botao texto vermelho pequeno" data-treino="cancelar">Interromper</button></div>' : '') +
      (ocupado ? '<p class="falta-folhas">As três vagas de treino estão ocupadas.</p>' : '') +
      '<h3>Subir de nível</h3><div class="tr-sessoes">' + sessoes(id) + '</div>' +
      (maximo ? '<p class="sub">Este animal já chegou ao nível máximo.</p>' : '') +
      '<h3>Golpes especiais · ' + T.conhecidos(b, id).length + ' de ' + total + '</h3><p class="sub">O animal conhece três habilidades próprias e pode aprender as demais, uma de cada vez. No combate livre, todas podem ser experimentadas, assim como a transformação.</p>' +
      '<div class="du-golpes">' + golpes(id) + '</div></div>';
  }

  /* Redesenha o que mudou. O pátio só é refeito quando as vagas mudam, para não interromper o movimento. */
  function atualizar() {
    if (!tela) return;
    const lista = meus();
    if (!lista.includes(escolhido)) escolhido = lista[0];
    const vagas = JSON.stringify(T.treinando(BL.estado).map((id) => [id, bicho(id).tr.t, bicho(id).tr.q, nivelDe(id)]));
    if (vagas !== pintado) { tela.querySelector('.tr-patio').innerHTML = patio(); pintado = vagas; }
    const foco = document.activeElement;
    const marcado = foco && tela.contains(foco) && foco.dataset.treino ? '[data-treino="' + foco.dataset.treino + '"]' + (foco.dataset.id ? '[data-id="' + foco.dataset.id + '"]' : '') : '';
    tela.querySelector('.tr-legendas').innerHTML = legendas();
    tela.querySelector('.tr-animais').innerHTML = animais();
    tela.querySelector('.tr-detalhe').innerHTML = ficha();
    tela.querySelector('header small').textContent = T.treinando(BL.estado).length + ' de ' + T.VAGAS + ' vagas em uso';
    if (marcado) { const el = tela.querySelector(marcado); if (el && !el.disabled) el.focus({ preventScroll: true }); }
  }

  function segundo() {
    if (!tela) return;
    const agora = Date.now();
    tela.querySelectorAll('[data-resta]').forEach((el) => { const b = bicho(el.dataset.resta); if (b && b.tr) el.textContent = tempo(b.tr.fim - agora); });
    tela.querySelectorAll('[data-progresso]').forEach((el) => { const b = bicho(el.dataset.progresso); if (b && b.tr) el.style.width = (100 * T.progresso(b.tr, agora)).toFixed(1) + '%'; });
  }

  function abrir(id) {
    F.criar(BL.estado, Date.now());
    fechar();
    /* Sem escolha, abre no animal de nível mais alto que esteja livre. */
    escolhido = id && F.temBicho(BL.estado, id) ? id : meus().sort((a, b) => !!bicho(a).tr - !!bicho(b).tr || nivelDe(b) - nivelDe(a))[0];
    if (!escolhido) return;
    tela = BL.el('<div class="batalha-tela treino" role="dialog" aria-modal="true" aria-label="Campo de treino"><div class="bt-caixa">' +
      '<header><button type="button" class="bt-fechar" data-treino="sair" aria-label="Voltar à fazenda">✕</button><div><strong>Campo de treino</strong><small></small></div></header>' +
      '<div class="tr-patio"></div><div class="tr-legendas"></div><h3>Seus animais</h3><div class="tr-animais"></div><div class="tr-detalhe"></div></div></div>');
    document.body.appendChild(tela);
    document.body.classList.add('no-treino');
    pintado = '';
    atualizar();
    pedido = requestAnimationFrame(animar);
    relogio = setInterval(segundo, 1000);
  }

  function fechar() {
    if (!tela) return;
    cancelAnimationFrame(pedido);
    clearInterval(relogio);
    tela.remove();
    tela = null;
    document.body.classList.remove('no-treino');
  }

  function sair() {
    fechar();
    BL.fazenda.refazer();
    BL.fazenda.atualizarPainel('treino');
  }

  /* Assiste a um golpe. Se o animal puder aprendê-lo agora, a demonstração permite começar o treino. */
  function mostrarGolpe(golpe) {
    const quem = escolhido, rolagem = tela.scrollTop;
    const pode = D.APRENDIVEIS.includes(golpe) && !T.conhecidos(bicho(quem), quem).includes(golpe) && !T.impedimento(BL.estado, quem, 'golpe', golpe);
    fechar();
    BL.duelo.demonstrar(quem, golpe, pode ? 'Colocar no Feramon (' + tempo(T.duracao('golpe', golpe)) + ' de treino)' : '', (colocar) => {
      abrir(quem);
      tela.scrollTop = rolagem;
      if (colocar) iniciar('golpe:' + golpe);
    });
  }

  function iniciar(id) {
    const [tipo, qual] = id.split(':');
    const r = T.treinar(BL.estado, escolhido, tipo, qual, Date.now());
    if (!r.ok) { BL.aviso(r.motivo); return; }
    BL.som('certo');
    BL.salvar();
    BL.aviso(nomeDe(escolhido) + ' começou a treinar. Pronto em ' + tempo(r.tempo) + '.');
    atualizar();
    tela.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function agir(acao, id) {
    const e = BL.estado;
    if (acao === 'sair') sair();
    else if (acao === 'ver') {
      escolhido = id;
      atualizar();
    } else if (acao === 'iniciar') {
      iniciar(id);
    } else if (acao === 'demo') {
      mostrarGolpe(id);
    } else if (acao === 'cancelar') {
      const quem = escolhido, ini = bicho(quem).tr && bicho(quem).tr.ini;
      const ok = await BL.dialogo({
        titulo: 'Interromper o treino?', texto: 'O tempo já cumprido por ' + nomeDe(quem) + ' será perdido.',
        botoes: [{ rotulo: 'Continuar treinando', valor: false, classe: 'azul' }, { rotulo: 'Interromper', valor: true, classe: 'texto vermelho' }]
      });
      const b = BL.estado.fazenda.bichos[quem];
      if (ok && b && b.tr && b.tr.ini === ini) { T.cancelar(BL.estado, quem, Date.now()); BL.salvar(); }
      atualizar();
    } else if (acao === 'combate') {
      const quem = escolhido;
      fechar();
      BL.duelo.treinar(quem, () => abrir(quem));
    }
  }

  /* Avisa o que os treinos encerrados renderam. */
  function avisar(lista) {
    BL.som('vitoria');
    if (lista.length > 1) { BL.aviso('🥋 ' + lista.length + ' treinos concluídos.'); return; }
    const r = lista[0], nome = nomeDe(r.id);
    if (r.tipo === 'golpe') {
      const g = G[r.golpe];
      BL.aviso('🥋 ' + nome + ' aprendeu o golpe ' + (g ? g.nome : '') + '.');
    } else {
      BL.aviso('🥋 ' + nome + (r.subiu ? ' subiu para o nível ' + r.nivel + '.' : ' ganhou ' + r.xp + ' de experiência.') + (r.folhas ? ' +' + num(r.folhas) + ' folhas da obra devolvidas.' : ''));
    }
  }

  /* Resumo na aba da Fazenda. */
  function painel() {
    const ocupadas = T.treinando(BL.estado);
    return '<p class="sub">Coloque os seus animais para treinar: eles sobem de nível e aprendem golpes especiais.</p>' +
      '<button type="button" class="botao largo azul" data-faz="treinar">🥋 Entrar no campo de treino</button>' +
      ocupadas.map((id) => '<div class="cartao ficha-nivel"><span class="ficha-imagem">' + S.personagem(id, nivelDe(id)) + '</span><div><strong>' + nomeDe(id) + '</strong><small>' + assunto(bicho(id).tr) + '</small>' +
        andamento(id) + '</div></div>').join('') +
      (ocupadas.length < T.VAGAS ? '<div class="cartao centro">' + (T.VAGAS - ocupadas.length) + (T.VAGAS - ocupadas.length === 1 ? ' vaga livre' : ' vagas livres') + ' para treinar.</div>' : '');
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-treino]');
    if (el && !el.disabled && tela) agir(el.dataset.treino, el.dataset.id);
  });
  document.addEventListener('keydown', (ev) => {
    if (tela && ev.key === 'Escape' && !document.querySelector('.veu')) sair();
  });
  window.addEventListener('hashchange', fechar);

  BL.treino = { abrir, atualizar, avisar, painel, boneco };
})();
