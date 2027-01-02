// Run only in the deployment directory. These two values are public in the PWA.
// Never accept legacy JWTs, secret keys, OAuth client secrets or database URLs.
const fs=require('node:fs')
const url=process.env.SUPABASE_URL||''
const key=process.env.SUPABASE_PUBLISHABLE_KEY||''
if(!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)||!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(key)){
 throw Error('Expected the project HTTPS URL and a publishable key. No credentials printed.')
}
const path=require('node:path')
const out=path.resolve(process.argv[2]||'')
if(!fs.existsSync(path.join(out,'index.html'))||out===process.cwd())throw Error('Use an isolated deployment directory')
const file=path.join(out,'sync-client.js')
const sdk=fs.readFileSync(process.argv[3],'utf8')
fs.writeFileSync(file,sdk+'\nwindow.createFluentoClient=()=>FluentoSDK.createClient('+
 JSON.stringify(url)+','+JSON.stringify(key)+
 ",{auth:{flowType:'pkce',detectSessionInUrl:false,persistSession:true,autoRefreshToken:true,storageKey:'fluento.auth.v1'}});\n")
// Refresh an existing service worker when only the runtime config changes.
const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,16)
const sw=path.join(out,'sw.js')
fs.writeFileSync(sw,fs.readFileSync(sw,'utf8').replace(/-shell-(\d+)'/,"-shell-$1-"+hash+"'"))
