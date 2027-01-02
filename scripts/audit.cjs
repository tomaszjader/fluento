const fs=require('node:fs'),vm=require('node:vm')
const result={}
for(const id of ['zh','en','ru','es']){
 const dir=id==='zh'?'chinski/':''
 const paths=['ru','es'].includes(id)?[id+'/words.js']:[dir+'slowa.js',dir+'paczki.js']
 const rows=vm.runInNewContext(paths.map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\nvocabulary')
 const words=new Set(),examples=new Set()
 const counts={}
 const issues=[]
 function flag(i,key){counts[key]=(counts[key]||0)+1;issues.push([i,key])}
 for(const [i,[word,meaning,line,pl,py,pinyin,refs]] of rows.entries()){
  if(!word||!line||!pl||!Array.isArray(refs))flag(i,'missing')
  const lemma=word.toLowerCase(),sentence=line.toLowerCase()
  if(words.has(lemma))flag(i,'duplicateWord')
  if(examples.has(sentence))flag(i,'duplicateSentence')
  if(!sentence.includes(lemma))flag(i,'missingWord')
  if(/[<>]/.test(word+line+pl+meaning))flag(i,'markup')
  if(refs?.length===3)flag(i,'indirect')
  if(id==='zh'){
   if(!py||!pinyin||/\p{Script=Han}/u.test(py+pinyin))flag(i,'pinyin')
   if((pinyin.match(/[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜń]+/gi)||[]).length!==(line.replace(/([哪这那])儿/g,'$1').replace(/会儿/g,pinyin.includes('huìr')?'会':'会儿').match(/\p{Script=Han}/gu)||[]).length)flag(i,'syllables')
  }
  if(!['ru','es'].includes(id)&&!fs.existsSync(dir+'bank-audio/'+i+'.mp3'))flag(i,'missingAudio')
  words.add(lemma);examples.add(sentence)
 }
 console.log(id,rows.length,counts)
 result[id]={counts,issues}
 if(rows.length!==4000||counts.missing||counts.missingWord||counts.markup)process.exitCode=1
}
fs.writeFileSync('audit-report.json',JSON.stringify(result))
