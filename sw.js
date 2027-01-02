// Bump the shell version when changing application files. Audio is cached separately.
const prefix='fluento-'+self.registration.scope
const shell=prefix+'-shell-10', sound=prefix+'-audio-1'
const root=new URL('./',self.location.href)
const assets=['study-sdk.js','reminders.js','learning.js','launch.js','progress.js','sync-client.js','sync.js','reviews.js','courses.js','translations.js','es/words.js','ru/words.js','es/city.svg','ru/city.svg','index.html','manifest.webmanifest','icon-192.png','icon-512.png','favicon.svg','favicon.ico','jezyki.css','angielski.css','mobile.css','mobile.js','london.svg','chinski/pekin.svg','chinski/index.html']
assets.push('chinski/tone-pitch.js','chinski/tone-trainer.js','chinski/tone-trainer.css')
const toneAudio=[30,31,32,33].map(i=>'chinski/audio/'+i+'.mp3')
const introAudio=Array.from({length:55},(_,i)=>'chinski/intro/'+i+'.mp3')
for(const folder of ['','chinski/']){
 for(const file of ['app.js','bank.js','data.js','metody.js','icons.js','slowa.js','paczki.js','packs.css'])assets.push(folder+file)
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell)
 await cache.addAll(assets.concat(introAudio,toneAudio).map(file=>new Request(new URL(file,root),{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix+'-shell-')&&key!==shell)await caches.delete(key)
 await self.clients.claim()
})()))
async function audioResponse(request,cacheName=sound){
 const cache=await caches.open(cacheName)
 let full=await cache.match(request.url)
 if(!full){
  full=await fetch(request.url)
  if(full.status!==200)return full
  try{await cache.put(request.url,full.clone())}catch{}
 }
 const range=request.headers.get('range')
 if(!range)return full
 const match=/^bytes=(\d+)-(\d*)$/.exec(range)
 if(!match)return full
 const blob=await full.blob(),start=Number(match[1])
 const end=match[2]?Math.min(Number(match[2]),blob.size-1):blob.size-1
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
 return new Response(blob.slice(start,end+1),{status:206,headers:{
  'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Accept-Ranges':'bytes',
  'Content-Length':String(end-start+1),'Content-Type':blob.type
 }})
}
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(root.href))return
 const path=new URL(req.url).pathname.slice(root.pathname.length).replace(/^(chinski\/|)$/,'$1index.html')
 if(introAudio.includes(path)||toneAudio.includes(path)){
  event.respondWith(audioResponse(req,shell).catch(()=>new Response(null,{status:503})))
 }else if(/^(chinski\/)?(bank-)?audio\/\d+\.(mp3|wav)$/.test(path)){
  event.respondWith(audioResponse(req).catch(()=>new Response(null,{status:503})))
 }else if(assets.includes(path)){
  event.respondWith((async()=>{
   const cache=await caches.open(shell),url=new URL(path,root)
   const saved=await cache.match(url)
   return saved||fetch(req)
  })())
 }
})

self.addEventListener('push',event=>{
 const n=event.data?.json()?.amount
 if(n>0)event.waitUntil(self.registration.showNotification('Fluento · czas na powtórkę',{body:'Karty na dziś we wszystkich kursach · '+n,icon:new URL('icon-192.png',root).href,tag:'fluento-review'}))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil(self.clients.openWindow(root.href))
})
self.addEventListener('message',event=>{if(event.data==='activate')event.waitUntil(self.skipWaiting())})
