/* Telas dos níveis: coleção de animais de batalha, captura diária e ficha de evolução.
   As regras ficam em fazenda-regras.js e batalha-regras.js. */
(function () {
  'use strict';

  const BL = window.BL;
  const F = window.Fazenda;
  const B = window.Batalha;
  const S = BL.sprites;

  const num = (n) => BL.vila.formatar(Math.floor(n));
  const folhas = () => BL.estado.vila.folhas;
  /* Número com no máximo uma casa decimal. */
  const dec = (n) => (Math.round(n * 10) / 10).toLocaleString('pt-BR');

  function tempo(ms) {
    const s = Math.max(1, Math.ceil(ms / 1000));
    if (s < 60) return s + ' s';
    const min = Math.ceil(s / 60);
    if (min < 60) return min + ' min';
    return Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + (min % 60) + ' min' : '');
  }

  /* O que melhora com o próximo nível: [rótulo, valor no nível n]. */
  function atributos(tipo, id) {
    if (tipo === 'cultura') {
      return [['Tempo de colheita', (n) => tempo(F.tempoDaCultura(BL.estado, id, n))], ['Valor de venda', (n) => num(F.vendaDe(BL.estado, id, n)) + ' 🍃']];
    }
    if (tipo === 'bicho') {
      const t = id === 'cao' ? F.DEFESAS.cao : B.TROPAS[id];
      return [['Vida', (n) => num(t.vida * F.fator(n))], ['Força', (n) => dec(t.dano * F.fator(n))]];
    }
    const item = BL.estado.fazenda.lotes[id];
    if (item.t === 'animal') return [['Tempo de produção', (n) => tempo(F.tempoDoAnimal(item, n))], ['Vida na batalha', (n) => num(260 * F.fator(n))]];
    if (item.t === 'enfeite') return [['Vida na batalha', (n) => num((item.e === 'casa' ? 600 : 220) * F.fator(n))]];
    const d = F.DEFESAS[item.e];
    return [['Vida', (n) => num(d.vida * F.fator(n))]].concat(d.dano ? [['Força', (n) => dec(d.dano * F.fator(n))]] : []);
  }

  /* Botão de evoluir ou situação da obra. */
  function acao(tipo, id) {
    const s = F.evolucao(BL.estado, tipo, id);
    if (s.obra) return '<p class="em-obra">🔨 Em obra: <b data-obra="' + s.obra + '">' + tempo(s.obra - Date.now()) + '</b><small>Cada lição concluída adianta 30 minutos.</small></p>';
    if (s.maximo) return '<p class="em-obra">🏆 Nível máximo</p>';
    return '<button type="button" class="botao pequeno" data-faz="evoluir" data-id="' + tipo + ':' + id + '"' + (folhas() < s.custo ? ' disabled' : '') + '>Evoluir para o nível ' + (s.nivel + 1) +
      '<br>' + num(s.custo) + ' 🍃 · ' + tempo(s.tempo) + '</button>' +
      (folhas() < s.custo ? '<p class="falta-folhas">Faltam ' + num(s.custo - Math.floor(folhas())) + ' 🍃. Colha e entregue pedidos para juntar.</p>' : '');
  }

  function comparacao(tipo, id) {
    const s = F.evolucao(BL.estado, tipo, id);
    return '<ul class="atributos">' + atributos(tipo, id).map(([rotulo, valor]) =>
      '<li>' + rotulo + ': <b>' + valor(s.nivel) + '</b>' + (s.maximo ? '' : ' <span>→ ' + valor(s.nivel + 1) + '</span>') + '</li>').join('') + '</ul>';
  }

  const imagem = (tipo, id) => {
    if (tipo === 'cultura') return S.icone('item-' + id);
    if (tipo === 'bicho') return S.personagem(id, F.nivelDoItem(BL.estado.fazenda.bichos[id]));
    const item = BL.estado.fazenda.lotes[id];
    return S.retrato(item.t === 'animal' ? item.a : item.e);
  };

  function ficha(tipo, id) {
    const s = F.evolucao(BL.estado, tipo, id);
    if (!s) return '';
    return '<div class="cartao ficha-nivel"><span class="ficha-imagem">' + imagem(tipo, id) + '</span><div><strong>' + s.nome + ' · nível ' + s.nivel + ' de ' + F.MAX_NIVEL + '</strong>' +
      comparacao(tipo, id) + acao(tipo, id) + '</div></div>';
  }

  /* ---------- Captura ---------- */
  const nomeDe = (id) => F.PERSONAGENS[id].nome;

  function captura() {
    const hoje = BL.dia(), chances = B.chancesDeCaptura(BL.estado, hoje), selvagem = B.selvagemDe(BL.estado, hoje);
    const marcas = Array.from({ length: B.CHANCES_POR_DIA }, (_, i) => '<i' + (i < chances ? ' class="cheia"' : '') + '></i>').join('');
    let corpo;
    if (!chances) corpo = '<p class="sub">As chances de hoje acabaram. Amanhã há outras ' + B.CHANCES_POR_DIA + '.</p>';
    else if (selvagem) {
      const p = F.PERSONAGENS[selvagem], tem = F.temBicho(BL.estado, selvagem);
      corpo = '<div class="selvagem">' + S.personagem(selvagem, 1, 'surge') + '<p><b lang="en">A wild ' + p.palavra + ' appeared!</b><small>Um ' + p.nome.toLowerCase() + ' selvagem apareceu. ' +
        (tem ? 'Você já tem esse animal: capturá-lo sobe um nível.' : 'Ele ainda não está na sua coleção.') + '</small></p></div>' +
        '<button type="button" class="botao largo vermelho" data-faz="enfrentar">Enfrentar</button>';
    } else corpo = '<div class="selvagem"><span class="moita" aria-hidden="true">🌿</span></div><button type="button" class="botao largo" data-faz="procurar">Procurar um animal</button>';
    return '<div class="cartao captura"><div class="chances" aria-label="' + chances + ' de ' + B.CHANCES_POR_DIA + ' chances"><span>Chances de hoje</span>' + marcas + '</div>' + corpo + '</div>';
  }

  function colecao() {
    return '<div class="colecao">' + Object.entries(F.PERSONAGENS).map(([id, p]) => {
      const papel = id === 'cao' ? 'Defende a fazenda' : 'Ataca';
      if (!F.temBicho(BL.estado, id)) {
        return '<div class="cartao ficha-nivel ausente"><span class="ficha-imagem">' + S.personagem(id, 1) + '</span><div><strong>' + p.nome + '</strong><small>' + papel +
          ' · ainda não capturado</small></div></div>';
      }
      const n = F.nivelDoItem(BL.estado.fazenda.bichos[id]), faixa = F.aparencia(n);
      return '<div class="cartao ficha-nivel"><span class="ficha-imagem">' + imagem('bicho', id) + '</span><div><strong>' + p.nome + ' · nível ' + n + ' de ' + F.MAX_NIVEL + '</strong>' +
        '<small><span lang="en">' + p.palavra + '</span> · ' + papel + ' · aparência ' + (faixa + 1) + ' de 4' + (faixa < 3 ? ' (a próxima no nível ' + (faixa + 1) * 5 + ')' : '') + '</small>' +
        comparacao('bicho', id) + acao('bicho', id) + '</div></div>';
    }).join('') + '</div>';
  }

  const painel = () => '<p class="sub">Vença um animal selvagem em um duelo de um contra um para capturá-lo. Capturar um animal repetido faz o seu subir um nível.</p>' +
    captura() + '<h3>Sua coleção</h3>' + colecao();

  BL.bichos = { painel, ficha, tempo, nomeDe, haCaptura: () => B.chancesDeCaptura(BL.estado, BL.dia()) > 0 };
})();
