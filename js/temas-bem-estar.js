/* Temas Saúde e Etiqueta. Mesmo formato do curso geral (ver js/curso.js). */
(function () {
  'use strict';

  const licao = (titulo, palavras, frases) => ({ titulo, palavras, frases });

  const saude = [
    {
      id: 'sa1', nivel: 'A1', cor: 'verde', titulo: 'O corpo e como se sente',
      dicas: [
        'Em inglês, partes do corpo levam possessivo: my head, her hand.',
        '"I have a headache" significa estar com dor de cabeça.',
        '"How are you feeling?" pergunta como a pessoa está se sentindo.'
      ],
      licoes: [
        licao('Partes do corpo',
          ['head|cabeça|🙂', 'hand|mão|✋', 'foot|pé|🦶', 'eye|olho|👁️', 'heart|coração|❤️', 'back|costas|🔙'],
          [
            ['My head hurts.', 'Minha cabeça dói.', 'A minha cabeça dói.'],
            ['Wash your hands.', 'Lave as suas mãos.', 'Lave as mãos.'],
            ['Her eyes are green.', 'Os olhos dela são verdes.'],
            ['The heart is very important.', 'O coração é muito importante.'],
            ['My back is sore.', 'Minhas costas estão doloridas.', 'As minhas costas estão doloridas.'],
            ['He hurt his foot.', 'Ele machucou o pé.', 'Ele machucou o pé dele.']
          ]),
        licao('Como você está',
          ['tired|cansado|😮‍💨', 'sick|doente|🤒', 'healthy|saudável|💪', 'better|melhor|📈', 'worse|pior|📉', 'to feel|sentir|💭'],
          [
            ['How are you feeling today?', 'Como você está se sentindo hoje?'],
            ['I am very tired.', 'Eu estou muito cansado.', 'Estou muito cansada.', 'Eu estou muito cansada.', 'Estou muito cansado.'],
            ['She is sick today.', 'Ela está doente hoje.'],
            ['I feel much better.', 'Eu me sinto muito melhor.', 'Sinto-me muito melhor.'],
            ['He looks healthy.', 'Ele parece saudável.'],
            ['The pain is worse at night.', 'A dor é pior à noite.', 'A dor piora à noite.']
          ]),
        licao('Sintomas',
          ['fever|febre|🌡️', 'cough|tosse|😷', 'headache|dor de cabeça|🤕', 'cold|resfriado|🤧', 'pain|dor|⚡', 'throat|garganta|🗣️'],
          [
            ['I have a headache.', 'Eu estou com dor de cabeça.', 'Estou com dor de cabeça.', 'Eu tenho dor de cabeça.'],
            ['The baby has a fever.', 'O bebê está com febre.', 'O bebê tem febre.'],
            ['I have a bad cough.', 'Eu estou com uma tosse forte.', 'Estou com uma tosse forte.', 'Eu tenho uma tosse forte.'],
            ['She caught a cold.', 'Ela pegou um resfriado.'],
            ['My throat is sore.', 'Minha garganta está inflamada.', 'A minha garganta está inflamada.', 'Minha garganta está dolorida.'],
            ['Where is the pain?', 'Onde é a dor?', 'Onde está a dor?']
          ]),
        licao('No consultório',
          ['doctor|médico|👩‍⚕️', 'nurse|enfermeiro|🧑‍⚕️', 'patient|paciente|🛌', 'to breathe|respirar|🌬️', 'to rest|descansar|🛋️', 'medicine|remédio|💊'],
          [
            ['I need to see a doctor.', 'Eu preciso consultar um médico.', 'Preciso ir ao médico.', 'Eu preciso ver um médico.'],
            ['The nurse is very kind.', 'A enfermeira é muito gentil.', 'O enfermeiro é muito gentil.'],
            ['Breathe slowly, please.', 'Respire devagar, por favor.'],
            ['You should rest for two days.', 'Você deve descansar por dois dias.', 'Você deveria descansar por dois dias.'],
            ['Take this medicine after lunch.', 'Tome este remédio depois do almoço.'],
            ['The patient is waiting.', 'O paciente está esperando.', 'A paciente está esperando.']
          ])
      ]
    },
    {
      id: 'sa2', nivel: 'A2', cor: 'azul', titulo: 'Hábitos saudáveis',
      dicas: [
        '"Should" é usado para dar conselhos: You should drink more water.',
        'Advérbios de frequência vêm antes do verbo: I always walk to work.',
        '"Enough" vem antes do substantivo: enough water.'
      ],
      licoes: [
        licao('Alimentação',
          ['vegetables|verduras|🥦', 'fruit|fruta|🍎', 'meal|refeição|🍽️', 'sugar|açúcar|🍬', 'to eat|comer|😋', 'balanced|equilibrado|⚖️'],
          [
            ['I eat vegetables every day.', 'Eu como verduras todos os dias.', 'Eu como verduras todo dia.', 'Como verduras todos os dias.'],
            ['Fruit is good for you.', 'Fruta faz bem para você.', 'Frutas fazem bem para você.', 'A fruta faz bem a você.'],
            ['Never skip a meal.', 'Nunca pule uma refeição.'],
            ['You should eat less sugar.', 'Você deve comer menos açúcar.', 'Você deveria comer menos açúcar.'],
            ['I want a balanced diet.', 'Eu quero uma alimentação equilibrada.', 'Eu quero uma dieta equilibrada.', 'Quero uma dieta equilibrada.'],
            ['We eat together at noon.', 'Nós comemos juntos ao meio-dia.', 'Comemos juntos ao meio-dia.']
          ]),
        licao('Exercícios',
          ['to walk|caminhar|🚶', 'to run|correr|🏃', 'to stretch|alongar|🤸', 'gym|academia|🏋️', 'muscle|músculo|💪', 'strength|força|🦾'],
          [
            ['I walk for thirty minutes.', 'Eu caminho por trinta minutos.', 'Eu caminho durante trinta minutos.', 'Caminho por trinta minutos.'],
            ['She runs in the morning.', 'Ela corre de manhã.', 'Ela corre pela manhã.'],
            ['Stretch before you exercise.', 'Alongue antes de se exercitar.', 'Faça alongamento antes de se exercitar.'],
            ['I go to the gym twice a week.', 'Eu vou à academia duas vezes por semana.', 'Vou à academia duas vezes por semana.'],
            ['Muscles need time to recover.', 'Os músculos precisam de tempo para se recuperar.', 'Músculos precisam de tempo para se recuperar.'],
            ['This exercise builds strength.', 'Este exercício aumenta a força.', 'Esse exercício desenvolve força.']
          ]),
        licao('Sono e descanso',
          ['to sleep|dormir|😴', 'to wake up|acordar|⏰', 'bed|cama|🛏️', 'dream|sonho|💭', 'nap|cochilo|🥱', 'early|cedo|🌅'],
          [
            ['I sleep eight hours a night.', 'Eu durmo oito horas por noite.', 'Durmo oito horas por noite.'],
            ['What time do you wake up?', 'A que horas você acorda?', 'Que horas você acorda?'],
            ['Go to bed early.', 'Vá para a cama cedo.', 'Vá dormir cedo.'],
            ['A short nap helps a lot.', 'Um cochilo curto ajuda muito.'],
            ['I had a strange dream.', 'Eu tive um sonho estranho.', 'Tive um sonho estranho.'],
            ['Do not use your phone in bed.', 'Não use o celular na cama.', 'Não use o seu celular na cama.']
          ]),
        licao('Hidratação e higiene',
          ['to drink|beber|🥤', 'water|água|💧', 'soap|sabonete|🧼', 'toothbrush|escova de dentes|🪥', 'shower|banho|🚿', 'sunscreen|protetor solar|🧴'],
          [
            ['Drink plenty of water.', 'Beba bastante água.', 'Beba muita água.'],
            ['I need a new toothbrush.', 'Eu preciso de uma escova de dentes nova.', 'Preciso de uma nova escova de dentes.'],
            ['Wash your hands with soap.', 'Lave as mãos com sabonete.', 'Lave as suas mãos com sabão.', 'Lave as mãos com sabão.'],
            ['I take a shower every morning.', 'Eu tomo banho todas as manhãs.', 'Eu tomo banho toda manhã.', 'Tomo banho todas as manhãs.'],
            ['Remember to use sunscreen.', 'Lembre-se de usar protetor solar.'],
            ['Water keeps your skin healthy.', 'A água mantém a sua pele saudável.', 'A água mantém sua pele saudável.']
          ])
      ]
    },
    {
      id: 'sa3', nivel: 'A2', cor: 'roxo', titulo: 'Consulta e farmácia',
      dicas: [
        '"To make an appointment" significa marcar uma consulta.',
        '"Prescription" é a receita médica; "recipe" é a receita culinária.',
        '"Are you allergic to anything?" é uma pergunta comum em consultas.'
      ],
      licoes: [
        licao('Marcar consulta',
          ['appointment|consulta|📅', 'schedule|agenda|🗓️', 'clinic|clínica|🏥', 'available|disponível|✅', 'to cancel|cancelar|❌', 'insurance|plano de saúde|💳'],
          [
            ['I would like to make an appointment.', 'Eu gostaria de marcar uma consulta.', 'Gostaria de marcar uma consulta.', 'Eu gostaria de agendar uma consulta.'],
            ['Is the doctor available on Monday?', 'O médico está disponível na segunda-feira?', 'A médica está disponível na segunda-feira?', 'O médico está disponível na segunda?'],
            ['I need to cancel my appointment.', 'Eu preciso cancelar a minha consulta.', 'Preciso cancelar minha consulta.'],
            ['The clinic opens at eight.', 'A clínica abre às oito.', 'A clínica abre às oito horas.'],
            ['Do you accept my insurance?', 'Vocês aceitam o meu plano de saúde?', 'Você aceita meu plano de saúde?', 'Vocês aceitam meu plano de saúde?'],
            ['Let me check the schedule.', 'Deixe-me verificar a agenda.', 'Deixe-me conferir a agenda.']
          ]),
        licao('Exames',
          ['exam|exame|📋', 'blood|sangue|🩸', 'result|resultado|📄', 'pressure|pressão|🩺', 'X-ray|radiografia|🩻', 'to measure|medir|📏'],
          [
            ['I have a blood test today.', 'Eu tenho um exame de sangue hoje.', 'Tenho um exame de sangue hoje.'],
            ['The results are ready.', 'Os resultados estão prontos.'],
            ['Your blood pressure is normal.', 'A sua pressão está normal.', 'Sua pressão arterial está normal.', 'A sua pressão arterial está normal.'],
            ['We need an X-ray of your foot.', 'Precisamos de uma radiografia do seu pé.', 'Nós precisamos de uma radiografia do seu pé.'],
            ['The nurse will measure your height.', 'A enfermeira vai medir a sua altura.', 'O enfermeiro vai medir sua altura.', 'A enfermeira medirá a sua altura.'],
            ['When is the exam?', 'Quando é o exame?']
          ]),
        licao('Na farmácia',
          ['pharmacy|farmácia|⚕️', 'prescription|receita médica|📝', 'pill|comprimido|💊', 'syrup|xarope|🧪', 'bandage|curativo|🩹', 'twice|duas vezes|✌️'],
          [
            ['Where is the nearest pharmacy?', 'Onde fica a farmácia mais próxima?', 'Onde é a farmácia mais próxima?'],
            ['Do I need a prescription?', 'Eu preciso de receita médica?', 'Preciso de receita médica?', 'Eu preciso de uma receita médica?'],
            ['Take one pill twice a day.', 'Tome um comprimido duas vezes por dia.', 'Tome um comprimido duas vezes ao dia.'],
            ['This syrup is for your cough.', 'Este xarope é para a sua tosse.', 'Esse xarope é para sua tosse.'],
            ['I need a bandage for my finger.', 'Eu preciso de um curativo para o meu dedo.', 'Preciso de um curativo para o meu dedo.'],
            ['Are you allergic to this medicine?', 'Você é alérgico a este remédio?', 'Você é alérgica a este remédio?', 'Você tem alergia a este remédio?']
          ]),
        licao('Emergências',
          ['help|ajuda|🆘', 'ambulance|ambulância|🚑', 'hospital|hospital|🏨', 'accident|acidente|⚠️', 'to call|ligar|📞', 'urgent|urgente|🚨'],
          [
            ['I need help right now.', 'Eu preciso de ajuda agora mesmo.', 'Preciso de ajuda agora.', 'Eu preciso de ajuda imediatamente.'],
            ['Call an ambulance!', 'Chame uma ambulância!'],
            ['There was an accident.', 'Houve um acidente.', 'Aconteceu um acidente.'],
            ['Take him to the hospital.', 'Leve-o ao hospital.', 'Leve ele para o hospital.'],
            ['It is an urgent case.', 'É um caso urgente.'],
            ['Who should I call?', 'Para quem eu devo ligar?', 'Para quem devo ligar?']
          ])
      ]
    },
    {
      id: 'sa4', nivel: 'B1', cor: 'laranja', titulo: 'Bem-estar e mente',
      dicas: [
        '"I have been feeling..." descreve algo que se sente há algum tempo.',
        'Depois de "stop", o verbo com "-ing" indica o que se deixou de fazer: stop smoking.',
        '"It helps me to..." explica o benefício de uma atividade.'
      ],
      licoes: [
        licao('Emoções',
          ['happy|feliz|😊', 'sad|triste|😢', 'anxious|ansioso|😰', 'calm|calmo|😌', 'angry|bravo|😠', 'proud|orgulhoso|🥹'],
          [
            ['I have been feeling anxious lately.', 'Eu tenho me sentido ansioso ultimamente.', 'Tenho me sentido ansiosa ultimamente.', 'Eu tenho me sentido ansiosa ultimamente.', 'Tenho me sentido ansioso ultimamente.'],
            ['It is okay to feel sad.', 'Está tudo bem se sentir triste.', 'Não há problema em se sentir triste.'],
            ['Music keeps me calm.', 'A música me mantém calmo.', 'A música me mantém calma.'],
            ['I am proud of you.', 'Eu estou orgulhoso de você.', 'Estou orgulhosa de você.', 'Tenho orgulho de você.', 'Eu tenho orgulho de você.'],
            ['Why are you angry?', 'Por que você está bravo?', 'Por que você está brava?'],
            ['She seems very happy.', 'Ela parece muito feliz.']
          ]),
        licao('Cuidar da mente',
          ['stress|estresse|🤯', 'therapy|terapia|🛋️', 'to relax|relaxar|🧘', 'break|pausa|⏸️', 'to share|compartilhar|🤝', 'mind|mente|🧠'],
          [
            ['Stress affects your health.', 'O estresse afeta a sua saúde.', 'O estresse afeta sua saúde.'],
            ['Therapy can help many people.', 'A terapia pode ajudar muitas pessoas.'],
            ['Take a break when you need it.', 'Faça uma pausa quando precisar.', 'Faça uma pausa quando você precisar.'],
            ['I read a book to relax.', 'Eu leio um livro para relaxar.', 'Leio um livro para relaxar.'],
            ['Share your feelings with someone.', 'Compartilhe os seus sentimentos com alguém.', 'Compartilhe seus sentimentos com alguém.'],
            ['Meditation clears my mind.', 'A meditação limpa a minha mente.', 'A meditação clareia minha mente.', 'A meditação limpa minha mente.']
          ]),
        licao('Prevenção',
          ['vaccine|vacina|💉', 'checkup|check-up|🔎', 'to prevent|prevenir|🛡️', 'disease|doença|🦠', 'habit|hábito|🔁', 'to quit|parar|🚭'],
          [
            ['Vaccines save lives.', 'As vacinas salvam vidas.', 'Vacinas salvam vidas.'],
            ['I have a checkup every year.', 'Eu faço um check-up todos os anos.', 'Faço um check-up todo ano.', 'Eu faço um check-up todo ano.'],
            ['Exercise helps to prevent diseases.', 'O exercício ajuda a prevenir doenças.'],
            ['Good habits take time.', 'Bons hábitos levam tempo.', 'Os bons hábitos levam tempo.'],
            ['He decided to quit smoking.', 'Ele decidiu parar de fumar.'],
            ['This disease is easy to prevent.', 'Esta doença é fácil de prevenir.', 'Essa doença é fácil de prevenir.']
          ]),
        licao('Autocuidado',
          ['self-care|autocuidado|💆', 'skin|pele|✨', 'energy|energia|🔋', 'to improve|melhorar|⬆️', 'routine|rotina|🔄', 'to take care|cuidar|🫶'],
          [
            ['Self-care is not selfish.', 'O autocuidado não é egoísmo.', 'Autocuidado não é egoísmo.', 'O autocuidado não é egoísta.'],
            ['I want to improve my routine.', 'Eu quero melhorar a minha rotina.', 'Quero melhorar minha rotina.'],
            ['Good sleep gives me energy.', 'Um bom sono me dá energia.', 'Dormir bem me dá energia.'],
            ['Take care of yourself.', 'Cuide-se.', 'Cuide de você mesmo.', 'Cuide de você mesma.', 'Cuide de si.'],
            ['My skin feels dry.', 'Minha pele está seca.', 'A minha pele está seca.', 'Sinto a minha pele seca.'],
            ['Small changes make a big difference.', 'Pequenas mudanças fazem uma grande diferença.', 'Pequenas mudanças fazem muita diferença.']
          ])
      ]
    }
  ];

  const etiqueta = [
    {
      id: 'et1', nivel: 'A1', cor: 'roxo', titulo: 'Cortesia no dia a dia',
      dicas: [
        '"Could you...?" é uma forma educada de pedir algo.',
        '"Excuse me" chama a atenção ou pede passagem; "I am sorry" pede desculpas.',
        'Em contextos formais, usa-se "Mr." para homens e "Ms." para mulheres.'
      ],
      licoes: [
        licao('Pedir com educação',
          ['please|por favor|🙏', 'could|poderia|❓', 'to ask|pedir|🙋', 'favor|favor|🤲', 'kindly|gentilmente|😇', 'excuse me|com licença|🚪'],
          [
            ['Could you help me, please?', 'Você poderia me ajudar, por favor?', 'Poderia me ajudar, por favor?'],
            ['Excuse me, may I come in?', 'Com licença, posso entrar?'],
            ['May I ask you a favor?', 'Posso lhe pedir um favor?', 'Posso te pedir um favor?', 'Posso pedir um favor a você?'],
            ['Would you open the door, please?', 'Você abriria a porta, por favor?', 'Poderia abrir a porta, por favor?'],
            ['Please wait a moment.', 'Por favor, aguarde um momento.', 'Por favor, espere um momento.'],
            ['He kindly offered his seat.', 'Ele gentilmente ofereceu o assento.', 'Ele gentilmente ofereceu o lugar dele.', 'Ele gentilmente ofereceu o seu lugar.']
          ]),
        licao('Agradecer',
          ['thank you|obrigado|💐', 'welcome|bem-vindo|🤗', 'pleasure|prazer|😊', 'grateful|grato|🥰', 'to appreciate|agradecer|👏', 'kind|gentil|💝'],
          [
            ['Thank you very much.', 'Muito obrigado.', 'Muito obrigada.'],
            ['You are welcome.', 'De nada.', 'Por nada.', 'Não há de quê.'],
            ['It was my pleasure.', 'O prazer foi meu.', 'Foi um prazer.'],
            ['That is very kind of you.', 'É muita gentileza sua.', 'Isso é muito gentil da sua parte.'],
            ['I really appreciate your help.', 'Eu agradeço muito a sua ajuda.', 'Agradeço muito a sua ajuda.', 'Eu realmente agradeço sua ajuda.'],
            ['We are grateful for the invitation.', 'Somos gratos pelo convite.', 'Estamos gratos pelo convite.', 'Nós somos gratos pelo convite.']
          ]),
        licao('Desculpas',
          ['sorry|desculpe|🙇', 'mistake|erro|✖️', 'to forgive|perdoar|🕊️', 'late|atrasado|⌛', 'to interrupt|interromper|✋', 'fault|culpa|😔'],
          [
            ['I am sorry for being late.', 'Desculpe pelo atraso.', 'Peço desculpas pelo atraso.', 'Desculpe por chegar atrasado.', 'Desculpe por chegar atrasada.'],
            ['Sorry to interrupt you.', 'Desculpe interromper você.', 'Desculpe por interromper.', 'Desculpe interrompê-lo.'],
            ['It was my fault.', 'Foi culpa minha.', 'A culpa foi minha.'],
            ['Please forgive my mistake.', 'Por favor, perdoe o meu erro.', 'Por favor, perdoe meu erro.'],
            ['That is all right.', 'Está tudo bem.', 'Não tem problema.'],
            ['I did not mean to upset you.', 'Eu não quis chatear você.', 'Não quis chatear você.', 'Não foi minha intenção chatear você.']
          ]),
        licao('Cumprimentos formais',
          ['sir|senhor|🎩', 'madam|senhora|👒', 'to meet|conhecer|🤝', 'to greet|cumprimentar|👋', 'handshake|aperto de mão|🫱', 'respect|respeito|🙌'],
          [
            ['It is a pleasure to meet you.', 'É um prazer conhecer você.', 'É um prazer conhecê-lo.', 'É um prazer conhecê-la.', 'Prazer em conhecer você.'],
            ['Good evening, sir.', 'Boa noite, senhor.'],
            ['May I help you, madam?', 'Posso ajudar a senhora?', 'Posso ajudá-la, senhora?'],
            ['A firm handshake shows confidence.', 'Um aperto de mão firme demonstra confiança.', 'Um aperto de mão firme mostra confiança.'],
            ['Always greet people with respect.', 'Sempre cumprimente as pessoas com respeito.', 'Cumprimente sempre as pessoas com respeito.'],
            ['How do you do?', 'Como vai?', 'Como vai o senhor?', 'Como vai a senhora?']
          ])
      ]
    },
    {
      id: 'et2', nivel: 'A2', cor: 'amarelo', titulo: 'À mesa',
      dicas: [
        '"May I have...?" é mais elegante que "I want..." ao fazer um pedido.',
        'Antes de começar a comer, é cortês aguardar todos serem servidos.',
        '"No, thank you. I am full." recusa mais comida com educação.'
      ],
      licoes: [
        licao('Talheres e louças',
          ['fork|garfo|🍴', 'knife|faca|🔪', 'spoon|colher|🥄', 'plate|prato|🍽️', 'glass|copo|🥛', 'napkin|guardanapo|🧻'],
          [
            ['The fork goes on the left.', 'O garfo fica à esquerda.', 'O garfo vai à esquerda.'],
            ['The knife is next to the plate.', 'A faca está ao lado do prato.', 'A faca fica ao lado do prato.'],
            ['Put the napkin on your lap.', 'Coloque o guardanapo no colo.', 'Ponha o guardanapo no seu colo.'],
            ['May I have a spoon, please?', 'Pode me dar uma colher, por favor?', 'Poderia me trazer uma colher, por favor?', 'Posso pegar uma colher, por favor?'],
            ['This glass is for water.', 'Este copo é para água.', 'Esta taça é para água.'],
            ['Use the outer fork first.', 'Use primeiro o garfo de fora.', 'Use o garfo de fora primeiro.']
          ]),
        licao('Boas maneiras à mesa',
          ['elbow|cotovelo|💪', 'to chew|mastigar|😋', 'mouth|boca|👄', 'to pass|passar|➡️', 'salt|sal|🧂', 'to wait|esperar|⏳'],
          [
            ['Keep your elbows off the table.', 'Não apoie os cotovelos na mesa.', 'Mantenha os cotovelos fora da mesa.'],
            ['Chew with your mouth closed.', 'Mastigue com a boca fechada.', 'Mastigue de boca fechada.'],
            ['Could you pass the salt?', 'Você poderia passar o sal?', 'Poderia me passar o sal?'],
            ['Do not talk with your mouth full.', 'Não fale com a boca cheia.', 'Não fale de boca cheia.'],
            ['Wait until everyone is served.', 'Espere até que todos sejam servidos.', 'Aguarde até que todos estejam servidos.', 'Espere todos serem servidos.'],
            ['Put your phone away at dinner.', 'Guarde o celular durante o jantar.', 'Guarde o seu celular no jantar.']
          ]),
        licao('No restaurante',
          ['waiter|garçom|🤵', 'menu|cardápio|📖', 'reservation|reserva|📌', 'bill|conta|🧾', 'tip|gorjeta|💵', 'to order|fazer o pedido|📝'],
          [
            ['I have a reservation for two.', 'Eu tenho uma reserva para dois.', 'Tenho uma reserva para duas pessoas.', 'Tenho uma reserva para dois.'],
            ['May I see the menu?', 'Posso ver o cardápio?'],
            ['We are ready to order.', 'Estamos prontos para fazer o pedido.', 'Nós estamos prontos para pedir.', 'Estamos prontas para fazer o pedido.'],
            ['Could we have the bill, please?', 'Poderia trazer a conta, por favor?', 'Pode nos trazer a conta, por favor?', 'A conta, por favor.'],
            ['The waiter was very polite.', 'O garçom foi muito educado.', 'O garçom era muito educado.'],
            ['Is the tip included?', 'A gorjeta está incluída?', 'A gorjeta já está incluída?']
          ]),
        licao('Como convidado',
          ['guest|convidado|🎟️', 'host|anfitrião|🏠', 'delicious|delicioso|🤤', 'full|satisfeito|😌', 'to thank|dar obrigado|🙏', 'dessert|sobremesa|🍰'],
          [
            ['The meal was delicious.', 'A refeição estava deliciosa.', 'A comida estava deliciosa.'],
            ['No, thank you. I am full.', 'Não, obrigado. Estou satisfeito.', 'Não, obrigada. Estou satisfeita.', 'Não, obrigado. Eu estou satisfeito.'],
            ['Do not forget to thank the host.', 'Não se esqueça de agradecer ao anfitrião.', 'Não esqueça de agradecer à anfitriã.', 'Não se esqueça de agradecer à anfitriã.'],
            ['Would you like some dessert?', 'Você gostaria de sobremesa?', 'Você aceita sobremesa?', 'Gostaria de um pouco de sobremesa?'],
            ['Our guests arrive at seven.', 'Nossos convidados chegam às sete.', 'Os nossos convidados chegam às sete horas.'],
            ['May I help you clear the table?', 'Posso ajudar a tirar a mesa?', 'Posso ajudar você a tirar a mesa?']
          ])
      ]
    },
    {
      id: 'et3', nivel: 'A2', cor: 'azul', titulo: 'Convivência',
      dicas: [
        '"On time" significa no horário; "in time" significa a tempo.',
        '"Would you like to...?" convida alguém com elegância.',
        'Ao receber um presente, é comum dizer "You should not have!".'
      ],
      licoes: [
        licao('Pontualidade',
          ['on time|no horário|🕘', 'to arrive|chegar|🛬', 'delay|atraso|🐌', 'to warn|avisar|📣', 'minute|minuto|⏱️', 'to expect|aguardar|👀'],
          [
            ['Please arrive on time.', 'Por favor, chegue no horário.', 'Por favor, chegue na hora.'],
            ['I will be ten minutes late.', 'Eu vou chegar dez minutos atrasado.', 'Vou me atrasar dez minutos.', 'Eu vou me atrasar dez minutos.'],
            ['Let me know if there is a delay.', 'Avise-me se houver um atraso.', 'Avise-me se houver atraso.', 'Me avise se houver algum atraso.'],
            ['Being punctual shows respect.', 'Ser pontual demonstra respeito.', 'Ser pontual mostra respeito.'],
            ['We are expecting you at noon.', 'Estamos aguardando você ao meio-dia.', 'Nós esperamos você ao meio-dia.'],
            ['Always warn them in advance.', 'Sempre avise com antecedência.', 'Avise sempre com antecedência.', 'Sempre os avise com antecedência.']
          ]),
        licao('Convites',
          ['invitation|convite|💌', 'to accept|aceitar|👍', 'to decline|recusar|👎', 'party|festa|🎉', 'to confirm|confirmar|✅', 'wedding|casamento|💍'],
          [
            ['Thank you for the invitation.', 'Obrigado pelo convite.', 'Obrigada pelo convite.'],
            ['I would love to accept.', 'Eu adoraria aceitar.', 'Adoraria aceitar.'],
            ['Unfortunately, I have to decline.', 'Infelizmente, terei que recusar.', 'Infelizmente, preciso recusar.', 'Infelizmente, tenho que recusar.'],
            ['Please confirm your presence.', 'Por favor, confirme a sua presença.', 'Por favor, confirme sua presença.'],
            ['Would you like to come to our party?', 'Você gostaria de vir à nossa festa?', 'Gostaria de vir à nossa festa?'],
            ['The wedding is on Saturday.', 'O casamento é no sábado.']
          ]),
        licao('Presentes',
          ['gift|presente|🎁', 'flowers|flores|💐', 'card|cartão|💳', 'to bring|trazer|🛍️', 'to receive|receber|📥', 'lovely|encantador|🌸'],
          [
            ['I brought you a small gift.', 'Eu trouxe um pequeno presente para você.', 'Trouxe um presente pequeno para você.', 'Trouxe um pequeno presente para você.'],
            ['These flowers are lovely.', 'Estas flores são encantadoras.', 'Essas flores são lindas.', 'Estas flores são lindas.'],
            ['You should not have!', 'Não precisava!', 'Não precisava se incomodar!'],
            ['It is polite to send a card.', 'É educado enviar um cartão.', 'É educado mandar um cartão.'],
            ['She received many gifts.', 'Ela recebeu muitos presentes.'],
            ['What should I bring?', 'O que eu devo levar?', 'O que devo levar?', 'O que devo trazer?']
          ]),
        licao('Conversas agradáveis',
          ['to listen|escutar|👂', 'opinion|opinião|💬', 'to agree|concordar|🤝', 'polite|educado|🎩', 'rude|grosseiro|🙅', 'topic|assunto|🗂️'],
          [
            ['A good listener asks questions.', 'Um bom ouvinte faz perguntas.', 'Quem sabe escutar faz perguntas.'],
            ['I see your point, but I do not agree.', 'Entendo o seu ponto, mas não concordo.', 'Eu entendo seu ponto, mas não concordo.'],
            ['In my opinion, it is a good idea.', 'Na minha opinião, é uma boa ideia.', 'Em minha opinião, é uma boa ideia.'],
            ['It is rude to point at people.', 'É grosseiro apontar para as pessoas.', 'É falta de educação apontar para as pessoas.'],
            ['Let us change the topic.', 'Vamos mudar de assunto.'],
            ['You are always so polite.', 'Você é sempre tão educado.', 'Você é sempre tão educada.']
          ])
      ]
    },
    {
      id: 'et4', nivel: 'B1', cor: 'vermelho', titulo: 'No trabalho',
      dicas: [
        'E-mails formais começam com "Dear" e terminam com "Best regards" ou "Sincerely".',
        '"I would appreciate..." é uma forma cortês de solicitar.',
        'Ao telefone, usa-se "May I speak to...?" e "This is..." para se identificar.'
      ],
      licoes: [
        licao('E-mails formais',
          ['dear|prezado|✉️', 'regards|atenciosamente|🖋️', 'attached|anexo|📎', 'to send|enviar|📤', 'reply|resposta|↩️', 'subject|assunto|🏷️'],
          [
            ['Dear Ms. Smith, I hope you are well.', 'Prezada senhora Smith, espero que esteja bem.', 'Prezada Sra. Smith, espero que esteja bem.'],
            ['Please find the report attached.', 'Segue o relatório em anexo.', 'O relatório segue em anexo.'],
            ['I look forward to your reply.', 'Aguardo a sua resposta.', 'Aguardo sua resposta.', 'Fico no aguardo da sua resposta.'],
            ['Could you send it by Friday?', 'Poderia enviar até sexta-feira?', 'Você poderia enviar até sexta?', 'Poderia enviá-lo até sexta-feira?'],
            ['Thank you for your quick reply.', 'Obrigado pela resposta rápida.', 'Obrigada pela resposta rápida.', 'Obrigado pela sua rápida resposta.'],
            ['Write a clear subject.', 'Escreva um assunto claro.']
          ]),
        licao('Reuniões',
          ['meeting|reunião|👥', 'agenda|pauta|📋', 'to attend|participar|🙋', 'question|pergunta|❔', 'to postpone|adiar|📆', 'summary|resumo|📝'],
          [
            ['Shall we begin the meeting?', 'Vamos começar a reunião?', 'Podemos começar a reunião?'],
            ['May I add something?', 'Posso acrescentar algo?', 'Posso acrescentar uma coisa?'],
            ['I am afraid we need to postpone it.', 'Receio que precisaremos adiar.', 'Receio que precisamos adiar.', 'Temo que precisemos adiá-la.'],
            ['Thank you all for attending.', 'Obrigado a todos por participarem.', 'Obrigada a todos por participar.', 'Obrigado a todos pela participação.'],
            ['Please save your questions for the end.', 'Por favor, guardem as perguntas para o final.', 'Por favor, deixem as perguntas para o fim.'],
            ['I will send a summary later.', 'Enviarei um resumo mais tarde.', 'Eu vou enviar um resumo depois.', 'Vou enviar um resumo mais tarde.']
          ]),
        licao('Ao telefone',
          ['phone|telefone|☎️', 'to speak|falar|🗣️', 'message|recado|🗒️', 'to hold|aguardar na linha|⏸️', 'to call back|retornar a ligação|🔁', 'line|linha|➖'],
          [
            ['May I speak to Mr. Brown?', 'Posso falar com o senhor Brown?', 'Posso falar com o Sr. Brown?'],
            ['Could you hold for a moment?', 'Poderia aguardar um momento?', 'Você poderia aguardar um momento?'],
            ['I am sorry, he is not available.', 'Sinto muito, ele não está disponível.', 'Desculpe, ele não está disponível.'],
            ['Would you like to leave a message?', 'Gostaria de deixar um recado?', 'Você gostaria de deixar um recado?'],
            ['I will call you back soon.', 'Eu retornarei a ligação em breve.', 'Vou retornar a sua ligação em breve.', 'Ligarei de volta em breve.'],
            ['The line is very bad.', 'A ligação está muito ruim.', 'A linha está muito ruim.']
          ]),
        licao('Apresentações',
          ['to introduce|apresentar|🎤', 'colleague|colega|🧑‍💼', 'manager|gerente|👔', 'team|equipe|🧑‍🤝‍🧑', 'position|cargo|🪪', 'honor|honra|🏅'],
          [
            ['Allow me to introduce my colleague.', 'Permita-me apresentar o meu colega.', 'Permita-me apresentar minha colega.', 'Permita-me apresentar a minha colega.'],
            ['This is our new manager.', 'Esta é a nossa nova gerente.', 'Este é o nosso novo gerente.'],
            ['It is an honor to be here.', 'É uma honra estar aqui.'],
            ['I have heard a lot about you.', 'Ouvi falar muito de você.', 'Eu ouvi muito sobre você.', 'Já ouvi falar muito de você.'],
            ['Welcome to the team.', 'Bem-vindo à equipe.', 'Bem-vinda à equipe.'],
            ['What is your position here?', 'Qual é o seu cargo aqui?', 'Qual é o seu cargo?']
          ])
      ]
    }
  ];

  window.TEMAS.push(
    { id: 'saude', nome: 'Saúde', icone: '🩺', descricao: 'Corpo, hábitos, consultas e bem-estar.', unidades: saude },
    { id: 'etiqueta', nome: 'Etiqueta', icone: '🎩', descricao: 'Cortesia, boas maneiras à mesa e no trabalho.', unidades: etiqueta }
  );
})();
