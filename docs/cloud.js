import {config} from './cloud-config.js'
import {decode,encode,profile,merge} from './core.js'
import {useAccount} from './storage.js'

const testing=['localhost','127.0.0.1'].includes(location.hostname)
export const enabled=testing||Boolean(config)
export let status='',user=null
let sdk,auth,db,stop,active
const change=(kind)=>window.dispatchEvent(new CustomEvent('cloud',{detail:kind}))
function state(message){
  status=message
  change('status')
}
function remember(s){
  try{
    // One cache per uid. This never enters the shared guest profile list.
    const raw=localStorage.getItem(s.key)
    if(raw){
      const other=decode(raw)
      const known=new Set(s.p.events.map(e=>e.id))
      for(const event of other.events)if(!known.has(event.id))s.p.events.push(event)
    }
    localStorage.setItem(s.key,encode(s.p))
    s.cache=true
  }catch{s.cache=false}
}
function report(s){
  if(active!==s)return
  const unsaved=s.p.events.some(e=>!s.saved.has(e.id))
  if(s.failed)return state('Erro ao sincronizar. Tenta novamente ou guarda uma cópia.')
  if(!navigator.onLine||s.offline)return state(s.cache?'Sem ligação · guardado neste dispositivo':'Sem ligação · guarda uma cópia antes de sair')
  if(!s.ready||s.writing||unsaved)return state('A sincronizar…')
  state('Sincronizado')
}
async function flush(s){
  if(s!==active||!s.ready||s.writing||s.failed||auth.currentUser?.uid!==s.uid)return
  const todo=s.p.events.filter(e=>!s.saved.has(e.id)).slice(0,200)
  if(!todo.length)return report(s)
  s.writing=true
  report(s)
  try{
    const batch=sdk.writeBatch(db)
    for(const e of todo)batch.set(sdk.doc(s.ref,e.id),e)
    await batch.commit()
    for(const e of todo)s.saved.add(e.id)
  }catch{s.failed=true}
  s.writing=false
  report(s)
  if(!s.failed)flush(s)
}
function subscribe(s){
  stop?.()
  s.failed=false
  s.ready=false
  report(s)
  stop=sdk.onSnapshot(s.ref,{includeMetadataChanges:true},snap=>{
    if(active!==s)return
    const before=s.p.events.length, seen=new Set(s.p.events.map(e=>e.id))
    for(const c of snap.docChanges()){
      if(c.type==='removed')continue
      const e=c.doc.data()
      if(!seen.has(e.id)){
        try{
          const checked=decode(encode({...s.p,events:[e]}))
          s.p.events.push(checked.events[0])
          seen.add(e.id)
        }catch{continue}
      }
    }
    s.offline=snap.metadata.fromCache
    if(!s.offline){
      s.ready=true
      for(const d of snap.docs)if(!d.metadata.hasPendingWrites)s.saved.add(d.id)
    }
    remember(s)
    if(s.p.events.length!==before)change('progress')
    report(s)
    flush(s)
  },()=>{if(s===active){s.failed=true;report(s)}})
}
function activate(account){
  stop?.()
  user=account
  active=null
  status=''
  if(!user){
    useAccount(null)
    change('account')
    return
  }
  const uid=user.uid, key='entre-gestos.cloud.v1.'+uid
  let p=profile('A minha conta')
  try{const data=localStorage.getItem(key);if(data)p=decode(data)}catch{}
  const s=active={p,uid,key,saved:new Set(),ref:sdk.collection(db,'learners',uid,'events')}
  useAccount(p,()=>{remember(s);report(s);flush(s)})
  change('account')
  subscribe(s)
}
export async function connect(){
  if(!enabled)return
  sdk=await import('./assets/firebase.js')
  const app=sdk.initializeApp(testing?{projectId:'demo-entre-gestos',apiKey:'demo',appId:'demo'}:config)
  auth=sdk.initializeAuth(app,{persistence:[sdk.browserSessionPersistence,sdk.browserLocalPersistence]})
  db=sdk.getFirestore(app)
  if(testing){
    sdk.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true})
    sdk.connectFirestoreEmulator(db,'127.0.0.1',8086)
  }
  auth.languageCode='pt'
  await new Promise(resolve=>sdk.onAuthStateChanged(auth,account=>{activate(account);resolve()}))
  window.addEventListener('online',()=>{if(active)retry()})
  window.addEventListener('offline',()=>{if(active)report(active)})
  window.addEventListener('storage',e=>{
    if(active&&e.key===active.key&&e.newValue){
      const n=active.p.events.length
      try{
        const joined=merge(active.p,decode(e.newValue))
        active.p.events=joined.events
        if(n!==joined.events.length){change('progress');flush(active)}
      }catch{}
    }
  })
}
export async function enter(mode,email,password,keep){
  if(mode==='reset')return sdk.sendPasswordResetEmail(auth,email)
  await sdk.setPersistence(auth,keep?sdk.browserLocalPersistence:sdk.browserSessionPersistence)
  const fn=mode==='register'?sdk.createUserWithEmailAndPassword:sdk.signInWithEmailAndPassword
  return fn(auth,email,password)
}
export function importEvents(p){
  const s=active
  if(!s||auth.currentUser?.uid!==s.uid)return
  s.p.events=merge(s.p,{...p,id:s.p.id}).events
  remember(s)
  report(s)
  flush(s)
  change('progress')
}
export function retry(){if(active)subscribe(active)}
export async function leave(){
  if(!active)return
  const s=active
  const pending=s.p.events.some(e=>!s.saved.has(e.id))
  if(pending&&!confirm('Ainda há atividades por sincronizar. Guarda uma cópia antes de sair. Queres sair mesmo assim?'))return
  await sdk.signOut(auth)
  if(!pending)try{localStorage.removeItem(s.key)}catch{}
}
