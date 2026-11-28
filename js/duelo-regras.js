/* Duelo de captura: um animal contra um animal selvagem. Os dois se movem e golpeiam sozinhos; o
   jogador decide quando disparar o golpe especial e quando desviar. Ver testes/duelo.js. */
(function (raiz) {
  'use strict';

  const F = typeof module !== 'undefined' && module.exports ? require('./fazenda-regras.js') : raiz.Fazenda;

  const PASSO = 1 / 60;
  const DURACAO = 60;
  const CAMPO = { l: 960, a: 560 };
  /* Área em que os animais se movem (posição dos pés). */
  const LIMITES = { x0: 90, x1: 870, y0: 215, y1: 505 };

  /* Atributos no nível 1. Mais próximos entre si do que no ataque às fazendas, para que todos sirvam. */
  const LUTADORES = {
    galo: { vida: 320, golpe: 17, ritmo: 0.9, vel: 190 },
    cabra: { vida: 345, golpe: 17.5, ritmo: 1, vel: 175 },
    falcao: { vida: 300, golpe: 17, ritmo: 0.9, vel: 225, voa: true },
    touro: { vida: 370, golpe: 18, ritmo: 1.15, vel: 150 },
    cao: { vida: 320, golpe: 17, ritmo: 0.9, vel: 200 }
  };
  /* Vantagens do animal selvagem e a frequência com que ele desvia do especial. */
  const SELVAGEM = { vida: 1.3, golpe: 1, especial: 0.8, esquiva: 0.3 };

  const GOLPE = { duracao: 0.46, impacto: 0.24, alcance: 135, faixa: 45 };
  /* "trava": instante da carga em que a mira para de acompanhar o adversário. */
  const ESPECIAL = { carga: 1, trava: 0.55, duracao: 0.9, velocidade: 2400, meiaLargura: 70, sobra: 260, forca: 4.5, partes: 5, intervalo: 0.1 };
  const DESVIO = { duracao: 0.28, distancia: 185, protegido: 0.45, recarga: 2.2 };
  const ENERGIA = { porSegundo: 9, golpeDado: 7, golpeRecebido: 5, interrompido: 60 };

  const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
  const dentro = (p) => ({ x: limitar(p.x, LIMITES.x0, LIMITES.x1), y: limitar(p.y, LIMITES.y0, LIMITES.y1) });

  /* Atributos de um animal do jogador no nível informado. */
  function atributos(id, nivel) {
    const m = LUTADORES[id], k = F.fator(nivel);
    return { vida: Math.round(m.vida * k), golpe: m.golpe * k, especial: m.golpe * k * ESPECIAL.forca };
  }

  function lutador(id, nivel, k, selvagem, x, y) {
    const m = LUTADORES[id], v = selvagem ? SELVAGEM : { vida: 1, golpe: 1, especial: 1 };
    const vida = Math.round(m.vida * k * v.vida), golpe = m.golpe * k * v.golpe;
    return {
      id, nivel, selvagem, x, y, vida, total: vida, golpe, especial: m.golpe * k * ESPECIAL.forca * v.especial,
      ritmo: m.ritmo, vel: m.vel, voa: !!m.voa, energia: 0, estado: 'livre', t: 0, espera: 0.4, recarga: 0, protegido: 0,
      andando: false, plano: { tipo: 'aproximar', t: 2.5 }, mira: null, travada: false, jato: null, ferida: null, desvio: null, reacao: null, pensando: null
    };
  }

  /* media: nível médio dos animais do jogador; o selvagem acompanha metade desse avanço. */
  function criar(meu, nivel, selvagem, media = 1, sorteio = Math.random) {
    const n = F.nivelDoItem({ n: nivel });
    return {
      lutadores: [lutador(meu, n, F.fator(n), false, 250, 390), lutador(selvagem, 1, 1 + 0.05 * (media - 1), true, 710, 340)],
      sorteio, passos: 0, eventos: [], fim: false, vencedor: null, porTempo: false
    };
  }

  const aoAlcance = (a, b, folga = 1) => Math.abs(a.x - b.x) <= GOLPE.alcance * folga && Math.abs(a.y - b.y) <= GOLPE.faixa * folga;

  function planejar(d, f, outro, tipo) {
    if (tipo === 'aproximar') { f.plano = { tipo, t: 2.5 }; return; }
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

  /* Movimento e golpes automáticos. */
  function agir(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    /* Diante de um especial já mirado, o animal hesita: para escapar é preciso desviar. */
    const rapidez = (outro.estado === 'carga' && outro.travada) || outro.estado === 'jato' ? 0.2 : 1;
    f.plano.t -= PASSO;
    if (f.plano.tipo === 'esperar') {
      if (f.plano.t <= 0) planejar(d, f, outro, 'aproximar');
    } else if (f.plano.tipo === 'rodear') {
      caminhar(f, f.plano.ponto, 0.8 * rapidez);
      if (f.plano.t <= 0) planejar(d, f, outro, 'aproximar');
    } else {
      let lado = Math.sign(f.x - outro.x) || 1;
      const junto = GOLPE.alcance * 0.75;
      if (outro.x + lado * junto < LIMITES.x0 || outro.x + lado * junto > LIMITES.x1) lado = -lado;
      if (aoAlcance(f, outro)) {
        if (f.espera <= 0) { f.estado = 'golpe'; f.t = 0; f.acertou = false; d.eventos.push({ tipo: 'golpe', de: i }); }
      } else caminhar(f, { x: outro.x + lado * junto, y: outro.y }, rapidez);
      if (f.plano.t <= 0) planejar(d, f, outro, 'rodear');
    }
  }

  function ferir(d, i, dano, especial) {
    const f = d.lutadores[i];
    f.vida = Math.max(0, f.vida - dano);
    d.eventos.push({ tipo: 'dano', em: i, valor: Math.round(dano), especial });
  }

  const energizar = (f, quanto) => { if (f.estado !== 'carga' && f.estado !== 'jato') f.energia = Math.min(100, f.energia + quanto); };

  /* Dispara o golpe especial do lutador i, se houver energia. */
  function especial(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (d.fim || f.energia < 100 || (f.estado !== 'livre' && f.estado !== 'golpe')) return false;
    Object.assign(f, { estado: 'carga', t: 0, andando: false, travada: false, pensando: null, mira: { x: outro.x, y: outro.y } });
    d.eventos.push({ tipo: 'carga', de: i });
    return true;
  }

  /* Salto para o lado, que escapa de golpes e de especiais. */
  function desviar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (d.fim || f.recarga > 0 || (f.estado !== 'livre' && f.estado !== 'golpe')) return false;
    /* O salto é perpendicular à linha da ameaça, para o lado com mais espaço. */
    const ameaca = outro.estado === 'jato' ? outro.jato.mira : outro.estado === 'carga' ? outro.mira : f;
    const dx = ameaca.x - outro.x, dy = ameaca.y - outro.y, n = Math.hypot(dx, dy) || 1;
    const opcoes = [1, -1].map((s) => dentro({ x: f.x - dy / n * DESVIO.distancia * s, y: f.y + dx / n * DESVIO.distancia * s }));
    const folga = (p) => Math.abs((p.x - outro.x) * dy - (p.y - outro.y) * dx) / n;
    const dif = folga(opcoes[0]) - folga(opcoes[1]);
    const para = opcoes[Math.abs(dif) > 20 ? (dif > 0 ? 0 : 1) : d.sorteio() < 0.5 ? 0 : 1];
    Object.assign(f, { estado: 'desvio', t: 0, andando: false, recarga: DESVIO.recarga, protegido: DESVIO.protegido, reacao: null, desvio: { de: { x: f.x, y: f.y }, para } });
    d.eventos.push({ tipo: 'desvio', de: i });
    return true;
  }

  function carregar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (!f.travada) {
      /* Quem salta no instante da mira deixa-a no ponto de partida. */
      const p = outro.estado === 'desvio' ? outro.desvio.de : outro;
      f.mira = { x: p.x, y: p.y };
      if (f.t >= ESPECIAL.trava) {
        f.travada = true;
        d.eventos.push({ tipo: 'trava', de: i });
        if (outro.selvagem && d.sorteio() < SELVAGEM.esquiva) outro.reacao = 0.05 + d.sorteio() * 0.2;
      }
    }
    if (f.t >= ESPECIAL.carga) {
      Object.assign(f, { estado: 'jato', t: 0, energia: 0, jato: { mira: f.mira, acertou: false } });
      d.eventos.push({ tipo: 'jato', de: i });
    }
  }

  /* Comprimento do jato no instante t, medido no chão. */
  const alcanceDoJato = (f) => Math.min(ESPECIAL.velocidade * f.t, Math.hypot(f.jato.mira.x - f.x, f.jato.mira.y - f.y) + ESPECIAL.sobra);

  function jorrar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (!f.jato.acertou && outro.protegido <= 0) {
      const dx = f.jato.mira.x - f.x, dy = f.jato.mira.y - f.y, n = Math.hypot(dx, dy) || 1;
      const ao = ((outro.x - f.x) * dx + (outro.y - f.y) * dy) / n, lado = Math.abs((outro.x - f.x) * dy - (outro.y - f.y) * dx) / n;
      if (ao >= 0 && ao <= alcanceDoJato(f) + 40 && lado <= ESPECIAL.meiaLargura) {
        f.jato.acertou = true;
        outro.ferida = { restam: ESPECIAL.partes, proximo: 0, valor: f.especial / ESPECIAL.partes, dx: dx / n, dy: dy / n };
        d.eventos.push({ tipo: 'contato', em: 1 - i });
        /* Quem já está disparando mantém o próprio jato; os demais são interrompidos. */
        if (outro.estado !== 'jato') {
          if (outro.estado === 'carga') outro.energia = ENERGIA.interrompido;
          Object.assign(outro, { estado: 'atingido', t: 0, andando: false, reacao: null });
        }
      }
    }
    if (f.t >= ESPECIAL.duracao) {
      d.eventos.push({ tipo: 'secou', de: i, acertou: f.jato.acertou });
      f.estado = 'livre';
      f.t = 0;
      planejar(d, f, outro, 'rodear');
    }
  }

  /* O selvagem escolhe quando usar o especial e se desvia do especial do jogador. */
  function pensar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (f.reacao !== null && (f.reacao -= PASSO) <= 0) { f.reacao = null; desviar(d, i); }
    if (f.energia < 100) return;
    if (f.pensando === null) f.pensando = 0.4 + d.sorteio() * 1.2;
    f.pensando -= PASSO;
    if (f.pensando <= 0 && outro.estado !== 'jato') especial(d, i);
  }

  function avancar(d) {
    if (d.fim) return;
    d.passos++;
    d.lutadores.forEach((f, i) => {
      const outro = d.lutadores[1 - i];
      f.andando = false;
      f.t += PASSO;
      f.espera = Math.max(0, f.espera - PASSO);
      f.recarga = Math.max(0, f.recarga - PASSO);
      f.protegido = Math.max(0, f.protegido - PASSO);
      energizar(f, ENERGIA.porSegundo * PASSO);
      if (f.selvagem) pensar(d, i);
      if (f.estado === 'livre') agir(d, i);
      else if (f.estado === 'golpe') {
        if (!f.acertou && f.t >= GOLPE.impacto) {
          f.acertou = true;
          if (aoAlcance(f, outro, 1.25) && outro.protegido <= 0) {
            ferir(d, 1 - i, f.golpe * (0.85 + d.sorteio() * 0.3), false);
            energizar(f, ENERGIA.golpeDado);
            energizar(outro, ENERGIA.golpeRecebido);
          }
        }
        if (f.t >= GOLPE.duracao) { f.estado = 'livre'; f.t = 0; f.espera = f.ritmo; planejar(d, f, outro, 'rodear'); }
      } else if (f.estado === 'carga') carregar(d, i);
      else if (f.estado === 'jato') jorrar(d, i);
      else if (f.estado === 'desvio') {
        const p = Math.min(1, f.t / DESVIO.duracao), k = 1 - (1 - p) * (1 - p), { de, para } = f.desvio;
        f.x = de.x + (para.x - de.x) * k;
        f.y = de.y + (para.y - de.y) * k;
        if (p >= 1) { f.estado = 'livre'; f.t = 0; f.plano = { tipo: 'esperar', t: 0.45 }; }
      } else if (f.estado === 'atingido') {
        if (f.ferida) Object.assign(f, dentro({ x: f.x + f.ferida.dx * 130 * PASSO, y: f.y + f.ferida.dy * 130 * PASSO }));
        else if (f.t >= 0.75) { f.estado = 'livre'; f.t = 0; planejar(d, f, outro, 'rodear'); }
      }
    });
    /* O dano do especial é aplicado em partes, enquanto a água atinge o alvo. */
    d.lutadores.forEach((f, i) => {
      if (!f.ferida || (f.ferida.proximo -= PASSO) > 0) return;
      ferir(d, i, f.ferida.valor, true);
      f.ferida.proximo = ESPECIAL.intervalo;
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

  const Duelo = { PASSO, DURACAO, CAMPO, LIMITES, LUTADORES, SELVAGEM, GOLPE, ESPECIAL, DESVIO, atributos, criar, avancar, especial, desviar, alcanceDoJato };
  if (typeof module !== 'undefined' && module.exports) module.exports = Duelo;
  else raiz.Duelo = Duelo;
})(typeof window !== 'undefined' ? window : globalThis);
