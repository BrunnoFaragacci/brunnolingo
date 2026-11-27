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

console.log('Fazenda: tudo certo.');
