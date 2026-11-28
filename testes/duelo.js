/* Testes do duelo de captura: node testes/duelo.js */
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

function dentroDoCampo(d) {
  d.lutadores.forEach((f) => assert(f.x >= D.LIMITES.x0 - 1 && f.x <= D.LIMITES.x1 + 1 && f.y >= D.LIMITES.y0 - 1 && f.y <= D.LIMITES.y1 + 1, 'Fora do campo'));
}

/* Luta até o fim com um estilo de jogo: parado (não comanda), ou atento (dispara e desvia). */
function lutar(d, atento) {
  let desviarEm = null;
  while (!d.fim) {
    d.eventos = [];
    D.avancar(d);
    dentroDoCampo(d);
    if (!atento) continue;
    if (d.eventos.some((e) => e.tipo === 'trava' && e.de === 1)) desviarEm = d.passos + 8;
    if (desviarEm !== null && d.passos >= desviarEm && (D.desviar(d, 0) || d.passos > desviarEm + 20)) desviarEm = null;
    /* Não dispara se o adversário está carregando: guarda-se para desviar. */
    if (d.lutadores[1].estado !== 'carga') D.especial(d, 0);
  }
  return d.vencedor === 0;
}

const ids = Object.keys(D.LUTADORES);
const vitorias = (meu, nivel, outro, media, atento) => {
  let v = 0;
  for (let s = 1; s <= 60; s++) v += lutar(D.criar(meu, nivel, outro, media, semente(s * 97 + ids.indexOf(meu) * 7 + ids.indexOf(outro))), atento) ? 1 : 0;
  return v / 60;
};

/* O especial exige energia cheia. */
let d = D.criar('galo', 1, 'cabra', 1, semente(1));
assert(!D.especial(d, 0), 'Sem energia não há especial');
d.lutadores[0].energia = 100;
assert(D.especial(d, 0));
assert(!D.especial(d, 0) && !D.desviar(d, 0), 'Quem carrega não repete nem desvia');

/* Sem desvio, o jato atinge; com desvio depois da mira, não. */
function receber(comDesvio, atraso) {
  const luta = D.criar('galo', 1, 'cabra', 1, semente(5));
  const [eu, ele] = luta.lutadores;
  ele.energia = 100;
  assert(D.especial(luta, 1));
  let travou = null, dano = 0;
  for (let i = 0; i < 150; i++) {
    luta.eventos = [];
    D.avancar(luta);
    if (luta.eventos.some((e) => e.tipo === 'trava')) travou = i;
    if (comDesvio && travou !== null && i === travou + atraso) D.desviar(luta, 0);
    luta.eventos.forEach((e) => { if (e.tipo === 'dano' && e.em === 0 && e.especial) dano += e.valor; });
  }
  return { dano, eu, ele };
}
assert(Math.abs(receber(false).dano - D.atributos('cabra', 1).especial * D.SELVAGEM.especial) <= 3, 'O jato aplica o dano completo');
[2, 8, 14].forEach((atraso) => assert.strictEqual(receber(true, atraso).dano, 0, 'Desvio após a mira: ' + atraso));

/* Níveis: o animal evoluído é mais forte. */
assert.strictEqual(D.criar('galo', 15, 'galo').lutadores[0].total, Math.round(320 * 2.4));
assert(D.atributos('touro', 5).golpe > D.atributos('touro', 4).golpe);

/* Equilíbrio no começo: quem não comanda quase sempre perde; quem comanda bem costuma vencer. */
const resumo = [];
ids.forEach((meu) => ids.forEach((outro) => {
  const parado = vitorias(meu, 1, outro, 1, false), atento = vitorias(meu, 1, outro, 1, true);
  resumo.push([meu, outro, Math.round(parado * 100), Math.round(atento * 100)]);
}));
if (process.argv.includes('--tabela')) console.log(resumo.map((l) => l.join(' ')).join('\n'));
resumo.forEach(([meu, outro, parado, atento]) => {
  assert(parado <= 20, 'Vence sem comandar: ' + meu + ' x ' + outro + ' ' + parado + '%');
  assert(atento >= 65, 'Difícil demais: ' + meu + ' x ' + outro + ' ' + atento + '%');
});
assert(vitorias('galo', 15, 'touro', 15, true) >= 0.85, 'Evoluir ajuda');

console.log('Duelo: tudo certo.');
