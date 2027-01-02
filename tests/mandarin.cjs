process.chdir(require("node:path").resolve(__dirname,".."))
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const dom={},localStorage={getItem(k){return this[k]??null},setItem(k,v){this[k]=v}},ctx={structuredClone,fluentoSync:{button:()=>""},setInterval(){},assert,fs,localStorage,Audio:class{pause(){} play(){return Promise.resolve()}},document:{addEventListener(){},querySelector:q=>dom[q]??={},body:{classList:{toggle(){}}}},window:{addEventListener(){},scrollTo(){}},themeControl:()=>'',lucide:{createIcons(){}},vocabulary:[],notifyOffline(){},audioError(){}}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync("progress.js","utf8"),ctx)
vm.runInContext(fs.readFileSync("reviews.js","utf8"),ctx)
for(let f of ['data','metody','bank','tone-pitch','tone-trainer','../learning','app'])vm.runInContext(fs.readFileSync('chinski/'+f+'.js','utf8'),ctx)
vm.runInContext(`
assert.match($('main').innerHTML,/Zacznij od zera/)

start(4,0)
assert.match($('main').innerHTML,/Od herbaty/)
for(const [z] of [...basics,...chunks.flat()]){
 assert(introWords.includes(z),z)
 assert(fs.statSync("chinski/intro/"+introWords.indexOf(z)+".mp3").size>1000)
 pronounce(z,.75)
 assert.equal(player.src,'intro/'+introWords.indexOf(z)+'.mp3')
 assert.equal(player.playbackRate,.75)
}
for(const [k,[title,steps]] of sectionsZH.entries()){
 const seen=new Set()
 for(const [n,step] of steps.entries()){
  zero(k,n)
  if(Array.isArray(step)){
   for(const option of step)assert(seen.has(option),option)
   checkZero(k,n,step[1],{})
   assert.match($('#feedback').textContent,/Spróbuj/)
   checkZero(k,n,step[0],{parentElement:{querySelectorAll:()=>[]}})
   assert.match($('#feedback').innerHTML,/Brawo/)
  }else{
   seen.add(step)
   assert.equal(player.src,'intro/'+step+'.mp3')
   assert.equal(player.playbackRate,1)
  }
  page();zero(k);assert.equal(introPosition(k),n)
 }
 zero(k,steps.length)
 assert(introDone(k))
}
assert(db.zeroDone)
for(const l of courseOrder){
 page()
 assert($('main').innerHTML.includes('<h2>'+lessons[l][0]+'</h2>'))
 start(4,l)
 while(pos<queue.length){
 const i=queue[pos]
 assert.equal(chunks[i].map(x=>x[0]).join(''),cards[i][1].replace(/[。！？，]/g,''))
 for(let j=0;j<=chunks[i].length;j++)preview(j)
 assemble()
 const tiles=chunks[i].map(()=>({style:{},parentElement:{querySelectorAll:()=>tiles.filter(el=>el.disabled)}}))
 choosePart(1,tiles[1])
 assert.match($('#hint').textContent,/Spróbuj/)
 tiles.forEach((el,j)=>choosePart(j,el))
 assert.match($('#hint').innerHTML,/Spróbuję/)
 step(false,true);assert.match($('main').innerHTML,/Pokaż odpowiedź/)
 step(true);rate(2)
 }
}
assert.equal(Object.keys(db.cards).length,15)
assert.equal(Object.keys(db.done).length,3)
db={cards:{0:{due:'2000-01-01',level:2}},days:{},done:{0:true},notes:{0:'tea'}}
page();assert.match($('main').innerHTML,/LEKCJA 01 · A1/)
start(5);beginReviews();assert.equal(reviewQueue.length,1);assert.equal(reviewQueue[0].i,0)
showReview(true);gradeReview(0);assert.equal(reviewQueue.at(-1).i,0)
assert.equal(db.notes[0],'tea')
togglePin();assert.equal(localStorage.pinZH,'off')
`,ctx)
console.log("Mandarin lessons PASS")
