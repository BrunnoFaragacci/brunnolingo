/* Duelo de captura: um animal contra um animal selvagem. Os dois se movem e golpeiam sozinhos; o
   jogador decide quando usar os golpes especiais e quando desviar. O mesmo motor move o combate livre
   do campo de treino. Ver testes/duelo.js. */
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
  /* Alvo parado do combate livre. */
  const BONECO = { vida: 700, golpe: 0, ritmo: 9, vel: 120 };
  /* Vantagens do animal selvagem e a frequência com que ele desvia dos especiais ou os enfrenta com um jato. */
  const SELVAGEM = { vida: 1.25, golpe: 1, especial: 0.82, esquiva: 0.28, confronto: 0.4 };

  /* Golpes especiais. custo: energia; carga: preparo; trava: instante em que a mira para de acompanhar;
     recuo: tempo em que quem lançou fica ocupado; forca: dano em múltiplos do golpe comum;
     aula: minutos de treino para aprender (os que não a têm são conhecidos desde o início).
     forma: "jato" (feixe em linha), "trilha", "bola", "area" (sobre o alvo), "volta" (ao redor de quem
     lança), "corpo" (o próprio animal avança), "orbes", "dreno" ou "apoio" (não atinge o rival). */
  const GOLPES_ESPECIAIS = {
    agua: { nome: 'Jato d’água', ingles: 'Water jet', icone: '💧', forma: 'jato', custo: 60, carga: 1, trava: 0.55, recuo: 0.9, duracao: 0.9, forca: 3.8, largura: 70, velocidade: 2400,
      partes: 5, atordoa: 0.85, empurrao: 130, molha: true, resumo: 'Dois jatos que empurram e deixam o rival molhado.' },
    clones: { nome: 'Clones', ingles: 'Shadow clones', icone: '👥', forma: 'apoio', custo: 40, carga: 0.35, trava: 9, recuo: 0.15, duracao: 0, forca: 0,
      resumo: 'Duas cópias confundem o rival e repetem o próximo golpe.' },
    fogo: { nome: 'Bola de fogo', ingles: 'Fireball', icone: '🔥', forma: 'bola', custo: 60, carga: 0.9, trava: 0.5, recuo: 0.35, duracao: 3, forca: 2.9, raio: 105, velocidade: 1000,
      atordoa: 0.5, quebra: true, resumo: 'Explode no rival e deixa o chão em chamas.' },
    gelo: { nome: 'Trilha de gelo', ingles: 'Ice trail', icone: '❄️', forma: 'trilha', custo: 40, carga: 0.65, trava: 0.35, recuo: 0.3, duracao: 1.1, forca: 1.5, largura: 62, velocidade: 950,
      resumo: 'Corre pelo chão e congela o rival.' },
    pedras: { nome: 'Erupção de pedras', ingles: 'Rock burst', icone: '🪨', forma: 'area', custo: 50, carga: 0.75, trava: 0.4, recuo: 0.35, duracao: 1, forca: 3, raio: 100, atraso: 0.3,
      atordoa: 0.8, quebra: true, resumo: 'Pedras surgem sob o rival e o lançam para o alto.' },

    investida: { nome: 'Ataque rápido', ingles: 'Quick attack', icone: '💨', forma: 'corpo', aula: 5, custo: 25, carga: 0.15, trava: 0.1, recuo: 0.45, duracao: 0.45, forca: 1.4, largura: 75, percurso: 0.22, alem: 70,
      atordoa: 0.45, empurrao: 60, resumo: 'Um avanço veloz, quase impossível de evitar.' },
    descarga: { nome: 'Descarga elétrica', ingles: 'Discharge', icone: '🔆', forma: 'volta', aula: 5, custo: 45, carga: 0.55, trava: 0.3, recuo: 0.35, duracao: 0.6, forca: 2.3, raio: 180, abre: 0.18,
      atordoa: 0.8, empurrao: 40, resumo: 'Anéis elétricos atordoam quem estiver por perto.' },
    raio: { nome: 'Raio elétrico', ingles: 'Thunderbolt', icone: '⚡', forma: 'jato', aula: 15, custo: 50, carga: 0.6, trava: 0.35, recuo: 0.5, duracao: 0.4, forca: 3, largura: 55, velocidade: 20000,
      partes: 1, atordoa: 0.9, empurrao: 30, resumo: 'Atinge no mesmo instante e atordoa.' },
    rolamento: { nome: 'Rolamento', ingles: 'Rollout', icone: '🛞', forma: 'corpo', aula: 15, custo: 40, carga: 0.5, trava: 0.3, recuo: 0.8, duracao: 0.8, forca: 2.4, largura: 75, percurso: 0.6, alem: 160,
      atordoa: 0.7, empurrao: 150, quebra: true, resumo: 'Rola como uma bola e atropela o rival.' },
    redemoinho: { nome: 'Redemoinho', ingles: 'Whirlpool', icone: '🌊', forma: 'volta', aula: 15, custo: 55, carga: 0.7, trava: 0.3, recuo: 0.55, duracao: 0.9, forca: 2.6, raio: 220, abre: 0.35,
      atordoa: 0.7, empurrao: 170, molha: true, resumo: 'Braços de água giram ao redor, afastam e molham.' },
    escavar: { nome: 'Escavação', ingles: 'Dig', icone: '🕳️', forma: 'corpo', aula: 15, custo: 50, carga: 0.5, trava: 0.3, recuo: 1.15, duracao: 1.15, forca: 2.9, raio: 95, percurso: 0.9, oculto: true,
      atordoa: 0.8, resumo: 'Some sob a terra e surge debaixo do rival.' },
    lancachamas: { nome: 'Lança-chamas', ingles: 'Flamethrower', icone: '♨️', forma: 'jato', aula: 30, custo: 55, carga: 0.75, trava: 0.45, recuo: 1.1, duracao: 1.1, forca: 3.4, largura: 65, velocidade: 1100,
      partes: 8, atordoa: 0.9, empurrao: 50, resumo: 'Uma torrente de fogo contínua.' },
    salto: { nome: 'Salto esmagador', ingles: 'Body slam', icone: '🦘', forma: 'corpo', aula: 30, custo: 55, carga: 0.5, trava: 0.35, recuo: 1, duracao: 1, forca: 3.2, raio: 120, percurso: 0.75, oculto: true,
      atordoa: 0.8, quebra: true, resumo: 'Salta alto e cai com todo o peso, abrindo uma cratera.' },
    turbilhao: { nome: 'Giro de fogo', ingles: 'Fire spin', icone: '🌪️', forma: 'area', aula: 30, custo: 50, carga: 0.75, trava: 0.4, recuo: 0.35, duracao: 2.9, forca: 2.7, raio: 95, atraso: 0.35,
      prende: { tipo: 'giro', dura: 2.6, partes: 7, intervalo: 0.34 }, resumo: 'Um redemoinho de chamas aprisiona o rival.' },
    orbes: { nome: 'Rajada de orbes', ingles: 'Orb barrage', icone: '🟣', forma: 'orbes', aula: 30, custo: 55, carga: 0.8, trava: 0.4, recuo: 0.9, duracao: 1.2, forca: 3.5, quantos: 5, velocidade: 900,
      atordoa: 0.25, resumo: 'Cinco esferas perseguem o rival, uma após a outra.' },
    drenar: { nome: 'Dreno de energia', ingles: 'Energy drain', icone: '🩸', forma: 'dreno', aula: 30, custo: 40, carga: 0.5, trava: 0.3, recuo: 0.35, duracao: 2.3, forca: 2, alcance: 520, partes: 8, intervalo: 0.25,
      resumo: 'Um laço rouba vida e energia. O desvio o rompe.' },
    esfera: { nome: 'Prisão sombria', ingles: 'Shadow prison', icone: '🔮', forma: 'area', aula: 30, custo: 55, carga: 0.7, trava: 0.4, recuo: 0.35, duracao: 3.3, forca: 1.6, raio: 85, atraso: 0.35,
      prende: { tipo: 'esfera', dura: 3, partes: 4, intervalo: 0.65 }, resumo: 'Uma esfera escura ergue e segura o rival.' },
    psiquico: { nome: 'Raio psíquico', ingles: 'Psybeam', icone: '🌀', forma: 'jato', aula: 60, custo: 80, carga: 1.2, trava: 0.7, recuo: 0.8, duracao: 0.8, forca: 5, largura: 90, velocidade: 2600,
      partes: 5, atordoa: 1, empurrao: 190, resumo: 'O feixe mais poderoso, com um preparo longo.' },
    telecinese: { nome: 'Telecinese', ingles: 'Telekinesis', icone: '✋', forma: 'area', aula: 60, custo: 60, carga: 0.8, trava: 0.45, recuo: 1.2, duracao: 1.5, forca: 3.2, raio: 100, atraso: 0.1,
      ergue: 1.1, resumo: 'Ergue o rival no ar e o arremessa ao chão.' },
    tempestade: { nome: 'Tempestade de pedras', ingles: 'Rock storm', icone: '☄️', forma: 'area', aula: 60, custo: 75, carga: 1, trava: 0.6, recuo: 0.6, duracao: 2, forca: 5.2, raio: 160, atraso: 1.3,
      atordoa: 1, quebra: true, resumo: 'Rochas flutuam e desabam sobre uma área enorme.' },
    evolucao: { nome: 'Transformação', ingles: 'Evolution', icone: '✨', forma: 'apoio', aula: 60, custo: 60, carga: 0.8, trava: 9, recuo: 0.5, duracao: 0, forca: 0, efeito: 8,
      resumo: 'Cresce por oito segundos e causa 40% a mais de dano.' }
  };
  /* Golpes conhecidos desde o início. */
  const BASICOS = Object.keys(GOLPES_ESPECIAIS).filter((g) => !GOLPES_ESPECIAIS[g].aula);
  const PADRAO = ['agua', 'clones', 'gelo'];
  /* Combinações entre os golpes: o que o alvo precisa estar sofrendo para o golpe render mais. */
  const SUPER = { quando: 'molhado', vezes: 1.5, nome: 'Super effective!', pt: 'Supereficaz!' };
  const QUEBROU = { quando: 'congelado', vezes: 1.6, nome: 'Shattered!', pt: 'Estilhaçou!' };
  const CHOQUE_TERMICO = { quando: 'congelado', vezes: 1.5, nome: 'Thermal shock!', pt: 'Choque térmico!' };
  const CRITICO = { quando: 'preso', vezes: 1.4, nome: 'Critical hit!', pt: 'Golpe crítico!' };
  const COMBOS = {
    gelo: { quando: 'molhado', vezes: 1.5, nome: 'Frozen solid!', pt: 'Congelamento reforçado!' },
    raio: SUPER, descarga: SUPER,
    pedras: QUEBROU, salto: QUEBROU, rolamento: QUEBROU,
    fogo: CHOQUE_TERMICO, lancachamas: CHOQUE_TERMICO,
    psiquico: CRITICO, tempestade: CRITICO, orbes: CRITICO
  };
  const GOLPE = { duracao: 0.46, impacto: 0.24, alcance: 135, faixa: 45 };
  const DESVIO = { duracao: 0.28, distancia: 190, protegido: 0.45, recarga: 2.2 };
  const ENERGIA = { inicial: 20, porSegundo: 10, golpeDado: 7, golpeRecebido: 5, devolvida: 0.6 };
  const CLONES = { quantos: 2, vida: 9, forca: 0.35, afastamento: 115 };
  const ESTADOS = { molhado: 5, congelado: 1.6, congeladoMolhado: 2.6 };
  const CHAMAS = { raio: 85, duracao: 2.4, intervalo: 0.4, forca: 0.3 };
  /* Dois jatos opostos medem forças; o mais forte atinge com a diferença e parte da própria força. */
  const CHOQUE = { duracao: 1.1, resto: 0.35 };
  const EVOLUIDO = 1.4;
  const DRENO = { cura: 0.8, tirada: 4, ganha: 3 };

  const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
  const dentro = (p) => ({ x: limitar(p.x, LIMITES.x0, LIMITES.x1), y: limitar(p.y, LIMITES.y0, LIMITES.y1) });
  const escolher = (d, lista) => lista[Math.floor(d.sorteio() * lista.length) % lista.length];
  const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const forma = (tipo) => GOLPES_ESPECIAIS[tipo].forma;

  /* Três golpes diferentes entre os permitidos; completa com o padrão o que faltar. */
  function validarGolpes(lista, permitidos = Object.keys(GOLPES_ESPECIAIS)) {
    const bons = (Array.isArray(lista) ? lista : []).filter((g, i, l) => permitidos.includes(g) && l.indexOf(g) === i);
    const reserva = PADRAO.concat(permitidos).filter((g, i, l) => l.indexOf(g) === i && permitidos.includes(g) && !bons.includes(g));
    return bons.concat(reserva).slice(0, 3);
  }

  /* Atributos de um animal do jogador no nível informado. */
  function atributos(id, nivel) {
    const m = LUTADORES[id], k = F.fator(nivel);
    return { vida: Math.round(m.vida * k), golpe: m.golpe * k };
  }

  function lutador(id, nivel, k, selvagem, golpes, x, y) {
    const m = LUTADORES[id] || BONECO, v = selvagem ? SELVAGEM : { vida: 1, golpe: 1, especial: 1 };
    const vida = Math.round(m.vida * k * v.vida);
    return {
      id, nivel, selvagem, golpes, x, y, vida, total: vida, golpe: m.golpe * k * v.golpe, forca: m.golpe * k * v.especial,
      ritmo: m.ritmo, vel: m.vel, voa: !!m.voa, energia: ENERGIA.inicial, estado: 'livre', t: 0, dura: 0, espera: 0.4, recarga: 0, protegido: 0, molhado: 0, evoluido: 0,
      andando: false, plano: { tipo: 'aproximar', t: 2.5 }, foco: null, especial: '', alvo: null, mira: null, travada: false, desvio: null, empurrao: null, feridas: [],
      preso: '', manobra: null, clones: [], reacao: null, pensando: null, paciencia: 0, proximo: ''
    };
  }

  /* Três golpes do selvagem, com ao menos dois de ataque. */
  function sortearGolpes(sorteio) {
    const baralho = Object.keys(GOLPES_ESPECIAIS).map((g) => [sorteio(), g]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    let apoios = 0;
    return baralho.filter((g) => forma(g) !== 'apoio' || ++apoios === 1).slice(0, 3);
  }

  /* media: nível médio dos animais do jogador; o selvagem acompanha metade desse avanço.
     treino: "boneco" ou "animal" no combate livre, em que todos os golpes valem e ninguém é derrotado. */
  function criar(meu, nivel, selvagem, media = 1, sorteio = Math.random, golpes = PADRAO, treino = '') {
    const n = F.nivelDoItem({ n: nivel });
    const meus = treino ? Object.keys(GOLPES_ESPECIAIS) : validarGolpes(golpes);
    const rival = treino === 'boneco' ? lutador('boneco', 1, F.fator(n), false, [], 690, 360)
      : lutador(selvagem, 1, 1 + 0.05 * (media - 1), true, sortearGolpes(sorteio), 710, 340);
    if (treino === 'boneco') rival.casa = { x: rival.x, y: rival.y };
    const jogador = lutador(meu, n, F.fator(n), false, meus, 250, 390);
    if (treino) jogador.energia = 100;
    return {
      lutadores: [jogador, rival],
      treino, ataques: [], sorteio, passos: 0, serie: 0, eventos: [], fim: false, vencedor: null, porTempo: false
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

  /* O golpe ainda está a caminho e pode ser evitado? */
  const aCaminho = (a) => !a.fim && forma(a.tipo) !== 'dreno' && a.t < Math.max(0.7, GOLPES_ESPECIAIS[a.tipo].atraso || 0);

  /* Há um especial mirado ou a caminho contra este lado? */
  const ameacado = (d, i) => {
    const outro = d.lutadores[1 - i];
    return (outro.estado === 'carga' && outro.travada) || d.ataques.some((a) => a.de !== i && aCaminho(a));
  };

  /* Movimento e golpes comuns, automáticos. */
  function agir(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    /* Diante de um especial já mirado, o animal hesita: para escapar é preciso desviar. Sob uma queda
       demorada, não volta para a área. */
    const demorado = d.ataques.some((a) => a.de !== i && !a.estourou && GOLPES_ESPECIAIS[a.tipo].atraso > 1);
    const rapidez = demorado ? 0 : ameacado(d, i) ? 0.2 : 1;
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

  /* Transformado, quem ataca causa mais dano. */
  function ferir(d, i, dano, especial) {
    const f = d.lutadores[i], valor = dano * (d.lutadores[1 - i].evoluido > 0 ? EVOLUIDO : 1);
    f.vida = Math.max(0, f.vida - valor);
    d.eventos.push({ tipo: 'dano', em: i, valor: Math.round(valor), especial });
    return valor;
  }

  const energizar = (f, quanto) => { if (f.estado !== 'carga') f.energia = Math.min(100, f.energia + quanto); };

  function desfazerClone(d, i, clone) {
    const f = d.lutadores[i], n = f.clones.indexOf(clone);
    if (n < 0) return;
    f.clones.splice(n, 1);
    d.eventos.push({ tipo: 'sumiu', de: i, x: clone.x, y: clone.y });
  }

  function livrar(d, f, outro) {
    Object.assign(f, { estado: 'livre', t: 0, empurrao: null, preso: '', manobra: null });
    planejar(d, f, outro, 'rodear');
  }

  /* Interrompe o que o animal fazia. Quem preparava um especial recupera parte da energia. */
  function interromper(f, estado, dura) {
    if (f.estado === 'carga') f.energia = Math.min(100, f.energia + GOLPES_ESPECIAIS[f.especial].custo * ENERGIA.devolvida);
    Object.assign(f, { estado, t: 0, dura, andando: false, reacao: null, empurrao: null, preso: '', manobra: null });
  }

  /* ---------- Comandos ---------- */
  const podeAgir = (f) => f.estado === 'livre' || f.estado === 'golpe';
  /* Motivo pelo qual o golpe não pode ser usado agora, ou vazio. */
  function impedimento(d, i, tipo) {
    const f = d.lutadores[i], g = GOLPES_ESPECIAIS[tipo];
    if (d.fim || !g || !f.golpes.includes(tipo)) return 'indisponivel';
    if (!podeAgir(f)) return 'ocupado';
    if ((tipo === 'clones' && f.clones.length) || (tipo === 'evolucao' && f.evoluido > 0)) return 'ativo';
    return f.energia < g.custo ? 'energia' : '';
  }

  /* O golpe produziria uma combinação se acertasse o rival agora? */
  function combina(d, i, tipo) {
    const outro = d.lutadores[1 - i], c = COMBOS[tipo];
    return !!c && (c.quando === 'molhado' ? outro.molhado > 0.8 : outro.estado === c.quando);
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
    const voando = d.ataques.find((a) => a.de !== i && aCaminho(a));
    const golpe = voando ? voando.tipo : outro.estado === 'carga' ? outro.especial : '';
    const origem = voando ? voando.origem : outro, ameaca = voando ? voando.mira : outro.estado === 'carga' ? outro.mira : f;
    let para;
    if (golpe && forma(golpe) === 'volta') {
      /* Dos golpes em volta, o salto afasta-se de quem os lança. */
      const rumo = Math.atan2(f.y - origem.y, f.x - origem.x || 1);
      para = [0, 1.1, -1.1].map((giro) => dentro({ x: f.x + Math.cos(rumo + giro) * 250, y: f.y + Math.sin(rumo + giro) * 250 }))
        .sort((a, b) => distancia(b, origem) - distancia(a, origem))[0];
    } else {
      /* O salto é perpendicular à linha da ameaça, para o lado com mais espaço. */
      const dx = ameaca.x - origem.x, dy = ameaca.y - origem.y, n = Math.hypot(dx, dy) || 1;
      const opcoes = [1, -1].map((s) => dentro({ x: f.x - dy / n * DESVIO.distancia * s, y: f.y + dx / n * DESVIO.distancia * s }));
      const folga = (p) => Math.abs((p.x - origem.x) * dy - (p.y - origem.y) * dx) / n;
      const dif = folga(opcoes[0]) - folga(opcoes[1]);
      para = opcoes[Math.abs(dif) > 20 ? (dif > 0 ? 0 : 1) : d.sorteio() < 0.5 ? 0 : 1];
    }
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
    f.clones = Array.from({ length: CLONES.quantos }, (_, n) => ({ n: ++d.serie, lado: n ? 1 : -1, x: f.x, y: f.y, resta: CLONES.vida, manobra: null }));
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
      /* Durante um avanço, a cópia segue o próprio caminho. */
      if (c.manobra) return;
      const p = posicaoDoClone(f, c), k = Math.min(1, PASSO * 7);
      c.x += (p.x - c.x) * k;
      c.y += (p.y - c.y) * k;
    });
  }

  /* ---------- Especiais lançados ---------- */
  function carregar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i], g = GOLPES_ESPECIAIS[f.especial];
    if (!f.travada && g.forma !== 'apoio') {
      if (!existe(outro, f.alvo)) f.alvo = outro;
      /* Quem salta no instante da mira deixa-a no ponto de partida. */
      const p = f.alvo === outro && outro.estado === 'desvio' ? outro.desvio.de : f.alvo;
      f.mira = { x: p.x, y: p.y };
      if (f.t >= g.trava) {
        f.travada = true;
        d.eventos.push({ tipo: 'trava', de: i, golpe: f.especial });
        if (outro.selvagem) {
          /* Contra um jato, o selvagem às vezes responde com o seu. */
          const jato = g.forma === 'jato' && outro.golpes.find((x) => forma(x) === 'jato' && !impedimento(d, 1 - i, x));
          if (jato && d.sorteio() < SELVAGEM.confronto) especial(d, 1 - i, jato);
          else if (d.sorteio() < SELVAGEM.esquiva) outro.reacao = 0.1 + d.sorteio() * 0.3;
        }
      }
    }
    if (f.t >= g.carga) lancar(d, i);
  }

  /* Lança o especial. As cópias repetem o golpe, cada uma do seu lugar, com parte da força. */
  function lancar(d, i) {
    const f = d.lutadores[i], tipo = f.especial, g = GOLPES_ESPECIAIS[tipo];
    Object.assign(f, { estado: 'lancando', t: 0, dura: g.recuo });
    if (g.forma === 'apoio') {
      if (tipo === 'clones') criarClones(d, i);
      else { f.evoluido = g.efeito; d.eventos.push({ tipo: 'evoluiu', de: i }); }
      return;
    }
    const copias = f.clones.length;
    [f, ...f.clones].forEach((quem, n) => {
      const origem = { x: quem.x, y: quem.y };
      /* Os círculos das cópias cercam o alvo, para cobrir mais terreno. */
      const abertura = n && g.raio ? quem.lado * g.raio * 0.55 : 0;
      /* Os golpes em volta nascem em quem os lança; os das cópias avançam meio caminho até o alvo. */
      const mira = g.forma !== 'volta' ? dentro({ x: f.mira.x + abertura * 0.5, y: f.mira.y + abertura })
        : n ? dentro({ x: (origem.x + f.mira.x) / 2, y: (origem.y + f.mira.y) / 2 }) : origem;
      const base = {
        tipo, de: i, quem, origem, mira, forca: f.forca * g.forca * (n ? CLONES.forca : 1), copia: n > 0, t: 0, atingidos: [],
        estourou: false, estourouEm: 0, acertou: false, pulso: 0, fim: false, mudo: false, choque: null
      };
      if (g.forma === 'orbes') {
        for (let k = 0; k < g.quantos; k++) {
          d.ataques.push(Object.assign({}, base, { n: ++d.serie, ordem: k, t: -(0.3 + 0.14 * k), x: quem.x, y: quem.y, rumo: null, alvo: f.alvo, forca: base.forca / g.quantos, atingidos: [], mudo: k < g.quantos - 1 }));
        }
        return;
      }
      const a = Object.assign(base, { n: ++d.serie });
      if (g.forma === 'corpo') {
        const dx = mira.x - origem.x, dy = mira.y - origem.y, dist = Math.hypot(dx, dy) || 1, alem = g.alem || 0;
        a.destino = dentro({ x: mira.x + dx / dist * alem, y: mira.y + dy / dist * alem });
        quem.manobra = a;
        if (g.oculto && quem === f) f.protegido = g.percurso;
      }
      d.ataques.push(a);
    });
    d.eventos.push({ tipo: 'lancar', de: i, golpe: tipo, copias });
    if (g.forma === 'jato') confrontar(d, i);
  }

  /* Quando os dois lados lançam jatos ao mesmo tempo, eles se chocam no meio do caminho. */
  function confrontar(d, i) {
    const outro = d.lutadores[1 - i];
    /* Quem ainda preparava o seu jato dispara-o de imediato, e o lançamento dele inicia o choque. */
    if (outro.estado === 'carga' && forma(outro.especial) === 'jato') { lancar(d, 1 - i); return; }
    const jato = (de) => d.ataques.find((a) => a.de === de && !a.copia && !a.fim && !a.choque && forma(a.tipo) === 'jato' && !a.atingidos.length);
    const meu = jato(i), dele = jato(1 - i);
    if (!meu || !dele) return;
    const choque = { t: 0, a: dele, b: meu };
    meu.choque = dele.choque = choque;
    meu.t = dele.t = 0;
    d.lutadores.forEach((f) => Object.assign(f, { estado: 'lancando', t: 0, dura: CHOQUE.duracao + 0.2, protegido: 0, empurrao: null, preso: '', manobra: null }));
    d.lutadores[meu.de].especial = meu.tipo;
    d.lutadores[dele.de].especial = dele.tipo;
    d.eventos.push({ tipo: 'choque', de: i });
  }

  /* Posição do encontro dos jatos, de 0 (junto a quem lançou "a") a 1 (junto ao adversário). */
  function encontro(choque, a) {
    const outro = choque.a === a ? choque.b : choque.a, vantagem = (a.forca - outro.forca) / (a.forca + outro.forca || 1);
    const p = Math.min(1, choque.t / CHOQUE.duracao);
    return limitar(0.5 + vantagem * 1.4 * p * p, 0.1, 0.9);
  }

  function avancarChoque(d, a) {
    const c = a.choque;
    /* O choque avança uma única vez a cada passo. */
    if (c.a !== a) return;
    c.t += PASSO;
    if (c.t < CHOQUE.duracao) return;
    const [forte, fraco] = c.a.forca >= c.b.forca ? [c.a, c.b] : [c.b, c.a];
    const perdedor = d.lutadores[fraco.de];
    c.a.fim = c.b.fim = c.a.acertou = c.b.acertou = true;
    d.eventos.push({ tipo: 'rompeu', de: forte.de, golpe: forte.tipo, em: fraco.de });
    ferir(d, fraco.de, forte.forca - fraco.forca + forte.forca * CHOQUE.resto, true);
    interromper(perdedor, 'atingido', 0.9);
  }

  /* Distância percorrida por um golpe que avança em linha, medida no chão. */
  function alcance(a) {
    const g = GOLPES_ESPECIAIS[a.tipo], ate = Math.hypot(a.mira.x - a.origem.x, a.mira.y - a.origem.y);
    const alem = g.forma === 'jato' ? 260 : g.forma === 'trilha' ? 140 : 0;
    return Math.min(g.velocidade * a.t, ate + alem);
  }
  /* O ponto está sobre a linha já percorrida pelo golpe? */
  function naLinha(a, p, meia) {
    const dx = a.mira.x - a.origem.x, dy = a.mira.y - a.origem.y, n = Math.hypot(dx, dy) || 1;
    const ao = ((p.x - a.origem.x) * dx + (p.y - a.origem.y) * dy) / n, lado = Math.abs((p.x - a.origem.x) * dy - (p.y - a.origem.y) * dx) / n;
    return ao >= 0 && ao <= alcance(a) + 40 && lado <= meia;
  }

  /* Efeito de um especial sobre quem ele alcançou. */
  function acertar(d, a, alvo) {
    const i = 1 - a.de, f = d.lutadores[i], g = GOLPES_ESPECIAIS[a.tipo];
    a.atingidos.push(alvo);
    if (alvo !== f) { desfazerClone(d, i, alvo); return; }
    a.acertou = true;
    const congelado = f.estado === 'congelado', valeu = combina(d, a.de, a.tipo);
    const dano = a.forca * (valeu ? COMBOS[a.tipo].vezes : 1);
    d.eventos.push({ tipo: 'contato', em: i, golpe: a.tipo });
    if (valeu) d.eventos.push({ tipo: 'combo', de: a.de, golpe: a.tipo });
    if (g.prende) {
      /* O dano é aplicado aos poucos, enquanto o alvo está preso. */
      interromper(f, 'preso', g.prende.dura);
      f.preso = g.prende.tipo;
      f.feridas.push({ restam: g.prende.partes, proximo: 0, valor: dano / g.prende.partes, intervalo: g.prende.intervalo });
      d.eventos.push({ tipo: 'preso', em: i, golpe: a.tipo });
      return;
    }
    if (g.ergue) {
      interromper(f, 'preso', g.ergue + 0.15);
      f.preso = 'mao';
      a.dano = dano;
      d.eventos.push({ tipo: 'preso', em: i, golpe: a.tipo });
      return;
    }
    if (a.tipo === 'gelo') {
      ferir(d, i, dano, true);
      if (f.estado === 'preso') return;
      const resto = congelado ? f.dura - f.t : 0;
      f.molhado = 0;
      interromper(f, 'congelado', Math.max(valeu ? ESTADOS.congeladoMolhado : ESTADOS.congelado, resto));
      d.eventos.push({ tipo: 'congelou', em: i });
      return;
    }
    if (g.molha) f.molhado = ESTADOS.molhado;
    if (g.partes > 1) f.feridas.push({ restam: g.partes, proximo: 0, valor: dano / g.partes, intervalo: 0.1 });
    else ferir(d, i, dano, true);
    /* Quem lança um golpe ou está preso não é derrubado; o gelo só se quebra com golpes pesados. */
    if (f.estado === 'lancando' || f.estado === 'preso' || (congelado && !g.quebra) || !g.atordoa) return;
    /* Esferas pequenas não encurtam um atordoamento maior. */
    if (g.forma === 'orbes' && f.estado === 'atingido') return;
    interromper(f, 'atingido', g.atordoa);
    if (!g.empurrao) return;
    const de = g.forma === 'volta' ? a.mira : a.origem, para = g.forma === 'volta' ? f : a.mira;
    const dx = para.x - de.x, dy = para.y - de.y, n = Math.hypot(dx, dy) || 1;
    f.empurrao = { x: dx / n * g.empurrao, y: dy / n * g.empurrao, resta: 0.5 };
  }

  const emRaio = (alvo, p, raio) => Math.hypot(alvo.x - p.x, (alvo.y - p.y) * 1.3) <= raio;

  /* Avanço de um golpe em que o próprio animal (ou a cópia) se desloca. */
  function avancarCorpo(d, a, alvos) {
    const g = GOLPES_ESPECIAIS[a.tipo], dono = d.lutadores[a.de], quem = a.quem;
    /* Interrompido o animal, ou desfeita a cópia, o avanço acaba. */
    if (quem.manobra !== a || !existe(dono, quem)) { a.fim = true; return; }
    const k = Math.min(1, a.t / g.percurso), s = a.tipo === 'investida' ? 1 - (1 - k) * (1 - k) : k;
    quem.x = a.origem.x + (a.destino.x - a.origem.x) * s;
    quem.y = a.origem.y + (a.destino.y - a.origem.y) * s;
    if (g.largura) alvos().filter((p) => emRaio(p, quem, g.largura)).forEach((p) => acertar(d, a, p));
    if (k < 1) return;
    if (g.raio) {
      a.estourou = true;
      d.eventos.push({ tipo: 'queda', de: a.de, golpe: a.tipo, x: a.destino.x, y: a.destino.y });
      alvos().filter((p) => emRaio(p, a.destino, g.raio)).forEach((p) => acertar(d, a, p));
    }
    quem.manobra = null;
    a.fim = true;
  }

  function avancarOrbe(d, a, alvos) {
    const g = GOLPES_ESPECIAIS[a.tipo], f = d.lutadores[1 - a.de], dono = d.lutadores[a.de];
    if (a.t < 0) {
      /* Antes de partir, a esfera acompanha quem a criou. */
      const quem = existe(dono, a.quem) ? a.quem : dono;
      a.x = quem.x;
      a.y = quem.y;
      a.origem = { x: a.x, y: a.y };
      return;
    }
    /* A esfera segue o alvo que anda; um salto para longe da mira a despista. */
    const alvo = existe(f, a.alvo) && distancia(a.alvo, a.mira) < 90 ? a.alvo : a.mira, perto = distancia(a, alvo);
    /* Já perto, ela segue reto. */
    if (!a.rumo || perto > 130) a.rumo = { x: (alvo.x - a.x) / (perto || 1), y: (alvo.y - a.y) / (perto || 1) };
    a.x += a.rumo.x * g.velocidade * PASSO;
    a.y += a.rumo.y * g.velocidade * PASSO;
    const tocou = alvos().find((p) => emRaio(p, a, 45));
    if (tocou) { acertar(d, a, tocou); a.fim = true; }
    else if (a.t >= g.duracao) a.fim = true;
  }

  /* O laço liga quem lançou ao rival e transfere vida e energia enquanto durar. */
  function avancarDreno(d, a) {
    const g = GOLPES_ESPECIAIS[a.tipo], i = 1 - a.de, f = d.lutadores[i], dono = d.lutadores[a.de];
    if (!existe(dono, a.quem)) { a.fim = true; return; }
    a.mira = { x: f.x, y: f.y };
    a.origem = { x: a.quem.x, y: a.quem.y };
    if (!a.ligado) {
      if (distancia(a.quem, f) <= g.alcance && f.protegido <= 0) {
        a.ligado = a.acertou = true;
        a.feitos = 0;
        d.eventos.push({ tipo: 'contato', em: i, golpe: a.tipo });
      } else if (a.t > 0.1) a.fim = true;
      return;
    }
    if (f.estado === 'desvio' || distancia(a.quem, f) > g.alcance + 90) { a.fim = true; return; }
    a.pulso += PASSO;
    if (a.pulso < g.intervalo) return;
    a.pulso -= g.intervalo;
    const tirado = ferir(d, i, a.forca / g.partes, true);
    dono.vida = Math.min(dono.total, dono.vida + tirado * DRENO.cura);
    f.energia = Math.max(0, f.energia - DRENO.tirada);
    energizar(dono, DRENO.ganha);
    if (++a.feitos >= g.partes) a.fim = true;
  }

  function avancarAtaque(d, a) {
    const g = GOLPES_ESPECIAIS[a.tipo], i = 1 - a.de, f = d.lutadores[i];
    if (a.choque) { avancarChoque(d, a); return; }
    a.t += PASSO;
    /* Cada golpe atinge cada um uma única vez. */
    const alvos = () => presencas(f).filter((p) => !a.atingidos.includes(p) && (p !== f || f.protegido <= 0));
    if (g.forma === 'jato') {
      alvos().filter((p) => naLinha(a, p, g.largura)).forEach((p) => acertar(d, a, p));
    } else if (g.forma === 'trilha') {
      /* O gelo só alcança enquanto a frente avança; o rastro que fica é inofensivo. */
      if (g.velocidade * a.t <= Math.hypot(a.mira.x - a.origem.x, a.mira.y - a.origem.y) + 180) {
        alvos().filter((p) => naLinha(a, p, g.largura)).forEach((p) => acertar(d, a, p));
      }
    } else if (g.forma === 'volta') {
      const raio = g.raio * Math.min(1, a.t / g.abre);
      if (a.t <= g.abre + 0.1) alvos().filter((p) => emRaio(p, a.mira, raio)).forEach((p) => acertar(d, a, p));
    } else if (g.forma === 'corpo') avancarCorpo(d, a, alvos);
    else if (g.forma === 'orbes') avancarOrbe(d, a, alvos);
    else if (g.forma === 'dreno') avancarDreno(d, a);
    else if (g.forma === 'area') {
      if (!a.estourou && a.t >= g.atraso) {
        a.estourou = true;
        a.estourouEm = a.t;
        d.eventos.push({ tipo: 'erupcao', golpe: a.tipo, x: a.mira.x, y: a.mira.y, de: a.de });
        alvos().filter((p) => emRaio(p, a.mira, g.raio)).forEach((p) => acertar(d, a, p));
      }
      /* Quem foi erguido é arremessado ao chão. */
      if (g.ergue && a.dano && a.t >= g.atraso + g.ergue) {
        d.eventos.push({ tipo: 'queda', de: a.de, golpe: a.tipo, x: f.x, y: f.y });
        ferir(d, i, a.dano, true);
        interromper(f, 'atingido', 0.7);
        a.dano = 0;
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
  function acabou(a) {
    if (a.fim) return true;
    if (a.choque) return false;
    if (a.tipo === 'fogo') return a.estourou && a.t - a.estourouEm > CHAMAS.duracao;
    const g = GOLPES_ESPECIAIS[a.tipo];
    /* Esferas, avanços e laços decidem sozinhos quando terminam. */
    return !['orbes', 'corpo'].includes(g.forma) && a.t >= g.duracao;
  }

  /* ---------- O selvagem ---------- */
  /* Aproveita uma combinação possível; senão, escolhe um dos seus golpes e junta energia para ele. */
  function pensar(d, i) {
    const f = d.lutadores[i], outro = d.lutadores[1 - i];
    if (f.reacao !== null && (f.reacao -= PASSO) <= 0) { f.reacao = null; desviar(d, i); }
    const ativo = (g) => (g === 'clones' && f.clones.length > 0) || (g === 'evolucao' && f.evoluido > 0);
    const combo = f.golpes.find((g) => combina(d, i, g) && f.energia >= GOLPES_ESPECIAIS[g].custo);
    if (combo) f.proximo = combo;
    else if (!f.proximo || ativo(f.proximo)) {
      const ataques = f.golpes.filter((g) => forma(g) !== 'apoio'), apoios = f.golpes.filter((g) => forma(g) === 'apoio' && !ativo(g));
      f.proximo = escolher(d, apoios.length && d.sorteio() < 0.5 ? apoios : ataques);
      f.paciencia = 0;
    }
    if (impedimento(d, i, f.proximo)) return;
    if (f.pensando === null) f.pensando = 0.4 + d.sorteio() * 1.1;
    f.pensando -= PASSO;
    if (f.pensando > 0 || outro.estado === 'lancando') return;
    /* Golpes de curto alcance esperam a aproximação; demorando demais, ele troca de golpe. */
    const g = GOLPES_ESPECIAIS[f.proximo], longe = distancia(f, outro);
    if ((g.forma === 'volta' && longe > g.raio * 0.8) || (g.forma === 'dreno' && longe > g.alcance * 0.9)) {
      if ((f.paciencia += PASSO) > 2.5) f.proximo = '';
      return;
    }
    if (especial(d, i, f.proximo)) f.proximo = '';
  }

  function avancar(d) {
    if (d.fim) return;
    d.passos++;
    d.lutadores.forEach((f, i) => {
      const outro = d.lutadores[1 - i];
      f.andando = false;
      f.t += PASSO;
      ['espera', 'recarga', 'protegido', 'molhado', 'evoluido'].forEach((k) => { f[k] = Math.max(0, f[k] - PASSO); });
      /* No combate livre, a energia do jogador não acaba. */
      if (d.treino && !i) f.energia = 100;
      else energizar(f, ENERGIA.porSegundo * PASSO);
      if (f.selvagem) pensar(d, i);
      if (f.estado === 'livre') {
        /* O boneco apenas volta ao seu lugar. */
        if (f.casa) caminhar(f, f.casa, 1);
        else agir(d, i);
      } else if (f.estado === 'golpe') {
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
        /* Atingido, congelado ou preso. */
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
      d.eventos.push({ tipo: 'secou', de: a.de, golpe: a.tipo, acertou: a.acertou, copia: a.copia, mudo: a.mudo, x: a.mira.x, y: a.mira.y });
      return false;
    });
    d.lutadores.forEach((f, i) => {
      f.feridas = f.feridas.filter((ferida) => {
        if ((ferida.proximo -= PASSO) > 0) return true;
        ferir(d, i, ferida.valor, true);
        ferida.proximo = ferida.intervalo;
        return --ferida.restam > 0;
      });
    });
    if (d.treino) {
      /* Vida esgotada no combate livre é reposta. */
      d.lutadores.forEach((f, i) => {
        if (f.vida > 0) return;
        f.vida = f.total;
        f.feridas = [];
        d.eventos.push({ tipo: 'reposto', em: i });
      });
      return;
    }
    const [eu, ele] = d.lutadores;
    d.porTempo = d.passos * PASSO >= DURACAO && eu.vida > 0 && ele.vida > 0;
    if (eu.vida <= 0 || ele.vida <= 0 || d.porTempo) {
      d.fim = true;
      d.vencedor = ele.vida <= 0 ? 0 : 1;
      d.eventos.push({ tipo: 'fim', vencedor: d.vencedor });
    }
  }

  const Duelo = {
    PASSO, DURACAO, CAMPO, LIMITES, LUTADORES, SELVAGEM, GOLPES_ESPECIAIS, BASICOS, PADRAO, COMBOS, GOLPE, DESVIO, ENERGIA, CLONES, ESTADOS, CHAMAS, CHOQUE,
    validarGolpes, atributos, criar, avancar, especial, impedimento, combina, desviar, alcance, encontro
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Duelo;
  else raiz.Duelo = Duelo;
})(typeof window !== 'undefined' ? window : globalThis);
