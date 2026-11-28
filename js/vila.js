/* Vila da Capi: modo idle, exibido dentro da fazenda. Produz folhas mesmo com o site fechado; vencer na Arena acelera a produção. */
(function () {
  'use strict';

  const BL = window.BL;
  const HORA = 3600000;
  const MINUTO = 60000;
  const MAX_IMPULSO = 2 * HORA;
  const MAX_ARMAZEM = 8;
  const MAX_TOQUES = 100;
  const AUMENTO = 1.5;

  /* "fazenda": nível da fazenda que libera a construção. */
  const PREDIOS = [
    { id: 'horta', icone: '🌱', nome: 'Horta', custo: 25, producao: 60, fazenda: 1 },
    { id: 'quiosque', icone: '🧃', nome: 'Quiosque de sucos', custo: 150, producao: 180, fazenda: 2 },
    { id: 'livraria', icone: '📚', nome: 'Livraria', custo: 900, producao: 600, fazenda: 3 },
    { id: 'escola', icone: '🏫', nome: 'Escola de treinadores', custo: 5000, producao: 2200, fazenda: 5 },
    { id: 'museu', icone: '🏛️', nome: 'Museu', custo: 30000, producao: 8000, fazenda: 7 },
    { id: 'foguete', icone: '🚀', nome: 'Base de foguetes', custo: 180000, producao: 30000, fazenda: 9 }
  ];
  /* Prêmios em moedas pela soma dos níveis das construções. */
  const MARCOS = [[5, 50], [10, 100], [20, 150], [35, 250], [50, 400], [75, 600], [100, 900], [150, 1500]];
  const PRESENTES = [10, 15, 20, 25, 30, 40, 100];

  const v = () => BL.estado.vila;
  const predio = (id) => PREDIOS.find((p) => p.id === id);
  /* A horta já começa construída. */
  const nivel = (id) => (Number(v().predios[id]) || 0) + (id === 'horta' ? 1 : 0);
  const nivelTotal = () => PREDIOS.reduce((t, p) => t + nivel(p.id), 0);
  /* A produção de uma construção dobra a cada dez níveis. */
  const producaoDe = (p, n) => p.producao * n * Math.pow(2, Math.floor(n / 10));
  /* Cada bot vencido na Arena aumenta a produção em 2%, até 50%. */
  const bonusArena = () => Math.min(0.5, 0.02 * BL.estado.arena.degrau);
  const porHora = () => PREDIOS.reduce((t, p) => t + producaoDe(p, nivel(p.id)), 0) * (1 + bonusArena());
  const capacidadeMs = () => (8 + 2 * v().armazem) * HORA;
  const custoDe = (p) => Math.round(p.custo * Math.pow(AUMENTO, Number(v().predios[p.id]) || 0));
  const custoArmazem = () => Math.round(200 * Math.pow(2.2, v().armazem));
  const liberado = (p) => window.Fazenda.nivel(BL.estado) >= p.fazenda;

  /* ---------- Obras ---------- */
  /* A espera cresce com o nível: de 1 minuto a 8 horas (ver js/fazenda-regras.js). */
  const tempoDeObra = (n) => window.Fazenda.TEMPOS[Math.max(0, Math.min(window.Fazenda.TEMPOS.length - 1, n))];
  const obraDe = (id) => v().obras[id];

  /* Produção ainda não contabilizada desde a última marcação. */
  function desdeMarca(agora) {
    const tempo = Math.max(0, Math.min(agora - v().coletadoEm, capacidadeMs() - v().guardadoMs));
    const emDobro = Math.max(0, Math.min(v().impulsoAte, v().coletadoEm + tempo) - v().coletadoEm);
    return { tempo, folhas: porHora() * (tempo + emDobro) / HORA };
  }
  const aColher = (agora = Date.now()) => Math.floor(v().guardado + desdeMarca(agora).folhas);
  const ocupacao = (agora = Date.now()) => Math.min(1, (v().guardadoMs + desdeMarca(agora).tempo) / capacidadeMs());

  /* Fixa o que já foi produzido antes de mudar o ritmo (melhoria, obra concluída ou impulso). */
  function acumular(ate = Date.now()) {
    const d = desdeMarca(ate);
    v().guardado += d.folhas;
    v().guardadoMs += d.tempo;
    v().coletadoEm = ate;
  }
  function iniciarObra(id, para, custo, espera) {
    const agora = Date.now();
    acumular(agora);
    v().folhas -= custo;
    v().obras[id] = { ate: agora + espera, para };
    v().mexido = agora;
  }
  /* Aplica as obras encerradas, contando a produção no ritmo antigo até o instante do término. */
  function concluir(agora = Date.now()) {
    return Object.entries(v().obras).filter(([, o]) => o.ate <= agora).sort(([, a], [, b]) => a.ate - b.ate).map(([id, o]) => {
      acumular(Math.max(o.ate, v().coletadoEm));
      delete v().obras[id];
      if (id === 'armazem') {
        v().armazem = Math.max(v().armazem, Math.min(MAX_ARMAZEM, o.para));
        return { nome: 'Armazém', nivel: v().armazem };
      }
      v().predios[id] = Math.max(Number(v().predios[id]) || 0, o.para);
      return { nome: predio(id) ? predio(id).nome : '', nivel: nivel(id) };
    });
  }
  function acelerar(ms, agora) {
    const andando = Object.values(v().obras).filter((o) => o.ate > agora);
    andando.forEach((o) => { o.ate = Math.max(agora, o.ate - ms); });
    return andando.length;
  }

  function formatar(n) {
    n = Math.floor(n);
    const curto = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    if (n >= 1e9) return curto(n / 1e9) + ' bi';
    if (n >= 1e6) return curto(n / 1e6) + ' mi';
    if (n >= 1e4) return curto(n / 1e3) + ' mil';
    return n.toLocaleString('pt-BR');
  }
  function duracao(ms) {
    const min = Math.ceil(ms / MINUTO);
    return min >= 60 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') + ' min' : min + ' min';
  }

  const presenteDisponivel = () => v().presente.data !== BL.dia();
  const marcosProntos = () => MARCOS.filter(([n]) => nivelTotal() >= n && !v().marcos[n]);

  const vila = BL.vila = { formatar };
  /* Indicam que há algo a receber. */
  vila.temPremio = () => presenteDisponivel() || marcosProntos().length > 0;
  vila.armazemCheio = () => ocupacao() >= 0.9;
  vila.alerta = () => vila.temPremio() || vila.armazemCheio();
  vila.construidas = () => PREDIOS.filter((p) => nivel(p.id) > 0).map((p) => p.id);
  vila.concluir = concluir;

  /* Entrega folhas equivalentes a alguns minutos de produção. */
  vila.bonus = function (minutos) {
    const folhas = Math.round(porHora() * minutos / 60);
    v().folhas += folhas;
    v().mexido = Date.now();
    return folhas;
  };

  /* Prêmio das vitórias na Arena. Na primeira vitória sobre um bot: folhas, adubo, fôlego, obras e treinos
     adiantados em 30 minutos e produção em dobro por 30 minutos. Nas repetições, 5 minutos de adiantamento. */
  vila.aoVencer = function (primeira) {
    const agora = Date.now(), F = window.Fazenda, adianta = primeira ? 30 * MINUTO : 5 * MINUTO;
    F.criar(BL.estado, agora);
    const obras = F.acelerar(BL.estado, adianta, agora) + acelerar(adianta, agora);
    concluir(agora);
    F.concluirObras(BL.estado, agora);
    /* Os treinos adiantados são concluídos pelo relógio da fazenda, que também avisa. */
    const treinos = window.Treino.acelerar(BL.estado, adianta, agora);
    acumular(agora);
    v().mexido = agora;
    if (!primeira) return { adianta: duracao(adianta), obras, treinos };
    v().impulsoAte = Math.min(agora + MAX_IMPULSO, Math.max(agora, v().impulsoAte) + 30 * MINUTO);
    const folhas = vila.bonus(15);
    const adubo = F.darAdubo(BL.estado, F.ADUBO_POR_VITORIA, agora);
    const folego = window.Batalha.darFolego(BL.estado, agora);
    return { adianta: duracao(adianta), folhas, adubo, folego, obras, treinos };
  };

  function colher() {
    concluir();
    acumular();
    v().mexido = Date.now();
    const ganho = Math.floor(v().guardado);
    v().folhas += ganho;
    v().guardado = 0;
    v().guardadoMs = 0;
    BL.salvar();
    return ganho;
  }

  /* Ao abrir o site depois de uma ausência, apresenta o que foi produzido. */
  vila.boasVindas = async function () {
    const parado = Date.now() - v().coletadoEm + v().guardadoMs;
    if (parado < HORA || document.querySelector('.veu')) return;
    const total = aColher(), prontos = BL.fazenda.prontos();
    if (total < 1) return;
    const ok = await BL.dialogo({
      titulo: 'Que bom ver você de volta!',
      texto: 'Enquanto você esteve fora, a vila produziu ' + formatar(total) + ' folhas.' + (ocupacao() >= 1 ? ' O armazém ficou cheio.' : '') +
        (prontos ? ' Há ' + prontos + (prontos === 1 ? ' item pronto' : ' itens prontos') + ' na fazenda.' : ''),
      conteudo: BL.mascote('feliz', 110),
      botoes: [{ rotulo: 'Colher 🍃 ' + formatar(total), valor: true }]
    });
    if (ok) { colher(); BL.som('vitoria'); BL.desenhar(); }
  };

  /* ---------- Tela ---------- */
  vila.producao = function () {
    const e = BL.estado;
    const botao = (acao, id, custo, rotulo) => '<button type="button" class="botao pequeno" data-vila="' + acao + '" data-id="' + id + '" data-custo="' + custo + '"' +
      (v().folhas < custo ? ' disabled' : '') + '>' + rotulo + '<br>🍃 ' + formatar(custo) + '</button>';

    const emObra = (obra) => '<span class="em-obra">🔨 <b data-obra="' + Number(obra.ate) + '">' + duracao(Math.max(0, obra.ate - Date.now())) + '</b></span>';

    const construcoes = PREDIOS.map((p) => {
      const n = nivel(p.id);
      if (!n && !liberado(p)) {
        return '<div class="item bloqueada"><span class="icone">🔒</span><div><strong>' + p.nome + '</strong><small>Liberada no nível ' + p.fazenda + ' da fazenda.</small></div></div>';
      }
      const ganho = (producaoDe(p, n + 1) - producaoDe(p, n)) * (1 + bonusArena()), obra = obraDe(p.id);
      const acao = obra ? emObra(obra) : botao('construir', p.id, custoDe(p), n ? 'Melhorar' : 'Construir');
      return '<div class="item"><span class="icone">' + BL.sprites.retrato(p.id) + '</span><div><strong>' + p.nome + (n ? ' · nível ' + n : '') + '</strong><small>' +
        (n ? formatar(producaoDe(p, n) * (1 + bonusArena())) + ' por hora · ' : '') + '+' + formatar(ganho) + ' com a melhoria' +
        (n && (n + 1) % 10 === 0 ? ' (produção em dobro!)' : '') + (obra ? '' : ' · obra de ' + duracao(tempoDeObra(Number(v().predios[p.id]) || 0))) + '</small></div>' + acao + '</div>';
    }).join('');

    return '<p class="sub">A vila produz folhas mesmo com o site fechado. Cada vitória inédita na Arena entrega folhas na hora, adianta as obras em 30 minutos e dobra a produção por 30 minutos.</p>' +
      '<div class="cartao painel-vila"><div class="saldo"><span>Suas folhas</span><strong data-vivo="folhas">🍃 ' + formatar(v().folhas) + '</strong>' +
      '<small>' + formatar(porHora()) + ' por hora' + (e.arena.degrau ? ' · Arena +' + Math.round(100 * bonusArena()) + '%' : '') + '</small></div>' +
      '<button type="button" class="capi-colheita" data-vila="tocar" aria-label="Tocar na Capi para ganhar folhas">' + BL.mascote('feliz', 120) + '</button>' +
      '<small class="sub" data-vivo="toques"></small>' +
      '<p class="impulso" data-vivo="impulso"></p>' +
      '<div class="barra"><div class="barra-cheia" data-vivo="armazem"></div></div><small class="sub" data-vivo="tempo"></small>' +
      '<button type="button" class="botao largo" data-vila="colher" data-vivo="colher"></button></div>' +
      '<h2>Construções</h2><div class="cartao">' + construcoes +
      '<div class="item"><span class="icone">📦</span><div><strong>Armazém · ' + (capacidadeMs() / HORA) + ' horas</strong><small>Guarda a produção enquanto você está fora.</small></div>' +
      (obraDe('armazem') ? emObra(obraDe('armazem')) : v().armazem < MAX_ARMAZEM ? botao('armazem', 'armazem', custoArmazem(), '+2 horas') : '<span class="premio">Máximo</span>') + '</div></div>';
  };

  vila.premios = function () {
    const e = BL.estado;
    const total = nivelTotal(), prontos = marcosProntos();
    const proximo = prontos[0] || MARCOS.find(([n]) => !v().marcos[n]);
    const marco = !proximo ? '<p class="sub">Todos os marcos foram conquistados.</p>'
      : '<div class="missao"><span class="icone">🏗️</span><div class="missao-meio"><strong>Alcance ' + proximo[0] + ' níveis na vila</strong>' +
        '<div class="barra amarela"><div class="barra-cheia" style="width:' + Math.min(100, 100 * total / proximo[0]) + '%"></div><em>' + Math.min(total, proximo[0]) + ' / ' + proximo[0] + '</em></div></div>' +
        (prontos.length ? '<button type="button" class="botao pequeno" data-vila="marco" data-id="' + proximo[0] + '">+' + proximo[1] + ' 🪙</button>' : '<span class="premio">' + proximo[1] + ' 🪙</span>') + '</div>';

    const p = v().presente;
    const seguinte = p.data === BL.somarDias(BL.dia(), -1) ? p.dias + 1 : presenteDisponivel() ? 1 : p.dias;
    const presente = '<div class="presente-semana">' + PRESENTES.map((premio, i) => {
      const posicao = (Math.max(1, seguinte) - 1) % 7;
      const recebido = i < posicao || (i === posicao && !presenteDisponivel());
      return '<div class="' + (recebido ? 'recebido' : i === posicao ? 'hoje' : '') + '"><span>' + (recebido ? '✓' : i === 6 ? '👑' : '🎁') + '</span><small>' + premio + ' 🪙</small></div>';
    }).join('') + '</div>' + (presenteDisponivel()
      ? '<button type="button" class="botao largo" data-vila="presente">Receber o presente de hoje</button>'
      : '<p class="sub centro">Presente recebido. Volte amanhã para manter a sequência.</p>');

    return '<h2>Presente diário</h2><div class="cartao">' + presente + '</div>' +
      '<h2>Marcos da vila</h2><div class="cartao">' + marco + '</div>';
  };

  /* Atualiza os números a cada segundo, sem redesenhar a tela. */
  vila.atualizar = function () {
    const alvo = (nome) => document.querySelector('[data-vivo="' + nome + '"]');
    if (!alvo('colher')) return;
    const agora = Date.now(), total = aColher(agora), cheio = ocupacao(agora);
    alvo('folhas').textContent = '🍃 ' + formatar(v().folhas);
    alvo('armazem').style.width = (100 * cheio) + '%';
    alvo('tempo').textContent = cheio >= 1 ? 'Armazém cheio: colha para voltar a produzir.'
      : 'Armazém cheio em ' + duracao(capacidadeMs() * (1 - cheio));
    alvo('colher').textContent = 'Colher 🍃 ' + formatar(total);
    alvo('colher').disabled = total < 1;
    const resta = v().impulsoAte - agora;
    alvo('impulso').textContent = resta > 0 ? '⚡ Produção em dobro por mais ' + duracao(resta) : 'Vença um bot na Arena para dobrar a produção.';
    alvo('impulso').classList.toggle('ativo', resta > 0);
    const toques = MAX_TOQUES - BL.estado.diario.toques;
    alvo('toques').textContent = toques > 0 ? 'Toque na Capi para colher mais (' + toques + ' toques hoje)' : 'A Capi precisa descansar. Volte amanhã.';
    document.querySelectorAll('[data-custo]').forEach((b) => { b.disabled = v().folhas < Number(b.dataset.custo); });
  };

  let salvarDepois = null;
  function tocar(botao) {
    if (BL.estado.diario.toques >= MAX_TOQUES) return;
    const ganho = Math.max(1, Math.round(porHora() / 600));
    BL.estado.diario.toques++;
    v().folhas += ganho;
    v().mexido = Date.now();
    BL.som('toque');
    const sobe = BL.el('<span class="sobe" aria-hidden="true">+' + formatar(ganho) + ' 🍃</span>');
    sobe.style.left = (30 + Math.random() * 40) + '%';
    botao.appendChild(sobe);
    setTimeout(() => sobe.remove(), 800);
    vila.atualizar();
    /* Os toques são salvos em conjunto, para não sincronizar a cada um. */
    clearTimeout(salvarDepois);
    salvarDepois = setTimeout(() => BL.salvar(), 1200);
  }

  document.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-vila]');
    if (!b || b.disabled) return;
    const acao = b.dataset.vila, id = b.dataset.id;
    if (acao === 'tocar') { tocar(b); return; }
    if (acao === 'colher') {
      const ganho = colher();
      BL.som('certo');
      BL.aviso('Colheita: +' + formatar(ganho) + ' folhas.');
    } else if (acao === 'construir') {
      const p = predio(id), custo = p && custoDe(p);
      if (!p || obraDe(id) || v().folhas < custo || (!nivel(id) && !liberado(p))) return;
      const comprados = Number(v().predios[id]) || 0;
      iniciarObra(id, comprados + 1, custo, tempoDeObra(comprados));
      BL.som('certo');
    } else if (acao === 'armazem') {
      const custo = custoArmazem();
      if (v().armazem >= MAX_ARMAZEM || obraDe('armazem') || v().folhas < custo) return;
      iniciarObra('armazem', v().armazem + 1, custo, tempoDeObra(v().armazem + 2));
      BL.som('certo');
    } else if (acao === 'marco') {
      const marco = marcosProntos().find(([n]) => String(n) === id);
      if (!marco) return;
      v().marcos[marco[0]] = true;
      v().mexido = Date.now();
      BL.estado.moedas += marco[1];
      BL.som('vitoria');
      BL.confete();
    } else if (acao === 'presente') {
      if (!presenteDisponivel()) return;
      const p = v().presente;
      p.dias = p.data === BL.somarDias(BL.dia(), -1) ? p.dias + 1 : 1;
      p.data = BL.dia();
      const moedas = PRESENTES[(p.dias - 1) % 7];
      BL.estado.moedas += moedas;
      const folhas = vila.bonus(30);
      BL.som('vitoria');
      BL.salvar();
      BL.desenhar();
      BL.dialogo({ titulo: 'Presente do dia ' + p.dias, texto: 'Você recebeu ' + moedas + ' moedas e ' + formatar(folhas) + ' folhas.', conteudo: '<div class="chama">🎁</div>', botoes: [{ rotulo: 'Continuar', valor: true }] });
      return;
    }
    BL.salvar();
    BL.desenhar();
  });

  setInterval(() => { if (BL.estado && !document.hidden) vila.atualizar(); }, 1000);
})();
