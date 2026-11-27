/* Conteúdo do curso: inglês para falantes de português.
   Palavra: "inglês|português|emoji (opcional)".
   Frase: [inglês, português, outras traduções aceitas em português...].
   Respostas alternativas em inglês são separadas por "~" no primeiro campo. */
(function () {
  'use strict';

  function licao(titulo, palavras, frases) {
    return { titulo: titulo, palavras: palavras, frases: frases };
  }

  window.CURSO = [
    {
      id: 'u1', nivel: 'A1', cor: 'verde', titulo: 'Cumprimentar e apresentar-se',
      dicas: [
        'O verbo "to be" significa ser ou estar: I am, you are, he is, she is.',
        'Na fala, é comum contrair: I am → I\'m; you are → you\'re.',
        'O pronome "I" (eu) é sempre escrito com letra maiúscula.'
      ],
      licoes: [
        licao('Cumprimentos',
          ['hello|olá|👋', 'good morning|bom dia|🌅', 'good night|boa noite|🌙', 'goodbye|adeus|🚪', 'please|por favor|🙏', 'thank you|obrigado|💐'],
          [
            ['Hello, good morning.', 'Olá, bom dia.', 'Oi, bom dia.'],
            ['Good night, Ana.', 'Boa noite, Ana.'],
            ['Thank you very much.', 'Muito obrigado.', 'Muito obrigada.'],
            ['Goodbye, see you tomorrow.', 'Adeus, até amanhã.', 'Tchau, até amanhã.'],
            ['Coffee, please.', 'Café, por favor.'],
            ['Hello, how are you?', 'Olá, como você está?', 'Olá, como vai você?', 'Oi, como você está?']
          ]),
        licao('Apresentações',
          ['name|nome|📛', 'I am|eu sou|🙋', 'you are|você é|👉', 'friend|amigo|🤝', 'nice|agradável|😊', 'to meet|conhecer|🫱'],
          [
            ['My name is Brunno.', 'Meu nome é Brunno.', 'O meu nome é Brunno.'],
            ['I am from Brazil.', 'Eu sou do Brasil.'],
            ['Nice to meet you.', 'Prazer em conhecer você.', 'É um prazer conhecer você.'],
            ['What is your name?', 'Qual é o seu nome?', 'Qual é seu nome?'],
            ['You are my friend.', 'Você é meu amigo.', 'Você é o meu amigo.', 'Você é minha amiga.'],
            ['Where are you from?', 'De onde você é?']
          ]),
        licao('Sim, não e talvez',
          ['yes|sim|✅', 'no|não|❌', 'maybe|talvez|🤔', 'sorry|desculpe|😔', 'excuse me|com licença|🙇', 'fine|bem|👍'],
          [
            ['Yes, I am fine.', 'Sim, eu estou bem.'],
            ['No, thank you.', 'Não, obrigado.', 'Não, obrigada.'],
            ['Sorry, I am late.', 'Desculpe, eu estou atrasado.', 'Desculpe, estou atrasada.'],
            ['Excuse me, are you Maria?', 'Com licença, você é a Maria?', 'Com licença, você é Maria?'],
            ['I am not sure.', 'Eu não tenho certeza.'],
            ['Maybe tomorrow.', 'Talvez amanhã.']
          ]),
        licao('Como você está?',
          ['happy|feliz|😀', 'tired|cansado|😴', 'hungry|com fome|🍽️', 'thirsty|com sede|🥤', 'busy|ocupado|🏃', 'ready|pronto|🚀'],
          [
            ['I am very happy today.', 'Eu estou muito feliz hoje.'],
            ['Are you tired?', 'Você está cansado?', 'Você está cansada?'],
            ['We are hungry.', 'Nós estamos com fome.'],
            ['She is busy now.', 'Ela está ocupada agora.'],
            ['They are ready.', 'Eles estão prontos.', 'Elas estão prontas.'],
            ['He is thirsty.', 'Ele está com sede.']
          ])
      ]
    },
    {
      id: 'u2', nivel: 'A1', cor: 'azul', titulo: 'Falar sobre pessoas e família',
      dicas: [
        'Os possessivos não variam em gênero nem número: my, your, his, her, our, their.',
        'Use "his" para algo dele e "her" para algo dela.',
        'O plural geralmente recebe "s", mas há exceções: man → men; woman → women; child → children.'
      ],
      licoes: [
        licao('Pessoas',
          ['man|homem|👨', 'woman|mulher|👩', 'boy|menino|👦', 'girl|menina|👧', 'child|criança|🧒', 'people|pessoas|👥'],
          [
            ['The man is tall.', 'O homem é alto.'],
            ['The woman is a doctor.', 'A mulher é médica.', 'A mulher é uma médica.'],
            ['The boy and the girl are friends.', 'O menino e a menina são amigos.'],
            ['This child is very smart.', 'Esta criança é muito inteligente.', 'Essa criança é muito inteligente.'],
            ['Those people are from Canada.', 'Aquelas pessoas são do Canadá.', 'Essas pessoas são do Canadá.'],
            ['She is a young woman.', 'Ela é uma mulher jovem.', 'Ela é uma jovem mulher.']
          ]),
        licao('Pais e irmãos',
          ['mother|mãe|👩‍🍼', 'father|pai|👨‍🍼', 'brother|irmão|👬', 'sister|irmã|👭', 'parents|pais|👫', 'baby|bebê|👶'],
          [
            ['My mother is a teacher.', 'Minha mãe é professora.', 'A minha mãe é uma professora.'],
            ['His father is an engineer.', 'O pai dele é engenheiro.', 'O pai dele é um engenheiro.'],
            ['I have one brother and one sister.', 'Eu tenho um irmão e uma irmã.'],
            ['Her parents live in London.', 'Os pais dela moram em Londres.'],
            ['The baby is sleeping.', 'O bebê está dormindo.'],
            ['Do you have a sister?', 'Você tem uma irmã?']
          ]),
        licao('Casamento e filhos',
          ['wife|esposa|👰', 'husband|marido|🤵', 'son|filho|👦', 'daughter|filha|👧', 'married|casado|💍', 'family|família|👨‍👩‍👧‍👦'],
          [
            ['My wife is from Italy.', 'Minha esposa é da Itália.', 'A minha esposa é da Itália.'],
            ['Her husband works a lot.', 'O marido dela trabalha muito.'],
            ['We have a son and a daughter.', 'Nós temos um filho e uma filha.'],
            ['Are you married?', 'Você é casado?', 'Você é casada?'],
            ['I love my family.', 'Eu amo minha família.', 'Eu amo a minha família.'],
            ['Their daughter is five years old.', 'A filha deles tem cinco anos.', 'A filha deles tem cinco anos de idade.']
          ]),
        licao('Descrever pessoas',
          ['tall|alto|🦒', 'short|baixo|🤏', 'young|jovem|🧑', 'old|velho|👴', 'beautiful|bonito|🌹', 'kind|gentil|💖'],
          [
            ['My grandfather is old.', 'Meu avô é velho.', 'O meu avô é velho.'],
            ['She is tall and beautiful.', 'Ela é alta e bonita.'],
            ['He is short, but he is strong.', 'Ele é baixo, mas é forte.', 'Ele é baixo, mas ele é forte.'],
            ['Your friend is very kind.', 'Seu amigo é muito gentil.', 'O seu amigo é muito gentil.', 'Sua amiga é muito gentil.'],
            ['Our teacher is young.', 'Nosso professor é jovem.', 'O nosso professor é jovem.', 'Nossa professora é jovem.'],
            ['What does he look like?', 'Como ele é?', 'Qual é a aparência dele?']
          ])
      ]
    },
    {
      id: 'u3', nivel: 'A1', cor: 'roxo', titulo: 'Pedir comida e bebida',
      dicas: [
        'Use "a" antes de som de consoante e "an" antes de som de vogal: a banana, an apple.',
        'No presente, he, she e it recebem "s": I eat → she eats.',
        'Para pedir algo com educação, diga "I would like..." (eu gostaria de...).'
      ],
      licoes: [
        licao('Bebidas',
          ['water|água|💧', 'coffee|café|☕', 'milk|leite|🥛', 'juice|suco|🧃', 'tea|chá|🍵', 'beer|cerveja|🍺'],
          [
            ['I drink water every day.', 'Eu bebo água todos os dias.'],
            ['She drinks coffee in the morning.', 'Ela bebe café de manhã.', 'Ela toma café de manhã.'],
            ['The boy drinks milk.', 'O menino bebe leite.', 'O menino toma leite.'],
            ['I would like an orange juice.', 'Eu gostaria de um suco de laranja.'],
            ['Do you want tea or coffee?', 'Você quer chá ou café?'],
            ['My father does not drink beer.', 'Meu pai não bebe cerveja.', 'O meu pai não bebe cerveja.']
          ]),
        licao('Alimentos',
          ['bread|pão|🍞', 'apple|maçã|🍎', 'rice|arroz|🍚', 'meat|carne|🥩', 'egg|ovo|🥚', 'cheese|queijo|🧀'],
          [
            ['I eat bread with cheese.', 'Eu como pão com queijo.'],
            ['The girl eats an apple.', 'A menina come uma maçã.'],
            ['We eat rice and beans.', 'Nós comemos arroz e feijão.'],
            ['He does not eat meat.', 'Ele não come carne.'],
            ['I want two eggs, please.', 'Eu quero dois ovos, por favor.'],
            ['The bread is fresh.', 'O pão está fresco.', 'O pão é fresco.']
          ]),
        licao('Refeições',
          ['breakfast|café da manhã|🥐', 'lunch|almoço|🍛', 'dinner|jantar|🍝', 'salad|salada|🥗', 'soup|sopa|🍲', 'dessert|sobremesa|🍰'],
          [
            ['Breakfast is ready.', 'O café da manhã está pronto.'],
            ['We have lunch at noon.', 'Nós almoçamos ao meio-dia.'],
            ['What do you want for dinner?', 'O que você quer para o jantar?', 'O que você quer jantar?'],
            ['This soup is very hot.', 'Esta sopa está muito quente.', 'Essa sopa está muito quente.'],
            ['I always eat salad.', 'Eu sempre como salada.'],
            ['Would you like a dessert?', 'Você gostaria de uma sobremesa?']
          ]),
        licao('Frutas e sabores',
          ['banana|banana|🍌', 'strawberry|morango|🍓', 'grape|uva|🍇', 'sweet|doce|🍬', 'salty|salgado|🧂', 'delicious|delicioso|😋'],
          [
            ['Strawberries are delicious.', 'Morangos são deliciosos.', 'Os morangos são deliciosos.'],
            ['I like bananas.', 'Eu gosto de bananas.', 'Eu gosto de banana.'],
            ['These grapes are very sweet.', 'Estas uvas são muito doces.', 'Essas uvas estão muito doces.', 'Estas uvas estão muito doces.'],
            ['The food is too salty.', 'A comida está salgada demais.', 'A comida está muito salgada.'],
            ['She does not like fruit.', 'Ela não gosta de fruta.', 'Ela não gosta de frutas.'],
            ['Everything is delicious.', 'Tudo está delicioso.', 'Tudo é delicioso.']
          ])
      ]
    },
    {
      id: 'u4', nivel: 'A1', cor: 'laranja', titulo: 'Descrever a casa e os objetos',
      dicas: [
        '"There is" indica a existência de uma coisa; "there are", de várias.',
        'Preposições de lugar: in (dentro), on (sobre), under (embaixo), next to (ao lado).',
        '"This/these" indicam o que está perto; "that/those", o que está longe.'
      ],
      licoes: [
        licao('Cômodos',
          ['house|casa|🏠', 'kitchen|cozinha|🍳', 'bedroom|quarto|🛏️', 'bathroom|banheiro|🚿', 'living room|sala de estar|🛋️', 'garden|jardim|🌳'],
          [
            ['My house is small.', 'Minha casa é pequena.', 'A minha casa é pequena.'],
            ['The kitchen is clean.', 'A cozinha está limpa.'],
            ['There are three bedrooms.', 'Há três quartos.', 'Existem três quartos.', 'Tem três quartos.'],
            ['Where is the bathroom?', 'Onde é o banheiro?', 'Onde fica o banheiro?'],
            ['The children are in the garden.', 'As crianças estão no jardim.'],
            ['The living room is very big.', 'A sala de estar é muito grande.']
          ]),
        licao('Móveis',
          ['table|mesa|🍽️', 'chair|cadeira|🪑', 'bed|cama|🛏️', 'door|porta|🚪', 'window|janela|🪟', 'lamp|luminária|💡'],
          [
            ['The book is on the table.', 'O livro está sobre a mesa.', 'O livro está em cima da mesa.', 'O livro está na mesa.'],
            ['The cat is under the chair.', 'O gato está embaixo da cadeira.', 'O gato está debaixo da cadeira.'],
            ['Please close the door.', 'Por favor, feche a porta.'],
            ['Open the window, please.', 'Abra a janela, por favor.'],
            ['There is a lamp next to the bed.', 'Há uma luminária ao lado da cama.', 'Tem uma luminária ao lado da cama.'],
            ['This bed is comfortable.', 'Esta cama é confortável.', 'Essa cama é confortável.']
          ]),
        licao('Objetos pessoais',
          ['key|chave|🔑', 'phone|telefone|📱', 'bag|bolsa|👜', 'watch|relógio de pulso|⌚', 'glasses|óculos|👓', 'wallet|carteira|👛'],
          [
            ['Where are my keys?', 'Onde estão minhas chaves?', 'Onde estão as minhas chaves?'],
            ['Your phone is in the bag.', 'Seu telefone está na bolsa.', 'O seu telefone está na bolsa.'],
            ['I need my glasses.', 'Eu preciso dos meus óculos.', 'Eu preciso de meus óculos.'],
            ['That watch is expensive.', 'Aquele relógio é caro.', 'Esse relógio é caro.'],
            ['I lost my wallet.', 'Eu perdi minha carteira.', 'Eu perdi a minha carteira.'],
            ['Is this your bag?', 'Esta é a sua bolsa?', 'Essa é a sua bolsa?', 'Esta é sua bolsa?']
          ]),
        licao('Animais de estimação',
          ['dog|cachorro|🐶', 'cat|gato|🐱', 'bird|pássaro|🐦', 'fish|peixe|🐟', 'horse|cavalo|🐴', 'rabbit|coelho|🐰'],
          [
            ['The dog is in the house.', 'O cachorro está na casa.', 'O cachorro está dentro de casa.'],
            ['I have two cats.', 'Eu tenho dois gatos.'],
            ['The bird is singing.', 'O pássaro está cantando.'],
            ['Our fish is orange.', 'Nosso peixe é laranja.', 'O nosso peixe é laranja.'],
            ['Horses run very fast.', 'Cavalos correm muito rápido.', 'Os cavalos correm muito rápido.'],
            ['Her rabbit is white.', 'O coelho dela é branco.']
          ])
      ]
    },
    {
      id: 'u5', nivel: 'A1', cor: 'vermelho', titulo: 'Contar a rotina',
      dicas: [
        'Na negativa do presente, use "do not" ou "does not" antes do verbo.',
        'Em perguntas, comece com "Do" ou "Does": Do you work? Does she study?',
        'Advérbios de frequência vêm antes do verbo principal: I always wake up early.'
      ],
      licoes: [
        licao('Manhã',
          ['to wake up|acordar|⏰', 'to take a shower|tomar banho|🚿', 'to get dressed|vestir-se|👔', 'early|cedo|🌄', 'late|tarde|🌆', 'always|sempre|🔁'],
          [
            ['I wake up early.', 'Eu acordo cedo.'],
            ['He takes a shower in the morning.', 'Ele toma banho de manhã.'],
            ['She gets dressed quickly.', 'Ela se veste rapidamente.', 'Ela veste-se rapidamente.'],
            ['I always have breakfast at home.', 'Eu sempre tomo café da manhã em casa.'],
            ['Do you wake up late?', 'Você acorda tarde?'],
            ['We leave home at seven.', 'Nós saímos de casa às sete.']
          ]),
        licao('Atividades',
          ['to work|trabalhar|💼', 'to study|estudar|📚', 'to read|ler|📖', 'to write|escrever|✍️', 'to cook|cozinhar|👨‍🍳', 'to sleep|dormir|😴'],
          [
            ['I work from home.', 'Eu trabalho de casa.', 'Eu trabalho em casa.'],
            ['She studies English every night.', 'Ela estuda inglês todas as noites.', 'Ela estuda inglês toda noite.'],
            ['He reads the news.', 'Ele lê as notícias.'],
            ['Does your brother cook?', 'Seu irmão cozinha?', 'O seu irmão cozinha?'],
            ['I need to write an email.', 'Eu preciso escrever um e-mail.', 'Eu preciso escrever um email.'],
            ['They sleep eight hours.', 'Eles dormem oito horas.', 'Elas dormem oito horas.']
          ]),
        licao('Tempo livre',
          ['to play|jogar|⚽', 'to run|correr|🏃', 'to swim|nadar|🏊', 'to watch|assistir|📺', 'to listen|escutar|🎧', 'to travel|viajar|✈️'],
          [
            ['We play soccer on Saturdays.', 'Nós jogamos futebol aos sábados.'],
            ['I run in the park.', 'Eu corro no parque.'],
            ['Can you swim?', 'Você sabe nadar?', 'Você consegue nadar?'],
            ['She likes to watch movies.', 'Ela gosta de assistir filmes.', 'Ela gosta de assistir a filmes.'],
            ['I listen to music every day.', 'Eu escuto música todos os dias.', 'Eu ouço música todos os dias.'],
            ['My parents love to travel.', 'Meus pais amam viajar.', 'Os meus pais adoram viajar.', 'Meus pais adoram viajar.']
          ]),
        licao('Frequência',
          ['never|nunca|🚫', 'sometimes|às vezes|🔀', 'usually|geralmente|📅', 'often|frequentemente|🔄', 'weekend|fim de semana|🏖️', 'night|noite|🌃'],
          [
            ['I never smoke.', 'Eu nunca fumo.'],
            ['Sometimes we eat out.', 'Às vezes nós comemos fora.'],
            ['He usually walks to work.', 'Ele geralmente vai a pé para o trabalho.', 'Ele geralmente caminha até o trabalho.'],
            ['How often do you exercise?', 'Com que frequência você se exercita?'],
            ['What do you do on weekends?', 'O que você faz nos fins de semana?'],
            ['I often read at night.', 'Eu frequentemente leio à noite.']
          ])
      ]
    },
    {
      id: 'u6', nivel: 'A1', cor: 'verde', titulo: 'Usar números, datas e falar do clima',
      dicas: [
        'Para as horas, pergunte "What time is it?" e responda "It is..."',
        'Dias da semana e meses são escritos com letra maiúscula.',
        'Para o clima, o inglês usa "it": It is hot. It is raining.'
      ],
      licoes: [
        licao('Números',
          ['one|um|1️⃣', 'two|dois|2️⃣', 'three|três|3️⃣', 'ten|dez|🔟', 'twenty|vinte|🎲', 'a hundred|cem|💯'],
          [
            ['I have three children.', 'Eu tenho três filhos.', 'Eu tenho três crianças.'],
            ['It costs twenty dollars.', 'Custa vinte dólares.', 'Isso custa vinte dólares.'],
            ['There are ten chairs.', 'Há dez cadeiras.', 'Tem dez cadeiras.', 'Existem dez cadeiras.'],
            ['How old are you?', 'Quantos anos você tem?', 'Qual é a sua idade?'],
            ['I am thirty years old.', 'Eu tenho trinta anos.', 'Eu tenho trinta anos de idade.'],
            ['My phone number is new.', 'Meu número de telefone é novo.', 'O meu número de telefone é novo.']
          ]),
        licao('Dias e meses',
          ['Monday|segunda-feira|📅', 'Friday|sexta-feira|🎉', 'Sunday|domingo|⛪', 'week|semana|🗓️', 'month|mês|📆', 'year|ano|🎆'],
          [
            ['Today is Monday.', 'Hoje é segunda-feira.'],
            ['See you on Friday.', 'Vejo você na sexta-feira.', 'Até sexta-feira.'],
            ['We rest on Sunday.', 'Nós descansamos no domingo.'],
            ['My birthday is in July.', 'Meu aniversário é em julho.', 'O meu aniversário é em julho.'],
            ['I study twice a week.', 'Eu estudo duas vezes por semana.'],
            ['Next year will be better.', 'O próximo ano será melhor.', 'O ano que vem será melhor.']
          ]),
        licao('Horas',
          ['time|hora|🕐', 'hour|hora (duração)|⏳', 'minute|minuto|⏱️', 'today|hoje|📍', 'tomorrow|amanhã|➡️', 'yesterday|ontem|⬅️'],
          [
            ['What time is it?', 'Que horas são?'],
            ['It is five o\'clock.', 'São cinco horas.', 'São cinco em ponto.'],
            ['The class starts at nine.', 'A aula começa às nove.'],
            ['Wait a minute, please.', 'Espere um minuto, por favor.'],
            ['The meeting lasts one hour.', 'A reunião dura uma hora.'],
            ['Tomorrow I am free.', 'Amanhã eu estou livre.', 'Amanhã estarei livre.']
          ]),
        licao('Clima',
          ['sunny|ensolarado|☀️', 'rain|chuva|🌧️', 'snow|neve|❄️', 'wind|vento|🌬️', 'hot|quente|🥵', 'cold|frio|🥶'],
          [
            ['It is very hot today.', 'Está muito quente hoje.', 'Está muito calor hoje.', 'Hoje está muito quente.'],
            ['It is cold in the winter.', 'Faz frio no inverno.', 'É frio no inverno.'],
            ['It is raining a lot.', 'Está chovendo muito.'],
            ['I like sunny days.', 'Eu gosto de dias ensolarados.'],
            ['There is a strong wind.', 'Há um vento forte.', 'Tem um vento forte.', 'Está um vento forte.'],
            ['How is the weather?', 'Como está o tempo?', 'Como está o clima?']
          ])
      ]
    },
    {
      id: 'u7', nivel: 'A2', cor: 'azul', titulo: 'Circular pela cidade',
      dicas: [
        'Para pedir direções: "How do I get to...?" (como chego a...?).',
        'No imperativo, use o verbo sem "to": Turn left. Go straight ahead.',
        '"Can I...?" pede permissão; "Could you...?" faz um pedido mais cortês.'
      ],
      licoes: [
        licao('Lugares',
          ['street|rua|🛣️', 'bank|banco|🏦', 'hospital|hospital|🏥', 'school|escola|🏫', 'market|mercado|🛒', 'church|igreja|⛪'],
          [
            ['The bank is on this street.', 'O banco fica nesta rua.', 'O banco está nesta rua.'],
            ['Is there a hospital near here?', 'Há um hospital perto daqui?', 'Tem um hospital perto daqui?'],
            ['The school is closed today.', 'A escola está fechada hoje.'],
            ['I am going to the market.', 'Eu vou ao mercado.', 'Eu estou indo ao mercado.'],
            ['The church is very old.', 'A igreja é muito antiga.', 'A igreja é muito velha.'],
            ['Our city is beautiful.', 'Nossa cidade é bonita.', 'A nossa cidade é linda.', 'Nossa cidade é linda.']
          ]),
        licao('Direções',
          ['left|esquerda|⬅️', 'right|direita|➡️', 'straight ahead|em frente|⬆️', 'near|perto|📍', 'far|longe|🔭', 'corner|esquina|📐'],
          [
            ['Turn left at the corner.', 'Vire à esquerda na esquina.'],
            ['Then turn right.', 'Depois vire à direita.', 'Então vire à direita.'],
            ['Go straight ahead.', 'Siga em frente.', 'Vá em frente.'],
            ['The museum is far from here.', 'O museu fica longe daqui.', 'O museu é longe daqui.'],
            ['How do I get to the station?', 'Como eu chego à estação?', 'Como chego na estação?'],
            ['Could you help me, please?', 'Você poderia me ajudar, por favor?', 'Poderia me ajudar, por favor?']
          ]),
        licao('Transporte',
          ['car|carro|🚗', 'bus|ônibus|🚌', 'train|trem|🚆', 'bike|bicicleta|🚲', 'subway|metrô|🚇', 'ticket|passagem|🎫'],
          [
            ['I go to work by bus.', 'Eu vou para o trabalho de ônibus.', 'Eu vou ao trabalho de ônibus.'],
            ['The train is late.', 'O trem está atrasado.'],
            ['He drives a black car.', 'Ele dirige um carro preto.'],
            ['Where can I buy a ticket?', 'Onde posso comprar uma passagem?', 'Onde eu posso comprar uma passagem?'],
            ['The subway is faster.', 'O metrô é mais rápido.'],
            ['She rides her bike to school.', 'Ela vai de bicicleta para a escola.', 'Ela vai à escola de bicicleta.']
          ]),
        licao('Pedir informações',
          ['to open|abrir|🔓', 'to close|fechar|🔒', 'map|mapa|🗺️', 'station|estação|🚉', 'airport|aeroporto|🛫', 'neighborhood|bairro|🏘️'],
          [
            ['What time does the store open?', 'A que horas a loja abre?', 'Que horas a loja abre?'],
            ['The restaurant closes at midnight.', 'O restaurante fecha à meia-noite.'],
            ['Can you show me on the map?', 'Você pode me mostrar no mapa?'],
            ['The airport is outside the city.', 'O aeroporto fica fora da cidade.'],
            ['This neighborhood is very quiet.', 'Este bairro é muito tranquilo.', 'Esse bairro é muito calmo.', 'Este bairro é muito calmo.'],
            ['I am lost.', 'Eu estou perdido.', 'Eu estou perdida.']
          ])
      ]
    },
    {
      id: 'u8', nivel: 'A2', cor: 'roxo', titulo: 'Fazer compras e ir ao restaurante',
      dicas: [
        '"How much" pergunta sobre preço ou algo incontável; "how many", sobre quantidade contável.',
        '"I will have..." é a forma usual de fazer o pedido em um restaurante.',
        'Use "some" em frases afirmativas e "any" em negativas e na maioria das perguntas.'
      ],
      licoes: [
        licao('Roupas',
          ['shirt|camisa|👔', 'dress|vestido|👗', 'shoes|sapatos|👞', 'pants|calça|👖', 'hat|chapéu|🎩', 'jacket|jaqueta|🧥'],
          [
            ['I want to buy a blue shirt.', 'Eu quero comprar uma camisa azul.'],
            ['This dress is perfect.', 'Este vestido é perfeito.', 'Esse vestido é perfeito.'],
            ['These shoes are too small.', 'Estes sapatos são pequenos demais.', 'Esses sapatos estão muito pequenos.', 'Estes sapatos estão muito pequenos.'],
            ['Can I try these pants on?', 'Posso experimentar esta calça?', 'Eu posso experimentar essa calça?'],
            ['He is wearing a hat.', 'Ele está usando um chapéu.'],
            ['Do you have a bigger jacket?', 'Você tem uma jaqueta maior?']
          ]),
        licao('Preços',
          ['price|preço|🏷️', 'money|dinheiro|💵', 'cheap|barato|🪙', 'expensive|caro|💎', 'to pay|pagar|💳', 'receipt|recibo|🧾'],
          [
            ['How much is it?', 'Quanto custa?', 'Quanto é?'],
            ['That is very expensive.', 'Isso é muito caro.'],
            ['Do you have something cheaper?', 'Você tem algo mais barato?'],
            ['Can I pay by card?', 'Posso pagar com cartão?', 'Eu posso pagar no cartão?'],
            ['I do not have any money.', 'Eu não tenho dinheiro.', 'Eu não tenho nenhum dinheiro.'],
            ['Here is your receipt.', 'Aqui está o seu recibo.', 'Aqui está seu recibo.']
          ]),
        licao('No restaurante',
          ['menu|cardápio|📋', 'waiter|garçom|🤵', 'bill|conta|🧾', 'fork|garfo|🍴', 'knife|faca|🔪', 'glass|copo|🥛'],
          [
            ['A table for two, please.', 'Uma mesa para dois, por favor.', 'Uma mesa para duas pessoas, por favor.'],
            ['May I see the menu?', 'Posso ver o cardápio?'],
            ['I will have the chicken.', 'Eu vou querer o frango.', 'Vou querer o frango.'],
            ['Could you bring a glass of water?', 'Você poderia trazer um copo de água?', 'Poderia trazer um copo d\'água?'],
            ['The bill, please.', 'A conta, por favor.'],
            ['The waiter was very polite.', 'O garçom foi muito educado.', 'O garçom era muito educado.']
          ]),
        licao('Quantidades',
          ['many|muitos|🔢', 'few|poucos|🤏', 'half|metade|🌓', 'enough|suficiente|🆗', 'bottle|garrafa|🍾', 'slice|fatia|🍕'],
          [
            ['How many bottles do you need?', 'De quantas garrafas você precisa?', 'Quantas garrafas você precisa?'],
            ['I ate half of the cake.', 'Eu comi metade do bolo.'],
            ['We have enough food.', 'Nós temos comida suficiente.'],
            ['Would you like a slice of pizza?', 'Você gostaria de uma fatia de pizza?'],
            ['There are few people here.', 'Há poucas pessoas aqui.', 'Tem poucas pessoas aqui.'],
            ['She buys many books.', 'Ela compra muitos livros.']
          ])
      ]
    },
    {
      id: 'u9', nivel: 'A2', cor: 'laranja', titulo: 'Viajar para o exterior',
      dicas: [
        '"Going to" indica planos: I am going to travel.',
        '"Would like to" expressa um desejo de forma cortês.',
        '"I have a reservation" é a frase essencial na chegada ao hotel.'
      ],
      licoes: [
        licao('No aeroporto',
          ['flight|voo|✈️', 'passport|passaporte|🛂', 'luggage|bagagem|🧳', 'gate|portão de embarque|🚪', 'seat|assento|💺', 'boarding pass|cartão de embarque|🎫'],
          [
            ['Here is my passport.', 'Aqui está o meu passaporte.', 'Aqui está meu passaporte.'],
            ['Our flight is delayed.', 'Nosso voo está atrasado.', 'O nosso voo está atrasado.'],
            ['Where is gate twelve?', 'Onde fica o portão doze?', 'Onde é o portão doze?'],
            ['I have two pieces of luggage.', 'Eu tenho duas malas.', 'Eu tenho duas bagagens.'],
            ['I would like a window seat.', 'Eu gostaria de um assento na janela.'],
            ['Please show your boarding pass.', 'Por favor, mostre o seu cartão de embarque.', 'Por favor, mostre seu cartão de embarque.']
          ]),
        licao('No hotel',
          ['room|quarto|🛌', 'reservation|reserva|📒', 'towel|toalha|🧖', 'elevator|elevador|🛗', 'floor|andar|🏢', 'front desk|recepção|🛎️'],
          [
            ['I have a reservation.', 'Eu tenho uma reserva.'],
            ['Is breakfast included?', 'O café da manhã está incluído?', 'O café da manhã está incluso?'],
            ['My room is on the third floor.', 'Meu quarto fica no terceiro andar.', 'O meu quarto é no terceiro andar.'],
            ['We need more towels.', 'Nós precisamos de mais toalhas.'],
            ['The elevator is not working.', 'O elevador não está funcionando.'],
            ['Please ask at the front desk.', 'Por favor, pergunte na recepção.']
          ]),
        licao('Passeios',
          ['beach|praia|🏖️', 'mountain|montanha|⛰️', 'museum|museu|🏛️', 'trip|viagem|🧭', 'guide|guia|🧑‍🏫', 'picture|foto|📸'],
          [
            ['We are going to the beach.', 'Nós vamos à praia.', 'Nós estamos indo para a praia.'],
            ['Can you take a picture of us?', 'Você pode tirar uma foto nossa?', 'Você pode tirar uma foto de nós?'],
            ['The view from the mountain is amazing.', 'A vista da montanha é incrível.'],
            ['I enjoyed the trip very much.', 'Eu gostei muito da viagem.', 'Eu aproveitei muito a viagem.'],
            ['Our guide speaks Portuguese.', 'Nosso guia fala português.', 'O nosso guia fala português.'],
            ['The museum is free on Sundays.', 'O museu é gratuito aos domingos.', 'O museu é de graça aos domingos.']
          ]),
        licao('Emergências',
          ['help|ajuda|🆘', 'doctor|médico|👨‍⚕️', 'police|polícia|👮', 'medicine|remédio|💊', 'headache|dor de cabeça|🤕', 'fever|febre|🤒'],
          [
            ['I need help.', 'Eu preciso de ajuda.'],
            ['Call a doctor, please.', 'Chame um médico, por favor.'],
            ['I have a headache.', 'Eu estou com dor de cabeça.', 'Eu tenho dor de cabeça.'],
            ['She has a fever.', 'Ela está com febre.', 'Ela tem febre.'],
            ['Where is the nearest pharmacy?', 'Onde fica a farmácia mais próxima?', 'Onde é a farmácia mais próxima?'],
            ['I do not understand.', 'Eu não entendo.', 'Eu não compreendo.']
          ])
      ]
    },
    {
      id: 'u10', nivel: 'A2', cor: 'vermelho', titulo: 'Contar o que aconteceu',
      dicas: [
        'Verbos regulares no passado recebem "ed": work → worked.',
        'Muitos verbos são irregulares: go → went; see → saw; buy → bought.',
        'Na negativa e na pergunta, use "did" com o verbo na forma base: Did you go? I did not go.'
      ],
      licoes: [
        licao('Verbos regulares',
          ['worked|trabalhou|💼', 'studied|estudou|📚', 'played|jogou|🎮', 'visited|visitou|🏡', 'called|ligou|📞', 'arrived|chegou|🛬'],
          [
            ['I worked a lot yesterday.', 'Eu trabalhei muito ontem.', 'Ontem eu trabalhei muito.'],
            ['She studied all night.', 'Ela estudou a noite toda.', 'Ela estudou a noite inteira.'],
            ['We visited our grandparents.', 'Nós visitamos nossos avós.', 'Nós visitamos os nossos avós.'],
            ['He called me last night.', 'Ele me ligou ontem à noite.'],
            ['They arrived early.', 'Eles chegaram cedo.', 'Elas chegaram cedo.'],
            ['Did you watch the game?', 'Você assistiu ao jogo?', 'Você assistiu o jogo?']
          ]),
        licao('Verbos irregulares',
          ['went|foi (ir)|🚶', 'saw|viu|👀', 'ate|comeu|🍽️', 'bought|comprou|🛍️', 'made|fez|🛠️', 'said|disse|💬'],
          [
            ['I went to the beach.', 'Eu fui à praia.', 'Eu fui para a praia.'],
            ['We saw a great movie.', 'Nós vimos um ótimo filme.', 'Nós vimos um filme ótimo.'],
            ['He ate the whole pizza.', 'Ele comeu a pizza inteira.', 'Ele comeu a pizza toda.'],
            ['She bought a new car.', 'Ela comprou um carro novo.'],
            ['My mother made a cake.', 'Minha mãe fez um bolo.', 'A minha mãe fez um bolo.'],
            ['What did he say?', 'O que ele disse?']
          ]),
        licao('Ser e estar no passado',
          ['was|estava|🕰️', 'were|estavam|👥', 'born|nascido|👶', 'before|antes|⏪', 'after|depois|⏩', 'ago|atrás|🔙'],
          [
            ['I was at home.', 'Eu estava em casa.'],
            ['Where were you?', 'Onde você estava?'],
            ['I was born in Brazil.', 'Eu nasci no Brasil.'],
            ['We met two years ago.', 'Nós nos conhecemos há dois anos.', 'Nós nos conhecemos dois anos atrás.'],
            ['The party was fun.', 'A festa foi divertida.'],
            ['They were not ready.', 'Eles não estavam prontos.', 'Elas não estavam prontas.']
          ]),
        licao('Histórias',
          ['suddenly|de repente|⚡', 'finally|finalmente|🏁', 'then|então|➡️', 'because|porque|❓', 'but|mas|↔️', 'while|enquanto|⏳'],
          [
            ['Suddenly, the lights went out.', 'De repente, as luzes se apagaram.', 'De repente, as luzes apagaram.'],
            ['We finally found the key.', 'Nós finalmente encontramos a chave.', 'Nós finalmente achamos a chave.'],
            ['I stayed home because it was raining.', 'Eu fiquei em casa porque estava chovendo.'],
            ['He tried, but he could not.', 'Ele tentou, mas não conseguiu.', 'Ele tentou, mas ele não conseguiu.'],
            ['She read while I cooked.', 'Ela leu enquanto eu cozinhava.', 'Ela lia enquanto eu cozinhava.'],
            ['Then we went to bed.', 'Então nós fomos dormir.', 'Depois nós fomos para a cama.', 'Então fomos para a cama.']
          ])
      ]
    },
    {
      id: 'u11', nivel: 'B1', cor: 'verde', titulo: 'Planejar o futuro e relatar experiências',
      dicas: [
        '"Will" indica decisões, promessas e previsões: I will call you.',
        'O "present perfect" (have + particípio) relata experiências sem data definida: I have been to Paris.',
        'Em condições reais: If + presente, will + verbo. If it rains, I will stay.'
      ],
      licoes: [
        licao('Futuro',
          ['will|indicador de futuro|🔮', 'soon|em breve|🔜', 'plan|plano|📝', 'goal|meta|🎯', 'dream|sonho|💭', 'to hope|esperar (ter esperança)|🤞'],
          [
            ['I will call you tomorrow.', 'Eu vou ligar para você amanhã.', 'Eu ligarei para você amanhã.'],
            ['She is going to study abroad.', 'Ela vai estudar no exterior.', 'Ela vai estudar fora.'],
            ['We will see you soon.', 'Nós veremos você em breve.', 'Nós vamos ver você em breve.'],
            ['My goal is to speak English well.', 'Minha meta é falar inglês bem.', 'A minha meta é falar bem inglês.', 'Meu objetivo é falar inglês bem.'],
            ['I hope you have a great day.', 'Eu espero que você tenha um ótimo dia.'],
            ['What are your plans?', 'Quais são os seus planos?', 'Quais são seus planos?']
          ]),
        licao('Experiências',
          ['ever|alguma vez|❔', 'already|já|☑️', 'yet|ainda|⏳', 'since|desde|📌', 'abroad|no exterior|🌍', 'several times|várias vezes|🔁'],
          [
            ['Have you ever been to London?', 'Você já esteve em Londres?', 'Você alguma vez esteve em Londres?'],
            ['I have already finished.', 'Eu já terminei.'],
            ['She has not arrived yet.', 'Ela ainda não chegou.'],
            ['I have lived here since 2020.', 'Eu moro aqui desde 2020.'],
            ['We have seen this movie several times.', 'Nós já vimos este filme várias vezes.', 'Nós vimos esse filme várias vezes.', 'Nós vimos este filme várias vezes.'],
            ['He has never eaten sushi.', 'Ele nunca comeu sushi.']
          ]),
        licao('Condições',
          ['if|se|🔀', 'unless|a menos que|⛔', 'chance|chance|🍀', 'decision|decisão|⚖️', 'advice|conselho|🧠', 'should|deveria|☝️'],
          [
            ['If it rains, I will stay home.', 'Se chover, eu vou ficar em casa.', 'Se chover, eu ficarei em casa.'],
            ['You should rest.', 'Você deveria descansar.', 'Você devia descansar.'],
            ['If I have time, I will help you.', 'Se eu tiver tempo, vou ajudar você.', 'Se eu tiver tempo, eu ajudarei você.'],
            ['Can you give me some advice?', 'Você pode me dar um conselho?', 'Você pode me dar alguns conselhos?'],
            ['It was a difficult decision.', 'Foi uma decisão difícil.'],
            ['We will be late unless we run.', 'Nós vamos nos atrasar a menos que corramos.', 'Chegaremos atrasados a menos que corramos.']
          ]),
        licao('Opiniões',
          ['I think|eu acho|💡', 'I agree|eu concordo|🤝', 'true|verdade|✔️', 'wrong|errado|✖️', 'better|melhor|📈', 'worse|pior|📉'],
          [
            ['I think you are right.', 'Eu acho que você está certo.', 'Eu penso que você tem razão.', 'Eu acho que você tem razão.'],
            ['I agree with you.', 'Eu concordo com você.'],
            ['I do not agree.', 'Eu não concordo.'],
            ['This option is better than that one.', 'Esta opção é melhor do que aquela.', 'Essa opção é melhor que aquela.', 'Esta opção é melhor que aquela.'],
            ['In my opinion, it is true.', 'Na minha opinião, é verdade.'],
            ['It could be worse.', 'Poderia ser pior.', 'Podia ser pior.']
          ])
      ]
    },
    {
      id: 'u12', nivel: 'B1', cor: 'azul', titulo: 'Trabalhar com negócios e investimentos',
      dicas: [
        '"Stock" ou "share" designam ações; "bond", títulos de renda fixa.',
        '"Yield" é o rendimento de um investimento em relação ao seu preço.',
        'Em reuniões, "Let us get started" é uma forma usual de iniciar.'
      ],
      licoes: [
        licao('Escritório',
          ['meeting|reunião|👥', 'boss|chefe|🧑‍💼', 'coworker|colega de trabalho|🤝', 'deadline|prazo|⏰', 'report|relatório|📊', 'schedule|agenda|🗓️'],
          [
            ['The meeting starts in ten minutes.', 'A reunião começa em dez minutos.'],
            ['I will send you the report.', 'Eu vou enviar o relatório para você.', 'Eu enviarei o relatório para você.', 'Eu vou lhe enviar o relatório.'],
            ['The deadline is next Friday.', 'O prazo é na próxima sexta-feira.', 'O prazo é sexta-feira que vem.'],
            ['Let me check my schedule.', 'Deixe-me verificar minha agenda.', 'Deixe-me conferir a minha agenda.'],
            ['My boss approved the project.', 'Meu chefe aprovou o projeto.', 'O meu chefe aprovou o projeto.'],
            ['Let us get started.', 'Vamos começar.']
          ]),
        licao('Investimentos',
          ['investment|investimento|💰', 'stock|ação|📈', 'bond|título de renda fixa|📜', 'fund|fundo|🏦', 'dividend|dividendo|🪙', 'portfolio|carteira de investimentos|💼'],
          [
            ['This fund pays monthly dividends.', 'Este fundo paga dividendos mensais.', 'Esse fundo paga dividendos mensais.'],
            ['I want to review your portfolio.', 'Eu quero revisar a sua carteira.', 'Eu quero revisar sua carteira.', 'Eu quero analisar a sua carteira.'],
            ['Stocks can be volatile.', 'Ações podem ser voláteis.', 'As ações podem ser voláteis.'],
            ['Bonds are usually less risky.', 'Títulos geralmente são menos arriscados.', 'Os títulos costumam ser menos arriscados.'],
            ['It is a long-term investment.', 'É um investimento de longo prazo.'],
            ['We recommend diversification.', 'Nós recomendamos diversificação.', 'Nós recomendamos a diversificação.']
          ]),
        licao('Mercado',
          ['interest rate|taxa de juros|💹', 'income|renda|💵', 'yield|rendimento|🌾', 'risk|risco|⚠️', 'growth|crescimento|🌱', 'real estate|imóveis|🏢'],
          [
            ['The interest rate went up.', 'A taxa de juros subiu.'],
            ['Inflation is going down.', 'A inflação está caindo.', 'A inflação está diminuindo.'],
            ['What is your risk profile?', 'Qual é o seu perfil de risco?', 'Qual é seu perfil de risco?'],
            ['Real estate funds generate income.', 'Fundos imobiliários geram renda.', 'Os fundos imobiliários geram renda.'],
            ['The company reported strong growth.', 'A empresa divulgou um forte crescimento.', 'A empresa relatou um forte crescimento.'],
            ['The yield is attractive.', 'O rendimento é atrativo.', 'O rendimento é atraente.']
          ]),
        licao('Atendimento ao cliente',
          ['client|cliente|🧑‍💼', 'advisor|assessor|🧭', 'to recommend|recomendar|👍', 'to schedule|agendar|📅', 'fee|taxa|🏷️', 'agreement|acordo|📝'],
          [
            ['How can I help you?', 'Como posso ajudar você?', 'Como eu posso ajudar?', 'Como posso ajudar?'],
            ['I am an investment advisor.', 'Eu sou assessor de investimentos.', 'Eu sou um assessor de investimentos.', 'Eu sou assessora de investimentos.'],
            ['Can we schedule a call?', 'Podemos agendar uma ligação?', 'Nós podemos marcar uma ligação?', 'Podemos marcar uma ligação?'],
            ['There is no management fee.', 'Não há taxa de administração.', 'Não existe taxa de administração.'],
            ['I look forward to hearing from you.', 'Aguardo o seu retorno.', 'Aguardo seu retorno.'],
            ['Thank you for your time.', 'Obrigado pelo seu tempo.', 'Obrigada pelo seu tempo.']
          ])
      ]
    }
  ];
})();
