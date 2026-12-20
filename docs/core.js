import {topicLessons} from './topics.js'
import {sceneLessons} from './scenes.js'
import {clipsById} from './videos.js'
export const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
export const lessons = [
  ['alfabeto','Alfabeto manual','26 letras','case-upper','blue'],
  ['nomes','Soletrar nomes','Exercício interativo','pencil-line','gold'],
  ['saudacoes','Saudações e despedidas','2 gestos em contexto','hand','mint'],
  ['numeros','Números de 1 a 10','10 números','hash','pink'],
  ['lingua','Conhecer a LGP','Língua e cultura','messages-square','blue'],
  ...topicLessons,...sceneLessons
]
export const day = (date=new Date()) => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
export function plus(d,n){
  const date = new Date(d+'T12:00:00')
  date.setDate(date.getDate()+n)
  return day(date)
}
export function sequence(text){
  return Array.from(text.normalize('NFC')).filter(c=>!/[\s'-]/.test(c)).map(c=>{
    const base=c.normalize('NFD')[0].toUpperCase()
    return {c, letter: /^[a-záàâãéêíóôõúüç]$/i.test(c) ? base : null}
  })
}
export function stats(events, today=day()){
  const days=new Set(), done=new Set(), seen=new Set(), saved=new Set(), schedule={}
  let hits=0, total=0, last
  for(const e of [...events].sort((a,b)=>a.t-b.t || a.id.localeCompare(b.id))){
    days.add(e.date)
    if(e.kind==='lesson') done.add(e.key)
    if(e.kind==='save')saved.add(e.key)
    if(e.kind==='unsave')saved.delete(e.key)
    if(e.kind==='study'){
      seen.add(e.key)
      last=e.key
    }
    if(['hit','miss','flag'].includes(e.kind)){
      const hit=e.kind==='hit'
      if(hit) hits++
      if(e.kind!=='flag') total++
      const stage=hit ? Math.min((schedule[e.key]?.stage||0)+1,3) : 0
      schedule[e.key]={stage,due:plus(e.date,[0,1,3,7][stage])}
    }
  }
  if(seen.size===26)done.add('alfabeto')
  const ordered=Object.keys(schedule).sort((a,b)=>schedule[a].due.localeCompare(schedule[b].due))
  const due=ordered.filter(l=>schedule[l].due<=today)
  return {days,done,seen,saved,last,hits,total,due,next:schedule[ordered[due.length]]?.due}
}
export const uuid=()=>crypto.randomUUID()
export const profile=(name='O meu perfil')=>({name,id:uuid(),events:[]})
export const encode=p=>JSON.stringify({app:'entre-gestos',version:1,profile:p})
export function decode(text){
  const data=JSON.parse(text), p=data?.profile
  const validID=x=>typeof x==='string' && /^[a-f0-9-]{36}$/.test(x)
  if(data?.app!=='entre-gestos'||data.version!==1||!validID(p?.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>32||!Array.isArray(p.events))throw Error('perfil')
  const ids=new Set()
  const events=p.events.map(e=>{
    const keyOK=e.kind==='lesson' ? lessons.some(l=>l[0]===e.key)
      : ['save','unsave'].includes(e.kind) ? clipsById.has(e.key)
      : ['study','hit','miss','flag'].includes(e.kind)&&letters.includes(e.key)
    if(!validID(e.id)||ids.has(e.id)||!keyOK||!Number.isSafeInteger(e.t)||e.t<0||e.t>8640000000000000||typeof e.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(e.date)||plus(e.date,0)!==e.date)throw Error('atividade')
    ids.add(e.id)
    return {id:e.id,t:e.t,date:e.date,kind:e.kind,key:e.key}
  })
  return {id:p.id,name:p.name,events}
}
export function merge(a,b){
  if(!a)return b
  if(a.id!==b.id)throw Error('perfil diferente')
  return {...a,events:[...new Map([...a.events,...b.events].map(e=>[e.id,e])).values()]}
}
