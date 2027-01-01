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
return '<div class="stack"><article><h2>Cel na dziś</h2><div class="ring" style="--n:'+Math.min(100,a*10)+'%"><div><b>'+a+' / 10</b><small>ćwiczeń</small></div></div><hr><div class="spread week">'+['Pn','Wt','Śr','Cz','Pt','So','Nd'].map((v,i)=>'<span>'+v+'<div class="'+(day===i?'today ':'')+(db.days[date(i-day)]?'green':'')+'">'+(db.days[date(i-day)]?'✓':'·')+'</div></span>').join('')+'</div></article><article><h2>Twoja nauka</h2>'+[['layers','Zdania',Object.keys(db.cards).length],['calendar-check','Dni nauki',Object.keys(db.days).length],['book-open','Lekcje i części',(Object.keys(db.done).length+sectionsZH.filter((_,k)=>introDone(k)).length)+' / 7']].map(([n,t,v])=>'<div class="spread">'+row(icon(n)+t)+'<b>'+v+'</b></div>').join('<hr>').replace('<div','<br><div')+'</article></div>'}
// Display order is independent of audio, notes and spaced repetition IDs.
const courseOrder=[1,0,2]
const orderedCards=courseOrder.flatMap(l=>Array.from({length:5},(_,i)=>5*l+i))
const basics=[
 ['我','wǒ','ja','Powiedz to słowo, wskazując na siebie.'],
 ['你','nǐ','ty','Teraz zwróć się do rozmówcy.'],
 ['是','shì','być','Użyj tego słowa, żeby powiedzieć, kim ktoś jest. Forma jest taka sama dla „ja” i „ty”.'],
 ['学生','xuésheng','uczeń lub uczennica','Dwa znaki tworzą tu jedno słowo.'],
 ['我是学生。','Wǒ shì xuésheng.','Jestem uczniem.','Połącz trzy znane słowa w kolejności „ja + być + uczeń”.'],
 ['你是学生。','Nǐ shì xuésheng.','Jesteś uczniem.','Zmień tylko pierwsze słowo. Reszta zdania zostaje taka sama.'],
 ['好','hǎo','dobrze','Znasz już 你. Połączysz je z 好, żeby się przywitać.'],
 ['你好！','Nǐ hǎo!','Cześć!','Przed kolejnym trzecim tonem 你 brzmi jak ní. Zapis pinyin zachowuje nǐ.'],
 ['叫','jiào','nazywać się','Przed imieniem użyj 叫. Nie dodawaj 是.'],
 ['我叫','wǒ jiào','mam na imię…','Zacznij od 我叫 i dodaj własne imię.'],
 ['托梅克','Tuōméikè','Tomek','To imię z dialogu. Posłuchaj, jak brzmi po mandaryńsku.'],
 ['我叫托梅克。','Wǒ jiào Tuōméikè.','Mam na imię Tomek.','Teraz zamiast imienia Tomek powiedz swoje.'],
 ['茶','chá','herbata','Posłuchaj, jak głos idzie w górę. To drugi ton.'],
 ['绿','lǜ','zielony','Kolor stawiamy przed nazwą napoju.'],
 ['绿茶','lǜchá','zielona herbata','Połącz 绿 (zielony) i 茶 (herbata).'],
 ['要','yào','chcieć','W zamówieniu to słowo mówi, co wybierasz.'],
 ['我要','wǒ yào','chcę…','Znasz już 我. Dodaj 要, a potem nazwę napoju.'],
 ['我要茶。','Wǒ yào chá.','Chcę herbatę.','Powiedz kolejno „ja + chcę + herbata”.'],
 ['我要绿茶。','Wǒ yào lǜchá.','Chcę zieloną herbatę.','Dodaj tylko kolor przed 茶.'],
 ['一','yī','jeden','Tak brzmi liczba jeden wypowiedziana osobno.'],
 ['杯','bēi','porcja w szklance lub filiżance','To słowo pozwala liczyć porcje napoju.'],
 ['一杯','yì bēi','jedna szklanka','Przed bēi liczba 一 zmienia ton. Posłuchaj różnicy między yī a yì bēi.'],
 ['一杯茶','yì bēi chá','szklanka herbaty','Po ilości dodaj nazwę napoju.'],
 ['一杯绿茶','yì bēi lǜchá','szklanka zielonej herbaty','Zostaw 一杯 i zamień 茶 na 绿茶.'],
 ['我要一杯绿茶。','Wǒ yào yì bēi lǜchá.','Poproszę szklankę zielonej herbaty.','Połącz znane już części „chcę + jedna szklanka + zielona herbata”.']
]
// Each check uses only material already presented.
const introSteps=[0,1,[0,1],[1,0],2,3,[3,2],[2,0,3],4,5,[4,5],[5,4]]
const chunks=[
 ['我|wǒ|ja','要|yào|chcę','一杯|yì bēi|jedną szklankę','绿茶|lǜchá|zielonej herbaty'],
 ['我要|wǒ yào|chcę','热|rè|gorący','的|de|razem 热的 znaczy „tę gorącą”'],
 ['不|bú|nie','要|yào|chcę','糖|táng|cukru','谢谢|xièxie|dziękuję'],
 ['我|wǒ|ja','带走|dài zǒu|zabieram ze sobą'],
 ['可以|kěyǐ|można','用|yòng|użyć','手机|shǒujī|telefonu','支付|zhīfù|zapłacić','吗|ma|na końcu tworzy pytanie tak lub nie'],
 ['你|nǐ|ty','好|hǎo|dobrze · razem 你好 to powitanie'],
 ['我|wǒ|ja','叫|jiào|nazywam się · przy imieniu pomiń 是','托梅克|Tuōméikè|Tomek · tu możesz wstawić swoje imię'],
 ['我|wǒ|ja','来自|láizì|pochodzę z','波兰|Bōlán|Polski'],
 ['我|wǒ|ja','在|zài|czynność trwa teraz','学|xué|uczyć się','中文|Zhōngwén|języka chińskiego'],
 ['我|wǒ|ja','也|yě|też','很|hěn|bardzo','高兴|gāoxìng|cieszę się','认识|rènshi|poznać','你|nǐ|ciebie'],
 ['请|qǐng|proszę','去|qù|jechać do','火车站|huǒchēzhàn|dworca kolejowego'],
 ['对|duì|zgadza się','去|qù|jechać do','南站|Nánzhàn|dworca południowego'],
 ['要|yào|potrzeba','多久|duōjiǔ|jak długo'],
 ['请|qǐng|proszę','在|zài|w miejscu wskazanym dalej','这里|zhèlǐ|tutaj','停车|tíngchē|zatrzymać samochód'],
 ['多少|duōshao|ile','钱|qián|pieniędzy']
].map(parts=>parts.map(part=>part.split('|')))
// Keep these IDs stable. They refer to the audio files in intro/.
const introWords=["我", "你", "是", "学生", "我是学生。", "你是学生。", "好", "你好！", "叫", "我叫", "托梅克", "我叫托梅克。", "茶", "绿", "绿茶", "要", "我要", "我要茶。", "我要绿茶。", "一", "杯", "一杯", "一杯茶", "一杯绿茶", "我要一杯绿茶。", "热", "的", "不", "糖", "谢谢", "带走", "可以", "用", "手机", "支付", "吗", "来自", "波兰", "在", "学", "中文", "也", "很", "高兴", "认识", "请", "去", "火车站", "对", "南站", "多久", "这里", "停车", "多少", "钱"]
function pronounce(z,rate=1){
 const id=introWords.indexOf(z)
 if(id<0)return notifyOffline('Nie znaleziono nagrania tego słowa.')
 player.onended=null
 player.pause()
 player.src='intro/'+id+'.mp3'
 player.playbackRate=rate
 player.play().catch(audioError)
}
const listen=z=>row(btn(icon('volume-2')+'Posłuchaj',"pronounce('"+z+"')",'soft')+btn('0,75×',"pronounce('"+z+"',.75)",'soft'))
const sectionsZH=[
 ['Ja i ty',introSteps],
 ['Cześć, mam na imię…',[6,7,[7,6],8,[8,6],9,10,11,[11,7],[9,7]]],
 ['Od herbaty do zamówienia',[12,13,[12,13],14,[14,12],15,16,[15,13],17,18,[17,18],[18,17]]],
 ['Ile herbaty?',[18,19,20,[20,19],21,22,[22,21],23,[23,22],24,[24,18]]]
]
const introDone=k=>k===0?db.zeroDone:db.introDone?.[k]
const introPosition=k=>k===0?db.zeroStep||0:db.introSteps?.[k]||0
const introTitle=k=>'Lekcja 0'+String.fromCharCode(65+k)
const zeroLink=()=>item('sprout','green','Lekcja 0 · Podstawy',sectionsZH.filter((_,k)=>introDone(k)).length+' / 4 części · od „ja” do zamówienia','introMenu()')
function introMenu(){
 card(0,'<h2>Mandaryński od podstaw</h2>'+sectionsZH.map(([title],k)=>
  item('book-open','green',introTitle(k)+' · '+title,introDone(k)?'Powtórz':introPosition(k)?'Kontynuuj':'Zacznij','zero('+k+')')
 ).join('')+btn('Wróć do planu','page()','soft'),'Podstawy')
}
function zero(k=0,n=introPosition(k)){
 const [title,steps]=sectionsZH[k]
 const finished=n===steps.length
 if(k===0)db.zeroStep=finished?0:n
 else (db.introSteps??={})[k]=finished?0:n
 if(finished){
  if(k===0)db.zeroDone=true
  else (db.introDone??={})[k]=true
  save()
  const [z,p,pl]=basics[[5,11,18,24][k]]
  const next=k===3?(db.done[1]?'':btn('Poznajmy się','start(4,1)','primary'))+btn('W herbaciarni','start(4,0)',db.done[1]?'primary':'soft'):btn(sectionsZH[k+1][0],'zero('+(k+1)+')','primary')
  return card(0,'<h2>'+title+' · gotowe!</h2>'+han([z,p])+listen(z)+'<p>'+pl+'</p>'+next+
   (k===1?btn('Przećwicz „Poznajmy się”','start(4,1)','soft'):'')+btn('Wróć do planu','page()','soft'),introTitle(k))
 }
 save()
 const step=steps[n]
 let s='<progress value="'+(n+1)+'" max="'+steps.length+'"></progress><p>'+title+' · '+(n+1)+' / '+steps.length+'</p>'
 if(Array.isArray(step)){
  const choices=[...step].sort((a,b)=>a-b)
  s+='<p>Powiedz na głos, a potem wybierz odpowiedź.</p><h2>'+basics[step[0]][2]+'</h2>'
  s+=choices.map(i=>btn('<span>'+han(basics[i])+'</span>','checkZero('+k+','+n+','+i+',this)','soft')).join('')
  s+='<div id="feedback" role="status"></div>'
 }else{
  const [z,p,pl,note]=basics[step]
  s+='<p>Posłuchaj i powtórz.</p>'+han([z,p])+listen(z)+'<h2>'+pl+'</h2><p>'+note+'</p>'+btn('Dalej','zero('+k+','+(n+1)+')','primary')
 }
 if(n)s+=btn('Wstecz','zero('+k+','+(n-1)+')','soft')
 card(0,s+btn('Wszystkie części','introMenu()','soft'),introTitle(k))
 if(!Array.isArray(step))pronounce(basics[step][0])
}
function checkZero(k,n,i,el){
 pronounce(basics[i][0])
 if(sectionsZH[k][1][n][0]!==i){
  $('#feedback').textContent='To znaczy „'+basics[i][2]+'”. Spróbuj jeszcze raz.'
  return
 }
 el.parentElement.querySelectorAll('button[onclick^="checkZero"]').forEach(b=>b.disabled=true)
 mark('zero-'+(k?k+'-':'')+n)
 $('#feedback').innerHTML='<p>Brawo!</p>'+btn('Dalej','zero('+k+','+(n+1)+')','primary')
}
function assemble(){
 const i=queue[pos], parts=chunks[i]
 const order=parts.map((_,j)=>j)
 for(let j=order.length-1;j>0;j--){
  const k=Math.floor(Math.random()*(j+1))
  ;[order[j],order[k]]=[order[k],order[j]]
 }
 const tiles=order.map(j=>btn('<span>'+han(parts[j])+'</span>','choosePart('+j+',this)','soft')).join('')
 card(mode===4?0:1,'<p>Ułóż zdanie po mandaryńsku.</p><h2>'+cards[i][0]+'</h2><div id="built" aria-live="polite"></div>'+row(tiles)+'<p id="hint" role="status"></p>'+btn('Wróć do zdania','preview('+parts.length+')','soft'),lessons[Math.floor(i/5)][0])
}
function choosePart(j,el){
 const i=queue[pos], parts=chunks[i], built=$('#built')
 const next=el.parentElement.querySelectorAll('button:disabled').length
 if(j!==next){
  $('#hint').textContent='Spróbuj jeszcze raz. Szukasz fragmentu „'+parts[next][2]+'”.'
  return
 }
 el.disabled=true
 el.style.opacity=.45
 const selected=parts.slice(0,next+1)
 built.innerHTML=han([selected.map(p=>p[0]).join(''),selected.map(p=>p[1]).join(' ')])
 $('#hint').textContent=''
 if(selected.length===parts.length){
  $('#hint').innerHTML=btn('Spróbuję z pamięci','step(false,true)','primary')
  play(i)
 }else pronounce(parts[j][0])
}
function preview(part=0){
 const i=queue[pos], parts=chunks[i], [pl,z,p]=cards[i]
 let s='<progress value="'+pos+'" max="'+queue.length+'"></progress><p>Zdanie '+(pos+1)+' z '+queue.length+'</p>'
 if(part<parts.length){
  const [word,pinyin,meaning]=parts[part]
  s+='<p>Powtórz fragment '+(part+1)+' z '+parts.length+'</p>'+han([word,pinyin])+listen(word)+'<h2>'+meaning+'</h2>'
  s+=btn(part+1===parts.length?'Połącz w zdanie':'Dalej','preview('+(part+1)+')','primary')
 }else{
  s+='<p>Powtórz całe zdanie za lektorem.</p>'+han([z,p])+sound(i)+'<h2>'+pl+'</h2>'
  s+=btn('Ułóż z fragmentów','assemble()','primary')+btn('Od razu z pamięci','step(false,true)','soft')
 }
 if(part)s+=btn('Wstecz','preview('+(part-1)+')','soft')
 card(mode===4?0:1,s,lessons[Math.floor(i/5)][0])
 if(part===parts.length)play(i)
 else pronounce(parts[part][0])
}

function page(t=0){
if(t===5)return guide()
const l=courseOrder.find(i=>!db.done[i])??courseOrder[0]
const beginner=!db.zeroDone&&!Object.keys(db.done).length&&!Object.keys(db.cards).length&&!Object.keys(db.words||{}).length
const firstOpen=sectionsZH.findIndex((_,k)=>!introDone(k))
const showIntro=beginner||(firstOpen>0&&!db.done[0]&&!db.cards[0]&&!db.cards[5])
const hero=showIntro
 ? '<span class="tag">'+introTitle(firstOpen)+' · OD PODSTAW</span><h2>'+sectionsZH[firstOpen][0]+'</h2><p>Część '+(firstOpen+1)+' z 4</p>'+btn((introPosition(firstOpen)?'Kontynuuj':firstOpen?'Dalej':'Zacznij od zera')+icon('arrow-right'),'zero('+firstOpen+')','primary')
 : '<span class="tag">LEKCJA 0'+(courseOrder.indexOf(l)+1)+' · A1</span><h2>'+lessons[l][0]+'</h2><p>5 zwrotów · krok po kroku</p>'+btn((db.done[l]?'Powtórz':'Zacznij lekcję')+icon('arrow-right'),'start(4,'+l+')','primary')
let list=(m)=>courseOrder.map(i=>item('book-open',['','green','orange'][i],lessons[i][0],m===2?'Rozmowa z podpowiedziami':m===3?'Dialog, gramatyka i własna historia':m===4?(db.done[i]?'Ukończono':'Rozpocznij lekcję'):'5 zdań z nagraniami','start('+m+','+i+')')).join('')
let review=item('layers','orange','Powtórka fiszek',due().length+' do powtórki · '+(15-Object.keys(db.cards).length)+' nowych','start(5)')
let shadow=item('audio-lines','green','Powtarzaj za lektorem','Shadowing · 5 zdań','start(6,'+l+')')
let talk=item('messages-square','pink','Krótka rozmowa',lessons[l][0]+' · 5 odpowiedzi','start(2,'+l+')')
if(!t)return render(0,'<section><div><div class="hero">'+hero+'</div>'+zeroLink()+(showIntro?item('book-open','','Poznajmy się','Pomiń podstawy i zacznij lekcję 1','start(4,1)'):'' )+bankLink()+item('book-open','green','Jak uczą się poligloci?','12 zasad · jak ćwiczyć i dlaczego','guide()')+'<h2 class="heading">Plan na dziś</h2>'+review+shadow+talk+'</div>'+stats()+'</section>','Cześć!')
if(t===4)return render(t,'<section><div>'+zeroLink()+bankLink()+list(4)+'<h2 class="heading">Poznane zdania</h2>'+(Object.keys(db.cards).map(i=>item('volume-2','green',han(cards[i].slice(1)),'Powtórka · '+db.cards[i].due,'play('+i+')')).join('')||'<p>Oceń pierwszą fiszkę, aby zobaczyć ją tutaj.</p>')+'</div>'+stats()+'</section>')
render(t,(t===1?zeroLink()+bankLink()+review:t===2?shadow+item('ear','orange','Cztery tony','Rozpoznaj ton sylaby „ma”','pair()'):'')+'<h2 class="heading">'+['','Zestawy','Rozmowy','Minihistorie'][t]+'</h2>'+list(t))}
function start(m,l=0,skipIntro=false){
 if(!skipIntro&&l===0&&(m===4||m===1)&&!db.cards[0]&&!db.done[0]&&!introDone(3)){
  const k=introDone(2)?3:2
  return card(0,'<h2>W herbaciarni</h2><p>Najpierw poznaj słowa związane z herbatą i naucz się zamawiać jedną szklankę.</p>'+btn(sectionsZH[k][0],'zero('+k+')','primary')+btn('Znam te słowa','start('+m+',0,true)','soft'),'Przed lekcją')
 }
mode=m;topic=l;pos=0;queue=Array.from({length:5},(_,i)=>5*l+i)
if(m===5)queue=due().concat(orderedCards.filter(i=>!db.cards[i])).slice(0,10)
if(m===3)return story()
step()}
function card(t,s,title){render(t,'<div class="card">'+s+'</div>',title)}
function step(show=false,prepared=false){
let l=lessons[topic],i=queue[pos],t=mode===4?0:mode===1||mode===5?1:2
if(i===undefined){
if(mode===4){db.done[topic]=true;save()}
return card(t,'<h2>'+(queue.length?'Gotowe!':'Wszystko powtórzone!')+'</h2><p>'+(queue.length?'Liczba przećwiczonych zdań · '+queue.length:'Wróć jutro lub wybierz dowolny zestaw.')+'</p>'+(mode===4?btn('Przećwicz rozmowę','start(2,'+topic+')','primary'):'')+btn('Wróć do planu','page()','soft'),'Podsumowanie')}
if(!show&&!prepared&&mode===5&&i===0&&!db.cards[0]&&!introDone(3))return card(1,'<h2>Zanim zamówisz herbatę</h2>'+btn('Poznaj słowa','zero('+(introDone(2)?3:2)+')','primary')+btn('Znam te słowa','preview()','soft'),'Podstawy')
if(!show&&!prepared&&(mode===4||mode===1||mode===5)&&!db.cards[i])return preview()
let [pl,en]=cards[i],talk=mode===2,shadow=mode===6
let s='<progress value="'+pos+'" max="'+queue.length+'"></progress><p>'+(pos+1)+' / '+queue.length+'</p>'
if(talk)s+=han(l[3][pos])+ '<small>'+l[3][pos][2]+'</small>'+sound(15+5*topic+pos)
s+='<p>'+(shadow?'Mów razem z lektorem.':talk?'Odpowiedz na głos po mandaryńsku.':'Powiedz po mandaryńsku z pamięci.')+'</p><h2>'+pl+'</h2>'
if(show||shadow)s+=han([en,cards[i][2]])+sound(i)+'<hr>'+(talk||shadow?btn('Dalej '+icon('arrow-right'),'rate(2)','primary'):row(btn('Powtórz','rate(0)','orange')+btn('Trudne','rate(1)','soft')+btn('Umiem','rate(2)','primary')))
else s+=btn(talk?'Przykładowa odpowiedź':'Pokaż odpowiedź','step(true)','primary')
if(!talk&&!shadow&&!show)s+=btn('Przejdź słowo po słowie','preview()','soft')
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
$('.pin').textContent=off?'Pokaż pinyin':'Ukryj pinyin'
}
function togglePin(){localStorage.pinZH=localStorage.pinZH==='off'?'on':'off';applyPin()}
function pair(i=Math.floor(Math.random()*4),a=null){
const labels=['1 · mā →','2 · má ↗','3 · mǎ ↘↗','4 · mà ↘']
let result=a===null?row(tones.map((_,k)=>btn(labels[k],'pair('+i+','+k+')','primary')).join('')):'<p>'+(a===i?'Brawo!':'Spróbuj jeszcze raz.')+'</p>'+han(tones[i])+'Ton '+(i+1)+' · '+tones[i][2]+btn('Następny ton','pair()','primary')
card(2,'<h2>Który ton słyszysz?</h2>'+sound(30+i)+'<p>Posłuchaj, jak zmienia się wysokość głosu.</p>'+result+tip(4),'Cztery tony')
if(a===null)play(30+i);else if(a===i)mark('pair'+i)}
page()

