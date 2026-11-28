/* Testes do duelo de captura: node testes/duelo.js (com --tabela, mostra o equilíbrio). */
'use strict';
const assert = require('assert');
const D = require('../js/duelo-regras.js');

/* Sorteio com semente, para que os resultados se repitam. */
const semente = (s) => () => {
  s = (s + 0x6D2B79F5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const TODOS = Object.keys(D.GOLPES_ESPECIAIS);

function dentroDoCampo(d) {
  d.lutadores.forEach((f) => [f, ...f.clones].forEach((p) =>
    assert(p.x >= D.LIMITES.x0 - 1 && p.x <= D.LIMITES.x1 + 1 && p.y >= D.LIMITES.y0 - 1 && p.y <= D.LIMITES.y1 + 1, 'Fora do campo')));
}
/* Avança o tempo e devolve os acontecimentos do período. */
function passar(d, segundos, aCadaPasso) {
  const eventos = [];
  for (let i = 0; i < Math.round(segundos * 60); i++) {
    d.eventos = [];
    D.avancar(d);
    eventos.push(...d.eventos);
    if (aCadaPasso) aCadaPasso(d.eventos);
  }
  return eventos;
}
const danoEm = (eventos, i) => eventos.filter((e) => e.tipo === 'dano' && e.em === i && e.especial).reduce((t, e) => t + e.valor, 0);
/* Duelo parado: o selvagem não comanda nada e ninguém dá golpes comuns. */
function bancada(golpes, s = 5) {
  const d = D.criar('galo', 1, 'cabra', 1, semente(s), golpes);
  const [eu, ele] = d.lutadores;
  ele.selvagem = false;
  ele.golpes = TODOS;
  eu.golpes = TODOS;
  const preparar = () => {
    Object.assign(eu, { x: 280, y: 360, energia: 100, espera: 99, estado: 'livre', t: 0, recarga: 0 });
    Object.assign(ele, { x: 640, y: 360, espera: 99, plano: { tipo: 'esperar', t: 99 } });
    eu.plano = { tipo: 'esperar', t: 99 };
  };
  preparar();
  return { d, eu, ele, preparar };
}

/* Escolha dos golpes: três, conhecidos e sem repetição. */
assert.deepStrictEqual(D.validarGolpes(), D.PADRAO);
assert.deepStrictEqual(D.validarGolpes(['fogo', 'pedras', 'agua']), ['fogo', 'pedras', 'agua']);
assert.strictEqual(new Set(D.validarGolpes(['fogo', 'fogo', 'raio'])).size, 3);
assert.strictEqual(D.criar('galo', 1, 'cao', 1, semente(2), ['fogo', 'gelo', 'pedras']).lutadores[1].golpes.length, 3);

/* Cada golpe exige o seu custo em energia. */
let { d, eu, ele } = bancada();
eu.energia = D.GOLPES_ESPECIAIS.agua.custo - 1;
assert.strictEqual(D.impedimento(d, 0, 'agua'), 'energia');
assert(!D.especial(d, 0, 'agua'));
eu.energia = 100;
assert(D.especial(d, 0, 'agua') && eu.energia === 100 - D.GOLPES_ESPECIAIS.agua.custo);
assert(!D.especial(d, 0, 'gelo') && !D.desviar(d, 0), 'Quem carrega não repete nem desvia');

/* Todos os ataques atingem um alvo parado e erram quem desvia depois da mira. */
const ATAQUES = TODOS.filter((g) => D.GOLPES_ESPECIAIS[g].forma !== 'apoio');
assert.strictEqual(TODOS.length, 21);
/* Os golpes em volta exigem o rival por perto. */
const aproximar = (b, g) => { if (D.GOLPES_ESPECIAIS[g].forma === 'volta') b.ele.x = b.eu.x + 150; };
ATAQUES.forEach((g) => {
  [false, true].forEach((desvia) => {
    const b = bancada();
    aproximar(b, g);
    assert(D.especial(b.d, 0, g), g);
    const eventos = passar(b.d, 4.5, (agora) => { if (desvia && agora.some((e) => e.tipo === 'trava')) D.desviar(b.d, 1); });
    const dano = danoEm(eventos, 1);
    if (desvia) assert.strictEqual(dano, 0, 'Desviar escapa de ' + g);
    else assert(dano >= b.eu.forca * D.GOLPES_ESPECIAIS[g].forca - 3, g + ' causou ' + dano);
  });
});

/* Clones: surgem dois, repetem o golpe seguinte e aumentam o dano. */
function comClones(golpe) {
  const b = bancada();
  D.especial(b.d, 0, 'clones');
  passar(b.d, 0.8);
  assert.strictEqual(b.eu.clones.length, 2);
  assert.strictEqual(D.impedimento(b.d, 0, 'clones'), 'ativo');
  b.preparar();
  aproximar(b, golpe);
  D.especial(b.d, 0, golpe);
  const eventos = passar(b.d, 5);
  const lancado = eventos.find((e) => e.tipo === 'lancar' && e.golpe === golpe);
  assert.strictEqual(lancado.copias, 2);
  return danoEm(eventos, 1);
}
/* Presos ou erguidos, o rival já sofre o golpe inteiro; os demais ganham força com as cópias. */
ATAQUES.filter((g) => !['esfera', 'turbilhao', 'telecinese'].includes(g)).forEach((g) => {
  const base = bancada();
  aproximar(base, g);
  D.especial(base.d, 0, g);
  const sozinho = danoEm(passar(base.d, 5), 1), junto = comClones(g);
  assert(junto > sozinho * 1.25, 'Clones com ' + g + ': ' + sozinho + ' → ' + junto);
});
/* O golpe comum do adversário pode acertar uma cópia, que então some. */
let b = bancada();
D.especial(b.d, 0, 'clones');
passar(b.d, 0.8);
const copia = b.eu.clones[0];
Object.assign(b.ele, { x: copia.x + 90, y: copia.y, espera: 0, foco: copia, plano: { tipo: 'aproximar', t: 2 } });
assert(passar(b.d, 0.6).some((e) => e.tipo === 'sumiu'));
assert.strictEqual(b.eu.clones.length, 1);
passar(b.d, D.CLONES.vida + 1);
assert.strictEqual(b.eu.clones.length, 0, 'As cópias duram pouco');

/* Combinações elementais. */
function combinar(primeiro, segundo) {
  const c = bancada();
  D.especial(c.d, 0, primeiro);
  /* Espera o primeiro golpe acertar e libera o atacante para o segundo. */
  let n = 0;
  while (n++ < 300 && !passar(c.d, 1 / 60).some((e) => e.tipo === 'contato')) { /* avança */ }
  while (n++ < 400 && c.eu.estado !== 'livre') passar(c.d, 1 / 60);
  const alvo = { x: c.ele.x, y: c.ele.y };
  c.preparar();
  Object.assign(c.ele, alvo);
  if (D.GOLPES_ESPECIAIS[segundo].forma === 'volta') c.eu.x = alvo.x > 400 ? alvo.x - 150 : alvo.x + 150;
  assert(D.especial(c.d, 0, segundo), segundo);
  const eventos = passar(c.d, 3.5);
  return { combo: eventos.some((e) => e.tipo === 'combo'), eventos, c };
}
/* Cada combinação é possível depois do golpe que a prepara. */
const PREPARA = { molhado: 'agua', congelado: 'gelo', preso: 'turbilhao' };
Object.entries(D.COMBOS).forEach(([g, c]) => assert(combinar(PREPARA[c.quando], g).combo, PREPARA[c.quando] + ' e depois ' + g));
b = bancada();
D.especial(b.d, 0, 'gelo');
passar(b.d, 1.2);
assert.strictEqual(b.ele.estado, 'congelado');
assert(!D.desviar(b.d, 1) && !D.especial(b.d, 1, 'gelo'), 'Congelado não age');

/* Jatos opostos se chocam, e somente o mais fraco sofre o dano. */
b = bancada();
b.ele.energia = 100;
assert(D.especial(b.d, 0, 'raio') && D.especial(b.d, 1, 'psiquico'));
let eventos = passar(b.d, 3);
assert(eventos.some((e) => e.tipo === 'choque'), 'Choque de jatos');
assert.strictEqual(eventos.find((e) => e.tipo === 'rompeu').de, 1);
assert(danoEm(eventos, 0) > 0 && danoEm(eventos, 1) === 0);
assert(danoEm(eventos, 0) < b.ele.forca * D.GOLPES_ESPECIAIS.psiquico.forca);

/* O laço devolve vida a quem o lançou e tira energia do rival. */
b = bancada();
b.eu.vida = 100;
b.ele.energia = 100;
D.especial(b.d, 0, 'drenar');
eventos = passar(b.d, 3);
assert(b.eu.vida > 100 + danoEm(eventos, 1) * 0.7 && b.ele.energia < 100);

/* Transformado, o animal causa mais dano por algum tempo. */
b = bancada();
D.especial(b.d, 0, 'evolucao');
passar(b.d, 1.5);
assert(b.eu.evoluido > 0);
assert.strictEqual(D.impedimento(b.d, 0, 'evolucao'), 'ativo');
b.preparar();
D.especial(b.d, 0, 'raio');
assert(Math.abs(danoEm(passar(b.d, 1.5), 1) - b.eu.forca * D.GOLPES_ESPECIAIS.raio.forca * 1.4) < 3);
passar(b.d, D.GOLPES_ESPECIAIS.evolucao.efeito);
assert.strictEqual(b.eu.evoluido, 0);

/* O selvagem traz três golpes, ao menos dois de ataque. */
for (let s = 1; s <= 300; s++) {
  const golpes = D.criar('galo', 1, 'cao', 1, semente(s)).lutadores[1].golpes;
  assert.strictEqual(new Set(golpes).size, 3);
  assert(golpes.filter((g) => ATAQUES.includes(g)).length >= 2);
}

/* Combate livre: todos os golpes, energia sempre cheia, sem derrota nem limite de tempo. */
const livre = D.criar('galo', 1, 'cabra', 1, semente(4), [], 'boneco');
assert.strictEqual(livre.lutadores[0].golpes.length, TODOS.length);
let reposto = false;
for (let volta = 0; volta < 12; volta++) {
  assert(D.especial(livre, 0, ATAQUES[volta % ATAQUES.length]) || livre.lutadores[0].estado !== 'livre');
  reposto = passar(livre, 8).some((e) => e.tipo === 'reposto') || reposto;
  assert.strictEqual(livre.lutadores[0].vida, livre.lutadores[0].total, 'O boneco não ataca');
}
assert(reposto && !livre.fim && livre.passos * D.PASSO > D.DURACAO);
dentroDoCampo(livre);
/* Contra um animal que reage, ninguém é derrotado. */
const contra = D.criar('galo', 1, 'touro', 1, semente(8), [], 'animal');
passar(contra, 120, () => dentroDoCampo(contra));
assert(!contra.fim && contra.lutadores.every((x) => x.vida > 0));

/* Cada golpe resiste a ser usado em sequência, em qualquer posição e com cópias. */
for (let s = 1; s <= 60; s++) {
  const caos = D.criar('falcao', 3, 'touro', 3, semente(s), [], 'animal');
  const sorte = semente(s + 999);
  passar(caos, 40, () => {
    if (sorte() < 0.06) D.especial(caos, 0, TODOS[Math.floor(sorte() * TODOS.length)]);
    if (sorte() < 0.01) D.desviar(caos, 0);
    dentroDoCampo(caos);
  });
  assert(caos.ataques.length < 80, 'Golpes acumulados');
  caos.lutadores.forEach((x) => assert([x.x, x.y, x.vida, x.energia].every(Number.isFinite)));
}

/* Níveis: o animal evoluído é mais forte. */
assert.strictEqual(D.criar('galo', 15, 'galo').lutadores[0].total, Math.round(380 * 2.4));
assert(D.atributos('touro', 5).golpe > D.atributos('touro', 4).golpe);

/* Estilos de jogo: parado (não comanda) ou atento (usa os golpes, combina e desvia). */
function lutar(luta, atento) {
  let desviarEm = null;
  while (!luta.fim) {
    luta.eventos = [];
    D.avancar(luta);
    dentroDoCampo(luta);
    if (!atento) continue;
    if (luta.eventos.some((e) => e.tipo === 'trava' && e.de === 1)) desviarEm = luta.passos + 18;
    if (desviarEm !== null && luta.passos >= desviarEm && (D.desviar(luta, 0) || luta.passos > desviarEm + 20)) desviarEm = null;
    const [meu, rival] = luta.lutadores;
    if (rival.estado === 'carga') continue;
    const combo = meu.golpes.find((g) => D.COMBOS[g] && (D.COMBOS[g].quando === 'molhado' ? rival.molhado > 1 : rival.estado === 'congelado'));
    if (combo && D.especial(luta, 0, combo)) continue;
    if (meu.energia >= 90 || meu.clones.length) meu.golpes.some((g) => D.especial(luta, 0, g));
  }
  return luta.vencedor === 0;
}
const ids = Object.keys(D.LUTADORES);
const conjuntos = [D.PADRAO, ['agua', 'gelo', 'pedras'], ['clones', 'fogo', 'pedras'], ['fogo', 'gelo', 'agua']];
function vitorias(meu, nivel, outro, media, golpes, atento, vezes) {
  let v = 0;
  for (let s = 1; s <= vezes; s++) v += lutar(D.criar(meu, nivel, outro, media, semente(s * 97 + ids.indexOf(meu) * 7 + ids.indexOf(outro)), golpes), atento) ? 1 : 0;
  return v / vezes;
}

/* Equilíbrio no começo: quem não comanda quase sempre perde; quem comanda bem costuma vencer. */
const resumo = [];
conjuntos.forEach((golpes) => {
  let parado = 0, atento = 0, n = 0, pior = 1;
  ids.forEach((meu) => ids.forEach((outro) => {
    parado += vitorias(meu, 1, outro, 1, golpes, false, 8);
    const a = vitorias(meu, 1, outro, 1, golpes, true, 12);
    atento += a;
    pior = Math.min(pior, a);
    n++;
  }));
  resumo.push([golpes.join('+'), Math.round(100 * parado / n), Math.round(100 * atento / n), Math.round(100 * pior)]);
});
if (process.argv.includes('--tabela')) console.log('golpes, parado %, atento %, pior confronto %\n' + resumo.map((l) => l.join('  ')).join('\n'));
resumo.forEach(([golpes, parado, atento, pior]) => {
  assert(parado <= 15, 'Vence sem comandar: ' + golpes + ' ' + parado + '%');
  assert(atento >= 70, 'Difícil demais: ' + golpes + ' ' + atento + '%');
  assert(pior >= 40, 'Confronto quase impossível: ' + golpes + ' ' + pior + '%');
});
assert(vitorias('galo', 15, 'touro', 15, D.PADRAO, true, 40) >= 0.8, 'Evoluir ajuda');

console.log('Duelo: tudo certo.');
