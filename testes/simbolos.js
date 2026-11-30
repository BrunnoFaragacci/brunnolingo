/* Testes dos símbolos: node testes/simbolos.js. Todo emoji do site precisa ter uma figura existente. */
'use strict';
const assert = require('assert');
const fs = require('fs'), path = require('path');
const S = require('../js/simbolos.js');
const raiz = path.join(__dirname, '..');

const EMOJI = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*)/gu;
const arquivos = ['index.html', 'manifest.webmanifest', 'css/estilo.css', ...fs.readdirSync(path.join(raiz, 'js')).map((f) => 'js/' + f)];
const sem = new Set();
arquivos.forEach((a) => {
  for (const [e] of fs.readFileSync(path.join(raiz, a), 'utf8').matchAll(EMOJI)) if (!'©®™'.includes(e) && !S.arquivoDe(e)) sem.add(e + ' (' + a + ')');
});
assert.deepStrictEqual([...sem], [], 'Emojis sem figura');

const sw = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
const salvos = new Function(sw.slice(0, sw.indexOf("self.addEventListener('install'")) + 'return ARQUIVOS;')();
Object.values(S.ARQUIVOS).forEach((a) => {
  assert(fs.existsSync(path.join(raiz, a)), 'Figura ausente: ' + a);
  assert(salvos.includes(a), 'Fora da cópia para uso sem internet: ' + a);
});

assert.deepStrictEqual(S.partir('Custa ⚡ 5'), [['Custa ', ''], ['⚡', 'imagens/simbolos/raio.webp'], [' 5', '']]);
assert.deepStrictEqual(S.partir('❄️🐦‍🔥🐦').map(([, a]) => path.basename(a, '.webp')), ['gelo', 'sopro', 'corvo']);
assert.deepStrictEqual(S.partir('✓ sem figura'), [['✓ sem figura', '']]);
/* Chamadas seguidas não podem pular o primeiro emoji. */
assert.deepStrictEqual(S.partir('⚡ a ⚡'), S.partir('⚡ a ⚡'));
console.log('símbolos: ok (' + Object.keys(S.ARQUIVOS).length + ' emojis)');
