const toneTrainer=(()=>{
 const lessonsMA=[
  ['Równy','Utrzymaj wysokie „ā” na jednej wysokości. Nie zwiększaj głośności.'],
  ['Wznoszący','Zacznij pośrodku swojej skali i podnieś głos na końcu.'],
  ['Opadająco-wznoszący','Zejdź nisko, a potem podnieś głos. Ćwiczymy pełny ton w izolacji. W zdaniu często słychać tylko niską część.'],
  ['Opadający','Zacznij wysoko i opuść głos szybkim, zdecydowanym ruchem.']
 ]
 let current=0, attempt=null
 const el=id=>document.getElementById('tone-'+id)
 const link=()=>item('mic','green','Trening tonów','Powiedz „ma” i zobacz wykres głosu','toneTrainer.open()')
 function chart(points=[]){
  const line=arr=>arr.map(({x,y})=>(12+x*316).toFixed(1)+','+(132-y*120).toFixed(1)).join(' ')
  const model=Array.from({length:61},(_,i)=>({x:i/60,y:tonePitch.target(current+1,i/60)}))
  return '<svg viewBox="0 0 340 144" role="img" aria-label="Wysokość głosu od początku do końca sylaby">'+
   '<path d="M12 12H328 M12 42H328 M12 72H328 M12 102H328 M12 132H328" stroke="currentColor" opacity=".14"/>'+
   '<polyline class="ideal" points="'+line(model)+'"/>'+
   (points.length?'<polyline class="actual" points="'+line(points)+'"/>':'')+'</svg>'+
   '<div class="spread"><small>Początek</small><small>Koniec</small></div>'+
   '<div class="row"><b class="ideal">Wzór</b>'+(points.length?'<b class="actual">Twój głos</b>':'')+'</div>'
 }
 function open(i=0){
  current=i
  const [char,py,pl]=tones[i], [label,tip]=lessonsMA[i]
  const tabs=tones.map(([,p],j)=>'<button aria-pressed="'+(j===i)+'" onclick="toneTrainer.open('+j+')">'+(j+1)+' · '+p+'</button>').join('')
  card(2,'<div class="tone-lab"><div class="tone-tabs">'+tabs+'</div>'+
   '<h2><span lang="zh-Hans">'+char+'</span> '+py+' · '+pl+'</h2><b>Ton '+(i+1)+' · '+label+'</b><p>'+tip+'</p>'+
   '<div id="tone-plot">'+chart()+'</div><div class="row" id="tone-controls">'+
   btn('Posłuchaj wzoru','toneTrainer.example()','soft')+btn('Nagraj „'+py+'”','toneTrainer.record()','primary')+'</div>'+
   '<div id="tone-result" role="status">Po włączeniu mikrofonu powiedz jedną sylabę „'+py+'”. Masz 3 sekundy.</div>'+
   '<div class="row">'+btn(i===3?'Sprawdź słuch':'Następny ton',i===3?'pair()':'toneTrainer.open('+(i+1)+')','soft')+'</div>'+
   '<details class="rule"><summary>Jak odczytać wykres?</summary><p>Im wyżej biegnie linia, tym wyższy głos. Porównaj kierunek ruchu od lewej do prawej. Wzór jest schematyczny, a nagranie dopasowujemy do Twojej skali i długości sylaby.</p><p>Ocena dotyczy melodii. Nie rozpoznaje słowa ani tego, czy ton 1 jest wystarczająco wysoki w Twojej skali.</p></details>'+
   '<small>Nagranie zostaje na urządzeniu do następnej próby lub wyjścia z ćwiczenia.</small></div>','Trening tonów')
 }
 function release(a){
  clearTimeout(a.timer)
  if(a.recorder?.state==='recording')a.recorder.stop()
  a.stream?.getTracks().forEach(t=>t.stop())
  a.stream=null
 }
 function close(){
  const a=attempt
  if(!a)return
  attempt=null
  release(a)
  if(a.url){
   player.pause()
   player.removeAttribute('src')
   URL.revokeObjectURL(a.url)
  }
  a.context?.close().catch(()=>{})
 }
 function example(){
  if(!attempt?.busy)play(30+current)
 }
 function replay(){
  if(!attempt?.url||attempt.busy)return
  player.onended=null
  player.src=attempt.url
  player.playbackRate=1
  player.play().catch(audioError)
 }
 function controls(active,label='Czekam…'){
  const buttons=el('controls').querySelectorAll('button')
  buttons[0].disabled=active
  buttons[1].disabled=active
  buttons[1].textContent=active?label:'Nagraj ponownie'
 }
 function fail(a,message){
  if(attempt!==a)return
  close()
  controls(false)
  el('result').textContent=message
 }
 async function finish(a,chunks){
  if(attempt!==a)return
  release(a)
  controls(true,'Analizuję…')
  el('result').textContent='Analizuję głos…'
  const blob=new Blob(chunks,{type:a.recorder.mimeType||chunks[0]?.type})
  if(!blob.size)return fail(a,'Brak dźwięku. Sprawdź mikrofon i spróbuj ponownie.')
  a.url=URL.createObjectURL(blob)
  let result
  try{
   const buffer=await a.context.decodeAudioData(await blob.arrayBuffer())
   if(attempt!==a)return
   result=tonePitch.analyze(buffer.getChannelData(0),buffer.sampleRate,current+1)
  }catch(e){
   if(attempt!==a)return
   result={ok:null,hint:e.name==='Error'?e.message:'Nie udało się odczytać nagrania. Spróbuj ponownie w innej przeglądarce.'}
  }
  a.context.close().catch(()=>{})
  a.context=null
  a.busy=false
  controls(false)
  el('plot').innerHTML=chart(result.points)
  const title=result.ok===null?'Bez oceny':result.ok?'Ton pasuje do wzoru':'Spróbuj jeszcze raz'
  el('result').innerHTML='<b>'+title+'</b><p></p>'+btn('Odsłuchaj siebie','toneTrainer.replay()','soft')
  el('result').querySelector('p').textContent=result.hint
  if(result.ok)mark('tone-voice-'+current)
 }
 function stop(){
  const a=attempt
  if(a?.recorder?.state==='recording'){
   controls(true)
   release(a)
  }
 }
 async function record(){
  if(attempt?.busy)return
  close()
  player.pause()
  const a=attempt={busy:true}
  controls(true)
  el('plot').innerHTML=chart()
  const Context=window.AudioContext||window.webkitAudioContext
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder||!Context)
   return fail(a,'Mikrofon wymaga obsługiwanej przeglądarki i bezpiecznego połączenia. Otwórz Fluento przez HTTPS.')
  el('result').textContent='Zezwól na użycie mikrofonu, a potem poczekaj na sygnał na ekranie.'
  try{
   a.context=new Context()
   const stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(attempt!==a){stream.getTracks().forEach(t=>t.stop());return}
   a.stream=stream
   const recorder=a.recorder=new MediaRecorder(stream)
   const chunks=[]
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onstop=()=>finish(a,chunks)
   recorder.onerror=()=>fail(a,'Nagrywanie przerwane. Sprawdź mikrofon i spróbuj ponownie.')
   recorder.start()
   controls(true,'● Mów teraz')
   a.timer=setTimeout(stop,3000)
   el('result').innerHTML='<b>● Mów teraz · '+tones[current][1]+'</b>'+btn('Zakończ nagranie','toneTrainer.stop()','soft')
  }catch(e){
   fail(a,e.name==='NotAllowedError'?'Brak zgody na mikrofon. Zezwól na dostęp w ustawieniach strony i ponów próbę.':'Nie można uruchomić mikrofonu. Sprawdź urządzenie i zamknij inne aplikacje nagrywające.')
  }
 }
 function interrupt(){
  if(attempt?.busy)fail(attempt,'Nagranie przerwane. Spróbuj ponownie.')
 }
 window.addEventListener('pagehide',interrupt)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
 return {open,record,stop,close,example,replay,link}
})()
