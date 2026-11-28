/* Efeitos desenhados por código para o duelo: carga, jato de água, impacto, gotas e vapor.
   Há dois quadros: o do chão (atrás dos animais) e o da frente. Coordenadas do campo (960 × 560). */
(function () {
  'use strict';

  const BL = window.BL;
  const TAU = Math.PI * 2;
  const sortear = (a, b) => a + Math.random() * (b - a);
  const limitar = (v) => Math.max(0, Math.min(1, v));
  const suave = (v) => { const t = limitar(v); return t * t * (3 - 2 * t); };

  /* calmo(): verdadeiro quando o aparelho pede menos animação. */
  BL.efeitosDoDuelo = function (chao, frente, calmo) {
    const c = chao.getContext('2d'), x = frente.getContext('2d');
    const escala = Math.min(2, window.devicePixelRatio || 1);
    [chao, frente].forEach((q) => { q.width = 960 * escala; q.height = 560 * escala; });
    let particulas = [], pocas = [], tremor = 0, clarao = 0;

    const quantas = (n) => (calmo() ? Math.ceil(n / 4) : n);
    const nova = (p) => { if (particulas.length < 600) particulas.push(Object.assign({ vx: 0, vy: 0, g: 0, idade: 0, vida: 0.6, raio: 4 }, p)); };

    /* ---------- Partículas ---------- */
    function gotas(px, py, n, forca, dir = null, abertura = TAU) {
      for (let i = 0; i < quantas(n); i++) {
        const a = dir === null ? sortear(0, TAU) : dir + sortear(-abertura, abertura) / 2, v = sortear(0.3, 1) * forca;
        nova({ tipo: 'gota', x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - forca * 0.25, g: 900, vida: sortear(0.35, 0.75), raio: sortear(2, 6) });
      }
    }
    function vapor(px, py, n, espalhar = 40) {
      for (let i = 0; i < quantas(n); i++) {
        nova({ tipo: 'vapor', x: px + sortear(-espalhar, espalhar), y: py + sortear(-espalhar, espalhar) / 2, vx: sortear(-25, 25), vy: sortear(-75, -25), vida: sortear(0.8, 1.5), raio: sortear(12, 26) });
      }
    }
    const anel = (px, py, raio, cor = '255,255,255', vida = 0.45) => nova({ tipo: 'anel', x: px, y: py, raio, cor, vida });
    /* Com "chave", o número que ainda está na tela é atualizado no lugar. */
    function numero(px, py, texto, grande, chave) {
      const antes = chave && particulas.find((p) => p.chave === chave);
      if (antes) Object.assign(antes, { texto, x: px, y: py, vy: -40, idade: 0 });
      else nova({ tipo: 'numero', x: chave ? px : px + sortear(-14, 14), y: py, vy: -70, vida: 0.9, texto, grande, chave });
    }
    const estrela = (px, py) => nova({ tipo: 'estrela', x: px, y: py, vida: 0.22, raio: 34, giro: sortear(0, TAU) });
    const rastro = (px, py, dx, dy) => {
      for (let i = 0; i < quantas(9); i++) nova({ tipo: 'risco', x: px + sortear(-45, 45), y: py + sortear(-45, 45), vx: dx, vy: dy, vida: sortear(0.18, 0.32) });
    };
    const poca = (px, py) => pocas.push({ x: px, y: py, idade: 0, vida: 4, raio: sortear(48, 70) });
    const tremer = (forca) => { if (!calmo()) tremor = Math.max(tremor, forca); };
    const piscar = (forca) => { if (!calmo()) clarao = Math.max(clarao, forca); };

    function impacto(px, py, pes) {
      gotas(px, py, 46, 520);
      anel(px, py, 110);
      anel(px, py, 70, '125,211,252', 0.6);
      anel(pes.x, pes.y, 90, '255,255,255', 0.5);
      vapor(px, py, 9);
      poca(pes.x, pes.y);
      tremer(15);
      piscar(0.5);
    }

    /* ---------- Carga ---------- */
    function esfera(px, py, raio, tempo) {
      const brilho = x.createRadialGradient(px, py, 0, px, py, raio * 2.6);
      brilho.addColorStop(0, 'rgba(255,255,255,.95)');
      brilho.addColorStop(0.25, 'rgba(186,236,255,.95)');
      brilho.addColorStop(0.45, 'rgba(56,170,255,.75)');
      brilho.addColorStop(1, 'rgba(30,100,255,0)');
      x.fillStyle = brilho;
      x.beginPath(); x.arc(px, py, raio * 2.6, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(224,247,255,.85)';
      x.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const a = tempo * (7 + i * 2) + i * 2.1;
        x.beginPath(); x.arc(px, py, raio * (1.25 + i * 0.22), a, a + 1.7); x.stroke();
      }
    }
    /* Duas esferas que crescem ao lado do animal, atraindo gotas. p: avanço da carga, de 0 a 1. */
    function carga(bocas, p, pes, tempo) {
      c.strokeStyle = 'rgba(224,247,255,' + (0.35 + 0.5 * p) + ')';
      c.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const k = (tempo * 1.8 + i / 3) % 1, raio = 125 * (1 - k) + 30;
        c.globalAlpha = k;
        c.beginPath(); c.ellipse(pes.x, pes.y, raio, raio * 0.38, 0, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
      bocas.forEach((b) => {
        const raio = 4 + 17 * suave(p) + Math.sin(tempo * 34) * 1.6;
        esfera(b.x, b.y, raio, tempo);
        if (Math.random() < (calmo() ? 0.15 : 0.7)) {
          const a = sortear(0, TAU), d = sortear(55, 100), vida = sortear(0.22, 0.34);
          nova({ tipo: 'brilho', x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, vx: -Math.cos(a) * d / vida, vy: -Math.sin(a) * d / vida, vida, raio: sortear(2, 4.5) });
        }
      });
    }

    /* ---------- Jato ---------- */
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
       avanco: fração percorrida; força: 0 a 1, usada para afinar o jato no fim. */
    function jato(bocas, destino, avanco, forca, tempo) {
      if (forca <= 0.02) return;
      const jatos = bocas.map((b, i) => {
        const centro = { x: (bocas[0].x + bocas[1].x) / 2, y: (bocas[0].y + bocas[1].y) / 2 };
        const meio = { x: centro.x + (destino.x - centro.x) * 0.5 + (b.x - centro.x) * 1.5, y: centro.y + (destino.y - centro.y) * 0.5 + (b.y - centro.y) * 1.5 };
        return { pontos: curva(b, meio, destino, avanco, tempo, i * 2.4), fase: i * 2.4, boca: b };
      });
      /* As camadas são desenhadas para os dois jatos de cada vez, para que se fundam ao convergir. */
      [[62, 'rgba(37,99,235,.28)'], [42, 'rgba(14,132,255,.85)'], [29, '#4cc3ff'], [17, '#bfeaff'], [9, '#ffffff']].forEach(([largura, cor]) => {
        jatos.forEach((j) => fita(j.pontos, largura * forca, cor, tempo, j.fase));
      });
      jatos.forEach((j) => {
        esfera(j.boca.x, j.boca.y, 13 * forca, tempo);
        for (let i = 0; i < quantas(3); i++) {
          const k = Math.floor(sortear(2, j.pontos.length)), p = j.pontos[k], antes = j.pontos[k - 1];
          const a = Math.atan2(p.y - antes.y, p.x - antes.x), v = sortear(250, 520), lado = sortear(-1, 1) * 150;
          nova({ tipo: 'gota', x: p.x + p.nx * lado * 0.15, y: p.y + p.ny * lado * 0.15, vx: Math.cos(a) * v + p.nx * lado, vy: Math.sin(a) * v + p.ny * lado, g: 500, vida: sortear(0.18, 0.4), raio: sortear(1.5, 4) });
        }
      });
      const ponta = jatos[0].pontos[jatos[0].pontos.length - 1];
      esfera(ponta.x, ponta.y, 22 * forca * (1 + 0.15 * Math.sin(tempo * 45)), -tempo);
      gotas(ponta.x, ponta.y, 4, 380);
    }

    /* ---------- Marcas no chão ---------- */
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
    /* Aura de energia cheia. */
    function aura(pes, tempo) {
      for (let i = 0; i < 2; i++) {
        const k = (tempo * 1.1 + i / 2) % 1;
        c.strokeStyle = 'rgba(125,211,252,' + 0.85 * (1 - k) + ')';
        c.lineWidth = 5 * (1 - k) + 1;
        c.beginPath(); c.ellipse(pes.x, pes.y, 40 + 45 * k, 14 + 16 * k, 0, 0, TAU); c.stroke();
      }
    }

    /* ---------- Quadro ---------- */
    function limpar(dt) {
      c.setTransform(escala, 0, 0, escala, 0, 0);
      x.setTransform(escala, 0, 0, escala, 0, 0);
      c.clearRect(0, 0, 960, 560);
      x.clearRect(0, 0, 960, 560);
      pocas = pocas.filter((p) => (p.idade += dt) < p.vida);
    }
    function molhado() {
      pocas.forEach((p) => {
        const a = 0.5 * suave(p.idade * 6) * (1 - suave((p.idade - p.vida + 1.5) / 1.5)), r = p.raio * (0.6 + 0.4 * suave(p.idade * 3));
        c.fillStyle = 'rgba(56,140,220,' + a + ')';
        c.beginPath(); c.ellipse(p.x, p.y + 4, r, r * 0.34, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(220,245,255,' + a * 0.7 + ')';
        c.beginPath(); c.ellipse(p.x - r * 0.3, p.y, r * 0.3, r * 0.07, 0, 0, TAU); c.fill();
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
          x.strokeStyle = 'rgba(186,232,255,' + (1 - k * k) + ')';
          x.lineWidth = p.raio * (1 - k * 0.5);
          x.lineCap = 'round';
          x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022); x.stroke();
        } else if (p.tipo === 'brilho') {
          x.fillStyle = 'rgba(214,244,255,' + (0.4 + 0.6 * k) + ')';
          x.beginPath(); x.arc(p.x, p.y, p.raio * (1 - k * 0.4), 0, TAU); x.fill();
        } else if (p.tipo === 'vapor') {
          const r = p.raio * (0.6 + 1.5 * k), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, 'rgba(245,250,255,' + 0.55 * (1 - k) * suave(k * 5) + ')');
          g.addColorStop(1, 'rgba(245,250,255,0)');
          x.fillStyle = g;
          x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill();
        } else if (p.tipo === 'anel') {
          const r = p.raio * (0.15 + 0.85 * (1 - (1 - k) * (1 - k)));
          x.strokeStyle = 'rgba(' + p.cor + ',' + (1 - k) + ')';
          x.lineWidth = 12 * (1 - k) + 1;
          x.beginPath(); x.ellipse(p.x, p.y, r, r * 0.72, 0, 0, TAU); x.stroke();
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
          x.fillStyle = p.grande ? '#7dd3fc' : '#ffffff';
          x.fillText(p.texto, p.x, p.y);
          x.globalAlpha = 1;
        }
      });
      if (clarao > 0.01) {
        x.fillStyle = 'rgba(235,248,255,' + clarao + ')';
        x.fillRect(0, 0, 960, 560);
        clarao *= Math.exp(-dt * 14);
      }
      tremor *= Math.exp(-dt * 7);
      return tremor > 0.4 ? { x: sortear(-tremor, tremor), y: sortear(-tremor, tremor) } : { x: 0, y: 0 };
    }

    return { limpar, molhado, escurecer, mira, aura, carga, jato, impacto, gotas, vapor, anel, numero, estrela, rastro, poca, tremer, particular };
  };
})();
