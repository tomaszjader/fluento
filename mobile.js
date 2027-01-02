const darkKey='fluento.dark'
const darkMedia=matchMedia('(prefers-color-scheme: dark)')
function setTheme(dark){
 document.documentElement.classList.toggle('dark',dark)
 document.querySelector('meta[name="theme-color"]').content=dark?'#101116':'#f8f9fc'
 for(const el of document.querySelectorAll('.theme:not(.cloud-button)')){
  el.title=dark?'Włącz jasny motyw':'Włącz ciemny motyw'
  el.setAttribute('aria-label',el.title)
 }
}
function toggleTheme(){
 const dark=!document.documentElement.classList.contains('dark')
 localStorage.setItem(darkKey,String(dark))
 setTheme(dark)
}
function readTheme(){setTheme(localStorage.getItem(darkKey)===null?darkMedia.matches:localStorage.getItem(darkKey)==='true')}
readTheme()
darkMedia.addEventListener('change',readTheme)
window.addEventListener('pageshow',readTheme)
const themeControl=()=>'<button class="theme" onclick="toggleTheme()" title="'+(document.documentElement.classList.contains('dark')?'Włącz jasny motyw':'Włącz ciemny motyw')+'"><em data-lucide="moon"></em><em data-lucide="sun"></em></button>'
function notifyOffline(text){
 let msg=document.getElementById('notice')
 if(!msg){
  msg=document.createElement('div')
  msg.id='notice';msg.role='status';document.body.append(msg)
 }
 msg.textContent=text;msg.hidden=false
 clearTimeout(msg.timer)
 msg.timer=setTimeout(()=>msg.hidden=true,4000)
}
function audioError(err){
 if(err.name==='AbortError')return
 notifyOffline(err.name==='NotAllowedError'?'Dotknij przycisku odsłuchu.':'Brak nagrania. Połącz się z internetem i spróbuj ponownie.')
}
const canCache=location.protocol!=='file:'&&'serviceWorker' in navigator&&isSecureContext
const baseURL=new URL('./',document.currentScript.src)
let installEvent
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 installEvent=event
})
async function installApp(){
 if(installEvent){
  const ev=installEvent;installEvent=null
  await ev.prompt()
 }else document.querySelector('#installHelp').showModal()
}
if(canCache){
 navigator.serviceWorker.register(new URL('sw.js',baseURL)).then(reg=>{
  function offer(){
   if(!navigator.serviceWorker.controller||document.getElementById('update-app'))return
   const b=document.createElement('button')
   b.id='update-app';b.className='primary';b.textContent='Odśwież do nowej wersji'
   b.onclick=()=>{
    if(!reg.waiting)return location.reload()
    navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
    reg.waiting.postMessage('activate')
   }
   document.body.append(b)
  }
  if(reg.waiting)offer()
  const watch=w=>w?.addEventListener('statechange',()=>{if(w.state==='installed')offer()})
  watch(reg.installing)
  reg.addEventListener('updatefound',()=>watch(reg.installing))
 }).catch(()=>notifyOffline('Nie udało się przygotować trybu offline.'))
}
async function cacheLesson(el,n){
 el.disabled=true
 try{
  if(!navigator.serviceWorker.controller)throw Error('pending')
  let count=0
  for(const i of groupIds(n)){
   el.textContent='Zapisywanie · '+count+'/10'
   const url=new URL('bank-audio/'+i+'.mp3',location.href)
   const res=await fetch(url)
   if(!res.ok||!(await caches.match(url)))throw Error('offline')
   count++
  }
  el.textContent='Nagrania zapisane · 10/10'
 }catch(err){
  el.disabled=false;el.textContent='Zapisz nagrania offline'
  notifyOffline(err.message==='pending'?'Trwa przygotowanie aplikacji. Spróbuj za chwilę.':'Sprawdź połączenie i wolne miejsce w telefonie.')
 }
}
