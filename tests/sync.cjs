process.chdir(require('node:path').resolve(__dirname,'..'))
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const script=name=>fs.readFileSync(name+'.js','utf8')
function storage(seed={}){
 const map=new Map(Object.entries(seed))
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}
}
const url='https://example.test/fluento/'
const mem=storage(),input={}
function launch(path){
 const u=new URL(path,url)
 const location={href:u.href,replace(x){this.href=x}}
 const ctx=vm.createContext({localStorage:mem,location,URL,history:{replaceState(a,b,x){location.href=new URL(x,u).href}},document:{getElementById:()=>input}})
 vm.runInContext(script('launch')+';fluentoLaunch.setup()',ctx)
 return location.href
}
assert.equal(launch(''),url)
for(const route of ['#angielski','#rosyjski','#hiszpanski','chinski/index.html']){
 launch(route)
 assert.equal(launch(''),url+route)
 assert.equal(launch('index.html#jezyki'),url+'index.html#jezyki')
}
input.checked=false;input.onchange()
assert.equal(launch(''),url)
input.checked=true;input.onchange()
assert.equal(launch(''),url+'chinski/index.html')
assert.equal(launch('?code=test'),url+'?code=test')

const remote=new Map()
let collision=false
function device(id,localStorage=storage(),path='index.html'){
 if(id)localStorage.setItem('fluento.owner',id)
 const sessionStorage=storage(),handlers={}
 const api={
 auth:{getSession:async()=>({data:{session:{user:{id}}}}),exchangeCodeForSession:async()=>({data:{session:{user:{id:'account'}}}})},
 from(table){
  assert.equal(table,'fluento_progress')
  let filters={},op='read',payload
  return {
   select(){return this},eq(k,v){filters[k]=v;return this},
   insert(p){op='insert';payload=p;return this},update(p){op='update';payload=p;return this},
   async maybeSingle(){
    assert.equal(filters.user_id||payload.user_id,id)
    const key=id+':'+(filters.course||payload.course)
    const row=remote.get(key)
    if(op==='read')return {data:structuredClone(row)}
    if(op==='insert'&&row)return {error:{code:'23505'}}
    if(op==='update'){
     if(collision){collision=false;row.revision++;row.progress.done[2]=true}
     if(filters.revision!==row.revision)return {data:null}
    }
    const value={revision:payload.revision||1,progress:structuredClone(payload.progress)}
    remote.set(key,value)
    return {data:{revision:value.revision}}
   }
  }
 }}
 const loc=new URL(path,url)
 loc.replace=x=>{loc.next=x}
 const ctx=vm.createContext({URL,URLSearchParams,history:{replaceState(){}},location:loc,localStorage,sessionStorage,structuredClone,
  navigator:{onLine:true},document:{currentScript:{src:url+'sync.js'},getElementById:()=>null,addEventListener(){}},
  window:{createFluentoClient:()=>api,addEventListener:(k,fn)=>handlers[k]=fn},clearTimeout(){},setTimeout(){}})
 vm.runInContext(script('progress')+';'+script('sync')+';globalThis.store=progressStore;globalThis.cloud=fluentoSync',ctx)
 return ctx
}
;(async()=>{
 const phone=device('account'),pc=device('account')
 const p=phone.store.open('zh'),q=pc.store.open('zh')
 const day='2027-01-02'
 p.words={0:{level:1,due:day}}
 p.days[day]=['word0']
 p.notes[0]='notatka'
 p.zeroDone=true
 phone.store.save('zh',p)
 await phone.cloud.sync()
 q.cards[4]={level:2,due:day}
 q.days[day]=['card4']
 q.introSteps={1:3}
 pc.navigator.onLine=false
 pc.store.save('zh',q)
 await pc.cloud.sync()
 assert(!remote.get('account:zh').progress.cards[4])
 pc.navigator.onLine=true
 collision=true
 await pc.cloud.sync()
 await phone.cloud.sync()
 const merged=phone.store.read('zh','account')
 assert(merged.done[2]&&merged.zeroDone&&merged.words[0]&&merged.cards[4])
 assert.equal(merged.days[day].length,2)
 assert.equal(merged.notes[0],'notatka')
 assert.equal(merged.introSteps[1],3)
 const version=remote.get('account:zh').revision
 await phone.cloud.sync()
 assert.equal(remote.get('account:zh').revision,version)
 assert.equal(remote.size,1)
 const other=device('other',phone.localStorage)
 assert(!other.store.open('zh').words)
 await other.cloud.sync()
 assert.equal(remote.size,1)
 const old=phone.store.stamp({}, {cards:{1:{level:5,due:day}}},1)
 const newer=phone.store.stamp(old,{cards:{1:{level:0,due:day}}},2)
 assert.equal(phone.store.merge(newer,old).cards[1].level,0)
 assert.equal(phone.store.merge(old,newer).cards[1].level,0)
 assert(!phone.store.clean({cards:{0:{level:1,due:'<b>'}}}).cards[0])
 for(const importGuest of [true,false]){
  const guest=storage({fluento:JSON.stringify({done:{1:true}})})
  const cb=device('',guest,'auth.html?code=test')
  cb.sessionStorage.setItem('fluento.login',JSON.stringify({started:Date.now(),importGuest}))
  await cb.cloud.callback()
  assert.equal(cb.store.owner(),'account')
  assert.equal(!!cb.store.read('en','account').done[1],importGuest)
  assert(cb.store.read('en','').done[1])
 }
 console.log('Launch, guest import, profile separation, offline changes, concurrent writes PASS')
})().catch(err=>{console.error(err);process.exitCode=1})
