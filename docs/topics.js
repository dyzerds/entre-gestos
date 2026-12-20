import {groups} from './videos.js'
export const topics={
  familia:['A família','users','mint','gestos-que-traduzem-familia-em-lingua-gestual',
    'Compara os pares mãe e pai, filha e filho, irmã e irmão. Repara no ponto onde começa cada gesto.',
    'Imagina uma fotografia de família. Apresenta três pessoas sem olhar para a lista.',
    'Mãe|Pai|Filha|Filho|Irmã|Irmão'],
  semana:['Dias da semana','calendar-days','blue','lingua-gestual-para-os-dias-da-semana',
    'Aprende os dias em dois grupos. Primeiro os dias úteis e depois o fim de semana.',
    'Faz os gestos para ontem, hoje e amanhã usando o nome de cada dia da semana.',
    'Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado|Domingo'],
  meses:['Meses do ano','calendar-days','gold','os-meses-do-ano-em-lingua-gestual',
    'Divide o vídeo em grupos de três meses. Faz uma pausa e repete cada grupo pela ordem inversa.',
    'Tenta indicar o mês atual, o do teu aniversário e o mês em que termina o ano.',
    'Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro'],
  escola:['Da escola ao café','library','pink','da-escola-ao-cafe-em-lingua-gestual',
    'Acompanha o percurso pelo bairro. Observa se cada gesto usa uma ou duas mãos.',
    'Escolhe três paragens para um passeio. Reproduz cada gesto na ordem do percurso.',
    'Escola|Centro de saúde|Hospital|Supermercado|Centro comercial|Café|Restaurante'],
  transportes:['Transportes','target','mint','carro-mota-e-autocarro-em-lingua-gestual',
    'Observa a distância entre as mãos e o movimento dos pulsos nos três exemplos.',
    'Imagina três pessoas a chegar por meios diferentes. Mostra como chegou cada uma.',
    'Carro|Mota|Autocarro'],
  paises:['Países','book-open','blue','nomes-de-paises-em-lingua-gestual',
    'Compara a posição da mão em relação ao rosto e ao tronco. Escolhe dois países para começar.',
    'Planeia uma viagem com partida em Portugal e duas escalas. Recorda o gesto de cada país.',
    'Portugal|Espanha|França|Itália|Inglaterra|Estados Unidos da América|Brasil|China|Japão'],
  ...Object.fromEntries(Object.entries(groups).map(([id,[title,icon,color,tip,task,clips]])=>
    [id,[title,icon,color,null,tip,task,Object.keys(clips).join('|')]]))
}
export const topicLessons=Object.entries(topics).map(([id,[title,icon,color,,,,words]])=>[id,title,words.split('|').length+' palavras',icon,color])

