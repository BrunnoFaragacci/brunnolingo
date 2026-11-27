/* Temas de interesse. Mesmo formato do curso geral (ver js/curso.js). */
(function () {
  'use strict';

  function licao(titulo, palavras, frases) {
    return { titulo: titulo, palavras: palavras, frases: frases };
  }

  const pokemon = [
    {
      id: 'p1', nivel: 'A1', cor: 'vermelho', titulo: 'Começar a jornada',
      dicas: [
        'Em inglês, o plural de "Pokémon" é igual ao singular: one Pokémon, two Pokémon.',
        '"I want to be..." expressa o que se deseja ser: I want to be a trainer.',
        '"Let\'s" convida para fazer algo em conjunto: Let\'s go!'
      ],
      licoes: [
        licao('Treinadores',
          ['trainer|treinador|🧢', 'journey|jornada|🥾', 'town|cidade pequena|🏘️', 'backpack|mochila|🎒', 'professor|professor|👨‍🔬', 'adventure|aventura|🗺️'],
          [
            ['I am a Pokémon trainer.', 'Eu sou um treinador Pokémon.', 'Eu sou treinador Pokémon.', 'Eu sou uma treinadora Pokémon.'],
            ['My journey starts today.', 'Minha jornada começa hoje.', 'A minha jornada começa hoje.'],
            ['Ash is from Pallet Town.', 'Ash é da cidade de Pallet.', 'O Ash é da cidade de Pallet.'],
            ['Professor Oak studies Pokémon.', 'O professor Carvalho estuda Pokémon.', 'Professor Carvalho estuda Pokémon.'],
            ['I have a map in my backpack.', 'Eu tenho um mapa na minha mochila.', 'Eu tenho um mapa em minha mochila.'],
            ['I want to be a great trainer.', 'Eu quero ser um grande treinador.', 'Eu quero ser um ótimo treinador.', 'Eu quero ser uma grande treinadora.']
          ]),
        licao('Parceiros iniciais',
          ['grass|planta|🌿', 'fire|fogo|🔥', 'water|água|💧', 'tail|cauda|🦎', 'shell|casco|🐢', 'partner|parceiro|🤝'],
          [
            ['Charmander is a fire Pokémon.', 'Charmander é um Pokémon de fogo.', 'O Charmander é um Pokémon de fogo.'],
            ['Squirtle has a hard shell.', 'Squirtle tem um casco duro.', 'O Squirtle tem um casco duro.'],
            ['Bulbasaur is a grass Pokémon.', 'Bulbasaur é um Pokémon de planta.', 'O Bulbasaur é um Pokémon do tipo planta.'],
            ['There is a flame on his tail.', 'Há uma chama na cauda dele.', 'Tem uma chama na cauda dele.'],
            ['Which partner do you choose?', 'Qual parceiro você escolhe?'],
            ['My partner likes water.', 'Meu parceiro gosta de água.', 'O meu parceiro gosta de água.']
          ]),
        licao('Capturar',
          ['to catch|capturar|🥅', 'ball|bola|🔴', 'wild|selvagem|🐾', 'to throw|arremessar|🤾', 'to choose|escolher|👉', 'to escape|fugir|💨'],
          [
            ['A wild Pokémon appeared!', 'Um Pokémon selvagem apareceu!'],
            ['I want to catch Pikachu.', 'Eu quero capturar o Pikachu.', 'Eu quero capturar Pikachu.'],
            ['Throw the ball now.', 'Arremesse a bola agora.', 'Jogue a bola agora.'],
            ['The Pokémon escaped from the ball.', 'O Pokémon fugiu da bola.', 'O Pokémon escapou da bola.'],
            ['I choose you!', 'Eu escolho você!'],
            ['Do you have any balls left?', 'Você ainda tem alguma bola?', 'Sobrou alguma bola com você?']
          ]),
        licao('Na Pokédex',
          ['to search|pesquisar|🔍', 'height|altura|📏', 'weight|peso|⚖️', 'number|número|🔢', 'information|informação|ℹ️', 'to learn|aprender|🎓'],
          [
            ['Let me search the Pokédex.', 'Deixe-me pesquisar na Pokédex.', 'Deixe-me consultar a Pokédex.'],
            ['What is its height?', 'Qual é a altura dele?', 'Qual é a sua altura?'],
            ['Snorlax has a lot of weight.', 'Snorlax pesa muito.', 'O Snorlax pesa muito.', 'O Snorlax tem muito peso.'],
            ['Pikachu is number twenty-five.', 'Pikachu é o número vinte e cinco.', 'O Pikachu é o número vinte e cinco.'],
            ['I need more information.', 'Eu preciso de mais informações.', 'Eu preciso de mais informação.'],
            ['We learn something new every day.', 'Nós aprendemos algo novo todos os dias.', 'Nós aprendemos algo novo todo dia.']
          ])
      ]
    },
    {
      id: 'p2', nivel: 'A1', cor: 'azul', titulo: 'Conhecer tipos e habilidades',
      dicas: [
        '"Can" indica habilidade e não recebe "s": Charizard can fly.',
        'Para dizer o tipo, use "-type": an electric-type Pokémon.',
        'O comparativo de adjetivos curtos recebe "er": strong → stronger.'
      ],
      licoes: [
        licao('Tipos',
          ['electric|elétrico|⚡', 'ice|gelo|🧊', 'rock|pedra|🪨', 'ghost|fantasma|👻', 'dragon|dragão|🐉', 'poison|veneno|☠️'],
          [
            ['Pikachu is an electric Pokémon.', 'Pikachu é um Pokémon elétrico.', 'O Pikachu é um Pokémon elétrico.'],
            ['Gengar is a ghost.', 'Gengar é um fantasma.', 'O Gengar é um fantasma.'],
            ['Onix is made of rock.', 'Onix é feito de pedra.', 'O Onix é feito de pedra.'],
            ['Be careful with the poison.', 'Cuidado com o veneno.', 'Tome cuidado com o veneno.'],
            ['Dragonite is a friendly dragon.', 'Dragonite é um dragão amigável.', 'O Dragonite é um dragão amigável.'],
            ['Fire melts ice.', 'O fogo derrete o gelo.', 'Fogo derrete gelo.']
          ]),
        licao('Corpo',
          ['wing|asa|🪽', 'claw|garra|🦀', 'ear|orelha|👂', 'horn|chifre|🦏', 'tooth|dente|🦷', 'eye|olho|👁️'],
          [
            ['Charizard has big wings.', 'Charizard tem asas grandes.', 'O Charizard tem asas grandes.'],
            ['Pikachu has long ears.', 'Pikachu tem orelhas longas.', 'O Pikachu tem orelhas compridas.', 'O Pikachu tem orelhas longas.'],
            ['Its claws are sharp.', 'As garras dele são afiadas.', 'Suas garras são afiadas.'],
            ['Rhyhorn has a horn.', 'Rhyhorn tem um chifre.', 'O Rhyhorn tem um chifre.'],
            ['Jigglypuff has large eyes.', 'Jigglypuff tem olhos grandes.', 'A Jigglypuff tem olhos grandes.'],
            ['That tooth is very strong.', 'Aquele dente é muito forte.', 'Esse dente é muito forte.']
          ]),
        licao('Habilidades',
          ['to fly|voar|🕊️', 'to dig|cavar|⛏️', 'to jump|pular|🦘', 'to sing|cantar|🎤', 'power|poder|💪', 'speed|velocidade|🏎️'],
          [
            ['Charizard can fly very high.', 'Charizard consegue voar muito alto.', 'O Charizard pode voar muito alto.', 'O Charizard voa muito alto.'],
            ['Diglett likes to dig.', 'Diglett gosta de cavar.', 'O Diglett gosta de cavar.'],
            ['Jigglypuff can sing a song.', 'Jigglypuff sabe cantar uma música.', 'A Jigglypuff consegue cantar uma canção.', 'A Jigglypuff sabe cantar uma música.'],
            ['Can your Pokémon jump?', 'O seu Pokémon consegue pular?', 'Seu Pokémon sabe pular?', 'O seu Pokémon pode pular?'],
            ['This power is incredible.', 'Este poder é incrível.', 'Esse poder é incrível.'],
            ['Speed is very important.', 'Velocidade é muito importante.', 'A velocidade é muito importante.']
          ]),
        licao('Evolução',
          ['egg|ovo|🥚', 'to hatch|chocar|🐣', 'to evolve|evoluir|🦋', 'to grow|crescer|🌱', 'stronger|mais forte|🏋️', 'stone|pedra evolutiva|💎'],
          [
            ['The egg is going to hatch.', 'O ovo vai chocar.', 'O ovo está prestes a chocar.'],
            ['Magikarp evolves into Gyarados.', 'Magikarp evolui para Gyarados.', 'O Magikarp evolui para Gyarados.'],
            ['Eevee can evolve in many ways.', 'Eevee pode evoluir de muitas formas.', 'O Eevee pode evoluir de várias maneiras.', 'O Eevee pode evoluir de muitas maneiras.'],
            ['My Pokémon is stronger now.', 'Meu Pokémon está mais forte agora.', 'O meu Pokémon está mais forte agora.'],
            ['They grow very fast.', 'Eles crescem muito rápido.', 'Elas crescem muito rápido.'],
            ['Pikachu needs a thunder stone.', 'Pikachu precisa de uma pedra do trovão.', 'O Pikachu precisa de uma pedra do trovão.']
          ])
      ]
    },
    {
      id: 'p3', nivel: 'A2', cor: 'roxo', titulo: 'Enfrentar batalhas',
      dicas: [
        '"Against" significa contra: effective against fire.',
        'O passado de "win" é "won"; o de "lose" é "lost".',
        '"Must" indica obrigação: You must rest.'
      ],
      licoes: [
        licao('Ataques',
          ['attack|ataque|⚔️', 'defense|defesa|🛡️', 'move|golpe|🥊', 'damage|dano|💥', 'thunder|trovão|🌩️', 'to hit|atingir|🎯'],
          [
            ['Use your best move.', 'Use o seu melhor golpe.', 'Use seu melhor golpe.'],
            ['That attack caused a lot of damage.', 'Aquele ataque causou muito dano.', 'Esse ataque causou muito dano.'],
            ['Onix has a high defense.', 'Onix tem uma defesa alta.', 'O Onix tem uma defesa alta.'],
            ['The thunder hit the opponent.', 'O trovão atingiu o adversário.', 'O trovão atingiu o oponente.'],
            ['Your attack did not hit.', 'Seu ataque não acertou.', 'O seu ataque não atingiu.', 'Seu ataque não atingiu.'],
            ['Which move will you use?', 'Qual golpe você vai usar?', 'Qual golpe você usará?']
          ]),
        licao('Em combate',
          ['to win|vencer|🏆', 'to lose|perder|😞', 'opponent|adversário|🆚', 'turn|vez|🔁', 'weak|fraco|🪫', 'effective|eficaz|✅'],
          [
            ['Water is effective against fire.', 'Água é eficaz contra fogo.', 'A água é eficaz contra o fogo.'],
            ['It is your turn.', 'É a sua vez.', 'É sua vez.'],
            ['My opponent is very good.', 'Meu adversário é muito bom.', 'O meu oponente é muito bom.', 'Meu oponente é muito bom.'],
            ['We are going to win this battle.', 'Nós vamos vencer esta batalha.', 'Nós vamos ganhar essa batalha.', 'Nós vamos vencer essa batalha.'],
            ['I do not want to lose.', 'Eu não quero perder.'],
            ['Rock is weak against water.', 'Pedra é fraca contra água.', 'A pedra é fraca contra a água.']
          ]),
        licao('Cuidados',
          ['to heal|curar|❤️‍🩹', 'potion|poção|🧪', 'to rest|descansar|🛌', 'tired|cansado|😴', 'healthy|saudável|🍏', 'nurse|enfermeira|👩‍⚕️'],
          [
            ['The nurse can heal your Pokémon.', 'A enfermeira pode curar o seu Pokémon.', 'A enfermeira consegue curar seu Pokémon.', 'A enfermeira pode curar seu Pokémon.'],
            ['Give him a potion.', 'Dê uma poção para ele.', 'Dê a ele uma poção.'],
            ['My Pokémon is tired.', 'Meu Pokémon está cansado.', 'O meu Pokémon está cansado.'],
            ['You should rest before the next battle.', 'Você deveria descansar antes da próxima batalha.', 'Você devia descansar antes da próxima batalha.'],
            ['Now they are healthy again.', 'Agora eles estão saudáveis novamente.', 'Agora eles estão saudáveis de novo.'],
            ['I bought two potions yesterday.', 'Eu comprei duas poções ontem.', 'Ontem eu comprei duas poções.']
          ]),
        licao('Ginásios',
          ['gym|ginásio|🏟️', 'leader|líder|🧑‍✈️', 'badge|insígnia|🏅', 'champion|campeão|👑', 'challenge|desafio|🧗', 'victory|vitória|🎉'],
          [
            ['The gym leader is waiting for you.', 'O líder do ginásio está esperando por você.', 'O líder do ginásio está esperando você.'],
            ['I won my first badge.', 'Eu ganhei minha primeira insígnia.', 'Eu conquistei a minha primeira insígnia.', 'Eu ganhei a minha primeira insígnia.'],
            ['Do you accept my challenge?', 'Você aceita o meu desafio?', 'Você aceita meu desafio?'],
            ['She wants to be the champion.', 'Ela quer ser a campeã.', 'Ela quer ser campeã.'],
            ['This victory is for my team.', 'Esta vitória é para a minha equipe.', 'Essa vitória é para o meu time.', 'Esta vitória é para o meu time.'],
            ['You must collect eight badges.', 'Você precisa juntar oito insígnias.', 'Você deve coletar oito insígnias.', 'Você precisa coletar oito insígnias.']
          ])
      ]
    },
    {
      id: 'p4', nivel: 'A2', cor: 'verde', titulo: 'Explorar a região',
      dicas: [
        '"Through" indica atravessar um lugar: through the forest.',
        '"Together" significa juntos e costuma vir no fim da frase.',
        '"Have you ever...?" pergunta sobre experiências: Have you ever seen a rare Pokémon?'
      ],
      licoes: [
        licao('Lugares',
          ['forest|floresta|🌲', 'cave|caverna|🕳️', 'lake|lago|🏞️', 'route|rota|🛤️', 'volcano|vulcão|🌋', 'island|ilha|🏝️'],
          [
            ['We walked through the forest.', 'Nós caminhamos pela floresta.', 'Nós andamos pela floresta.'],
            ['There are many Pokémon in the cave.', 'Há muitos Pokémon na caverna.', 'Existem muitos Pokémon na caverna.', 'Tem muitos Pokémon na caverna.'],
            ['This route is dangerous.', 'Esta rota é perigosa.', 'Essa rota é perigosa.'],
            ['The island has a volcano.', 'A ilha tem um vulcão.'],
            ['Magikarp lives in this lake.', 'Magikarp vive neste lago.', 'O Magikarp mora neste lago.', 'O Magikarp vive nesse lago.'],
            ['Where does this route go?', 'Para onde vai esta rota?', 'Aonde leva essa rota?', 'Para onde essa rota vai?']
          ]),
        licao('Amizade',
          ['together|juntos|👫', 'to trust|confiar|🫱', 'to protect|proteger|🛡️', 'bond|vínculo|🔗', 'to feed|alimentar|🍖', 'to take care|cuidar|🤲'],
          [
            ['We always travel together.', 'Nós sempre viajamos juntos.', 'Nós sempre viajamos juntas.'],
            ['I trust my Pokémon.', 'Eu confio no meu Pokémon.', 'Eu confio em meu Pokémon.'],
            ['Pikachu protects his friends.', 'Pikachu protege seus amigos.', 'O Pikachu protege os amigos dele.', 'O Pikachu protege os seus amigos.'],
            ['Their bond is very strong.', 'O vínculo deles é muito forte.'],
            ['Remember to feed them.', 'Lembre-se de alimentá-los.', 'Lembre-se de alimentar eles.'],
            ['You have to take care of your team.', 'Você precisa cuidar da sua equipe.', 'Você tem que cuidar do seu time.', 'Você precisa cuidar do seu time.']
          ]),
        licao('Trocas',
          ['to trade|trocar|🔄', 'rare|raro|✨', 'collection|coleção|📚', 'shiny|brilhante|🌟', 'to find|encontrar|🔎', 'card|carta|🃏'],
          [
            ['Do you want to trade cards?', 'Você quer trocar cartas?'],
            ['This card is very rare.', 'Esta carta é muito rara.', 'Essa carta é muito rara.'],
            ['My collection is growing.', 'Minha coleção está crescendo.', 'A minha coleção está crescendo.'],
            ['He found a shiny Pokémon.', 'Ele encontrou um Pokémon brilhante.', 'Ele achou um Pokémon brilhante.'],
            ['Have you ever seen a rare Pokémon?', 'Você já viu um Pokémon raro?', 'Você alguma vez viu um Pokémon raro?'],
            ['I cannot find my favorite card.', 'Eu não consigo encontrar minha carta favorita.', 'Eu não consigo achar a minha carta favorita.', 'Eu não consigo encontrar a minha carta favorita.']
          ]),
        licao('A Liga',
          ['league|liga|🏛️', 'tournament|torneio|🎪', 'trophy|troféu|🏆', 'to train|treinar|🏃', 'crowd|multidão|👥', 'dream|sonho|💭'],
          [
            ['The tournament begins tomorrow.', 'O torneio começa amanhã.'],
            ['We trained hard for the league.', 'Nós treinamos duro para a liga.', 'Nós treinamos muito para a liga.'],
            ['The crowd is very excited.', 'A multidão está muito animada.', 'A multidão está muito empolgada.'],
            ['I will bring the trophy home.', 'Eu vou levar o troféu para casa.', 'Eu levarei o troféu para casa.'],
            ['My dream is to win the league.', 'Meu sonho é vencer a liga.', 'O meu sonho é ganhar a liga.', 'Meu sonho é ganhar a liga.'],
            ['Never give up on your dream.', 'Nunca desista do seu sonho.']
          ])
      ]
    }
  ];

  const investimentos = [
    {
      id: 'i1', nivel: 'A2', cor: 'verde', titulo: 'Organizar o dinheiro',
      dicas: [
        '"Save" significa poupar; "invest", investir; "spend", gastar.',
        '"Money" é incontável: how much money, nunca "how many money".',
        '"Interest" significa juros; "interested" significa interessado.'
      ],
      licoes: [
        licao('Orçamento',
          ['money|dinheiro|💵', 'to save|poupar|🐖', 'to spend|gastar|🛍️', 'budget|orçamento|🧮', 'salary|salário|💼', 'debt|dívida|⛓️'],
          [
            ['I save money every month.', 'Eu poupo dinheiro todo mês.', 'Eu guardo dinheiro todos os meses.', 'Eu poupo dinheiro todos os meses.'],
            ['Do not spend more than you earn.', 'Não gaste mais do que você ganha.'],
            ['We need a family budget.', 'Nós precisamos de um orçamento familiar.'],
            ['My salary arrives on Friday.', 'Meu salário cai na sexta-feira.', 'O meu salário chega na sexta-feira.', 'Meu salário chega na sexta-feira.'],
            ['She paid all her debts.', 'Ela pagou todas as dívidas dela.', 'Ela pagou todas as suas dívidas.'],
            ['How much money do you need?', 'De quanto dinheiro você precisa?', 'Quanto dinheiro você precisa?']
          ]),
        licao('Banco e juros',
          ['interest|juros|💹', 'compound interest|juros compostos|📈', 'loan|empréstimo|🤝', 'bank|banco|🏦', 'account|conta|📒', 'deposit|depósito|📥'],
          [
            ['I opened a new account.', 'Eu abri uma conta nova.', 'Eu abri uma nova conta.'],
            ['Compound interest is powerful.', 'Os juros compostos são poderosos.', 'Juros compostos são poderosos.'],
            ['The bank offered me a loan.', 'O banco me ofereceu um empréstimo.', 'O banco ofereceu-me um empréstimo.'],
            ['The interest on this loan is high.', 'Os juros deste empréstimo são altos.', 'Os juros desse empréstimo são altos.'],
            ['I made a deposit this morning.', 'Eu fiz um depósito hoje de manhã.', 'Eu fiz um depósito esta manhã.'],
            ['Time helps your money grow.', 'O tempo ajuda o seu dinheiro a crescer.', 'O tempo ajuda seu dinheiro a crescer.']
          ]),
        licao('Perfil do investidor',
          ['risk|risco|⚠️', 'profile|perfil|🪪', 'conservative|conservador|🐢', 'moderate|moderado|⚖️', 'aggressive|arrojado|🚀', 'goal|objetivo|🎯'],
          [
            ['What is your investor profile?', 'Qual é o seu perfil de investidor?', 'Qual é seu perfil de investidor?'],
            ['I am a conservative investor.', 'Eu sou um investidor conservador.', 'Eu sou uma investidora conservadora.', 'Eu sou investidor conservador.'],
            ['Her profile is moderate.', 'O perfil dela é moderado.'],
            ['Every investment has some risk.', 'Todo investimento tem algum risco.'],
            ['What are your financial goals?', 'Quais são os seus objetivos financeiros?', 'Quais são seus objetivos financeiros?'],
            ['Aggressive investors accept more risk.', 'Investidores arrojados aceitam mais risco.', 'Os investidores arrojados aceitam mais risco.']
          ]),
        licao('Reserva de emergência',
          ['emergency fund|reserva de emergência|🧯', 'liquidity|liquidez|💧', 'safety|segurança|🔒', 'to withdraw|resgatar|📤', 'expense|despesa|🧾', 'monthly|mensal|📅'],
          [
            ['Build your emergency fund first.', 'Monte primeiro a sua reserva de emergência.', 'Primeiro monte sua reserva de emergência.', 'Monte a sua reserva de emergência primeiro.'],
            ['This product has daily liquidity.', 'Este produto tem liquidez diária.', 'Esse produto tem liquidez diária.'],
            ['You can withdraw the money at any time.', 'Você pode resgatar o dinheiro a qualquer momento.', 'Você pode sacar o dinheiro a qualquer momento.'],
            ['My monthly expenses are under control.', 'Minhas despesas mensais estão sob controle.', 'As minhas despesas mensais estão sob controle.'],
            ['Safety comes before returns.', 'A segurança vem antes da rentabilidade.', 'Segurança vem antes de rentabilidade.', 'A segurança vem antes dos retornos.'],
            ['How many months of expenses do you have?', 'Quantos meses de despesas você tem?']
          ])
      ]
    },
    {
      id: 'i2', nivel: 'B1', cor: 'azul', titulo: 'Entender a renda fixa',
      dicas: [
        '"Fixed income" é a renda fixa; "equities", a renda variável.',
        '"Maturity" é o vencimento de um título; "to mature" significa vencer.',
        '"Yield" é o rendimento; "rate" é a taxa.'
      ],
      licoes: [
        licao('Títulos',
          ['bond|título|📜', 'government bond|título público|🏛️', 'maturity|vencimento|📆', 'issuer|emissor|🏭', 'coupon|cupom|🎟️', 'face value|valor de face|💰'],
          [
            ['This bond matures in five years.', 'Este título vence em cinco anos.', 'Esse título vence em cinco anos.'],
            ['Government bonds are considered safe.', 'Títulos públicos são considerados seguros.', 'Os títulos públicos são considerados seguros.'],
            ['Who is the issuer of this bond?', 'Quem é o emissor deste título?', 'Quem é o emissor desse título?'],
            ['The coupon is paid twice a year.', 'O cupom é pago duas vezes por ano.', 'O cupom é pago duas vezes ao ano.'],
            ['What is the maturity date?', 'Qual é a data de vencimento?'],
            ['You receive the face value at maturity.', 'Você recebe o valor de face no vencimento.']
          ]),
        licao('Taxas e inflação',
          ['interest rate|taxa de juros|📊', 'inflation|inflação|🎈', 'index|índice|📇', 'central bank|banco central|🏦', 'fixed rate|taxa prefixada|📌', 'floating rate|taxa pós-fixada|🌊'],
          [
            ['The central bank raised the interest rate.', 'O banco central elevou a taxa de juros.', 'O banco central aumentou a taxa de juros.'],
            ['Inflation reduces your purchasing power.', 'A inflação reduz o seu poder de compra.', 'A inflação reduz seu poder de compra.'],
            ['This bond follows an inflation index.', 'Este título acompanha um índice de inflação.', 'Esse título segue um índice de inflação.', 'Este título segue um índice de inflação.'],
            ['I prefer a fixed rate.', 'Eu prefiro uma taxa prefixada.'],
            ['A floating rate changes over time.', 'Uma taxa pós-fixada muda ao longo do tempo.', 'Uma taxa pós-fixada varia ao longo do tempo.'],
            ['Interest rates are expected to fall.', 'Espera-se que as taxas de juros caiam.', 'A expectativa é que as taxas de juros caiam.']
          ]),
        licao('Impostos e custos',
          ['tax|imposto|🏛️', 'income tax|imposto de renda|🦁', 'net|líquido|🥅', 'gross|bruto|🧱', 'exempt|isento|🆓', 'fee|taxa de serviço|🏷️'],
          [
            ['This investment is exempt from income tax.', 'Este investimento é isento de imposto de renda.', 'Esse investimento é isento de imposto de renda.'],
            ['What is the net return?', 'Qual é o retorno líquido?', 'Qual é a rentabilidade líquida?'],
            ['The gross return looks higher.', 'O retorno bruto parece maior.', 'A rentabilidade bruta parece maior.'],
            ['Taxes affect your results.', 'Os impostos afetam os seus resultados.', 'Impostos afetam seus resultados.', 'Os impostos afetam seus resultados.'],
            ['There is no custody fee.', 'Não há taxa de custódia.', 'Não existe taxa de custódia.'],
            ['You pay less tax after two years.', 'Você paga menos imposto depois de dois anos.', 'Você paga menos imposto após dois anos.']
          ]),
        licao('Crédito',
          ['credit|crédito|💳', 'rating|classificação de risco|⭐', 'default|calote|🚫', 'guarantee|garantia|🛡️', 'to lend|emprestar|🤲', 'borrower|tomador|🙋'],
          [
            ['The company has a good rating.', 'A empresa tem uma boa classificação de risco.', 'A empresa possui uma boa classificação de risco.'],
            ['When you buy a bond, you lend money.', 'Quando você compra um título, você empresta dinheiro.', 'Ao comprar um título, você empresta dinheiro.'],
            ['There is a risk of default.', 'Há risco de calote.', 'Existe um risco de calote.', 'Há um risco de calote.'],
            ['This product has a deposit guarantee.', 'Este produto tem garantia de depósito.', 'Esse produto tem uma garantia de depósito.', 'Este produto tem uma garantia de depósito.'],
            ['Higher risk usually means higher yield.', 'Maior risco geralmente significa maior rendimento.', 'Um risco maior costuma significar um rendimento maior.'],
            ['The borrower paid on time.', 'O tomador pagou em dia.', 'O tomador pagou no prazo.']
          ])
      ]
    },
    {
      id: 'i3', nivel: 'B1', cor: 'laranja', titulo: 'Negociar na bolsa',
      dicas: [
        '"Bull market" é um mercado em alta; "bear market", em baixa.',
        '"To rise" e "to fall" são irregulares: rose, risen; fell, fallen.',
        '"Share" é a unidade de participação em uma empresa.'
      ],
      licoes: [
        licao('Ações',
          ['stock|ação|📈', 'shareholder|acionista|🧑‍💼', 'company|empresa|🏢', 'profit|lucro|💰', 'dividend|dividendo|🪙', 'stock exchange|bolsa de valores|🏛️'],
          [
            ['I bought shares of this company.', 'Eu comprei ações desta empresa.', 'Eu comprei ações dessa empresa.'],
            ['Shareholders receive dividends.', 'Os acionistas recebem dividendos.', 'Acionistas recebem dividendos.'],
            ['The company made a large profit.', 'A empresa teve um grande lucro.', 'A empresa obteve um grande lucro.'],
            ['This stock is listed on the stock exchange.', 'Esta ação é listada na bolsa de valores.', 'Essa ação está listada na bolsa de valores.', 'Esta ação está listada na bolsa de valores.'],
            ['The dividend will be paid next month.', 'O dividendo será pago no próximo mês.', 'O dividendo vai ser pago no mês que vem.'],
            ['Are you a shareholder?', 'Você é um acionista?', 'Você é acionista?']
          ]),
        licao('Negociação',
          ['to buy|comprar|🛒', 'to sell|vender|🤝', 'price|preço|🏷️', 'order|ordem|📝', 'broker|corretora|🏦', 'volume|volume|📶'],
          [
            ['I want to sell my position.', 'Eu quero vender a minha posição.', 'Eu quero vender minha posição.'],
            ['Place a buy order.', 'Envie uma ordem de compra.', 'Coloque uma ordem de compra.'],
            ['The price is too high now.', 'O preço está alto demais agora.', 'O preço está muito alto agora.'],
            ['My broker confirmed the order.', 'Minha corretora confirmou a ordem.', 'A minha corretora confirmou a ordem.'],
            ['The trading volume was low today.', 'O volume de negociação foi baixo hoje.'],
            ['Should we buy or wait?', 'Devemos comprar ou esperar?', 'Nós deveríamos comprar ou esperar?']
          ]),
        licao('Movimentos do mercado',
          ['bull market|mercado em alta|🐂', 'bear market|mercado em baixa|🐻', 'volatility|volatilidade|🎢', 'to rise|subir|⬆️', 'to fall|cair|⬇️', 'crash|queda brusca|💥'],
          [
            ['The market rose three percent.', 'O mercado subiu três por cento.'],
            ['Shares fell after the news.', 'As ações caíram depois da notícia.', 'As ações caíram após as notícias.'],
            ['We are in a bull market.', 'Nós estamos em um mercado em alta.'],
            ['Volatility is part of the game.', 'A volatilidade faz parte do jogo.', 'Volatilidade faz parte do jogo.'],
            ['Stay calm during a bear market.', 'Mantenha a calma durante um mercado em baixa.', 'Fique calmo durante um mercado em baixa.'],
            ['Nobody can predict a crash.', 'Ninguém consegue prever uma queda brusca.', 'Ninguém pode prever uma queda brusca.']
          ]),
        licao('Análise de empresas',
          ['balance sheet|balanço patrimonial|📋', 'revenue|receita|🧾', 'earnings|resultados|📑', 'valuation|avaliação de valor|🔬', 'growth|crescimento|🌱', 'cash flow|fluxo de caixa|🔁'],
          [
            ['The earnings report comes out tomorrow.', 'O relatório de resultados sai amanhã.'],
            ['Revenue increased this quarter.', 'A receita aumentou neste trimestre.', 'A receita cresceu neste trimestre.'],
            ['The balance sheet looks healthy.', 'O balanço patrimonial parece saudável.'],
            ['Cash flow is very important.', 'O fluxo de caixa é muito importante.'],
            ['In my view, the valuation is fair.', 'Na minha visão, a avaliação de valor é justa.', 'Na minha opinião, a avaliação de valor é justa.'],
            ['We expect solid growth next year.', 'Nós esperamos um crescimento sólido no próximo ano.', 'Esperamos um crescimento sólido no ano que vem.']
          ])
      ]
    },
    {
      id: 'i4', nivel: 'B1', cor: 'roxo', titulo: 'Montar a carteira',
      dicas: [
        'No inglês, fundos imobiliários costumam ser chamados de "REITs" ou "real estate funds".',
        '"Currency" é a moeda de um país; "coin" é a moeda física.',
        '"Past performance does not guarantee future results" é um aviso padrão do mercado.'
      ],
      licoes: [
        licao('Fundos imobiliários',
          ['real estate fund|fundo imobiliário|🏙️', 'property|imóvel|🏠', 'rent|aluguel|🔑', 'tenant|inquilino|🧍', 'vacancy|vacância|🚪', 'distribution|distribuição de rendimentos|🪙'],
          [
            ['This fund owns several properties.', 'Este fundo possui vários imóveis.', 'Esse fundo tem vários imóveis.', 'Este fundo tem vários imóveis.'],
            ['The tenant pays the rent every month.', 'O inquilino paga o aluguel todo mês.', 'O inquilino paga o aluguel todos os meses.'],
            ['Vacancy decreased last quarter.', 'A vacância diminuiu no último trimestre.', 'A vacância caiu no trimestre passado.'],
            ['The monthly distribution was stable.', 'A distribuição de rendimentos mensal foi estável.'],
            ['Real estate funds trade on the exchange.', 'Fundos imobiliários são negociados na bolsa.', 'Os fundos imobiliários são negociados na bolsa.'],
            ['Where are the properties located?', 'Onde os imóveis estão localizados?', 'Onde ficam os imóveis?']
          ]),
        licao('Diversificação',
          ['portfolio|carteira|💼', 'diversification|diversificação|🧺', 'asset|ativo|🧱', 'allocation|alocação|🥧', 'to rebalance|rebalancear|⚖️', 'return|retorno|🔙'],
          [
            ['Do not put all your eggs in one basket.', 'Não coloque todos os ovos na mesma cesta.', 'Não coloque todos os seus ovos em uma só cesta.'],
            ['Diversification reduces risk.', 'A diversificação reduz o risco.', 'Diversificação reduz risco.'],
            ['We should rebalance your portfolio.', 'Devemos rebalancear a sua carteira.', 'Nós deveríamos rebalancear sua carteira.', 'Devemos rebalancear sua carteira.'],
            ['What is your asset allocation?', 'Qual é a sua alocação de ativos?', 'Qual é sua alocação de ativos?'],
            ['Past returns do not guarantee future returns.', 'Retornos passados não garantem retornos futuros.', 'Os retornos passados não garantem retornos futuros.'],
            ['This asset has a good return.', 'Este ativo tem um bom retorno.', 'Esse ativo tem um bom retorno.']
          ]),
        licao('Reunião com o cliente',
          ['client|cliente|🧑‍💼', 'advisor|assessor|🧭', 'to recommend|recomendar|👍', 'to review|revisar|🔍', 'proposal|proposta|📄', 'follow-up|acompanhamento|📞'],
          [
            ['I would like to review your goals.', 'Eu gostaria de revisar os seus objetivos.', 'Eu gostaria de revisar seus objetivos.'],
            ['My advisor recommended this fund.', 'Meu assessor recomendou este fundo.', 'O meu assessor recomendou esse fundo.', 'Minha assessora recomendou este fundo.'],
            ['Here is our proposal.', 'Aqui está a nossa proposta.', 'Aqui está nossa proposta.'],
            ['Let us schedule a follow-up meeting.', 'Vamos agendar uma reunião de acompanhamento.', 'Vamos marcar uma reunião de acompanhamento.'],
            ['Do you have any questions?', 'Você tem alguma dúvida?', 'Você tem alguma pergunta?'],
            ['The client approved the new plan.', 'O cliente aprovou o novo plano.', 'A cliente aprovou o novo plano.']
          ]),
        licao('Investir no exterior',
          ['currency|moeda|💱', 'exchange rate|taxa de câmbio|🔀', 'abroad|no exterior|🌍', 'to hedge|proteger a posição|☂️', 'global|global|🌐', 'emerging markets|mercados emergentes|🌅'],
          [
            ['I also invest abroad.', 'Eu também invisto no exterior.', 'Eu também invisto fora do país.'],
            ['The exchange rate changed a lot.', 'A taxa de câmbio mudou muito.', 'A taxa de câmbio variou muito.'],
            ['A strong currency affects exports.', 'Uma moeda forte afeta as exportações.'],
            ['Some funds hedge against currency risk.', 'Alguns fundos se protegem contra o risco cambial.', 'Alguns fundos protegem-se do risco cambial.'],
            ['Emerging markets can be volatile.', 'Mercados emergentes podem ser voláteis.', 'Os mercados emergentes podem ser voláteis.'],
            ['A global portfolio offers more options.', 'Uma carteira global oferece mais opções.']
          ])
      ]
    }
  ];

  window.TEMAS = [
    { id: 'geral', nome: 'Inglês geral', icone: '🌎', descricao: 'Do primeiro cumprimento às conversas do dia a dia.', unidades: window.CURSO },
    { id: 'pokemon', nome: 'Pokémon', icone: '⚡', descricao: 'Treinadores, tipos, batalhas e exploração.', unidades: pokemon },
    { id: 'investimentos', nome: 'Investimentos', icone: '📈', descricao: 'Orçamento, renda fixa, bolsa e carteira.', unidades: investimentos }
  ];
})();
