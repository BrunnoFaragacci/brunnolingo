/* Temas Viagens, Culinária, Filmes e séries e Esportes. Mesmo formato de js/curso.js. */
(function () {
  'use strict';

  const licao = (titulo, palavras, frases) => ({ titulo, palavras, frases });

  const viagens = [
    {
      id: 'vi1', nivel: 'A1', cor: 'azul', titulo: 'Aeroporto e hotel',
      dicas: ['"Where is...?" pergunta onde fica algo.', '"I have a reservation" significa ter uma reserva.', '"How much is it?" pergunta o preço.'],
      licoes: [
        licao('Aeroporto',
          ['passport|passaporte|🛂', 'ticket|passagem|🎫', 'suitcase|mala|🧳', 'gate|portão|🚪', 'flight|voo|✈️', 'to board|embarcar|🛫'],
          [
            ['Here is my passport.', 'Aqui está o meu passaporte.', 'Aqui está meu passaporte.'],
            ['Where is my gate?', 'Onde é o meu portão?', 'Onde fica meu portão?'],
            ['My flight is late.', 'Meu voo está atrasado.', 'O meu voo está atrasado.'],
            ['I have two suitcases.', 'Eu tenho duas malas.', 'Tenho duas malas.'],
            ['We board in ten minutes.', 'Nós embarcamos em dez minutos.', 'Embarcamos em dez minutos.'],
            ['Can I see your ticket?', 'Posso ver a sua passagem?', 'Posso ver sua passagem?']
          ]),
        licao('No avião',
          ['seat|assento|💺', 'window|janela|🪟', 'seatbelt|cinto de segurança|🔒', 'pilot|piloto|👨‍✈️', 'snack|lanche|🥨', 'to land|pousar|🛬'],
          [
            ['I prefer the window seat.', 'Eu prefiro o assento da janela.', 'Prefiro o assento na janela.'],
            ['Fasten your seatbelt.', 'Aperte o cinto de segurança.', 'Afivele o seu cinto de segurança.'],
            ['The pilot is speaking.', 'O piloto está falando.'],
            ['Would you like a snack?', 'Você gostaria de um lanche?', 'Aceita um lanche?'],
            ['We will land soon.', 'Nós vamos pousar em breve.', 'Vamos pousar em breve.', 'Pousaremos em breve.'],
            ['Excuse me, this is my seat.', 'Com licença, este é o meu assento.', 'Com licença, esse é meu assento.']
          ]),
        licao('Hotel',
          ['room|quarto|🛏️', 'key|chave|🔑', 'reception|recepção|🛎️', 'breakfast|café da manhã|🥐', 'elevator|elevador|🛗', 'to stay|hospedar-se|🏨'],
          [
            ['I would like a double room.', 'Eu gostaria de um quarto duplo.', 'Gostaria de um quarto de casal.', 'Gostaria de um quarto duplo.'],
            ['Here is your key.', 'Aqui está a sua chave.', 'Aqui está sua chave.'],
            ['Is breakfast included?', 'O café da manhã está incluído?'],
            ['The elevator is not working.', 'O elevador não está funcionando.'],
            ['We will stay for three nights.', 'Nós vamos ficar três noites.', 'Ficaremos por três noites.', 'Vamos ficar por três noites.'],
            ['Ask at the reception.', 'Pergunte na recepção.']
          ]),
        licao('Transporte',
          ['bus|ônibus|🚌', 'train|trem|🚆', 'taxi|táxi|🚕', 'station|estação|🚉', 'map|mapa|🗺️', 'to rent|alugar|🔖'],
          [
            ['Where is the train station?', 'Onde fica a estação de trem?', 'Onde é a estação de trem?'],
            ['I need a taxi, please.', 'Eu preciso de um táxi, por favor.', 'Preciso de um táxi, por favor.'],
            ['Which bus goes downtown?', 'Qual ônibus vai para o centro?'],
            ['We want to rent a car.', 'Nós queremos alugar um carro.', 'Queremos alugar um carro.'],
            ['Do you have a city map?', 'Você tem um mapa da cidade?', 'Vocês têm um mapa da cidade?'],
            ['The train leaves at nine.', 'O trem parte às nove.', 'O trem sai às nove.']
          ])
      ]
    },
    {
      id: 'vi2', nivel: 'A2', cor: 'laranja', titulo: 'Passeios',
      dicas: ['"Turn left" e "turn right" indicam virar à esquerda ou à direita.', '"Have you ever...?" pergunta sobre experiências.', '"I am lost" significa estar perdido.'],
      licoes: [
        licao('Pontos turísticos',
          ['museum|museu|🏛️', 'castle|castelo|🏰', 'bridge|ponte|🌉', 'square|praça|⛲', 'church|igreja|⛪', 'guide|guia|🚩'],
          [
            ['The museum is closed today.', 'O museu está fechado hoje.'],
            ['This castle is very old.', 'Este castelo é muito antigo.', 'Esse castelo é muito antigo.'],
            ['Let us cross the bridge.', 'Vamos atravessar a ponte.'],
            ['Our guide speaks English.', 'Nosso guia fala inglês.', 'A nossa guia fala inglês.'],
            ['The church is in the main square.', 'A igreja fica na praça principal.', 'A igreja está na praça principal.'],
            ['Can we take pictures here?', 'Podemos tirar fotos aqui?']
          ]),
        licao('Pedir informações',
          ['left|esquerda|⬅️', 'right|direita|➡️', 'straight|em frente|⬆️', 'near|perto|📍', 'far|longe|🌄', 'corner|esquina|📐'],
          [
            ['Turn left at the corner.', 'Vire à esquerda na esquina.'],
            ['Go straight ahead.', 'Siga em frente.', 'Vá em frente.'],
            ['Is it near here?', 'É perto daqui?', 'Fica perto daqui?'],
            ['The beach is not far.', 'A praia não é longe.', 'A praia não fica longe.'],
            ['The bank is on your right.', 'O banco fica à sua direita.', 'O banco está à sua direita.'],
            ['Can you show me on the map?', 'Você pode me mostrar no mapa?', 'Pode me mostrar no mapa?']
          ]),
        licao('Praia',
          ['beach|praia|🏖️', 'sea|mar|🌊', 'sand|areia|⏳', 'sun|sol|☀️', 'to swim|nadar|🏊', 'umbrella|guarda-sol|⛱️'],
          [
            ['Let us go to the beach.', 'Vamos à praia.', 'Vamos para a praia.'],
            ['The sea is calm today.', 'O mar está calmo hoje.'],
            ['The sand is hot.', 'A areia está quente.'],
            ['I like to swim in the sea.', 'Eu gosto de nadar no mar.', 'Gosto de nadar no mar.'],
            ['Bring the umbrella.', 'Traga o guarda-sol.', 'Leve o guarda-sol.'],
            ['The sun is very strong.', 'O sol está muito forte.']
          ]),
        licao('Imprevistos',
          ['lost|perdido|🧭', 'wallet|carteira|👛', 'police|polícia|👮', 'to miss|perder o transporte|😩', 'document|documento|📄', 'to find|encontrar|🔎'],
          [
            ['I think we are lost.', 'Eu acho que estamos perdidos.', 'Acho que estamos perdidos.', 'Acho que estamos perdidas.'],
            ['I lost my wallet.', 'Eu perdi a minha carteira.', 'Perdi minha carteira.'],
            ['Please call the police.', 'Por favor, chame a polícia.', 'Por favor, ligue para a polícia.'],
            ['Did you find your documents?', 'Você encontrou os seus documentos?', 'Você achou seus documentos?'],
            ['We missed the last bus.', 'Nós perdemos o último ônibus.', 'Perdemos o último ônibus.'],
            ['Can you help us find the hotel?', 'Você pode nos ajudar a encontrar o hotel?', 'Pode nos ajudar a achar o hotel?']
          ])
      ]
    }
  ];

  const culinaria = [
    {
      id: 'co1', nivel: 'A1', cor: 'laranja', titulo: 'Na cozinha',
      dicas: ['Receitas usam o imperativo: Mix the eggs.', '"Some" indica uma quantidade não definida: some flour.', '"It tastes..." descreve o sabor.'],
      licoes: [
        licao('Ingredientes',
          ['egg|ovo|🥚', 'flour|farinha|🌾', 'milk|leite|🥛', 'butter|manteiga|🧈', 'rice|arroz|🍚', 'onion|cebola|🧅'],
          [
            ['I need two eggs.', 'Eu preciso de dois ovos.', 'Preciso de dois ovos.'],
            ['We have no flour.', 'Nós não temos farinha.', 'Não temos farinha.'],
            ['Add some milk.', 'Acrescente um pouco de leite.', 'Adicione um pouco de leite.'],
            ['The butter is in the fridge.', 'A manteiga está na geladeira.'],
            ['I always cook rice.', 'Eu sempre cozinho arroz.', 'Sempre faço arroz.'],
            ['Cut the onion.', 'Corte a cebola.']
          ]),
        licao('Utensílios',
          ['pan|frigideira|🍳', 'pot|panela|🍲', 'oven|forno|♨️', 'bowl|tigela|🥣', 'fridge|geladeira|🧊', 'knife|faca|🔪'],
          [
            ['Heat the pan.', 'Aqueça a frigideira.', 'Esquente a frigideira.'],
            ['The pot is on the stove.', 'A panela está no fogão.'],
            ['Put the cake in the oven.', 'Coloque o bolo no forno.', 'Ponha o bolo no forno.'],
            ['Mix everything in a bowl.', 'Misture tudo em uma tigela.', 'Misture tudo numa tigela.'],
            ['This knife is very sharp.', 'Esta faca é muito afiada.', 'Essa faca está muito afiada.', 'Esta faca está muito afiada.'],
            ['Open the fridge.', 'Abra a geladeira.']
          ]),
        licao('Verbos da cozinha',
          ['to cook|cozinhar|👩‍🍳', 'to cut|cortar|✂️', 'to mix|misturar|🌀', 'to boil|ferver|🫧', 'to fry|fritar|🍟', 'to bake|assar|🍞'],
          [
            ['I love to cook.', 'Eu adoro cozinhar.', 'Adoro cozinhar.'],
            ['Boil the water first.', 'Ferva a água primeiro.', 'Primeiro ferva a água.'],
            ['He fries the potatoes.', 'Ele frita as batatas.'],
            ['We bake bread on Sundays.', 'Nós assamos pão aos domingos.', 'Assamos pão aos domingos.'],
            ['Mix the flour and the eggs.', 'Misture a farinha e os ovos.'],
            ['Cut the fruit into pieces.', 'Corte a fruta em pedaços.', 'Corte as frutas em pedaços.']
          ]),
        licao('Sabores',
          ['sweet|doce|🍭', 'salty|salgado|🧂', 'sour|azedo|🍋', 'bitter|amargo|☕', 'spicy|apimentado|🌶️', 'tasty|saboroso|😋'],
          [
            ['This cake is too sweet.', 'Este bolo está doce demais.', 'Esse bolo está muito doce.'],
            ['The soup is salty.', 'A sopa está salgada.'],
            ['Lemons are sour.', 'Limões são azedos.', 'Os limões são azedos.'],
            ['I do not like spicy food.', 'Eu não gosto de comida apimentada.', 'Não gosto de comida apimentada.'],
            ['Coffee without sugar is bitter.', 'Café sem açúcar é amargo.', 'O café sem açúcar é amargo.'],
            ['Your dinner was very tasty.', 'O seu jantar estava muito saboroso.', 'Seu jantar estava muito gostoso.']
          ])
      ]
    },
    {
      id: 'co2', nivel: 'A2', cor: 'vermelho', titulo: 'Receitas e doces',
      dicas: ['"First", "then" e "finally" ordenam as etapas.', '"Cup" e "spoon" são medidas comuns em receitas.', '"Would you like...?" oferece algo com gentileza.'],
      licoes: [
        licao('Seguir a receita',
          ['recipe|receita|📖', 'first|primeiro|1️⃣', 'then|depois|⏭️', 'finally|por fim|🏁', 'cup|xícara|☕', 'to add|acrescentar|➕'],
          [
            ['I found a great recipe.', 'Eu encontrei uma ótima receita.', 'Achei uma ótima receita.'],
            ['First, wash the vegetables.', 'Primeiro, lave os legumes.', 'Primeiro, lave as verduras.'],
            ['Then add one cup of sugar.', 'Depois acrescente uma xícara de açúcar.', 'Depois adicione uma xícara de açúcar.'],
            ['Finally, serve it hot.', 'Por fim, sirva quente.', 'Finalmente, sirva quente.'],
            ['Follow the recipe carefully.', 'Siga a receita com cuidado.', 'Siga a receita cuidadosamente.'],
            ['Can I add more salt?', 'Posso acrescentar mais sal?', 'Posso colocar mais sal?']
          ]),
        licao('Sobremesas',
          ['cake|bolo|🍰', 'ice cream|sorvete|🍨', 'chocolate|chocolate|🍫', 'pie|torta|🥧', 'cookie|biscoito|🍪', 'honey|mel|🍯'],
          [
            ['I made a chocolate cake.', 'Eu fiz um bolo de chocolate.', 'Fiz um bolo de chocolate.'],
            ['Do you want ice cream?', 'Você quer sorvete?'],
            ['The apple pie smells good.', 'A torta de maçã está cheirosa.', 'A torta de maçã cheira bem.'],
            ['She eats cookies in the afternoon.', 'Ela come biscoitos à tarde.'],
            ['I put honey on my fruit.', 'Eu coloco mel na minha fruta.', 'Coloco mel nas minhas frutas.', 'Eu ponho mel na minha fruta.'],
            ['Dessert is my favorite part.', 'A sobremesa é a minha parte favorita.', 'A sobremesa é minha parte preferida.']
          ]),
        licao('Bebidas',
          ['juice|suco|🧃', 'coffee|café|☕', 'tea|chá|🍵', 'ice|gelo|🧊', 'bottle|garrafa|🍾', 'to pour|servir a bebida|🫗'],
          [
            ['Would you like some tea?', 'Você aceita chá?', 'Gostaria de um pouco de chá?', 'Você gostaria de um chá?'],
            ['I drink coffee every morning.', 'Eu bebo café todas as manhãs.', 'Tomo café toda manhã.', 'Eu tomo café todas as manhãs.'],
            ['Orange juice without ice, please.', 'Suco de laranja sem gelo, por favor.'],
            ['Open the bottle.', 'Abra a garrafa.'],
            ['Let me pour you a drink.', 'Deixe-me servir uma bebida para você.', 'Deixe-me servir-lhe uma bebida.'],
            ['The coffee is still hot.', 'O café ainda está quente.']
          ]),
        licao('Receber amigos',
          ['friends|amigos|👫', 'dinner|jantar|🍽️', 'barbecue|churrasco|🍖', 'to serve|servir|🤲', 'to share|dividir|🍕', 'together|juntos|🤗'],
          [
            ['Our friends are coming for dinner.', 'Nossos amigos vêm jantar.', 'Os nossos amigos vêm para o jantar.'],
            ['We are having a barbecue.', 'Nós vamos fazer um churrasco.', 'Vamos fazer um churrasco.', 'Estamos fazendo um churrasco.'],
            ['Dinner will be served at eight.', 'O jantar será servido às oito.', 'O jantar vai ser servido às oito.'],
            ['Let us share the pizza.', 'Vamos dividir a pizza.'],
            ['Cooking together is fun.', 'Cozinhar juntos é divertido.'],
            ['Can I help you serve?', 'Posso ajudar você a servir?', 'Posso te ajudar a servir?']
          ])
      ]
    }
  ];

  const filmes = [
    {
      id: 'fi1', nivel: 'A2', cor: 'roxo', titulo: 'Noite de cinema',
      dicas: ['"Movie" é o termo mais comum nos Estados Unidos para filme.', '"What is it about?" pergunta sobre o que é a história.', '"I would rather..." expressa preferência.'],
      licoes: [
        licao('Gêneros',
          ['comedy|comédia|😂', 'horror|terror|👻', 'romance|romance|💕', 'action|ação|💥', 'cartoon|desenho animado|🐭', 'drama|drama|🎭'],
          [
            ['I love comedy movies.', 'Eu adoro filmes de comédia.', 'Adoro filmes de comédia.'],
            ['Horror movies scare me.', 'Filmes de terror me assustam.', 'Os filmes de terror me assustam.'],
            ['She prefers romance.', 'Ela prefere romance.'],
            ['This action movie is amazing.', 'Este filme de ação é incrível.', 'Esse filme de ação é incrível.'],
            ['My brother watches cartoons.', 'Meu irmão assiste a desenhos animados.', 'O meu irmão assiste desenhos animados.'],
            ['It is a very sad drama.', 'É um drama muito triste.']
          ]),
        licao('No cinema',
          ['movie|filme|🎬', 'screen|tela|🖥️', 'popcorn|pipoca|🍿', 'line|fila|🚶', 'session|sessão|🕗', 'to watch|assistir|👀'],
          [
            ['What time does the movie start?', 'A que horas o filme começa?', 'Que horas começa o filme?'],
            ['Let us buy some popcorn.', 'Vamos comprar pipoca.', 'Vamos comprar um pouco de pipoca.'],
            ['The line is very long.', 'A fila está muito longa.', 'A fila está muito grande.'],
            ['The screen is huge.', 'A tela é enorme.'],
            ['I want to watch it again.', 'Eu quero assistir de novo.', 'Quero assistir novamente.'],
            ['The last session is at ten.', 'A última sessão é às dez.']
          ]),
        licao('Personagens',
          ['hero|herói|🦸', 'villain|vilão|🦹', 'actor|ator|🕺', 'actress|atriz|💃', 'character|personagem|🧙', 'role|papel|📜'],
          [
            ['The hero saves the city.', 'O herói salva a cidade.'],
            ['The villain is very smart.', 'O vilão é muito esperto.', 'O vilão é muito inteligente.'],
            ['She is my favorite actress.', 'Ela é a minha atriz favorita.', 'Ela é minha atriz preferida.'],
            ['Who is your favorite character?', 'Quem é o seu personagem favorito?', 'Qual é o seu personagem preferido?'],
            ['He played the main role.', 'Ele interpretou o papel principal.', 'Ele fez o papel principal.'],
            ['The actor is from England.', 'O ator é da Inglaterra.']
          ]),
        licao('Opiniões',
          ['funny|engraçado|🤣', 'boring|chato|🥱', 'exciting|empolgante|🤩', 'ending|final|🔚', 'to recommend|recomendar|👍', 'scene|cena|🎞️'],
          [
            ['The movie was really funny.', 'O filme foi muito engraçado.', 'O filme era realmente engraçado.'],
            ['I found it a bit boring.', 'Eu achei um pouco chato.', 'Achei um pouco chato.'],
            ['The ending surprised me.', 'O final me surpreendeu.'],
            ['Would you recommend it?', 'Você recomendaria?', 'Você o recomendaria?'],
            ['That scene was exciting.', 'Aquela cena foi empolgante.', 'Essa cena foi empolgante.'],
            ['I cried during the movie.', 'Eu chorei durante o filme.', 'Chorei durante o filme.']
          ])
      ]
    },
    {
      id: 'fi2', nivel: 'B1', cor: 'azul', titulo: 'Séries',
      dicas: ['"Binge-watch" significa assistir a vários episódios seguidos.', '"I have just watched..." indica algo recém-assistido.', '"No spoilers!" pede que não se revele a história.'],
      licoes: [
        licao('Episódios',
          ['episode|episódio|📺', 'season|temporada|🗓️', 'series|série|📚', 'next|próximo|⏭️', 'to begin|começar|▶️', 'to finish|terminar|⏹️'],
          [
            ['I have just watched the first episode.', 'Acabei de assistir ao primeiro episódio.', 'Eu acabei de ver o primeiro episódio.', 'Acabei de ver o primeiro episódio.'],
            ['The new season begins tomorrow.', 'A nova temporada começa amanhã.'],
            ['This series has five seasons.', 'Esta série tem cinco temporadas.', 'Essa série tem cinco temporadas.'],
            ['Play the next episode.', 'Passe o próximo episódio.', 'Coloque o próximo episódio.', 'Reproduza o próximo episódio.'],
            ['We finished the series last night.', 'Nós terminamos a série ontem à noite.', 'Terminamos a série ontem à noite.'],
            ['How many episodes are there?', 'Quantos episódios há?', 'Quantos episódios são?', 'Quantos episódios tem?']
          ]),
        licao('Enredo',
          ['plot|enredo|🧩', 'mystery|mistério|🕵️', 'secret|segredo|🤫', 'clue|pista|🔍', 'to reveal|revelar|💡', 'twist|reviravolta|🌪️'],
          [
            ['The plot is very complex.', 'O enredo é muito complexo.'],
            ['Please do not reveal the secret.', 'Por favor, não revele o segredo.'],
            ['The detective found a clue.', 'O detetive encontrou uma pista.', 'A detetive achou uma pista.'],
            ['There is a great twist at the end.', 'Há uma grande reviravolta no final.', 'Tem uma ótima reviravolta no final.'],
            ['I love a good mystery.', 'Eu adoro um bom mistério.', 'Adoro um bom mistério.'],
            ['Nobody expected that plot.', 'Ninguém esperava esse enredo.', 'Ninguém esperava aquele enredo.']
          ]),
        licao('Assistir em casa',
          ['couch|sofá|🛋️', 'remote control|controle remoto|🎛️', 'subtitles|legendas|💬', 'volume|volume|🔊', 'to pause|pausar|⏸️', 'blanket|cobertor|🧣'],
          [
            ['Sit on the couch with me.', 'Sente-se no sofá comigo.', 'Sente no sofá comigo.'],
            ['Where is the remote control?', 'Onde está o controle remoto?', 'Cadê o controle remoto?'],
            ['I watch with English subtitles.', 'Eu assisto com legendas em inglês.', 'Assisto com legendas em inglês.'],
            ['Can you turn up the volume?', 'Você pode aumentar o volume?', 'Pode aumentar o volume?'],
            ['Pause it for a second.', 'Pause um segundo.', 'Pause por um segundo.'],
            ['Bring a blanket, please.', 'Traga um cobertor, por favor.']
          ]),
        licao('Bastidores',
          ['director|diretor|🎥', 'script|roteiro|📝', 'camera|câmera|📷', 'soundtrack|trilha sonora|🎵', 'award|prêmio|🏆', 'to film|filmar|📹'],
          [
            ['The director won an award.', 'O diretor ganhou um prêmio.', 'A diretora ganhou um prêmio.'],
            ['The script is excellent.', 'O roteiro é excelente.'],
            ['I love the soundtrack.', 'Eu adoro a trilha sonora.', 'Adoro a trilha sonora.'],
            ['They filmed it in Brazil.', 'Eles filmaram no Brasil.', 'Elas filmaram no Brasil.'],
            ['Look at the camera.', 'Olhe para a câmera.'],
            ['The series deserves an award.', 'A série merece um prêmio.']
          ])
      ]
    }
  ];

  const esportes = [
    {
      id: 'es1', nivel: 'A1', cor: 'verde', titulo: 'Modalidades',
      dicas: ['Usa-se "play" para esportes com bola: play tennis.', 'Usa-se "go" para atividades com "-ing": go swimming.', '"Soccer" é como se diz futebol nos Estados Unidos.'],
      licoes: [
        licao('Esportes',
          ['soccer|futebol|⚽', 'basketball|basquete|🏀', 'volleyball|vôlei|🏐', 'tennis|tênis|🎾', 'swimming|natação|🏊', 'surfing|surfe|🏄'],
          [
            ['I play soccer on weekends.', 'Eu jogo futebol nos fins de semana.', 'Jogo futebol aos fins de semana.'],
            ['She plays volleyball very well.', 'Ela joga vôlei muito bem.'],
            ['Basketball is popular there.', 'O basquete é popular lá.', 'Basquete é popular lá.'],
            ['Do you like tennis?', 'Você gosta de tênis?'],
            ['Swimming is good for your health.', 'A natação faz bem para a saúde.', 'Natação faz bem à sua saúde.', 'A natação é boa para a sua saúde.'],
            ['We go surfing in the summer.', 'Nós vamos surfar no verão.', 'Vamos surfar no verão.']
          ]),
        licao('Equipamentos',
          ['racket|raquete|🏸', 'net|rede|🥅', 'helmet|capacete|⛑️', 'sneakers|tênis de corrida|👟', 'uniform|uniforme|👕', 'bicycle|bicicleta|🚲'],
          [
            ['This racket is new.', 'Esta raquete é nova.', 'Essa raquete é nova.'],
            ['The ball hit the net.', 'A bola bateu na rede.'],
            ['Always wear a helmet.', 'Sempre use capacete.', 'Use sempre um capacete.'],
            ['I bought new sneakers.', 'Eu comprei tênis novos.', 'Comprei um tênis novo.'],
            ['Our uniform is blue.', 'Nosso uniforme é azul.', 'O nosso uniforme é azul.'],
            ['He rides his bicycle to the park.', 'Ele vai de bicicleta ao parque.', 'Ele anda de bicicleta até o parque.']
          ]),
        licao('Jogar e treinar',
          ['to play|jogar|🎮', 'to train|treinar|🏋️', 'to jump|pular|🤸', 'to kick|chutar|🦵', 'coach|treinador|📢', 'to throw|arremessar|🤾'],
          [
            ['We train twice a week.', 'Nós treinamos duas vezes por semana.', 'Treinamos duas vezes por semana.'],
            ['Kick the ball to me.', 'Chute a bola para mim.'],
            ['Our coach is very patient.', 'Nosso treinador é muito paciente.', 'A nossa treinadora é muito paciente.'],
            ['Jump as high as you can.', 'Pule o mais alto que puder.', 'Salte o mais alto que você puder.'],
            ['Throw the ball to her.', 'Arremesse a bola para ela.', 'Jogue a bola para ela.'],
            ['Do you want to play with us?', 'Você quer jogar com a gente?', 'Quer jogar conosco?', 'Você quer jogar conosco?']
          ]),
        licao('Partida',
          ['match|partida|🆚', 'goal|gol|🥅', 'point|ponto|🔵', 'referee|árbitro|🟨', 'half|metade|➗', 'to score|marcar|🎯'],
          [
            ['The match starts at four.', 'A partida começa às quatro.', 'O jogo começa às quatro.'],
            ['What a beautiful goal!', 'Que gol bonito!', 'Que belo gol!'],
            ['She scored ten points.', 'Ela marcou dez pontos.', 'Ela fez dez pontos.'],
            ['The referee stopped the game.', 'O árbitro parou o jogo.', 'O árbitro interrompeu a partida.'],
            ['It is the second half.', 'É o segundo tempo.', 'É a segunda metade.'],
            ['Nobody scored in this match.', 'Ninguém marcou nesta partida.', 'Ninguém fez gol nessa partida.']
          ])
      ]
    },
    {
      id: 'es2', nivel: 'A2', cor: 'amarelo', titulo: 'Competição',
      dicas: ['"To win" é vencer; "to beat" é derrotar alguém.', '"Draw" ou "tie" significam empate.', '"I am a fan of..." significa ser fã ou torcedor.'],
      licoes: [
        licao('Torcida',
          ['fan|torcedor|🙌', 'crowd|multidão|👥', 'stadium|estádio|🏟️', 'flag|bandeira|🚩', 'to cheer|torcer|📣', 'seat|lugar|💺'],
          [
            ['I am a big fan of this team.', 'Eu sou um grande torcedor deste time.', 'Sou muito fã deste time.', 'Eu sou uma grande torcedora deste time.'],
            ['The crowd is excited.', 'A multidão está animada.', 'A torcida está empolgada.'],
            ['The stadium is full.', 'O estádio está cheio.', 'O estádio está lotado.'],
            ['Wave your flag.', 'Balance a sua bandeira.', 'Agite sua bandeira.'],
            ['We cheer for our team.', 'Nós torcemos pelo nosso time.', 'Torcemos pelo nosso time.'],
            ['These are our seats.', 'Estes são os nossos lugares.', 'Esses são nossos lugares.']
          ]),
        licao('Resultados',
          ['to win|vencer|🥇', 'to lose|perder|😞', 'draw|empate|🤝', 'medal|medalha|🏅', 'champion|campeão|👑', 'record|recorde|📈'],
          [
            ['Our team will win.', 'Nosso time vai vencer.', 'O nosso time vai ganhar.'],
            ['It is hard to lose.', 'É difícil perder.'],
            ['The game ended in a draw.', 'O jogo terminou em empate.', 'A partida terminou empatada.'],
            ['She won a gold medal.', 'Ela ganhou uma medalha de ouro.', 'Ela conquistou uma medalha de ouro.'],
            ['He is the new champion.', 'Ele é o novo campeão.'],
            ['They broke the world record.', 'Eles quebraram o recorde mundial.', 'Elas bateram o recorde mundial.', 'Eles bateram o recorde mundial.']
          ]),
        licao('Academia',
          ['weights|pesos|🏋️', 'treadmill|esteira|🏃', 'to lift|levantar|⬆️', 'sweat|suor|💦', 'warm-up|aquecimento|🔥', 'towel|toalha|🧖'],
          [
            ['I lift weights on Mondays.', 'Eu levanto peso às segundas-feiras.', 'Levanto pesos às segundas.', 'Eu levanto pesos às segundas-feiras.'],
            ['The treadmill is free now.', 'A esteira está livre agora.'],
            ['Do a warm-up first.', 'Faça um aquecimento primeiro.', 'Primeiro faça um aquecimento.'],
            ['Wipe the sweat with a towel.', 'Enxugue o suor com uma toalha.', 'Limpe o suor com uma toalha.'],
            ['How much can you lift?', 'Quanto você consegue levantar?'],
            ['Do not forget your towel.', 'Não se esqueça da sua toalha.', 'Não esqueça a sua toalha.']
          ]),
        licao('Ao ar livre',
          ['park|parque|🌳', 'trail|trilha|🥾', 'mountain|montanha|⛰️', 'to hike|fazer trilha|🚶', 'to climb|escalar|🧗', 'fresh air|ar fresco|🍃'],
          [
            ['Let us go to the park.', 'Vamos ao parque.', 'Vamos para o parque.'],
            ['This trail is easy.', 'Esta trilha é fácil.', 'Essa trilha é fácil.'],
            ['We want to climb that mountain.', 'Nós queremos escalar aquela montanha.', 'Queremos subir aquela montanha.', 'Queremos escalar aquela montanha.'],
            ['I need some fresh air.', 'Eu preciso de um pouco de ar fresco.', 'Preciso de ar fresco.'],
            ['They hike every month.', 'Eles fazem trilha todo mês.', 'Elas fazem trilha todos os meses.', 'Eles fazem trilha todos os meses.'],
            ['The view from the mountain is beautiful.', 'A vista da montanha é linda.', 'A vista do alto da montanha é bonita.', 'A vista da montanha é bonita.']
          ])
      ]
    }
  ];

  window.TEMAS.push(
    { id: 'viagens', nome: 'Viagens', icone: '✈️', descricao: 'Aeroporto, hotel e passeios.', unidades: viagens },
    { id: 'culinaria', nome: 'Culinária', icone: '🍳', descricao: 'Cozinha, receitas e sabores.', unidades: culinaria },
    { id: 'filmes', nome: 'Filmes e séries', icone: '🎬', descricao: 'Cinema, personagens e séries.', unidades: filmes },
    { id: 'esportes', nome: 'Esportes', icone: '⚽', descricao: 'Modalidades, partidas e academia.', unidades: esportes }
  );
})();
