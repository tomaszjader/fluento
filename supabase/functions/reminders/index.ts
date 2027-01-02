import {createClient} from 'npm:@supabase/supabase-js@2.120.1'
import webpush from 'npm:web-push@3.6.7'
import {timingSafeEqual} from 'node:crypto'
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type'}
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}})
const response=(data:unknown,status=200)=>Response.json(data,{headers:cors,status})
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors})
 if(req.method!=='POST')return response({},405)
 try{
  const token=req.headers.get('x-timer')
  if(!token){
   const jwt=req.headers.get('authorization')?.replace(/^Bearer /i,'')
   if(!jwt||!(await db.auth.getUser(jwt)).data.user)return response({},401)
  }
  let keys=(await db.rpc('fluento_push_keys')).data
  if(!keys?.token)return response({},503)
  if(token){
   const a=new TextEncoder().encode(token),b=new TextEncoder().encode(keys.token)
   if(a.length!==b.length||!timingSafeEqual(a,b))return response({},403)
  }
  if(!keys.pair)keys=(await db.rpc('fluento_push_keys',{initial:webpush.generateVAPIDKeys()})).data
  if(!token)return response({publicKey:keys.pair.publicKey})
  webpush.setVapidDetails('https://tomaszjader.github.io/fluento/',keys.pair.publicKey,keys.pair.privateKey)
  const {data,error}=await db.rpc('fluento_due_push')
  if(error)throw error
  for(const {uid,dev,sub,localday,amount} of data){
   try{
    const u=new URL(sub.endpoint)
    if(u.protocol!=='https:'||u.port||u.username||u.password||
       !/^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(u.hostname))continue
    await webpush.sendNotification(sub,JSON.stringify({amount}),{TTL:1800,timeout:6000})
   }catch(e){
    if([404,410].includes(e.statusCode))await db.from('fluento_reminders').delete().eq('user_id',uid).eq('device',dev)
    else await db.rpc('fluento_retry_push',{uid,dev,localday})
   }
  }
  return response({processed:data.length})
 }catch{return response({error:'Unavailable'},503)}
})
