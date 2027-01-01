process.chdir(require("node:path").resolve(__dirname,".."))
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const scope='https://tomaszjader.github.io/fluento/'
const events={},data=new Map()
const cache={
 async addAll(requests){
  for(const {url} of requests)if(url.includes('chinski/intro/')||url.includes('chinski/audio/'))data.set(url,fs.readFileSync(url.slice(scope.length)))
 },
 async match(url){if(data.has(url))return new Response(data.get(url),{headers:{'Content-Type':'audio/mpeg'}})}
}
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{URL,Request,Response,self:{registration:{scope},location:{href:scope+'sw.js'},addEventListener:(k,cb)=>events[k]=cb},caches:{open:async name=>name.includes('-shell-')?cache:null},fetch(){throw Error('offline')}})
;(async()=>{
 let res
 events.install({waitUntil:p=>res=p})
 await res
 assert.equal(data.size,59)
 for(let [url,b] of data){
  events.fetch({request:new Request(url,{headers:{Range:'bytes=0-127'}}),respondWith:p=>res=p})
  const r=await res
  assert.equal(r.status,206)
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),b.subarray(0,128))
 }
 console.log('Offline range requests PASS')
})()
