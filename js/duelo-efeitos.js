/* Efeitos desenhados por código para o duelo: cargas, feixes, golpes em área, avanços, prisões e impactos.
   Há dois quadros: o do chão (atrás dos animais) e o da frente. Coordenadas do campo (960 × 560). */
(function () {
  'use strict';

  const BL = window.BL;
  const TAU = Math.PI * 2;
  const sortear = (a, b) => a + Math.random() * (b - a);
  const limitar = (v) => Math.max(0, Math.min(1, v));
  const suave = (v) => { const t = limitar(v); return t * t * (3 - 2 * t); };
  /* Número entre 0 e 1 que se repete para o mesmo índice: dá forma fixa a pedras, chamas e espinhos. */
  const fixo = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* Cores de cada golpe, do centro para a borda do brilho. */
  const TONS = {
    agua: ['255,255,255', '186,236,255', '56,170,255', '30,100,255'],
    fogo: ['255,255,235', '255,224,130', '255,122,24', '220,38,38'],
    gelo: ['255,255,255', '207,250,254', '103,232,249', '14,116,144'],
    pedras: ['254,243,199', '214,178,120', '161,98,7', '87,52,16'],
    clones: ['255,255,255', '221,214,254', '139,92,246', '76,29,149'],
    raio: ['255,255,255', '254,249,195', '250,204,21', '202,138,4'],
    descarga: ['255,255,255', '254,249,195', '250,204,21', '202,138,4'],
    lancachamas: ['255,255,235', '255,224,130', '255,102,24', '185,28,28'],
    psiquico: ['255,255,255', '251,207,232', '236,72,153', '157,23,77'],
    redemoinho: ['255,255,255', '186,236,255', '56,170,255', '30,100,255'],
    investida: ['255,255,255', '241,245,249', '148,163,184', '71,85,105'],
    rolamento: ['255,247,237', '253,215,170', '194,112,61', '124,45,18'],
    escavar: ['254,243,199', '214,178,120', '146,96,42', '87,52,16'],
    salto: ['255,255,255', '220,252,231', '74,222,128', '22,101,52'],
    turbilhao: ['255,255,235', '255,224,130', '249,115,22', '154,52,18'],
    orbes: ['255,255,255', '233,213,255', '168,85,247', '107,33,168'],
    drenar: ['255,241,242', '254,205,211', '244,63,94', '136,19,55'],
    esfera: ['196,181,253', '124,58,237', '59,7,100', '15,5,40'],
    telecinese: ['255,255,255', '245,208,254', '217,70,239', '134,25,143'],
    tempestade: ['255,255,255', '231,229,228', '168,162,158', '68,64,60'],
    evolucao: ['255,255,255', '254,240,138', '251,191,36', '180,83,9'],
    tronco: ['255,247,237', '231,196,150', '161,110,60', '92,56,24'],
    espirito: ['255,255,255', '187,247,208', '74,222,128', '21,128,61'],
    grito: ['255,255,255', '254,202,202', '239,68,68', '153,27,27'],
    tornado: ['255,255,255', '226,232,240', '148,163,184', '71,85,105'],
    reflexo: ['255,255,255', '224,242,254', '125,211,252', '3,105,161'],
    flechas: ['255,255,255', '254,243,199', '217,160,80', '120,72,20'],
    veneno: ['247,254,231', '190,242,100', '101,163,13', '63,98,18'],
    barril: ['255,247,237', '253,215,170', '180,110,50', '100,60,25'],
    anzol: ['255,255,255', '226,232,240', '148,163,184', '51,65,85'],
    feixe: ['255,255,235', '254,215,170', '249,80,40', '127,29,29'],
    canhao: ['255,255,255', '207,250,254', '56,189,248', '30,58,138'],
    couraca: ['255,255,255', '254,249,195', '250,204,21', '202,138,4'],
    manto: ['255,255,255', '221,214,254', '129,140,248', '49,46,129'],
    disparada: ['255,255,255', '254,240,138', '234,179,8', '133,77,14'],
    machado: ['255,255,255', '226,232,240', '148,163,184', '71,85,105'],
    porquinho: ['255,255,255', '251,207,232', '244,114,182', '157,23,77']
  };
  /* Efeito de contato de cada golpe que não tem um próprio. */
  const FAMILIAS = { redemoinho: 'agua', lancachamas: 'fogo', turbilhao: 'fogo', raio: 'eletrico', descarga: 'eletrico', psiquico: 'mente', telecinese: 'mente', esfera: 'mente', orbes: 'leve', drenar: 'leve', tornado: 'leve', porquinho: 'leve', canhao: 'eletrico' };

  /* calmo(): verdadeiro quando o aparelho pede menos animação. */
  BL.efeitosDoDuelo = function (chao, frente, calmo) {
    const c = chao.getContext('2d'), x = frente.getContext('2d');
    const escala = Math.min(2, window.devicePixelRatio || 1);
    [chao, frente].forEach((q) => { q.width = 960 * escala; q.height = 560 * escala; });
    let particulas = [], marcasNoChao = [], tremor = 0, clarao = 0;

    const quantas = (n) => (calmo() ? Math.ceil(n / 4) : n);
    const nova = (p) => { if (particulas.length < 700) particulas.push(Object.assign({ vx: 0, vy: 0, g: 0, idade: 0, vida: 0.6, raio: 4 }, p)); };

    /* ---------- Partículas ---------- */
    function gotas(px, py, n, forca, dir = null, abertura = TAU, cor = '186,232,255') {
      for (let i = 0; i < quantas(n); i++) {
        const a = dir === null ? sortear(0, TAU) : dir + sortear(-abertura, abertura) / 2, v = sortear(0.3, 1) * forca;
        nova({ tipo: 'gota', x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - forca * 0.25, g: 900, vida: sortear(0.35, 0.75), raio: sortear(2, 6), cor });
      }
    }
    function vapor(px, py, n, espalhar = 40, cor = '245,250,255') {
      for (let i = 0; i < quantas(n); i++) {
        nova({ tipo: 'vapor', x: px + sortear(-espalhar, espalhar), y: py + sortear(-espalhar, espalhar) / 2, vx: sortear(-25, 25), vy: sortear(-75, -25), vida: sortear(0.8, 1.5), raio: sortear(12, 26), cor });
      }
    }
    /* Estilhaços (gelo) ou pedaços de rocha, que caem com a gravidade. */
    function pedacos(px, py, n, forca, cor, tipo = 'lasca') {
      for (let i = 0; i < quantas(n); i++) {
        const a = sortear(-Math.PI, 0), v = sortear(0.35, 1) * forca;
        nova({ tipo, x: px + sortear(-25, 25), y: py + sortear(-15, 15), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1000, vida: sortear(0.5, 0.9), raio: sortear(4, 11), giro: sortear(0, TAU), volta: sortear(-12, 12), cor });
      }
    }
    const brasa = (px, py, espalhar) => nova({ tipo: 'brasa', x: px + sortear(-espalhar, espalhar), y: py + sortear(-espalhar, espalhar) * 0.4, vx: sortear(-30, 30), vy: sortear(-130, -50), vida: sortear(0.35, 0.8), raio: sortear(1.5, 4) });
    const anel = (px, py, raio, cor = '255,255,255', vida = 0.45) => nova({ tipo: 'anel', x: px, y: py, raio, cor, vida });
    /* Riscos que partem do centro, no instante em que um especial é lançado. */
    const linhas = (px, py, cor) => { if (!calmo()) nova({ tipo: 'linhas', x: px, y: py, cor, vida: 0.3, giro: sortear(0, TAU) }); };
    /* Com "chave", o número que ainda está na tela é atualizado no lugar. */
    function numero(px, py, texto, grande, chave, cor) {
      const antes = chave && particulas.find((p) => p.chave === chave);
      if (antes) Object.assign(antes, { texto, x: px, y: py, vy: -40, idade: 0, cor });
      else nova({ tipo: 'numero', x: chave ? px : px + sortear(-14, 14), y: py, vy: -70, vida: 0.9, texto, grande, chave, cor });
    }
    const estrela = (px, py) => nova({ tipo: 'estrela', x: px, y: py, vida: 0.22, raio: 34, giro: sortear(0, TAU) });
    const rastro = (px, py, dx, dy) => {
      for (let i = 0; i < quantas(9); i++) nova({ tipo: 'risco', x: px + sortear(-45, 45), y: py + sortear(-45, 45), vx: dx, vy: dy, vida: sortear(0.18, 0.32) });
    };
    /* tipo: "poca", "queimado", "cratera" ou "gelo". */
    const marca = (tipo, px, py) => marcasNoChao.push({ tipo, x: px, y: py, idade: 0, vida: 4.5, raio: sortear(52, 72), n: Math.floor(sortear(1, 999)) });
    const tremer = (forca) => { if (!calmo()) tremor = Math.max(tremor, forca); };
    const piscar = (forca) => { if (!calmo()) clarao = Math.max(clarao, forca); };

    /* Fumaça do surgimento ou do sumiço de uma cópia. */
    function fumaca(px, py) {
      vapor(px, py - 45, 14, 38, '237,233,254');
      anel(px, py, 75, '167,139,250', 0.4);
    }

    /* O que acontece quando um especial alcança o alvo. */
    function impacto(golpe, px, py, pes) {
      const tipo = FAMILIAS[golpe] || golpe;
      if (tipo === 'leve') {
        anel(px, py, 60, TONS[golpe][1], 0.35);
        gotas(px, py, 10, 300, null, TAU, TONS[golpe][1]);
        tremer(5);
        return;
      }
      if (tipo === 'eletrico' || tipo === 'mente') {
        estrela(px, py);
        anel(px, py, 120, TONS[golpe][1], 0.45);
        anel(px, py, 75, TONS[golpe][2], 0.6);
        gotas(px, py, 30, 560, null, TAU, TONS[golpe][1]);
        tremer(14);
        piscar(0.45);
        return;
      }
      if (tipo === 'agua') {
        gotas(px, py, 40, 520);
        anel(px, py, 110);
        anel(px, py, 70, '125,211,252', 0.6);
        vapor(px, py, 7);
        marca('poca', pes.x, pes.y);
      } else if (tipo === 'gelo') {
        pedacos(px, py, 20, 420, '207,250,254');
        anel(px, py, 90, '165,243,252', 0.5);
        vapor(px, py, 6, 40, '224,255,255');
      } else {
        estrela(px, py);
        anel(px, py, 100, tipo === 'fogo' ? '253,186,116' : '253,230,138', 0.4);
      }
      anel(pes.x, pes.y, 90, '255,255,255', 0.5);
      tremer(14);
      piscar(0.4);
    }
    function explosao(px, py) {
      nova({ tipo: 'bola', x: px, y: py - 45, raio: 150, vida: 0.45 });
      anel(px, py, 170, '255,237,213', 0.5);
      anel(px, py - 40, 120, '251,146,60', 0.4);
      for (let i = 0; i < quantas(34); i++) brasa(px, py - 30, 80);
      gotas(px, py - 30, 26, 520, null, TAU, '255,176,59');
      vapor(px, py - 50, 12, 60, '87,70,60');
      marca('queimado', px, py);
      tremer(18);
      piscar(0.65);
    }
    function estouroDePedras(px, py) {
      pedacos(px, py, 22, 620, '120,96,72', 'pedra');
      vapor(px, py, 14, 80, '214,190,150');
      anel(px, py, 150, '253,230,138', 0.45);
      marca('cratera', px, py);
      tremer(18);
      piscar(0.3);
    }

    /* ---------- Carga ---------- */
    function esfera(px, py, raio, tempo, tom = 'agua') {
      const [a, b, m, f] = TONS[tom];
      const brilho = x.createRadialGradient(px, py, 0, px, py, raio * 2.6);
      brilho.addColorStop(0, 'rgba(' + a + ',.95)');
      brilho.addColorStop(0.25, 'rgba(' + b + ',.95)');
      brilho.addColorStop(0.45, 'rgba(' + m + ',.75)');
      brilho.addColorStop(1, 'rgba(' + f + ',0)');
      x.fillStyle = brilho;
      x.beginPath(); x.arc(px, py, raio * 2.6, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(' + b + ',.85)';
      x.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const g = tempo * (7 + i * 2) + i * 2.1;
        x.beginPath(); x.arc(px, py, raio * (1.25 + i * 0.22), g, g + 1.7); x.stroke();
      }
    }
    /* Energia que se junta nos pontos informados. p: avanço da carga, de 0 a 1. */
    function carga(tipo, pontos, p, pes, tempo) {
      const [, claro, medio] = TONS[tipo];
      c.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const k = (tempo * 1.8 + i / 3) % 1, raio = 125 * (1 - k) + 30;
        c.strokeStyle = 'rgba(' + claro + ',' + k * (0.35 + 0.5 * p) + ')';
        c.beginPath(); c.ellipse(pes.x, pes.y, raio, raio * 0.38, 0, 0, TAU); c.stroke();
      }
      pontos.forEach((b, n) => {
        const raio = 4 + (tipo === 'fogo' ? 24 : 16) * suave(p) + Math.sin(tempo * 34) * 1.6;
        esfera(b.x, b.y, raio, tempo, tipo);
        if (Math.random() < (calmo() ? 0.15 : 0.7)) {
          const a = sortear(0, TAU), d = sortear(55, 100), vida = sortear(0.22, 0.34);
          nova({ tipo: 'brilho', x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, vx: -Math.cos(a) * d / vida, vy: -Math.sin(a) * d / vida, vida, raio: sortear(2, 4.5), cor: claro });
        }
        if (tipo === 'fogo' && Math.random() < 0.5) brasa(b.x, b.y, raio);
        if (tipo === 'pedras') {
          /* Seixos que sobem do chão e giram em volta. */
          for (let i = 0; i < 5; i++) {
            const a = tempo * (2.5 + i * 0.4) + i * 1.3 + n * 2, r = 34 + i * 7;
            rocha(x, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.35 - 26 * p * fixo(i + n * 9), 5 + 5 * fixo(i), i + n * 5, a, 'rgb(' + medio + ')');
          }
        }
      });
    }

    function rocha(q, px, py, raio, n, giro, cor) {
      q.fillStyle = cor;
      q.strokeStyle = 'rgba(40,24,10,.6)';
      q.lineWidth = 2;
      q.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = giro + i * TAU / 6, r = raio * (0.65 + 0.5 * fixo(n * 7 + i));
        q[i ? 'lineTo' : 'moveTo'](px + Math.cos(a) * r, py + Math.sin(a) * r);
      }
      q.closePath(); q.fill(); q.stroke();
    }

    /* ---------- Água ---------- */
    /* Pontos da curva de um jato, com a ondulação da água, até a fração "ate". */
    function curva(de, meio, para, ate, tempo, fase) {
      const pontos = [], passos = 26;
      for (let i = 0; i <= passos; i++) {
        const s = ate * i / passos, r = 1 - s;
        const px = r * r * de.x + 2 * r * s * meio.x + s * s * para.x, py = r * r * de.y + 2 * r * s * meio.y + s * s * para.y;
        const dx = 2 * r * (meio.x - de.x) + 2 * s * (para.x - meio.x), dy = 2 * r * (meio.y - de.y) + 2 * s * (para.y - meio.y), n = Math.hypot(dx, dy) || 1;
        const onda = calmo() ? 0 : Math.sin(s * 19 - tempo * 38 + fase) * 4.5 * Math.min(1, s * 4);
        pontos.push({ x: px - dy / n * onda, y: py + dx / n * onda, nx: -dy / n, ny: dx / n, s });
      }
      return pontos;
    }
    function fita(pontos, largura, cor, tempo, fase) {
      const meia = (p) => largura / 2 * (0.45 + 0.55 * Math.min(1, p.s * 3.5)) * (1 + 0.13 * Math.sin(p.s * 34 - tempo * 52 + fase));
      x.fillStyle = cor;
      x.beginPath();
      pontos.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p.x + p.nx * meia(p), p.y + p.ny * meia(p)));
      for (let i = pontos.length - 1; i >= 0; i--) x.lineTo(pontos[i].x - pontos[i].nx * meia(pontos[i]), pontos[i].y - pontos[i].ny * meia(pontos[i]));
      x.closePath(); x.fill();
      [pontos[0], pontos[pontos.length - 1]].forEach((p) => { x.beginPath(); x.arc(p.x, p.y, meia(p), 0, TAU); x.fill(); });
    }
    /* Jatos gêmeos que partem das bocas e convergem no destino.
       avanco: fração percorrida; forca: 0 a 1, usada para afinar o jato no fim; porte: menor nas cópias. */
    function jato(bocas, destino, avanco, forca, tempo, porte = 1) {
      if (forca <= 0.02) return;
      const jatos = bocas.map((b, i) => {
        const centro = { x: (bocas[0].x + bocas[1].x) / 2, y: (bocas[0].y + bocas[1].y) / 2 };
        const meio = { x: centro.x + (destino.x - centro.x) * 0.5 + (b.x - centro.x) * 1.5, y: centro.y + (destino.y - centro.y) * 0.5 + (b.y - centro.y) * 1.5 };
        return { pontos: curva(b, meio, destino, avanco, tempo, i * 2.4), fase: i * 2.4, boca: b };
      });
      /* As camadas são desenhadas para os dois jatos de cada vez, para que se fundam ao convergir. */
      [[62, 'rgba(37,99,235,.28)'], [42, 'rgba(14,132,255,.85)'], [29, '#4cc3ff'], [17, '#bfeaff'], [9, '#ffffff']].forEach(([largura, cor]) => {
        jatos.forEach((j) => fita(j.pontos, largura * forca * porte, cor, tempo, j.fase));
      });
      jatos.forEach((j) => {
        esfera(j.boca.x, j.boca.y, 13 * forca * porte, tempo);
        for (let i = 0; i < quantas(porte < 1 ? 1 : 3); i++) {
          const k = Math.floor(sortear(2, j.pontos.length)), p = j.pontos[k], antes = j.pontos[k - 1];
          const a = Math.atan2(p.y - antes.y, p.x - antes.x), v = sortear(250, 520), lado = sortear(-1, 1) * 150;
          nova({ tipo: 'gota', x: p.x + p.nx * lado * 0.15, y: p.y + p.ny * lado * 0.15, vx: Math.cos(a) * v + p.nx * lado, vy: Math.sin(a) * v + p.ny * lado, g: 500, vida: sortear(0.18, 0.4), raio: sortear(1.5, 4) });
        }
      });
      const ponta = jatos[0].pontos[jatos[0].pontos.length - 1];
      esfera(ponta.x, ponta.y, 22 * forca * porte * (1 + 0.15 * Math.sin(tempo * 45)), -tempo);
      gotas(ponta.x, ponta.y, porte < 1 ? 2 : 4, 380);
    }

    /* ---------- Fogo ---------- */
    /* Bola em voo. (dx, dy): direção do voo, para a cauda. */
    function bola(px, py, raio, tempo, dx, dy) {
      const n = Math.hypot(dx, dy) || 1;
      for (let i = 5; i >= 1; i--) {
        const r = raio * (1 - i * 0.13), vai = calmo() ? 0 : Math.sin(tempo * 30 + i * 2) * 6;
        esfera(px - dx / n * i * raio * 0.75 - dy / n * vai, py - dy / n * i * raio * 0.75 + dx / n * vai, r * 0.55, tempo, 'fogo');
      }
      esfera(px, py, raio, tempo, 'fogo');
      for (let i = 0; i < quantas(3); i++) brasa(px, py, raio);
      if (Math.random() < 0.35) vapor(px - dx / n * raio * 3, py - dy / n * raio * 3, 1, 10, '110,90,80');
    }
    function lingua(px, py, largura, altura, cor) {
      x.fillStyle = cor;
      x.beginPath();
      x.moveTo(px - largura, py);
      x.quadraticCurveTo(px - largura * 0.9, py - altura * 0.5, px, py - altura);
      x.quadraticCurveTo(px + largura * 0.9, py - altura * 0.5, px + largura, py);
      x.quadraticCurveTo(px, py + largura * 0.7, px - largura, py);
      x.fill();
    }
    /* Chão em chamas. forca: de 0 a 1. */
    function chamas(px, py, raio, forca, tempo, n) {
      if (forca <= 0.02) return;
      const g = c.createRadialGradient(px, py, 0, px, py, raio * 1.5);
      g.addColorStop(0, 'rgba(255,170,40,' + 0.6 * forca + ')');
      g.addColorStop(1, 'rgba(255,90,20,0)');
      c.fillStyle = g;
      c.save(); c.translate(px, py); c.scale(1, 0.42); c.translate(-px, -py);
      c.beginPath(); c.arc(px, py, raio * 1.5, 0, TAU); c.fill(); c.restore();
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4, r = raio * Math.sqrt((i + 0.5) / 11), fx = px + Math.cos(a) * r, fy = py + Math.sin(a) * r * 0.42;
        const treme = calmo() ? 1 : 0.72 + 0.28 * Math.sin(tempo * (13 + fixo(i + n) * 9) + i * 1.7);
        const altura = (30 + 45 * fixo(i * 3 + n)) * forca * treme;
        lingua(fx, fy, 13 * forca, altura, 'rgba(234,88,12,.82)');
        lingua(fx, fy, 8 * forca, altura * 0.7, 'rgba(251,191,36,.9)');
        lingua(fx, fy, 4 * forca, altura * 0.4, 'rgba(255,251,214,.95)');
      }
      if (Math.random() < 0.5 * forca) brasa(px, py - 20, raio * 0.7);
    }

    /* ---------- Gelo ---------- */
    function espinho(px, py, largura, altura, inclinar) {
      x.fillStyle = 'rgba(165,243,252,.88)';
      x.beginPath(); x.moveTo(px - largura, py); x.lineTo(px + inclinar, py - altura); x.lineTo(px + largura, py); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.9)';
      x.beginPath(); x.moveTo(px - largura * 0.35, py); x.lineTo(px + inclinar, py - altura); x.lineTo(px + largura * 0.1, py); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(14,116,144,.7)';
      x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(px - largura, py); x.lineTo(px + inclinar, py - altura); x.lineTo(px + largura, py); x.stroke();
    }
    /* Espinhos que surgem ao longo da linha, no chão. percorrido: distância já alcançada. */
    function trilha(de, para, percorrido, forca, n, porte = 1) {
      if (forca <= 0.02) return;
      const dx = para.x - de.x, dy = para.y - de.y, total = Math.hypot(dx, dy) || 1, ux = dx / total, uy = dy / total;
      c.strokeStyle = 'rgba(207,250,254,' + 0.7 * forca + ')';
      c.lineWidth = 46 * porte;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(de.x + ux * 40, de.y + uy * 40); c.lineTo(de.x + ux * Math.max(40, percorrido), de.y + uy * Math.max(40, percorrido)); c.stroke();
      for (let i = 0, ao = 55; ao <= percorrido; i++, ao += 34) {
        const cresce = suave((percorrido - ao) / 70 + 0.25) * forca, lado = (fixo(i + n) - 0.5) * 44 * porte;
        const px = de.x + ux * ao - uy * lado, py = de.y + uy * ao + ux * lado;
        espinho(px, py + 6, (9 + 7 * fixo(i * 5 + n)) * porte, (26 + 46 * fixo(i * 3 + n) + Math.min(30, i * 3)) * porte * cresce, (fixo(i * 11 + n) - 0.5) * 22);
      }
      if (percorrido < total + 100 && Math.random() < 0.8) vapor(de.x + ux * percorrido, de.y + uy * percorrido - 15, 1, 20, '224,255,255');
    }
    /* Bloco de gelo em volta de um animal congelado. forca: opacidade. */
    function bloco(px, py, largura, altura, forca) {
      const l = largura / 2, topo = py - altura;
      const contorno = () => {
        x.beginPath();
        [[-l, 4], [-l * 1.08, -altura * 0.45], [-l * 0.72, -altura * 0.92], [-l * 0.18, -altura * 1.08], [l * 0.45, -altura * 0.94], [l * 1.05, -altura * 0.6], [l * 0.96, 2], [l * 0.3, 14], [-l * 0.45, 12]]
          .forEach(([ox, oy], i) => x[i ? 'lineTo' : 'moveTo'](px + ox, py + oy));
        x.closePath();
      };
      const g = x.createLinearGradient(px - l, topo, px + l, py);
      g.addColorStop(0, 'rgba(236,254,255,' + 0.6 * forca + ')');
      g.addColorStop(0.5, 'rgba(103,232,249,' + 0.34 * forca + ')');
      g.addColorStop(1, 'rgba(8,145,178,' + 0.52 * forca + ')');
      contorno(); x.fillStyle = g; x.fill();
      x.strokeStyle = 'rgba(255,255,255,' + 0.85 * forca + ')';
      x.lineWidth = 3; contorno(); x.stroke();
      x.lineWidth = 6; x.lineCap = 'round';
      x.beginPath(); x.moveTo(px - l * 0.72, py - altura * 0.28); x.lineTo(px - l * 0.62, py - altura * 0.72); x.moveTo(px - l * 0.42, py - altura * 0.84); x.lineTo(px - l * 0.26, py - altura * 0.9); x.stroke();
      espinho(px - l * 0.9, py + 12, 11, 42 * forca, -10);
      espinho(px + l * 0.86, py + 10, 12, 34 * forca, 10);
    }

    /* ---------- Pedras ---------- */
    /* k negativo: rachaduras no chão; de 0 a 1: colunas que sobem e voltam a descer. */
    function erupcao(px, py, raio, k, tempo, n) {
      if (k < 0) {
        c.strokeStyle = 'rgba(70,40,15,.8)';
        c.lineWidth = 4;
        for (let i = 0; i < 7; i++) {
          const a = i * TAU / 7 + fixo(i + n), r = raio * (0.35 + 0.65 * suave(1 + k));
          c.beginPath(); c.moveTo(px, py);
          c.lineTo(px + Math.cos(a + 0.25) * r * 0.55, py + Math.sin(a + 0.25) * r * 0.24);
          c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.42); c.stroke();
        }
        if (Math.random() < 0.7) pedacos(px, py, 1, 200, '120,96,72', 'pedra');
        return;
      }
      const sobe = k < 0.2 ? suave(k / 0.2) : 1 - suave((k - 0.62) / 0.38);
      if (sobe <= 0.02) return;
      /* Desenhadas de trás para a frente. */
      [[-0.45, -0.5, 0.75], [0.4, -0.45, 0.85], [0, -0.1, 1.15], [-0.75, 0.15, 0.6], [0.72, 0.2, 0.65], [-0.28, 0.45, 0.5], [0.34, 0.5, 0.55]].forEach(([ox, oy, tam], i) => {
        const bx = px + ox * raio, by = py + oy * raio * 0.5, h = 150 * tam * sobe, l = 26 * tam + 8;
        const topo = (fixo(i + n) - 0.5) * l + ox * 38;
        x.fillStyle = '#8a6a4a';
        x.beginPath(); x.moveTo(bx - l, by); x.lineTo(bx - l * 0.55 + topo * 0.4, by - h * 0.6); x.lineTo(bx + topo, by - h); x.lineTo(bx + l * 0.6 + topo * 0.4, by - h * 0.55); x.lineTo(bx + l, by); x.closePath(); x.fill();
        x.fillStyle = '#b79470';
        x.beginPath(); x.moveTo(bx - l, by); x.lineTo(bx - l * 0.55 + topo * 0.4, by - h * 0.6); x.lineTo(bx + topo, by - h); x.lineTo(bx - l * 0.1, by - h * 0.3); x.closePath(); x.fill();
        x.strokeStyle = '#3f2a17';
        x.lineWidth = 2.5;
        x.beginPath(); x.moveTo(bx - l, by); x.lineTo(bx - l * 0.55 + topo * 0.4, by - h * 0.6); x.lineTo(bx + topo, by - h); x.lineTo(bx + l * 0.6 + topo * 0.4, by - h * 0.55); x.lineTo(bx + l, by); x.stroke();
      });
    }

    /* ---------- Feixes ---------- */
    function linha(pontos, largura, cor) {
      x.strokeStyle = cor;
      x.lineWidth = largura;
      x.lineCap = 'round';
      x.lineJoin = 'round';
      x.beginPath();
      pontos.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p.x, p.y));
      x.stroke();
    }
    const entre = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
    /* Traçado quebrado entre dois pontos, sorteado a cada quadro. */
    function zigue(de, para, passos, desvio) {
      const dx = para.x - de.x, dy = para.y - de.y, n = Math.hypot(dx, dy) || 1;
      return Array.from({ length: passos + 1 }, (_, i) => {
        const p = entre(de, para, i / passos), lado = i && i < passos ? sortear(-desvio, desvio) : 0;
        return { x: p.x - dy / n * lado, y: p.y + dx / n * lado };
      });
    }
    function relampago(de, para, forca, porte = 1) {
      if (forca <= 0.02) return;
      const [branco, claro, medio, fundo] = TONS.raio;
      const tronco = zigue(de, para, 11, calmo() ? 6 : 30 * porte);
      linha(tronco, 34 * forca * porte, 'rgba(' + fundo + ',.3)');
      linha(tronco, 17 * forca * porte, 'rgba(' + medio + ',.9)');
      linha(tronco, 8 * forca * porte, 'rgb(' + claro + ')');
      linha(tronco, 3 * forca * porte, 'rgb(' + branco + ')');
      [3, 6, 8].forEach((i) => {
        const raiz = tronco[i], ponta = { x: raiz.x + sortear(-90, 90), y: raiz.y + sortear(-90, 90) };
        linha(zigue(raiz, ponta, 4, 16), 4 * forca * porte, 'rgba(' + claro + ',.85)');
      });
      esfera(de.x, de.y, 15 * forca * porte, 0, 'raio');
      esfera(para.x, para.y, 24 * forca * porte, 1, 'raio');
    }
    /* Feixe reto com anéis que correm por ele. */
    function feixe(de, para, tom, largura, forca, tempo, aneis = true) {
      if (forca <= 0.02) return;
      const [branco, claro, medio, fundo] = TONS[tom], pulsa = 1 + (calmo() ? 0 : 0.12 * Math.sin(tempo * 50));
      [[1.9, 'rgba(' + fundo + ',.25)'], [1.15, 'rgba(' + medio + ',.85)'], [0.7, 'rgb(' + claro + ')'], [0.32, 'rgb(' + branco + ')']]
        .forEach(([k, cor]) => linha([de, para], largura * k * forca * pulsa, cor));
      const angulo = Math.atan2(para.y - de.y, para.x - de.x), total = Math.hypot(para.x - de.x, para.y - de.y);
      if (aneis) {
        x.strokeStyle = 'rgba(' + claro + ',.9)';
        x.lineWidth = 4 * forca;
        for (let i = 0; i < Math.floor(total / 55); i++) {
          const p = entre(de, para, ((i * 55 + tempo * 420) % total) / total);
          x.beginPath(); x.ellipse(p.x, p.y, largura * 0.35, largura * (0.85 + 0.2 * fixo(i)) * forca, angulo, 0, TAU); x.stroke();
        }
      }
      esfera(de.x, de.y, largura * 0.45 * forca, tempo, tom);
      esfera(para.x, para.y, largura * 0.55 * forca, -tempo, tom);
    }
    /* Torrente de chamas que se alarga até a ponta. */
    function torrente(de, para, forca, tempo, porte = 1) {
      if (forca <= 0.02) return;
      const total = Math.hypot(para.x - de.x, para.y - de.y) || 1, nx = -(para.y - de.y) / total, ny = (para.x - de.x) / total;
      [[1, 'rgba(185,28,28,.55)'], [0.72, 'rgba(249,115,22,.85)'], [0.42, 'rgba(251,191,36,.95)'], [0.18, 'rgba(255,251,214,.95)']].forEach(([k, cor], camada) => {
        x.fillStyle = cor;
        for (let i = 0; i <= 22; i++) {
          const s = (i / 22 + (calmo() ? 0 : (tempo * 1.7) % (1 / 22))), p = entre(de, para, Math.min(1, s));
          const treme = calmo() ? 0 : Math.sin(s * 21 - tempo * 34 + camada) * 13 * s;
          x.beginPath(); x.arc(p.x + nx * treme, p.y + ny * treme, (9 + 38 * s) * k * forca * porte, 0, TAU); x.fill();
        }
      });
      for (let i = 0; i < quantas(3); i++) { const p = entre(de, para, Math.random()); brasa(p.x, p.y, 26); }
      if (Math.random() < 0.5) vapor(para.x, para.y - 20, 1, 30, '110,90,80');
    }
    /* Encontro de dois feixes. */
    function clarear(px, py, tomA, tomB, forca, tempo) {
      const raio = 28 + 26 * forca + (calmo() ? 0 : 6 * Math.sin(tempo * 60));
      esfera(px, py, raio, tempo, tomA);
      esfera(px, py, raio * 0.7, -tempo * 1.6, tomB);
      for (let i = 0; i < 5; i++) linha(zigue({ x: px, y: py }, { x: px + sortear(-130, 130), y: py + sortear(-130, 130) }, 4, 18), 3, 'rgba(255,255,255,.85)');
      gotas(px, py, 4, 520, null, TAU, TONS[Math.random() < 0.5 ? tomA : tomB][1]);
      if (Math.random() < 0.6) vapor(px, py, 1, 40);
      tremer(6 + 8 * forca);
    }

    /* ---------- Golpes em volta ---------- */
    /* Braços de água em espiral ao redor de quem lança. */
    function redemoinho(px, py, raio, forca, tempo) {
      if (forca <= 0.02) return;
      [[22, 'rgba(37,99,235,.55)'], [13, 'rgba(76,195,255,.9)'], [5, 'rgba(235,250,255,.95)']].forEach(([largura, cor]) => {
        for (let braco = 0; braco < 5; braco++) {
          const pontos = Array.from({ length: 16 }, (_, i) => {
            const s = i / 15, a = braco * TAU / 5 + (calmo() ? 0 : tempo * 11) + s * 2.6, r = raio * s;
            return { x: px + Math.cos(a) * r, y: py + Math.sin(a) * r * 0.5 - 40 * (1 - s) - Math.sin(s * Math.PI) * 35 };
          });
          linha(pontos, largura * forca, cor);
        }
      });
      for (let i = 0; i < quantas(3); i++) { const a = sortear(0, TAU); gotas(px + Math.cos(a) * raio, py + Math.sin(a) * raio * 0.5 - 20, 1, 260); }
    }
    /* Anéis e arcos elétricos. */
    function descarga(px, py, raio, forca, tempo) {
      if (forca <= 0.02) return;
      for (let i = 0; i < 3; i++) {
        const k = calmo() ? (i + 1) / 3 : (tempo * 2.6 + i / 3) % 1;
        x.strokeStyle = 'rgba(250,204,21,' + forca * (1 - k * 0.6) + ')';
        x.lineWidth = 9 * (1 - k) + 2;
        x.beginPath(); x.ellipse(px, py, raio * (0.25 + 0.75 * k), raio * (0.25 + 0.75 * k) * 0.6, 0, 0, TAU); x.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7 + sortear(-0.3, 0.3), ponta = { x: px + Math.cos(a) * raio, y: py + Math.sin(a) * raio * 0.6 };
        const raios = zigue({ x: px, y: py }, ponta, 6, 20);
        linha(raios, 6 * forca, 'rgba(250,204,21,.85)');
        linha(raios, 2 * forca, '#ffffff');
      }
    }

    /* ---------- Avanços ---------- */
    /* Poeira de quem rola ou investe. */
    function poeira(px, py) {
      if (Math.random() < 0.8) vapor(px, py - 12, 1, 18, '214,190,150');
    }
    function giro(px, py, raio, tempo) {
      x.strokeStyle = 'rgba(255,255,255,.8)';
      x.lineWidth = 5;
      x.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = tempo * 18 + i * TAU / 3;
        x.beginPath(); x.arc(px, py, raio * (0.85 + i * 0.13), a, a + 1.4); x.stroke();
      }
    }
    /* Terra remexida acima de quem cava. */
    function monte(px, py, tempo) {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.2 + tempo * 6;
        rocha(x, px + Math.cos(a) * (14 + 22 * fixo(i)), py - 4 - Math.abs(Math.sin(a)) * 14, 8 + 9 * fixo(i + 4), i, a, '#8a6a4a');
      }
      c.fillStyle = 'rgba(70,45,20,.55)';
      c.beginPath(); c.ellipse(px, py + 2, 52, 18, 0, 0, TAU); c.fill();
      if (Math.random() < 0.7) pedacos(px, py - 8, 1, 260, '120,96,72', 'pedra');
      poeira(px, py);
    }

    /* ---------- Prisões ---------- */
    /* Redemoinho de fogo em torno do alvo. */
    function turbilhao(px, py, raio, forca, tempo, n) {
      if (forca <= 0.02) return;
      for (let andar = 0; andar < 6; andar++) {
        const altura = andar * 30 * forca, r = raio * (0.55 + andar * 0.11);
        for (let i = 0; i < 9; i++) {
          const a = i * TAU / 9 + (calmo() ? 0 : tempo * (9 - andar * 0.7)) + andar;
          const frente = Math.sin(a) > 0, q = 0.55 + 0.45 * fixo(i + andar * 9 + n);
          x.globalAlpha = (frente ? 0.62 : 0.9) * forca;
          lingua(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.34 - altura, 12 * q, 38 * q, andar % 2 ? '#fbbf24' : '#ea580c');
        }
      }
      x.globalAlpha = 1;
      if (Math.random() < 0.6) brasa(px, py - sortear(20, 150), raio);
    }
    /* Esfera escura que envolve o alvo erguido. */
    function prisao(px, py, raio, forca, tempo) {
      if (forca <= 0.02) return;
      const r = raio * (0.5 + 0.5 * suave(forca)), g = x.createRadialGradient(px, py, r * 0.2, px, py, r * 1.25);
      g.addColorStop(0, 'rgba(76,29,149,' + 0.18 * forca + ')');
      g.addColorStop(0.7, 'rgba(46,16,101,' + 0.62 * forca + ')');
      g.addColorStop(0.82, 'rgba(167,139,250,' + 0.85 * forca + ')');
      g.addColorStop(1, 'rgba(15,5,40,0)');
      x.fillStyle = g;
      x.beginPath(); x.arc(px, py, r * 1.25, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(221,214,254,' + 0.8 * forca + ')';
      x.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const a = (calmo() ? 0 : tempo * (3 + i)) + i * 1.7;
        x.beginPath(); x.ellipse(px, py, r, r * (0.2 + 0.18 * i), a, 0, TAU * 0.7); x.stroke();
      }
    }
    /* Contorno mental de quem é erguido. */
    function halo(px, py, raio, tempo) {
      for (let i = 0; i < 3; i++) {
        const k = calmo() ? (i + 1) / 3 : (tempo * 1.9 + i / 3) % 1;
        x.strokeStyle = 'rgba(232,121,249,' + (1 - k) + ')';
        x.lineWidth = 7 * (1 - k) + 1;
        x.beginPath(); x.ellipse(px, py + 50 - 100 * k, raio * (1 - 0.3 * k), raio * 0.32, 0, 0, TAU); x.stroke();
      }
      esfera(px, py, raio * 0.24, tempo, 'telecinese');
    }
    const orbe = (px, py, raio, tempo) => esfera(px, py, raio, tempo, 'orbes');

    /* ---------- Quedas ---------- */
    /* Rochas que flutuam (k negativo) e desabam sobre a área (k de 0 a 1). */
    function meteoros(px, py, raio, k, tempo, n) {
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4 + n, r = raio * Math.sqrt((i + 0.5) / 13), bx = px + Math.cos(a) * r, by = py + Math.sin(a) * r * 0.55;
        const alto = 210 + 90 * fixo(i + n), tam = 13 + 17 * fixo(i * 3 + n);
        let altura;
        if (k < 0) altura = alto * suave((1 + k) * 1.6) + (calmo() ? 0 : Math.sin(tempo * 9 + i) * 7);
        else altura = alto * (1 - suave(k * 3.4 - fixo(i * 7) * 0.5));
        if (k > 0.45) continue;
        if (k >= 0 && !calmo()) linha([{ x: bx, y: by - altura - tam }, { x: bx, y: by - altura - tam - 55 }], 4, 'rgba(255,255,255,.55)');
        rocha(x, bx, by - altura, tam, i + n, tempo * (1 + fixo(i)) + i, '#8f7a66');
      }
      if (k < 0 || k > 0.8) return;
      const forte = suave(k * 5) * (1 - suave((k - 0.35) / 0.45));
      const g = x.createRadialGradient(px, py - 30, 0, px, py - 30, raio * 1.35);
      g.addColorStop(0, 'rgba(255,255,255,' + forte + ')');
      g.addColorStop(0.55, 'rgba(255,244,214,' + 0.75 * forte + ')');
      g.addColorStop(1, 'rgba(255,230,180,0)');
      x.fillStyle = g;
      x.beginPath(); x.ellipse(px, py - 30, raio * 1.35, raio, 0, 0, TAU); x.fill();
    }

    /* ---------- Objetos lançados ---------- */
    /* Desenha, em torno de (px, py), uma figura girada. */
    function girado(px, py, giro, porte, desenho) {
      x.save();
      x.translate(px, py);
      x.rotate(giro);
      x.scale(porte, porte);
      desenho();
      x.restore();
    }
    const oval = (cor, ox, oy, rx, ry, borda) => {
      x.fillStyle = cor;
      x.beginPath(); x.ellipse(ox, oy, rx, ry, 0, 0, TAU); x.fill();
      if (borda) { x.strokeStyle = borda; x.lineWidth = 3; x.stroke(); }
    };
    /* Tronco deitado, atravessado em relação ao caminho; "volta" é o giro dos anéis. */
    function tronco(px, py, dx, volta, forca, porte = 1) {
      if (forca <= 0.02) return;
      x.globalAlpha = forca;
      /* Atravessado ao rumo: quanto mais horizontal o caminho, mais em pé o tronco aparece. */
      girado(px, py - 30 * porte, dx < 0 ? -1.15 : 1.15, porte, () => {
        x.fillStyle = '#8b5a2b'; x.strokeStyle = '#4a2c12'; x.lineWidth = 4;
        x.beginPath(); x.rect(-78, -30, 156, 60); x.fill(); x.stroke();
        for (let i = 0; i < 4; i++) {
          const oy = -30 + ((volta * 34 + i * 17) % 60 + 60) % 60;
          linha([{ x: -70 + 12 * fixo(i), y: oy }, { x: 60 - 20 * fixo(i + 3), y: oy }], 3, '#6b4220');
        }
        [-78, 78].forEach((ox) => { oval('#d9a86c', ox, 0, 14, 30, '#4a2c12'); oval('#b8834a', ox, 0, 6, 13); });
      });
      x.globalAlpha = 1;
      if (Math.random() < 0.8) vapor(px, py - 8, 1, 40, '214,190,150');
    }
    function capivara(px, py, lado, pulo, porte = 1) {
      c.fillStyle = 'rgba(40,30,10,.28)';
      c.beginPath(); c.ellipse(px, py + 3, 30 * porte, 8 * porte, 0, 0, TAU); c.fill();
      x.save();
      x.translate(px, py - pulo);
      x.scale(lado * porte, porte);
      [-16, -4, 10, 20].forEach((ox) => oval('#7a4a24', ox, -5, 5, 7));
      oval('#b57a45', -2, -22, 28, 18, '#5b3616');
      oval('#b57a45', 24, -36, 17, 14, '#5b3616');
      oval('#8a5a30', 38, -32, 7, 8);
      oval('#7a4a24', 17, -50, 4.5, 5.5);
      oval('#1f130a', 28, -39, 2.6, 2.6);
      x.restore();
    }
    function barril(px, py, giro, porte = 1) {
      girado(px, py, giro, porte, () => {
        oval('#a0652f', 0, 0, 30, 38, '#4a2c12');
        [-17, 17].forEach((oy) => linha([{ x: -25, y: oy }, { x: 25, y: oy }], 7, '#475569'));
        linha([{ x: 0, y: -34 }, { x: 0, y: 34 }], 2, '#6b4220');
      });
    }
    function anzol(de, para, forca) {
      if (forca <= 0.02) return;
      linha([de, para], 7 * forca, 'rgba(51,65,85,.55)');
      linha([de, para], 3 * forca, '#e2e8f0');
      girado(para.x, para.y, Math.atan2(para.y - de.y, para.x - de.x), forca, () => {
        x.strokeStyle = '#1e293b'; x.lineWidth = 9; x.lineCap = 'round';
        x.beginPath(); x.moveTo(-6, 0); x.lineTo(14, 0); x.arc(14, 13, 13, -Math.PI / 2, Math.PI * 0.85); x.stroke();
        x.strokeStyle = '#cbd5e1'; x.lineWidth = 4;
        x.stroke();
      });
    }
    function machado(px, py, giro, porte = 1) {
      anel(px, py, 26 * porte, '226,232,240', 0.14);
      girado(px, py, giro, porte, () => {
        linha([{ x: 0, y: 34 }, { x: 0, y: -26 }], 11, '#4a2c12');
        linha([{ x: 0, y: 34 }, { x: 0, y: -26 }], 6, '#a0652f');
        x.fillStyle = '#cbd5e1'; x.strokeStyle = '#334155'; x.lineWidth = 3;
        [1, -1].forEach((s) => {
          x.beginPath(); x.moveTo(s * 3, -26); x.quadraticCurveTo(s * 40, -42, s * 34, -12); x.quadraticCurveTo(s * 18, -6, s * 3, -10); x.closePath(); x.fill(); x.stroke();
        });
      });
    }

    /* ---------- Áreas novas ---------- */
    /* Funil de vento; os riscos giram em volta do centro. */
    function tornado(px, py, raio, forca, tempo) {
      if (forca <= 0.02) return;
      c.fillStyle = 'rgba(203,213,225,' + 0.35 * forca + ')';
      c.beginPath(); c.ellipse(px, py, raio, raio / 1.4, 0, 0, TAU); c.fill();
      for (let andar = 0; andar < 7; andar++) {
        const r = raio * (0.2 + andar * 0.11), oy = py - andar * 27 * forca;
        for (let i = 0; i < 3; i++) {
          const a = i * TAU / 3 + andar * 0.9 + (calmo() ? 0 : tempo * (13 - andar));
          x.strokeStyle = 'rgba(' + (i ? '241,245,249' : '148,163,184') + ',' + 0.85 * forca + ')';
          x.lineWidth = 6;
          x.lineCap = 'round';
          x.beginPath(); x.ellipse(px + Math.sin(tempo * 7 + andar) * 7, oy, r, r * 0.3, 0, a, a + 1.5); x.stroke();
        }
      }
      if (Math.random() < 0.6 * forca) vapor(px + sortear(-raio, raio) * 0.6, py - 10, 1, 20, '203,213,225');
    }
    /* Flechas que caem sobre a área; k: avanço da onda, de 0 (no alto) a 1 (no chão). */
    function flechas(px, py, raio, k, forca, n) {
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4 + n, r = raio * Math.sqrt((i + 0.5) / 22), bx = px + Math.cos(a) * r, by = py + Math.sin(a) * r / 1.35;
        const q = limitar(k * 1.35 - 0.35 * fixo(i + n)), alto = 300 * (1 - q), ox = alto * 0.28;
        x.globalAlpha = forca;
        linha([{ x: bx - ox - 11, y: by - alto - 40 }, { x: bx - ox, y: by - alto }], 4, '#6b4220');
        linha([{ x: bx - ox - 3, y: by - alto - 11 }, { x: bx - ox, y: by - alto }], 5, '#e2e8f0');
        linha([{ x: bx - ox - 17, y: by - alto - 47 }, { x: bx - ox - 11, y: by - alto - 40 }, { x: bx - ox - 3, y: by - alto - 47 }], 3, '#ef4444');
        x.globalAlpha = 1;
      }
    }
    /* Nuvem rasteira com bolhas. */
    function nuvem(px, py, raio, forca, tempo, n) {
      if (forca <= 0.02) return;
      c.fillStyle = 'rgba(101,163,13,' + 0.32 * forca + ')';
      c.beginPath(); c.ellipse(px, py, raio, raio / 1.35, 0, 0, TAU); c.fill();
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4 + n + (calmo() ? 0 : tempo * (0.5 + fixo(i))), r = raio * Math.sqrt((i + 0.5) / 12) * 0.85;
        const bx = px + Math.cos(a) * r, by = py + Math.sin(a) * r / 1.35 - 26 - 14 * Math.sin(tempo * 2 + i), tam = (30 + 24 * fixo(i + 5)) * (0.5 + 0.5 * forca);
        const g = x.createRadialGradient(bx, by, 0, bx, by, tam);
        g.addColorStop(0, 'rgba(163,230,53,' + 0.42 * forca + ')');
        g.addColorStop(1, 'rgba(63,98,18,0)');
        x.fillStyle = g;
        x.beginPath(); x.arc(bx, by, tam, 0, TAU); x.fill();
      }
      if (Math.random() < 0.35 * forca) gotas(px + sortear(-raio, raio) * 0.7, py - sortear(10, 60), 1, 90, -Math.PI / 2, 0.6, '190,242,100');
    }

    /* ---------- Efeitos sobre o animal ---------- */
    /* Bolha espelhada do Reflexo. */
    function escudo(px, py, raio, tempo) {
      const g = x.createRadialGradient(px, py, raio * 0.4, px, py, raio);
      g.addColorStop(0, 'rgba(224,242,254,0)');
      g.addColorStop(1, 'rgba(125,211,252,.38)');
      x.fillStyle = g;
      x.beginPath(); x.arc(px, py, raio, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.9)';
      x.lineWidth = 3;
      x.beginPath(); x.arc(px, py, raio, 0, TAU); x.stroke();
      const a = calmo() ? 0 : tempo * 3;
      x.lineWidth = 7;
      x.beginPath(); x.arc(px, py, raio * 0.82, a, a + 0.7); x.stroke();
    }
    /* Pequenos arcos elétricos da couraça. */
    function arcos(px, py, raio) {
      for (let i = 0; i < 4; i++) {
        const a = sortear(0, TAU), b = a + sortear(0.5, 1.1);
        const raios = zigue({ x: px + Math.cos(a) * raio, y: py + Math.sin(a) * raio * 0.8 }, { x: px + Math.cos(b) * raio, y: py + Math.sin(b) * raio * 0.8 }, 4, calmo() ? 4 : 12);
        linha(raios, 5, 'rgba(250,204,21,.8)');
        linha(raios, 2, '#ffffff');
      }
    }
    /* Elementos que sobem junto ao animal: furor, veneno e cura. */
    function subindo(px, py, cor, chance = 0.25) {
      if (!calmo() && Math.random() < chance) nova({ tipo: 'brilho', x: px + sortear(-45, 45), y: py + sortear(-10, 35), vy: -110, vida: 0.55, raio: sortear(3, 6), cor });
    }
    function cura(px, py) {
      anel(px, py, 110, '134,239,172', 0.6);
      for (let i = 0; i < quantas(18); i++) nova({ tipo: 'brilho', x: px + sortear(-60, 60), y: py + sortear(-30, 60), vy: sortear(-150, -60), vida: sortear(0.5, 1), raio: sortear(3, 7), cor: '134,239,172' });
    }

    /* ---------- Dreno e transformação ---------- */
    /* Laço ondulado; os pontos correm do alvo para quem o lançou. */
    function laco(de, para, tempo, forca) {
      if (forca <= 0.02) return;
      const dx = para.x - de.x, dy = para.y - de.y, n = Math.hypot(dx, dy) || 1;
      [-1, 1].forEach((lado) => {
        const pontos = Array.from({ length: 25 }, (_, i) => {
          const s = i / 24, p = entre(de, para, s), onda = Math.sin(s * Math.PI) * (34 * lado + (calmo() ? 0 : Math.sin(s * 14 + tempo * 16 + lado) * 12));
          return { x: p.x - dy / n * onda, y: p.y + dx / n * onda };
        });
        linha(pontos, 11 * forca, 'rgba(136,19,55,.4)');
        linha(pontos, 4.5 * forca, 'rgba(251,113,133,.95)');
        for (let i = 0; i < 4; i++) {
          const p = pontos[Math.floor((1 - ((tempo * 1.5 + i / 4) % 1)) * 24)];
          esfera(p.x, p.y, 5 * forca, tempo, 'drenar');
        }
      });
    }
    function poder(pes, altura, tempo, cor = '254,240,138') {
      const g = c.createRadialGradient(pes.x, pes.y, 0, pes.x, pes.y, 90);
      g.addColorStop(0, 'rgba(' + cor + ',.75)');
      g.addColorStop(1, 'rgba(' + cor + ',0)');
      c.fillStyle = g;
      c.beginPath(); c.ellipse(pes.x, pes.y, 90, 34, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(' + cor + ',.85)';
      c.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const k = calmo() ? i / 5 : (tempo * 1.3 + i / 5) % 1, ox = (fixo(i * 7) - 0.5) * 100;
        c.globalAlpha = 1 - k;
        c.beginPath(); c.moveTo(pes.x + ox, pes.y - k * altura); c.lineTo(pes.x + ox, pes.y - k * altura - 30); c.stroke();
        c.globalAlpha = 1;
      }
      if (!calmo() && Math.random() < 0.35) nova({ tipo: 'brilho', x: pes.x + sortear(-55, 55), y: pes.y - sortear(0, altura), vy: -90, vida: 0.5, raio: sortear(2, 4), cor });
    }
    function transformar(px, py) {
      anel(px, py, 160, '254,240,138', 0.55);
      anel(px, py, 100, '255,255,255', 0.4);
      gotas(px, py, 36, 560, null, TAU, '253,224,71');
      piscar(0.75);
      tremer(12);
    }

    /* ---------- Chão ---------- */
    function escurecer(quanto) {
      if (quanto <= 0) return;
      c.fillStyle = 'rgba(8,18,52,' + 0.38 * quanto * (calmo() ? 0.5 : 1) + ')';
      c.fillRect(0, 0, 960, 560);
    }
    /* Linha mirada pelo especial adversário: indica a hora de desviar. */
    function mira(de, para, largura, tempo, cor) {
      c.save();
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(' + cor + ',' + (0.22 + 0.12 * Math.sin(tempo * 22)) + ')';
      c.lineWidth = largura;
      c.beginPath(); c.moveTo(de.x, de.y); c.lineTo(para.x, para.y); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.lineWidth = 3;
      c.setLineDash([14, 12]);
      c.lineDashOffset = -tempo * 160;
      c.beginPath(); c.moveTo(de.x, de.y); c.lineTo(para.x, para.y); c.stroke();
      c.restore();
    }
    /* Área mirada por um especial que cai em um ponto. */
    function area(px, py, raio, tempo, cor) {
      c.save();
      c.fillStyle = 'rgba(' + cor + ',' + (0.24 + 0.12 * Math.sin(tempo * 22)) + ')';
      c.beginPath(); c.ellipse(px, py, raio, raio / 1.3, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.85)';
      c.lineWidth = 3;
      c.setLineDash([14, 12]);
      c.lineDashOffset = -tempo * 160;
      c.beginPath(); c.ellipse(px, py, raio, raio / 1.3, 0, 0, TAU); c.stroke();
      c.restore();
    }
    /* Aura de energia cheia. */
    function aura(pes, tempo) {
      for (let i = 0; i < 2; i++) {
        const k = (tempo * 1.1 + i / 2) % 1;
        c.strokeStyle = 'rgba(125,211,252,' + 0.85 * (1 - k) + ')';
        c.lineWidth = 5 * (1 - k) + 1;
        c.beginPath(); c.ellipse(pes.x, pes.y, 40 + 45 * k, 14 + 16 * k, 0, 0, TAU); c.stroke();
      }
    }
    const pingar = (px, py) => { if (!calmo() && Math.random() < 0.18) nova({ tipo: 'gota', x: px + sortear(-35, 35), y: py + sortear(-30, 20), vy: sortear(20, 80), g: 500, vida: 0.45, raio: sortear(2, 3.5), cor: '125,211,252' }); };

    /* ---------- Quadro ---------- */
    function limpar(dt) {
      c.setTransform(escala, 0, 0, escala, 0, 0);
      x.setTransform(escala, 0, 0, escala, 0, 0);
      c.clearRect(0, 0, 960, 560);
      x.clearRect(0, 0, 960, 560);
      marcasNoChao = marcasNoChao.filter((p) => (p.idade += dt) < p.vida);
    }
    function marcas() {
      marcasNoChao.forEach((p) => {
        const a = suave(p.idade * 6) * (1 - suave((p.idade - p.vida + 1.5) / 1.5)), r = p.raio * (0.6 + 0.4 * suave(p.idade * 3));
        const oval = (cor, ox, oy, rx, ry) => { c.fillStyle = cor; c.beginPath(); c.ellipse(p.x + ox, p.y + oy, rx, ry, 0, 0, TAU); c.fill(); };
        if (p.tipo === 'poca') {
          oval('rgba(56,140,220,' + a * 0.5 + ')', 0, 4, r, r * 0.34);
          oval('rgba(220,245,255,' + a * 0.35 + ')', -r * 0.3, 0, r * 0.3, r * 0.07);
        } else if (p.tipo === 'queimado') {
          oval('rgba(45,25,10,' + a * 0.55 + ')', 0, 2, r * 1.3, r * 0.5);
          oval('rgba(20,10,5,' + a * 0.55 + ')', 0, 2, r * 0.65, r * 0.25);
        } else {
          oval('rgba(70,45,20,' + a * 0.55 + ')', 0, 2, r * 1.2, r * 0.46);
          for (let i = 0; i < 9; i++) {
            const g = i * TAU / 9 + fixo(i + p.n);
            c.globalAlpha = a;
            rocha(c, p.x + Math.cos(g) * r * 1.2, p.y + Math.sin(g) * r * 0.46, 5 + 7 * fixo(i * 3 + p.n), i + p.n, g, '#8a6a4a');
            c.globalAlpha = 1;
          }
        }
      });
    }
    /* Desenha e avança as partículas; devolve o deslocamento do tremor da tela. */
    function particular(dt) {
      particulas = particulas.filter((p) => (p.idade += dt) < p.vida);
      particulas.forEach((p) => {
        const k = p.idade / p.vida;
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.tipo === 'gota') {
          x.strokeStyle = 'rgba(' + p.cor + ',' + (1 - k * k) + ')';
          x.lineWidth = p.raio * (1 - k * 0.5);
          x.lineCap = 'round';
          x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022); x.stroke();
        } else if (p.tipo === 'brilho') {
          x.fillStyle = 'rgba(' + p.cor + ',' + (0.4 + 0.6 * k) + ')';
          x.beginPath(); x.arc(p.x, p.y, p.raio * (1 - k * 0.4), 0, TAU); x.fill();
        } else if (p.tipo === 'brasa') {
          x.fillStyle = 'rgba(255,' + Math.round(220 - 170 * k) + ',40,' + (1 - k) + ')';
          x.beginPath(); x.arc(p.x, p.y, p.raio * (1 - k * 0.5), 0, TAU); x.fill();
        } else if (p.tipo === 'lasca') {
          p.giro += p.volta * dt;
          x.fillStyle = 'rgba(' + p.cor + ',' + (1 - k * k) + ')';
          x.strokeStyle = 'rgba(14,116,144,' + 0.7 * (1 - k) + ')';
          x.lineWidth = 1.5;
          x.beginPath();
          [[1.4, 0], [-0.7, 0.6], [-0.5, -0.7]].forEach(([r, s], i) => x[i ? 'lineTo' : 'moveTo'](p.x + (Math.cos(p.giro) * r - Math.sin(p.giro) * s) * p.raio, p.y + (Math.sin(p.giro) * r + Math.cos(p.giro) * s) * p.raio));
          x.closePath(); x.fill(); x.stroke();
        } else if (p.tipo === 'pedra') {
          p.giro += p.volta * dt;
          x.globalAlpha = 1 - k * k;
          rocha(x, p.x, p.y, p.raio, Math.round(p.raio * 10), p.giro, 'rgb(' + p.cor + ')');
          x.globalAlpha = 1;
        } else if (p.tipo === 'vapor') {
          const r = p.raio * (0.6 + 1.5 * k), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, 'rgba(' + p.cor + ',' + 0.55 * (1 - k) * suave(k * 5) + ')');
          g.addColorStop(1, 'rgba(' + p.cor + ',0)');
          x.fillStyle = g;
          x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill();
        } else if (p.tipo === 'bola') {
          const r = p.raio * (0.35 + 0.65 * suave(k * 2.2)), a = 1 - suave((k - 0.4) / 0.6);
          const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, 'rgba(255,255,235,' + a + ')');
          g.addColorStop(0.35, 'rgba(255,214,90,' + a + ')');
          g.addColorStop(0.7, 'rgba(249,115,22,' + 0.85 * a + ')');
          g.addColorStop(1, 'rgba(153,27,27,0)');
          x.fillStyle = g;
          x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill();
        } else if (p.tipo === 'anel') {
          const r = p.raio * (0.15 + 0.85 * (1 - (1 - k) * (1 - k)));
          x.strokeStyle = 'rgba(' + p.cor + ',' + (1 - k) + ')';
          x.lineWidth = 12 * (1 - k) + 1;
          x.beginPath(); x.ellipse(p.x, p.y, r, r * 0.72, 0, 0, TAU); x.stroke();
        } else if (p.tipo === 'linhas') {
          x.strokeStyle = 'rgba(' + p.cor + ',' + 0.8 * (1 - k) + ')';
          x.lineCap = 'round';
          for (let i = 0; i < 22; i++) {
            const a = p.giro + i * TAU / 22 + fixo(i) * 0.2, de = 90 + 170 * k + 60 * fixo(i + 3), ate = de + 90 + 150 * fixo(i + 9);
            x.lineWidth = 2 + 5 * fixo(i + 5) * (1 - k);
            x.beginPath(); x.moveTo(p.x + Math.cos(a) * de, p.y + Math.sin(a) * de); x.lineTo(p.x + Math.cos(a) * ate, p.y + Math.sin(a) * ate); x.stroke();
          }
        } else if (p.tipo === 'estrela') {
          const r = p.raio * (0.4 + 0.9 * k);
          x.fillStyle = 'rgba(255,250,215,' + (1 - k) + ')';
          x.beginPath();
          for (let i = 0; i < 14; i++) {
            const a = p.giro + i * TAU / 14, q = i % 2 ? r * 0.34 : r;
            x[i ? 'lineTo' : 'moveTo'](p.x + Math.cos(a) * q, p.y + Math.sin(a) * q);
          }
          x.fill();
        } else if (p.tipo === 'risco') {
          x.strokeStyle = 'rgba(255,255,255,' + 0.85 * (1 - k) + ')';
          x.lineWidth = 3;
          x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 0.09, p.y - p.vy * 0.09); x.stroke();
        } else {
          p.vy *= 1 - dt * 2;
          x.globalAlpha = 1 - suave((k - 0.65) / 0.35);
          x.font = '900 ' + (p.grande ? 34 : 24) + 'px system-ui, sans-serif';
          x.textAlign = 'center';
          x.lineJoin = 'round';
          x.lineWidth = 6;
          x.strokeStyle = '#17233f';
          x.strokeText(p.texto, p.x, p.y);
          x.fillStyle = p.cor || '#ffffff';
          x.fillText(p.texto, p.x, p.y);
          x.globalAlpha = 1;
        }
      });
      if (clarao > 0.01) {
        x.fillStyle = 'rgba(245,250,255,' + clarao + ')';
        x.fillRect(0, 0, 960, 560);
        clarao *= Math.exp(-dt * 14);
      }
      tremor *= Math.exp(-dt * 7);
      return tremor > 0.4 ? { x: sortear(-tremor, tremor), y: sortear(-tremor, tremor) } : { x: 0, y: 0 };
    }

    return {
      limpar, marcas, escurecer, mira, area, aura, carga, jato, bola, chamas, trilha, bloco, erupcao,
      impacto, explosao, estouroDePedras, fumaca, gotas, vapor, pedacos, pingar, anel, linhas, numero, estrela, rastro, marca, tremer, piscar, particular,
      relampago, feixe, torrente, clarear, redemoinho, descarga, poeira, giro, monte, turbilhao, prisao, halo, orbe, meteoros, laco, poder, transformar,
      esfera, tronco, capivara, barril, anzol, machado, tornado, flechas, nuvem, escudo, arcos, subindo, cura
    };
  };
})();
