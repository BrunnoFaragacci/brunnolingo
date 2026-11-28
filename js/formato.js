/* Lê unidades escritas em texto simples e as acrescenta aos temas (ver js/conteudo-*.js).
   Cada linha começa por uma marca:
     % tema|nome|ícone|descrição   escolhe o tema (nome, ícone e descrição só são necessários em temas novos)
     @ id|nível|cor|título         inicia uma unidade
     * dica                        acrescenta uma dica à unidade
     # título                      inicia uma lição
     + inglês|português|emoji; ... palavras da lição
   As demais linhas são frases: inglês|português|outras traduções aceitas (respostas em inglês separadas por "~"). */
(function () {
  'use strict';

  const NIVEIS = ['A1', 'A2', 'B1', 'B2'];

  window.acrescentarUnidades = function (texto) {
    let tema, unidade, licao;
    texto.split('\n').forEach((bruta) => {
      const linha = bruta.trim();
      if (!linha) return;
      const marca = linha.slice(0, 2), resto = linha.slice(2);
      if (marca === '% ') {
        const [id, nome, icone, descricao] = resto.split('|');
        tema = window.TEMAS.find((t) => t.id === id);
        if (!tema) window.TEMAS.push(tema = { id, nome, icone, descricao, unidades: [] });
      } else if (marca === '@ ') {
        const [id, nivel, cor, titulo] = resto.split('|');
        tema.unidades.push(unidade = { id, nivel, cor, titulo, dicas: [], licoes: [] });
        /* As unidades ficam em ordem de nível; entre as de mesmo nível, vale a ordem de escrita. */
        tema.unidades.sort((a, b) => NIVEIS.indexOf(a.nivel) - NIVEIS.indexOf(b.nivel));
      } else if (marca === '* ') unidade.dicas.push(resto);
      else if (marca === '# ') unidade.licoes.push(licao = { titulo: resto, palavras: [], frases: [] });
      else if (marca === '+ ') licao.palavras = resto.split(';').map((p) => p.trim());
      else licao.frases.push(linha.split('|'));
    });
  };
})();
