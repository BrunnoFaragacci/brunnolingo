/* Duelo de um contra um: captura (escolha do animal e dos golpes, luta e resultado) e combate livre do
   campo de treino. As regras ficam em duelo-regras.js e batalha-regras.js; os efeitos, em duelo-efeitos.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const B = window.Batalha;
  const D = window.Duelo;
  const T = window.Treino;
  const S = BL.sprites;
  const G = D.GOLPES_ESPECIAIS;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  /* Ampliação das figuras em relação ao campo de batalha das fazendas. */
  const ESCALA = 2;
  const CONTAGEM = 1.6;
  const SVG = 'http://www.w3.org/2000/svg';
  /* Cor dos riscos de lançamento, cor dos números de dano e som de cada golpe. */
  const ESTILO = {
    agua: ['125,211,252', '#7dd3fc', 'jato'], clones: ['196,181,253', '#c4b5fd', 'clone'], fogo: ['253,186,116', '#fdba74', 'fogo'],
    gelo: ['207,250,254', '#a5f3fc', 'gelo'], pedras: ['253,230,138', '#fcd34d', 'pedras'], investida: ['241,245,249', '#e2e8f0', 'desvio'],
    descarga: ['254,240,138', '#fde047', 'raio'], raio: ['254,240,138', '#fde047', 'raio'], rolamento: ['253,215,170', '#fdba74', 'terra'],
    redemoinho: ['186,236,255', '#7dd3fc', 'jato'], escavar: ['214,178,120', '#fcd34d', 'terra'], lancachamas: ['253,186,116', '#fb923c', 'fogo'],
    salto: ['220,252,231', '#86efac', 'desvio'], turbilhao: ['253,186,116', '#fb923c', 'vento'], orbes: ['233,213,255', '#d8b4fe', 'orbe'],
    drenar: ['254,205,211', '#fda4af', 'dreno'], esfera: ['196,181,253', '#c4b5fd', 'mente'], psiquico: ['251,207,232', '#f9a8d4', 'mente'],
    telecinese: ['245,208,254', '#f0abfc', 'mente'], tempestade: ['231,229,228', '#e7e5e4', 'vento'], evolucao: ['254,240,138', '#fde047', 'evolucao']
  };
  /* Nomes femininos, para dizer "dupla" ou "duplo" quando as cópias repetem o golpe. */
  const FEMININOS = ['fogo', 'gelo', 'pedras', 'descarga', 'escavar', 'orbes', 'esfera', 'telecinese', 'tempestade'];
  /* Golpes que arremessam o alvo. */
  const ARREMESSAM = ['pedras', 'salto', 'escavar', 'tempestade'];
  const forma = (tipo) => G[tipo].forma;
  const suave = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

  let duelo = null;
  const num = (n) => BL.vila.formatar(Math.floor(n));

  /* ---------- Cenário ---------- */
  function cenario() {
    const enfeites = [['arvore', 105, 62, 178], ['pinheiro', 96, 178, 150], ['flor', 38, 262, 170], ['pinheiro', 80, 352, 138], ['arvore', 88, 612, 140], ['flor', 34, 690, 166], ['pinheiro', 100, 786, 154],
      ['arvore', 112, 900, 186], ['flor', 36, 40, 532], ['flor', 30, 924, 540]];
    const tufos = Array.from({ length: 46 }, (_, i) => {
      const x = 24 + (i * 193) % 915, y = 175 + (i * 89) % 370;
      return '<path d="M' + x + ' ' + y + 'l4 -9 3 9 4 -7 2 7"/>';
    }).join('');
    return '<svg class="du-fundo" viewBox="0 0 960 560" aria-hidden="true"><defs>' +
      '<linearGradient id="du-grama" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b9a34"/><stop offset=".35" stop-color="#85c647"/><stop offset="1" stop-color="#6fb23a"/></linearGradient>' +
      '<radialGradient id="du-areia"><stop offset="0" stop-color="#f1dba6"/><stop offset="1" stop-color="#d9b872"/></radialGradient></defs>' +
      '<rect width="960" height="560" fill="url(#du-grama)"/>' +
      '<ellipse cx="480" cy="372" rx="446" ry="180" fill="#5f9d33"/><ellipse cx="480" cy="366" rx="434" ry="172" fill="url(#du-areia)"/>' +
      '<g fill="none" stroke="#fff6d8" stroke-width="5" opacity=".75"><ellipse cx="480" cy="366" rx="392" ry="148"/><ellipse cx="480" cy="366" rx="94" ry="36"/><path d="M480 218V514"/></g>' +
      '<g fill="none" stroke="#4f8a2a" stroke-width="2.5" stroke-linecap="round" opacity=".55">' + tufos + '</g>' +
      enfeites.map(([id, escala, x, y]) => S.figura(id, escala, x, y)).join('') + '</svg>';
  }

  /* ---------- Escolha do animal e dos golpes ---------- */
  const meus = () => Object.keys(D.LUTADORES).filter((id) => F.temBicho(BL.estado, id));
  const nivelDe = (id) => F.nivelDoItem(BL.estado.fazenda.bichos[id]);
  const sabidosDe = (id) => T.conhecidos(BL.estado.fazenda.bichos[id]);
  const golpesDe = (id) => D.validarGolpes(BL.estado.fazenda.bichos[id].g, sabidosDe(id));

  function escolha() {
    const { selvagem, animal, golpes } = duelo, cheio = golpes.length >= 3, sabidos = sabidosDe(animal), faltam = Object.keys(G).length - sabidos.length;
    return '<div class="du-escolha"><div class="du-adversario">' + S.personagem(selvagem, 1, 'surge') + '<span>Adversário</span></div>' +
      '<h3>1. Escolha o seu animal</h3><div class="du-opcoes">' +
      meus().map((id) => {
        const n = nivelDe(id), a = D.atributos(id, n);
        return '<button type="button" class="cartela" data-duelo="animal" data-id="' + id + '" aria-pressed="' + (id === animal) + '">' + S.personagem(id, n) + '<b>' + F.PERSONAGENS[id].nome + '</b><small>nível ' + n +
          '<br>❤️ ' + a.vida + ' · ⚔️ ' + Math.round(a.golpe) + '</small></button>';
      }).join('') + '</div>' +
      '<h3>2. Escolha três golpes especiais (' + golpes.length + ' de 3)</h3><div class="du-golpes">' +
      sabidos.map((id) => {
        const g = G[id], n = golpes.indexOf(id);
        return '<button type="button" class="du-carta" data-duelo="golpe" data-id="' + id + '" data-golpe="' + id + '" aria-pressed="' + (n >= 0) + '"' + (n < 0 && cheio ? ' disabled' : '') + '>' +
          (n >= 0 ? '<i>' + (n + 1) + '</i>' : '') + '<span>' + g.icone + '</span><b>' + g.nome + '</b><em lang="en">' + g.ingles + '</em><small>' + g.resumo + '</small><u>⚡ ' + g.custo + '</u></button>';
      }).join('') + '</div>' +
      '<p class="sub">' + (cheio ? 'Para trocar um golpe, toque primeiro em um dos escolhidos.' : 'Toque nos golpes que deseja levar para a luta.') + '</p>' +
      (faltam ? '<p class="sub">Aprenda outros ' + faltam + ' golpes no Campo de treino.</p>' : '') +
      '<p class="du-combos"><b>Combinações:</b> 👥 e depois um ataque · 💧 ou 🌊 e depois ❄️, ⚡ ou 🔆 · ❄️ e depois 🪨, 🔥, ♨️, 🦘 ou 🛞 · 🌪️, 🔮 ou ✋ e depois 🌀, ☄️ ou 🟣</p>' +
      '<button type="button" class="botao du-lutar" data-duelo="lutar"' + (golpes.length < 3 ? ' disabled' : '') + '>Lutar</button>' +
      '<p class="sub">O duelo é de um contra um. A chance só é gasta quando a luta começar.</p></div>';
  }

  function mostrarEscolha() {
    const corpoDaTela = duelo.tela.querySelector('.du-corpo'), foco = document.activeElement;
    const marcado = foco && corpoDaTela.contains(foco) ? '[data-duelo="' + foco.dataset.duelo + '"]' + (foco.dataset.id ? '[data-id="' + foco.dataset.id + '"]' : '') : '';
    corpoDaTela.innerHTML = escolha();
    if (marcado) { const el = corpoDaTela.querySelector(marcado); if (el && !el.disabled) el.focus({ preventScroll: true }); }
  }

  function escolherAnimal(id) {
    if (!F.temBicho(BL.estado, id)) return;
    duelo.animal = id;
    duelo.golpes = golpesDe(id);
    mostrarEscolha();
    BL.falar(F.PERSONAGENS[id].palavra);
  }

  function marcarGolpe(id) {
    const { golpes } = duelo, n = golpes.indexOf(id);
    if (n >= 0) golpes.splice(n, 1);
    else if (golpes.length < 3) { golpes.push(id); BL.falar(G[id].ingles); }
    mostrarEscolha();
  }

  /* ---------- Tela ---------- */
  function placar(i, id, nivel, livre) {
    const nome = id === 'boneco' ? 'Boneco de treino' : F.PERSONAGENS[id].nome + (i && !livre ? ' selvagem' : '');
    return '<div class="du-lado' + (i ? ' ele' : '') + '" data-lado="' + i + '"><strong>' + nome + (id === 'boneco' ? '' : ' <small>nível ' + nivel + '</small>') + '</strong>' +
      '<span class="du-barra vida" role="img"><i></i></span><span class="du-barra energia" aria-hidden="true"><i></i></span><span class="du-estados"></span></div>';
  }

  function criarTela(rotulo, titulo, sub) {
    const tela = BL.el('<div class="batalha-tela duelo" role="dialog" aria-modal="true" aria-label="' + rotulo + '"><div class="bt-caixa">' +
      '<header><button type="button" class="bt-fechar" data-duelo="sair" aria-label="Encerrar">✕</button><div><strong></strong><small></small></div></header>' +
      '<div class="du-corpo"></div></div></div>');
    tela.querySelector('header strong').textContent = titulo;
    tela.querySelector('header small').textContent = sub;
    document.body.appendChild(tela);
    document.body.classList.add('em-sessao');
    return tela;
  }

  function abrir(selvagem, hoje) {
    const tela = criarTela('Duelo de captura', F.PERSONAGENS[selvagem].nome + ' selvagem', 'Vença-o para capturá-lo.');
    /* Começa com o animal de nível mais alto já selecionado. */
    const animal = meus().sort((a, b) => nivelDe(b) - nivelDe(a))[0];
    duelo = { tela, selvagem, hoje, animal, golpes: golpesDe(animal), d: null };
    mostrarEscolha();
  }

  /* Figura de um lutador no campo. */
  function figuraDe(f) {
    const g = document.createElementNS(SVG, 'g');
    g.setAttribute('class', 'du-lutador bt-' + f.id + ((window.ANIMACOES || {})[f.id] ? ' bt-video' : ''));
    const desenho = f.id === 'boneco' ? '<g class="bt-figura"><g transform="scale(1.4)">' + BL.treino.boneco() + '</g></g>'
      : '<g transform="translate(0,' + -11 * ESCALA + ') scale(' + ESCALA + ')">' + BL.batalha.figura(f.id, f.nivel) + '</g>';
    g.innerHTML = '<ellipse class="du-sombra" cx="0" cy="0" rx="' + alturaDe(f) * 0.75 + '" ry="13"/><g class="du-pose">' + desenho + '</g>';
    return g;
  }

  const botaoDeGolpe = (id, k) => '<button type="button" class="du-botao golpe" data-duelo="especial" data-golpe="' + id + '" disabled><i></i><b hidden>Combo</b>' +
    '<span>' + G[id].icone + ' ' + G[id].nome + '</span><small>⚡ ' + G[id].custo + '<kbd> · tecla ' + (k + 1) + '</kbd></small></button>';
  const botaoCurto = (id) => '<button type="button" class="du-botao golpe curto" data-duelo="especial" data-golpe="' + id + '" title="' + G[id].resumo + '" disabled><i></i><b hidden>Combo</b>' +
    '<span>' + G[id].icone + '</span><small>' + G[id].nome + '</small></button>';
  const ESQUIVA = '<button type="button" class="du-botao esquiva" data-duelo="desviar"><i></i><span>💨 Desviar</span><small>salto<kbd> · D ou Espaço</kbd></small></button>';

  function comandos(d) {
    if (!d.treino) {
      return '<div class="du-comandos">' + d.lutadores[0].golpes.map(botaoDeGolpe).join('') + ESQUIVA + '</div>' +
        '<p class="bt-dica">Os animais lutam sozinhos. Use os golpes quando houver energia, combine-os e desvie quando surgir o aviso vermelho. O rival traz ' +
        d.lutadores[1].golpes.map((g) => G[g].icone).join(' ') + '.</p>';
    }
    const rival = (id, nome) => '<button type="button" class="botao pequeno ' + (d.treino === id ? 'azul' : 'contorno') + '" data-duelo="rival" data-id="' + id + '" aria-pressed="' + (d.treino === id) + '">' + nome + '</button>';
    return '<div class="du-livre"><div class="du-rivais"><span>Adversário:</span>' + rival('boneco', '🎯 Boneco') + rival('animal', '🐾 Animal que reage') + '</div>' + ESQUIVA + '</div>' +
      '<div class="du-paleta">' + d.lutadores[0].golpes.map(botaoCurto).join('') + '</div>' +
      '<p class="bt-dica">Toque em um golpe para usá-lo. Contra o animal que reage, desvie quando surgir o aviso vermelho.</p>';
  }

  function montar(d) {
    const tela = duelo.tela, [eu, ele] = d.lutadores;
    tela.querySelector('.du-corpo').innerHTML =
      '<div class="du-placar">' + placar(0, eu.id, eu.nivel, d.treino) + '<span class="du-relogio"></span>' + placar(1, ele.id, ele.nivel, d.treino) + '</div>' +
      '<div class="du-palco"><div class="du-tremor">' + cenario() + '<canvas class="du-chao"></canvas><svg class="du-figuras" viewBox="0 0 960 560" role="img" aria-label="Arena do duelo"></svg><canvas class="du-frente"></canvas></div>' +
      '<div class="du-grito" aria-live="polite"></div></div>' + comandos(d);
    const camada = tela.querySelector('.du-figuras');
    const figuras = d.lutadores.map((f) => { const g = figuraDe(f); camada.appendChild(g); return g; });
    Object.assign(duelo, {
      d, figuras, camada, copias: new Map(), contagem: d.treino ? 0.3 : CONTAGEM, acumulado: 0, tempo: 0, antes: performance.now(), depois: 0, ameaca: false, grito: 0, tom: '',
      efeitos: BL.efeitosDoDuelo(tela.querySelector('.du-chao'), tela.querySelector('.du-frente'), () => calmo.matches),
      olhar: [1, -1], soma: [{ v: 0, t: -9 }, { v: 0, t: -9 }], golpeado: ['', ''], gelado: [false, false], acertos: [false, false], caiu: false
    });
  }

  /* ---------- Combate livre ---------- */
  function recomecar() {
    cancelAnimationFrame(duelo.pedido);
    const id = duelo.animal, nivel = nivelDe(id), rivais = Object.keys(D.LUTADORES).filter((r) => r !== id);
    montar(D.criar(id, nivel, rivais[Math.floor(Math.random() * rivais.length)], nivel, Math.random, [], duelo.treino));
    gritar('Practice!', 'Treine!', 0.8);
    desenhar(0);
    duelo.pedido = requestAnimationFrame(quadro);
  }

  /* aoSair: chamado quando o combate livre é encerrado. */
  function treinar(id, aoSair) {
    if (duelo || !F.temBicho(BL.estado, id)) return;
    const tela = criarTela('Combate livre', 'Combate livre', 'Todos os golpes liberados e energia sem fim. Nada é gasto.');
    tela.classList.add('livre');
    duelo = { tela, animal: id, treino: 'boneco', aoSair, d: null };
    recomecar();
    BL.falar(F.PERSONAGENS[id].palavra);
  }

  function lutar() {
    if (!duelo || duelo.d || duelo.golpes.length !== 3 || !F.temBicho(BL.estado, duelo.animal)) return;
    const id = duelo.animal, golpes = duelo.golpes.slice();
    if (!B.gastarChance(BL.estado, duelo.hoje, Date.now())) { fechar(); return; }
    /* A escolha fica guardada para o próximo duelo deste animal. */
    BL.estado.fazenda.bichos[id].g = golpes;
    BL.salvar();
    const niveis = meus().map(nivelDe), media = niveis.reduce((t, n) => t + n, 0) / niveis.length;
    const d = D.criar(id, nivelDe(id), duelo.selvagem, media, Math.random, golpes);
    montar(d);
    duelo.tela.scrollTop = 0;
    gritar('Ready?', 'Preparado?', CONTAGEM - 0.5);
    BL.falar(F.PERSONAGENS[id].palavra);
    desenhar(0);
    duelo.pedido = requestAnimationFrame(quadro);
  }

  /* O anúncio de uma combinação não é encoberto por comentários comuns. */
  function gritar(ingles, portugues, duracao = 1.1, tom = '') {
    if (duelo.grito > 0.25 && duelo.tom === 'combo' && !tom) return;
    const el = duelo.tela.querySelector('.du-grito');
    el.innerHTML = '<p class="' + tom + '"><b lang="en">' + ingles + '</b><small>' + portugues + '</small></p>';
    duelo.grito = duracao;
    duelo.tom = tom;
  }

  /* ---------- Geometria na tela ---------- */
  const alturaDe = (f) => (f.id === 'boneco' ? 72 : BL.batalha.ALTURA[f.id]);
  /* Altura do centro do corpo em relação aos pés. */
  const alturaDoCorpo = (f) => (alturaDe(f) * 0.5 + (f.voa ? 25 : 0)) * ESCALA;
  /* Quanto o animal está acima do chão: saltando, preso em uma esfera ou erguido pela mente. */
  function elevacao(f) {
    const m = f.manobra;
    if (m && m.tipo === 'salto') return Math.sin(Math.PI * Math.min(1, m.t / G.salto.percurso)) * 250;
    if (f.estado !== 'preso') return 0;
    if (f.preso === 'mao') return 150 * suave(f.t / 0.7);
    return f.preso === 'esfera' ? 80 * suave(f.t / 0.5) + (calmo.matches ? 0 : Math.sin(f.t * 4) * 7) : 0;
  }
  const corpo = (f) => ({ x: f.x, y: f.y - alturaDoCorpo(f) - elevacao(f) });
  /* Corpo de quem lança um golpe: o próprio animal ou uma cópia. */
  const vulto = (dono, p) => ({ id: dono.id, voa: dono.voa, x: p.x, y: p.y });
  function direcao(de, para) {
    const dx = para.x - de.x, dy = para.y - de.y, n = Math.hypot(dx, dy) || 1;
    return { x: dx / n, y: dy / n, n };
  }
  /* Pontos de onde a água sai: um acima e outro abaixo da frente do animal. */
  function bocas(f, mira) {
    const o = corpo(f), u = direcao(f, mira);
    return [-1, 1].map((s) => ({ x: o.x + u.x * 52 - u.y * 40 * s, y: o.y + u.y * 28 + u.x * 40 * s - 8 }));
  }
  /* Onde a energia se acumula, conforme o golpe. */
  function pontosDaCarga(f, golpe) {
    const o = corpo(f), u = direcao(f, f.mira);
    if (golpe === 'agua') return bocas(f, f.mira);
    if (['fogo', 'lancachamas', 'raio', 'psiquico'].includes(golpe)) return [{ x: o.x + u.x * 80, y: o.y + u.y * 40 - 10 }];
    if (golpe === 'gelo') return [{ x: f.x + u.x * 75, y: f.y + u.y * 35 - 18 }];
    if (['pedras', 'escavar', 'rolamento', 'salto'].includes(golpe)) return [{ x: f.x - 68, y: f.y - 6 }, { x: f.x + 68, y: f.y - 6 }];
    if (['tempestade', 'telecinese', 'esfera', 'orbes'].includes(golpe)) return [{ x: o.x, y: o.y - 105 }];
    return [{ x: o.x - 75, y: o.y }, { x: o.x + 75, y: o.y }];
  }
  const prolongar = (de, ate, mais) => { const u = direcao(de, ate); return { x: de.x + u.x * (u.n + mais), y: de.y + u.y * (u.n + mais) }; };

  /* ---------- Acontecimentos ---------- */
  function consumir() {
    const { d, efeitos } = duelo;
    d.eventos.splice(0).forEach((e) => {
      const i = e.de !== undefined ? e.de : e.em, f = d.lutadores[i];
      if (e.tipo === 'carga') {
        BL.som('carga');
        if (e.de && forma(e.golpe) !== 'apoio') gritar('Watch out!', 'Cuidado: ' + G[e.golpe].nome.toLowerCase() + '!', 0.9, 'perigo');
      } else if (e.tipo === 'trava' && e.de) {
        duelo.ameaca = true;
        gritar('Dodge!', 'Desvie!', 0.8, 'perigo');
      } else if (e.tipo === 'lancar') {
        duelo.acertos[e.de] = false;
        const o = corpo(f);
        BL.som(ESTILO[e.golpe][2]);
        efeitos.linhas(o.x, o.y, ESTILO[e.golpe][0]);
        efeitos.tremer(7);
        if (['pedras', 'escavar', 'salto', 'rolamento'].includes(e.golpe)) efeitos.vapor(f.x, f.y, 6, 50, '214,190,150');
        if (e.de) return;
        const g = G[e.golpe];
        if (e.copias) {
          const ingles = (e.copias > 1 ? 'Triple ' : 'Double ') + g.ingles.toLowerCase() + '!';
          const vezes = (e.copias > 1 ? 'tripl' : 'dupl') + (FEMININOS.includes(e.golpe) ? 'a' : 'o');
          gritar(ingles, g.nome + ' ' + vezes + '!', 1.4, 'combo');
          BL.falar(ingles);
        } else { gritar(g.ingles + '!', g.nome + '!', 0.9); BL.falar(g.ingles + '!'); }
      } else if (e.tipo === 'clones') {
        [0, -D.CLONES.afastamento, D.CLONES.afastamento].forEach((dy) => efeitos.fumaca(f.x, f.y + dy));
        BL.som('clone');
        gritar(e.de ? 'Which one is real?' : 'Shadow clones!', e.de ? 'Qual é o verdadeiro?' : 'Clones!', 1, e.de ? 'perigo' : '');
        if (!e.de) BL.falar('Shadow clones!');
      } else if (e.tipo === 'evoluiu') {
        const o = corpo(f);
        efeitos.transformar(o.x, o.y);
        BL.som('evolucao');
        gritar(e.de ? 'It is evolving!' : 'Evolution!', e.de ? 'Ele está se transformando!' : 'Transformação!', 1.1, e.de ? 'perigo' : '');
        if (!e.de) BL.falar('Evolution!');
      } else if (e.tipo === 'sumiu') {
        efeitos.fumaca(e.x, e.y);
        BL.som('clone');
      } else if (e.tipo === 'contato') {
        const o = corpo(f);
        duelo.golpeado[e.em] = e.golpe;
        duelo.acertos[1 - e.em] = true;
        efeitos.impacto(e.golpe, o.x, o.y, f);
        BL.som(e.golpe === 'orbes' ? 'orbe' : 'impacto');
        BL.vibrar(60);
      } else if (e.tipo === 'combo') {
        const c = D.COMBOS[e.golpe], alvo = corpo(d.lutadores[1 - e.de]);
        efeitos.anel(alvo.x, alvo.y, 190, '253,224,71', 0.6);
        efeitos.piscar(0.7);
        efeitos.tremer(18);
        /* Em golpes repetidos, como os orbes, o anúncio não se acumula. */
        if (duelo.tom === 'combo' && duelo.grito > 1) return;
        BL.som('combo');
        gritar(c.nome, c.pt, 1.5, 'combo');
        if (!e.de) BL.falar(c.nome);
      } else if (e.tipo === 'choque') {
        efeitos.piscar(0.5);
        BL.som('choque');
        gritar('Beam clash!', 'Choque de jatos!', 1.2, 'combo');
        BL.falar('Beam clash!');
      } else if (e.tipo === 'rompeu') {
        const o = corpo(d.lutadores[e.em]);
        duelo.golpeado[e.em] = e.golpe;
        duelo.acertos[e.de] = true;
        efeitos.impacto(e.golpe, o.x, o.y, d.lutadores[e.em]);
        efeitos.anel(o.x, o.y, 230, '255,255,255', 0.6);
        efeitos.vapor(o.x, o.y, 16, 90);
        efeitos.piscar(0.8);
        efeitos.tremer(22);
        BL.som('explosao');
      } else if (e.tipo === 'explosao') {
        efeitos.explosao(e.x, e.y);
        BL.som('explosao');
      } else if (e.tipo === 'erupcao') {
        if (e.golpe === 'pedras') { efeitos.estouroDePedras(e.x, e.y); BL.som('explosao'); }
        else if (e.golpe === 'tempestade') {
          [-90, 0, 90].forEach((dx) => efeitos.estouroDePedras(e.x + dx, e.y));
          efeitos.piscar(0.9);
          efeitos.tremer(26);
          BL.som('queda');
        } else efeitos.anel(e.x, e.y, G[e.golpe].raio * 1.3, ESTILO[e.golpe][0], 0.5);
      } else if (e.tipo === 'queda') {
        efeitos.estouroDePedras(e.x, e.y);
        if (e.golpe === 'salto') efeitos.anel(e.x, e.y, 200, '255,255,255', 0.55);
        BL.som('queda');
      } else if (e.tipo === 'reposto') {
        const o = corpo(f);
        efeitos.anel(o.x, o.y, 120, '134,239,172', 0.6);
      } else if (e.tipo === 'secou') {
        const alvo = d.lutadores[1 - e.de];
        if (e.golpe === 'agua') {
          const o = corpo(alvo);
          if (e.acertou) { efeitos.vapor(o.x, o.y, 8); efeitos.gotas(o.x, o.y, 14, 360); } else efeitos.marca('poca', e.x, e.y);
        }
        if (e.golpe === 'lancachamas') efeitos.marca('queimado', e.x, e.y);
        if (e.copia || e.mudo || e.golpe === 'fogo' || duelo.acertos[e.de]) return;
        if (e.de) { duelo.ameaca = false; gritar('Great!', 'Ótimo!', 0.8); }
        else gritar('Missed!', 'Errou!', 0.8, 'perigo');
      } else if (e.tipo === 'desvio') {
        const { de, para } = f.desvio, u = direcao(de, para);
        efeitos.rastro(de.x, de.y - alturaDoCorpo(f), u.x * 520, u.y * 520);
        efeitos.vapor(de.x, de.y, 3, 20);
        BL.som('desvio');
      } else if (e.tipo === 'dano') {
        const o = corpo(f);
        if (e.especial) {
          /* Os danos especiais próximos no tempo são somados em um só número. */
          const soma = duelo.soma[e.em], golpe = duelo.golpeado[e.em];
          if (duelo.tempo - soma.t > 0.7) soma.v = 0;
          soma.v += e.valor;
          soma.t = duelo.tempo;
          efeitos.numero(o.x, o.y - 52, '-' + soma.v, true, 'especial' + e.em, golpe && ESTILO[golpe][1]);
          if (golpe === 'agua') efeitos.gotas(o.x, o.y, 8, 300);
          efeitos.tremer(6);
        } else {
          efeitos.numero(o.x, o.y - 40, '-' + e.valor);
          efeitos.estrela(o.x + duelo.olhar[e.em] * 40, o.y);
          efeitos.tremer(4);
          BL.som('toque');
        }
      }
    });
  }

  /* ---------- Desenho de cada quadro ---------- */
  /* p: o animal ou a cópia desenhada, que pode estar em um avanço próprio. */
  function quadroDoAnimal(g, f, fase, p) {
    /* Congelado, o animal permanece no mesmo quadro. */
    if (f.estado === 'congelado') return;
    const { tempo } = duelo, video = g.querySelector('[data-anim]'), m = p.manobra;
    const lancando = f.estado === 'lancando' && forma(f.especial) !== 'apoio';
    const rolando = !!m && m.tipo === 'rolamento';
    if (video) {
      const a = window.ANIMACOES[video.dataset.anim];
      const golpe = (k) => a.andar + Math.max(0, Math.min(a.golpe - 1, Math.floor(k * a.golpe)));
      let n = 0;
      if (calmo.matches) n = 0;
      else if (f.estado === 'golpe') n = golpe(f.t / D.GOLPE.duracao);
      else if (f.estado === 'carga') n = golpe(0.22 * Math.min(1, f.t / 0.4));
      else if (lancando && !rolando) n = golpe(0.55);
      else if (f.estado !== 'atingido' && (f.andando || f.voa || rolando || f.estado === 'desvio')) n = Math.floor((tempo * 1000 * (f.estado === 'desvio' || rolando ? 1.8 : 1) + fase * 410) % a.ciclo / a.ciclo * a.andar);
      video.firstChild.setAttribute('x', -n * a.l);
      return;
    }
    /* Animais com quatro poses: parado, parado em movimento, preparo e bote. */
    const imagem = g.querySelector('.pose image');
    if (!imagem) return;
    let n;
    if (f.estado === 'golpe') n = f.t < 0.12 ? 2 : f.t < 0.36 ? 3 : 0;
    else if (f.estado === 'carga') n = 2;
    else if (lancando || f.estado === 'desvio') n = 3;
    else n = calmo.matches || f.estado === 'atingido' ? 0 : Math.floor(tempo / (f.andando ? 0.16 : 0.55) + fase) % 2;
    imagem.style.transform = 'translateX(' + -n * g.querySelector('.pose').viewBox.baseVal.width + 'px)';
  }

  /* p: onde desenhar (o próprio animal ou uma cópia, que repete a pose). */
  function desenharAnimal(g, i, p, fase) {
    const { d, olhar, tempo } = duelo, f = d.lutadores[i], m = p.manobra;
    const lado = olhar[i], meio = alturaDoCorpo(f);
    let dx = 0, dy = 0, giro = 0, ex = 1, ey = 1, roda = 0, oculto = false;
    if (m) {
      const k = Math.min(1, m.t / G[m.tipo].percurso), arco = Math.sin(Math.PI * k);
      if (m.tipo === 'investida') { ex = 1.3; ey = 0.82; giro = lado * 9; }
      else if (m.tipo === 'rolamento') { roda = calmo.matches ? 0 : lado * k * 1080; ex = ey = 0.82; }
      else if (m.tipo === 'salto') { dy = -250 * arco; giro = lado * (k * 50 - 15); }
      else { oculto = k > 0.12 && k < 0.95; dy = k <= 0.12 ? k / 0.12 * 34 : 0; ey = k <= 0.12 ? 1 - k * 3 : 1; }
    } else if (f.estado === 'golpe') {
      const k = Math.sin(Math.PI * Math.min(1, f.t / D.GOLPE.duracao));
      dx = lado * 46 * k; dy = -14 * k; giro = lado * 7 * k;
    } else if (f.estado === 'carga') {
      const k = Math.min(1, f.t / G[f.especial].carga);
      dx = -lado * 14 * k + (calmo.matches ? 0 : Math.sin(tempo * 70) * 3 * k); ex = 1 + 0.08 * k; ey = 1 - 0.08 * k;
    } else if (f.estado === 'lancando') {
      const k = Math.sin(Math.PI * Math.min(1, f.t / f.dura)), tipo = forma(f.especial);
      if (tipo === 'jato') { dx = -lado * 24 + (calmo.matches ? 0 : Math.sin(tempo * 80) * 3); giro = -lado * 6; }
      else if (['bola', 'dreno', 'orbes'].includes(tipo)) { dx = lado * 24 * k; giro = lado * 9 * k; }
      /* Gelo e pedras: o animal salta e golpeia o chão. */
      else if (tipo === 'trilha' || f.especial === 'pedras') { dy = -36 * k; giro = lado * 10 * k; ex = 1 + 0.05 * k; }
      else if (tipo === 'area') { dy = -24 * k; ey = 1 + 0.1 * k; giro = -lado * 8 * k; }
      /* Redemoinho: o animal gira; descarga: treme. */
      else if (f.especial === 'redemoinho') { ex = calmo.matches ? 1 : Math.cos(f.t * 22); dy = -20 * k; }
      else if (f.especial === 'descarga') { dx = calmo.matches ? 0 : Math.sin(tempo * 90) * 6; ex = ey = 1 + 0.1 * k; }
    } else if (f.estado === 'preso') {
      dy = -elevacao(f);
      if (!calmo.matches) { giro = Math.sin(tempo * (f.preso === 'giro' ? 20 : 8)) * (f.preso === 'mao' ? 20 : 12); dx = Math.sin(tempo * 31) * 3; }
    } else if (f.estado === 'atingido') {
      dx = calmo.matches ? 0 : Math.sin(tempo * 65) * (f.feridas.length ? 8 : 3); giro = -lado * (f.feridas.length ? 15 : 6);
      if (ARREMESSAM.includes(duelo.golpeado[i])) { const k = Math.sin(Math.PI * Math.min(1, f.t / 0.65)); dy = -95 * k; giro = -lado * 28 * k; }
      else if (duelo.golpeado[i] === 'telecinese') { dy = -150 * Math.max(0, 1 - f.t / 0.12); giro = -lado * 30 * Math.max(0, 1 - f.t / 0.5); }
    } else if (f.estado === 'desvio') {
      const k = Math.sin(Math.PI * Math.min(1, f.t / D.DESVIO.duracao));
      dy = -44 * k; ex = 1 - 0.1 * k; ey = 1 + 0.1 * k;
    }
    if (f.evoluido > 0) {
      const cresce = 1 + 0.3 * Math.min(1, (G.evolucao.efeito - f.evoluido) / 0.4, f.evoluido / 0.4);
      ex *= cresce; ey *= cresce;
    }
    if (f.vida <= 0) {
      const k = Math.min(1, duelo.depois / 0.5);
      dx = 0; dy = 4 * k; giro = -lado * 24 * k; ex = 1 + 0.12 * k; ey = 1 - 0.32 * k;
    }
    g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')');
    const pose = g.querySelector('.du-pose');
    pose.setAttribute('transform', 'translate(' + dx.toFixed(1) + ',' + dy.toFixed(1) + ') ' + (roda ? 'rotate(' + roda.toFixed(1) + ',0,' + -meio.toFixed(1) + ') translate(0,' + (-meio * (1 - ey)).toFixed(1) + ') ' : '') +
      'rotate(' + giro.toFixed(1) + ') scale(' + ex.toFixed(3) + ',' + ey.toFixed(3) + ')');
    pose.style.visibility = oculto ? 'hidden' : '';
    const sombra = g.querySelector('.du-sombra');
    sombra.style.visibility = oculto ? 'hidden' : '';
    sombra.setAttribute('transform', 'scale(' + Math.max(0.45, 1 + Math.min(0, dy) / 400).toFixed(2) + ')');
    const virar = g.querySelector('.bt-figura');
    virar.setAttribute('transform', lado < 0 ? 'scale(-1,1)' : '');
    g.classList.toggle('andando', f.andando);
    g.classList.toggle('atingido', f.estado === 'atingido' && (!!f.feridas.length || f.t < 0.2));
    g.classList.toggle('congelado', f.estado === 'congelado');
    g.classList.toggle('preso', f.estado === 'preso' && f.preso !== 'giro');
    g.classList.toggle('evoluido', f.evoluido > 0);
    g.classList.toggle('saltando', f.estado === 'desvio');
    quadroDoAnimal(g, f, fase, p);
  }

  function desenharLutadores() {
    const { d, figuras, copias, olhar, camada } = duelo, vistas = new Set(), ordem = [];
    d.lutadores.forEach((f, i) => {
      const outro = d.lutadores[1 - i];
      const lancado = f.estado === 'lancando' && d.ataques.find((a) => a.de === i && !a.copia);
      const mira = f.manobra ? f.manobra.destino : lancado ? lancado.mira : f.estado === 'carga' && forma(f.especial) !== 'apoio' ? f.mira : outro;
      if (!['desvio', 'congelado', 'preso'].includes(f.estado) && Math.abs(mira.x - f.x) > 12) olhar[i] = mira.x < f.x ? -1 : 1;
      desenharAnimal(figuras[i], i, f, i);
      ordem.push([f.y, figuras[i]]);
      f.clones.forEach((c) => {
        const chave = i + ':' + c.n;
        let g = copias.get(chave);
        if (!g) { g = figuraDe(f); g.classList.add('du-clone'); camada.appendChild(g); copias.set(chave, g); }
        vistas.add(chave);
        desenharAnimal(g, i, c, i + c.n);
        ordem.push([c.y, g]);
      });
    });
    copias.forEach((g, chave) => { if (!vistas.has(chave)) { g.remove(); copias.delete(chave); } });
    /* Quem está mais abaixo no campo fica à frente. */
    const naOrdem = ordem.sort((a, b) => a[0] - b[0]).map((o) => o[1]);
    if (naOrdem.some((g, n) => camada.children[n] !== g)) naOrdem.forEach((g) => camada.appendChild(g));
  }

  /* Ponto à frente do corpo de onde partem os feixes. */
  function saidaDe(f, mira) {
    const o = corpo(f), u = direcao(f, mira);
    return { x: o.x + u.x * 62, y: o.y + u.y * 30 - 6 };
  }
  const entre = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

  /* Dois jatos que se encontram no meio do caminho. */
  function desenharChoque(c) {
    const { d, efeitos, tempo } = duelo, lados = [c.a, c.b].map((a) => d.lutadores[a.de]);
    const pontas = [saidaDe(lados[0], lados[1]), saidaDe(lados[1], lados[0])], meio = entre(pontas[0], pontas[1], D.encontro(c, c.a));
    [c.a, c.b].forEach((a, i) => {
      if (a.tipo === 'raio') efeitos.relampago(pontas[i], meio, 1);
      else if (a.tipo === 'lancachamas') efeitos.torrente(pontas[i], meio, 1, tempo);
      else efeitos.feixe(pontas[i], meio, a.tipo, a.tipo === 'agua' ? 46 : 58, 1, tempo, a.tipo === 'psiquico');
    });
    efeitos.clarear(meio.x, meio.y, c.a.tipo, c.b.tipo, Math.min(1, c.t / 0.5), tempo);
  }

  function desenharAtaque(a) {
    if (a.choque) { if (a === a.choque.a) desenharChoque(a.choque); return; }
    const { d, efeitos, tempo } = duelo, dono = d.lutadores[a.de], alvo = d.lutadores[1 - a.de], g = G[a.tipo];
    const origem = vulto(dono, a.origem), porte = a.copia ? 0.65 : 1;
    /* Aparece em "entra" segundos e some nos últimos "sai". */
    const forca = (entra, sai) => Math.max(0, Math.min(1, a.t / entra, (g.duracao - a.t) / sai));
    if (g.forma === 'jato') {
      const acertou = a.atingidos.includes(alvo), longe = prolongar(a.origem, a.mira, 260);
      const destino = acertou ? corpo(alvo) : { x: longe.x, y: longe.y - alturaDoCorpo(alvo) };
      const saida = a.tipo === 'agua' ? corpo(origem) : saidaDe(origem, a.mira), inteiro = Math.hypot(destino.x - saida.x, destino.y - saida.y) || 1;
      const avanco = acertou ? 1 : Math.min(1, g.velocidade * a.t / inteiro), ponta = entre(saida, destino, avanco);
      if (a.tipo === 'agua') efeitos.jato(bocas(origem, a.mira), destino, avanco, forca(0.08, 0.2), tempo, porte);
      else if (a.tipo === 'raio') efeitos.relampago(saida, destino, forca(0.02, 0.25), porte);
      else if (a.tipo === 'lancachamas') efeitos.torrente(saida, ponta, forca(0.1, 0.25), tempo, porte);
      else efeitos.feixe(saida, ponta, a.tipo, 64 * porte, forca(0.1, 0.2), tempo);
    } else if (g.forma === 'trilha') {
      efeitos.trilha(a.origem, a.mira, D.alcance(a), Math.min(1, (g.duracao - a.t) / 0.3), a.n, porte);
    } else if (g.forma === 'area') desenharArea(a, g, dono, alvo, porte);
    else if (g.forma === 'volta') {
      const raio = g.raio * porte * Math.min(1, a.t / g.abre);
      if (a.tipo === 'redemoinho') efeitos.redemoinho(a.mira.x, a.mira.y, raio, forca(0.08, 0.25), tempo);
      else efeitos.descarga(a.mira.x, a.mira.y - 55, raio, forca(0.05, 0.2), tempo);
    } else if (g.forma === 'corpo') {
      const q = vulto(dono, a.quem), k = a.t / g.percurso;
      if (a.tipo === 'investida') efeitos.feixe(corpo(origem), corpo(q), 'investida', 50 * porte, 0.8, tempo, false);
      else if (a.tipo === 'rolamento') { const o = corpo(q); efeitos.giro(o.x, o.y, 72 * porte, tempo); efeitos.poeira(q.x, q.y); }
      else if (a.tipo === 'escavar') { if (k > 0.08) efeitos.monte(q.x, q.y, tempo); }
      else if (k > 0.55 && Math.random() < 0.4) efeitos.poeira(a.destino.x, a.destino.y);
    } else if (g.forma === 'orbes') {
      if (a.t < 0) {
        /* Antes de partir, as esferas giram em torno de quem as criou. */
        const o = corpo(vulto(dono, a)), angulo = a.ordem * Math.PI * 2 / g.quantos + tempo * 4;
        efeitos.orbe(o.x + Math.cos(angulo) * 88 * porte, o.y - 35 + Math.sin(angulo) * 48 * porte, 13 * porte, tempo);
      } else {
        const sobe = alturaDoCorpo(dono) + (alturaDoCorpo(alvo) - alturaDoCorpo(dono)) * Math.min(1, a.t / 0.25);
        efeitos.orbe(a.x, a.y - sobe, 16 * porte, tempo);
      }
    } else if (g.forma === 'dreno') {
      if (a.ligado) efeitos.laco(corpo(vulto(dono, a.quem)), corpo(alvo), tempo, porte);
    } else if (!a.estourou) {
      const u = direcao(a.origem, a.mira), percorrido = D.alcance(a), k = Math.min(1, percorrido / u.n);
      const altura = alturaDoCorpo(origem) * (1 - k) + alturaDoCorpo(alvo) * k;
      efeitos.bola(a.origem.x + u.x * percorrido, a.origem.y + u.y * percorrido - altura, 24 * porte, tempo, a.mira.x - a.origem.x, a.mira.y - alturaDoCorpo(alvo) - (a.origem.y - alturaDoCorpo(origem)));
    } else {
      const idade = a.t - a.estourouEm;
      efeitos.chamas(a.mira.x, a.mira.y, D.CHAMAS.raio * 0.9 * porte, Math.min(1, idade / 0.15, (D.CHAMAS.duracao - idade) / 0.5), tempo, a.n);
    }
  }

  /* Golpes que acontecem sobre um ponto do campo. */
  function desenharArea(a, g, dono, alvo, porte) {
    const { efeitos, tempo } = duelo;
    const idade = a.estourou ? a.t - a.estourouEm : 0;
    const k = a.estourou ? idade / (g.duracao - g.atraso) : a.t / g.atraso - 1;
    const sumindo = Math.max(0, Math.min(1, idade / 0.2, (g.duracao - a.t) / 0.4));
    const preso = alvo.estado === 'preso' && a.atingidos.includes(alvo);
    if (a.tipo === 'pedras') efeitos.erupcao(a.mira.x, a.mira.y, g.raio * porte, k, tempo, a.n);
    else if (a.tipo === 'tempestade') efeitos.meteoros(a.mira.x, a.mira.y, g.raio * porte, k, tempo, a.n);
    else if (a.tipo === 'turbilhao') {
      const p = preso ? alvo : a.mira;
      if (!a.estourou) efeitos.chamas(a.mira.x, a.mira.y, g.raio * 0.6 * porte, a.t / g.atraso, tempo, a.n);
      else efeitos.turbilhao(p.x, p.y, g.raio * 0.85 * porte, preso ? sumindo : Math.min(sumindo, 1 - idade / 0.9), tempo, a.n);
    } else if (a.tipo === 'esfera') {
      if (!a.estourou) return;
      const p = preso ? corpo(alvo) : { x: a.mira.x, y: a.mira.y - 90 };
      efeitos.prisao(p.x, p.y, (preso ? 105 : 80) * porte, preso ? sumindo : Math.min(sumindo, 1 - idade / 0.8), tempo);
    } else if (a.dano) {
      /* Telecinese: contorno no alvo erguido e em quem o ergue. */
      const o = corpo(alvo), meu = corpo(dono);
      efeitos.halo(o.x, o.y, 82 * porte, tempo);
      efeitos.halo(meu.x, meu.y, 48 * porte, tempo);
    }
  }

  /* Avisos vermelhos dos especiais do selvagem: a hora de desviar. */
  function avisos() {
    const { d, efeitos, tempo } = duelo, f = d.lutadores[1], vermelho = '239,68,68';
    if (f.estado === 'carga' && f.travada) {
      const g = G[f.especial], area = (p, raio) => efeitos.area(p.x, p.y, raio, tempo, vermelho);
      if (g.forma === 'jato' || g.forma === 'trilha') {
        [f, ...f.clones].forEach((origem, n) => efeitos.mira(origem, prolongar(origem, f.mira, g.forma === 'jato' ? 260 : 140), g.largura * (n ? 0.8 : 1.5), tempo, vermelho));
      } else if (g.forma === 'volta') area(f, g.raio);
      else if (g.forma === 'corpo') {
        [f, ...f.clones].forEach((origem, n) => efeitos.mira(origem, prolongar(origem, f.mira, g.alem || 0), (g.largura || 26) * (n ? 0.6 : 1), tempo, vermelho));
        if (g.raio) area(f.mira, g.raio);
      } else {
        if (g.forma !== 'area') efeitos.mira(f, f.mira, g.forma === 'dreno' ? 18 : 34, tempo, vermelho);
        area(f.mira, g.raio || 60);
      }
    }
    d.ataques.forEach((a) => {
      const g = G[a.tipo];
      if (a.de !== 1 || a.estourou || !g.raio || g.forma === 'volta') return;
      const p = g.forma === 'corpo' ? a.destino : a.mira;
      efeitos.area(p.x, p.y, g.raio * (a.copia ? 0.8 : 1), tempo, vermelho);
    });
  }

  function desenhar(dt) {
    const { d, efeitos, tela, tempo } = duelo, acabou = d.fim && duelo.depois > 0.6;
    desenharLutadores();

    efeitos.limpar(dt);
    efeitos.marcas();
    const escuro = Math.max(0,
      ...d.lutadores.map((f) => (f.estado === 'carga' && forma(f.especial) !== 'apoio' ? Math.min(1, f.t / 0.4) : 0)),
      ...d.ataques.map((a) => Math.min(1, (0.9 - a.t) / 0.25)));
    efeitos.escurecer(d.fim ? 0 : escuro);
    if (!d.fim) avisos();
    d.lutadores.forEach((f, i) => {
      if (f.energia >= 100 && !d.fim && !d.treino) efeitos.aura(f, tempo);
      if (f.evoluido > 0 && !d.fim) efeitos.poder(f, alturaDe(f) * ESCALA * 1.4, tempo);
      if (f.estado === 'carga' && !d.fim) efeitos.carga(f.especial, pontosDaCarga(f, f.especial), f.t / G[f.especial].carga, f, tempo);
      if (f.molhado > 0 && !d.fim) { const o = corpo(f); efeitos.pingar(o.x, o.y); }
    });
    if (!acabou) d.ataques.forEach(desenharAtaque);
    d.lutadores.forEach((f, i) => {
      const gelado = f.estado === 'congelado' && f.vida > 0, altura = alturaDe(f) * ESCALA;
      if (gelado) efeitos.bloco(f.x, f.y - (f.voa ? 30 : 0), altura * 1.35, altura * 1.05, Math.min(1, 0.4 + f.t / 0.15, (f.dura - f.t) / 0.15 + 0.4));
      else if (duelo.gelado[i]) { const o = corpo(f); efeitos.pedacos(o.x, o.y, 18, 460, '207,250,254'); }
      duelo.gelado[i] = gelado;
    });
    const tremor = efeitos.particular(dt);
    tela.querySelector('.du-tremor').style.transform = 'translate(' + tremor.x.toFixed(1) + 'px,' + tremor.y.toFixed(1) + 'px)';
    atualizarPlacar();
  }

  function atualizarPlacar() {
    const { d, tela } = duelo;
    d.lutadores.forEach((f, i) => {
      const lado = tela.querySelector('[data-lado="' + i + '"]'), vida = lado.querySelector('.vida');
      vida.firstChild.style.width = 100 * f.vida / f.total + '%';
      vida.classList.toggle('baixa', f.vida < f.total * 0.3);
      vida.setAttribute('aria-label', 'Vida: ' + Math.ceil(f.vida) + ' de ' + f.total);
      lado.querySelector('.energia').firstChild.style.width = f.energia + '%';
      lado.classList.toggle('pronto', f.energia >= 100 && !d.treino);
      const estados = [f.estado === 'congelado' ? '❄️ congelado' : '', f.estado === 'preso' ? '⛓️ preso' : '', f.molhado > 0 ? '💧 molhado' : '', f.evoluido > 0 ? '✨ transformado' : '',
        f.clones.length ? '👥 ' + f.clones.length + (f.clones.length > 1 ? ' clones' : ' clone') : ''].filter(Boolean).join(' · ');
      const el = lado.querySelector('.du-estados');
      if (el.textContent !== estados) el.textContent = estados;
    });
    tela.querySelector('.du-relogio').textContent = d.treino ? '∞' : Math.max(0, Math.ceil(D.DURACAO - d.passos * D.PASSO)) + ' s';

    const eu = d.lutadores[0], ativo = !d.fim && duelo.contagem <= 0;
    tela.querySelectorAll('.du-botao.golpe').forEach((botao) => {
      const id = botao.dataset.golpe, motivo = D.impedimento(d, 0, id), pode = ativo && !motivo;
      botao.disabled = !pode;
      botao.querySelector('i').style.width = Math.min(100, 100 * eu.energia / G[id].custo) + '%';
      botao.classList.toggle('pronto', pode);
      /* Há combinação à vista: o rival está vulnerável ou há cópias para repetir o ataque. */
      const combo = ativo && forma(id) !== 'apoio' && (D.combina(d, 0, id) || eu.clones.length > 0);
      botao.querySelector('b').hidden = !combo;
      botao.classList.toggle('combo', combo && pode);
    });
    const esquiva = tela.querySelector('[data-duelo="desviar"]');
    esquiva.disabled = !(ativo && (eu.estado === 'livre' || eu.estado === 'golpe') && eu.recarga <= 0);
    esquiva.querySelector('i').style.width = 100 * (1 - eu.recarga / D.DESVIO.recarga) + '%';
    const ele = d.lutadores[1];
    if (ele.estado !== 'carga' && !d.ataques.some((a) => a.de === 1 && a.t < Math.max(0.7, G[a.tipo].atraso || 0))) duelo.ameaca = false;
    esquiva.classList.toggle('urgente', duelo.ameaca && !esquiva.disabled);
  }

  function quadro(agora) {
    if (!duelo || !duelo.d) return;
    const dt = Math.max(0, Math.min(0.1, (agora - duelo.antes) / 1000));
    duelo.antes = agora;
    duelo.tempo += dt;
    const { d } = duelo;
    if (duelo.grito > 0 && (duelo.grito -= dt) <= 0) duelo.tela.querySelector('.du-grito').innerHTML = '';
    if (duelo.contagem > 0) {
      duelo.contagem -= dt;
      if (duelo.contagem <= 0 && !d.treino) gritar('Fight!', 'Lutem!', 0.7);
    } else if (!d.fim) {
      duelo.acumulado += dt;
      while (duelo.acumulado >= D.PASSO && !d.fim) { D.avancar(d); consumir(); duelo.acumulado -= D.PASSO; }
      if (d.fim) {
        duelo.grito = 0;
        if (d.vencedor === 0) gritar('You won!', 'Você venceu!', 3);
        else gritar(d.porTempo ? 'Time is up!' : 'You lost!', d.porTempo ? 'O tempo acabou!' : 'Você perdeu!', 3, 'perigo');
      }
    } else {
      duelo.depois += dt;
      const caido = d.lutadores[1 - d.vencedor];
      if (caido.vida <= 0 && !duelo.caiu) { duelo.caiu = true; duelo.efeitos.vapor(caido.x, caido.y - 20, 8); duelo.efeitos.tremer(8); }
      if (duelo.depois > 1.8) { terminar(); return; }
    }
    desenhar(dt);
    duelo.pedido = requestAnimationFrame(quadro);
  }

  /* ---------- Comandos e resultado ---------- */
  function comandar(acao, golpe) {
    if (!duelo || !duelo.d || duelo.contagem > 0) return;
    const feito = acao === 'desviar' ? D.desviar(duelo.d, 0) : D.especial(duelo.d, 0, golpe);
    if (feito) { BL.vibrar(15); consumir(); }
  }

  function fechar() {
    if (!duelo) return null;
    const antes = duelo;
    cancelAnimationFrame(antes.pedido);
    duelo = null;
    antes.tela.remove();
    document.body.classList.remove('em-sessao');
    return antes;
  }

  /* Encerrar a luta antes do fim conta como fuga do animal selvagem. */
  async function terminar() {
    const antes = fechar();
    if (!antes || !antes.d) return;
    if (antes.treino) { if (antes.aoSair) antes.aoSair(); return; }
    const id = antes.selvagem, p = F.PERSONAGENS[id];
    const r = B.concluirCaptura(BL.estado, id, antes.d.fim && antes.d.vencedor === 0, Date.now());
    BL.salvar();
    BL.atualizarIndicadores();
    BL.fazenda.refazer();
    BL.fazenda.atualizarPainel('animais');
    const restam = B.chancesDeCaptura(BL.estado, BL.dia());
    const chances = restam ? 'Restam ' + restam + (restam === 1 ? ' chance' : ' chances') + ' hoje.' : 'As chances de hoje acabaram.';
    if (!r.capturado) {
      BL.som('errado');
      BL.falar('It ran away!');
      await BL.dialogo({
        titulo: 'O ' + p.nome.toLowerCase() + ' fugiu', texto: chances + ' Desvie nos avisos vermelhos e combine os golpes: os clones antes de um ataque causam muito mais dano.',
        corpo: '<p><b lang="en">It ran away!</b> (Ele fugiu!)</p>', botoes: [{ rotulo: 'Continuar', valor: true }]
      });
      return;
    }
    await BL.dialogo({
      titulo: 'Você venceu!', texto: 'O ' + p.nome.toLowerCase() + ' selvagem está tonto. É a hora da captura.',
      conteudo: '<div class="premio-bicho">' + S.personagem(id, 1, 'tonto') + '</div>', botoes: [{ rotulo: 'Capturar 🧺', valor: true }]
    });
    BL.som('vitoria');
    BL.confete();
    BL.falar('Gotcha! ' + p.palavra);
    const texto = r.novo ? p.nome + ' entrou na sua coleção.'
      : r.folhas ? p.nome + ' já estava no nível máximo da coleção ou chegou a ele: +' + num(r.folhas) + ' folhas.' : p.nome + ' subiu para o nível ' + r.nivel + '.';
    await BL.dialogo({
      titulo: 'Capturado!', texto: texto + ' ' + chances,
      conteudo: '<div class="premio-bicho">' + S.personagem(id, r.nivel, 'surge') + '</div>',
      corpo: '<p><b lang="en">Gotcha! You caught the ' + p.palavra + '.</b> (Peguei! Você capturou o ' + p.nome.toLowerCase() + '.)</p>',
      botoes: [{ rotulo: 'Continuar', valor: true }]
    });
  }

  function capturar() {
    const hoje = BL.dia(), id = B.selvagemDe(BL.estado, hoje);
    if (duelo || !id || !B.chancesDeCaptura(BL.estado, hoje) || !meus().length) return;
    abrir(id, hoje);
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-duelo]');
    if (!el || el.disabled || !duelo) return;
    const acao = el.dataset.duelo;
    if (acao === 'sair') terminar();
    else if (acao === 'rival') { duelo.treino = el.dataset.id; recomecar(); }
    else if (!duelo.d) {
      if (acao === 'animal') escolherAnimal(el.dataset.id);
      else if (acao === 'golpe') marcarGolpe(el.dataset.id);
      else if (acao === 'lutar') lutar();
    } else if (ev.detail === 0 || el.classList.contains('curto')) {
      /* Acionamentos pelo teclado chegam como clique sem coordenadas de toque. Na lista do combate
         livre, o comando espera o clique, para que a tela possa ser rolada com o dedo. */
      comandar(acao, el.dataset.golpe);
    }
  });
  /* No toque, o comando vale no instante em que o botão é pressionado. */
  document.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest && ev.target.closest('.du-botao:not(.curto)');
    if (!el || el.disabled || ev.button > 0) return;
    ev.preventDefault();
    comandar(el.dataset.duelo, el.dataset.golpe);
  });
  document.addEventListener('keydown', (ev) => {
    if (!duelo || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Escape') { terminar(); return; }
    if (!duelo.d) return;
    const golpe = duelo.treino ? undefined : duelo.d.lutadores[0].golpes[['1', '2', '3'].indexOf(ev.key)];
    if (golpe || ev.key === ' ' || ev.key === 'd' || ev.key === 'D') {
      ev.preventDefault();
      if (!ev.repeat) comandar(golpe ? 'especial' : 'desviar', golpe);
    }
  });

  BL.duelo = { capturar, treinar };
})();
