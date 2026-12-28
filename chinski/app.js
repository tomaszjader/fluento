const $=q=>document.querySelector(q), icon=n=>'<em data-lucide="'+n+'"></em>', box=(n,c='')=>'<i class="'+c+'">'+icon(n)+'</i>'
const btn=(t,a,c='')=>'<button class="'+c+'" onclick="'+a+'">'+t+'</button>', row=s=>'<div class="row">'+s+'</div>', item=(n,c,t,s,a)=>btn(box(n,c)+'<span>'+t+'<small>'+s+'</small></span>'+icon('chevron-right'),a,'item')
const nav=['Dzisiaj','Fiszki','Mówienie','Odkrywaj','Postępy','Metody'],icons=['house','layers','mic','compass','chart-no-axes-column','book-open']
const date=(d=0)=>{let x=new Date();x.setDate(x.getDate()+d);return x.toLocaleDateString('sv-SE')}
let db=JSON.parse(localStorage.fluentoZH||'{"cards":{},"days":{},"done":{},"notes":{}}'),player=new Audio(),queue=[],mode=0,pos=0,topic=0
function save(){localStorage.fluentoZH=JSON.stringify(db)}
function mark(k){let a=db.days[date()]??=[];if(!a.includes(k))a.push(k);save()}
function play(i,r=1){player.onended=null;player.src='audio/'+i+'.mp3';player.playbackRate=r;player.play().catch(audioError)}
const sound=i=>row(btn(icon('volume-2')+'Odsłuchaj','play('+i+')','soft')+btn('0,75×','play('+i+',.75)','soft'))
function render(tab,body,title=nav[tab]){
player.onended=null;player.pause()
$('aside').innerHTML='<strong>'+icon('audio-lines')+'Fluento</strong>'+nav.map((v,i)=>btn(icon(icons[i])+v,'page('+i+')',tab===i?'on':'')).join('')
$('main').innerHTML='<header><h1>'+title+'</h1>'+row(btn('Pinyin','togglePin()','soft pin')+'<a class="lang-link" href="../index.html" aria-label="Zmień język" title="Zmień język">'+icon('languages')+'<span>Mandaryński</span>'+icon('chevron-down')+'</a>'+themeControl())+'</header>'+body
applyPin();lucide.createIcons();window.scrollTo(0,0)}
const cards=lessons.flatMap(l=>l[2]),due=()=>cards.map((_,i)=>i).filter(i=>db.cards[i]?.due<=date())
function stats(){
let a=db.days[date()]?.length||0,day=(new Date().getDay()+6)%7
return '<div class="stack"><article><h2>Cel na dziś</h2><div class="ring" style="--n:'+Math.min(100,a*10)+'%"><div><b>'+a+' / 10</b><small>ćwiczeń</small></div></div><hr><div class="spread week">'+['Pn','Wt','Śr','Cz','Pt','So','Nd'].map((v,i)=>'<span>'+v+'<div class="'+(day===i?'today ':'')+(db.days[date(i-day)]?'green':'')+'">'+(db.days[date(i-day)]?'✓':'·')+'</div></span>').join('')+'</div></article><article><h2>Twoja nauka</h2>'+[['layers','Zdania',Object.keys(db.cards).length],['calendar-check','Dni nauki',Object.keys(db.days).length],['book-open','Lekcje',Object.keys(db.done).length+' / 3']].map(([n,t,v])=>'<div class="spread">'+row(icon(n)+t)+'<b>'+v+'</b></div>').join('<hr>').replace('<div','<br><div')+'</article></div>'}
function page(t=0){
if(t===5)return guide()
let l=lessons.findIndex((_,i)=>!db.done[i]);if(l<0)l=0
let list=(m)=>lessons.map((a,i)=>item('book-open',['','green','orange'][i],a[0],m===2?'Rozmowa z podpowiedziami':m===3?'Dialog, gramatyka i własna historia':m===4?(db.done[i]?'Ukończono':'Rozpocznij lekcję'):'5 zdań z nagraniami','start('+m+','+i+')')).join('')
let review=item('layers','orange','Powtórka fiszek',due().length+' do powtórki · '+(15-Object.keys(db.cards).length)+' nowych','start(5)')
let shadow=item('audio-lines','green','Powtarzaj za lektorem','Shadowing · 5 zdań','start(6,'+l+')')
let talk=item('messages-square','pink','Krótka rozmowa',lessons[l][0]+' · 5 odpowiedzi','start(2,'+l+')')
if(!t)return render(0,'<section><div><div class="hero"><span class="tag">LEKCJA 0'+(l+1)+' · A1</span><h2>'+lessons[l][0]+'</h2><p>5 zwrotów · ok. 5 min</p>'+btn((db.done[l]?'Powtórz':'Zacznij lekcję')+icon('arrow-right'),'start(4,'+l+')','primary')+'</div>'+bankLink()+item('book-open','green','Jak uczą się poligloci?','12 zasad · jak ćwiczyć i dlaczego','guide()')+'<h2 class="heading">Plan na dziś</h2>'+review+shadow+talk+'</div>'+stats()+'</section>','Cześć!')
if(t===4)return render(t,'<section><div>'+bankLink()+list(4)+'<h2 class="heading">Poznane zdania</h2>'+(Object.keys(db.cards).map(i=>item('volume-2','green',han(cards[i].slice(1)),'Powtórka · '+db.cards[i].due,'play('+i+')')).join('')||'<p>Oceń pierwszą fiszkę, aby zobaczyć ją tutaj.</p>')+'</div>'+stats()+'</section>')
render(t,(t===1?bankLink()+review:t===2?shadow+item('ear','orange','Cztery tony','Rozpoznaj ton sylaby „ma”','pair()'):'')+'<h2 class="heading">'+['','Zestawy','Rozmowy','Minihistorie'][t]+'</h2>'+list(t))}
function start(m,l=0){
mode=m;topic=l;pos=0;queue=Array.from({length:5},(_,i)=>5*l+i)
if(m===5)queue=due().concat(cards.map((_,i)=>i).filter(i=>!db.cards[i])).slice(0,10)
if(m===3)return story()
step()}
function card(t,s,title){render(t,'<div class="card">'+s+'</div>',title)}
function step(show=false){
let l=lessons[topic],i=queue[pos],t=mode===4?0:mode===1||mode===5?1:2
if(i===undefined){
if(mode===4){db.done[topic]=true;save()}
return card(t,'<h2>'+(queue.length?'Gotowe!':'Wszystko powtórzone!')+'</h2><p>'+(queue.length?'Liczba przećwiczonych zdań · '+queue.length:'Wróć jutro lub wybierz dowolny zestaw.')+'</p>'+(mode===4?btn('Przećwicz rozmowę','start(2,'+topic+')','primary'):'')+btn('Wróć do planu','page()','soft'),'Podsumowanie')}
let [pl,en]=cards[i],talk=mode===2,shadow=mode===6
let s='<progress value="'+pos+'" max="'+queue.length+'"></progress><p>'+(pos+1)+' / '+queue.length+'</p>'
if(talk)s+=han(l[3][pos])+ '<small>'+l[3][pos][2]+'</small>'+sound(15+5*topic+pos)
s+='<p>'+(shadow?'Mów razem z lektorem.':talk?'Odpowiedz na głos po mandaryńsku.':'Powiedz po mandaryńsku z pamięci.')+'</p><h2>'+pl+'</h2>'
if(show||shadow)s+=han([en,cards[i][2]])+sound(i)+'<hr>'+(talk||shadow?btn('Dalej '+icon('arrow-right'),'rate(2)','primary'):row(btn('Powtórz','rate(0)','orange')+btn('Trudne','rate(1)','soft')+btn('Umiem','rate(2)','primary')))
else s+=btn(talk?'Przykładowa odpowiedź':'Pokaż odpowiedź','step(true)','primary')
card(t,s+tip(talk?3:shadow?2:mode===5?1:0),mode===5?'Powtórka':l[0])
if(shadow||show)play(i);else if(talk)play(15+topic*5+pos)}
function rate(r){
let i=queue[pos],normal=mode!==2&&mode!==6
if(normal){
let prev=db.cards[i],level=r===2?Math.min(5,(prev?.level||0)+(prev?.due>date()?0:1)):0
db.cards[i]={level,due:r===2&&prev?.due>date()?prev.due:date([1,1,3,7,14,30][level])}
if(!r)queue.push(i)}
mark((normal?'card':mode+'-')+i);pos++;step()}
function story(){
let l=lessons[topic]
card(3,'<p>Słuchaj i powtarzaj po jednej kwestii.</p>'+l[3].map((v,j)=>item('volume-2','',han(v)+v[2],han(l[2][j].slice(1))+l[2][j][0],'dialog('+j+')')).join('')+'<hr><p>'+l[4]+'</p>'+tip(5)+'<h2>Twoja historia</h2><p>Opisz tę sytuację w trzech zdaniach. Dodaj szczegół z własnego życia.</p><textarea rows="5" placeholder="今天我…" oninput="db.notes[topic]=this.value;save()"></textarea>'+btn('Zakończ','finishStory()','primary'),l[0])
$('textarea').value=db.notes[topic]||''}
function dialog(j){play(15+topic*5+j);player.onended=()=>{player.onended=null;if(mode===3)play(topic*5+j)}}
function finishStory(){if($('textarea').value.trim())mark('story'+topic);page(3)}

function han([z,p]){return '<span class="han" lang="zh-Hans">'+z+'</span><span class="py">'+p+'</span>'}
function applyPin(){
let off=localStorage.pinZH==='off'
document.body.classList.toggle('noPin',off)
$('.pin').textContent=off?'Poka? pinyin':'Ukryj pinyin'
}
function togglePin(){localStorage.pinZH=localStorage.pinZH==='off'?'on':'off';applyPin()}
function pair(i=Math.floor(Math.random()*4),a=null){
const labels=['1 · mā →','2 · má ↗','3 · mǎ ↘↗','4 · mà ↘']
let result=a===null?row(tones.map((_,k)=>btn(labels[k],'pair('+i+','+k+')','primary')).join('')):'<p>'+(a===i?'Brawo!':'Spróbuj jeszcze raz.')+'</p>'+han(tones[i])+'Ton '+(i+1)+' · '+tones[i][2]+btn('Następny ton','pair()','primary')
card(2,'<h2>Który ton słyszysz?</h2>'+sound(30+i)+'<p>Posłuchaj, jak zmienia się wysokość głosu.</p>'+result+tip(4),'Cztery tony')
if(a===null)play(30+i);else if(a===i)mark('pair'+i)}
page()

