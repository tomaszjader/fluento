const exportDir=synthetic?lang+'/':''
const packSize=1000
const lessonSize=10
const packTotal=vocabulary.length/packSize
const packOf=i=>Math.floor(i/packSize)
const bankState=()=>db.words??={}
const bankDue=(pack=-1)=>Object.keys(bankState()).map(Number)
 .filter(i=>!db.paused?.[i]&&(pack===-1||packOf(i)===pack)&&db.words[i].due<=date())
 .sort((a,b)=>db.words[a].due.localeCompare(db.words[b].due))
const groupIds=n=>Array.from({length:lessonSize},(_,i)=>lessonSize*n+i)
function bankNext(pack=-1){
 const start=pack<0?0:packSize*pack
 const end=pack<0?vocabulary.length:start+packSize
 for(let i=start;i<end;i++) if(!db.paused?.[i]&&!bankState()[i]) return Math.floor(i/lessonSize)
 return start/lessonSize
}
function bankLink(){
 const count=Object.keys(bankState()).length, due=bankDue().length
 return item('library-big','green','Bank 4000 słów',count+' / 4000 przećwiczonych · '+due+' do powtórki','bankHome()')
}
let block=0,deck=[],cursor=0,unit=0,exercise='',answered=false,difficult=new Set(),reviewPack=-1
function openPack(k){
 bankHome(Math.floor(bankNext(k)/10))
}
function bankHome(n){
 const pack=n===undefined?(db.lastPack??Math.floor(bankNext()/100)):Math.floor(n/10)
 const next=bankNext(pack)
 block=n??Math.floor(next/10)
 db.lastPack=pack
 save()
 const counts=Array(packTotal).fill(0)
 for(const i of Object.keys(bankState())) counts[packOf(i)]++
 const due=bankDue(pack).length,allDue=bankDue().length
 const tabs=counts.map((count,k)=>
  '<button class="pack" aria-pressed="'+(k===pack)+'" onclick="openPack('+k+')">'+
  '<small>Paczka '+(k+1)+'</small><b>'+(k*1000+1)+'–'+(k+1)*1000+'</b>'+
  '<progress value="'+count+'" max="1000"></progress><small>'+count+' / 1000</small></button>').join('')
 const heading=counts[pack]===1000?'Powtórz od '+(next+1)+'. lekcji':counts[pack]?'Kontynuuj · lekcja '+(next+1):'Zacznij · lekcja '+(next+1)
 const intro='<div class="spread"><b>'+Object.keys(bankState()).length+' / 4000 przećwiczonych</b>'+
  (allDue?btn('Wszystkie powtórki · '+allDue,'beginBank(-1)','soft'):'')+'</div>'+
  '<div class="packs">'+tabs+'</div><article class="bank-intro"><h2>Lekcje '+(pack*100+1)+'–'+(pack+1)*100+'</h2>'+
  '<p>Po 10 słów na lekcję. Posłuchaj zdań, uzupełnij luki i spróbuj powiedzieć każde zdanie z pamięci.</p>'+
  '<div class="row">'+btn(heading,'unitPage('+next+')','primary')+
  (due?btn('Powtórz z paczki · '+due,'beginBank(-1,2,false,'+pack+')','soft'):'')+
  '<a download href="'+exportDir+(pack+1)*1000+'-slow.csv">Pobierz paczkę CSV</a></div></article>'
 render(1,'<div class="bank">'+intro+'<input type="search" aria-label="Szukaj we wszystkich paczkach" placeholder="Szukaj we wszystkich paczkach…" oninput="findWord(this.value)"><div id="matches"></div><details class="rule"><summary>Skąd pochodzą słowa i przykłady?</summary><p>Kolejność uwzględnia częstość w danych wordfreq i dostępność przykładów. Liczymy różne formy wyrazów, a w mandaryńskim również partykuły i połączenia wyrazów. To wybór do ćwiczeń, nie ścisły ranking.</p><p>'+(synthetic?'Tłumaczenia dotyczą całych zdań połączonych przez wspólną wersję angielską. Sens może się różnić. Odsłuch wymaga głosu systemowego.':'Znaczenia w paczkach 2–4 przetłumaczono automatycznie.')+' Sprawdź sens słowa w zdaniu. Większość przykładów pochodzi z Tatoeba na licencji <a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noopener">CC BY 2.0 FR</a>. Autorzy i linki są przy każdej karcie. Audio syntetyczne. '+(zh?'Zastosowano znaki uproszczone i automatyczny pinyin. Większość tłumaczeń połączono przez wspólne zdanie angielskie. Mogą pojawić się różnice znaczeń.':'')+'</p><a download href="'+exportDir+'caly-bank.csv">Pobierz wszystkie 4000 haseł</a></details></div>','Bank 4000 słów')
 findWord('')
}
const fold=t=>t.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f\s]/g,'').replaceAll('ł','l')
const searchRows=vocabulary.map(r=>r.slice(0,6).map(fold))
function findWord(value){
 const q=fold(value)
 let html=''
 if(q){
  let ids=vocabulary.map((_,i)=>i).filter(i=>searchRows[i].some(s=>s.includes(q)))
  const rank=i=>searchRows[i].slice(0,2).includes(q)?0:searchRows[i][0].startsWith(q)?1:2
  ids.sort((a,b)=>rank(a)-rank(b))
  html='<p>Wyniki · '+ids.length+(ids.length>50?' (pierwsze 50)':'')+'</p>'+ids.slice(0,50).map(i=>wordLine(i)).join('')
 }else{
  html='<label>Zakres lekcji <select onchange="bankHome(+this.value)">'+Array.from({length:10},(_,k)=>10*Math.floor(block/10)+k).map(b=>'<option value="'+b+'" '+(block===b?'selected':'')+'>'+(10*b+1)+' – '+(10*b+10)+'</option>').join('')+'</select></label>'
  for(let n=block*10;n<block*10+10;n++){
   const ids=groupIds(n),seen=ids.filter(i=>bankState()[i]).length
   html+=item(seen===10?'check':'book-open',seen===10?'green':'','Lekcja '+(n+1)+' · '+seen+'/10',ids.map(i=>vocabulary[i][0]).join(' · '),'unitPage('+n+')')
  }
 }
 $('#matches').innerHTML=html
 lucide.createIcons()
}
function wordLine(i){
 const [w,g,s,p,py]=vocabulary[i]
 return item('headphones',bankState()[i]?'green':'',w+(py?' <span class="py">'+py+'</span>':'')+(synthetic?' · '+s:' · '+g),'Lekcja '+(Math.floor(i/10)+1)+' · '+p+(bankState()[i]?' · Powtórka '+whenDue(bankState()[i].due):''),'example('+i+')')
}
function unitPage(n){
 unit=n
 db.lastPack=Math.floor(n/100);save()
 const ids=groupIds(n),pending=ids.filter(i=>!bankState()[i])
 render(1,'<div class="bank">'+btn('← Bank słów','bankHome('+Math.floor(n/10)+')','soft')+'<article class="bank-intro"><h2>Od słowa do zdania</h2><p>Posłuchaj, powtórz za lektorem i zmień jeden szczegół. Zakryj odpowiedź i uzupełnij lukę. Na koniec opowiedz krótką historię z trzema słowami z lekcji.</p><div class="row">'+btn('1. Poznaj zdania','beginBank('+n+',0)','primary')+btn('2. Uzupełnij luki','beginBank('+n+',1)','soft')+btn('3. Powiedz z pamięci','beginBank('+n+',2)','soft')+'</div>'+(canCache&&!synthetic?btn('Zapisz nagrania offline','cacheLesson(this,'+n+')','soft'):'')+(pending.length&&pending.length<10?btn('Dokończ · '+pending.length+' słów','beginBank('+n+',1,true)','soft'):'')+'</article>'+ids.map(wordLine).join('')+'</div>','Lekcja '+(n+1))
}
function speakBank(i,rate=1){
 player.onended=null
 if(synthetic)return speak(vocabulary[i][2],rate)
 player.src='bank-audio/'+i+'.mp3'
 player.playbackRate=rate
 player.play().catch(audioError)
}
function beginBank(n,type=2,remaining=false,pack=-1){
 reviewPack=pack
 unit=n;exercise=type;cursor=0;difficult.clear()
 deck=n<0?bankDue(pack).slice(0,20):groupIds(n).filter(i=>!remaining||!bankState()[i])
 deck=deck.filter(i=>!db.paused?.[i])
 if(type)for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 bankCard()
}
function example(i){
 unit=Math.floor(i/10);cursor=0;deck=[i];exercise=0;bankCard()
}
function credit(refs){
 if(!refs.length)return "<small>Przykład własny Fluento</small>"
 return '<details class="rule"><summary>Źródło i autorzy</summary>Tatoeba · <a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noopener">CC BY 2.0 FR</a><br>'+refs.map(([id,user],j)=>'<a target="_blank" rel="noopener" href="https://tatoeba.org/en/sentences/show/'+id+'">'+[(lang.toUpperCase()),'PL','EN'][j]+' · '+user+'</a>').join(' / ')+'</details>'
}
function bankCard(reveal=false){
 const i=deck[cursor],back=unit<0?'bankHome()':'unitPage('+unit+')'
 if(i===undefined){
  if(learn.finish())return
  const practice=exercise===0
  return card(1,'<h2>'+(practice?'Czas na próbę z pamięci':'Sesja zakończona')+'</h2><p>'+new Set(deck).size+' różnych haseł'+(practice?'':' · do ponownego ćwiczenia w sesji było '+difficult.size)+'</p>'+(practice?'<p>Oceń słowa w następnym ćwiczeniu, aby zaplanować powtórki.</p>':reviewSummary(deck.map(j=>bankState()[j])))+(practice?btn('Uzupełnij luki','beginBank('+unit+',1)','primary'):unit<0?(bankDue(reviewPack).length?btn('Następne powtórki','beginBank(-1,2,false,'+reviewPack+')','primary'):''):('<p>Ułóż własną historię ze słowami '+deck.slice(0,3).map(j=>vocabulary[j][0]).join(', ')+'.</p>'+(exercise===1?btn('Powiedz całe zdania','beginBank('+unit+',2)','primary'):'')+(unit<399?btn(((unit+1)%100===0?'Kolejna paczka · ':'')+'Lekcja '+(unit+2),'unitPage('+(unit+1)+')','soft'):'')))+btn('Bank słów','bankHome()','soft'),'Podsumowanie')
 }
 const [w,g,s,p,py,pys,refs]=vocabulary[i]
 answered=reveal
 const rx=zh?new RegExp(w):new RegExp('(?<!\\p{L})'+w+'(?!\\p{L})','iu')
 let content='<progress value="'+(cursor+1)+'" max="'+deck.length+'"></progress><p>'+(cursor+1)+' / '+deck.length+' · '+['Posłuchaj i powtórz','Powiedz brakujące słowo','Przetłumacz na głos'][exercise]+'</p><h2>'+p+'</h2>'
 if(!exercise||reveal){
  content+='<div class="bank-sentence" lang="'+(lang)+'">'+s.replace(rx,'<mark>$&</mark>')+'</div>'+(zh?'<span class="py">'+pys+'</span>':'')+'<p><b>'+w+'</b> '+(zh?'<span class="py">'+py+'</span>':'')+(synthetic?'':' · '+g)+'</p>'+row(btn(icon('volume-2')+'Odsłuchaj','speakBank('+i+')','soft')+btn('0,75×','speakBank('+i+',.75)','soft'))
  content=learn.decorate(i,content)
  content+='<hr>'+(exercise?reviewButtons('bankRate',bankState()[i]):btn(deck.length===1?'Zobacz lekcję':'Dalej',deck.length===1?back:'cursor++;bankCard()','primary'))+credit(refs)
 }else{
  if(exercise===1) content+='<div class="bank-sentence">'+s.replace(rx,' ____ ')+'</div><details class="rule"><summary>Podpowiedź</summary>'+(synthetic?w[0]+'… ('+w.length+')':g)+'</details>'
  content+=btn('Pokaż odpowiedź','bankCard(true)','primary')+tip(0)
 }
 if(refs.length===3)content+='<small>Tłumaczenie pośrednie przez angielski</small>'
 card(1,content+btn(unit<0?'← Bank słów':'← Lekcja '+(unit+1),back,'soft'),unit<0?'Powtórki':'Lekcja '+(unit+1))
 if(reveal||!exercise)speakBank(i)
}
function bankRate(r){
 if(!answered)return
 const i=deck[cursor],prev=bankState()[i]
 if(!prev)(db.days[date()]??=[]).push('fresh-'+i)
 db.words[i]=nextReview(prev,r)
 if(!r){deck.push(i);difficult.add(i)}
 mark('word'+i);cursor++;bankCard()
}
