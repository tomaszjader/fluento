const fluentoSync=(()=>{
 const store=progressStore
 const base=new URL('./',document.currentScript.src)
 const ownerKey='fluento.owner'
 const profile=store.profile
 const courses=Object.keys(store.keys)
 const provider=window.createFluentoClient
 let client,timer,running,again=false
 let message=profile?'Postępy zapisane na tym urządzeniu.':'Uczysz się jako gość. Postępy są na tym urządzeniu.'
 const getClient=()=>client??=provider()
 const label=()=>document.getElementById('cloud-status')
 function status(value){
  message=value
  if(label())label().textContent=value
 }
 function local(course,id){return store.read(course,id)}
 const empty=data=>store.equal(store.clean(data),store.clean())
 function profileKey(id){return 'fluento.cloud.'+id}
 function metadata(id){return JSON.parse(localStorage.getItem(profileKey(id))||'{}')}
 function setMeta(id,fields){
  localStorage.setItem(profileKey(id),JSON.stringify({...metadata(id),...fields}))
 }
 function schedule(){
  if(!profile)return
  if(running)again=true
  setMeta(profile,{dirty:true})
  status('Zapisano lokalnie. Oczekuje na synchronizację.')
  clearTimeout(timer)
  timer=setTimeout(sync,1800)
 }
 // Compare-and-swap on each course. A revision conflict fetches the new
 // server state before retrying. Never acknowledge edits made mid-request.
 async function exchange(api,id,course){
  for(let tries=0;tries<4;tries++){
   if(store.owner()!==id)return
   const {data:row,error}=await api.from('fluento_progress').select('revision,progress')
    .eq('user_id',id).eq('course',course).maybeSingle()
   if(error)throw error
   if(store.owner()!==id)return
   const snapshot=local(course,id)
   if(!row&&empty(snapshot))return
   const combined=store.merge(row?.progress||{},snapshot)
   if(!row||!store.equal(store.clean(row.progress),store.clean(combined))){
    const table=api.from('fluento_progress')
    const write=row
     ?table.update({progress:combined,revision:row.revision+1}).eq('user_id',id).eq('course',course).eq('revision',row.revision)
     :table.insert({user_id:id,course,progress:combined})
    const saved=await write.select('revision').maybeSingle()
    if(saved.error?.code==='23505')continue
    if(saved.error)throw saved.error
    if(!saved.data)continue
   }
   if(store.owner()!==id)return
   if(!store.equal(local(course,id),snapshot))continue
   store.apply(course,id,combined)
   return
  }
  throw Error('concurrent changes')
 }
 async function run(){
  if(!provider||!profile||store.owner()!==profile)return
  if(!navigator.onLine){status('Bez internetu. Wznowimy synchronizację po połączeniu.');return}
  status('Synchronizuję postępy…')
  const api=getClient()
  const {data,error}=await api.auth.getSession()
  if(error||data.session?.user?.id!==profile){
   status('Zaloguj się ponownie, aby wznowić synchronizację.')
   return
  }
  for(const course of courses)await exchange(api,profile,course)
  if(store.owner()!==profile)return
  if(again)return
  setMeta(profile,{dirty:false,last:Date.now()})
  status('Zsynchronizowano · '+new Date().toLocaleString('pl-PL'))
 }
 function sync(){
  if(running){again=true;return running}
  running=(async()=>{
   do{
    again=false
    try{await run()}catch{
     status('Nie udało się połączyć. Dane pozostały na urządzeniu. Spróbuj ponownie.')
    }
   }while(again)
  })().finally(()=>{running=null})
  return running
 }
 function button(){
  return '<button class="theme cloud-button" type="button" aria-label="Konto i synchronizacja" title="Konto i synchronizacja" onclick="fluentoSync.panel()"><em data-lucide="cloud"></em></button>'
 }
 async function login(importGuest){
  if(!provider||!navigator.onLine)return status('Połącz się z internetem i spróbuj ponownie.')
  sessionStorage.setItem('fluento.login',JSON.stringify({importGuest,started:Date.now()}))
  try{
   const {error}=await getClient().auth.signInWithOAuth({provider:'google',options:{redirectTo:new URL('auth.html',base).href}})
   if(error)throw error
  }catch{
   sessionStorage.removeItem('fluento.login')
   status('Nie udało się rozpocząć logowania. Sprawdź połączenie.')
  }
 }
 async function callback(){
  try{
   const pending=JSON.parse(sessionStorage.getItem('fluento.login')||'null')
   const query=new URLSearchParams(location.search)
   if(!provider||!pending||!query.has('code')||Date.now()-pending.started>900000)throw Error()
   const api=getClient()
   const {data,error}=await api.auth.exchangeCodeForSession(query.get('code'),{flowId:query.get('sb_flow_id')||undefined})
   history.replaceState(null,'',location.pathname)
   if(error||!data.session?.user?.id)throw Error()
   const id=data.session.user.id
   if(pending.importGuest&&!profile&&store.owner()===''){
    for(const course of courses){
     const guest=local(course,'')
     if(!empty(guest))store.write(course,id,store.merge(local(course,id),guest))
    }
   }
   setMeta(id,{dirty:true})
   localStorage.setItem(ownerKey,id)
   location.replace(new URL('index.html',base).href)
  }catch{
   history.replaceState(null,'',location.pathname)
   document.getElementById('login-result').textContent='Logowanie nie powiodło się. Wróć do aplikacji i ponów próbę w tej samej przeglądarce.'
  }finally{sessionStorage.removeItem('fluento.login')}
 }
 async function logout(){
  if(running)await running
  if(store.owner()!==profile)return location.reload()
  if(metadata(profile).dirty&&!confirm('Część postępów może być tylko na tym urządzeniu. Pozostanie dostępna po ponownym zalogowaniu na to konto. Wylogować?'))return
  clearTimeout(timer)
  if(provider){
   try{
    if(typeof reminders!=='undefined')await reminders.disable()
    const {error}=await getClient().auth.signOut({scope:'local'})
    if(error)throw error
   }catch{return status('Nie udało się zakończyć sesji. Połącz się z internetem i spróbuj ponownie.')}
  }
  localStorage.removeItem(ownerKey)
  location.reload()
 }
 function panel(){
  document.getElementById('cloud-dialog')?.remove()
  const d=document.createElement('dialog')
  d.id='cloud-dialog'
  const hasGuest=!profile&&courses.some(course=>!empty(local(course,'')))
  d.innerHTML='<h2>Konto i synchronizacja</h2><p id="cloud-status" role="status"></p>'+
   (!provider?'<p>Logowanie nie jest jeszcze skonfigurowane w tej wersji aplikacji.</p>':
    profile?'<p id="cloud-account"></p><button id="sync-now" class="primary">Synchronizuj teraz</button><button id="logout" class="soft">Wyloguj się</button>':
    '<p>Po zalogowaniu postępy, notatki i terminy powtórek z czterech kursów będą przechowywane na Twoim koncie. Nagrania głosu pozostają na urządzeniu.</p>'+
    (hasGuest?'<label><input id="import-guest" type="checkbox"> Dołącz postępy i notatki gościa z tego urządzenia. Lokalna kopia pozostanie w trybie gościa.</label>':''))+
   (provider?'<button id="cloud-login" class="install">'+(profile?'Zaloguj ponownie':'Kontynuuj z Google')+'</button>':'')+
   '<form method="dialog"><button class="install">Zamknij</button></form>'
  document.body.append(d)
  const last=profile&&metadata(profile).last
  label().textContent=message+(last&&!message.startsWith('Zsynchronizowano')?' Ostatni zapis w chmurze · '+new Date(last).toLocaleString('pl-PL'):'')
  if(provider){
   d.querySelector('#cloud-login').onclick=()=>login(!!d.querySelector('#import-guest')?.checked)
   if(profile){
    d.querySelector('#sync-now').onclick=sync
    d.querySelector('#logout').onclick=logout
    getClient().auth.getSession().then(({data})=>{
     if(data.session?.user?.id===profile)d.querySelector('#cloud-account').textContent=data.session.user.email
    })
   }
  }
  d.showModal()
 }
 if(!location.pathname.endsWith('/auth.html')){
  store.subscribe(schedule)
  window.addEventListener('storage',e=>{if(e.key===ownerKey)location.reload()})
  window.addEventListener('pageshow',()=>{if(store.owner()!==profile)location.reload()})
  if(profile&&provider){
   window.addEventListener('online',sync)
   document.addEventListener('visibilitychange',()=>{if(!document.hidden||metadata(profile).dirty)sync()})
   window.addEventListener('load',sync)
  }
 }
 return {button,panel,callback,sync,getClient}
})()
