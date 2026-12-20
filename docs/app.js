import {day,plus,letters,stats,lessons,sequence,profile,encode,decode} from './core.js'
import {pictures,details} from './pictures.js'
import {topics,topicURL} from './topics.js'
import * as cloud from './cloud.js'
import {current,profiles,init,choose,record,folderFor,canLink,linkFolder} from './storage.js'

const $=q=>document.querySelector(q)
const main=$('main'), dialog=$('dialog')
const icon=n=>`<svg aria-hidden="true" class="icon"><use href="assets/icons.svg#${n}"/></svg>`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='')=>`<button data-do="${a}" class="${c}">${t}</button>`
const route=(r,t,c='')=>`<a href="#${r}" class="${c}">${t}</a>`
const external=(href,t)=>`<a class="source" href="${href}" target="_blank" rel="noopener noreferrer">${t} ${icon('external-link')}</a>`
const meter=(num,max)=>`<progress value="${num}" max="${max}">${num} de ${max}</progress>`
const summary=()=>stats(current.events)
const reminder=()=>cloud.user?'<p class="reminder sync">'+cloud.status+'</p>':'<p class="reminder">O teu progresso fica neste navegador. '+(cloud.enabled?btn('auth','Entrar para sincronizar'):btn('profile','Gerir cópias de segurança'))+'</p>'
const nav=[['aprender','book-open','Aprender'],['praticar','dumbbell','Praticar'],['rever','rotate-ccw','Rever'],['progresso','chart-no-axes-column','Progresso']]
const rtp='https://ensina.rtp.pt/artigo/'
const alphabetURL=rtp+'dizer-o-abecedario-em-lingua-gestual/'
const source='https://commons.wikimedia.org/wiki/File:LGP_'
const lessonLinks={
  saudacoes:['https://www.infopedia.pt/dicionarios/lingua-gestual/Ol%C3%A1','Olá na Infopédia'],
  numeros:[rtp+'a-licao-dos-numeros-em-lingua-gestual/','A lição dos números · RTP Ensina'],
  lingua:[rtp+'particularidades-da-lingua-gestual-portuguesa/','Particularidades da LGP · RTP Ensina']
}
const notes=[
  'O indicador aponta para o lado. Repara na posição do polegar junto aos outros dedos.',
  'O polegar aponta para cima e os outros dedos ficam fechados.',
  'A mão aberta forma uma curva.',
  'A palma fica virada para cima. Na vista de corpo, segue a seta curva.',
  'Os dedos estão dobrados, com as pontas próximas do polegar.',
  'Observa os dedos dobrados e o dedo que atravessa a palma.',
  'Observa a posição do polegar em relação aos dedos dobrados.',
  'Observa o ângulo entre o polegar e os dedos estendidos.',
  'O dedo mínimo está estendido para cima.',
  'Repara nos dedos juntos e no polegar afastado.',
  'Os dois dedos estão afastados. O tracejado mostra a mudança de posição.',
  'O indicador e o polegar formam um ângulo reto.',
  'Três dedos apontam para baixo.',
  'Dois dedos apontam para baixo.',
  'As pontas dos dedos juntam-se numa forma arredondada.',
  'O pulso dobra-se e os dedos apontam na diagonal para baixo.',
  'O polegar aponta para baixo. Observa o movimento na vista de corpo.',
  'Repara no dedo dobrado sobre o dedo estendido e no polegar afastado.',
  'Observa os dedos dobrados e a seta circular na vista de corpo.',
  'O indicador aponta para o lado e o polegar para cima.',
  'Dois dedos juntos apontam para cima.',
  'Dois dedos afastados apontam para cima.',
  'Três dedos estendidos acompanham o movimento para cima.',
  'Observa como os dois dedos se cruzam.',
  'O polegar e o dedo mínimo estão afastados. Repara na seta para baixo.',
  'Segue com os olhos a trajetória desenhada ao lado do indicador.'
]
const picture=(l,quiz=false)=>`<div class="detail"><img src="assets/${details[letters.indexOf(l)]}.png" alt="${quiz?'Gesto a identificar':('Letra '+l+'. '+notes[letters.indexOf(l)])}"></div>`
const bodyView=l=>`<div class="sign"><img src="assets/${pictures[letters.indexOf(l)]}.jpg" alt="Gesto de ${l} em relação ao tronco"></div>`
const pairs=['MN','UV','AT','CO','IJ','FH','LR','EG','WY','KX']
let pairIndex=0
let page, quiz, spell, timer
function toast(text){
  $('#toast').textContent=text
  clearTimeout(timer)
  timer=setTimeout(()=>$('#toast').textContent='',3500)
}
function shell(){
  const active=['quiz','pares','leitura'].includes(page)?'praticar':nav.some(([n])=>n===page)?page:'aprender'
  $('nav').innerHTML=nav.map(([r,i,t])=>`<a href="#${r}" ${r===active?'aria-current="page"':''}>${icon(i)}${t}</a>`).join('')
  $('#profile').innerHTML=`<span class="avatar">${icon('user-round')}</span><span>${cloud.user?'A minha conta':cloud.enabled?'Entrar':esc(current.name)}<small class="sync">${cloud.status}</small></span>${icon('chevron-down')}`
  $('#profile').setAttribute('aria-label',cloud.user?'A minha conta':'Entrar ou gerir perfis')
}
function progressPanel(s){
  const first=plus(day(),-(new Date().getDay()+6)%7)
  const week=Array.from('STQQSSD',(n,i)=>{
    const date=plus(first,i),done=s.days.has(date)
    return `<div class="${date===day()?'today':''}" title="${date}"><span>${n}</span><b class="${done?'active':''}" aria-label="${done?'Com prática':'Sem prática'}">${done?icon('check'):''}</b></div>`
  }).join('')
  return `<article class="card progress"><h2>O teu progresso</h2>
    <div class="line"><strong>Letras estudadas</strong><b>${s.seen.size} <span>/ 26</span></b></div>
    ${meter(s.seen.size,26)}
    <div class="line"><strong>Atividade semanal</strong>${icon('calendar-days')}</div>
    <div class="week">${week}</div>
    ${page==='progresso'?'':route('progresso','Ver progresso '+icon('chevron-right'),'more')}</article>`
}
function home(s){
  const next=lessons.find(([key])=>!s.done.has(key))
  const list=lessons.map(([key,title,desc,i,color],n)=>{
    const done=s.done.has(key)
    return route(key,`<span class="tile ${color}">${icon(i)}</span>
      <span class="lessontext"><small>Aula ${n+1}</small><strong>${title}</strong></span>
      <span class="meta">${done?'Concluída':key==='alfabeto'&&s.seen.size?s.seen.size+' de 26 letras':desc}</span>
      <span class="status ${done?'complete':''}">${icon(done?'circle-check':'chevron-right')}</span>`,'lesson')
  }).join('')
  main.innerHTML=`<section class="hero">
    <div><h1>Aprende Língua<br>Gestual Portuguesa</h1>
    <p>Explora os gestos e pratica ao teu ritmo.</p>
    ${route(next?.[0]||'praticar',icon('play')+(next?(s.seen.size||s.done.size?'Continuar a aprender':'Começar a aprender'):'Praticar agora'),'primary')}</div>
    <img alt="" src="assets/welcome.png" fetchpriority="high"></section>
    <div class="columns"><section class="path">
      <div class="line"><h2>Percurso de aprendizagem</h2><span>${s.done.size} de ${lessons.length} aulas</span></div>
      <div class="lessons">${list}</div>
    </section>
    <aside>${progressPanel(s)}
      <article class="card quick"><h2>${icon('zap')} Prática rápida</h2>
      <p>Consegues reconhecer cinco letras?</p>${route('quiz','Praticar agora','secondary')}</article>
    </aside></div>`
}
function heading(title,back='aprender'){
  return `<div class="heading">${route(back,icon('chevron-left')+(back==='aprender'?'Aulas':'Praticar'),'back')}<h1>${title}</h1></div>`
}
function study(s,l){
  l=letters.includes(l)?l:letters.find(x=>!s.seen.has(x))||'A'
  const idx=letters.indexOf(l), done=s.seen.has(l)
  main.innerHTML=heading('Alfabeto manual')+`<div class="columns study">
    <section class="card learn">
      <div class="line"><h2>Letra ${l}</h2>${btn('flag:'+l,icon('bookmark')+(s.due.includes(l)?'Na revisão':'Rever mais tarde'),'small')}</div>
      <div class="views"><button data-do="zoom:${l}" aria-label="Ampliar a mão">${picture(l)}<span>Pormenor · ampliar</span></button>
      <button data-do="body:${l}" aria-label="Ampliar a referência de corpo">${bodyView(l)}<span>Posição do braço</span></button></div>
      <p>${notes[idx]}</p>
      <div class="actions">${idx?route('alfabeto/'+letters[idx-1],'Anterior','secondary'):''}
      ${btn('study:'+l,done?'Continuar':icon('check')+'Já estudei','primary')}</div>
    </section>
    <aside><section class="card"><div class="line"><h2>As letras</h2><span>${s.seen.size} / 26</span></div>
    <div class="letters">${letters.map(c=>`<a href="#alfabeto/${c}" class="${s.seen.has(c)?'known':''}" aria-label="Letra ${c}${s.seen.has(c)?', estudada':''}" ${c===l?'aria-current="step"':''}>${c}</a>`).join('')}</div>
    </section><div class="card"><h2>Vê o movimento</h2><p>Os desenhos vêm de fontes diferentes e podem mostrar perspetivas ou variantes distintas. Confirma a orientação e o movimento na aula de Patrícia Carmo.</p>
    ${external(alphabetURL,'Ver aula na RTP Ensina')}</div></aside></div>`
}
function spelling(){
  main.innerHTML=heading('Soletrar nomes')+`<section class="card focus">
    <form id="spelling"><label for="name">Que nome queres soletrar?</label>
    <div class="actions"><input id="name" value="Ana" maxlength="40" autocomplete="off" required><button class="primary">Soletrar</button></div></form>
    <div id="steps"></div><p class="hint">Este exercício mostra as letras do nome. Não atribui um nome gestual. O texto fica apenas nesta página.</p>
    ${external(alphabetURL,'Ver o alfabeto em movimento na RTP Ensina')}</section>`
  spell={list:sequence('Ana'),i:0}
  steps()
}
function steps(){
  const {list,i,hidden}=spell
  const invalid=!list.length||list.some(x=>!x.letter)
  $('#steps').innerHTML=invalid?'<p role="alert">Escreve um nome com letras do alfabeto português.</p>':`
    <div class="sequence">${list.map((x,j)=>btn('jump:'+j,esc(x.c),i===j?'selected':'')).join('')}</div>
    ${list.some(x=>x.letter!==x.c.toUpperCase())?'<p>Usamos a letra base para praticar os caracteres com acentos ou cedilha.</p>':''}
    ${hidden?'<div class="hiddenSign">Tenta fazer o gesto de memória.</div>':picture(list[i].letter)}
    <p>${i+1} de ${list.length} · Letra ${list[i].letter}</p>
    <div class="actions">${i?btn('jump:'+(i-1),'Anterior','secondary'):''}
    ${btn('hide',icon(hidden?'eye':'eye-off')+(hidden?'Mostrar':'Ocultar'),'secondary')}
    ${i===list.length-1?btn('finish:nomes','Concluir','primary'):btn('jump:'+(i+1),'Seguinte','primary')}</div>`
}
let deck=[]
function topic(id){
  const [title,,,,tip,task,words]=topics[id]
  main.innerHTML=heading(title)+`<div class="columns"><section class="card reading">
  <h2>Vê e repete</h2><p>${tip}</p>
  ${external(topicURL(id),'Ver a aula de Patrícia Carmo na RTP Ensina')}
  <p>${task}</p>
  <div class="wordlist">${words.split('|').map(w=>`<span>${w}</span>`).join('')}</div>
  </section><aside><section class="card quick"><h2>Desafio de memória</h2><p>Vê uma palavra de cada vez e tenta fazer o gesto. Repete as que quiseres praticar melhor.</p>
  ${btn('recall:'+id,'Começar desafio','primary')}</section></aside></div>`
}
function recall(id,resume=false){
  const [title,,,,,,words]=topics[id]
  const list=words.split('|')
  if(!resume)deck=shuffled(list)
  main.innerHTML=heading(title)+`<section class="card focus recall"><div class="line"><strong>Prática de memória</strong><span>${list.length-deck.length} de ${list.length}</span></div>
  ${meter(list.length-deck.length,list.length)}
  <p>Como fazes este gesto?</p><h2>${deck[0]}</h2>
  ${external(topicURL(id),'Comparar com a aula na RTP Ensina')}
  <p>Avalia a tua tentativa. As palavras a repetir voltam no fim.</p>
  <div class="actions">${btn('repeat','Quero repetir','secondary')}${btn('remember','Já consigo','primary')}</div>
  </section>`
  main.focus()
}
function guided(key){
  const title=lessons.find(([id])=>id===key)[1]
  const [intro,tasks]={
    saudacoes:['Na variante descrita pela Infopédia, o movimento da mão é o mesmo para «olá» e «adeus». Observa o rosto e a situação em que o gesto aparece.',[
      'Abre os dois exemplos e compara a expressão do rosto.',
      'Imagina que acabaste de encontrar um amigo. Experimenta cumprimentá-lo.',
      'Agora imagina o fim do encontro. Repete a despedida e compara com o exemplo.'
    ]],
    numeros:['Na aula de Patrícia Carmo, observa como se formam os números. Faz uma pausa depois de cada grupo e tenta repeti-lo de memória.',[
      'Vê e repete os números de 1 a 5.',
      'Faz o mesmo com os números de 6 a 10.',
      'Sem olhar para o vídeo, tenta fazer 3, 7 e 10. Volta atrás para comparar.'
    ]],
    lingua:['A Língua Gestual Portuguesa tem gramática própria. As mãos, o rosto e a postura participam na construção do significado.',[
      'Vê o vídeo e observa uma passagem em que a expressão facial muda.',
      'Revê a mesma passagem e repara na posição do corpo e das mãos.',
      'Explica por palavras tuas porque é que soletrar uma frase em português é diferente de a comunicar em LGP.'
    ]]
  }[key]
  main.innerHTML=heading(title)+`<section class="card focus reading"><h2>Prática guiada</h2>
    <p>${intro}</p>${external(...lessonLinks[key])}
    ${key==='saudacoes'?external('https://www.infopedia.pt/dicionarios/lingua-gestual/adeus','Adeus na Infopédia'):''}
    <p>Abre o recurso num novo separador. Depois de cada exercício, assinala o que já fizeste.</p>
    <form id="tasks">${tasks.map(t=>`<label><input type="checkbox" required>${t}</label>`).join('')}
    <button class="primary">Concluir aula</button></form></section>`
}
function finish(key){
  record('lesson',key)
  const next=lessons.find(([id])=>!summary().done.has(id))
  main.innerHTML=`<section class="card focus result">${icon('trophy')}<h1>Aula concluída!</h1>
   <p>${lessons.find(([id])=>id===key)[1]}</p>
   <div class="actions">${route('aprender','Voltar às aulas','secondary')}${next?route(next[0],'Seguinte · '+next[1],'primary'):route('praticar','Praticar','primary')}</div>${reminder()}</section>`
  main.focus()
}
function practice(s){
  main.innerHTML=`<h1>Praticar</h1><div class="columns"><section class="card reading">
    <h2>Reconhece a letra</h2><p>Observa cada ilustração e escolhe a letra que lhe corresponde. As letras que falhares voltam a aparecer.</p>
    <div class="actions">${route('quiz',icon('play')+'5 letras','primary')}${route('quiz/10','10 letras','secondary')}${route('quiz/26','Alfabeto completo','secondary')}</div>
    ${s.seen.size?route('quiz/estudadas','Só letras estudadas ('+s.seen.size+')','source'):''}
    <div class="pairIntro"><h2>Qual é a diferença?</h2><p>Compara dois gestos lado a lado. Depois testa se consegues distinguir as letras.</p>${route('pares','Comparar pares','secondary')}</div>
    <div class="pairIntro"><h2>Que nome viste?</h2><p>Segue uma sequência de letras e descobre o nome. Controla a velocidade ou avança ao teu ritmo.</p>${route('leitura','Ler nomes','secondary')}</div>
    </section><aside><section class="card"><h2>Soletra um nome</h2><p>Escolhe um nome e tenta reproduzir cada letra de memória.</p>${route('nomes','Soletrar','secondary')}</section>
    ${progressPanel(s)}</aside></div>`
}
let readerTimer,position,targetName,speed='1500'
const sets=['Ana Eva Lia Ivo Rui Leo','Rita Rute Vera Lara Mara Sara Inês Hugo Nuno','Marta Carla Joana Sofia Tiago Pedro Paulo Vasco']
function readingGame(){
  clearTimeout(readerTimer)
  position=-1
  const group=shuffled(sets)[0].split(' ')
  targetName=shuffled(group.filter(n=>n!==targetName))[0]
  main.innerHTML=heading('Que nome viste?','praticar')+`<div class="card focus readingGame">
   <label>Ritmo <select id="speed"><option value="2400">Lento</option><option value="1500">Normal</option><option value="900">Rápido</option><option value="manual">Letra a letra</option></select></label>
   <div id="frame"><p>Vê os gestos e escolhe o nome que formam. Podes repetir a sequência.</p></div>
   <div id="playback" class="actions">${btn('replay',icon('play')+'Começar','primary')}</div>
   <div id="guesses"></div></div>`
  $('#speed').value=speed
  $('#speed').onchange=e=>{speed=e.target.value;if(position>=0&&$('#playback button'))showLetter(0)}
  main.focus()
}
function showLetter(i,manual=false){
  clearTimeout(readerTimer)
  position=i
  const list=sequence(targetName)
  const ended=i>=list.length
  const step=manual||speed==='manual'
  if(ended){
    $('#frame').innerHTML='<p>Escolhe o nome que acabaste de ver.</p>'
    $('#playback').innerHTML=btn('replay','Repetir','secondary')
    $('#guesses').innerHTML='<div class="actions">'+shuffled([targetName,...shuffled(sets.find(s=>s.split(' ').includes(targetName)).split(' ').filter(n=>n!==targetName)).slice(0,2)]).map(n=>btn('guess:'+n,n,'primary')).join('')+'</div>'
    return
  }
  $('#guesses').innerHTML=''
  $('#frame').innerHTML=picture(list[i].letter,true)+`<p>Letra ${i+1} de ${list.length}</p>`
  $('#playback').innerHTML=step?btn('step',i===list.length-1?'Responder':'Avançar','secondary'):btn('pause','Pausa','secondary')
  if(!step){
    const img=$('#frame img')
    const schedule=()=>{if(img.isConnected&&$('#playback [data-do="pause"]'))readerTimer=setTimeout(()=>showLetter(i+1),Number(speed))}
    if(img.complete)schedule()
    else img.onload=schedule
  }
}
function comparePair(){
  const pair=pairs[pairIndex]
  main.innerHTML=heading('Comparar pares','praticar')+`<div class="card focus compare">
  <div class="sequence">${pairs.map((p,i)=>btn('pair:'+i,p,i===pairIndex?'selected':'')).join('')}</div>
  <div class="comparison">${[...pair].map(l=>`<div><h2>${l}</h2>${picture(l)}<p>${notes[letters.indexOf(l)]}</p></div>`).join('')}</div>
  ${btn('pairtest','Testar este par','primary')}</div>`
}
function review(s){
  main.innerHTML=`<h1>Rever</h1><div class="columns"><section class="card reading">
    <h2>${s.due.length?(s.due.length===1?'Uma letra para rever':s.due.length+' letras para rever'):'Tudo em dia!'}</h2>
    <p>As letras que marcaste ou falhaste aparecem aqui. Quando acertas, a próxima revisão fica marcada para daqui a um, três ou sete dias.</p>
    ${s.due.length?btn('review','Começar revisão','primary'):route('praticar','Fazer uma prática','primary')}
    ${s.next?`<p>Próxima revisão agendada para ${s.next.split('-').reverse().join('/')}.</p>`:''}</section>
    <aside>${progressPanel(s)}</aside></div>`
}
function shuffled(list){
  const arr=[...list]
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[arr[i],arr[j]]=[arr[j],arr[i]]
  }
  return arr
}
function startQuiz(list,review=false){
  quiz={list,i:0,hits:0,review,initial:list.length}
  question()
}
function question(){
  const {list,i,review,initial,hits}=quiz
  const back=review?'rever':'praticar'
  if(i>=list.length){
    main.innerHTML=`<section class="card focus result">${icon('award')}
      <h1>Prática concluída</h1><p>Acertaste à primeira em ${hits} de ${initial}.</p>
      <p>${summary().due.length?'Ainda há letras para rever.':'Já podes descansar ou continuar a praticar.'}</p>
      <div class="actions">${route('rever','Ver revisão','secondary')}${btn('again','Repetir prática','primary')}</div>${reminder()}</section>`
  }else{
    const options=page==='pares'?shuffled(list.slice(0,2)):shuffled([list[i],...shuffled(letters.filter(x=>x!==list[i])).slice(0,3)])
    quiz.answered=false
    main.innerHTML=`<section class="card focus challenge"><div class="line">${route(back,icon('chevron-left')+'Sair','back')}
    <span>${i<initial?(i+1)+' de '+initial:'Repetição '+(i-initial+1)+' de '+(list.length-initial)}</span></div>
    ${meter(i,list.length)}<h1>Que letra é esta?</h1>
    ${picture(list[i],true)}<div class="choices">${options.map(l=>btn('answer:'+l,l)).join('')}</div>
    <div id="feedback" aria-live="polite"></div></section>`
  }
  main.focus({preventScroll:true})
}
function answer(l){
  if(quiz.answered)return
  quiz.answered=true
  const {list,i,initial}=quiz, correct=list[i], hit=correct===l
  if(hit&&i<initial)quiz.hits++
  if(!hit&&i<initial)list.push(correct)
  record(hit?'hit':'miss',correct)
  document.querySelectorAll('.choices button').forEach(b=>{
    b.disabled=true
    b.className=b.textContent===correct?'right':b.textContent===l?'wrong':''
  })
  $('#feedback').innerHTML=`<strong>${hit?'Acertaste!':'É a letra '+correct+'.'}</strong>
    <p>${notes[letters.indexOf(correct)]}</p>${btn('next',i===list.length-1?'Ver resultado':'Seguinte','primary')}`
  $('#feedback button').focus()
}
function progress(s){
  main.innerHTML=`<h1>Progresso</h1><div class="columns"><section class="card">
   <h2>O teu percurso</h2><div class="figures">
    <span><b>${s.done.size} / ${lessons.length}</b>Aulas concluídas</span>
    <span><b>${s.hits} / ${s.total}</b>Respostas certas</span>
    <span><b>${s.days.size}</b>Dias de prática</span></div>
    <p>As letras estudadas estão assinaladas a verde. Seleciona uma letra para abrir a aula.</p>
    <div class="letters">${letters.map(c=>route('alfabeto/'+c,c,s.seen.has(c)?'known':'')).join('')}</div>
   </section><aside>${progressPanel(s)}<article class="card"><h2>O teu histórico</h2>${reminder()}${btn('profile','Gerir progresso','secondary')}</article></aside></div>`
}
function render(){
  clearTimeout(readerTimer)
  const [name,arg]=location.hash.slice(1).split('/')
  page=name||'aprender'
  spell=null
  quiz=null
  shell()
  const s=summary()
  switch(page){
    case 'alfabeto':study(s,arg);break
    case 'nomes':spelling();break
    case 'praticar':practice(s);break
    case 'pares':comparePair();break
    case 'leitura':readingGame();break
    case 'rever':review(s);break
    case 'progresso':progress(s);break
    case 'quiz':startQuiz(arg==='estudadas'&&s.seen.size?shuffled(s.seen):shuffled(letters).slice(0,arg==='26'?26:arg==='10'?10:5));break
    case 'saudacoes':case 'numeros':case 'lingua':guided(page);break
    default:if(Object.hasOwn(topics,page))topic(page);else home(s)
  }
  document.title=main.querySelector('h1').innerText.replaceAll('\n',' ')+' · Entre Gestos'
  window.scrollTo(0,0)
  main.focus({preventScroll:true})
}
function modal(title,content){
  dialog.innerHTML=`<div class="line"><h2 id="modal-title">${title}</h2><button aria-label="Fechar" data-do="close">${icon('x')}</button></div>${content}<p role="status" id="message"></p>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
let transfer=null
function login(mode){
  const registration=mode==='register',reset=mode==='reset'
  const title=reset?'Recuperar acesso':registration?'Criar conta':'Entrar'
  modal(title,`<p>${reset?'Recebe uma ligação por email para alterar a palavra-passe.':'Acede ao teu progresso em qualquer dispositivo.'}</p>
   <form id="login">
   <label>Email<input type="email" name="email" autocomplete="email" required></label>
   ${reset?'':`<label>Palavra-passe<input name="password" type="password" autocomplete="${registration?'new-password':'current-password'}" placeholder="${registration?'Pelo menos 8 caracteres':''}" required minlength="${registration?8:1}"></label>
   <label class="remember"><input name="keep" type="checkbox"> Manter a sessão neste dispositivo pessoal</label>`}
   <button class="primary">${reset?'Enviar ligação':title}</button></form>
   <div class="actions">${mode==='auth'?btn('reset','Esqueci-me da palavra-passe'):''}${btn(mode==='auth'?'register':'auth',mode==='auth'?'Criar conta':'Voltar a entrar')}</div>
   <p class="hint">O Google Firebase trata do acesso e guarda as atividades da conta, com datas e resultados. Os nomes que soletras ficam no dispositivo. Podes também usar um perfil local.</p>`)
  const form=$('#login'),msg=$('#message')
  form.before(msg)
  form.onsubmit=async e=>{
    e.preventDefault()
    const {email,password,keep}=form.elements
    form.querySelector('button').disabled=true
    msg.textContent='A ligar…'
    try{
      await cloud.enter(mode,email.value.trim(),password?.value,keep?.checked)
      if(reset)msg.textContent='Se existir uma conta para este email, receberás uma ligação. Verifica também o correio indesejado.'
      else if([...profiles.values()].some(p=>p.events.length))cloudPanel()
    }catch(err){
      msg.textContent=({
        'auth/invalid-email':'Verifica o email.',
        'auth/network-request-failed':'Sem ligação. Verifica a internet e tenta novamente.',
        'auth/too-many-requests':'Demasiadas tentativas. Tenta novamente mais tarde.',
        'auth/weak-password':'Escolhe uma palavra-passe mais longa.',
        'auth/email-already-in-use':'Tenta entrar ou recuperar o acesso.'
      })[err.code]||'Não foi possível entrar. Verifica os dados ou recupera o acesso.'
    }finally{form.querySelector('button').disabled=false}
  }
}
function cloudPanel(){
  const local=[...profiles.values()].filter(p=>p.events.length)
  modal('A minha conta',`<p class="email">${esc(cloud.user.email)}</p><p class="sync" role="status">${cloud.status}</p>
   <div class="actions">${btn('retry','Sincronizar','secondary')}${btn('signout','Terminar sessão','secondary')}</div>
   ${local.length?`<h3>Já estudaste neste dispositivo?</h3>
   <p>Adiciona apenas o teu perfil local à conta. A cópia neste navegador mantém-se separada.</p>
   <div class="profiles">${local.map(p=>btn('combine:'+p.id,esc(p.name)+' · '+p.events.length+' registos '+icon('plus'),'selected')).join('')}</div>`:''}
   <h3>Cópia de segurança</h3><p>O progresso acompanha a tua conta. Também podes guardar uma cópia privada ou recuperar um ficheiro anterior.</p>
   <div class="actions">${btn('export','Guardar cópia','primary')}${btn('import','Restaurar','secondary')}</div>
   <input type="file" id="file" accept=".json,application/json" hidden>`)
}
function askImport(p){
  transfer=p
  modal('Juntar progresso?',`<p>Vais adicionar as atividades de <strong>${esc(p.name)}</strong> à conta <strong class="email">${esc(cloud.user.email)}</strong>. Os registos repetidos contam uma só vez.</p><p>Esta ação é permanente.</p><div class="actions">${btn('profile','Cancelar','secondary')}${btn('accept','Juntar progresso','primary')}</div>`)
}
async function account(){
  if(cloud.user)return cloudPanel()
  const folder=await folderFor(current.id)?.catch(()=>null)
  modal('Perfis e progresso',`${cloud.enabled?`<p>Continua a aprender em qualquer dispositivo com a tua conta.</p><div class="actions">${btn('auth','Entrar','primary')}${btn('register','Criar conta','secondary')}</div><h3>Perfis locais</h3>`:''}<p>Usa um perfil por pessoa neste navegador. Qualquer pessoa com acesso ao navegador pode mudar de perfil.</p>
   <div class="profiles">${[...profiles.values()].map(p=>btn('switch:'+p.id,icon('user-round')+esc(p.name)+(p.id===current.id?icon('check'):''),p.id===current.id?'selected':'')).join('')}</div>
   <form id="new"><div class="actions"><input placeholder="Novo perfil" aria-label="Nome do novo perfil" required maxlength="32"><button class="secondary">Criar</button></div></form>
   <h3>Cópia de segurança</h3>
   <p>O progresso fica neste navegador. Se limpares os dados ou mudares de dispositivo, precisas de uma cópia para o recuperar.</p>
   <div class="actions">${btn('export',icon('download')+'Guardar cópia','primary')}${btn('import',icon('upload')+'Restaurar','secondary')}</div>
   <input type="file" id="file" accept=".json,application/json" hidden>
   <p>O ficheiro contém o nome do perfil e o histórico de estudo. Restaurar junta as atividades do mesmo perfil sem duplicar respostas.</p>
   ${canLink()?`<h3>Cópia automática</h3><p>${folder?'Pasta selecionada · '+esc(folder.name)+'. Se o navegador retirar a permissão, volta a ligar a pasta.':'Escolhe uma pasta privada, por exemplo no OneDrive. A cópia é atualizada ao estudar enquanto houver permissão. Noutro dispositivo, usa Restaurar.'}</p>
   ${btn(folder?'unlink':'link',icon('folder-sync')+(folder?'Desligar pasta':'Escolher pasta'),'secondary')}`:''}`)
}
function sources(){
  modal('Fontes e créditos',`<h3>Alfabeto manual</h3>
   <p>Pormenores da mão compostos com a fonte educativa LGP 2021, © Sandra Felix Santos, 2021. O traço e a orientação podem variar em relação ao Gestuário.</p>
   ${external('https://olimpiada.maredeciencia.eco.br/wp-content/uploads/2021/11/Material-Dida%CC%81tico-InclusivoComoFazer-030c1c91.pdf#page=15','Material didático inclusivo · p. 15')}
   <p>Ilustrações do Gestuário da Língua Gestual Portuguesa, do Secretariado Nacional para a Reabilitação e Integração das Pessoas com Deficiências, via Wikimedia Commons. As legendas foram ocultadas na apresentação.</p>
   ${external('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')}
   <div class="letters">${letters.map(c=>external(source+c.toLowerCase()+'.jpg',c)).join('')}</div>
   <p>Os desenhos ajudam a reconhecer as letras. Para aprenderes o movimento, consulta as demonstrações e pratica com um docente de LGP. Os exercícios ainda não foram validados por um docente surdo de LGP.</p>
   <h3>Recursos de aprendizagem</h3>
   ${external(alphabetURL,'Abecedário · RTP Ensina')}
   ${Object.values(lessonLinks).map(l=>external(...l)).join('')}
   ${Object.keys(topics).map(k=>external(topicURL(k),topics[k][0]+' · RTP Ensina')).join('')}
   ${external('https://www.infopedia.pt/dicionarios/lingua-gestual/adeus','Adeus na Infopédia')}
   ${external('https://dclgp.dcitizens.eu/','Dicionário Contemporâneo da LGP')}
   <h3>Design</h3><p>A ilustração de boas-vindas foi gerada com IA e é apenas decorativa.</p>
   ${external('assets/lucide-license.txt','Ícones Lucide')}${external('assets/font-license.txt','Plus Jakarta Sans')}&nbsp;`)
}
function switchProfile(p){
  choose(p)
  dialog.close()
  if(location.hash==='#aprender')render()
  else location.hash='aprender'
}
function download(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([encode(current)],{type:'application/json'}))
  a.download='entre-gestos-'+day()+'-'+current.id.slice(0,8)+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
document.addEventListener('change',async e=>{
  if(e.target.id!=='file'||!e.target.files.length)return
  try{
    const f=e.target.files[0]
    const p=decode(await f.text())
    if(cloud.user)return askImport(p)
    if(!profiles.has(p.id)&&[...profiles.values()].some(other=>other.name===p.name)){
      p.name=p.name.slice(0,21)+' · '+p.id.slice(0,6)
    }
    switchProfile(p)
    toast('Progresso recuperado · '+p.name)
  }catch{if($('#message')){
    $('#message').textContent='Não foi possível ler esta cópia. Usa um ficheiro JSON do Entre Gestos.'
    $('#message').scrollIntoView({block:'nearest'})
  }}
})
document.addEventListener('submit',e=>{
  e.preventDefault()
  const form=e.target
  if(form.id==='spelling'){
    spell={list:sequence($('#name').value),i:0}
    steps()
  }
  if(form.id==='tasks')finish(page)
  if(form.id==='new'){
    const name=form.querySelector('input').value.trim()
    if(!name||[...profiles.values()].some(p=>p.name.toLowerCase()===name.toLowerCase()))$('#message').textContent='Escolhe um nome diferente para o novo perfil.'
    else switchProfile(profile(name))
  }
})
document.addEventListener('click',async e=>{
  const link=e.target.closest('a')
  if(link&&link.hash&&link.hash===location.hash){
    e.preventDefault()
    render()
    return
  }
  const action=e.target.closest('[data-do]')?.dataset.do
  if(!action)return
  const [a,k]=action.split(':')
  switch(a){
    case 'replay':showLetter(0);break
    case 'step':showLetter(position+1,true);break
    case 'pause':clearTimeout(readerTimer);$('#playback').innerHTML=btn('step','Avançar','secondary')+btn('replay','Recomeçar','secondary');break
    case 'guess':{
      clearTimeout(readerTimer)
      const correct=k===targetName
      $('#playback').innerHTML=''
      $('#guesses').innerHTML=`<p role="status">${correct?'Acertaste!':'O nome era '+targetName+'.'} Confere a sequência.</p>
        <div class="answerRow">${[...targetName.toUpperCase()].map(l=>`<div>${picture(l)}${l}</div>`).join('')}</div>
        ${btn('another','Outro nome','primary')}`
      $('#frame').replaceChildren()
      break
    }
    case 'another':readingGame();break
    case 'zoom':case 'body':
      modal('Letra '+k,`<div class="enlarged">${a==='zoom'?picture(k):bodyView(k)}</div><p>${notes[letters.indexOf(k)]}</p>${external(alphabetURL,'Ver o movimento na RTP Ensina')}`)
      break
    case 'pair':pairIndex=Number(k);comparePair();break
    case 'pairtest':startQuiz(shuffled(pairs[pairIndex]));break
    case 'recall':recall(k);break
    case 'remember':case 'repeat':{
      const word=deck.shift()
      if(a==='repeat')deck.push(word)
      if(deck.length)recall(page,true)
      else finish(page)
      break
    }
    case 'auth':case 'register':case 'reset':login(a);break
    case 'signout':await cloud.leave();break
    case 'retry':cloud.retry();break
    case 'combine':askImport(profiles.get(k));break
    case 'accept':cloud.importEvents(transfer);transfer=null;cloudPanel();break
    case 'profile':await account();break
    case 'close':dialog.close();break
    case 'sources':sources();break
    case 'switch':switchProfile(profiles.get(k));break
    case 'export':download();break
    case 'import':$('#file').value='';$('#file').click();break
    case 'link':case 'unlink':
      try{
        await linkFolder(a==='link')
        await account()
        $('#message').textContent=a==='link'?'Cópia guardada.':'Pasta desligada. A cópia existente foi mantida.'
      }catch(err){
        if(err.name!=='AbortError'&&$('#message'))$('#message').textContent='Não foi possível atualizar a pasta. Guarda uma cópia manual.'
      }
      break
    case 'study':{
      const before=summary().seen.size
      if(!summary().seen.has(k))record('study',k)
      const s=summary()
      if(s.seen.size===26&&before<26)finish('alfabeto')
      else if(s.seen.size===26&&k==='Z')location.hash='nomes'
      else location.hash='alfabeto/'+(letters[letters.indexOf(k)+1]||letters.find(l=>!s.seen.has(l)))
      break
    }
    case 'flag':if(!summary().due.includes(k))record('flag',k);study(summary(),k);toast('Letra '+k+' guardada em Rever.');break
    case 'jump':spell.i=Number(k);steps();break
    case 'hide':spell.hidden=!spell.hidden;steps();break
    case 'finish':finish(k);spell=null;break
    case 'answer':answer(k);break
    case 'review':startQuiz(shuffled(summary().due),true);break
    case 'next':quiz.i++;question();break
    case 'again':startQuiz(shuffled(quiz.list.slice(0,quiz.initial)),quiz.review);break
  }
})
dialog.addEventListener('close',()=>{if(!dialog.open)dialog.replaceChildren()})
await init()
window.addEventListener('cloud',e=>{
  if(e.detail==='account'){
    dialog.close()
    transfer=null
    render()
  }else if(e.detail==='progress'&&!quiz&&['aprender','progresso','rever'].includes(page)){
    const y=scrollY
    if(page==='rever')review(summary())
    else if(page==='progresso')progress(summary())
    else home(summary())
    scrollTo(0,y)
  }
  document.querySelectorAll('.sync').forEach(el=>el.textContent=cloud.status)
})
try{await cloud.connect()}catch{$('#warning').textContent='Não foi possível iniciar a sincronização. Estás em modo local.'}
window.addEventListener('hashchange',render)
render()


