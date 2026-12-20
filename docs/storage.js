import {profile,encode,decode,merge,uuid,day} from './core.js'

const prefix='entre-gestos.v1.'
export const profiles=new Map()
export let current
let guest, pushEvent
export function useAccount(p,saveCloud){
  if(p&&!pushEvent)guest=current
  current=p||guest||current
  pushEvent=saveCloud
}
let db, pending=Promise.resolve()
const warn=msg=>{document.querySelector('#warning').textContent=msg}
const request=r=>new Promise((resolve,reject)=>{
  r.onsuccess=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
})
const complete=tx=>new Promise((resolve,reject)=>{
  tx.oncomplete=resolve
  tx.onabort=tx.onerror=()=>reject(tx.error)
})
function add(p){
  profiles.set(p.id,merge(profiles.get(p.id),p))
  if(current?.id===p.id)current=profiles.get(p.id)
}
function localRead(id){
  const text=localStorage.getItem(prefix+id)
  if(text)add(decode(text))
}
export async function init(){
  let selected
  try{
    selected=localStorage.getItem(prefix+'active')
    for(const key of Object.keys(localStorage)){
      if(key.startsWith(prefix)&&key!==prefix+'active')localRead(key.slice(prefix.length))
    }
  }catch{warn('Há dados locais indisponíveis. Guarda uma cópia do teu progresso.')}
  try{
    const open=indexedDB.open('entre-gestos',1)
    open.onupgradeneeded=()=>{
      open.result.createObjectStore('profiles')
      open.result.createObjectStore('folders')
    }
    db=await request(open)
    for(const text of await request(db.transaction('profiles').objectStore('profiles').getAll())) add(decode(text))
  }catch{db=null}
  choose(profiles.get(selected)||profiles.values().next().value||profile())
}
export function choose(p){
  add(p)
  current=profiles.get(p.id)
  try{localStorage.setItem(prefix+'active',p.id)}catch{}
  return save(p.id)
}
export function record(kind,key){
  current.events.push({kind,key,t:Date.now(),date:day(),id:uuid()})
  if(pushEvent)return pushEvent()
  return save(current.id)
}
function save(id){
  let local=false
  try{
    localRead(id)
    localStorage.setItem(prefix+id,encode(profiles.get(id)))
    local=true
  }catch{}
  pending=pending.then(async()=>{
    let stored=false
    if(db)try{
      const tx=db.transaction('profiles','readwrite')
      const table=tx.objectStore('profiles')
      const raw=await request(table.get(id))
      if(raw)add(decode(raw))
      table.put(encode(profiles.get(id)),id)
      await complete(tx)
      stored=true
    }catch{}
    if(!stored&&!local)warn('O progresso só está nesta sessão. Descarrega uma cópia antes de sair.')
    if(db)try{
      const folder=await folderFor(id)
      if(folder)await writeBackup(folder,id)
    }catch{warn('Cópia automática em pausa. Volta a escolher a pasta no perfil ou descarrega uma cópia.')}
  }).catch(()=>warn('Erro ao guardar. Descarrega uma cópia no perfil.'))
  return pending
}
export function folderFor(id){
  return db && request(db.transaction('folders').objectStore('folders').get(id))
}
export const canLink=()=>Boolean(db&&window.showDirectoryPicker)
async function writeBackup(folder,id){
  const write=async()=>{
    if(await folder.queryPermission({mode:'readwrite'})!=='granted') throw Error('acesso')
    const handle=await folder.getFileHandle('entre-gestos-'+id+'.json',{create:true})
    const file=await handle.getFile()
    const combined=file.size ? merge(profiles.get(id),decode(await file.text())) : profiles.get(id)
    const stream=await handle.createWritable()
    await stream.write(encode(combined))
    await stream.close()
  }
  if(navigator.locks)await navigator.locks.request(prefix+id,write)
  else await write()
}
export async function linkFolder(enable){
  const id=current.id
  const folder=enable ? await window.showDirectoryPicker({mode:'readwrite'}) : null
  await pending
  if(folder)await writeBackup(folder,id)
  const tx=db.transaction('folders','readwrite')
  const store=tx.objectStore('folders')
  if(folder)store.put(folder,id)
  else store.delete(id)
  await complete(tx)
  document.querySelector('#warning').textContent=''
}
window.addEventListener('storage',e=>{
  if(e.key?.startsWith(prefix)&&e.key!==prefix+'active'&&e.newValue){
    try{add(decode(e.newValue))}catch{}
  }
})
