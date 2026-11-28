/* Utilitários, índice do curso, estado salvo, sons, voz e mascote. */
(function () {
  'use strict';

  const BL = window.BL = {};

  /* ---------- Utilitários ---------- */
  BL.embaralhar = function (lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  BL.amostra = (lista, n) => BL.embaralhar(lista).slice(0, n);
  BL.escapar = (t) => String(t).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  BL.el = function (html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  const dois = (n) => String(n).padStart(2, '0');
  BL.dia = (d = new Date()) => d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate());
  BL.somarDias = function (chave, n) {
    const [a, m, d] = chave.split('-').map(Number);
    return BL.dia(new Date(a, m - 1, d + n));
  };
  BL.diasEntre = function (de, ate) {
    const p = (c) => { const [a, m, d] = c.split('-').map(Number); return Date.UTC(a, m - 1, d); };
    return Math.round((p(ate) - p(de)) / 86400000);
  };
  BL.inicioSemana = function (d = new Date()) {
    const recuo = (d.getDay() + 6) % 7;
    return BL.dia(new Date(d.getFullYear(), d.getMonth(), d.getDate() - recuo));
  };

  /* ---------- Índice do curso ---------- */
  BL.licoes = [];
  BL.frases = new Map();
  BL.palavras = new Map();
  window.TEMAS.forEach((tema) => tema.unidades.forEach((unidade, ui) => {
    unidade.numero = ui + 1;
    unidade.tema = tema.id;
    unidade.licoes.forEach((l, li) => {
      l.id = unidade.id + '-' + (li + 1);
      l.unidade = unidade;
      l.listaPalavras = l.palavras.map((t) => {
        const [en, pt, emoji] = t.split('|');
        const p = { en, pt, emoji: emoji || '', licao: l.id };
        if (!BL.palavras.has(en)) BL.palavras.set(en, p);
        return p;
      });
      l.listaFrases = l.frases.map((f, i) => {
        const ens = f[0].split('~');
        const frase = { id: l.id + '-f' + i, en: ens[0], ensAceitos: ens, pt: f[1], ptsAceitos: f.slice(1), licao: l };
        BL.frases.set(frase.id, frase);
        return frase;
      });
      BL.licoes.push(l);
    });
  }));
  BL.tema = () => window.TEMAS.find((t) => t.id === BL.estado.config.curso) || window.TEMAS[0];
  /* Temas escolhidos pelo usuário (o tema em uso sempre aparece). */
  BL.meusTemas = () => {
    const escolhidos = BL.estado.config.interesses;
    const lista = window.TEMAS.filter((t) => escolhidos.includes(t.id) || t === BL.tema());
    return escolhidos.length ? lista : window.TEMAS;
  };
  BL.licoesDoTema = () => BL.tema().unidades.flatMap((u) => u.licoes);

  /* ---------- Níveis de dificuldade ---------- */
  BL.DIFICULDADES = {
    facil: {
      nome: 'Fácil', icone: '🌱', xp: 8, moedas: 8, opcoes: 3, distratores: [2, 3], coracoes: false, digitacao: true, fala: 0.6, dica: true,
      desc: 'Menos opções, botão de dica e sem perda de corações.'
    },
    medio: {
      nome: 'Médio', icone: '🔥', xp: 10, moedas: 12, opcoes: 4, distratores: [3, 5], coracoes: true, digitacao: true, fala: 0.7, dica: false,
      desc: 'Montagem de frases, escuta e um pouco de escrita.'
    },
    dificil: {
      nome: 'Difícil', icone: '💀', xp: 15, moedas: 20, opcoes: 4, distratores: [6, 8], coracoes: true, digitacao: false, fala: 0.85, dica: false,
      desc: 'Muita escrita, ditado e grafia exata.'
    }
  };
  BL.dificuldade = () => BL.DIFICULDADES[BL.estado.config.dificuldade] || BL.DIFICULDADES.medio;
  /* Frases erradas pendentes no tema atual. */
  BL.errosDoTema = () => {
    const tema = BL.tema().id;
    return BL.estado.erros.filter((id) => BL.frases.has(id) && BL.frases.get(id).licao.unidade.tema === tema);
  };

  /* ---------- Estado ---------- */
  const CHAVE = 'brunnolingo.v1';
  BL.MAX_CORACOES = 5;
  BL.MS_CORACAO = 30 * 60 * 1000;

  function estadoInicial() {
    return {
      v: 1, nome: '', criado: BL.dia(),
      xp: 0, xpPorDia: {}, moedas: 500, itens: {}, personagem: BL.personagemPadrao(),
      coracoes: BL.MAX_CORACOES, coracaoEm: Date.now(),
      ofensiva: { dias: 0, ultimo: '', recorde: 0, protecoes: 0, protegidos: {} },
      progresso: {}, baus: {}, palavras: {}, erros: [],
      diario: { data: BL.dia(), xp: 0, licoes: 0, perfeitas: 0, resgatadas: {}, partidas: 0, toques: 0 },
      contadores: { licoes: 0, perfeitas: 0, praticas: 0 },
      /* Sem uso desde a retirada dos minijogos; mantido para o progresso já salvo. */
      jogos: {},
      /* Modo idle (ver js/vila.js). "predios" guarda somente os níveis comprados. */
      vila: {
        folhas: 40, predios: {}, armazem: 0, guardado: 0, guardadoMs: 0, coletadoEm: Date.now(),
        impulsoAte: 0, marcos: {}, presente: { data: '', dias: 0 }, mexido: 0,
        /* Construções em obra: término e nível a alcançar. */
        obras: {}
      },
      /* Fazenda (ver js/fazenda-regras.js). Os lotes iniciais são criados no primeiro uso. */
      fazenda: {
        criada: false, area: 0, xp: 0, adubo: 3, lotes: {}, celeiro: {}, pedidos: [], entregas: { data: '', n: 0 },
        /* "bichos": animais de batalha capturados e os seus níveis. "culturas": níveis das plantações. */
        bichos: {}, culturas: {}, captura: { data: '', usadas: 0, selvagem: '' },
        /* Batalhas (ver js/batalha-regras.js). "ultimo": último ataque recebido já descontado. */
        guerra: { folego: 3, desde: 0, ultimo: 0, vitorias: 0, rivais: {} }
      },
      config: { meta: 20, som: true, escuta: true, fala: true, tema: 'auto', coracoesInfinitos: false, curso: 'geral', dificuldade: 'medio', interesses: [] }
    };
  }

  function objeto(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  /* Mescla o que foi salvo sobre o estado inicial, descartando tipos incompatíveis. */
  function mesclar(base, salvo) {
    if (!objeto(salvo)) return base;
    Object.keys(base).forEach((k) => {
      const b = base[k], s = salvo[k];
      if (s === undefined) return;
      if (objeto(b)) {
        if (!objeto(s)) return;
        base[k] = Object.keys(b).length ? mesclar(b, s) : s;
      } else if (Array.isArray(b)) {
        if (Array.isArray(s)) base[k] = s;
      } else if (typeof b === typeof s) {
        base[k] = s;
      }
    });
    return base;
  }

  /* Converte dados salvos (inclusive de versões anteriores) para o formato atual. */
  function normalizar(dados) {
    if (objeto(dados) && dados.moedas === undefined && typeof dados.gemas === 'number') dados = Object.assign({}, dados, { moedas: dados.gemas });
    return mesclar(estadoInicial(), dados);
  }

  /* Cada conta tem a sua cópia no aparelho; sem conta, usa-se a chave original. */
  let perfil = null, gravado = '';
  const chaveDe = (id) => (id ? CHAVE + '.u.' + id : CHAVE);
  const ler = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } };

  BL.perfilAtual = () => perfil;
  BL.existePerfil = (id) => !!ler(chaveDe(id));
  BL.espiar = (id) => { const d = ler(chaveDe(id)); return d ? normalizar(d) : null; };
  BL.meta = () => Object.assign({ versao: 0, pendente: false }, ler(chaveDe(perfil) + '.meta'));
  BL.definirMeta = (m) => gravar(chaveDe(perfil) + '.meta', JSON.stringify(m));

  BL.carregar = function (id) {
    perfil = id || null;
    const salvo = ler(chaveDe(perfil));
    BL.estado = normalizar(salvo);
    gravado = salvo ? JSON.stringify(BL.estado) : '';
    /* Progresso anterior à vila: grava já, para o relógio da produção não reiniciar a cada abertura. */
    if (salvo && !salvo.vila) gravar(chaveDe(perfil), gravado);
  };
  BL.salvar = function () {
    const texto = JSON.stringify(BL.estado);
    if (texto === gravado) return;
    /* Um estado recém-criado ainda não é uma alteração a enviar. */
    const novo = gravado === '';
    gravado = texto;
    gravar(chaveDe(perfil), texto);
    if (perfil && !novo) {
      BL.definirMeta(Object.assign(BL.meta(), { pendente: true }));
      if (BL.aoSalvar) BL.aoSalvar();
    }
  };

  /* Une dois históricos sem perder lições, itens nem recordes. Em caso de empate, vale o segundo. */
  BL.unir = function (local, remoto) {
    const principal = local.xp > remoto.xp ? local : remoto;
    const outro = principal === local ? remoto : local;
    const r = JSON.parse(JSON.stringify(principal));
    const maiores = (a, b) => Object.keys(b).forEach((k) => { a[k] = Math.max(Number(a[k]) || 0, Number(b[k]) || 0); });
    maiores(r.progresso, outro.progresso);
    maiores(r.xpPorDia, outro.xpPorDia);
    maiores(r.contadores, outro.contadores);
    Object.assign(r.baus, outro.baus);
    Object.assign(r.itens, outro.itens);
    Object.assign(r.ofensiva.protegidos, outro.ofensiva.protegidos);
    r.ofensiva.recorde = Math.max(r.ofensiva.recorde, outro.ofensiva.recorde);
    if (outro.ofensiva.ultimo > r.ofensiva.ultimo) {
      r.ofensiva.ultimo = outro.ofensiva.ultimo;
      r.ofensiva.dias = outro.ofensiva.dias;
    }
    Object.keys(outro.palavras).forEach((k) => {
      if (!r.palavras[k] || outro.palavras[k].visto > r.palavras[k].visto) r.palavras[k] = outro.palavras[k];
    });
    if (outro.diario.data === r.diario.data) {
      ['xp', 'licoes', 'perfeitas', 'partidas', 'toques'].forEach((k) => { r.diario[k] = Math.max(r.diario[k], outro.diario[k]); });
      Object.assign(r.diario.resgatadas, outro.diario.resgatadas);
    }
    maiores(r.jogos, outro.jogos);
    /* Na vila, o saldo vem do aparelho usado por último; níveis e prêmios são somados. */
    const va = local.vila, vb = remoto.vila;
    const recente = va.mexido > vb.mexido ? va : vb;
    const antiga = recente === va ? vb : va;
    r.vila = JSON.parse(JSON.stringify(recente));
    /* A fazenda acompanha o saldo de folhas, pois ambos mudam juntos. */
    const comFazenda = recente === va ? [local, remoto] : [remoto, local];
    r.fazenda = JSON.parse(JSON.stringify((comFazenda[0].fazenda.criada ? comFazenda[0] : comFazenda[1]).fazenda));
    /* Animais capturados e níveis não se perdem: vale o maior de cada aparelho. */
    [local, remoto].forEach((lado) => {
      ['bichos', 'culturas'].forEach((grupo) => {
        Object.entries(lado.fazenda[grupo] || {}).forEach(([id, d]) => {
          const meu = r.fazenda[grupo][id];
          if (!meu || (Number(d.n) || 1) > (Number(meu.n) || 1)) r.fazenda[grupo][id] = Object.assign({}, d);
        });
      });
      /* As chances de captura já usadas no dia valem em todos os aparelhos. */
      const c = lado.fazenda.captura, minha = r.fazenda.captura;
      if (c.data > minha.data) r.fazenda.captura = Object.assign({}, c);
      else if (c.data === minha.data) minha.usadas = Math.max(minha.usadas, c.usadas);
    });
    /* O que cada animal aprendeu no treino é somado; o treino em andamento é o do aparelho usado por último. */
    if (window.Treino) {
      Object.entries(r.fazenda.bichos || {}).forEach(([id, meu]) => {
        const copias = comFazenda.map((lado) => (lado.fazenda.bichos || {})[id]).filter(Boolean);
        if (copias.length) window.Treino.unir(meu, copias, copias[0]);
      });
    }
    maiores(r.vila.predios, antiga.predios);
    r.vila.armazem = Math.max(r.vila.armazem, antiga.armazem);
    Object.assign(r.vila.marcos, antiga.marcos);
    if (antiga.presente.data > r.vila.presente.data) r.vila.presente = Object.assign({}, antiga.presente);
    if (!r.config.interesses.length) r.config.interesses = outro.config.interesses.slice();
    return r;
  };

  /* Aplica dados vindos do servidor. Com "unirAoAtual", combina-os com o que há no aparelho. */
  BL.receber = function (dados, unirAoAtual, enviar) {
    const recebido = normalizar(dados);
    BL.estado = unirAoAtual ? BL.unir(BL.estado, recebido) : recebido;
    const texto = JSON.stringify(BL.estado);
    gravado = texto;
    gravar(chaveDe(perfil), texto);
    if (enviar) BL.definirMeta(Object.assign(BL.meta(), { pendente: true }));
  };

  BL.importar = function (texto) {
    const dados = JSON.parse(texto);
    if (!objeto(dados) || dados.v !== 1 || typeof dados.xp !== 'number') throw new Error('Arquivo inválido');
    BL.estado = normalizar(dados);
    BL.atualizarDia();
    BL.salvar();
  };
  BL.zerar = function () {
    const nome = BL.estado.nome;
    BL.estado = estadoInicial();
    if (perfil) BL.estado.nome = nome;
    BL.salvar();
  };

  /* Vira o dia: reinicia as missões e verifica a ofensiva. */
  BL.atualizarDia = function () {
    const e = BL.estado, hoje = BL.dia();
    if (e.diario.data !== hoje) e.diario = { data: hoje, xp: 0, licoes: 0, perfeitas: 0, resgatadas: {}, partidas: 0, toques: 0 };
    const o = e.ofensiva;
    if (o.ultimo) {
      const perdidos = BL.diasEntre(o.ultimo, hoje) - 1;
      if (perdidos > 0 && o.dias > 0) {
        if (o.protecoes >= perdidos) {
          o.protecoes -= perdidos;
          for (let i = 1; i <= perdidos; i++) o.protegidos[BL.somarDias(o.ultimo, i)] = true;
          o.ultimo = BL.somarDias(hoje, -1);
        } else {
          o.dias = 0;
        }
      }
    }
    BL.atualizarCoracoes();
    BL.salvar();
  };

  BL.atualizarCoracoes = function () {
    const e = BL.estado;
    if (e.coracoes >= BL.MAX_CORACOES) return;
    const n = Math.floor((Date.now() - e.coracaoEm) / BL.MS_CORACAO);
    if (n > 0) {
      e.coracoes = Math.min(BL.MAX_CORACOES, e.coracoes + n);
      e.coracaoEm += n * BL.MS_CORACAO;
      BL.salvar();
    }
  };
  BL.perderCoracao = function () {
    const e = BL.estado;
    if (e.config.coracoesInfinitos || e.coracoes <= 0) return;
    if (e.coracoes >= BL.MAX_CORACOES) e.coracaoEm = Date.now();
    e.coracoes--;
    BL.salvar();
  };
  BL.ganharCoracao = function (n = 1) {
    BL.estado.coracoes = Math.min(BL.MAX_CORACOES, BL.estado.coracoes + n);
    BL.salvar();
  };
  BL.semCoracoes = () => !BL.estado.config.coracoesInfinitos && BL.estado.coracoes <= 0;

  /* Registra XP e ofensiva. Retorna verdadeiro se a ofensiva aumentou. */
  BL.registrarAtividade = function (xp) {
    BL.atualizarDia();
    const e = BL.estado, hoje = BL.dia(), o = e.ofensiva;
    e.xp += xp;
    e.xpPorDia[hoje] = (e.xpPorDia[hoje] || 0) + xp;
    e.diario.xp += xp;
    let aumentou = false;
    if (o.ultimo !== hoje) {
      o.dias = o.ultimo === BL.somarDias(hoje, -1) && o.dias > 0 ? o.dias + 1 : 1;
      o.ultimo = hoje;
      o.recorde = Math.max(o.recorde, o.dias);
      aumentou = true;
    }
    BL.salvar();
    return aumentou;
  };

  /* Força de memória de cada palavra, de 0 a 5. */
  BL.registrarPalavra = function (en, acertou) {
    if (!BL.palavras.has(en)) return;
    const p = BL.estado.palavras[en] || (BL.estado.palavras[en] = { f: 0, visto: 0 });
    p.f = Math.max(0, Math.min(5, p.f + (acertou ? 1 : -1)));
    p.visto = Date.now();
  };
  /* A força diminui um ponto a cada quatro dias sem revisão. */
  BL.forca = function (en) {
    const p = BL.estado.palavras[en];
    if (!p) return 0;
    return Math.max(0, p.f - Math.floor((Date.now() - p.visto) / (4 * 86400000)));
  };

  BL.Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  /* ---------- Mascote: Capi, a capivara ---------- */
  BL.mascote = function (humor = 'normal', tamanho = 96) {
    const olhos = {
      normal: '<circle cx="43" cy="50" r="5"/><circle cx="77" cy="50" r="5"/><circle cx="45" cy="48" r="1.6" fill="#fff"/><circle cx="79" cy="48" r="1.6" fill="#fff"/>',
      feliz: '<path d="M36 52q7-10 14 0M70 52q7-10 14 0" fill="none" stroke="#2b1a10" stroke-width="4" stroke-linecap="round"/>',
      triste: '<circle cx="43" cy="53" r="4.5"/><circle cx="77" cy="53" r="4.5"/><path d="M35 44l13-5M85 44l-13-5" stroke="#2b1a10" stroke-width="3" stroke-linecap="round"/>'
    }[humor] || '';
    const boca = humor === 'triste' ? 'M51 93q9-8 18 0' : humor === 'feliz' ? 'M49 87q11 15 22 0z' : 'M51 88q9 8 18 0';
    return '<svg class="mascote" viewBox="0 0 120 120" width="' + tamanho + '" height="' + tamanho + '" role="img" aria-label="Capi, a capivara">' +
      '<g class="orelha"><ellipse cx="28" cy="27" rx="11" ry="13" fill="#8a5a34"/><ellipse cx="28" cy="29" rx="5" ry="7" fill="#5e3a20"/></g>' +
      '<g class="orelha direita"><ellipse cx="92" cy="27" rx="11" ry="13" fill="#8a5a34"/><ellipse cx="92" cy="29" rx="5" ry="7" fill="#5e3a20"/></g>' +
      '<rect x="18" y="20" width="84" height="92" rx="40" fill="#b57a47"/>' +
      '<rect x="32" y="62" width="56" height="43" rx="21" fill="#d6a06b"/>' +
      '<g fill="#2b1a10"><g class="olhos">' + olhos + '</g><ellipse cx="50" cy="73" rx="4" ry="3"/><ellipse cx="70" cy="73" rx="4" ry="3"/></g>' +
      '<path d="' + boca + '" fill="' + (humor === 'feliz' ? '#7a2e24' : 'none') + '" stroke="#2b1a10" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="31" cy="67" r="6" fill="#ff8a80" opacity=".55"/><circle cx="89" cy="67" r="6" fill="#ff8a80" opacity=".55"/>' +
      '<path class="folha" d="M44 21q16-17 32 0q-16 8-32 0z" fill="#58cc02"/></svg>';
  };

  /* ---------- Personagens com folha de poses (js/poses.js) ---------- */
  /* O personagem fica com "altura" unidades, centralizado em x = 0 e com os pés em y = chao. Sem folha, retorna vazio. */
  BL.pose = function (id, altura, chao) {
    const p = window.POSES && window.POSES[id];
    if (!p) return '';
    const k = altura / p.corpo, n = (v) => v.toFixed(2);
    return '<svg class="pose pose-' + id + '" x="' + n(-p.x * k) + '" y="' + n(chao - p.y * k) + '" width="' + n(p.l * k) + '" height="' + n(p.a * k) +
      '" viewBox="0 0 ' + p.l + ' ' + p.a + '" overflow="hidden" aria-hidden="true"><image href="imagens/' + id + '-poses.webp" width="' + p.l * p.n + '" height="' + p.a +
      '" style="--l:' + p.l + 'px"/></svg>';
  };

  /* ---------- Confete ---------- */
  BL.confete = function () {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = BL.el('<canvas class="confete" aria-hidden="true"></canvas>');
    document.body.appendChild(c);
    c.width = innerWidth; c.height = innerHeight;
    const x = c.getContext('2d');
    const cores = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b', '#ce82ff', '#ff9600'];
    const pecas = Array.from({ length: 140 }, () => ({
      x: Math.random() * c.width, y: -Math.random() * c.height * 0.7,
      vx: Math.random() * 3 - 1.5, vy: 2 + Math.random() * 4,
      a: Math.random() * 6, va: Math.random() * 0.3 - 0.15,
      t: 6 + Math.random() * 7, cor: cores[Math.floor(Math.random() * cores.length)]
    }));
    const fim = Date.now() + 3200;
    (function quadro() {
      x.clearRect(0, 0, c.width, c.height);
      pecas.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.a += p.va;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a);
        x.fillStyle = p.cor; x.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2); x.restore();
      });
      if (Date.now() < fim) requestAnimationFrame(quadro); else c.remove();
    })();
  };

  /* ---------- Janela de diálogo ---------- */
  /* "conteudo" aparece acima do título (ilustrações); "corpo", entre o texto e os botões. */
  BL.dialogo = function ({ titulo, texto = '', conteudo = '', corpo = '', botoes }) {
    return new Promise((resolver) => {
      const antes = document.activeElement;
      const d = BL.el('<div class="veu" role="dialog" aria-modal="true"><div class="dialogo">' + conteudo +
        '<h2></h2><p></p>' + corpo + '<div class="dialogo-botoes"></div></div></div>');
      d.querySelector('h2').textContent = titulo;
      d.querySelector('p').textContent = texto;
      botoes.forEach((b) => {
        const botao = BL.el('<button type="button" class="botao ' + (b.classe || '') + '"></button>');
        botao.textContent = b.rotulo;
        botao.disabled = !!b.desativado;
        botao.addEventListener('click', () => { d.remove(); if (antes && antes.focus) antes.focus(); resolver(b.valor); });
        d.querySelector('.dialogo-botoes').appendChild(botao);
      });
      document.body.appendChild(d);
      const primeiro = d.querySelector('.dialogo-botoes button:not(:disabled)');
      if (primeiro) primeiro.focus({ preventScroll: true });
    });
  };

  BL.aviso = function (texto) {
    const a = BL.el('<div class="aviso" role="status"></div>');
    a.textContent = texto;
    document.body.appendChild(a);
    setTimeout(() => a.remove(), 2800);
  };
})();
