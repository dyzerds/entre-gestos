import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {profile,stats,letters,sequence,merge,encode,decode,uuid,plus} from '../docs/core.js'
import {pictures,details} from '../docs/pictures.js'
import {topics} from '../docs/topics.js'
import {dictionary,films,groups,findWords} from '../docs/videos.js'
import {scenes} from '../docs/scenes.js'
import {lessons} from '../docs/core.js'
import {readFileSync} from 'node:fs'
const event=(kind,key='A',date='2026-12-30')=>({kind,key,date,id:uuid(),t:Date.parse(date)})
test('Each letter has a unique, local illustration',()=>{
  assert.equal(letters.length,26)
  assert.equal(new Set(pictures).size,26)
  assert.equal(new Set(details).size,26)
  for(const name of details)assert(existsSync(new URL('../docs/assets/'+name+'.png',import.meta.url)))
  for(const name of pictures)assert(existsSync(new URL('../docs/assets/'+name+'.jpg',import.meta.url)))
})
test('All lessons can be backed up and are declared in cloud permissions',()=>{
  const rules=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')
  const p=profile()
  for(const [key] of lessons){
    p.events.push(event('lesson',key))
    assert(rules.includes("'"+key+"'"))
  }
  assert.equal(stats(decode(encode(p)).events).done.size,lessons.length)
  for(const k of Object.keys(topics)){
    assert(groups[k]||films[k])
    assert(topics[k][6].split('|').length>=3)
  }
})
test('Video lessons, vocabulary and conversation turns have consistent sources',()=>{
  const ids=dictionary.map(w=>w.id)
  assert.equal(new Set(dictionary.map(w=>w.word)).size,90)
  assert.deepEqual(findWords(' MACA ').map(w=>w.word),['Maçã'])
  assert.deepEqual(findWords('mae').map(w=>w.word),['Mãe'])
  for(const [key] of lessons)assert(groups[key]||films[key]||scenes[key])
  for(const [id,,title] of Object.values(films).flat()){
    ids.push(id)
    assert(title)
  }
  for(const [,,topic,turns] of Object.values(scenes)){
    assert(topics[topic])
    assert(turns.length>=3)
    for(const [id,question,task,...choices] of turns){
      ids.push(id)
      assert(question&&task)
      assert.equal(choices.length,3)
      assert.equal(new Set(choices).size,3)
    }
  }
  assert.equal(new Set(ids).size,ids.length)
  ids.forEach(id=>assert.match(id,/^[\w-]{11}$/))
})
test('Saved signs survive backup and removal wins over an older device copy',()=>{
  const rules=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')
  const a=profile()
  for(const {id} of dictionary){
    a.events.push(event('save',id))
    assert(rules.includes("'"+id+"'"))
  }
  const b=decode(encode(a)),id=dictionary[0].id
  assert.equal(stats(b.events).saved.size,dictionary.length)
  b.events.push(event('unsave',id,'2026-12-31'))
  assert(!stats(merge(decode(encode(b)),a).events).saved.has(id))
  b.events.push(event('save','other'))
  assert.throws(()=>decode(encode(b)))
})
test('Keep repeated letters and display accents, flag unsupported characters',()=>{
  const text=sequence('Ana-María João')
  assert.equal(text.map(x=>x.c).join(''),'AnaMaríaJoão')
  assert.equal(text.map(x=>x.letter).join(''),'ANAMARIAJOAO')
  assert.equal(sequence('Æ')[0].letter,null)
})
test('Review intervals, failures and calendar changes',()=>{
  const e=[event('hit')]
  assert.equal(stats(e,'2026-12-30').next,'2026-12-31')
  e.push(event('hit','A','2026-12-31'))
  assert.equal(stats(e,'2027-01-01').next,'2027-01-03')
  e.push(event('hit','A','2027-01-03'))
  assert.deepEqual(stats(e,'2027-01-10').due,['A'])
  e.push(event('miss','A','2027-01-11'),event('flag','B','2027-01-12'))
  const s=stats(e,'2027-01-12')
  assert.deepEqual(s.due,['A','B'])
  assert.equal(s.hits,3)
  assert.equal(s.total,4)
  assert.equal(plus('2028-02-28',1),'2028-02-29')
})
test('Only explicit study counts, completing the alphabet once',()=>{
  const e=letters.map(l=>event('study',l))
  assert.equal(stats([...e,...e]).done.size,1)
  assert.equal(stats([event('hit')]).seen.size,0)
})
test('Restoring an older copy preserves newer work on both devices',()=>{
  const a=profile('Teste')
  a.events.push(event('study'))
  const b=decode(encode(a))
  b.events.push(event('lesson','nomes'))
  a.events.push(event('hit'))
  assert.equal(merge(merge(a,b),b).events.length,3)
  assert.throws(()=>merge(a,profile()))
})
test('Reject damaged or future records before import',()=>{
  const p=profile()
  p.events.push(event('unknown'))
  assert.throws(()=>decode(encode(p)))
  assert.throws(()=>decode('{"version":99}'))
  assert.throws(()=>decode('broken'))
})
