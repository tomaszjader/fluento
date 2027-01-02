const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const {execFileSync}=require('node:child_process')
process.chdir(require('node:path').resolve(__dirname,'..'))
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync('chinski/tone-pitch.js','utf8'),ctx)
const pitch=vm.runInContext('tonePitch',ctx)
function synth(rate,tone,duration=.6,base=155){
 let phase=0
 return Float32Array.from({length:rate*duration},(_,i)=>{
  const t=i/(rate*duration)
  phase+=2*Math.PI*base*2**(pitch.target(tone,t)-.5)/rate
  return .25*Math.sin(phase)+.12*Math.sin(phase*2)
 })
}
function check(samples,rate,actual){
 for(let tone=1;tone<=4;tone++){
  const result=pitch.analyze(samples,rate,tone)
  assert.equal(result.ok,tone===actual,rate+'Hz, actual '+actual+', target '+tone+' '+result.hint)
  assert(result.points.every(p=>Number.isFinite(p.y)&&p.y>=0&&p.y<=1))
 }
}
for(let t=1;t<=4;t++){
 for(const rate of [16000,44100,48000])check(synth(rate,t,.6,rate===44100?240:125),rate,t)
 if(process.argv.includes('--mp3')){
  const pcm=execFileSync('ffmpeg',['-v','error','-i','chinski/audio/'+(29+t)+'.mp3','-ac','1','-ar','16000','-f','f32le','pipe:1'])
  check(new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4),16000,t)
 }
}
assert.throws(()=>pitch.analyze(new Float32Array(16000),16000,1))
assert.throws(()=>pitch.analyze(synth(16000,2,.09),16000,2))
let seed=23
const noise=Float32Array.from({length:16000},()=>((seed=seed*16807%2147483647)/2147483647-.5)*.8)
assert.throws(()=>pitch.analyze(noise,16000,1))
console.log('Tone contours, short clips, noise and silence PASS')

// Exercise recording, replay, permission errors, stale callbacks and cleanup.
const sample=new Float32Array([...synth(16000,1),...new Float32Array(2400),...synth(16000,4)])
assert(pitch.split(sample,16000,[1,4]).every(v=>v.ok))
assert.throws(()=>pitch.split(new Float32Array(20000),16000,[2,3]))
const controls=[{},{}],dom={},events={}
const node=id=>dom[id]??={querySelectorAll:()=>controls,querySelector:()=>node('hint')}
let stopped=0,revoked=0,saved=0,captured='',timer
const stream={getTracks:()=>[{stop(){stopped++}}]}
const player={pause(){},play(){return Promise.resolve()},removeAttribute(){this.src=''}}
class Recorder{
 state='inactive'
 start(){this.state='recording'}
 stop(){
  this.state='inactive'
  this.ondataavailable({data:new Blob(['ok'])})
  queueMicrotask(()=>this.onstop())
 }
}
Object.assign(ctx,{
 navigator:{mediaDevices:{getUserMedia:async()=>stream}},
 window:{AudioContext:class{
  async decodeAudioData(){return {sampleRate:16000,getChannelData:()=>synth(16000,1)}}
  async close(){}
 },MediaRecorder:Recorder,addEventListener:(k,cb)=>events[k]=cb},
 MediaRecorder:Recorder,Blob,URL:{createObjectURL:()=>'blob:take',revokeObjectURL(){revoked++}},
 document:{addEventListener:(k,cb)=>events[k]=cb,getElementById:node},
 setTimeout:cb=>timer=cb,clearTimeout(){},player,mark(){saved++},audioError(){},
 btn:t=>t,card:(_,html)=>{trainer.close();captured=html}
})
vm.runInContext(fs.readFileSync('chinski/data.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('chinski/tone-trainer.js','utf8'),ctx)
const trainer=vm.runInContext('toneTrainer',ctx)
;(async()=>{
 trainer.open()
 assert.match(captured,/mā/)
 await trainer.record()
 timer()
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(saved,1)
 assert.equal(stopped,1)
 assert.match(node('tone-result').innerHTML,/Ton pasuje/)
 assert.match(node('tone-plot').innerHTML,/Twój głos/)
 trainer.replay()
 assert.equal(player.src,'blob:take')
 trainer.open(2)
 assert.equal(revoked,1)
 await trainer.record()
 trainer.close()
 assert.equal(stopped,2)
 let resolve
 ctx.navigator.mediaDevices.getUserMedia=()=>new Promise(r=>resolve=r)
 const pending=trainer.record()
 trainer.open(3)
 resolve(stream)
 await pending
 assert.equal(stopped,3)
 ctx.navigator.mediaDevices.getUserMedia=async()=>{throw {name:'NotAllowedError'}}
 await trainer.record()
 assert.match(node('tone-result').textContent,/Brak zgody/)
 assert.equal(controls[1].disabled,false)
 assert.equal(saved,1)
 console.log('Microphone lifecycle PASS')
})().catch(err=>{console.error(err);process.exitCode=1})
