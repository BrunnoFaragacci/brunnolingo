/* Telas dos níveis: coleção de animais de batalha, captura e ficha de evolução.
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
    if (s.obra) return '<p class="em-obra">🔨 Em obra: <b data-obra="' + s.obra + '">' + tempo(s.obra - Date.now()) + '</b><small>Cada vitória inédita na Arena adianta 30 minutos.</small></p>';
    if (s.maximo) return '<p class="em-obra">🏆 Nível máximo</p>';
    return '<button type="button" class="botao pequeno" data-faz="evoluir" data-id="' + tipo + ':' + id + '"' + (folhas() < s.custo ? ' disabled' : '') + '>Evoluir para o nível ' + (s.nivel + 1) +
      '<br>' + num(s.custo) + ' 🍃 · ' + tempo(s.tempo) + '</button>' +
      (folhas() < s.custo ? '<p class="falta-folhas">Faltam ' + num(s.custo - Math.floor(folhas())) + ' 🍃. Colha e venda produtos para juntar.</p>' : '');
  }

  function comparacao(tipo, id) {
    const s = F.evolucao(BL.estado, tipo, id);
    return '<ul class="atributos">' + atributos(tipo, id).map(([rotulo, valor]) =>
      '<li>' + rotulo + ': <b>' + valor(s.nivel) + '</b>' + (s.maximo ? '' : ' <span>→ ' + valor(s.nivel + 1) + '</span>') + '</li>').join('') + '</ul>';
  }

  const imagem = (tipo, id) => {
    if (tipo === 'cultura') return S.icone('item-' + id);
    if (tipo === 'bicho') return S.meu(id, F.nivelDoItem(BL.estado.fazenda.bichos[id]));
    const item = BL.estado.fazenda.lotes[id];
    return S.retrato(item.t === 'animal' ? item.a : item.e);
  };

  function ficha(tipo, id) {
    const s = F.evolucao(BL.estado, tipo, id);
    if (!s) return '';
    return '<div class="cartao ficha-nivel"><span class="ficha-imagem">' + imagem(tipo, id) + '</span><div><strong>' + s.nome + ' · nível ' + s.nivel + ' de ' + F.MAX_NIVEL + '</strong>' +
      (tipo === 'bicho' ? S.aparencias(id, s.nivel, 'data-faz') : '') + comparacao(tipo, id) + acao(tipo, id) + '</div></div>';
  }

  /* ---------- Captura ---------- */
  const nomeDe = (id) => F.PERSONAGENS[id].nome;

  function captura() {
    const selvagem = B.selvagemDe(BL.estado);
    let corpo;
    if (selvagem) {
      const p = F.PERSONAGENS[selvagem], tem = F.temBicho(BL.estado, selvagem), custo = B.custoDaCaptura(BL.estado, selvagem);
      const maximo = tem && F.nivelDoItem(BL.estado.fazenda.bichos[selvagem]) >= F.MAX_NIVEL;
      corpo = '<div class="selvagem">' + S.personagem(selvagem, 1, 'surge') + '<p><b>' + (p.fem ? 'Uma ' : 'Um ') + p.nome.toLowerCase() + ' selvagem apareceu!</b><small>' +
        (maximo ? 'O seu já está no nível máximo.' : tem ? 'Você já tem esse animal: ' + (p.fem ? 'capturá-la' : 'capturá-lo') + ' sobe um nível.' : (p.fem ? 'Ela' : 'Ele') + ' ainda não está na sua coleção.') + '</small></p></div>' +
        (maximo ? '<button type="button" class="botao largo" data-faz="procurar">Procurar outro animal</button>'
          : '<button type="button" class="botao largo vermelho" data-faz="enfrentar"' + (folhas() < custo ? ' disabled' : '') + '>Tentar capturar · ' + num(custo) + ' 🍃</button>' +
            (folhas() < custo ? '<p class="falta-folhas">Faltam ' + num(custo - Math.floor(folhas())) + ' 🍃. O animal espera por você.</p>'
              : '<p class="sub">As folhas são cobradas ao começar o confronto, com vitória ou derrota.</p>'));
    } else corpo = '<div class="selvagem"><span class="moita" aria-hidden="true">🌿</span></div><button type="button" class="botao largo" data-faz="procurar">Procurar um animal</button>';
    return '<div class="cartao captura">' + corpo + '</div>';
  }

  function colecao() {
    return '<div class="colecao">' + Object.entries(F.PERSONAGENS).map(([id, p]) => {
      const papel = id === 'cao' ? 'Defende a fazenda' : 'Ataca';
      if (!F.temBicho(BL.estado, id)) {
        return '<div class="cartao ficha-nivel ausente"><span class="ficha-imagem">' + S.personagem(id, 1) + '</span><div><strong>' + p.nome + '</strong><small>' + papel +
          ' · ainda não capturado</small></div></div>';
      }
      const n = F.nivelDoItem(BL.estado.fazenda.bichos[id]), faixa = F.aparencia(n), emUso = S.aparenciaDe(id, n, S.escolhida(id)).faixa;
      return '<div class="cartao ficha-nivel"><span class="ficha-imagem">' + imagem('bicho', id) + '</span><div><strong>' + p.nome + ' · nível ' + n + ' de ' + F.MAX_NIVEL + '</strong>' +
        '<small>' + papel + ' · aparência ' + (emUso + 1) + ' de 4' + (faixa < 3 ? ' (a próxima no nível ' + (faixa + 1) * 5 + ')' : '') + '</small>' +
        S.aparencias(id, n, 'data-faz') + comparacao('bicho', id) + acao('bicho', id) + BL.treino.resumo(id) + '</div></div>';
    }).join('') + '</div>';
  }

  const painel = () => '<p class="sub">Cada tentativa custa folhas. Vença o animal selvagem em um duelo de um contra um para capturá-lo; capturar um repetido faz o seu subir um nível.</p>' +
    captura() + '<h3>Sua coleção</h3>' + colecao();

  BL.bichos = { painel, ficha, tempo, nomeDe };
})();
