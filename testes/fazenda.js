/* Verifica as regras da fazenda: node testes/fazenda.js */
'use strict';
const path = require('path');
const assert = require('assert');
const F = require(path.join(__dirname, '..', 'js', 'fazenda-regras.js'));

const MIN = 60000;
let agora = 1000000000000;
const novoEstado = (folhas = 40) => ({
  moedas: 0, vila: { folhas, mexido: 0 },
  fazenda: { criada: false, area: 0, xp: 0, adubo: 3, lotes: {}, celeiro: {}, pedidos: [], entregas: { data: '', n: 0 } }
});

/* Fazenda inicial */
const e = novoEstado();
F.criar(e, agora);
assert.strictEqual(F.prontos(e, agora), 2);
assert.strictEqual(e.vila.mexido, 0, 'A criação não conta como alteração');
const lotes = JSON.stringify(e.fazenda.lotes);
F.criar(e, agora + MIN);
assert.strictEqual(JSON.stringify(e.fazenda.lotes), lotes, 'A criação ocorre uma só vez');

/* Colheita, plantio, rega e adubo */
assert(F.cuidar(e, '1,1', 'cenoura', agora).ok);
assert.strictEqual(e.fazenda.celeiro.cenoura, 1);
assert.strictEqual(e.fazenda.xp, 2);
assert(F.cuidar(e, '1,1', 'cenoura', agora).ok);
assert.strictEqual(e.vila.folhas, 35);
assert.strictEqual(F.cuidar(e, '1,1', 'cenoura', agora).acao, 'regar');
assert.strictEqual(e.fazenda.lotes['1,1'].d, Math.round(MIN * 0.7));
assert(!F.cuidar(e, '1,1', 'cenoura', agora).ok, 'Rega vale uma vez');
assert(F.adubar(e, '1,1', agora + 1000).ok);
assert.strictEqual(e.fazenda.adubo, 2);
assert.strictEqual(F.situacao(e.fazenda.lotes['1,1'], agora + 1000).tipo, 'maduro');
assert(!F.adubar(e, '1,1', agora + 1000).ok);

/* Limites */
assert(!F.plantar(e, '2,2', 'milho', agora).ok, 'Milho exige nível 2');
assert(!F.plantar(e, '4,0', 'cenoura', agora).ok, 'Fora do terreno');
assert(!F.plantar(e, '0,0', 'cenoura', agora).ok, 'Lote ocupado');
const pobre = novoEstado(4);
F.criar(pobre, agora);
assert(!F.plantar(pobre, '2,2', 'cenoura', agora).ok);
assert.strictEqual(pobre.vila.folhas, 4);
assert(F.plantar(e, '3,3', 'cenoura', agora).ok, 'Plantar na grama abre um lote');
assert.strictEqual(e.vila.folhas, 20);

/* Níveis */
assert.strictEqual(F.nivelDe(0), 1);
assert.strictEqual(F.nivelDe(19), 1);
assert.strictEqual(F.nivelDe(20), 2);
assert.strictEqual(F.nivelDe(1300), 8);
assert.strictEqual(F.nivelDe(1900), 9);
e.fazenda.xp = 18;
const subida = F.colher(e, '1,1', agora + MIN);
assert.strictEqual(subida.subiu.nivel, 2);
assert.strictEqual(e.moedas, 25);

/* Animais */
e.vila.folhas = 1000;
assert(F.construir(e, '0,1', 'animal', 'galinha', agora).ok);
e.fazenda.celeiro.trigo = 0;
assert(!F.alimentar(e, '0,1', agora).ok);
e.fazenda.celeiro.trigo = 1;
assert(F.cuidar(e, '0,1', 'cenoura', agora).ok);
assert.strictEqual(e.fazenda.celeiro.trigo, 0);
assert(!F.colher(e, '0,1', agora + MIN).ok);
assert.strictEqual(F.colher(e, '0,1', agora + 5 * MIN).produto, 'ovo');
assert.strictEqual(F.situacao(e.fazenda.lotes['0,1'], agora).tipo, 'faminto');

/* Mover, remover, vender e ampliar */
assert(F.mover(e, '0,1', '0,2', agora).ok);
assert(!F.mover(e, '0,2', '1,1', agora).ok);
let antes = e.vila.folhas;
assert.strictEqual(F.remover(e, '0,2', agora).folhas, 75);
assert.strictEqual(e.vila.folhas, antes + 75);
antes = e.vila.folhas;
assert(F.vender(e, 'ovo', 99, agora).ok);
assert.strictEqual(e.vila.folhas, antes + 45);
assert(!F.vender(e, 'ovo', 1, agora).ok);
assert(F.expandir(e, agora).ok);
assert(F.dentro(e, '4,3'));

/* Pedidos: possíveis de cumprir, com texto completo */
for (let i = 0; i < 400; i++) {
  const p = novoEstado();
  F.criar(p, agora);
  p.fazenda.xp = i * 7;
  F.atualizarPedidos(p, agora);
  assert.strictEqual(p.fazenda.pedidos.length, 3);
  p.fazenda.pedidos.forEach((pedido) => {
    const t = F.textoDoPedido(pedido);
    assert(!/undefined|\{x\}/.test(t.en + t.pt), t.en + ' | ' + t.pt);
    Object.entries(pedido.itens).forEach(([id, n]) => {
      assert(F.CULTURAS[id] && F.CULTURAS[id].nivel <= F.nivel(p), 'Produto indisponível: ' + id);
      assert(n >= 1 && n <= 6);
    });
  });
}
const p = novoEstado();
F.criar(p, agora);
F.atualizarPedidos(p, agora, () => 0);
assert(!F.entregar(p, 0, '2026-01-01', agora).ok);
Object.entries(p.fazenda.pedidos[0].itens).forEach(([id, n]) => { p.fazenda.celeiro[id] = n; });
const entrega = F.entregar(p, 0, '2026-01-01', agora);
assert(entrega.ok && entrega.premio.folhas > 0 && p.moedas >= entrega.premio.moedas);
assert(!F.atualizarPedidos(p, agora + MIN));
assert(F.atualizarPedidos(p, agora + 3 * MIN));
p.fazenda.entregas.n = 10;
assert.strictEqual(F.premioDoPedido(p, p.fazenda.pedidos[0], '2026-01-01').moedas, 0, 'Limite diário de moedas');

/* Toda cultura e todo animal têm produto correspondente e lucro positivo */
Object.entries(F.CULTURAS).forEach(([id, c]) => assert(F.PRODUTOS[id].venda > c.custo + 0, id));
Object.values(F.ANIMAIS).forEach((a) => assert(F.PRODUTOS[a.produto].venda > F.PRODUTOS[a.come].venda * a.quantidade, a.nome));

/* Evoluções: custo, espera, conclusão e efeitos */
const n = novoEstado(100000);
F.criar(n, agora);
assert.deepStrictEqual(n.fazenda.bichos, { galo: { n: 1 } });
assert.strictEqual(F.TEMPOS.length, F.MAX_NIVEL - 1);
assert.strictEqual(F.TEMPOS[0], MIN);
assert.strictEqual(F.TEMPOS[13], 8 * 60 * MIN);
assert.deepStrictEqual([1, 4, 5, 9, 10, 14, 15].map(F.aparencia), [0, 0, 1, 1, 2, 2, 3]);
assert(!F.evoluir(n, 'bicho', 'touro', agora).ok, 'Não capturado');
assert(!F.evoluir(n, 'cultura', 'abobora', agora).ok, 'Plantação ainda não liberada');
assert(!F.evoluir(n, 'item', '1,1', agora).ok, 'Lotes não evoluem; a plantação, sim');
assert(F.evoluir(n, 'bicho', 'galo', agora).ok);
assert(!F.evoluir(n, 'bicho', 'galo', agora).ok, 'Uma obra por vez');
assert.strictEqual(n.vila.folhas, 100000 - 80);
assert.strictEqual(F.concluirObras(n, agora + MIN - 1).length, 0);
assert.deepStrictEqual(F.concluirObras(n, agora + MIN), [{ tipo: 'bicho', id: 'galo', nivel: 2, nome: 'Galo' }]);
let t = agora;
for (let i = 2; i < F.MAX_NIVEL; i++) {
  assert(F.evoluir(n, 'item', '0,0', t).ok === true || i > 2);
  assert(F.evoluir(n, 'bicho', 'galo', t).ok, 'Nível ' + i);
  t += 24 * 60 * MIN;
  F.concluirObras(n, t);
}
assert.strictEqual(n.fazenda.bichos.galo.n, 15);
assert(!F.evoluir(n, 'bicho', 'galo', t).ok, 'Nível máximo');
assert.strictEqual(F.fator(15), 2.4000000000000004);
/* Lição concluída: a obra adianta 30 minutos */
n.fazenda.lotes['0,0'].n = 9;
delete n.fazenda.lotes['0,0'].o;
assert(F.evoluir(n, 'item', '0,0', t).ok);
const termino = n.fazenda.lotes['0,0'].o;
assert.strictEqual(F.acelerar(n, F.ACELERA_POR_LICAO, t), 1);
assert.strictEqual(n.fazenda.lotes['0,0'].o, termino - 30 * MIN);
F.acelerar(n, 1000 * MIN, t);
assert.strictEqual(F.concluirObras(n, t)[0].nivel, 10);
assert(F.valorDeVenda(n.fazenda.lotes['0,0']) > 50, 'A venda devolve parte das evoluções');
/* Plantação evoluída cresce mais depressa e vale mais */
assert(F.evoluir(n, 'cultura', 'cenoura', t).ok);
F.concluirObras(n, t + MIN);
assert.strictEqual(F.tempoDaCultura(n, 'cenoura'), Math.round(MIN * 0.97));
assert.strictEqual(F.vendaDe(n, 'cenoura'), 11);
assert(F.plantar(n, '2,2', 'cenoura', t).ok);
assert.strictEqual(n.fazenda.lotes['2,2'].d, Math.round(MIN * 0.97));
/* Animal evoluído produz mais depressa */
assert.strictEqual(F.tempoDoAnimal({ t: 'animal', a: 'galinha', n: 11 }), 3 * MIN);
/* Fazendas anteriores à captura conservam os animais que já usavam */
const antiga = novoEstado();
Object.assign(antiga.fazenda, { criada: true, xp: 70, lotes: { '0,0': { t: 'defesa', e: 'cao' } } });
F.criar(antiga, agora);
assert.deepStrictEqual(Object.keys(antiga.fazenda.bichos), ['galo', 'cabra', 'falcao', 'cao']);

console.log('Fazenda: tudo certo.');
