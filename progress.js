// Merge course data per card, never by replacing a whole device snapshot.
const progressStore=(()=>{
 const keys={en:'fluento',zh:'fluentoZH',ru:'fluento.ru',es:'fluento.es'}
 const limits={starters:20,paused:4000,stars:4000,collections:4000,reports:4000,preferences:2,cards:15,words:4000,basics:25,notes:3,introSteps:4,done:3,introDone:4}
 const flags=['done','introDone']
 const owner=()=>localStorage.getItem('fluento.owner')||''
 const key=(course,id)=>id?'fluento.user.'+id+'.'+course:keys[course]
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 function clean(input={}){
  const out={cards:{},days:{},done:{},notes:{},times:{}}
  const keep=(name,value)=>{
   const stamp=input.times?.[name]
   if(Number.isSafeInteger(stamp)&&stamp>0)out.times[name]=stamp
   return value
  }
  for(const [field,limit] of Object.entries(limits)){
   for(const [i,v] of Object.entries(input[field]||{})){
    if(!/^\d+$/.test(i)||String(+i)!==i||+i>=limit)continue
    let valid
    if(flags.includes(field))valid=v===true
    else if(['paused','stars'].includes(field))valid=typeof v==='boolean'
    else if(field==='preferences')valid=i==='0'?[0,3,5,10,15,20].includes(v):typeof v==='boolean'
    else if(['collections','reports'].includes(field))valid=typeof v==='string'&&v.length<=400
    else if(field==='notes')valid=typeof v==='string'
    else if(field==='introSteps')valid=Number.isInteger(v)&&v>=0&&v<[12,10,12,11][i]
    else valid=Number.isInteger(v?.level)&&v.level>=0&&v.level<=5&&typeof v.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.due)
    if(valid&&typeof v==='object'){
     const card={level:v.level,due:v.due}
     if(Array.isArray(v.log))card.log=v.log.filter(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x[0])&&[0,1,2].includes(x[1])).slice(-8)
     if(Array.isArray(v.memory)&&v.memory.length===9&&v.memory.every(x=>Number.isFinite(x)&&x>=0)&&v.memory[7]<8640000000000000&&[0,1,2,3].includes(v.memory[6]))card.memory=v.memory
     ;(out[field]??={})[i]=keep(field+'.'+i,card)
    }else if(valid)(out[field]??={})[i]=keep(field+'.'+i,v)
   }
  }
  for(const [day,ids] of Object.entries(input.days||{})){
   if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&Array.isArray(ids))out.days[day]=[...new Set(ids.filter(id=>typeof id==='string'))].sort()
  }
  if(input.zeroDone===true)out.zeroDone=true
  if(Number.isInteger(input.lastPack)&&input.lastPack>=0&&input.lastPack<4)out.lastPack=keep('lastPack',input.lastPack)
  if(Number.isInteger(input.zeroStep)&&input.zeroStep>=0&&input.zeroStep<12)out.zeroStep=keep('zeroStep',input.zeroStep)
  return out
 }
 function stamp(before,after,now=Date.now()){
  const data=clean(after)
  function touch(name,old,value){
   if(!equal(old,value))data.times[name]=Math.max(now,(before.times?.[name]||0)+1)
  }
  for(const field of Object.keys(limits)){
   for(const [i,value] of Object.entries(data[field]||{}))touch(field+'.'+i,before[field]?.[i],value)
  }
  for(const field of ['zeroStep','lastPack'])if(field in data)touch(field,before[field],data[field])
  return data
 }
 function merge(a,b){
  const left=clean(a),right=clean(b)
  function newer(name,x,y){
   const l=left.times[name]||0,r=right.times[name]||0
   if(x===undefined||r>l)return true
   if(r<l)return false
   // Legacy records have no timestamp. Keep the more advanced review.
   if(x?.due&&y?.due)return y.level>x.level||(y.level===x.level&&y.due>x.due)
   return JSON.stringify(y)>JSON.stringify(x)
  }
  for(const field of Object.keys(limits)){
   for(const [i,v] of Object.entries(right[field]||{})){
    const name=field+'.'+i
    if(newer(name,left[field]?.[i],v))(left[field]??={})[i]=v
   }
  }
  for(const field of ['zeroStep','lastPack'])if(field in right&&newer(field,left[field],right[field]))left[field]=right[field]
  for(const [day,ids] of Object.entries(right.days))left.days[day]=[...new Set([...(left.days[day]||[]),...ids])].sort()
  if(right.zeroDone)left.zeroDone=true
  for(const [k,v] of Object.entries(right.times))left.times[k]=Math.max(v,left.times[k]||0)
  return left
 }
 const read=(course,id)=>clean(JSON.parse(localStorage.getItem(key(course,id))||'{}'))
 const write=(course,id,data)=>localStorage.setItem(key(course,id),JSON.stringify(data))
 const profile=owner()
 let active,baseline,onChange=()=>{}
 function open(course){
  active=course
  baseline=read(course,profile)
  return structuredClone(baseline)
 }
 function save(course,data){
  if(profile!==owner()){location.reload();return}
  const changed=stamp(baseline,data)
  const combined=merge(read(course,profile),changed)
  write(course,profile,combined)
  baseline=combined
  Object.assign(data,structuredClone(combined))
  onChange()
 }
 function apply(course,id,incoming){
  if(id!==owner()||profile!==id)return
  const combined=merge(read(course,id),incoming)
  write(course,id,combined)
  if(active===course&&typeof db!=='undefined'&&!equal(baseline,combined)){
   baseline=combined
   Object.assign(db,structuredClone(combined))
   if(document.getElementById('reviewPanel'))page(1)
   else if(document.getElementById('reviewReminder'))page()
  }
 }
 return {keys,owner,key,read,write,open,save,clean,merge,stamp,apply,equal,profile,subscribe(fn){onChange=fn}}
})()
