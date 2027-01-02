// Adapted from tomaszjader/tony, src/shared/audio/{pitch,tone-feedback}.js.
const tonePitch = (() => {
const patterns = {
  1: [0.8, 0.8, 0.8, 0.8, 0.8],
  2: [0.25, 0.32, 0.48, 0.67, 0.9],
  3: [0.55, 0.25, 0.12, 0.3, 0.65],
  4: [0.95, 0.75, 0.5, 0.25, 0.08],
};
function target(tone, x) {
  const a = patterns[tone],
    p = x * (a.length - 1),
    i = Math.min(a.length - 2, Math.floor(p));
  return a[i] + (a[i + 1] - a[i]) * (p - i);
}
// YIN cumulative normalized difference. The first reliable minimum avoids
// confusing strong harmonics with the fundamental frequency.
function detectPitch(frame, rate) {
  const mean = frame.reduce((a, b) => a + b, 0) / frame.length;
  const data = Float32Array.from(frame, (x) => x - mean);
  const rms = Math.sqrt(data.reduce((a, b) => a + b * b, 0) / data.length);
  if (rms < 0.0015) return null;
  const min = Math.max(2, Math.floor(rate / 650)),
    max = Math.min(Math.floor(rate / 60), Math.floor(data.length / 2) - 1),
    length = data.length - max;
  const diff = new Float32Array(max + 1);
  let total = 0;
  for (let lag = 1; lag <= max; lag++) {
    let sum = 0;
    for (let j = 0; j < length; j++) sum += (data[j] - data[j + lag]) ** 2;
    total += sum;
    diff[lag] = total ? (sum * lag) / total : 1;
  }
  let lag = min;
  for (; lag < max; lag++)
    if (diff[lag] < 0.22) {
      while (lag < max && diff[lag + 1] < diff[lag]) lag++;
      break;
    }
  if (lag >= max) {
    lag = min;
    for (let j = min + 1; j < max; j++) if (diff[j] < diff[lag]) lag = j;
    if (diff[lag] > 0.35) return null;
  }
  const a = diff[lag - 1],
    b = diff[lag],
    c = diff[lag + 1],
    den = 2 * (2 * b - a - c);
  const refined = lag + (den ? (c - a) / den : 0);
  return { hz: rate / refined, rms, confidence: 1 - b };
}
function analyze(samples, rate, tone) {
  // Average samples before decimation; a consistent time window works with
  // both 16 kHz test signals and common 44.1/48 kHz microphone recordings.
  const factor = Math.max(1, Math.floor(rate / 16000));
  if (factor > 1) {
    const reduced = new Float32Array(Math.floor(samples.length / factor));
    for (let i = 0; i < reduced.length; i++) {
      for (let j = 0; j < factor; j++) reduced[i] += samples[i * factor + j] / factor;
    }
    samples = reduced;
    rate /= factor;
  }
  const size = Math.round(rate * 0.05),
    hop = Math.round(rate * 0.01),
    frames = [];
  for (let i = 0; i + size <= samples.length; i += hop) {
    const p = detectPitch(samples.subarray(i, i + size), rate);
    frames.push(p ? { ...p, t: i / rate } : null);
  }
  const detected = frames.filter(Boolean);
  if (!detected.length)
    throw new Error(
      'Nie wykryto wysokości głosu. Sprawdź odsłuch: powiedz samą sylabę wyraźnie przez około pół sekundy.',
    );
  // Select the strongest continuous voiced segment, ignoring background
  // fragments and allowing short unvoiced breaks within a syllable.
  const groups = [];
  for (const p of detected) {
    if (!groups.length || p.t - groups.at(-1).at(-1).t > 0.15) groups.push([]);
    groups.at(-1).push(p);
  }
  groups.sort(
    (a, b) =>
      b.reduce((s, p) => s + p.rms * p.confidence, 0) -
      a.reduce((s, p) => s + p.rms * p.confidence, 0),
  );
  const valid = groups[0];
  if (valid.length < 8 || valid.at(-1).t - valid[0].t < 0.12)
    throw new Error(
      'Wykryto tylko bardzo krótki fragment głosu. Wypowiedz sylabę nieco dłużej, przez około pół sekundy.',
    );
  const start = valid[0].t,
    end = valid.at(-1).t;
  const coverage = valid.length / (1 + (end - start) / 0.01);
  const confidence = valid.reduce((s, p) => s + p.confidence, 0) / valid.length;
  const uncertain = coverage < 0.65 || confidence < 0.8 || end - start > 1.65 || groups[1]?.length > valid.length * 0.5;
  const logs = valid.map((p) => Math.log2(p.hz) * 12).sort((a, b) => a - b),
    median = logs[Math.floor(logs.length / 2)];
  const expected = valid
      .map((p) => target(tone, (p.t - start) / (end - start)))
      .sort((a, b) => a - b),
    center = expected[Math.floor(expected.length / 2)];
  const points = valid.map((p, i) => {
    const neighborhood = valid
      .slice(Math.max(0, i - 2), i + 3)
      .map((q) => Math.log2(q.hz) * 12)
      .sort((a, b) => a - b);
    return {
      x: (p.t - start) / (end - start),
      y: Math.max(
        0,
        Math.min(1, center + (neighborhood[Math.floor(neighborhood.length / 2)] - median) / 12),
      ),
    };
  });
  if (uncertain) return {points, ok:null, hint:'Powiedz jedno „ma” w ciszy. Nie udało się pewnie ocenić głosu.'};
  return {points, ...assess(points,tone)};
}

// Test direction separately from similarity. A flat contour can otherwise
// score surprisingly well for a dip. Allow a shallow initial dip in tone 2.
function assess(points,tone){
  const mean = values => values.reduce((a,b)=>a+b,0)/values.length;
  const ys = points.map(p=>p.y);
  const edge = Math.max(2,Math.round(ys.length*.09));
  const start = mean(ys.slice(0,edge)), end = mean(ys.slice(-edge));
  const middle = points.filter(p=>p.x>=.2 && p.x<=.8).map(p=>p.y);
  if (!middle.length) return {ok:null,hint:'Przeciągnij nieco samogłoskę „a”.'};
  const low = Math.min(...middle), drop = start-low, rise = end-low;
  const range = Math.max(...ys)-Math.min(...ys);
  const error = Math.sqrt(mean(points.map(p=>(p.y-target(tone,p.x))**2)));
  let hint = '';
  if(tone===1){
    if(range>.19 || Math.abs(end-start)>.12)
      hint=end>start+.1?'Końcówka rośnie. Utrzymaj ją równo.':start>end+.1?'Końcówka opada. Utrzymaj ją wysoko.':'Głos faluje. Spróbuj utrzymać jedną wysokość.';
  }else if(tone===2){
    if(drop>.19)hint='Głos najpierw mocno opada. Zacznij niżej i poprowadź go w górę.';
    else if(end-start<.2)hint='Podnieś wyraźniej końcówkę. Zacznij w środku skali swojego głosu.';
  }else if(tone===3){
    if(drop<.14)hint='Najpierw zejdź głosem niżej, zanim podniesiesz końcówkę.';
    else if(rise<.15)hint='Po zejściu w dół podnieś końcówkę. Ćwiczymy pełny ton w pojedynczej sylabie.';
  }else if(start-end<.27 || rise>.15){
    hint='Zacznij wysoko i zejdź zdecydowanie w dół. Zakończ nisko.';
  }
  if(!hint && error>.29)hint='Spróbuj wykonać ruch płynniej. Porównaj obie linie na wykresie.';
  return {ok:!hint,hint:hint||'Przebieg głosu pasuje do wzoru. Powtórz go lub wybierz następny ton.'};
}
// Estimate boundaries around even beats by looking for local energy minima.
function split(samples,rate,tones){
 const hop=Math.round(rate*.01),energy=[]
 for(let i=0;i<samples.length;i+=hop){
  let sum=0
  for(let j=i;j<Math.min(i+hop,samples.length);j++)sum+=samples[j]**2
  energy.push(Math.sqrt(sum/hop))
 }
 const peak=Math.max(...energy),voiced=v=>v>Math.max(.002,peak*.08)
 const first=energy.findIndex(voiced),last=energy.findLastIndex(voiced)+1
 const width=(last-first)/tones.length
 if(first<0||width<14)throw Error('Powiedz sylaby wolniej i wyraźniej.')
 let start=first
 return tones.map((tone,i)=>{
  const center=first+width*(i+1)
  let end=last,cost=Infinity
  if(i<tones.length-1)for(let j=Math.ceil(center-.32*width);j<center+.32*width;j++){
   const score=energy[j]/peak+.25*Math.abs(j-center)/width
   if(score<cost){end=j;cost=score}
  }
  const clip=samples.subarray(start*hop,end*hop)
  start=end
  if(!tone)return {ok:null,hint:'Ton neutralny'}
  try{
   const r=analyze(clip,rate,tone)
   if(tone===3&&i<tones.length-1)return {...r,ok:null,hint:'Ton trzeci w środku frazy może pozostać niski.'}
   return r
  }catch{return {ok:null,hint:'Za krótka lub niewyraźna sylaba.'}}
 })
}
return {analyze,target,split};
})();
