// The clips are original signed prompts. Portuguese replies are our own
// comprehension exercises, with the appropriate reply first before shuffling.
export const scenes={
  encontro:['Prazer em conhecer-te','Apresenta-te como a Leonor, uma aluna nova no clube de teatro.','perguntas',[
    ['rHa0Yb8fyxQ','Qual é o teu nome?','Soletra Leonor. Depois tenta soletrar o teu primeiro nome.','Chamo-me Leonor.','Tenho 14 anos.','Moro em Faro.'],
    ['KYhXsJLJer0','Que idade tens?','Experimenta mostrar a idade de uma personagem de oito anos.','Tenho 14 anos.','Nasci em maio.','Estou no 9.º ano.'],
    ['xb_mRAr1OxA','Onde moras?','Soletra Faro e volta a ver como se pergunta pelo lugar.','Em Faro.','Com a minha irmã.','Há dois anos.'],
    ['4DWKL_rFZ3k','Qual é o teu passatempo preferido?','Experimenta responder com uma atividade da aula Em movimento.','Adoro correr.','A minha cor favorita é azul.','Aos sábados de manhã.']
  ]],
  viagem:['Planos e sonhos','Um colega quer saber mais sobre a tua vida e os teus planos.','paises',[
    ['4pSYncGxUa8','Como se chamam os teus pais?','Soletra os dois nomes com uma breve pausa entre eles.','Ana e Rui.','Vivem em Viseu.','São professores.'],
    ['WVv5cww2grU','Qual é a tua viagem de sonho?','Recorda o gesto para um país que gostavas de visitar.','Gostava de ir a Itália.','Viajo de comboio.','Vou com os meus pais.'],
    ['hd0Ta93c_Tw','Qual é a tua fantasia de Carnaval?','Imagina o teu disfarce e tenta descrever um pormenor com gestos que já conheces.','Vou vestir-me de pirata.','Vou passar o Carnaval em casa.','É em fevereiro.']
  ]],
  inscricao:['Na secretaria','Faz a matrícula da Inês. Usa apenas os dados fictícios deste exercício.','meses',[
    ['RNajrnVp8AU','Qual é a tua data de nascimento?','Escolhe outro mês e tenta reproduzir o respetivo gesto.','3 de abril de 2012.','Às três da tarde.','Em Coimbra.'],
    ['SNUDeAoloFU','Quem é o teu encarregado de educação?','Mostra o gesto para mãe. Como responderias se fosse o pai?','É a minha mãe.','Está na entrada.','Vem às cinco.'],
    ['KRH20N36QO8','Qual é o teu ano e turma?','Combina um número e uma letra para identificar outra turma.','Sou do 8.º B.','É na sala oito.','São oito alunos.'],
    ['CVzSaqHh7-Y','Qual é o teu número de aluno?','Mostra o número sete e depois escolhe outro de um a dez.','Sou a aluna número sete.','Ando no sétimo ano.','A aula começa às sete.']
  ]],
  turma:['O primeiro dia','Ajuda um colega novo a conhecer a escola e os professores.','escola',[
    ['7DXNgLoCoWc','Onde é a tua escola?','Recorda o gesto para café. Depois repete a pergunta do vídeo.','Ao lado do café.','Às oito e meia.','Vou de autocarro.'],
    ['PLUCLSZ1Uzw','Quem é o teu professor de LGP?','Soletra o nome do professor.','É o professor Ivo.','É na sala dois.','Tenho LGP à quinta.'],
    ['FPodkNROWMs','Quem é o teu diretor de turma?','Repara na parte final desta pergunta e da anterior. Soletra Eva.','É a professora Eva.','É a turma B.','Somos vinte.'],
    ['qlhR4MLKJyE','Qual é a tua disciplina preferida?','Revê a pergunta e tenta fazê-la a um colega.','Gosto mais de LGP.','Prefiro o recreio.','É a professora Eva.']
  ]],
  horario:['Entre aulas','É hora de consultar o horário e combinar o almoço com a turma.','mesa',[
    ['avzzfIRvznI','Onde é a tua aula?','Faz o gesto para o número da sala.','Na sala três.','Às nove.','Com a turma A.'],
    ['OvG8WfAoBHA','Qual é a disciplina da aula?','Tenta repetir a pergunta inteira ao ritmo da pessoa no vídeo.','É Matemática.','Dura uma hora.','É no piso de cima.'],
    ['LgasCi5_wpg','Que aula vais ter a seguir?','Revê a pergunta. Procura o que muda em relação à pergunta anterior.','A seguir tenho História.','A última foi Português.','A próxima começa às onze.'],
    ['UAU-7uIULuM','O que é o almoço?','Experimenta mostrar dois ingredientes de uma refeição diferente.','Peixe com batata.','Ao meio-dia.','Na cantina.']
  ]],
  recados:['Um atraso e um recado','Chegas à escola depois do toque. Explica o que aconteceu e recebe os recados do professor.','movimento',[
    ['uoRFK2qtgzs','Porque é que chegaste atrasado?','Faz o gesto para autocarro e compara com a demonstração na aula Em movimento.','O autocarro demorou.','Cheguei há pouco.','A aula já começou.'],
    ['bXFxcaGEFvg','Porque faltaste?','Observa a expressão facial nesta pergunta. Experimenta repetir a pergunta.','Estive doente.','Foi ontem.','Faltei a duas aulas.'],
    ['TiDmOqpgy0w','Tens a caderneta do aluno?','Experimenta dar uma resposta negativa e depois uma afirmativa.','Sim, tenho-a aqui.','A aula é às dez.','Ele é aluno desta escola.'],
    ['bxOmL_sPmYk','Por favor, chama a funcionária.','Troca de papel. Faz o pedido do vídeo a outra pessoa.','Vou chamá-la já.','Chamo-me Rui.','Hoje é sexta-feira.'],
    ['130ZlY7vvt0','Já tocou, podes sair.','Despede-te de um colega. Depois troca de papel e repete o aviso.','Até amanhã!','Ainda faltam dez minutos para tocar.','Bom apetite!']
  ]]
}
export const sceneLessons=Object.entries(scenes).map(([id,[title,,,turns]])=>[id,title,turns.length+' vídeos','messages-square','mint'])
