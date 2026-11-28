/* Efeitos sonoros e voz em inglês, com os cuidados exigidos pelos navegadores de celular. */
(function () {
  'use strict';

  const BL = window.BL;
  const agente = navigator.userAgent;
  const android = /android/i.test(agente);
  /* O iPad recente se identifica como computador; a tela de toque o distingue. */
  const ios = /iphone|ipad|ipod/i.test(agente) || (/macintosh/i.test(agente) && navigator.maxTouchPoints > 1);
  /* Navegadores internos de aplicativos costumam não oferecer voz. */
  const embutido = /instagram|fban|fbav|fb_iab|line\/|; wv\)/i.test(agente);

  /* ---------- Sessão de áudio (Safari) ---------- */
  /* No modo "playback", o iPhone reproduz os sons mesmo com a chave de silêncio acionada. */
  function modoDeAudio(tipo) {
    try { if (navigator.audioSession) navigator.audioSession.type = tipo; } catch (e) { /* sem suporte */ }
  }
  modoDeAudio('playback');
  /* O microfone só funciona fora do modo de reprodução. */
  BL.audioParaMicrofone = (ativo) => modoDeAudio(ativo ? 'play-and-record' : 'playback');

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
    choque: [[130, 0, 1, 'sawtooth', 0.1], [196, 0, 1, 'square', 0.07]]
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

  function tocar(nome) {
    const c = obterContexto();
    if (!c || !(EFEITOS[nome] || CHIADOS[nome])) return;
    const executar = () => {
      (EFEITOS[nome] || []).forEach((n) => nota(c, ...n));
      (CHIADOS[nome] || []).forEach((n) => chiado(c, ...n));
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

  /* ---------- Voz em inglês ---------- */
  BL.temVoz = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let vozes = [];
  function lerVozes() { vozes = speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang)); }
  if (BL.temVoz) {
    lerVozes();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', lerVozes);
    else speechSynthesis.onvoiceschanged = lerVozes;
  }
  function melhorVoz() {
    const nota = (v) => (/en[-_]US/i.test(v.lang) ? 4 : 0) + (/natural|online/i.test(v.name) ? 3 : 0) +
      (/google/i.test(v.name) ? 2 : 0) + (/samantha|aria|jenny/i.test(v.name) ? 1 : 0);
    return vozes.slice().sort((a, b) => nota(b) - nota(a))[0];
  }

  let liberada = false; // o celular exige que a primeira fala ocorra durante um toque
  let pendente = 0, vigia = 0, emCurso = null, avisou = false;

  function avisarFalha() {
    if (avisou) return;
    avisou = true;
    BL.aviso('A voz não respondeu. Faça o teste de som no Perfil.');
  }

  /* "aoTerminar" recebe verdadeiro quando a fala começou. */
  BL.falar = function (texto, lento, aoTerminar) {
    if (!BL.temVoz) { if (aoTerminar) aoTerminar(false); return; }
    const sintese = speechSynthesis;
    const ocupado = sintese.speaking || sintese.pending;
    BL.calar();
    if (!vozes.length) lerVozes();
    const dizer = () => {
      const u = new SpeechSynthesisUtterance(texto);
      /* No Android, indicar somente o idioma é mais confiável do que escolher uma voz. */
      const v = android ? null : melhorVoz();
      if (v) u.voice = v;
      u.lang = v ? v.lang.replace('_', '-') : 'en-US';
      u.rate = lento ? 0.55 : 0.95;
      let comecou = false;
      const encerrar = (ok) => {
        if (emCurso !== u) return;
        emCurso = null;
        clearTimeout(vigia);
        if (aoTerminar) aoTerminar(ok);
      };
      u.onstart = () => { comecou = true; clearTimeout(vigia); if (aoTerminar) { aoTerminar(true); aoTerminar = null; } };
      u.onend = () => encerrar(comecou);
      u.onerror = (ev) => {
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        /* "not-allowed": o navegador ainda aguarda o primeiro toque. */
        if (ev.error !== 'not-allowed') avisarFalha();
        encerrar(false);
      };
      emCurso = u; // a referência evita que o navegador descarte a fala antes do fim
      if (sintese.paused) sintese.resume();
      sintese.speak(u);
      vigia = setTimeout(() => {
        if (emCurso !== u || comecou || document.hidden) return;
        if (!navigator.userActivation || navigator.userActivation.hasBeenActive) avisarFalha();
        encerrar(false);
      }, 5000);
    };
    liberada = true;
    /* Falar imediatamente após cancelar faz alguns navegadores descartarem a fala. */
    if (ocupado) pendente = setTimeout(dizer, 90); else dizer();
  };

  BL.calar = function () {
    clearTimeout(pendente);
    clearTimeout(vigia);
    emCurso = null;
    if (BL.temVoz && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  };

  /* ---------- Liberação no primeiro toque ---------- */
  function liberarEfeitos() {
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

  /* Executado depois dos demais tratadores: só age se nenhuma fala foi pedida neste toque. */
  function liberarVoz() {
    if (liberada || !BL.temVoz) return;
    liberada = true;
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    u.lang = 'en-US';
    speechSynthesis.speak(u);
  }
  window.addEventListener('click', liberarVoz);
  window.addEventListener('keydown', liberarVoz);

  /* Ao voltar ao aplicativo, um contexto interrompido é descartado e recriado no próximo toque. */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { BL.calar(); return; }
    if (contexto && contexto.state !== 'running') { contexto.close().catch(() => {}); contexto = null; }
  });

  /* ---------- Diagnóstico para o usuário ---------- */
  BL.diagnosticoDeSom = function () {
    if (BL.temVoz) lerVozes();
    const dicas = [];
    if (embutido) dicas.push('O site está aberto dentro de outro aplicativo. Abra-o no Chrome ou no Safari.');
    if (!BL.temVoz) dicas.push('Este navegador não oferece voz. Utilize o Chrome ou o Safari.');
    if (ios) dicas.push('No iPhone, aumente o volume e desative o modo silencioso. Se continuar sem som, feche o aplicativo e abra-o novamente.');
    else if (android) dicas.push('No Android, aumente o volume de mídia. Se a voz não tocar, instale ou atualize os “Serviços de voz do Google” na Play Store.');
    else dicas.push('Verifique o volume do computador e se a aba não está silenciada.');
    return { voz: BL.temVoz, vozes: vozes.length, dicas };
  };
  BL.navegadorEmbutido = embutido;
})();
