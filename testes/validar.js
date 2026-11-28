/* Verifica o conteúdo do curso e a correção das respostas: node testes/validar.js */
'use strict';
const path = require('path');
const assert = require('assert');

global.window = {};
require(path.join(__dirname, '..', 'js', 'curso.js'));
['temas.js', 'temas-bem-estar.js', 'temas-diversos.js', 'formato.js', 'conteudo-geral-1.js', 'conteudo-geral-2.js', 'conteudo-temas.js', 'conteudo-novos.js'].forEach((arquivo) => require(path.join(__dirname, '..', 'js', arquivo)));
const temas = global.window.TEMAS;
const curso = temas.flatMap((t) => t.unidades);
temas.forEach((t) => assert(t.nome && t.icone && t.descricao && t.unidades.length, 'Tema incompleto: ' + t.id));
delete global.window;
const C = require(path.join(__dirname, '..', 'js', 'correcao.js'));

let frases = 0, palavras = 0;
const ids = new Set();
curso.forEach((u) => {
  assert(!ids.has(u.id), 'Unidade repetida: ' + u.id);
  ids.add(u.id);
  assert(u.dicas.length > 0 && u.licoes.length === 4, 'Unidade incompleta: ' + u.id);
  assert(/^(A1|A2|B1|B2)$/.test(u.nivel) && /^(verde|azul|roxo|laranja|vermelho|amarelo)$/.test(u.cor) && u.titulo, 'Dados da unidade: ' + u.id);
  assert(new Set(u.licoes.map((l) => l.titulo)).size === 4, 'Lição repetida em ' + u.id);
  u.licoes.forEach((l) => {
    const onde = u.id + ' / ' + l.titulo;
    assert(l.palavras.length >= 6, 'Poucas palavras em ' + onde);
    assert(l.frases.length >= 6, 'Poucas frases em ' + onde);
    const ens = new Set(), pts = new Set(), emojis = new Set();
    l.palavras.forEach((t) => {
      const [en, pt, emoji] = t.split('|');
      assert(en && pt && emoji, 'Palavra incompleta em ' + onde + ': ' + t);
      assert(!ens.has(en) && !pts.has(pt), 'Palavra repetida em ' + onde + ': ' + t);
      assert(t.split('|').length === 3 && !emojis.has(emoji), 'Emoji repetido ou palavra malformada em ' + onde + ': ' + t);
      ens.add(en); pts.add(pt); emojis.add(emoji); palavras++;
    });
    assert(new Set(l.frases.map((f) => f[0])).size === l.frases.length, 'Frase repetida em ' + onde);
    l.frases.forEach((f) => {
      assert(f.length >= 2 && f.every((x) => typeof x === 'string' && x.trim()), 'Frase incompleta em ' + onde);
      assert(C.corrigir(f[0].split('~')[0], f[0].split('~'), 'en').certo);
      f.slice(1).forEach((pt) => assert(C.corrigir(pt, f.slice(1), 'pt').certo));
      frases++;
    });
  });
});

const certo = (r, a, idioma = 'en', opcoes) => C.corrigir(r, [a], idioma, opcoes).certo;
assert(certo("i'm happy", 'I am happy.'));
assert(certo('I dont like it', 'I do not like it.'));
assert(certo("I don't like it", 'I do not like it.'));
assert(certo("It's five o'clock", "It is five o'clock."));
assert(certo('She cant swim', 'She cannot swim.'));
assert(certo('Gosto de café', 'Eu gosto de café.', 'pt'));
assert(certo('Where is the batroom', 'Where is the bathroom?', 'en', { digitacao: true }));
assert(!certo('Where is the batroom', 'Where is the bathroom?'));
assert(!certo('He is happy', 'She is happy.', 'en', { digitacao: true }));
assert(!certo('I like the car', 'I like the cat.', 'en', { digitacao: true }));
assert(!certo('I have a book', 'I have a cook.', 'en', { digitacao: true, vocabulario: new Set(['book']) }));
assert(!certo('happy I am', 'I am happy.'));
assert(C.semelhancaFala('i am from brazil', 'I am from Brazil.') === 1);
assert(C.semelhancaFala('banana', 'I am from Brazil.') === 0);

console.log('Tudo certo: ' + temas.length + ' temas, ' + curso.length + ' unidades, ' + curso.length * 4 + ' lições, ' + palavras + ' palavras e ' + frases + ' frases.');
