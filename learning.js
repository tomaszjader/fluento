const learn=(()=>{
 const courseId=zh?'zh':lang
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
 const prefs=()=>db.preferences||{}
 const limit=()=>prefs()[0]??5
 const opt=(key,value)=>{(db.preferences??={})[key]=value;save()}
 const paused=i=>db.paused?.[i]
 const word=i=>vocabulary[i][0]
 const all=vocabulary.map((_,i)=>i)
 const mastered=i=>db.words?.[i]?.level>=3
 const hardWord=i=>db.words?.[i]?.level===0
 const title=['Powtórz','Trudne','Umiem']
 const index=new Map(all.map(i=>[word(i).toLowerCase(),i]))
 const segment=zh&&typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'word'}):null
 const parts=new Map()
 function tokens(i){
  if(!parts.has(i)){
   const s=vocabulary[i][2]
   const a=segment?[...segment.segment(s)].map(x=>x.segment):s.match(zh?/\p{Script=Han}|./gu:/[\p{L}’']+|[^\p{L}’']+/gu)||[]
   parts.set(i,a)
  }
  return parts.get(i)
 }
 const lexical=t=>/\p{L}/u.test(t)
 function known(){
  const set=new Set(Object.keys(db.words||{}).filter(i=>db.words[i].level>0).map(i=>word(i).toLowerCase()))
  if(zh)for(const i in db.basics)if(db.basics[i].level)set.add(basics[i][0])
  for(const i in db.starters)if(db.starters[i]?.level)set.add((foundations[i]?.[0]||'').split(zh?' ':'|')[0].toLowerCase())
  return set
 }
 function suggest(max){
  if(!max)return []
  const seen=known(),sentences=new Set(Object.keys(db.words||{}).map(i=>vocabulary[i][2]))
  const pool=[]
  for(const i of all){
   if(db.words?.[i]||paused(i)||sentences.has(vocabulary[i][2]))continue
   const missing=new Set(tokens(i).filter(lexical).map(t=>t.toLowerCase()).filter(t=>!seen.has(t)))
   if(missing.size>2)continue
   pool.push([i,missing.size])
   if(pool.length>=max*5)break
  }
  const ids=[]
  for(const [i] of pool.sort((a,b)=>a[1]-b[1])){
   const s=vocabulary[i][2]
   if(!sentences.has(s)){ids.push(i);sentences.add(s)}
   if(ids.length===max)break
  }
  return ids
 }
 const startWords={
 en:['I|ja','you|ty','am|jestem','are|jesteś','a student|uczeń','I am a student.|Jestem uczniem.','You are a student.|Jesteś uczniem.','tea|herbata','want|chcieć','I want tea.|Chcę herbatę.','please|proszę','Tea, please.|Poproszę herbatę.'],
 es:['yo|ja','tú|ty','soy|jestem','eres|jesteś','estudiante|uczeń','Soy estudiante.|Jestem uczniem.','Eres estudiante.|Jesteś uczniem.','té|herbata','quiero|chcę','Quiero té.|Chcę herbatę.','por favor|proszę','Té, por favor.|Poproszę herbatę.'],
 ru:['я|ja','ты|ty','студент|student','Я студент.|Jestem studentem.','Ты студент.|Jesteś studentem.','чай|herbata','хочу|chcę','Я хочу чай.|Chcę herbatę.','пожалуйста|proszę','Чай, пожалуйста.|Poproszę herbatę.']
 }
 const starter=(startWords[courseId]||[]).map(t=>t.split('|'))
 const voiceLang={en:'en-GB',ru:'ru-RU',es:'es-ES',zh:'zh-CN'}[courseId]
 let speaking,round=null,stage=0,session=null,active=false
 function say(text,language=voiceLang,end){
  if(typeof stopSpeech==='function')stopSpeech()
  if(!window.speechSynthesis){notifyOffline('Brak syntezy mowy w tej przeglądarce.');return}
  cancelSpeech()
  player.pause()
  const u=speaking=new SpeechSynthesisUtterance(text)
  u.lang=language;u.rate=.88
  u.onend=()=>{if(speaking===u){speaking=null;end?.()}}
  u.onerror=()=>{if(speaking===u){speaking=null;notifyOffline('Sprawdź głos dla wybranego języka w ustawieniach urządzenia.');if(session)audioStop()}}
  speechSynthesis.speak(u)
 }
 function cancelSpeech(){if(speaking){speaking=null;speechSynthesis.cancel()}}
 const common=()=>item('compass','green','Narzędzia nauki','Biblioteka · słuchanie · ścieżka · ustawienia','learn.hub()')
 const events=()=>db.days[date()]||[]
 const newLeft=()=>Math.max(0,limit()-events().filter(v=>v.startsWith('fresh-')).length)
 const nextZero=()=>zh?sectionsZH.findIndex((_,k)=>!introDone(k)):starter.findIndex((_,i)=>!db.starters?.[i])
 function home(){
  const due=dueReviews().length, n=due>=20?0:newLeft()
  const intro=nextZero()
  return '<article class="focus-plan"><small>TWÓJ PLAN · '+new Date().toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long'})+'</small><h2>'+ (due?'Najpierw powtórki':nextZero()>=0?'Od słowa do zdania':'Czas na praktykę')+'</h2><p>Powtórki · '+due+' &nbsp; '+(zh&&intro>=0&&n?'Lekcja 0 · część '+(intro+1):'Nowe słowa · do '+n)+'<br>'+(zh?'Tony · ':'')+'Słuchanie'+(intro<0?' · rozmowa':'')+'</p>'+btn('Rozpocznij naukę '+icon('arrow-right'),'learn.daily()','primary')+'</article>'+common()
 }
 function hub(){
  const links=[
   ['route','Ścieżka nauki','Od podstaw do samodzielnych wypowiedzi','path()'],
   ['library-big','Moje słowa','Ulubione, własne zestawy i trudne karty','library()'],
   ['ear','Rozumienie ze słuchu','Wybierz znaczenie, rozpoznaj słowo lub ułóż zdanie','hear()'],
   ['headphones','Tryb słuchawkowy','Polski → pauza → odpowiedź → powtórzenie','audioMenu()'],
   ['messages-square','Rozmowa','Scenki i rozmowa z lokalnym modelem AI','chat()'],
   ['chart-no-axes-column','Moje wyniki','Pamięć, aktywność i błędy','statsPage()'],
   ['settings','Ustawienia nauki','Limit słów · powiadomienia · kopia zapasowa','settings()']
  ]
  if(zh)links.splice(1,0,['languages','Pracownia chińskiego','Pinyin · pary tonów · znaki · wymowa zdań','mandarin()'])
  render(3,'<div class="bank">'+links.map(([ic,t,h,a])=>item(ic,'green',t,h,'learn.'+a)).join('')+'</div>','Narzędzia nauki')
 }
 const back=()=>btn('Wróć do narzędzi','learn.hub()','soft')
 const boxPage=(t,s)=>card(3,'<div class="learn-box">'+s+back()+'</div>',t)
 const used=i=>db.words?.[i]
 let filter='all',pageNo=0,search=''
 const labels={all:'Wszystkie',master:'Opanowane',active:'W nauce',hard:'Trudne',stars:'Ulubione',fresh:'Nowe',pause:'Zawieszone',reports:'Zgłoszone'}
 function matches(i){
  if(filter.startsWith('set:'))return db.collections?.[i]===filter.slice(4)
  return ({all:true,master:mastered(i),active:used(i)&&!mastered(i),hard:hardWord(i),stars:db.stars?.[i],fresh:!used(i),pause:paused(i),reports:db.reports?.[i]})[filter]
 }
 function library(reset=true){
  if(reset){filter='all';pageNo=0;search=''}
  const sets=[...new Set(Object.values(db.collections||{}).filter(Boolean))]
  const options=Object.entries(labels).concat(sets.map(v=>['set:'+v,v]))
  render(3,'<div class="bank"><div class="row">'+btn('Narzędzia','learn.hub()','soft')+'<select aria-label="Filtr słów" onchange="learn.filter(this.value)">'+options.map(([k,t])=>'<option value="'+esc(k)+'" '+(k===filter?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></div><p>Wybierz słowo, aby dodać je do własnego zestawu.</p><input aria-label="Szukaj słowa" placeholder="Szukaj słowa lub tłumaczenia" value="'+esc(search)+'" oninput="learn.search(this.value)"><div id="library-list"></div></div>','Moje słowa')
  listWords()
 }
 let found=[]
 function listWords(){
  found=all.filter(i=>matches(i)&&(!search||vocabulary[i].slice(0,6).join(' ').toLowerCase().includes(search.toLowerCase())))
  const from=pageNo*20
  $('#library-list').innerHTML='<p>Wyniki · '+found.length+'</p>'+row((from?btn('Poprzednie','learn.move(-1)','soft'):'')+(from+20<found.length?btn('Dalej','learn.move(1)','soft'):'')+(found.some(i=>!paused(i))?btn('Ćwicz do 20 słów','learn.practice()','primary'):''))+
  found.slice(from,from+20).map(i=>item(db.stars?.[i]?'star':'book-open',mastered(i)?'green':'',(db.stars?.[i]?'★ ':'')+esc(word(i)),(paused(i)?'Zawieszone':used(i)?'Powtórka '+whenDue(used(i).due):'Nowe')+' · '+esc(vocabulary[i][1]||vocabulary[i][3]),'learn.detail('+i+')')).join('')
  lucide.createIcons()
 }
 function toggle(field,i){(db[field]??={})[i]=!db[field][i];save();detail(i)}
 function setGroup(i){
  const v=prompt('Nazwa zestawu. Puste pole usuwa przypisanie.',db.collections?.[i]||'')
  if(v===null)return
  ;(db.collections??={})[i]=v.trim().slice(0,50);save();detail(i)
 }
 function report(i){
  const reason=prompt('Co wymaga poprawy? Opis zapisze się w Twoim profilu. Puste pole usuwa zgłoszenie.',db.reports?.[i]||'')
  if(reason===null)return
  ;(db.reports??={})[i]=reason.trim().slice(0,400);save()
  notifyOffline(reason.trim()?'Zapisano. Wyślij zgłoszenie z karty w Moich słowach.':'Usunięto zgłoszenie.')
 }
 function detail(i){
  const [w,g,s,p,py,pys,refs]=vocabulary[i], state=used(i)
  const seen=known()
  let text=tokens(i).map((token,j)=>!lexical(token)?esc(token):'<button class="lexeme '+(seen.has(token.toLowerCase())?'':'unknown')+'" onclick="learn.explain('+i+','+j+')">'+esc(token)+'</button>').join('')
  const log=(state?.log||[]).slice().reverse().map(([day,r])=>'<p>'+day+' · '+title[r]+'</p>').join('')
  const issue=db.reports?.[i]
  const link='https://github.com/tomaszjader/fluento/issues/new?title='+encodeURIComponent(courseId+' · słowo '+(i+1)+' · '+w)+'&body='+encodeURIComponent(issue||'')
  boxPage('Karta słowa','<h2>'+esc(w)+'</h2>'+(zh&&(!mastered(i)||!prefs()[1])?'<span class="py">'+esc(py)+'</span>':'')+esc(g)+
    '<div class="word-line">'+text+'</div><p id="meaning">Dotknij wyrazu, aby usłyszeć wymowę. Kolor oznacza nowe słowo.</p>'+esc(p)+
    (zh?'<details><summary>Pinyin</summary>'+esc(pys)+'</details>':'')+btn('Posłuchaj zdania','speakBank('+i+')','primary')+
    row(btn(db.stars?.[i]?'★ Usuń z ulubionych':'☆ Ulubione',"learn.toggle('stars',"+i+")",'soft')+btn(paused(i)?'Wznów':'Zawieś',"learn.toggle('paused',"+i+")",'soft'))+
    btn('Zestaw · '+esc(db.collections?.[i]||'Dodaj'),'learn.setGroup('+i+')','soft')+
    (state?'<p>'+retention(state)+' · '+(paused(i)?'Wstrzymano':'Powtórka '+whenDue(state.due))+'</p>':'')+
    '<details><summary>Ostatnie oceny</summary>'+(log||'Brak ocen')+'</details>'+credit(refs)+
    btn('Zgłoś błąd','learn.report('+i+');learn.detail('+i+')','soft')+(issue?'<p>'+esc(issue)+'</p><a href="'+esc(link)+'" target="_blank" rel="noopener">Otwórz szkic publicznego zgłoszenia na GitHubie</a>':'')+btn('Moje słowa','learn.library(false)','soft'))
 }
 function explain(i,j){
  const t=tokens(i)[j],idx=index.get(t.toLowerCase())
  const entry=zh?basics.find(a=>a[0]===t):starter.find(a=>a[0].toLowerCase()===t.toLowerCase())
  $('#meaning').textContent=t+' · '+(entry?.[zh?2:1]||vocabulary[idx]?.[1]||(idx!=null?'Przykład · '+vocabulary[idx][3]:'Brak osobnego tłumaczenia.'))
  if(zh&&introWords.includes(t))pronounce(t);else say(t)
 }
 function practice(){runDeck(found.filter(i=>!paused(i)).slice(0,20))}
 function runDeck(ids){
  if(!ids.length)return hub()
  deck=ids;cursor=0;unit=Math.floor(ids[0]/10);exercise=1;difficult.clear();bankCard()
 }
 function retention(state){
  if(!state?.memory||!window.FluentStudy)return 'Poziom '+state.level+'/5'
  const f=memoryEngine(),c=unpack(state)
  return 'Szansa przypomnienia · '+Math.round(100*f.get_retrievability(c,new Date(),false))+'%'
 }
 function path(){
  const levels=[
   ['A0','Ja, ty, pierwsze zdania',zh?'introMenu()':'learn.basic(0)'],
   ['A0+','Liczby, pytania i przeczenia','learn.extra()'],
   ['A1',lessons.map(l=>l[0]).join(' · '),'page(1)'],
   ['A1+','Słuchanie bez tekstu','learn.hear()'],
   ['A2','Rozwiń odpowiedź w dialogu','learn.chat()'],
   ['B1','Opowiedz własną historię','start(3,0)']
  ]
  boxPage('Ścieżka nauki','<p>Proponowana kolejność ćwiczeń. Poziomy są orientacyjne.</p>'+levels.map(([l,t,a])=>item('book-open','green',l,t,a)).join('')+(zh?btn('Podstawy do HSK · znaki i tony','learn.mandarin()','soft'):''))
 }
 const extras={
 en:['one|jeden','two|dwa','Do you want tea?|Czy chcesz herbatę?','I do not want tea.|Nie chcę herbaty.'],
 es:['uno|jeden','dos|dwa','¿Quieres té?|Czy chcesz herbatę?','No quiero té.|Nie chcę herbaty.'],
 ru:['один|jeden','два|dwa','Ты хочешь чай?|Czy chcesz herbatę?','Я не хочу чай.|Nie chcę herbaty.'],
 zh:['一 yī|jeden','二 èr|dwa','两杯茶 liǎng bēi chá|dwie szklanki herbaty','你要茶吗？ nǐ yào chá ma|Czy chcesz herbatę?','我不要茶。 wǒ bú yào chá|Nie chcę herbaty.']
 }
 const extraItems=extras[courseId].map(t=>t.split('|'))
 function extra(){
  boxPage('A0+ · Pytania i liczby','<p>'+({zh:'Przed 杯 wstaw 两 zamiast 二. Dodaj 吗 na końcu pytania. 不 przed 要 wymawiaj jako bú.',en:'W pytaniu dodaj do przed you. W przeczeniu do not poprzedza want.',ru:'Pytanie zaznacz intonacją. Przed czasownikiem dodaj не, aby zaprzeczyć.',es:'W pytaniu zmień quiero na quieres. W przeczeniu dodaj no przed czasownikiem.'})[courseId]+'</p>'+extraItems.map(([s,p],j)=>item('volume-2','',s,p,'learn.extraSay('+j+')')).join('')+btn('Ćwicz z pamięci','learn.basic('+starter.length+')','primary'))
 }
 const foundations=starter.concat(extraItems)
 function basic(i,show=false){
  const [s,p]=foundations[i]
  card(0,'<p>'+(i+1)+' / '+foundations.length+'</p><h2>'+p+'</h2>'+(show?'<h2>'+s+'</h2>'+btn('Posłuchaj','learn.basicSay('+i+')','soft')+reviewButtons('learn.gradeBasic.bind(null,'+i+')',db.starters?.[i]):btn('Pokaż i posłuchaj','learn.basic('+i+',true)','primary'))+back(),'Podstawy')
  if(show)basicSay(i)
 }
 function basicSay(i){say(foundations[i][0].split(zh?' ':'|')[0])}
 function gradeBasic(i,r){
  const prev=db.starters?.[i]
  ;(db.starters??={})[i]=nextReview(prev,r)
  if(!prev)(db.days[date()]??=[]).push('fresh-basic-'+i)
  mark('starter'+i)
  if(!r)return basic(i)
  if(active)return i+1<round?.basicStop?basic(i+1):advance()
  if(i+1<foundations.length)return basic(i+1)
  path()
 }
 function daily(){
  active=true;stage=0;skipNew=dueReviews().length>=20;advance()
 }
 function advance(){
  if(!active)return
  if(stage===0){
   if(dueReviews().length)return beginReviews()
   stage++
  }
  if(stage===1){
   stage++
   const k=nextZero()
   if(k>=0&&!skipNew&&newLeft()){
    if(zh)return zero(k)
    const stop=Math.min(starter.length,k+newLeft())
    round={basicStop:stop}
    return basic(k)
   }
  }
  if(stage===2){
   stage++
   if(zh)return toneTrainer.open(new Date().getDay()%4)
  }
  if(stage===3){
   stage++
   const ids=skipNew||nextZero()>=0?[]:suggest(newLeft())
   if(ids.length)return runDeck(ids)
  }
  if(stage===4){stage++;return hear(0)}
  if(stage===5){stage++;if(nextZero()<0)return start(2,zh?1:0)}
  active=false
  card(0,'<h2>Plan wykonany</h2><p>Dzisiejsze ćwiczenia · '+count()+'</p>'+reviewLink()+btn('Wyniki','learn.statsPage()','primary'),'Podsumowanie')
 }
 function proceed(){
  if(stage===0&&dueReviews().length)stage=1
  advance()
 }
 function footer(){
  return active?'<div class="plan-footer">'+btn('Dalej w planie','learn.proceed()','primary')+btn('Zakończ plan','page()','soft')+'</div>':''
 }
 function finish(){if(!active)return false;advance();return true}
 const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
 function hear(type=0){
  const pool=Object.keys(db.words||{}).map(Number).filter(i=>!paused(i))
  const first=zh?Object.keys(db.basics||{}).map(Number):Object.keys(db.starters||{}).map(Number).filter(i=>foundations[i])
  const early=active&&nextZero()>=0&&first.length>0&&type===0
  if(active&&nextZero()>=0&&!first.length&&!pool.length)return advance()
  const bank=!early&&pool.length>=4
  const ids=shuffle(early?first:bank?pool:cards.map((_,i)=>i))
  const idx=ids[0]
  const sentence=early?(zh?basics:foundations)[idx][0]:bank?vocabulary[idx][2]:cards[idx][1]
  const pl=early?(zh?basics:foundations)[idx][zh?2:1]:bank?vocabulary[idx][3]:cards[idx][0]
  const labels=early?ids.map(i=>(zh?basics:foundations)[i][zh?2:1]):bank?ids.map(i=>type===1?word(i):vocabulary[i][3]):ids.map(i=>type===1?cards[i][1]:cards[i][0])
  let choices=type===2?(zh?Array.from(sentence).filter(lexical):sentence.replace(/[.!?¿¡,]/g,'').split(/\s+/)):shuffle([...new Set(labels)].slice(0,4))
  round={early,type,bank,idx,pl,sentence,choices,answer:labels[0],step:0,mistakes:0}
  const actions=shuffle(choices.map((_,j)=>j)).map(j=>btn(esc(choices[j]),'learn.guess('+j+',this)','soft')).join('')
  card(2,row(['Znaczenie',bank?'Słowo':'Zdanie','Ułóż'].map((t,j)=>btn(t,'learn.hear('+j+')',j===type?'primary':'soft')).join(''))+'<h2>Co słyszysz?</h2>'+btn('Odtwórz ponownie','learn.repeat()','soft')+'<p id="built-answer"></p><div id="options" class="row">'+actions+'</div><div role="status" id="listen-result"></div>'+back(),'Słuchanie')
  repeat()
 }
 function repeat(){if(round.early)return zh?pronounce(round.sentence):basicSay(round.idx);if(round.bank)speakBank(round.idx);else play(round.idx)}
 function guess(j,el){
  if(round.done||el.disabled)return
  const r=round,v=r.choices[j],correct=v===(r.type===2?r.choices[r.step]:r.answer)
  const out=$('#listen-result')
  if(!correct){
   if(!r.mistakes++)metric('ear',false)
   out.textContent='Spróbuj ponownie. Posłuchaj jeszcze raz.'
   repeat();return
  }
  if(r.type===2){
   el.disabled=true
   $('#built-answer').textContent=r.choices.slice(0,++r.step).join(zh?'':' ')
   if(r.step<r.choices.length){out.textContent='';return}
  }
  r.done=true
  if(!r.mistakes)metric('ear',true)
  mark('hear-'+(r.bank?'word':'card')+r.idx)
  out.innerHTML='<h3>Brawo!</h3><p>'+esc(r.sentence)+'<br>'+esc(r.pl)+'</p>'+btn(active?'Dalej':'Następne',active?'learn.advance()':'learn.hear('+r.type+')','primary')+
   (zh&&!r.early&&!r.bank?btn('Przećwicz wymowę','toneTrainer.phrase('+r.idx+')','soft'):'')
 }
 function audioMenu(){
  boxPage('Tryb słuchawkowy','<h2>Słuchaj i powtarzaj</h2><p>Polskie zdanie, czas na odpowiedź, wzór i pauza na powtórzenie. Wybierz czas przed rozpoczęciem. Pozostaw aplikację na pierwszym planie.</p>'+row([10,15,30,60].map(m=>btn(m+' min','learn.audio('+m+')','soft')).join(''))+'<p>Wymagany systemowy głos polski. W czasie jazdy nie obsługuj ekranu.</p>')
 }
 function audioStop(){
  if(!session)return
  if(typeof stopSpeech==='function')stopSpeech()
  clearTimeout(session.timer);clearTimeout(session.end);session=null
  player.onended=null;player.onerror=null;player.pause();cancelSpeech()
 }
 function audio(minutes){
  const ids=shuffle(Object.keys(db.words||{}).map(Number).filter(i=>!paused(i)))
  const bank=ids.length>0
  if(!bank)ids.push(...cards.map((_,i)=>i))
  card(2,'<h2>'+minutes+' minut</h2><p id="listening" role="status"></p>'+btn('Pauza','learn.pause(this)','primary')+btn('Zakończ','learn.audioMenu()','soft'),'Słuchawki')
  session={ids,bank,n:0,left:minutes*60000}
  audioRun()
 }
 function audioRun(){
  const s=session
  s.start=Date.now()
  s.end=setTimeout(()=>{if(session===s){audioStop();boxPage('Słuchawki','<h2>Koniec sesji</h2>')}},s.left)
  function next(){
   if(s!==session||s.pause)return
   const i=s.ids[s.n%s.ids.length]
   $('#listening').textContent='Zdanie '+(s.n+1)+' · odpowiedz w przerwie'
   say(s.bank?vocabulary[i][3]:cards[i][0],'pl-PL',()=>{
    s.timer=setTimeout(()=>{
     if(s!==session||s.pause)return
     if(s.bank)speakBank(i);else play(i)
     player.onerror=()=>{audioStop();notifyOffline('Nie udało się odtworzyć nagrania.')}
     player.onended=()=>{
      if(s!==session||s.pause)return
      player.onended=null;s.n++;s.timer=setTimeout(next,3500)
     }
    },4500)
   })
  }
  next()
 }
 function pause(button){
  if(!session)return audioMenu()
  const s=session
  s.pause=!s.pause
  if(s.pause){
   if(typeof stopSpeech==='function')stopSpeech()
   s.left-=Date.now()-s.start;clearTimeout(s.timer);clearTimeout(s.end)
   player.onended=null;player.pause();cancelSpeech()
  }else audioRun()
  button.textContent=s.pause?'Wznów':'Pauza'
 }
 let model=null
 function chat(){
  boxPage('Rozmowa','<h2>Wybierz sytuację</h2>'+lessons.map(([t],i)=>item('messages-square','green',t,'Rozmowa z podpowiedziami','start(2,'+i+')')).join('')+
   '<h3>Rozmowa z AI na urządzeniu</h3><p>Model działa lokalnie w obsługiwanych przeglądarkach. Pierwsze użycie może wymagać pobrania modelu. Odpowiedzi mogą zawierać błędy.</p><div id="dialog-ai" aria-live="polite"></div><textarea id="ai-query" maxlength="450" placeholder="Wpisz wypowiedź w języku kursu"></textarea>'+btn('Odpowiedz z AI','learn.ask(this)','primary'))
 }
 async function ask(el){
  const input=$('#ai-query'),out=$('#dialog-ai'),text=input.value.trim()
  if(!text)return
  if(!window.LanguageModel){out.textContent='Brak lokalnego modelu. Wybierz scenkę powyżej.';return}
  el.disabled=true
  try{
   const options={expectedOutputs:[{type:'text',languages:[courseId]}],initialPrompts:[{role:'system',content:'Respond in '+voiceLang+' as a patient A1 language tutor. Give a gentle correction and one short follow-up question.'}]}
   const status=await LanguageModel.availability(options)
   if(status==='unavailable')throw Error()
   if(status==='downloadable'&&!confirm('Pobrać lokalny model przeglądarki? Może zająć kilka GB.'))return
   if(!model)model=await LanguageModel.create(options)
   const answer=await model.prompt(text)
   out.innerHTML+='<p><b>'+esc(text)+'</b><br>'+esc(answer)+'</p>'
   input.value=''
  }catch{out.textContent='Model lub ten język jest niedostępny. Skorzystaj ze scenek.'}
  finally{el.disabled=false}
 }
 function metric(name,ok){
  const id='score-'+name+'-'+Number(ok)+'-'+Date.now()
  mark(id)
 }
 function statsPage(){
  const days=Array.from({length:28},(_,i)=>date(i-27))
  const records=Object.values(db.days).flat()
  const accuracy=name=>{
   const tries=records.filter(t=>t.startsWith('score-'+name+'-'))
   return tries.length?Math.round(100*tries.filter(t=>t.startsWith('score-'+name+'-1-')).length/tries.length)+'% · '+tries.length+' prób':'Brak prób'
  }
  const scores=reviewList().flatMap(x=>db[x.kind][x.i].log||[])
  const errors=all.filter(i=>used(i)?.log?.some(a=>a[1]===0)).sort((a,b)=>used(b).log.filter(e=>!e[1]).length-used(a).log.filter(e=>!e[1]).length)
  const minutes=records.filter(t=>t.startsWith('minute-')).length
  boxPage('Moje wyniki','<h2>'+all.filter(mastered).length+' / '+all.length+'</h2><p>Słowa na poziomie 3 lub wyższym · '+minutes+' min aktywnej nauki</p><p>„Umiem” w ostatnich ocenach · '+(scores.length?Math.round(100*scores.filter(a=>a[1]===2).length/scores.length)+'%':'Brak ocen')+'</p><p>Słuchanie · '+accuracy('ear')+'</p>'+
   (zh?[1,2,3,4].map(t=>'<p>Ton '+t+' · '+accuracy('tone'+t)+'</p>').join(''):'')+
   '<h3>Ostatnie 28 dni</h3><div class="activity">'+days.map(day=>'<span title="'+day+'" data-count="'+Math.min(3,db.days[day]?.length||0)+'">'+day.slice(-2)+'</span>').join('')+'</div><h3>Najczęstsze pomyłki</h3>'+
   (errors.slice(0,5).map(i=>btn(esc(word(i))+' · '+used(i).log.filter(e=>!e[1]).length,'learn.detail('+i+')','soft')).join('')||'Brak błędów')+btn('Ćwicz trudne słowa',"learn.library();learn.filter('hard')",'soft'))
 }
 function download(){
  const data=Object.fromEntries(Object.keys(progressStore.keys).map(k=>[k,progressStore.read(k,progressStore.profile)]))
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:'fluento-v1',data})],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='fluento-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 async function restore(file){
  if(!file)return
  try{
   if(file.size>10000000)throw Error()
   const {format,data}=JSON.parse(await file.text())
   if(format!=='fluento-v1'||!data||progressStore.owner()!==progressStore.profile)throw Error()
   const id=progressStore.profile
   const pairs=Object.keys(progressStore.keys).map(k=>{
    if(!data[k]?.days||!data[k]?.cards)throw Error()
    const old=progressStore.read(k,id)
    return [k,old,progressStore.merge(old,data[k])]
   })
   if(!confirm('Połączyć kopię z bieżącym profilem? Nowsze zmiany pozostaną.'))return
   try{for(const [k,,v] of pairs)progressStore.write(k,id,v)}
   catch(e){for(const [k,old] of pairs)progressStore.write(k,id,old);throw e}
   location.reload()
  }catch{notifyOffline('Nie udało się przywrócić kopii. Sprawdź plik i wolne miejsce.')}
 }
 function settings(){
  boxPage('Ustawienia nauki','<label>Nowe słowa w planie na dzień <select onchange="learn.opt(0,+this.value)">'+[0,3,5,10,15,20].map(v=>'<option '+(v===limit()?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
   (zh?'<p><label><input type="checkbox" '+(prefs()[1]?'checked':'')+' onchange="learn.opt(1,this.checked)"> Ukrywaj pinyin opanowanych słów</label></p>':'')+reminders.form()+
   '<h3>Kopia czterech kursów</h3><p>Plik zawiera prywatne notatki. Przechowuj go bezpiecznie.</p>'+btn('Pobierz JSON','learn.download()','soft')+'<label>Przywróć z JSON <input type="file" accept=".json" onchange="learn.restore(this.files[0])"></label>')
 }
 const pairs=['飞机 fēijī samolot','中国 Zhōngguó Chiny','喝水 hē-shuǐ pić wodę','天气 tiānqì pogoda','明天 míngtiān jutro','学习 xuéxí uczyć się','牛奶 niúnǎi mleko','学校 xuéxiào szkoła','老师 lǎoshī nauczyciel','旅行 lǚxíng podróż','水果 shuǐguǒ owoce','米饭 mǐfàn ryż','认真 rènzhēn sumienny','地图 dìtú mapa','电脑 diànnǎo komputer','再见 zàijiàn do widzenia','妈妈 māma mama','一个 yí-ge jeden','不要 bú-yào nie chcę','你好 ní-hǎo cześć']
 const signs=['人 rén człowiek','大 dà duży','口 kǒu usta','日 rì słońce','月 yuè księżyc','好 hǎo dobry · 女 + 子','妈 mā mama · 女 + 马','我 wǒ ja','你 nǐ ty · 亻 osoba','水 shuǐ woda','茶 chá herbata · 艹 rośliny','马 mǎ koń']
 const syllables=['爸 bà','怕 pà','妈 mā','发 fā','大 dà','他 tā','你 nǐ','绿 lǜ','哥 gē','可 kě','喝 hē','鸡 jī','七 qī','西 xī','知 zhī','吃 chī','是 shì','日 rì','字 zì','次 cì','四 sì','一 yī','五 wǔ','安 ān','昂 áng','鱼 yú']
 function mandarin(){
  boxPage('Pracownia chińskiego',toneTrainer.link()+'<details><summary>Pinyin · nagłosy i rymy</summary><p>Porównaj b/p, d/t i g/k. Przy drugim dźwięku każdej pary wypuść więcej powietrza. Przy ü ułóż usta jak do u i spróbuj powiedzieć i.</p>'+row(syllables.map((s,i)=>btn(s,'learn.soundAt('+i+')','soft')).join(''))+'</details>'+
   '<h3>Pary tonów</h3><p>Wybierz dwa tony. Przy 3 + 3 pierwszy zwykle brzmi jak drugi ton. Przed innymi tonami trzeci bywa tylko niski.</p><div class="pairs">'+pairs.slice(0,16).map((s,i)=>btn((1+(i>>2))+' + '+(1+i%4)+'<br>'+s.slice(0,2),'toneTrainer.pairDrill('+i+')','soft')).join('')+'</div>'+
   '<details><summary>Ton neutralny i zmiany tonów</summary><p>Druga sylaba 妈妈 jest krótka. Przed czwartym tonem 一 i 不 przechodzą w drugi. W 一个 sylaba 个 często staje się neutralna.</p>'+pairs.slice(16).map((s,i)=>btn(s,'toneTrainer.pairDrill('+(16+i)+')','soft')).join('')+'</details>'+
   '<details><summary>Wymowa · 15 zdań</summary>'+cards.map(([pl,s],i)=>item('mic','green',s,pl,'toneTrainer.phrase('+i+')')).join('')+'</details>'+
   '<h3>Znaki i ich elementy</h3>'+row(signs.map((s,i)=>btn(s[0],'learn.write('+i+')','soft')).join(''))+btn('Rozpoznaj znak bez pinyin','learn.recognize()','primary')+'<small>Wymowa par i pinyin wymaga głosu mandaryńskiego urządzenia. Znaki · Hanzi Writer, Make Me a Hanzi, <a href="strokes-license.txt">Arphic Public License</a>.</small>')
 }
 function recognize(){
  const i=Math.floor(Math.random()*signs.length)
  boxPage('Rozpoznaj znak','<h2 style="font-size:5rem">'+signs[i][0]+'</h2><p>Powiedz znaczenie i wymowę.</p>'+btn('Sprawdź','learn.write('+i+')','primary')+btn('Następny','learn.recognize()','soft'))
 }
 let writer
 function write(i){
  const s=signs[i],z=s[0],sdk=window.FluentStudy
  boxPage('Kolejność kresek','<h2>'+s+'</h2>'+btn('Posłuchaj','learn.signSound('+i+')','soft')+(sdk?'<div id="strokes"></div>'+row(btn('Pokaż kreski','learn.animate()','soft')+btn('Napisz','learn.quiz('+i+')','primary'))+'<p id="written"></p>':'<p>Moduł pisania jest niedostępny.</p>')+btn('Kolejny znak','learn.write('+((i+1)%signs.length)+')','soft')+btn('Pracownia','learn.mandarin()','soft'))
  if(sdk)writer=sdk.Writer.create('strokes',z,{width:220,height:220,padding:10,strokeColor:'#148c77',outlineColor:'#a5bcbc',charDataLoader:(char,ok)=>ok(sdk.strokes[char])})
 }
 function decorate(i,html){
  if(zh&&mastered(i)&&prefs()[1])html=html.replace(/<span class="py">.*?<\/span>/g,'')
  return html+btn('Szczegóły i zestawy','learn.detail('+i+')','soft')
 }
 let skipNew=false,last=0,seconds=0
 const count=()=>events().filter(v=>! /^(score|minute|fresh)-/.test(v)).length
 if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('pointerdown',()=>last=Date.now())
  document.addEventListener('keydown',()=>last=Date.now())
  setInterval(()=>{
   if(document.hidden||(!session&&Date.now()-last>60000))return
   if(++seconds>=60){seconds=0;mark('minute-'+Date.now())}
  },1000)
 }
 return {home,common,hub,path,library,filter(v){filter=v;pageNo=0;library(false)},search(v){search=v;pageNo=0;listWords()},move(delta){pageNo+=delta;listWords()},detail,explain,toggle,setGroup,report,practice,statsPage,settings,download,restore,opt,daily,advance,proceed,finish,footer,hear,guess,repeat,audioMenu,audio,pause,chat,ask,extra,extraSay(j){basicSay(starter.length+j)},foundations,basic,basicSay,gradeBasic,mandarin,pairs,metric,decorate,count,say,cancelSpeech,write,recognize,soundAt(i){say(syllables[i][0])},signSound(i){say(signs[i][0])},animate(){writer.animateCharacter()},quiz(i){writer.quiz({onComplete(){mark('write-'+i);$('#written').textContent='Gotowe!'}})},beforeRender(){audioStop();cancelSpeech();writer?.cancelQuiz();writer=null},stop(){active=false}}
})()
