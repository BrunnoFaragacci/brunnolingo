# Brunnolingo

Site para aprender inglês com lições curtas, em português.

**Acesse:** https://brunnofaragacci.github.io/brunnolingo/

## Recursos

- Treze temas, com 89 unidades e 356 lições (2.136 palavras e 2.136 frases): Inglês geral (37 unidades, do A1 ao B2), Investimentos (7), Pokémon, Saúde e Etiqueta (6 cada), Viagens (5), Culinária, Filmes e séries e Esportes (4 cada), Trabalho e carreira e Tecnologia (3 cada), Música e Natureza e animais (2 cada).
- Escolha dos interesses no primeiro acesso, com alteração a qualquer momento.
- Três níveis de dificuldade: fácil, médio e difícil.
- Exercícios de vocabulário, pares, tradução, escuta, ditado, lacuna, escrita e fala.
- Fazenda da Capi: campo interativo, sem barra de ferramentas. Tocar (ou arrastar) em um item pronto faz a colheita; tocar em qualquer outro item ou lote abre um quadro com as opções dele, como plantar, regar, adubar, alimentar, evoluir (com o custo e o tempo), mover, remover, construir e decorar. Há ainda os botões de colher tudo e de ampliar o terreno. Em telas largas, o menu mostra somente os ícones e o campo ocupa a altura disponível. Os produtos do celeiro podem ser vendidos ou usados para alimentar os animais, e cada lição concluída rende adubo.
- Vila da Capi, dentro da fazenda: modo de progresso passivo, em que as construções produzem folhas mesmo com o site fechado e cada lição concluída acelera a produção. Inclui presente diário e prêmios por níveis construídos.
- Login com usuário e senha, com o progresso sincronizado entre aparelhos.
- Personagem personalizável e loja de itens comprados com as moedas do jogo, com 19 conjuntos inspirados em personagens da cultura pop.
- Níveis em tudo o que há na fazenda (animais, plantações, enfeites, defesas, construções da vila e animais de batalha), pagos com folhas e com tempo de obra de 1 minuto a 8 horas; cada lição concluída adianta as obras em 30 minutos.
- Captura diária: três chances por dia de encontrar um animal sorteado, vencê-lo em um duelo de um contra um e capturá-lo. No duelo, os animais se movem e golpeiam sozinhos; antes da luta, o jogador escolhe três golpes especiais entre os que o seu animal conhece, decide quando usar cada um e desvia dos golpes do adversário. Os golpes se combinam (por exemplo, os clones repetem o ataque seguinte, e um alvo molhado, congelado ou preso fica vulnerável a certos golpes), e dois feixes disparados um contra o outro entram em choque. Os animais de batalha vão do nível 1 ao 15, ficam mais fortes a cada nível e mudam de aparência nos níveis 5, 10 e 15; capturar um repetido sobe um nível.
- Campo de treino: até três animais treinam ao mesmo tempo, para ganhar experiência e subir de nível (15 minutos, 1 hora ou 4 horas) ou aprender um golpe especial (de 5 minutos a 1 hora); cada lição concluída adianta os treinos em 30 minutos.
- 21 golpes especiais: cinco conhecidos desde o início (jato d’água, clones, bola de fogo, trilha de gelo e erupção de pedras) e 16 aprendidos no treino (ataque rápido, descarga elétrica, raio elétrico, rolamento, redemoinho, escavação, lança-chamas, salto esmagador, giro de fogo, rajada de orbes, dreno de energia, prisão sombria, raio psíquico, telecinese, tempestade de pedras e transformação).
- Combate livre: todos os golpes liberados e energia sem fim, contra um boneco ou um animal que reage, sem gastar nada.
- Batalhas entre fazendas: animais capturados, defesas, quatro rivais controlados pelo jogo, ataques entre contas com saque de folhas, troféus, escudo de proteção e repetição dos ataques.
- Corações, XP, ofensiva diária, missões e conquistas.
- Revisão de erros e de palavras fracas.
- Tema claro e escuro, instalação no celular e funcionamento sem internet.
- Interface ajustada para celular (em pé e deitado), tablet e computador, com atalhos de teclado.
- Teste de som no Perfil, com orientações para cada tipo de aparelho.

## Observações

- Não há recuperação de senha: as contas não usam e-mail.
- Sem conta, o progresso fica somente no navegador.
- O áudio usa as vozes em inglês do próprio aparelho. Navegadores internos de aplicativos (como o do Instagram) podem não reproduzir voz.
- O exercício de fala depende do reconhecimento de voz do navegador (Chrome, Edge ou Safari) e de conexão com a internet.

## Manutenção

O conteúdo fica em `js/curso.js` (geral), nos arquivos `js/temas*.js` (temas) e nos arquivos `js/conteudo-*.js`, escritos em texto simples (formato descrito em `js/formato.js`); para novas unidades, prefira estes últimos. Após alterar, execute:

```
node testes/validar.js
node testes/fazenda.js
node testes/batalha.js
node testes/duelo.js
node testes/treino.js
```

Os sprites dos animais de ataque ficam em `imagens/` e foram gerados com o Gemini. Para criar outros, salve a imagem com fundo magenta em `imagens/originais/`, execute `python ferramentas/recortar.py` e inclua o arquivo em `sw.js`.

Os animais de ataque, os animais da fazenda e a Capi fazendeira têm animação quadro a quadro, feita a partir de vídeos do Gemini com fundo magenta: coloque os vídeos em `imagens/originais/`, ajuste os trechos em `ferramentas/quadros.py` e execute-o. Ele grava `imagens/<nome>-anim.webp` e `js/animacoes.js`. A página `animacoes.html` mostra os movimentos ampliados.

As plantações, os enfeites, as defesas, as construções da vila e os ícones dos produtos vêm de folhas em grade sobre fundo magenta: salve as imagens em `imagens/originais/` e execute `python ferramentas/figuras.py`, que grava `imagens/fazenda/` e `js/figuras.js`. Inclua as figuras novas na lista de `sw.js`. Os desenhos são montados em `js/sprites.js`, e os movimentos dos animais e da Capi ficam em `js/fazenda-vida.js`.

As aparências dos níveis 5, 10 e 15 usam o nome do animal seguido de 1, 2 ou 3 (por exemplo, `galo-1` em `ferramentas/quadros.py` ou `cao-1` em `ferramentas/poses.py`). O site passa a usá-las assim que constam em `js/animacoes.js` ou `js/poses.js`; enquanto não existem, o animal ganha um brilho na cor da faixa de nível.

O cão de guarda usa uma folha de 4 poses (parado, abanando a cauda, preparando o bote e mordendo), gerada em uma única imagem em grade 2 x 2 com fundo magenta. Salve a imagem em `imagens/originais/` e execute `python ferramentas/poses.py`, que grava `imagens/<nome>-poses.webp` e `js/poses.js`. No nível 5, o gerador omitiu o capacete na pose agachada; `python ferramentas/capacete.py` faz esse ajuste antes de `poses.py`.

A mascote Capi (9 poses, grade 3 x 3) e os ícones do menu, do topo, da trilha e dos temas (duas grades 4 x 4) também vêm de folhas do Gemini com fundo magenta: salve `folha-capi.png`, `folha-menu.png` e `folha-temas.png` em `imagens/originais/` e execute `python ferramentas/icones.py`, que grava `imagens/capi/` e `imagens/icones/`. No código, use `BL.mascote(pose)` e `BL.icone(nome)`. O aplicativo Gemini do computador cancela o download; a imagem é obtida pelo botão de copiar.

Cada conjunto da loja tem uma ilustração pronta para a capivara e outra para a pessoa, usada quando o personagem veste o conjunto inteiro (`BL.colecao.vestida`); o cenário continua o escolhido. As ilustrações vêm de folhas 2 x 2 do Gemini com fundo magenta: salve `trajes-capivara-1.png` a `trajes-capivara-5.png` e `trajes-pessoa-1.png` a `trajes-pessoa-5.png` em `imagens/originais/` e execute `python ferramentas/trajes.py` (a ordem das figuras está no próprio arquivo, que também retira dois emblemas desenhados pelo gerador). Fora dos conjuntos completos, o personagem é desenhado em SVG por `js/avatar.js`; uma roupa nova precisa das cores de manga e calça em `CORPO`.

Um arquivo de conteúdo novo deve ser incluído em `index.html`, em `sw.js` e em `testes/validar.js`.

O resultado de cada batalha é calculado no aparelho de quem ataca; o servidor confere o escudo e o limite por hora e calcula o saque.

O banco e a função de cadastro estão em `supabase/`. A chave presente em `js/conta.js` é pública; o acesso aos dados é restringido pelas regras (RLS) do banco.

Projeto de estudo pessoal, sem vínculo com o Duolingo, a Nintendo, a The Pokémon Company ou os detentores das obras que inspiraram os conjuntos.
