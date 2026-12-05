/* Música e efeitos sonoros, com os cuidados exigidos pelos navegadores de celular. As gravações (pasta sons/)
   vêm do Gemini (ferramentas/sons.py); enquanto uma não estiver carregada, ou se faltar, o efeito é sintetizado aqui. */
(function () {
  'use strict';

  const BL = window.BL;
  const agente = navigator.userAgent;
  const android = /android/i.test(agente);
  /* O iPad recente se identifica como computador; a tela de toque o distingue. */
  const ios = /iphone|ipad|ipod/i.test(agente) || (/macintosh/i.test(agente) && navigator.maxTouchPoints > 1);
  /* Navegadores internos de aplicativos costumam bloquear o áudio. */
  const embutido = /instagram|fban|fbav|fb_iab|line\/|; wv\)/i.test(agente);

  /* ---------- Sessão de áudio (Safari) ---------- */
  /* No modo "playback", o iPhone reproduz os sons mesmo com a chave de silêncio acionada. */
  function modoDeAudio(tipo) {
    try { if (navigator.audioSession) navigator.audioSession.type = tipo; } catch (e) { /* sem suporte */ }
  }
  modoDeAudio('playback');

  /* ---------- Efeitos sonoros ---------- */
  let contexto = null;
  function obterContexto() {
    const Classe = window.AudioContext || window.webkitAudioContext;
    if (!Classe) return null;
    if (!contexto || contexto.state === 'closed') contexto = new Classe();
    return contexto;
  }

  function nota(c, freq, inicio, duracao, tipo, volume) {
    const o = c.createOscillator(), g = c.createGain();
    const t = c.currentTime + inicio;
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + duracao + 0.02);
  }

  /* Volumes pensados para os alto-falantes pequenos dos celulares. */
  const EFEITOS = {
    certo: [[660, 0, 0.15, 'sine', 0.35], [990, 0.1, 0.25, 'sine', 0.35]],
    errado: [[330, 0, 0.18, 'square', 0.12], [247, 0.14, 0.28, 'square', 0.12]],
    toque: [[620, 0, 0.07, 'triangle', 0.2]],
    carga: [220, 294, 370, 466, 587, 740, 932].map((f, i) => [f, i * 0.12, 0.18, 'sine', 0.18]),
    vitoria: [523, 659, 784, 1047].map((f, i) => [f, i * 0.12, 0.35, 'triangle', 0.3]),
    gelo: [1568, 1976, 2349, 2794].map((f, i) => [f, i * 0.06, 0.22, 'sine', 0.14]),
    combo: [784, 1047, 1319, 1568].map((f, i) => [f, i * 0.07, 0.25, 'square', 0.1]),
    clone: [[523, 0, 0.1, 'triangle', 0.18], [392, 0.07, 0.14, 'triangle', 0.18]],
    explosao: [[90, 0, 0.45, 'sine', 0.5]],
    pedras: [[110, 0, 0.3, 'square', 0.12], [82, 0.1, 0.35, 'square', 0.12]],
    raio: [1760, 440, 1320, 330, 990].map((f, i) => [f, i * 0.045, 0.09, 'sawtooth', 0.12]),
    mente: [330, 415, 523, 659, 831].map((f, i) => [f, i * 0.08, 0.3, 'sine', 0.16]),
    orbe: [[880, 0, 0.1, 'sine', 0.16], [1175, 0.05, 0.12, 'sine', 0.12]],
    dreno: [523, 466, 392, 349, 311].map((f, i) => [f, i * 0.16, 0.22, 'triangle', 0.16]),
    evolucao: [392, 523, 659, 784, 1047, 1319].map((f, i) => [f, i * 0.09, 0.4, 'triangle', 0.2]),
    queda: [[70, 0, 0.5, 'sine', 0.55]],
    choque: [[130, 0, 1, 'sawtooth', 0.1], [196, 0, 1, 'square', 0.07]],
    cura: [659, 880, 1109, 1319].map((f, i) => [f, i * 0.09, 0.3, 'sine', 0.18]),
    grito: [[196, 0, 0.18, 'sawtooth', 0.14], [294, 0.1, 0.35, 'sawtooth', 0.14]],
    espelho: [[1319, 0, 0.12, 'triangle', 0.2], [1976, 0.06, 0.25, 'sine', 0.18]],
    porco: [[247, 0, 0.12, 'square', 0.13], [185, 0.13, 0.12, 'square', 0.13], [277, 0.27, 0.16, 'square', 0.13]]
  };

  /* Chiado filtrado, para água e movimento: [início, duração, frequência inicial, final, volume]. */
  const CHIADOS = {
    jato: [[0, 0.95, 700, 1900, 0.5], [0, 0.5, 2600, 900, 0.25]],
    impacto: [[0, 0.5, 1400, 180, 0.6]],
    desvio: [[0, 0.22, 500, 2400, 0.25]],
    fogo: [[0, 0.55, 300, 1100, 0.45]],
    explosao: [[0, 0.7, 900, 90, 0.7]],
    gelo: [[0, 0.6, 3200, 1500, 0.22]],
    pedras: [[0, 0.6, 420, 120, 0.5]],
    clone: [[0, 0.25, 1800, 400, 0.3]],
    raio: [[0, 0.35, 3800, 900, 0.4]],
    vento: [[0, 0.8, 250, 1400, 0.35]],
    queda: [[0, 0.55, 600, 80, 0.65]],
    choque: [[0, 1.1, 500, 2200, 0.4]],
    terra: [[0, 0.8, 220, 110, 0.5]]
  };
  function chiado(c, inicio, duracao, de, para, volume) {
    const amostras = Math.ceil(c.sampleRate * duracao), memoria = c.createBuffer(1, amostras, c.sampleRate), dados = memoria.getChannelData(0);
    for (let i = 0; i < amostras; i++) dados[i] = Math.random() * 2 - 1;
    const fonte = c.createBufferSource(), filtro = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + inicio;
    fonte.buffer = memoria;
    filtro.type = 'bandpass'; filtro.Q.value = 0.8;
    filtro.frequency.setValueAtTime(de, t);
    filtro.frequency.exponentialRampToValueAtTime(para, t + duracao);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
    fonte.connect(filtro).connect(g).connect(c.destination);
    fonte.start(t); fonte.stop(t + duracao);
  }

  /* ---------- Gravações ---------- */
  /* Efeito do jogo -> arquivo em sons/ e volume. */
  const GRAVACOES = {
    triunfo: ['vitoria', 0.8], derrota: ['derrota', 0.8],
    toque: ['toque', 0.5], certo: ['certo', 0.55], errado: ['errado', 0.55], vitoria: ['carga', 0.8],
    jato: ['agua', 0.8], impacto: ['impacto', 0.8], desvio: ['desvio', 0.6], explosao: ['explosao', 0.9], raio: ['raio', 0.7],
    fogo: ['fogo', 0.75], gelo: ['gelo', 0.7], pedras: ['pedras', 0.8], carga: ['carga', 0.65], cura: ['carga', 0.55], queda: ['queda', 0.9]
  };
  /* Sem gravação carregada, usa o efeito sintetizado de nome equivalente. */
  const RESERVAS = { triunfo: 'vitoria', derrota: 'errado' };
  const VINHETAS = ['vitoria', 'derrota'];
  const prontos = {}, pedidos = {};

  function carregar(arquivo) {
    if (!pedidos[arquivo]) {
      pedidos[arquivo] = fetch('sons/' + arquivo + '.mp3')
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((dados) => new Promise((ok, erro) => { obterContexto().decodeAudioData(dados, ok, erro); }))
        .then((som) => { prontos[arquivo] = som; return som; })
        .catch(() => { delete pedidos[arquivo]; return null; });
    }
    return pedidos[arquivo];
  }

  function reproduzir(c, som, volume) {
    const fonte = c.createBufferSource(), g = c.createGain();
    fonte.buffer = som;
    g.gain.value = volume;
    fonte.connect(g).connect(c.destination);
    fonte.start();
  }

  const ultimos = {};
  function tocar(nome) {
    const c = obterContexto();
    const reserva = RESERVAS[nome] || nome;
    const [arquivo, volume] = GRAVACOES[nome] || [];
    if (!c || !(arquivo || EFEITOS[reserva] || CHIADOS[reserva])) return;
    const executar = () => {
      const som = arquivo && prontos[arquivo];
      if (som) {
        /* Evita que o mesmo efeito se acumule em gestos muito rápidos. */
        if (c.currentTime - (ultimos[arquivo] || -1) < 0.06) return;
        ultimos[arquivo] = c.currentTime;
        if (VINHETAS.includes(arquivo)) abaixarMusica(som.duration);
        reproduzir(c, som, volume);
        return;
      }
      if (arquivo) carregar(arquivo);
      (EFEITOS[reserva] || []).forEach((n) => nota(c, ...n));
      (CHIADOS[reserva] || []).forEach((n) => chiado(c, ...n));
    };
    /* "suspended" e, no Safari, "interrupted": é preciso retomar antes de tocar. */
    if (c.state === 'running') executar();
    else c.resume().then(executar).catch(() => {});
  }
  BL.som = function (nome) {
    if (!BL.estado.config.som) return;
    try { tocar(nome); } catch (e) { /* áudio indisponível */ }
  };
  BL.vibrar = (p) => {
    const tocou = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    if (BL.estado.config.som && navigator.vibrate && tocou) navigator.vibrate(p);
  };

  /* ---------- Música de fundo ---------- */
  /* "volta": duração do trecho que se repete. O arquivo traz um segundo a mais, para a emenda não ter pausa. */
  const MUSICAS = { fazenda: { arquivo: 'musica-fazenda', volta: 35.75 }, batalha: { arquivo: 'musica-batalha', volta: 66.85 } };
  const MARGEM = 0.5;
  const VOLUME_MUSICA = 0.28;
  let liberado = false, faixa = null;

  /* Qual música deve estar tocando agora ('' para nenhuma). A demonstração de golpe mantém a da fazenda. */
  function desejada() {
    if (!liberado || document.hidden || !BL.estado || !BL.estado.config.musica) return '';
    return document.querySelector('.batalha-tela:not([aria-label="Demonstração do golpe"])') ? 'batalha' : 'fazenda';
  }

  function parar() {
    if (!faixa) return;
    const { c, fonte, ganho } = faixa;
    faixa = null;
    try {
      ganho.gain.cancelScheduledValues(c.currentTime);
      ganho.gain.setValueAtTime(ganho.gain.value, c.currentTime);
      ganho.gain.linearRampToValueAtTime(0, c.currentTime + 0.4);
      fonte.stop(c.currentTime + 0.45);
    } catch (e) { /* contexto já encerrado */ }
  }

  function abaixarMusica(duracao) {
    if (!faixa) return;
    const { c, ganho } = faixa, t = c.currentTime;
    ganho.gain.cancelScheduledValues(t);
    ganho.gain.setValueAtTime(ganho.gain.value, t);
    ganho.gain.linearRampToValueAtTime(VOLUME_MUSICA * 0.15, t + 0.15);
    ganho.gain.setValueAtTime(VOLUME_MUSICA * 0.15, t + duracao);
    ganho.gain.linearRampToValueAtTime(VOLUME_MUSICA, t + duracao + 1);
  }

  function ajustarMusica() {
    const nome = desejada();
    if (faixa && faixa.nome === nome && faixa.c === contexto) return;
    parar();
    const c = nome ? obterContexto() : null;
    if (!c || c.state !== 'running') return;
    const m = MUSICAS[nome], som = prontos[m.arquivo];
    if (!som) { carregar(m.arquivo); return; }
    const fonte = c.createBufferSource(), ganho = c.createGain();
    fonte.buffer = som;
    fonte.loop = true;
    fonte.loopStart = MARGEM;
    fonte.loopEnd = MARGEM + m.volta;
    ganho.gain.setValueAtTime(0, c.currentTime);
    ganho.gain.linearRampToValueAtTime(VOLUME_MUSICA, c.currentTime + 1);
    fonte.connect(ganho).connect(c.destination);
    fonte.start();
    faixa = { nome, c, fonte, ganho };
  }
  setInterval(ajustarMusica, 400);

  /* ---------- Liberação no primeiro toque ---------- */
  function liberarEfeitos() {
    if (!liberado) {
      liberado = true;
      try { Object.values(GRAVACOES).forEach(([arquivo]) => carregar(arquivo)); } catch (e) { /* áudio indisponível */ }
    }
    try {
      const c = obterContexto();
      if (!c || c.state === 'running') return;
      c.resume().catch(() => {});
      const fonte = c.createBufferSource();
      fonte.buffer = c.createBuffer(1, 1, 22050);
      fonte.connect(c.destination);
      fonte.start(0);
    } catch (e) { /* áudio indisponível */ }
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach((tipo) => document.addEventListener(tipo, liberarEfeitos, { capture: true, passive: true }));

  /* Ao voltar ao aplicativo, um contexto interrompido é descartado e recriado no próximo toque. */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { parar(); return; }
    if (contexto && contexto.state !== 'running') { parar(); contexto.close().catch(() => {}); contexto = null; }
  });

  /* ---------- Diagnóstico para o usuário ---------- */
  BL.diagnosticoDeSom = function () {
    const dicas = [];
    if (embutido) dicas.push('O site está aberto dentro de outro aplicativo. Abra-o no Chrome ou no Safari.');
    if (ios) dicas.push('No iPhone, aumente o volume e desative o modo silencioso. Se continuar sem som, feche o aplicativo e abra-o novamente.');
    else if (android) dicas.push('No Android, aumente o volume de mídia.');
    else dicas.push('Verifique o volume do computador e se a aba não está silenciada.');
    return { dicas };
  };
})();
