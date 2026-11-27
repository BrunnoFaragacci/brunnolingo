/* Mostra ampliadas as animações dos personagens: caminhada e golpe, lado a lado. */
(function () {
  'use strict';
  const NOMES = { galo: 'Galo', cabra: 'Cabra' };
  const palco = document.querySelector('main');
  const itens = [];
  Object.entries(window.ANIMACOES).forEach(([tipo, a]) => {
    [['caminhada', false], ['golpe', true]].forEach(([rotulo, golpe]) => {
      const caixa = document.createElement('figure');
      caixa.innerHTML = '<svg viewBox="0 0 ' + a.l + ' ' + a.a + '" role="img" aria-label="' + NOMES[tipo] + ': ' + rotulo + '">' +
        '<image href="imagens/' + tipo + '-anim.webp" width="' + a.l * (a.andar + a.golpe) + '" height="' + a.a + '"/></svg><figcaption>' + NOMES[tipo] + ': ' + rotulo + '</figcaption>';
      palco.appendChild(caixa);
      itens.push({ a, golpe, imagem: caixa.querySelector('image') });
    });
  });
  (function quadro(agora = 0) {
    itens.forEach(({ a, golpe, imagem }) => {
      /* O golpe dura 460 ms e se repete após uma pausa. */
      const t = agora % 1400;
      const n = golpe ? (t < 460 ? a.andar + Math.floor(t / 460 * a.golpe) : a.andar) : Math.floor(agora % a.ciclo / a.ciclo * a.andar);
      imagem.setAttribute('x', -n * a.l);
    });
    requestAnimationFrame(quadro);
  })();
})();
