/* Captura: escolha do animal, tela do duelo de um contra um e resultado.
   As regras ficam em duelo-regras.js e batalha-regras.js; os efeitos, em duelo-efeitos.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const B = window.Batalha;
  const D = window.Duelo;
  const S = BL.sprites;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  /* Ampliação das figuras em relação ao campo de batalha das fazendas. */
  const ESCALA = 2;
  const CONTAGEM = 1.6;
  const SVG = 'http://www.w3.org/2000/svg';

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

  /* ---------- Escolha do animal ---------- */
  const meus = () => Object.keys(D.LUTADORES).filter((id) => F.temBicho(BL.estado, id));
  const nivelDe = (id) => F.nivelDoItem(BL.estado.fazenda.bichos[id]);

  function escolha(selvagem) {
    return '<div class="du-escolha"><div class="du-adversario">' + S.personagem(selvagem, 1, 'surge') + '<span>Adversário</span></div>' +
      '<h3>Escolha o seu animal</h3><p class="sub">O duelo é de um contra um. A chance só é gasta quando a luta começar.</p><div class="du-opcoes">' +
      meus().map((id) => {
        const n = nivelDe(id), a = D.atributos(id, n);
        return '<button type="button" class="cartela" data-duelo="lutar" data-id="' + id + '">' + S.personagem(id, n) + '<b>' + F.PERSONAGENS[id].nome + '</b><small>nível ' + n +
          '<br>❤️ ' + a.vida + ' · ⚔️ ' + Math.round(a.golpe) + '<br>💧 ' + Math.round(a.especial) + '</small></button>';
      }).join('') + '</div></div>';
  }

  /* ---------- Tela ---------- */
  function placar(i, id, nivel) {
    return '<div class="du-lado' + (i ? ' ele' : '') + '" data-lado="' + i + '"><strong>' + F.PERSONAGENS[id].nome + (i ? ' selvagem' : '') + ' <small>nível ' + nivel + '</small></strong>' +
      '<span class="du-barra vida" role="img"><i></i></span><span class="du-barra energia" aria-hidden="true"><i></i></span></div>';
  }

  function abrir(selvagem, hoje) {
    const p = F.PERSONAGENS[selvagem];
    const tela = BL.el('<div class="batalha-tela duelo" role="dialog" aria-modal="true" aria-label="Duelo de captura"><div class="bt-caixa">' +
      '<header><button type="button" class="bt-fechar" data-duelo="sair" aria-label="Encerrar">✕</button><div><strong></strong><small></small></div></header>' +
      '<div class="du-corpo">' + escolha(selvagem) + '</div></div></div>');
    tela.querySelector('header strong').textContent = p.nome + ' selvagem';
    tela.querySelector('header small').textContent = 'Vença-o para capturá-lo.';
    document.body.appendChild(tela);
    document.body.classList.add('em-sessao');
    duelo = { tela, selvagem, hoje, d: null };
  }

  /* Figura de um lutador no campo. */
  function figuraDe(f) {
    const g = document.createElementNS(SVG, 'g');
    g.setAttribute('class', 'du-lutador bt-' + f.id + ((window.ANIMACOES || {})[f.id] ? ' bt-video' : ''));
    g.innerHTML = '<ellipse class="du-sombra" cx="0" cy="0" rx="' + BL.batalha.ALTURA[f.id] * 0.75 + '" ry="13"/>' +
      '<g class="du-pose"><g transform="translate(0,' + -11 * ESCALA + ') scale(' + ESCALA + ')">' + BL.batalha.figura(f.id, f.nivel) + '</g></g>';
    return g;
  }

  function lutar(id) {
    if (!duelo || duelo.d || !F.temBicho(BL.estado, id)) return;
    if (!B.gastarChance(BL.estado, duelo.hoje, Date.now())) { fechar(); return; }
    BL.salvar();
    const niveis = meus().map(nivelDe), media = niveis.reduce((t, n) => t + n, 0) / niveis.length;
    const d = D.criar(id, nivelDe(id), duelo.selvagem, media);
    const tela = duelo.tela;
    tela.querySelector('.du-corpo').innerHTML =
      '<div class="du-placar">' + placar(0, id, d.lutadores[0].nivel) + '<span class="du-relogio"></span>' + placar(1, duelo.selvagem, d.lutadores[1].nivel) + '</div>' +
      '<div class="du-palco"><div class="du-tremor">' + cenario() + '<canvas class="du-chao"></canvas><svg class="du-figuras" viewBox="0 0 960 560" role="img" aria-label="Arena do duelo"></svg><canvas class="du-frente"></canvas></div>' +
      '<div class="du-grito" aria-live="polite"></div></div>' +
      '<div class="du-comandos"><button type="button" class="du-botao agua" data-duelo="especial" disabled><i></i><span>💧 Jato d’água</span><small>Espaço</small></button>' +
      '<button type="button" class="du-botao esquiva" data-duelo="desviar"><i></i><span>💨 Desviar</span><small>tecla D</small></button></div>' +
      '<p class="bt-dica">Os animais lutam sozinhos. Dispare o jato quando a energia encher e desvie quando a linha vermelha aparecer.</p>';
    const camada = tela.querySelector('.du-figuras');
    const figuras = d.lutadores.map((f) => { const g = figuraDe(f); camada.appendChild(g); return g; });
    Object.assign(duelo, {
      d, figuras, camada, contagem: CONTAGEM, acumulado: 0, tempo: 0, antes: performance.now(), depois: 0, ameaca: false, grito: 0,
      efeitos: BL.efeitosDoDuelo(tela.querySelector('.du-chao'), tela.querySelector('.du-frente'), () => calmo.matches),
      olhar: [1, -1], soma: [0, 0], caiu: false
    });
    gritar('Ready?', 'Preparado?', CONTAGEM - 0.5);
    BL.falar(F.PERSONAGENS[id].palavra);
    desenhar(0);
    duelo.pedido = requestAnimationFrame(quadro);
  }

  function gritar(ingles, portugues, duracao = 1.1, tom = '') {
    const el = duelo.tela.querySelector('.du-grito');
    el.innerHTML = '<p class="' + tom + '"><b lang="en">' + ingles + '</b><small>' + portugues + '</small></p>';
    duelo.grito = duracao;
  }

  /* ---------- Geometria na tela ---------- */
  /* Altura do centro do corpo em relação aos pés. */
  const alturaDoCorpo = (f) => (BL.batalha.ALTURA[f.id] * 0.5 + (f.voa ? 25 : 0)) * ESCALA;
  const corpo = (f) => ({ x: f.x, y: f.y - alturaDoCorpo(f) });
  /* Pontos de onde a água sai: um acima e outro abaixo da frente do animal. */
  function bocas(f, mira) {
    const o = corpo(f), dx = mira.x - f.x, dy = mira.y - f.y, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
    return [-1, 1].map((s) => ({ x: o.x + ux * 52 - uy * 40 * s, y: o.y + uy * 28 + ux * 40 * s - 8 }));
  }
  /* Ponto, na altura do corpo do alvo, em que o jato termina. */
  function destinoDoJato(i) {
    const { d } = duelo, f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (f.jato && f.jato.acertou) return corpo(outro);
    const dx = f.mira.x - f.x, dy = f.mira.y - f.y, n = Math.hypot(dx, dy) || 1, alcance = n + D.ESPECIAL.sobra;
    return { x: f.x + dx / n * alcance, y: f.y + dy / n * alcance - alturaDoCorpo(outro) };
  }

  /* ---------- Acontecimentos ---------- */
  function consumir() {
    const { d, efeitos } = duelo;
    d.eventos.splice(0).forEach((e) => {
      const f = d.lutadores[e.de !== undefined ? e.de : e.em];
      if (e.tipo === 'carga') {
        BL.som('carga');
        if (e.de) gritar('Watch out!', 'Cuidado!', 0.8, 'perigo');
      } else if (e.tipo === 'trava' && e.de) {
        duelo.ameaca = true;
        gritar('Dodge!', 'Desvie!', 0.8, 'perigo');
      } else if (e.tipo === 'jato') {
        BL.som('jato');
        efeitos.tremer(7);
        if (!e.de) { gritar('Water jet!', 'Jato d’água!', 1); BL.falar('Water jet!'); }
      } else if (e.tipo === 'contato') {
        const o = corpo(f);
        duelo.soma[e.em] = 0;
        efeitos.impacto(o.x, o.y, f);
        BL.som('impacto');
        BL.vibrar(60);
      } else if (e.tipo === 'secou' && e.acertou) {
        const alvo = d.lutadores[1 - e.de], o = corpo(alvo);
        efeitos.vapor(o.x, o.y, 12);
        efeitos.gotas(o.x, o.y, 18, 360);
      } else if (e.tipo === 'secou') {
        const alvo = d.lutadores[1 - e.de];
        efeitos.poca(f.mira.x, f.mira.y);
        efeitos.vapor(f.mira.x, f.mira.y - alturaDoCorpo(alvo) * 0.5, 5);
        if (e.de) { duelo.ameaca = false; gritar('Great!', 'Ótimo!', 0.8); }
        else gritar('Missed!', 'Errou!', 0.8, 'perigo');
      } else if (e.tipo === 'desvio') {
        const { de, para } = f.desvio, n = Math.hypot(para.x - de.x, para.y - de.y) || 1;
        efeitos.rastro(de.x, de.y - alturaDoCorpo(f), (para.x - de.x) / n * 520, (para.y - de.y) / n * 520);
        efeitos.vapor(de.x, de.y, 3, 20);
        BL.som('desvio');
      } else if (e.tipo === 'dano') {
        const o = corpo(f);
        if (e.especial) {
          /* As partes do especial são somadas em um só número. */
          duelo.soma[e.em] += e.valor;
          efeitos.numero(o.x, o.y - 52, '-' + duelo.soma[e.em], true, 'jato' + e.em);
          efeitos.gotas(o.x, o.y, 8, 300);
          efeitos.tremer(6);
        } else {
          efeitos.numero(o.x, o.y - 40, '-' + e.valor); efeitos.estrela(o.x + duelo.olhar[e.em] * 40, o.y); efeitos.tremer(4); BL.som('toque'); }
      }
    });
  }

  /* ---------- Desenho de cada quadro ---------- */
  function quadroDoAnimal(g, f, i) {
    const { tempo } = duelo, video = g.querySelector('[data-anim]');
    if (video) {
      const a = window.ANIMACOES[video.dataset.anim];
      const golpe = (p) => a.andar + Math.max(0, Math.min(a.golpe - 1, Math.floor(p * a.golpe)));
      let n = 0;
      if (calmo.matches) n = 0;
      else if (f.estado === 'golpe') n = golpe(f.t / D.GOLPE.duracao);
      else if (f.estado === 'carga') n = golpe(0.22 * Math.min(1, f.t / 0.4));
      else if (f.estado === 'jato') n = golpe(0.55);
      else if (f.estado !== 'atingido' && (f.andando || f.voa || f.estado === 'desvio')) n = Math.floor((tempo * 1000 * (f.estado === 'desvio' ? 1.8 : 1) + i * 410) % a.ciclo / a.ciclo * a.andar);
      video.firstChild.setAttribute('x', -n * a.l);
      return;
    }
    /* Animais com quatro poses: parado, parado em movimento, preparo e bote. */
    const imagem = g.querySelector('.pose image');
    if (!imagem) return;
    let n;
    if (f.estado === 'golpe') n = f.t < 0.12 ? 2 : f.t < 0.36 ? 3 : 0;
    else if (f.estado === 'carga') n = 2;
    else if (f.estado === 'jato' || f.estado === 'desvio') n = 3;
    else n = calmo.matches || f.estado === 'atingido' ? 0 : Math.floor(tempo / (f.andando ? 0.16 : 0.55)) % 2;
    imagem.style.transform = 'translateX(' + -n * g.querySelector('.pose').viewBox.baseVal.width + 'px)';
  }

  function desenharAnimal(i) {
    const { d, figuras, olhar, tempo } = duelo, f = d.lutadores[i], outro = d.lutadores[1 - i], g = figuras[i];
    const mira = f.estado === 'jato' ? f.jato.mira : f.estado === 'carga' ? f.mira : outro;
    if (f.estado !== 'desvio' && Math.abs(mira.x - f.x) > 12) olhar[i] = mira.x < f.x ? -1 : 1;
    const lado = olhar[i];
    let dx = 0, dy = 0, giro = 0, ex = 1, ey = 1;
    if (f.estado === 'golpe') {
      const k = Math.sin(Math.PI * Math.min(1, f.t / D.GOLPE.duracao));
      dx = lado * 46 * k; dy = -14 * k; giro = lado * 7 * k;
    } else if (f.estado === 'carga') {
      const k = Math.min(1, f.t / D.ESPECIAL.carga);
      dx = -lado * 14 * k + (calmo.matches ? 0 : Math.sin(tempo * 70) * 3 * k); ex = 1 + 0.08 * k; ey = 1 - 0.08 * k;
    } else if (f.estado === 'jato') {
      dx = -lado * 24 + (calmo.matches ? 0 : Math.sin(tempo * 80) * 3); giro = -lado * 6;
    } else if (f.estado === 'atingido') {
      dx = calmo.matches ? 0 : Math.sin(tempo * 65) * (f.ferida ? 8 : 3); giro = -lado * (f.ferida ? 15 : 6);
    } else if (f.estado === 'desvio') {
      const k = Math.sin(Math.PI * Math.min(1, f.t / D.DESVIO.duracao));
      dy = -44 * k; ex = 1 - 0.1 * k; ey = 1 + 0.1 * k;
    }
    if (f.vida <= 0) {
      const k = Math.min(1, duelo.depois / 0.5);
      dx = 0; dy = 4 * k; giro = -lado * 24 * k; ex = 1 + 0.12 * k; ey = 1 - 0.32 * k;
    }
    g.setAttribute('transform', 'translate(' + f.x.toFixed(1) + ',' + f.y.toFixed(1) + ')');
    g.querySelector('.du-pose').setAttribute('transform', 'translate(' + dx.toFixed(1) + ',' + dy.toFixed(1) + ') rotate(' + giro.toFixed(1) + ') scale(' + ex.toFixed(3) + ',' + ey.toFixed(3) + ')');
    const virar = g.querySelector('.bt-figura');
    virar.setAttribute('transform', lado < 0 ? 'scale(-1,1)' : '');
    g.classList.toggle('andando', f.andando);
    g.classList.toggle('atingido', f.estado === 'atingido' && !!f.ferida);
    g.classList.toggle('saltando', f.estado === 'desvio');
    quadroDoAnimal(g, f, i);
  }

  function desenhar(dt) {
    const { d, efeitos, tela, camada, figuras, tempo } = duelo;
    d.lutadores.forEach((f, i) => desenharAnimal(i));
    /* Quem está mais abaixo no campo fica à frente. */
    const frente = d.lutadores[0].y >= d.lutadores[1].y ? 0 : 1;
    if (camada.lastElementChild !== figuras[frente]) camada.appendChild(figuras[frente]);

    efeitos.limpar(dt);
    efeitos.molhado();
    const foco = Math.max(0, ...d.lutadores.map((f) => (f.estado === 'carga' ? Math.min(1, f.t / 0.4) : f.estado === 'jato' ? Math.min(1, (D.ESPECIAL.duracao - f.t) / 0.25) : 0)));
    efeitos.escurecer(d.fim ? 0 : foco);
    d.lutadores.forEach((f, i) => {
      if (f.energia >= 100 && !d.fim) efeitos.aura(f, tempo);
      if (d.fim) return;
      if (f.estado === 'carga') {
        if (i && f.travada) efeitos.mira(f, { x: f.mira.x + (f.mira.x - f.x) * 0.45, y: f.mira.y + (f.mira.y - f.y) * 0.45 }, D.ESPECIAL.meiaLargura * 1.5, tempo, '239,68,68');
        efeitos.carga(bocas(f, f.mira), f.t / D.ESPECIAL.carga, f, tempo);
      } else if (f.estado === 'jato') {
        const destino = destinoDoJato(i), saida = corpo(f), inteiro = Math.hypot(destino.x - saida.x, destino.y - saida.y) || 1;
        efeitos.jato(bocas(f, f.jato.mira), destino, f.jato.acertou ? 1 : Math.min(1, D.ESPECIAL.velocidade * f.t / inteiro),
          Math.min(1, f.t / 0.08, (D.ESPECIAL.duracao - f.t) / 0.2), tempo);
      }
    });
    const tremor = efeitos.particular(dt);
    tela.querySelector('.du-tremor').style.transform = 'translate(' + tremor.x.toFixed(1) + 'px,' + tremor.y.toFixed(1) + 'px)';

    d.lutadores.forEach((f, i) => {
      const lado = tela.querySelector('[data-lado="' + i + '"]'), vida = lado.querySelector('.vida');
      vida.firstChild.style.width = 100 * f.vida / f.total + '%';
      vida.classList.toggle('baixa', f.vida < f.total * 0.3);
      vida.setAttribute('aria-label', 'Vida: ' + Math.ceil(f.vida) + ' de ' + f.total);
      lado.querySelector('.energia').firstChild.style.width = (f.estado === 'carga' ? 100 : f.energia) + '%';
      lado.classList.toggle('pronto', f.energia >= 100);
    });
    tela.querySelector('.du-relogio').textContent = Math.max(0, Math.ceil(D.DURACAO - d.passos * D.PASSO)) + ' s';

    const eu = d.lutadores[0], ativo = !d.fim && duelo.contagem <= 0, livre = eu.estado === 'livre' || eu.estado === 'golpe';
    const agua = tela.querySelector('[data-duelo="especial"]'), esquiva = tela.querySelector('[data-duelo="desviar"]');
    agua.disabled = !(ativo && livre && eu.energia >= 100);
    agua.firstChild.style.width = eu.energia + '%';
    agua.classList.toggle('pronto', !agua.disabled);
    esquiva.disabled = !(ativo && livre && eu.recarga <= 0);
    esquiva.firstChild.style.width = 100 * (1 - eu.recarga / D.DESVIO.recarga) + '%';
    const ele = d.lutadores[1];
    if (ele.estado !== 'carga' && ele.estado !== 'jato') duelo.ameaca = false;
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
      if (duelo.contagem <= 0) gritar('Fight!', 'Lutem!', 0.7);
    } else if (!d.fim) {
      duelo.acumulado += dt;
      while (duelo.acumulado >= D.PASSO && !d.fim) { D.avancar(d); consumir(); duelo.acumulado -= D.PASSO; }
      if (d.fim) {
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
  function comandar(acao) {
    if (!duelo || !duelo.d || duelo.contagem > 0) return;
    if (D[acao](duelo.d, 0)) { BL.vibrar(15); consumir(); }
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
        titulo: 'O ' + p.nome.toLowerCase() + ' fugiu', texto: chances + ' Guarde o desvio para a linha vermelha e dispare o jato assim que a energia encher.',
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
    if (acao === 'lutar') lutar(el.dataset.id);
    else if (acao === 'sair') terminar();
    /* Acionamentos pelo teclado chegam como clique sem coordenadas de toque. */
    else if (ev.detail === 0) comandar(acao);
  });
  /* No toque, o comando vale no instante em que o botão é pressionado. */
  document.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest && ev.target.closest('.du-botao');
    if (!el || el.disabled || ev.button > 0) return;
    ev.preventDefault();
    comandar(el.dataset.duelo);
  });
  document.addEventListener('keydown', (ev) => {
    if (!duelo || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Escape') terminar();
    else if (duelo.d && (ev.key === ' ' || ev.key === 'd' || ev.key === 'D')) {
      ev.preventDefault();
      if (!ev.repeat) comandar(ev.key === ' ' ? 'especial' : 'desviar');
    }
  });

  BL.duelo = { capturar };
})();
