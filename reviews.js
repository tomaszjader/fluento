// One calendar per course. Existing card and word IDs keep their original meaning.
const reviewIntervals=[1,1,3,7,14,30]
let engine
const memoryEngine=()=>engine??=window.FluentStudy.fsrs({enable_fuzz:false,enable_short_term:false})
function unpack(previous,now=new Date()){
 const c=window.FluentStudy.createEmptyCard(now)
 if(!previous?.memory)return c
 const [stability,difficulty,elapsed_days,scheduled_days,reps,lapses,state,last,learning_steps]=previous.memory
 return Object.assign(c,{stability,difficulty,elapsed_days,scheduled_days,reps,lapses,state,last_review:new Date(last),learning_steps,due:new Date(previous.due+'T12:00:00')})
}
function nextReview(previous,rating){
 const today=date()
 if(rating===2&&previous?.due>today)return previous
 const level=rating===2?Math.min(5,(previous?.level||0)+1):0
 const state={level,due:date(rating?reviewIntervals[level]:0),log:[...(previous?.log||[]),[today,rating]].slice(-8)}
 if(typeof window!=='undefined'&&window.FluentStudy){
  const now=new Date()
  const c=memoryEngine().next(unpack(previous,now),now,rating+1).card
  state.memory=[c.stability,c.difficulty,c.elapsed_days,c.scheduled_days,c.reps,c.lapses,c.state,now.getTime(),c.learning_steps||0]
  if(rating===2)state.due=date(Math.max(1,c.scheduled_days))
 }
 return state
}
function whenDue(day){
 if(day<=date())return 'dzisiaj'
 if(day===date(1))return 'jutro'
 return new Date(day+'T12:00:00').toLocaleDateString('pl-PL',{day:'numeric',month:'long'})
}
function reviewButtons(action,previous){
 return row(['Powtórz','Trudne','Umiem'].map((label,r)=>
  btn('<span>'+label+'<small>'+(r?whenDue(nextReview(previous,r).due):'w tej sesji')+'</small></span>',
   action+'('+r+')',['orange','soft','primary'][r])).join(''))
}
function addBasics(k,day){
 const state=db.basics??={}
 for(const step of sectionsZH[k][1]){
  if(typeof step==='number')state[step]??={level:1,due:day}
 }
}
function importBasics(){
 // Older completed sections have no completion date. Offer a check today.
 if(typeof sectionsZH==='undefined')return
 const before=Object.keys(db.basics||{}).length
 sectionsZH.forEach((_,k)=>{if(introDone(k))addBasics(k,date())})
 if(Object.keys(db.basics||{}).length!==before)save()
}
function reviewList(){
 const result=[]
 for(const kind of ['basics','starters','cards','words']){
  for(const [key,state] of Object.entries(db[kind]||{})){
   const i=Number(key)
   if(kind==='words'&&db.paused?.[i]||kind==='starters'&&!learn.foundations[i]||kind==='basics'&&!zh)continue
   const source=kind==='starters'?'Podstawy':kind==='words'?'Bank słów · lekcja '+(Math.floor(i/10)+1):
    kind==='cards'?lessons[Math.floor(i/5)][0]:introTitle(sectionsZH.findIndex(([,steps])=>steps.includes(i)))
   result.push({kind,i,source,due:state.due})
  }
 }
 return result.sort((a,b)=>a.due.localeCompare(b.due))
}
function dueReviews(list=reviewList()){
 const today=date()
 return list.filter(x=>x.due<=today)
}
function reviewNav(){
 const today=date()
 const pending=dueReviews().length>0
 return pending?'<span class="due-dot" aria-label="Masz powtórki na dziś" role="img"></span>':''
}
function reviewLink(){
 const list=reviewList(), count=dueReviews(list).length
 const label=count?'Powtórki na dziś · '+count:'Powtórki'
 const note=count?'Zacznij od najstarszych kart':list.length?'Następna powtórka '+whenDue(list[0].due):'Oceń pierwszą kartę, aby ustalić termin'
 return '<div id="reviewReminder" role="status">'+item('calendar-check',count?'orange':'green',label,note,'page(1)')+'</div>'
}
function reviewSummary(states){
 const days=states.map(x=>x?.due).filter(Boolean).sort()
 if(!days.length)return ''
 return '<p>Najbliższa powtórka z tej sesji · <b>'+whenDue(days[0])+'</b></p>'+btn('Zobacz powtórki','page(1)','soft')
}
function reviewPanel(){
 const list=reviewList(), pending=dueReviews(list), today=date()
 const late=pending.filter(x=>x.due<today).length
 const upcoming=new Map(),groups=new Map()
 for(const x of list){
  if(x.due>today)upcoming.set(x.due,(upcoming.get(x.due)||0)+1)
  else{
   if(!groups.has(x.source))groups.set(x.source,{ref:x,count:0})
   groups.get(x.source).count++
  }
 }
 let s='<article class="bank-intro" id="reviewPanel"><h2>Na dziś · '+pending.length+'</h2>'
 if(pending.length){
  s+='<p>Zaplanowane na dziś · '+(pending.length-late)+'<br>Zaległe z poprzednich dni · '+late+'</p>'
  s+=btn('Powtórz teraz · '+Math.min(20,pending.length),'beginReviews()','primary')
  s+='<details class="rule"><summary>Wybierz lekcję</summary>'
  for(const [source,{count,ref}] of groups){
   s+=btn(source+' · '+count,"beginReviews('"+ref.kind+"',"+ref.i+")",'soft')
  }
  s+='</details>'
 }else s+='<p>'+(list.length?'Na dziś gotowe. Następna powtórka '+whenDue(list[0].due)+'.':'Oceń zdanie lub słowo po odsłonięciu odpowiedzi.'+(zh?' Ukończona część lekcji 0 też trafi tu na jutro.':''))+'</p>'
 if(upcoming.size){
  s+='<h3>Najbliższe terminy</h3>'
  for(const [day,count] of [...upcoming].slice(0,7)){
   const sources=new Map()
   for(const x of list)if(x.due===day)sources.set(x.source,(sources.get(x.source)||0)+1)
   s+='<details><summary>'+whenDue(day)+' · '+count+'</summary>'+[...sources].map(([name,n])=>'<p>'+name+' · '+n+'</p>').join('')+'</details>'
  }
 }
 s+='<details><summary>Kalendarz · 28 dni od dziś</summary><div class="activity">'+Array.from({length:28},(_,i)=>'<span title="'+date(i)+'">'+date(i).slice(8)+'.'+date(i).slice(5,7)+'<br><b>'+(i?upcoming.get(date(i))||0:pending.length)+'</b></span>').join('')+'</div></details>'+btn('Ustaw przypomnienia','learn.settings()','soft')
 return s+'<details class="rule"><summary>Jak działają powtórki?</summary><p>Najpierw spróbuj odpowiedzieć z pamięci. „Powtórz” wraca na koniec sesji, a „Trudne” na jutro. Po „Umiem” FSRS dobiera odstęp na podstawie ocen. W wersji bez modułu FSRS używamy odstępów 1, 3, 7, 14 i 30 dni.</p><p>Wcześniejsza udana próba nie przesuwa terminu. Sam odsłuch nie ustawia daty. Przypomnienia widzisz po otwarciu tego kursu. Zaległe karty czekają, aż je powtórzysz.</p></details></article>'
}
let reviewQueue=[],reviewPos=0,reviewRevealed=false
function beginReviews(kind,i){
 const pending=dueReviews()
 const source=pending.find(x=>x.kind===kind&&x.i===i)?.source
 reviewQueue=pending.filter(x=>!kind||x.source===source).slice(0,20)
 reviewPos=0
 showReview()
}
function showReview(reveal=false){
 reviewRevealed=reveal
 const entry=reviewQueue[reviewPos]
 if(!entry){
  if(learn.finish())return
  const count=dueReviews().length
  return card(1,'<h2>Sesja zakończona</h2><p>Powtórzone karty · '+new Set(reviewQueue).size+'</p>'+
   (count?btn('Pozostało na dziś · '+count,'beginReviews()','primary'):'')+reviewLink(),'Powtórki')
 }
 const {kind,i,source}=entry
 let question,answer,listenAgain
 if(kind==='words'){
  const [word,meaning,sentence,pl,py,pinyin,refs]=vocabulary[i]
  const escaped=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  const rx=new RegExp(zh?escaped:'(?<!\\p{L})'+escaped+'(?!\\p{L})','iu')
  const gap=sentence.replace(rx,' ____ ')
  question='<h2>'+pl+'</h2>'+(gap===sentence?'<p>Powiedz całe zdanie.</p>':'<p class="bank-sentence">'+gap+'</p>')
  answer=(zh?han([sentence,pinyin]):'<h2>'+sentence+'</h2>')+'<p><b>'+word+'</b>'+(zh?' <span class="py">'+py+'</span>':'')+(zh||!synthetic?' · '+meaning:'')+'</p>'+
   row(btn('Odsłuchaj','speakBank('+i+')','soft')+btn('0,75×','speakBank('+i+',.75)','soft'))+credit(refs)
  listenAgain=()=>speakBank(i)
  answer=learn.decorate(i,answer)
 }else if(kind==='starters'){
  const [s,p]=learn.foundations[i]
  question='<h2>'+p+'</h2>'
  answer='<h2>'+s+'</h2>'+btn('Posłuchaj','learn.basicSay('+i+')','soft')
  listenAgain=()=>learn.basicSay(i)
 }else if(kind==='cards'){
  const [pl,sentence,py]=cards[i]
  question='<h2>'+pl+'</h2>'
  answer=(zh?han([sentence,py]):'<h2>'+sentence+'</h2>')+sound(i)
  listenAgain=()=>play(i)
 }else{
  const [z,p,pl]=basics[i]
  question='<h2>'+pl+'</h2>'
  answer=han([z,p])+listen(z)
  listenAgain=()=>pronounce(z)
 }
 card(1,'<progress value="'+reviewPos+'" max="'+reviewQueue.length+'"></progress><p>'+source+' · '+(reviewPos+1)+' / '+reviewQueue.length+'</p><p>Odpowiedz z pamięci.</p>'+question+
  (reveal?answer+'<hr>'+reviewButtons('gradeReview',db[kind][i]):btn('Pokaż odpowiedź','showReview(true)','primary'))+
  btn('Wróć do powtórek','page(1)','soft'),'Powtórki')
 if(reveal)listenAgain()
}
function gradeReview(r){
 if(!reviewRevealed)return
 const x=reviewQueue[reviewPos++]
 db[x.kind][x.i]=nextReview(db[x.kind][x.i],r)
 if(!r)reviewQueue.push(x)
 mark(({starters:'starter',cards:'card',words:'word',basics:'basic'})[x.kind]+x.i)
 showReview()
}

// A phone can keep the same tab open overnight. Leave active exercises alone.
if(typeof document!=='undefined'&&document.addEventListener){
 let lastDay=new Date().toLocaleDateString('sv-SE')
 function refreshReviewDay(){
  if(document.hidden||typeof page!=='function'||lastDay===date())return
  lastDay=date()
  if(document.getElementById('reviewPanel'))page(1)
  else if(document.getElementById('reviewReminder'))page()
 }
 document.addEventListener('visibilitychange',refreshReviewDay)
 window.addEventListener('pageshow',refreshReviewDay)
 setInterval(refreshReviewDay,60000)
}
