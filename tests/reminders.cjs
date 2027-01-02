const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const events={},storage=new Map()
let permissions=0,subscribed=0,removed=0,unsubscribed=0,payload,granted=false
const subscription={toJSON:()=>({endpoint:'test'}),unsubscribe:async()=>{unsubscribed++}}
const registration={active:true,pushManager:{getSubscription:async()=>subscribed?subscription:null,subscribe:async()=>{subscribed++;return subscription}}}
const client={functions:{invoke:async()=>({data:{publicKey:'test'}})},from:()=>({
 upsert:async data=>{payload=data;return {}},
 delete:()=>({eq:()=>({eq:async()=>{removed++;return {}}})})
})}
const ctx=vm.createContext({window:{PushManager:{},Notification:{}},canCache:true,crypto:{randomUUID:()=>1},
 Notification:{requestPermission:async()=>{permissions++;return granted?'granted':'denied'}},
 document:{querySelectorAll:()=>[{value:'1'},{value:'0'}]},$:()=>({value:'18:30'}),
 progressStore:{profile:'user',owner:()=>'user'},navigator:{serviceWorker:{getRegistration:async()=>registration}},
 fluentoSync:{getClient:()=>client},notifyOffline(){},learn:{settings(){}},btn:t=>t,
 localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}})
const r=vm.runInContext(fs.readFileSync('reminders.js','utf8')+'\nreminders',ctx)
;(async()=>{
 assert.match(r.form(),/Włącz powiadomienia/)
 assert.equal(permissions,0)
 await r.change(true,{})
 assert.equal(subscribed,0)
 granted=true
 await r.change(true,{})
 assert.equal(subscribed,1)
 assert.equal(payload.minute_of_day,1110)
 assert.equal(payload.weekdays.join(','),'1,0')
 assert.match(r.form(),/Wyłącz powiadomienia/)
 await r.change(true,{})
 assert.equal(subscribed,1)
 await r.disable()
 assert.equal(removed,1)
 assert.equal(unsubscribed,1)
 assert.equal(storage.size,0)
 const notices=[]
 vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{URL,self:{registration:{scope:'https://example.test/',showNotification:(t,o)=>notices.push(o.body)},location:{href:'https://example.test/sw.js'},addEventListener:(k,cb)=>events[k]=cb}})
 for(const amount of [0,5])events.push({data:{json:()=>({amount})},waitUntil(){}})
 assert.equal(notices.length,1)
 assert.match(notices[0],/5/)
 console.log('Opt-in, permissions, schedule, update, unsubscribe and push PASS')
})().catch(err=>{console.error(err);process.exitCode=1})
