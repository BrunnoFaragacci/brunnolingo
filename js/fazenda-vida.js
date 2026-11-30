/* Movimento no campo da fazenda: os animais andam e comem, e a Capi caminha até o lote e trabalha nele. */
(function () {
  'use strict';

  const BL = window.BL;
  const A = window.ANIMACOES || {};
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Capi fazendeira ---------- */
  const PASSADA = 780;      /* duração, em ms, de um ciclo de caminhada */
  const TRABALHO = 1150;    /* duração, em ms, da animação de trabalho */
  let lugar = null, destino = null, velocidade = 0, esquerda = false, trabalhar = false, inicioDoTrabalho = 0;

  /* Define aonde a Capi deve ir; na primeira vez, ela já aparece no lugar. */
  function irPara(x, y) {
    if (!lugar) { lugar = { x, y }; destino = { x, y }; return; }
    if (destino.x === x && destino.y === y) return;
    destino = { x, y };
    /* Quanto mais longe, mais depressa, para a chegada não demorar. */
    velocidade = Math.max(130, Math.hypot(x - lugar.x, y - lugar.y) / 0.8);
    inicioDoTrabalho = 0;
  }
  /* Ao chegar (ou de imediato), a Capi faz o movimento de trabalhar na terra. */
  function trabalho() { trabalhar = true; inicioDoTrabalho = 0; }

  function moverCapi(g, agora, dt) {
    const desenho = g.querySelector('.quadros'), a = desenho && A[desenho.dataset.folha];
    if (!lugar || !a) return;
    const dx = destino.x - lugar.x, dy = destino.y - lugar.y, falta = Math.hypot(dx, dy);
    let quadro = a.andar, andando = false;
    if (calmo.matches) { lugar = { x: destino.x, y: destino.y }; trabalhar = false; }
    else if (falta > 0.5) {
      const passo = Math.min(falta, velocidade * dt);
      lugar = { x: lugar.x + dx / falta * passo, y: lugar.y + dy / falta * passo };
      if (Math.abs(dx) > 1) esquerda = dx < 0;
      quadro = Math.floor(agora % PASSADA / PASSADA * a.andar);
      andando = true;
    } else if (trabalhar) {
      if (!inicioDoTrabalho) {
        inicioDoTrabalho = agora;
        /* O lote fica à direita da Capi. */
        esquerda = false;
      }
      const parte = (agora - inicioDoTrabalho) / TRABALHO;
      if (parte >= 1) trabalhar = false;
      else quadro = a.andar + Math.min(a.golpe - 1, Math.floor(parte * a.golpe));
    }
    g.setAttribute('transform', 'translate(' + lugar.x.toFixed(1) + ',' + lugar.y.toFixed(1) + ')');
    g.classList.toggle('parada', !andando && !trabalhar);
    g.querySelector('.vira').setAttribute('transform', esquerda ? 'scale(-1,1)' : '');
    BL.sprites.quadro(desenho, quadro);
  }

  /* ---------- Animais ---------- */
  const ESQUERDA = -13, DIREITA = 11;
  const roteiros = {};
  /* Sequência que se repete: cada trecho tem duração, movimento, posições e lado para o qual o animal olha. */
  function roteiro(tipo, situacao) {
    const nome = tipo + ' ' + situacao;
    if (roteiros[nome]) return roteiros[nome];
    const a = A[tipo], andar = a.ciclo * 2, comer = a.duracao;
    const trecho = (d, faz, de, ate, vira) => ({ d, faz, de, ate, vira });
    const ida = trecho(andar, 'andar', ESQUERDA, DIREITA, false), volta = trecho(andar, 'andar', DIREITA, ESQUERDA, true);
    const parado = (x, vira, d) => trecho(d, 'parar', x, x, vira);
    const lista = situacao === 'faminto'
      ? [ida, parado(DIREITA, false, 2600), volta, parado(ESQUERDA, true, 3200)]
      : [ida, trecho(comer, 'comer', DIREITA, DIREITA, false), parado(DIREITA, false, 900), volta,
        parado(ESQUERDA, true, 1400), trecho(comer, 'comer', ESQUERDA, ESQUERDA, true)];
    return (roteiros[nome] = { lista, total: lista.reduce((t, x) => t + x.d, 0) });
  }

  /* Atraso próprio de cada lote, para que os animais não se movam juntos. */
  const atraso = (chave) => { const [x, y] = chave.split(',').map(Number); return x * 3137 + y * 5711; };

  function moverAnimal(g, agora) {
    const tipo = g.dataset.ator, situacao = g.dataset.situacao, a = A[tipo], desenho = g.querySelector('.quadros');
    if (!a || !desenho) return;
    let quadro = a.andar, x = 0, vira = false;
    if (!calmo.matches && situacao !== 'pronto') {
      const r = roteiro(tipo, situacao);
      let t = (agora + atraso(g.closest('[data-item]').dataset.item)) % r.total, i = 0;
      while (t >= r.lista[i].d) t -= r.lista[i++].d;
      const s = r.lista[i], parte = t / s.d;
      x = s.de + (s.ate - s.de) * parte;
      vira = s.vira;
      if (s.faz === 'andar') quadro = Math.floor(t % a.ciclo / a.ciclo * a.andar);
      else if (s.faz === 'comer') quadro = a.andar + Math.min(a.golpe - 1, Math.floor(parte * a.golpe));
    }
    g.setAttribute('transform', 'translate(' + x.toFixed(2) + ',0)' + (vira ? ' scale(-1,1)' : ''));
    BL.sprites.quadro(desenho, quadro);
  }

  /* ---------- Relógio dos quadros ---------- */
  let ligado = 0, antes = 0;
  function passo(agora) {
    const campo = document.querySelector('.campo');
    if (!campo) return false;
    const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    campo.querySelectorAll('[data-ator]').forEach((g) => moverAnimal(g, agora));
    const capi = campo.querySelector('.fazendeiro');
    if (capi) moverCapi(capi, agora, dt);
    return true;
  }
  function quadroSeguinte(agora) { ligado = passo(agora) ? requestAnimationFrame(quadroSeguinte) : 0; }
  /* Chamado quando a tela da fazenda é montada; o laço se encerra sozinho ao sair dela. */
  function ligar() {
    if (ligado) return;
    antes = performance.now();
    ligado = requestAnimationFrame(quadroSeguinte);
  }

  BL.vidaFazenda = { ligar, irPara, trabalho, passo, posicao: () => lugar };
})();
