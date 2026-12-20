import test from 'node:test'
import assert from 'node:assert/strict'
import {createMirror} from '../docs/mirror.js'

function setup(t,openCamera){
  const reported=[]
  const preview={play:async()=>{}}
  const panel={querySelector:()=>preview,remove(){}}
  const host={querySelector:()=>({after(){}}),scrollIntoView(){},classList:{add(){},remove(){}}}
  const button={isConnected:true,closest:()=>host,setAttribute(){}}
  globalThis.document={hidden:false,createElement:()=>panel}
  t.after(()=>delete globalThis.document)
  const mirror=createMirror({openCamera,report:message=>reported.push(message)})
  return {button,mirror,reported,preview}
}
function device(){
  const track={stopped:false,stop(){this.stopped=true},addEventListener(){}}
  return {track,getTracks:()=>[track],getVideoTracks:()=>[track]}
}
test('An active preview never requests audio and stops when the player disappears',async t=>{
  const stream=device()
  const {button,mirror,preview}=setup(t,async options=>{
    assert.equal(options.audio,false)
    return stream
  })
  await mirror.start(button)
  assert.equal(preview.srcObject,stream)
  button.isConnected=false
  mirror.check()
  assert.equal(stream.track.stopped,true)
  assert.equal(preview.srcObject,null)
})
test('Consent arriving after cancellation cannot reopen a camera',async t=>{
  const stream=device()
  const pending=Promise.withResolvers()
  const {button,mirror,preview}=setup(t,()=>pending.promise)
  const opening=mirror.start(button)
  mirror.stop()
  pending.resolve(stream)
  await opening
  assert.equal(stream.track.stopped,true)
  assert.equal(preview.srcObject,null)
})
test('Camera permission denial leaves the lesson usable',async t=>{
  const {button,mirror,reported}=setup(t,async()=>{throw new DOMException('Denied','NotAllowedError')})
  await mirror.start(button)
  assert.equal(reported.length,1)
  assert.equal(button.textContent,'Espelho')
})
