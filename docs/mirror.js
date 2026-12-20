// The camera stream belongs to one player. Never ask for a microphone or
// attach the stream to storage, a network connection or the embedded iframe.
export function createMirror({openCamera,report}){
  let active=null
  function stop(){
    const session=active
    active=null
    if(!session)return
    session.stream?.getTracks().forEach(track=>track.stop())
    session.preview.srcObject=null
    session.panel.remove()
    session.button.disabled=false
    session.button.setAttribute('aria-pressed','false')
    session.button.textContent='Espelho'
    session.host.classList.remove('mirroring')
  }
  async function start(button){
    stop()
    if(!button.isConnected)return
    const host=button.closest('.player')
    const panel=document.createElement('div')
    panel.className='mirror'
    panel.innerHTML='<video autoplay muted playsinline aria-label="A tua imagem ao espelho"></video><strong>Espelho · só neste dispositivo</strong>'
    const preview=panel.querySelector('video')
    const session=active={host,button,panel,preview}
    button.textContent='Cancelar câmara'
    button.setAttribute('aria-pressed','true')
    try{
      const stream=await openCamera({video:{facingMode:'user'},audio:false})
      if(session!==active||!button.isConnected||document.hidden){
        stream.getTracks().forEach(track=>track.stop())
        if(active===session)stop()
        return
      }
      session.stream=stream
      for(const track of stream.getVideoTracks()){
        track.addEventListener('ended',()=>{if(session===active)stop()},{once:true})
      }
      host.classList.add('mirroring')
      host.querySelector('iframe').after(panel)
      button.textContent='Desligar câmara'
      preview.muted=true
      preview.srcObject=stream
      await preview.play()
      if(session===active)host.scrollIntoView({block:'nearest'})
    }catch(error){
      if(session!==active)return
      stop()
      report(error.name==='NotAllowedError'?'A câmara não tem permissão. Podes continuar sem espelho.':'Não foi possível abrir a câmara. Podes continuar sem espelho.')
    }
  }
  return {start,stop,check:()=>{if(active&&!active.button.isConnected)stop()}}
}
