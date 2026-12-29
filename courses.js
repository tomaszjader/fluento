const courses={
 '#angielski':['en','Angielski','angielsku','Today'],
 '#rosyjski':['ru','Rosyjski','rosyjsku','Сегодня'],
 '#hiszpanski':['es','Hiszpański','hiszpańsku','Hoy']
}
const course=courses[location.hash]
const [lang,language,adverb,today]=course||[]
const synthetic=lang==='ru'||lang==='es'
const storageKey=synthetic?'fluento.'+lang:'fluento'
let utterance
function stopSpeech(){
 if(!utterance)return
 utterance=null
 speechSynthesis.cancel()
}
function speak(text,rate){
 stopSpeech()
 const missing=()=>notifyOffline('Brak odsłuchu. Sprawdź głosy języka '+(lang==='ru'?'rosyjskiego':'hiszpańskiego')+' w ustawieniach urządzenia.')
 if(!window.speechSynthesis)return missing()
 const voice=utterance=new SpeechSynthesisUtterance(text)
 voice.lang=lang==='ru'?'ru-RU':'es-ES'
 voice.rate=rate
 voice.onerror=()=>{if(utterance===voice)missing()}
 voice.onend=()=>{if(utterance===voice){utterance=null;player.onended?.()}}
 speechSynthesis.speak(voice)
}
window.addEventListener('pagehide',stopSpeech)
