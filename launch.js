// Device preference. Explicit course links and #jezyki always win.
const fluentoLaunch=(()=>{
 const routes={en:'#angielski',ru:'#rosyjski',es:'#hiszpanski',zh:'chinski/index.html'}
 const enabled=()=>localStorage.getItem('fluento.resume')!=='off'
 function start(){
  const url=new URL(location.href)
  const isMandarin=url.pathname.endsWith('/chinski/index.html')||url.pathname.endsWith('/chinski/')
  const selected=isMandarin?'zh':Object.keys(routes).find(id=>routes[id]===url.hash)
  if(selected){localStorage.setItem('fluento.last',selected);return}
  if(url.hash||url.search||!enabled())return
  const last=localStorage.getItem('fluento.last')
  if(!Object.hasOwn(routes,last))return
  if(last==='zh')location.replace(new URL(routes.zh,url).href)
  else history.replaceState(null,'',routes[last])
 }
 function setup(){
  const input=document.getElementById('remember-course')
  input.checked=enabled()
  input.onchange=()=>localStorage.setItem('fluento.resume',input.checked?'on':'off')
 }
 start()
 return {setup}
})()
