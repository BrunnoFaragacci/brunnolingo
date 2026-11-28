/* Verifica as regras das batalhas: node testes/batalha.js */
'use strict';
const path = require('path');
const assert = require('assert');
const F = require(path.join(__dirname, '..', 'js', 'fazenda-regras.js'));
const B = require(path.join(__dirname, '..', 'js', 'batalha-regras.js'));

const HORA = 3600000;
const agora = 1000000000000;
const novoEstado = (folhas = 5000) => ({
  moedas: 0, vila: { folhas, mexido: 0 },
  fazenda: {
    criada: false, area: 0, xp: 0, adubo: 3, lotes: {}, celeiro: {}, pedidos: [], entregas: { data: '', n: 0 },
    guerra: { folego: 3, desde: 0, ultimo: 0, vitorias: 0, rivais: {} }
  }
});

/* Defesas: limite por nível, venda e situação */
const e = novoEstado();
F.criar(e, agora);
assert(!F.construir(e, '1,0', 'defesa', 'cao', agora).ok, 'O cão de guarda precisa ser capturado');
e.fazenda.bichos.cao = { n: 1 };
assert(F.construir(e, '1,0', 'defesa', 'cao', agora).ok);
assert.strictEqual(e.vila.folhas, 5000, 'Colocar o cão capturado não custa folhas');
assert(!F.construir(e, '2,0', 'defesa', 'cao', agora).ok, 'Limite de cães no nível 1');
assert(!F.construir(e, '2,0', 'defesa', 'torre', agora).ok, 'Torre exige nível 3');
assert.strictEqual(F.situacao(e.fazenda.lotes['1,0'], agora).tipo, 'defesa');
assert.strictEqual(F.acaoDe(e.fazenda.lotes['1,0'], agora), '');
assert.strictEqual(F.remover(e, '1,0', agora).folhas, 0, 'O cão volta para a coleção');
F.construir(e, '1,0', 'defesa', 'cao', agora);

/* Fôlego */
const g = e.fazenda.guerra;
assert(B.gastarFolego(e, agora) && B.gastarFolego(e, agora) && B.gastarFolego(e, agora));
assert(!B.gastarFolego(e, agora));
assert.strictEqual(B.folego(g, agora + 2 * HORA), 1);
assert.strictEqual(B.darFolego(e, agora + 3 * HORA), 1);
assert.strictEqual(B.folego(g, agora + 3 * HORA), 2);
assert.strictEqual(B.folego(g, agora + 4 * HORA), 3, 'A recarga em andamento é preservada');
assert.strictEqual(B.folego(g, agora + 100 * HORA), B.MAX_FOLEGO);

/* Mapa: ida, volta e dados adulterados */
const mapa = B.mapaDe(e);
assert.deepStrictEqual(B.validarMapa(mapa, 1), mapa);
const ruim = B.validarMapa({ c: 99, l: -1, itens: [[0, 0, 'defesa', 'cao'], [1, 0, 'defesa', 'cao'], [0, 0, 'solo', ''], [2, 0, 'animal', '__proto__'], [3, 0, 'x', 'y'], [9, 9, 'solo', ''], null] }, 1);
assert.deepStrictEqual(ruim, { c: 6, l: 4, itens: [[0, 0, 'defesa', 'cao']] });
assert.deepStrictEqual(B.validarMapa(null, 1), { c: 4, l: 4, itens: [] });

/* Lançamentos */
const b = B.criar(mapa, 1, B.exercitoDe(e));
assert(!B.lancar(b, 'galo', 1, 1), 'Não se lança dentro da fazenda');
assert(!B.lancar(b, 'touro', -1, 0), 'Só se lança o que foi capturado');
for (let i = 0; i < 10; i++) assert(B.lancar(b, 'galo', -1, i % 4));
assert(!B.lancar(b, 'galo', -1, 0), 'Capacidade esgotada');

/* A simulação termina e o replay repete o resultado */
while (!b.fim) B.avancar(b);
assert(b.passos <= B.DURACAO / B.PASSO);
const r = B.simular(mapa, 1, b.eventos, B.exercitoDe(e));
assert.strictEqual(r.destruicao, b.destruicao);
assert.strictEqual(r.passos, b.passos);

/* Dificuldade: as defesas fazem diferença e todos os rivais podem ser vencidos */
const quadro = [];
/* Exército de referência: no nível 1 somente o galo; a cada nível da fazenda, mais um animal capturado. */
const referencia = (nivel) => Object.fromEntries(['galo', 'cabra', 'falcao', 'touro'].slice(0, nivel).map((id) => [id, 1]));
B.RIVAIS.forEach((rv) => {
  assert.deepStrictEqual(B.validarMapa(rv.mapa, rv.nivel), rv.mapa, 'Rival dentro das regras: ' + rv.id);
  for (let nivel = 1; nivel <= 8; nivel++) {
    const ex = referencia(nivel);
    const fim = B.simular(rv.mapa, nivel, B.ataqueDeTreino(rv.mapa, nivel, ex), ex);
    quadro.push([rv.id, nivel, fim.destruicao]);
  }
});
if (process.argv.includes('--quadro')) console.log(B.RIVAIS.map((rv) => rv.id.padEnd(8) + quadro.filter((q) => q[0] === rv.id).map((q) => String(q[2]).padStart(4)).join('')).join('\n'));
const em = (id, nivel) => quadro.find((q) => q[0] === id && q[1] === nivel)[2];
assert(em('raposa', 1) >= 40, 'O primeiro rival é acessível');
assert(em('dragao', 1) < 40, 'O último rival não cai no nível 1');
B.RIVAIS.forEach((rv) => assert(em(rv.id, 8) >= 70, 'Rival ao alcance no nível 8: ' + rv.id));

/* Ataques recebidos: descontados uma única vez e nunca abaixo de zero */
const d = novoEstado(100);
let ap = B.aplicarAtaques(d, [{ id: 2, saque: 80 }, { id: 1, saque: 30 }], agora);
assert.strictEqual(ap.perdidas, 100);
assert.strictEqual(d.vila.folhas, 0);
d.vila.folhas = 50;
ap = B.aplicarAtaques(d, [{ id: 2, saque: 80 }], agora);
assert.strictEqual(ap.novos.length, 0);
assert.strictEqual(d.vila.folhas, 50);

assert.strictEqual(B.pote(10000, 1), 200);
assert.strictEqual(B.pote(100, 8), 20);
assert.deepStrictEqual([0, 39, 40, 70, 99, 100].map(B.estrelasDe), [0, 0, 1, 2, 2, 3]);

/* Níveis: o animal e a defesa evoluídos são mais fortes, e o nível viaja no mapa */
const forte = B.criar(mapa, 1, { galo: 15 });
B.lancar(forte, 'galo', -1, 0);
assert.strictEqual(forte.tropas[0].vida, Math.round(70 * 2.4));
e.fazenda.bichos.cao.n = 7;
e.fazenda.lotes['0,0'] = { t: 'enfeite', e: 'arvore', n: 4 };
const comNiveis = B.mapaDe(e);
assert.deepStrictEqual(comNiveis.itens.find((i) => i[3] === 'cao'), [1, 0, 'defesa', 'cao', 7]);
assert.deepStrictEqual(B.validarMapa(comNiveis, 1), comNiveis);
assert.strictEqual(B.criar(comNiveis, 1).alvos.find((a) => a.id === 'cao').arma.dano, 20 * F.fator(7));
assert.strictEqual(F.DEFESAS.cao.dano, 20, 'A tabela não é alterada pela batalha');
assert.deepStrictEqual(B.validarMapa({ c: 4, l: 4, itens: [[0, 0, 'defesa', 'cao', 999]] }, 1).itens[0], [0, 0, 'defesa', 'cao', 15]);
assert.deepStrictEqual(B.validarExercito({ galo: 99, dragao: 3 }), { galo: 15 });
assert.deepStrictEqual(Object.keys(B.validarExercito(undefined)), Object.keys(B.TROPAS), 'Repetições antigas');

/* Captura: três chances por dia, animal sorteado e mantido até o confronto */
const c = novoEstado(0);
F.criar(c, agora);
assert.deepStrictEqual(c.fazenda.bichos, { galo: { n: 1 } });
assert.strictEqual(B.chancesDeCaptura(c, 'd1'), 3);
assert(!B.gastarChance(c, 'd1', agora), 'Não há animal para enfrentar');
assert.strictEqual(B.procurar(c, 'd1', agora, () => 0.99).selvagem, 'cao');
assert.strictEqual(B.procurar(c, 'd1', agora, () => 0).selvagem, 'cao', 'Não se troca o animal sorteado');
assert(B.gastarChance(c, 'd1', agora));
assert.deepStrictEqual(B.concluirCaptura(c, 'cao', false, agora), { id: 'cao', capturado: false });
assert(!c.fazenda.bichos.cao && B.selvagemDe(c, 'd1') === '');
for (let i = 0; i < 2; i++) {
  B.procurar(c, 'd1', agora, () => 0);
  assert(B.gastarChance(c, 'd1', agora));
  B.concluirCaptura(c, 'galo', true, agora);
}
assert.strictEqual(c.fazenda.bichos.galo.n, 3, 'Cada repetido sobe um nível');
assert.strictEqual(B.chancesDeCaptura(c, 'd1'), 0);
assert(!B.procurar(c, 'd1', agora).ok);
assert.strictEqual(B.chancesDeCaptura(c, 'd2'), 3, 'No dia seguinte as chances voltam');
assert(B.concluirCaptura(c, 'touro', true, agora).novo);
c.fazenda.bichos.galo = { n: 14, o: agora + HORA };
const noMaximo = B.concluirCaptura(c, 'galo', true, agora);
assert(noMaximo.nivel === 15 && noMaximo.folhas > 0 && !c.fazenda.bichos.galo.o, 'A obra no último nível é devolvida');
assert.strictEqual(B.concluirCaptura(c, 'galo', true, agora).folhas, B.PREMIO_REPETIDO);

/* Os confrontos: vencíveis com o exército completo e não com parte dele */
function confronto(id, nivel, exercito, parte) {
  const luta = B.criarCaptura(id, nivel, exercito);
  const treino = B.ataqueDeTreino(B.ARENA, nivel, exercito);
  const fila = treino.slice(0, Math.ceil(treino.length * parte)).map((ev, i) => [i * 4, ev[1], ev[2], ev[3]]);
  while (!luta.fim) {
    B.repetir(luta, fila);
    B.avancar(luta);
    if (luta.passos > fila[fila.length - 1][0] && !luta.tropas.some((t) => t.vida > 0)) luta.fim = true;
  }
  return luta.alvos[0].vida <= 0;
}
const iniciais = Object.keys(B.SELVAGENS).filter((id) => confronto(id, 1, { galo: 1 }, 1));
assert(iniciais.length >= 4, 'No começo, quase todos os selvagens podem ser vencidos: ' + iniciais.join(', '));
Object.keys(B.SELVAGENS).forEach((id) => assert(!confronto(id, 1, { galo: 1 }, 0.4), 'Poucos animais não bastam: ' + id));
assert(confronto('galo', 8, { galo: 15, cabra: 15, falcao: 15, touro: 15 }, 1));

console.log('Batalha: tudo certo.');
