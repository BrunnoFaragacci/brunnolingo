/* Duelo de captura: um animal contra um animal selvagem. Os dois se movem e golpeiam sozinhos; o
   jogador decide quando usar os três golpes especiais e quando desviar. Ver testes/duelo.js. */
(function (raiz) {
  'use strict';

  const F = typeof module !== 'undefined' && module.exports ? require('./fazenda-regras.js') : raiz.Fazenda;

  const PASSO = 1 / 60;
  const DURACAO = 75;
  const CAMPO = { l: 960, a: 560 };
  /* Área em que os animais se movem (posição dos pés). */
  const LIMITES = { x0: 90, x1: 870, y0: 215, y1: 505 };

  /* Atributos no nível 1. Mais próximos entre si do que no ataque às fazendas, para que todos sirvam. */
  const LUTADORES = {
    galo: { vida: 380, golpe: 17, ritmo: 0.9, vel: 190 },
    cabra: { vida: 410, golpe: 17.5, ritmo: 1, vel: 175 },
    falcao: { vida: 360, golpe: 17, ritmo: 0.9, vel: 225, voa: true },
    touro: { vida: 435, golpe: 18, ritmo: 1.15, vel: 150 },
    cao: { vida: 380, golpe: 17, ritmo: 0.9, vel: 200 }
  };
  /* Vantagens do animal selvagem e a frequência com que ele desvia dos especiais. */
  const SELVAGEM = { vida: 1.25, golpe: 1, especial: 0.82, esquiva: 0.28 };

  /* Golpes especiais. custo: energia; carga: preparo; trava: instante em que a mira para de acompanhar;
     recuo: tempo em que quem lançou fica parado; forca: dano em múltiplos do golpe comum. */
  const GOLPES_ESPECIAIS = {
    agua: { nome: 'Jato d’água', ingles: 'Water jet', icone: '💧', custo: 60, carga: 1, trava: 0.55, recuo: 0.9, duracao: 0.9, forca: 3.8, largura: 70,
      resumo: 'Dois jatos que empurram e deixam o rival molhado.' },
    clones: { nome: 'Clones', ingles: 'Shadow clones', icone: '👥', custo: 40, carga: 0.35, trava: 9, recuo: 0.15, duracao: 0, forca: 0,
      resumo: 'Duas cópias confundem o rival e repetem o próximo golpe.' },
    fogo: { nome: 'Bola de fogo', ingles: 'Fireball', icone: '🔥', custo: 60, carga: 0.9, trava: 0.5, recuo: 0.35, duracao: 3, forca: 2.9, raio: 105, velocidade: 1000,
      resumo: 'Explode no rival e deixa o chão em chamas.' },
    gelo: { nome: 'Trilha de gelo', ingles: 'Ice trail', icone: '❄️', custo: 40, carga: 0.65, trava: 0.35, recuo: 0.3, duracao: 1.1, forca: 1.5, largura: 62, velocidade: 950,
      resumo: 'Corre pelo chão e congela o rival.' },
    pedras: { nome: 'Erupção de pedras', ingles: 'Rock burst', icone: '🪨', custo: 50, carga: 0.75, trava: 0.4, recuo: 0.35, duracao: 1, forca: 3, raio: 100, atraso: 0.3,
      resumo: 'Pedras surgem sob o rival e o lançam para o alto.' }
  };
  const PADRAO = ['agua', 'clones', 'gelo'];
  /* Combinações entre os golpes: o que o alvo precisa estar sofrendo para o golpe render mais. */
  const COMBOS = {
    gelo: { quando: 'molhado', vezes: 1.5, nome: 'Frozen solid!', pt: 'Congelamento reforçado!' },
    pedras: { quando: 'congelado', vezes: 1.6, nome: 'Shattered!', pt: 'Estilhaçou!' },
    fogo: { quando: 'congelado', vezes: 1.5, nome: 'Thermal shock!', pt: 'Choque térmico!' }
  };
  const GOLPE = { duracao: 0.46, impacto: 0.24, alcance: 135, faixa: 45 };
  const DESVIO = { duracao: 0.28, distancia: 190, protegido: 0.45, recarga: 2.2 };
  const ENERGIA = { inicial: 20, porSegundo: 10, golpeDado: 7, golpeRecebido: 5, devolvida: 0.6 };
  const CLONES = { quantos: 2, vida: 9, forca: 0.35, afastamento: 115 };
  const ESTADOS = { molhado: 5, congelado: 1.6, congeladoMolhado: 2.6 };
  const CHAMAS = { raio: 85, duracao: 2.4, intervalo: 0.4, forca: 0.3 };

  const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
  const dentro = (p) => ({ x: limitar(p.x, LIMITES.x0, LIMITES.x1), y: limitar(p.y, LIMITES.y0, LIMITES.y1) });
  const escolher = (d, lista) => lista[Math.floor(d.sorteio() * lista.length) % lista.length];

  /* Três golpes conhecidos e diferentes; completa com o padrão o que faltar. */
  function validarGolpes(lista) {
    const bons = (Array.isArray(lista) ? lista : []).filter((g, i, l) => Object.prototype.hasOwnProperty.call(GOLPES_ESPECIAIS, g) && l.indexOf(g) === i);
    const reserva = PADRAO.concat(Object.keys(GOLPES_ESPECIAIS)).filter((g, i, l) => l.indexOf(g) === i && !bons.includes(g));
    return bons.concat(reserva).slice(0, 3);
  }

  /* Atributos de um animal do jogador no nível informado. */
  function atributos(id, nivel) {
    const m = LUTADORES[id], k = F.fator(nivel);
    return { vida: Math.round(m.vida * k), golpe: m.golpe * k };
  }

  function lutador(id, nivel, k, selvagem, golpes, x, y) {
    const m = LUTADORES[id], v = selvagem ? SELVAGEM : { vida: 1, golpe: 1, especial: 1 };
    const vida = Math.round(m.vida * k * v.vida);
    return {
      id, nivel, selvagem, golpes, x, y, vida, total: vida, golpe: m.golpe * k * v.golpe, forca: m.golpe * k * v.especial,
      ritmo: m.ritmo, vel: m.vel, voa: !!m.voa, energia: ENERGIA.inicial, estado: 'livre', t: 0, dura: 0, espera: 0.4, recarga: 0, protegido: 0, molhado: 0,
      andando: false, plano: { tipo: 'aproximar', t: 2.5 }, foco: null, especial: '', alvo: null, mira: null, travada: false, desvio: null, empurrao: null, ferida: null,
      clones: [], reacao: null, pensando: null, proximo: ''
    };
  }

  /* media: nível médio dos animais do jogador; o selvagem acompanha metade desse avanço. */
  function criar(meu, nivel, selvagem, media = 1, sorteio = Math.random, golpes = PADRAO) {
    const n = F.nivelDoItem({ n: nivel });
    /* O selvagem sorteia três golpes; como só os clones não atacam, ao menos dois são de ataque. */
    const baralho = Object.keys(GOLPES_ESPECIAIS).map((g) => [sorteio(), g]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    return {
      lutadores: [lutador(meu, n, F.fator(n), false, validarGolpes(golpes), 250, 390), lutador(selvagem, 1, 1 + 0.05 * (media - 1), true, baralho.slice(0, 3), 710, 340)],
      ataques: [], sorteio, passos: 0, serie: 0, eventos: [], fim: false, vencedor: null, porTempo: false
    };
  }

  /* Quem pode ser mirado em um lado: o animal e as suas cópias. */
  const presencas = (f) => [f, ...f.clones];
  const existe = (f, alvo) => alvo === f || f.clones.includes(alvo);
  const aoAlcance = (a, b, folga = 1) => Math.abs(a.x - b.x) <= GOLPE.alcance * folga && Math.abs(a.y - b.y) <= GOLPE.faixa * folga;

  function planejar(d, f, outro, tipo) {
    if (tipo === 'aproximar') { f.plano = { tipo, t: 2.5 }; f.foco = escolher(d, presencas(outro)); return; }
    let lado = Math.sign(f.x - outro.x) || 1;
    if (d.sorteio() < 0.25) lado = -lado;
    const afastamento = 220 + d.sorteio() * 140;
    let x = outro.x + lado * afastamento;
    if (x < LIMITES.x0 || x > LIMITES.x1) x = outro.x - lado * afastamento;
    f.plano = { tipo, t: 0.5 + d.sorteio() * 0.9, ponto: dentro({ x, y: LIMITES.y0 + d.sorteio() * (LIMITES.y1 - LIMITES.y0) }) };
  }

  function caminhar(f, destino, rapidez) {
    const dx = destino.x - f.x, dy = destino.y - f.y, dist = Math.hypot(dx, dy), passo = f.vel * rapidez * PASSO;
    if (dist < 4) return;
    const p = dentro({ x: f.x + dx / dist * Math.min(passo, dist), y: f.y + dy / dist * Math.min(passo, dist) });
    f.andando = Math.hypot(p.x - f.x, p.y - f.y) > passo * 0.15;
    f.x = p.x;
    f.y = p.y;
  }

  /* Há um especial mirado ou a caminho contra este lado? */
  const ameacado = (d, i) => {
    const outro = d.lutadores[1 - i];
    return (outro.estado === 'carga' && outro.travada) || d.ataques.some((a) => a.de !== i && a.t < 0.7);
  };

  /* Movimento e golpes comuns, automáticos. */
  function agir(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    /* Diante de um especial já mirado, o animal hesita: para escapar é preciso desviar. */
    const rapidez = ameacado(d, i) ? 0.2 : 1;
    if (!f.foco || !existe(outro, f.foco)) f.foco = escolher(d, presencas(outro));
    f.plano.t -= PASSO;
    if (f.plano.tipo === 'esperar') {
      if (f.plano.t <= 0) planejar(d, f, outro, 'aproximar');
    } else if (f.plano.tipo === 'rodear') {
      caminhar(f, f.plano.ponto, 0.8 * rapidez);
      if (f.plano.t <= 0) planejar(d, f, outro, 'aproximar');
    } else {
      const alvo = f.foco;
      let lado = Math.sign(f.x - alvo.x) || 1;
      const junto = GOLPE.alcance * 0.75;
      if (alvo.x + lado * junto < LIMITES.x0 || alvo.x + lado * junto > LIMITES.x1) lado = -lado;
      if (aoAlcance(f, alvo)) {
        if (f.espera <= 0) { f.estado = 'golpe'; f.t = 0; f.acertou = false; d.eventos.push({ tipo: 'golpe', de: i }); }
      } else caminhar(f, { x: alvo.x + lado * junto, y: alvo.y }, rapidez);
      if (f.plano.t <= 0) planejar(d, f, outro, 'rodear');
    }
  }

  function ferir(d, i, dano, especial) {
    const f = d.lutadores[i];
    f.vida = Math.max(0, f.vida - dano);
    d.eventos.push({ tipo: 'dano', em: i, valor: Math.round(dano), especial });
  }

  const energizar = (f, quanto) => { if (f.estado !== 'carga') f.energia = Math.min(100, f.energia + quanto); };

  function desfazerClone(d, i, clone) {
    const f = d.lutadores[i], n = f.clones.indexOf(clone);
    if (n < 0) return;
    f.clones.splice(n, 1);
    d.eventos.push({ tipo: 'sumiu', de: i, x: clone.x, y: clone.y });
  }

  function livrar(d, f, outro) {
    Object.assign(f, { estado: 'livre', t: 0, empurrao: null });
    planejar(d, f, outro, 'rodear');
  }

  /* Interrompe o que o animal fazia. Quem preparava um especial recupera parte da energia. */
  function interromper(f, estado, dura) {
    if (f.estado === 'carga') f.energia = Math.min(100, f.energia + GOLPES_ESPECIAIS[f.especial].custo * ENERGIA.devolvida);
    Object.assign(f, { estado, t: 0, dura, andando: false, reacao: null, empurrao: null });
  }

  /* ---------- Comandos ---------- */
  const podeAgir = (f) => f.estado === 'livre' || f.estado === 'golpe';
  /* Motivo pelo qual o golpe não pode ser usado agora, ou vazio. */
  function impedimento(d, i, tipo) {
    const f = d.lutadores[i], g = GOLPES_ESPECIAIS[tipo];
    if (d.fim || !g || !f.golpes.includes(tipo)) return 'indisponivel';
    if (!podeAgir(f)) return 'ocupado';
    if (tipo === 'clones' && f.clones.length) return 'ativo';
    return f.energia < g.custo ? 'energia' : '';
  }

  /* O golpe produziria uma combinação se acertasse o rival agora? */
  function combina(d, i, tipo) {
    const outro = d.lutadores[1 - i], c = COMBOS[tipo];
    return !!c && (c.quando === 'molhado' ? outro.molhado > 0.8 : outro.estado === 'congelado');
  }

  /* Usa um golpe especial do lutador i. */
  function especial(d, i, tipo) {
    if (impedimento(d, i, tipo)) return false;
    const f = d.lutadores[i], outro = d.lutadores[1 - i], alvo = escolher(d, presencas(outro));
    f.energia -= GOLPES_ESPECIAIS[tipo].custo;
    Object.assign(f, { estado: 'carga', especial: tipo, t: 0, andando: false, travada: false, pensando: null, alvo, mira: { x: alvo.x, y: alvo.y } });
    d.eventos.push({ tipo: 'carga', de: i, golpe: tipo });
    return true;
  }

  /* Salto para o lado, que escapa de golpes e de especiais. */
  function desviar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (d.fim || f.recarga > 0 || !podeAgir(f)) return false;
    /* O salto é perpendicular à linha da ameaça, para o lado com mais espaço. */
    const voando = d.ataques.find((a) => a.de !== i && a.t < 0.7);
    const origem = voando ? voando.origem : outro, ameaca = voando ? voando.mira : outro.estado === 'carga' ? outro.mira : f;
    const dx = ameaca.x - origem.x, dy = ameaca.y - origem.y, n = Math.hypot(dx, dy) || 1;
    const opcoes = [1, -1].map((s) => dentro({ x: f.x - dy / n * DESVIO.distancia * s, y: f.y + dx / n * DESVIO.distancia * s }));
    const folga = (p) => Math.abs((p.x - origem.x) * dy - (p.y - origem.y) * dx) / n;
    const dif = folga(opcoes[0]) - folga(opcoes[1]);
    const para = opcoes[Math.abs(dif) > 20 ? (dif > 0 ? 0 : 1) : d.sorteio() < 0.5 ? 0 : 1];
    Object.assign(f, { estado: 'desvio', t: 0, andando: false, recarga: DESVIO.recarga, protegido: DESVIO.protegido, reacao: null, desvio: { de: { x: f.x, y: f.y }, para } });
    d.eventos.push({ tipo: 'desvio', de: i });
    return true;
  }

  /* ---------- Cópias ---------- */
  /* Posição desejada de cada cópia: acima e abaixo do animal, trocando de lado junto às bordas. */
  function posicaoDoClone(f, c) {
    let y = f.y + c.lado * CLONES.afastamento;
    if (y < LIMITES.y0 || y > LIMITES.y1) y = f.y - c.lado * CLONES.afastamento * 2;
    return dentro({ x: f.x - c.lado * 40, y });
  }
  function criarClones(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    f.clones = Array.from({ length: CLONES.quantos }, (_, n) => ({ n: ++d.serie, lado: n ? 1 : -1, x: f.x, y: f.y, resta: CLONES.vida }));
    d.eventos.push({ tipo: 'clones', de: i });
    /* O adversário passa a não saber qual deles é o verdadeiro. */
    outro.foco = escolher(d, presencas(f));
    if (outro.estado === 'carga' && !outro.travada) outro.alvo = escolher(d, presencas(f));
  }
  function moverClones(d, i) {
    const f = d.lutadores[i];
    f.clones.slice().forEach((c) => {
      c.resta -= PASSO;
      if (c.resta <= 0) { desfazerClone(d, i, c); return; }
      const p = posicaoDoClone(f, c), k = Math.min(1, PASSO * 7);
      c.x += (p.x - c.x) * k;
      c.y += (p.y - c.y) * k;
    });
  }

  /* ---------- Especiais lançados ---------- */
  function carregar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i], g = GOLPES_ESPECIAIS[f.especial];
    if (!f.travada && f.especial !== 'clones') {
      if (!existe(outro, f.alvo)) f.alvo = outro;
      /* Quem salta no instante da mira deixa-a no ponto de partida. */
      const p = f.alvo === outro && outro.estado === 'desvio' ? outro.desvio.de : f.alvo;
      f.mira = { x: p.x, y: p.y };
      if (f.t >= g.trava) {
        f.travada = true;
        d.eventos.push({ tipo: 'trava', de: i, golpe: f.especial });
        if (outro.selvagem && d.sorteio() < SELVAGEM.esquiva) outro.reacao = 0.1 + d.sorteio() * 0.3;
      }
    }
    if (f.t >= g.carga) lancar(d, i);
  }

  /* Lança o especial. As cópias repetem o golpe, cada uma do seu lugar, com parte da força. */
  function lancar(d, i) {
    const f = d.lutadores[i], tipo = f.especial, g = GOLPES_ESPECIAIS[tipo];
    Object.assign(f, { estado: 'lancando', t: 0, dura: g.recuo });
    if (tipo === 'clones') { criarClones(d, i); return; }
    const copias = f.clones.length;
    [f, ...f.clones].forEach((origem, n) => {
      /* Os círculos das cópias cercam o alvo, para cobrir mais terreno. */
      const abertura = n && g.raio ? origem.lado * g.raio * 0.55 : 0;
      d.ataques.push({
        n: ++d.serie, tipo, de: i, origem: { x: origem.x, y: origem.y }, mira: dentro({ x: f.mira.x + abertura * 0.5, y: f.mira.y + abertura }),
        forca: f.forca * g.forca * (n ? CLONES.forca : 1), copia: n > 0, t: 0, atingidos: [], estourou: false, estourouEm: 0, acertou: false, pulso: 0
      });
    });
    d.eventos.push({ tipo: 'lancar', de: i, golpe: tipo, copias });
  }

  /* Distância percorrida por um golpe que avança em linha, medida no chão. */
  function alcance(a) {
    const g = GOLPES_ESPECIAIS[a.tipo], ate = Math.hypot(a.mira.x - a.origem.x, a.mira.y - a.origem.y);
    if (a.tipo === 'agua') return Math.min(2400 * a.t, ate + 260);
    return Math.min(g.velocidade * a.t, ate + (a.tipo === 'gelo' ? 140 : 0));
  }
  /* O ponto está sobre a linha já percorrida pelo golpe? */
  function naLinha(a, p, meia) {
    const dx = a.mira.x - a.origem.x, dy = a.mira.y - a.origem.y, n = Math.hypot(dx, dy) || 1;
    const ao = ((p.x - a.origem.x) * dx + (p.y - a.origem.y) * dy) / n, lado = Math.abs((p.x - a.origem.x) * dy - (p.y - a.origem.y) * dx) / n;
    return ao >= 0 && ao <= alcance(a) + 40 && lado <= meia;
  }

  /* Efeito de um especial sobre quem ele alcançou. */
  function acertar(d, a, alvo) {
    const i = 1 - a.de, f = d.lutadores[i];
    a.atingidos.push(alvo);
    if (alvo !== f) { desfazerClone(d, i, alvo); return; }
    a.acertou = true;
    const congelado = f.estado === 'congelado', valeu = combina(d, a.de, a.tipo);
    const dano = a.forca * (valeu ? COMBOS[a.tipo].vezes : 1);
    d.eventos.push({ tipo: 'contato', em: i, golpe: a.tipo });
    if (valeu) d.eventos.push({ tipo: 'combo', de: a.de, golpe: a.tipo });
    const lancando = f.estado === 'lancando';
    if (a.tipo === 'agua') {
      /* O dano do jato é aplicado em partes; a água empurra o alvo e o deixa molhado. */
      const dx = a.mira.x - a.origem.x, dy = a.mira.y - a.origem.y, n = Math.hypot(dx, dy) || 1;
      const resto = f.ferida ? f.ferida.valor * f.ferida.restam : 0;
      f.ferida = { restam: 5, proximo: 0, valor: (dano + resto) / 5 };
      f.molhado = ESTADOS.molhado;
      if (!lancando && !congelado) {
        interromper(f, 'atingido', 0.85);
        f.empurrao = { x: dx / n * 130, y: dy / n * 130, resta: 0.5 };
      }
      return;
    }
    ferir(d, i, dano, true);
    if (a.tipo === 'gelo') {
      const resto = congelado ? f.dura - f.t : 0;
      f.molhado = 0;
      interromper(f, 'congelado', Math.max(valeu ? ESTADOS.congeladoMolhado : ESTADOS.congelado, resto));
      d.eventos.push({ tipo: 'congelou', em: i });
      return;
    }
    /* Pedras e fogo derrubam o alvo; sobre o gelo, quebram-no. */
    if (!lancando) interromper(f, 'atingido', a.tipo === 'pedras' ? 0.8 : 0.5);
  }

  const emRaio = (alvo, p, raio) => Math.hypot(alvo.x - p.x, (alvo.y - p.y) * 1.3) <= raio;

  function avancarAtaque(d, a) {
    const g = GOLPES_ESPECIAIS[a.tipo], i = 1 - a.de, f = d.lutadores[i];
    a.t += PASSO;
    /* Cada golpe atinge cada um uma única vez. */
    const alvos = () => presencas(f).filter((p) => !a.atingidos.includes(p) && (p !== f || f.protegido <= 0));
    if (a.tipo === 'agua') {
      alvos().filter((p) => naLinha(a, p, g.largura)).forEach((p) => acertar(d, a, p));
    } else if (a.tipo === 'gelo') {
      /* O gelo só alcança enquanto a frente avança; o rastro que fica é inofensivo. */
      if (g.velocidade * a.t <= Math.hypot(a.mira.x - a.origem.x, a.mira.y - a.origem.y) + 180) {
        alvos().filter((p) => naLinha(a, p, g.largura)).forEach((p) => acertar(d, a, p));
      }
    } else if (a.tipo === 'pedras') {
      if (!a.estourou && a.t >= g.atraso) {
        a.estourou = true;
        a.estourouEm = a.t;
        d.eventos.push({ tipo: 'erupcao', x: a.mira.x, y: a.mira.y, de: a.de });
        alvos().filter((p) => emRaio(p, a.mira, g.raio)).forEach((p) => acertar(d, a, p));
      }
    } else if (!a.estourou) {
      /* A bola de fogo explode ao encostar em alguém ou ao chegar à mira. */
      const dist = Math.hypot(a.mira.x - a.origem.x, a.mira.y - a.origem.y) || 1, k = alcance(a) / dist;
      const bola = { x: a.origem.x + (a.mira.x - a.origem.x) * k, y: a.origem.y + (a.mira.y - a.origem.y) * k };
      const tocou = alvos().find((p) => emRaio(p, bola, 55));
      if (tocou || k >= 0.999) {
        a.estourou = true;
        a.estourouEm = a.t;
        a.mira = tocou ? { x: tocou.x, y: tocou.y } : bola;
        d.eventos.push({ tipo: 'explosao', x: a.mira.x, y: a.mira.y, de: a.de });
        alvos().filter((p) => emRaio(p, a.mira, g.raio)).forEach((p) => acertar(d, a, p));
      }
    } else if (a.t - a.estourouEm <= CHAMAS.duracao) {
      /* O chão em chamas queima quem permanece nele. */
      a.pulso += PASSO;
      if (a.pulso >= CHAMAS.intervalo) {
        a.pulso = 0;
        if (f.protegido <= 0 && emRaio(f, a.mira, CHAMAS.raio)) ferir(d, i, a.forca / g.forca * CHAMAS.forca, true);
        f.clones.filter((c) => emRaio(c, a.mira, CHAMAS.raio)).forEach((c) => desfazerClone(d, i, c));
      }
    }
  }
  const acabou = (a) => (a.tipo === 'fogo' ? a.estourou && a.t - a.estourouEm > CHAMAS.duracao : a.t >= GOLPES_ESPECIAIS[a.tipo].duracao);

  /* ---------- O selvagem ---------- */
  /* Aproveita uma combinação possível; senão, escolhe um dos seus golpes e junta energia para ele. */
  function pensar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (f.reacao !== null && (f.reacao -= PASSO) <= 0) { f.reacao = null; desviar(d, i); }
    const combo = f.golpes.find((g) => combina(d, i, g) && f.energia >= GOLPES_ESPECIAIS[g].custo);
    if (combo) f.proximo = combo;
    else if (!f.proximo || (f.proximo === 'clones' && f.clones.length)) {
      const ataques = f.golpes.filter((g) => g !== 'clones');
      f.proximo = f.golpes.includes('clones') && !f.clones.length && d.sorteio() < 0.5 ? 'clones' : escolher(d, ataques);
    }
    if (impedimento(d, i, f.proximo)) return;
    if (f.pensando === null) f.pensando = 0.4 + d.sorteio() * 1.1;
    f.pensando -= PASSO;
    if (f.pensando <= 0 && outro.estado !== 'lancando' && especial(d, i, f.proximo)) f.proximo = '';
  }

  function avancar(d) {
    if (d.fim) return;
    d.passos++;
    d.lutadores.forEach((f, i) => {
      const outro = d.lutadores[1 - i];
      f.andando = false;
      f.t += PASSO;
      ['espera', 'recarga', 'protegido', 'molhado'].forEach((k) => { f[k] = Math.max(0, f[k] - PASSO); });
      energizar(f, ENERGIA.porSegundo * PASSO);
      if (f.selvagem) pensar(d, i);
      if (f.estado === 'livre') agir(d, i);
      else if (f.estado === 'golpe') {
        if (!f.acertou && f.t >= GOLPE.impacto) {
          f.acertou = true;
          const alvo = f.foco && existe(outro, f.foco) ? f.foco : outro;
          if (aoAlcance(f, alvo, 1.25)) {
            if (alvo !== outro) desfazerClone(d, 1 - i, alvo);
            else if (outro.protegido <= 0) {
              ferir(d, 1 - i, f.golpe * (0.85 + d.sorteio() * 0.3), false);
              energizar(f, ENERGIA.golpeDado);
              energizar(outro, ENERGIA.golpeRecebido);
            }
          }
        }
        if (f.t >= GOLPE.duracao) { f.espera = f.ritmo; livrar(d, f, outro); }
      } else if (f.estado === 'carga') carregar(d, i);
      else if (f.estado === 'lancando') { if (f.t >= f.dura) livrar(d, f, outro); }
      else if (f.estado === 'desvio') {
        const p = Math.min(1, f.t / DESVIO.duracao), k = 1 - (1 - p) * (1 - p), { de, para } = f.desvio;
        f.x = de.x + (para.x - de.x) * k;
        f.y = de.y + (para.y - de.y) * k;
        if (p >= 1) { f.estado = 'livre'; f.t = 0; f.plano = { tipo: 'esperar', t: 0.45 }; }
      } else {
        /* Atingido ou congelado. */
        if (f.empurrao) {
          Object.assign(f, dentro({ x: f.x + f.empurrao.x * PASSO, y: f.y + f.empurrao.y * PASSO }));
          if ((f.empurrao.resta -= PASSO) <= 0) f.empurrao = null;
        }
        if (f.t >= f.dura) livrar(d, f, outro);
      }
      moverClones(d, i);
    });
    d.ataques.forEach((a) => avancarAtaque(d, a));
    d.ataques = d.ataques.filter((a) => {
      if (!acabou(a)) return true;
      d.eventos.push({ tipo: 'secou', de: a.de, golpe: a.tipo, acertou: a.acertou, copia: a.copia, x: a.mira.x, y: a.mira.y });
      return false;
    });
    d.lutadores.forEach((f, i) => {
      if (!f.ferida || (f.ferida.proximo -= PASSO) > 0) return;
      ferir(d, i, f.ferida.valor, true);
      f.ferida.proximo = 0.1;
      if (--f.ferida.restam <= 0) f.ferida = null;
    });
    const [eu, ele] = d.lutadores;
    d.porTempo = d.passos * PASSO >= DURACAO && eu.vida > 0 && ele.vida > 0;
    if (eu.vida <= 0 || ele.vida <= 0 || d.porTempo) {
      d.fim = true;
      d.vencedor = ele.vida <= 0 ? 0 : 1;
      d.eventos.push({ tipo: 'fim', vencedor: d.vencedor });
    }
  }

  const Duelo = {
    PASSO, DURACAO, CAMPO, LIMITES, LUTADORES, SELVAGEM, GOLPES_ESPECIAIS, PADRAO, COMBOS, GOLPE, DESVIO, ENERGIA, CLONES, ESTADOS, CHAMAS,
    validarGolpes, atributos, criar, avancar, especial, impedimento, combina, desviar, alcance
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Duelo;
  else raiz.Duelo = Duelo;
})(typeof window !== 'undefined' ? window : globalThis);
