/* Correção das respostas. Sem dependência de tela, para poder ser testada com Node. */
(function (raiz) {
  'use strict';

  const contracoes = [
    [/\bwon't\b|\bwont\b/g, 'will not'],
    [/\bcan't\b|\bcant\b|\bcan not\b/g, 'cannot'],
    [/\b(do|does|did|is|are|was|were|have|has|had|would|should|could|must)n'?t\b/g, '$1 not'],
    [/\bi'?m\b/g, 'i am'],
    [/\b(you|we|they)'re\b/g, '$1 are'],
    [/\b(he|she|it|that|what|where|there|here|how|who)'s (been|got|never|already)\b/g, '$1 has $2'],
    [/\b(he|she|it|that|what|where|there|here|how|who)'s\b/g, '$1 is'],
    [/\b(i|you|we|they)'ve\b/g, '$1 have'],
    [/\b(i|you|he|she|it|we|they|there|that)'ll\b/g, '$1 will'],
    [/\b(i|you|he|she|we|they)'d\b/g, '$1 would'],
    [/\blet's\b/g, 'let us'],
    [/\be[- ]?mail\b/g, 'email']
  ];

  function limpar(texto) {
    return String(texto).toLowerCase().normalize('NFC')
      .replace(/[’‘´`]/g, "'")
      .replace(/[.,!?;:"“”()…]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function normalizarEN(texto) {
    let t = limpar(texto);
    contracoes.forEach(([padrao, troca]) => { t = t.replace(padrao, troca); });
    return t.replace(/-/g, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim();
  }

  /* Em português, o sujeito "eu" ou "nós" pode ser omitido. */
  function normalizarPT(texto) {
    return limpar(texto).replace(/-/g, ' ').replace(/(^| )(eu|nós) /g, '$1').replace(/\s+/g, ' ').trim();
  }

  function distancia(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 2;
    const linha = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let diagonal = linha[0];
      linha[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const acima = linha[j];
        linha[j] = Math.min(linha[j] + 1, linha[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
        diagonal = acima;
      }
    }
    return linha[b.length];
  }

  /* Aceita um único erro de digitação em palavra longa, desde que o erro não forme outra palavra conhecida. */
  function quaseCerto(resposta, aceita, vocabulario) {
    const r = resposta.split(' '), a = aceita.split(' ');
    if (r.length !== a.length) return false;
    let erros = 0;
    for (let i = 0; i < a.length; i++) {
      if (r[i] === a[i]) continue;
      if (a[i].length < 4 || distancia(r[i], a[i]) > 1 || (vocabulario && vocabulario.has(r[i]))) return false;
      erros++;
    }
    return erros === 1;
  }

  function corrigir(resposta, aceitas, idioma, opcoes) {
    const normalizar = idioma === 'en' ? normalizarEN : normalizarPT;
    const r = normalizar(resposta);
    const lista = aceitas.map(normalizar);
    if (lista.includes(r)) return { certo: true, digitacao: false };
    if (opcoes && opcoes.digitacao && lista.some((a) => quaseCerto(r, a, opcoes.vocabulario))) {
      return { certo: true, digitacao: true };
    }
    return { certo: false, digitacao: false };
  }

  /* Proporção das palavras esperadas que foram reconhecidas na fala, na ordem. */
  function semelhancaFala(ouvido, esperado) {
    const a = normalizarEN(ouvido).split(' '), b = normalizarEN(esperado).split(' ');
    const m = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        m[i][j] = a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
      }
    }
    return m[a.length][b.length] / b.length;
  }

  const api = { normalizarEN, normalizarPT, corrigir, semelhancaFala };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Correcao = api;
})(typeof window !== 'undefined' ? window : globalThis);
