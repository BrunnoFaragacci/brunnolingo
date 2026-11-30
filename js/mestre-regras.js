/* Game master: libera todo o conteúdo em uma cópia do progresso, usada somente nesse modo.
   O progresso normal nunca passa por aqui. Ver testes/mestre.js. */
(function (raiz) {
  'use strict';

  const node = typeof module !== 'undefined' && module.exports;
  const F = node ? require('./fazenda-regras.js') : raiz.Fazenda;
  const B = node ? require('./batalha-regras.js') : raiz.Batalha;
  const I = node ? require('./itens-regras.js') : raiz.Itens;
  const D = node ? require('./duelo-regras.js') : raiz.Duelo;
  const T = node ? require('./treino-regras.js') : raiz.Treino;
  const A = node ? require('./arena-regras.js') : raiz.Arena;

  const MOEDAS = 9999999, FOLHAS = 99999999, ESSENCIA = 99999;
  /* Libera todas as plantações, animais, defesas, áreas e construções. */
  const NIVEL_DA_FAZENDA = 15;

  /* Repõe os saldos e encerra as esperas: obras, plantios, produção, treinos e fôlego. */
  function manter(estado, agora) {
    estado.moedas = MOEDAS;
    estado.vila.folhas = FOLHAS;
    I.mochila(estado).essencia = ESSENCIA;
    const f = estado.fazenda;
    f.adubo = F.MAX_ADUBO;
    f.guerra.folego = B.MAX_FOLEGO;
    f.guerra.desde = 0;
    Object.values(f.lotes || {}).forEach((item) => {
      const s = F.situacao(item, agora).tipo;
      if (s === 'crescendo') item.d = Math.max(0, agora - item.p);
      else if (s === 'produzindo') item.f = agora - F.ANIMAIS[item.a].tempo;
    });
    const antes = estado.vila.mexido;
    F.acelerar(estado, Infinity, agora);
    T.acelerar(estado, Infinity, agora);
    Object.values(estado.vila.obras || {}).forEach((o) => { o.ate = Math.min(o.ate, agora); });
    /* A manutenção automática não conta como uso do aparelho. */
    estado.vila.mexido = antes;
    return estado;
  }

  /* "itensDaLoja": identificadores de todas as peças vendidas. Pode ser repetida sem efeito adicional. */
  function liberar(estado, agora, itensDaLoja = []) {
    F.criar(estado, agora);
    const f = estado.fazenda;
    itensDaLoja.forEach((id) => { estado.itens[id] = true; });

    f.xp = Math.max(f.xp, F.xpDoNivel(NIVEL_DA_FAZENDA));
    f.area = F.AREAS.length - 1;
    f.culturas = f.culturas || {};
    Object.keys(F.CULTURAS).forEach((id) => { f.culturas[id] = { n: F.MAX_NIVEL }; });

    Object.keys(F.PERSONAGENS).forEach((id) => {
      const b = f.bichos[id] = f.bichos[id] || {};
      b.n = F.MAX_NIVEL;
      delete b.o;
      delete b.x;
      delete b.tr;
      const naturais = D.NATURAIS[id] || [];
      b.a = D.APRENDIVEIS.filter((g) => !naturais.includes(g));
    });

    const mochila = I.mochila(estado);
    Object.keys(I.ITENS).forEach((id) => {
      const antes = mochila.itens[id] || {};
      mochila.itens[id] = { n: I.MAX_NIVEL, em: antes.em || '', t: I.MAX_TIER, c: antes.c || 0 };
    });
    mochila.presente = true;

    estado.arena.degrau = A.BOTS.length;
    return manter(estado, agora);
  }

  const Mestre = { MOEDAS, FOLHAS, ESSENCIA, NIVEL_DA_FAZENDA, liberar, manter };
  if (node) module.exports = Mestre;
  else raiz.Mestre = Mestre;
})(typeof window !== 'undefined' ? window : globalThis);
