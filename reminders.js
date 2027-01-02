const reminders=(()=>{
 const user=progressStore.profile,key='fluento.push.'+user
 const local=()=>JSON.parse(localStorage.getItem(key)||'null')
 function form(){
  const title='<h3>Przypomnienia na tym urządzeniu</h3>'
  if(!user)return title+btn('Zaloguj się, aby włączyć','fluentoSync.panel()','soft')
  if(!('PushManager' in window&&'Notification' in window&&canCache))return title+'Otwórz aplikację w przeglądarce z obsługą powiadomień. Na iPhonie dodaj ją do ekranu początkowego.'
  const prefs=local()
  return title+'<p>Raz dziennie, jeśli czekają powtórki w którymkolwiek kursie. Serwer zapisze subskrypcję tego urządzenia, strefę czasową i harmonogram.</p><input aria-label="Godzina przypomnienia" id="push-time" type="time" value="'+(prefs?.time||'18:00')+'"><div class="days-push">'+['Pn','Wt','Śr','Cz','Pt','So','Nd'].map((day,i)=>'<label><input type="checkbox" value="'+((i+1)%7)+'" '+(!prefs||prefs.weekdays.includes((i+1)%7)?'checked':'')+'>'+day+'</label>').join('')+'</div>'+btn(prefs?'Zaktualizuj godzinę i dni':'Włącz powiadomienia','reminders.change(true,this)','primary')+(prefs?btn('Wyłącz powiadomienia','reminders.change(false,this)','soft'):'')
 }
 async function disable(){
  const prefs=local()
  if(!prefs)return
  const {error}=await fluentoSync.getClient().from('fluento_reminders').delete().eq('user_id',user).eq('device',prefs.device)
  const reg=await navigator.serviceWorker?.getRegistration()
  const sub=await reg?.pushManager?.getSubscription()
  if(sub)await sub.unsubscribe()
  if(error)throw error
  localStorage.removeItem(key)
 }
 async function change(on,button){
  button.disabled=true
  try{
   if(!user||user!==progressStore.owner())throw Error()
   if(on){
    const time=$('#push-time').value
    const weekdays=[...document.querySelectorAll('.days-push input:checked')].map(e=>+e.value)
    if(!time||!weekdays.length)return notifyOffline('Wybierz godzinę i przynajmniej jeden dzień.')
    if(await Notification.requestPermission()!=='granted')return notifyOffline('Zezwól na powiadomienia w ustawieniach urządzenia.')
    const api=fluentoSync.getClient()
    const {data,error}=await api.functions.invoke('reminders',{body:{}})
    if(error||!data?.publicKey)throw Error()
    const reg=await navigator.serviceWorker.getRegistration()
    if(!reg?.active)throw Error()
    const device=local()?.device||crypto.randomUUID()
    const previous=await reg.pushManager.getSubscription()
    const sub=previous||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:data.publicKey})
    const [h,m]=time.split(':').map(Number)
    try{
     const res=await api.from('fluento_reminders').upsert({user_id:user,device,subscription:sub.toJSON(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone,minute_of_day:h*60+m,weekdays})
     if(res.error)throw res.error
     localStorage.setItem(key,JSON.stringify({device,time,weekdays}))
    }catch(e){if(!previous)await sub.unsubscribe();throw e}
   }else await disable()
   learn.settings()
   notifyOffline(on?'Przypomnienia włączone.':'Przypomnienia wyłączone.')
  }catch{notifyOffline('Nie udało się zapisać ustawień. Sprawdź dostęp do internetu i uprawnienia.')}
  finally{button.disabled=false}
 }
 return {form,disable,change}
})()
