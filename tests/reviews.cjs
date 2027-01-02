process.chdir(require('node:path').resolve(__dirname,'..'))
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
for(const lang of ['en','es','ru','zh']){
 const dir=lang==='zh'?'chinski/':''
 const dom={},localStorage={getItem(k){return this[k]??null},setItem(k,v){this[k]=v}}
 const synthetic=['es','ru'].includes(lang)
 const word=dir?'茶':lang==='ru'?'чай':lang==='es'?'té':'tea'
 const vocabulary=Array.from({length:4000},()=>[word,'herbata',word+'!','Herbata!','chá','chá',[]])
 const ctx=vm.createContext({
  assert,lang,language:lang,synthetic,storageKey:lang,vocabulary,localStorage,
  structuredClone,fluentoSync:{button:()=>""},setInterval(){},document:{addEventListener(){},querySelector:q=>dom[q]??={},body:{classList:{toggle(){}}}},
  window:{addEventListener(){},scrollTo(){}},lucide:{createIcons(){}},themeControl:()=>'',audioError(){},
  stopSpeech(){},speak(){},Audio:class{pause(){} play(){return Promise.resolve()}}
 })
 for(const file of ['progress',dir+'data',...(synthetic?['translations']:[]),dir+'metody',dir+'bank','reviews','learning',...(dir?['chinski/tone-pitch','chinski/tone-trainer']:[]),dir+'app']){
  vm.runInContext(fs.readFileSync(file+'.js','utf8'),ctx)
 }
 vm.runInContext(`
 const html=()=>$('main').innerHTML
 assert.match(html(),/Rozpocznij naukę/)
 learn.daily()
 assert.match(html(),/Dalej w planie/)
 page()
 learn.library()
 learn.detail(1)
 learn.toggle('stars',1)
 learn.toggle('paused',1)
 assert.equal(progressStore.read(lang,'').stars[1],true)
 assert.equal(progressStore.read(lang,'').paused[1],true)
 learn.toggle('paused',1)
 learn.path()
 learn.statsPage()
 if(zh){
  learn.mandarin()
  for(let i=0;i<15;i++)toneTrainer.phrase(i)
  for(let i=0;i<20;i++)toneTrainer.pairDrill(i)
 }
 page(1)
 assert.match(html(),/Na dziś · 0/)
 assert.equal(dueReviews().length,0)
 let prev
 for(const d of [1,3,7,14,30,30]){
  prev=nextReview(prev,2)
  assert.equal(prev.due,date(d))
  assert.equal(nextReview(prev,2),prev)
  prev.due=date()
 }
 assert.equal(nextReview(prev,1).due,date(1))
 assert.equal(nextReview(prev,0).due,date())
 db.cards={1:{due:date(),level:1},2:{due:date(2),level:2}}
 db.words={0:{due:date(-2),level:2},1022:{due:date(-1),level:4},3999:{due:date(7),level:3}}
 page()
 assert.match(html(),/Powtórki na dziś · 3/)
 page(1)
 assert.match(html(),/Zaległe z poprzednich dni · 2/)
 assert.match(html(),/Bank słów · lekcja 400/)
 beginReviews('words',1022)
 assert.equal(reviewQueue.length,1)
 beginReviews()
 assert.equal(reviewQueue.length,3)
 assert.equal(reviewQueue[0].i,0)
 assert.match(html(),/____/)
 gradeReview(2)
 assert.equal(reviewPos,0)
 showReview(true);gradeReview(0)
 assert.equal(dueReviews().length,3)
 assert.equal(reviewQueue.length,4)
 showReview(true);gradeReview(1)
 showReview(true);gradeReview(2)
 showReview(true);gradeReview(2)
 assert.equal(dueReviews().length,0)
 assert.equal(db.words[0].due,date(1))
 assert.equal(db.words[1022].due,date(1))
 assert.equal(db.cards[1].due,date(3))
 assert.equal(db.cards[2].due,date(2))
 assert.equal(db.words[3999].due,date(7))
 for(let i=0;i<25;i++)db.words[i]={due:date(),level:1}
 beginReviews()
 assert.equal(reviewQueue.length,20)
 beginBank(0,1)
 const id=deck[0]
 bankCard(true);bankRate(0)
 assert.equal(db.words[id].due,date())
 assert.equal(deck.at(-1),id)
 if(zh){
  db.zeroDone=true
  importBasics()
  assert.equal(Object.keys(db.basics).length,6)
  beginReviews('basics',0)
  assert.equal(reviewQueue.length,6)
  showReview(true);gradeReview(2)
  assert.equal(db.basics[0].due,date(3))
  importBasics()
  assert.equal(db.basics[0].due,date(3))
  zero(2,sectionsZH[2][1].length)
  assert.equal(db.basics[12].due,date(1))
 }
 `,ctx)
 console.log(lang,'PASS')
}
