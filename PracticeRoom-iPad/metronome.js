/* The Practice Room — shared advanced metronome.
 * Web Audio lookahead scheduling; no remote audio, dependencies or generated exercises.
 * Tempo is counted in quarter notes for x/4 meters, dotted quarters for 6/8, 9/8,
 * 12/8, and eighths for 7/8 (grouped 2+2+3).
 */
(function(){
'use strict';
const STORE='pr-metronome-settings-v1';
const METERS=['2/4','3/4','4/4','5/4','6/8','7/8','9/8','12/8'];
const DIVISIONS=[
 ['pulse','Main beats only'],['eighth','Eighth notes'],['sixteenth','Sixteenth notes'],
 ['triplet','Triplets']
];
const PATTERNS=[
 ['straight','Straight / every subdivision'],
 ['backbeat','Rock backbeat (2 and 4)'],
 ['offbeat','Offbeats / the “&”'],
 ['shuffle','Shuffle / long-short'],
 ['gallop','Rock gallop (1–&a)'],
 ['clave32','3–2 clave (two bars)'],
 ['clave23','2–3 clave (two bars)']
];
const defaults={bpm:100,meter:'4/4',division:'eighth',pattern:'straight',
volume:65,downbeat:true,countIn:false};
let prefs={...defaults},context=null,run=null,taps=[],runId=0;
try{const value=JSON.parse(localStorage.getItem(STORE)||'null');if(value&&typeof value==='object')prefs={...prefs,...value}}catch(e){}
function clamp(x,min,max){return Math.max(min,Math.min(max,Number(x)||min))}
function escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(){try{localStorage.setItem(STORE,JSON.stringify(prefs))}catch(e){}}
function info(){
 const top=Number(prefs.meter.split('/')[0]);
 const denom=Number(prefs.meter.split('/')[1]);
 const compound=denom===8&&top!==7;
 const seven=top===7&&denom===8;
 return {top,denom,compound,seven,beats:compound?top/3:top,
  label:compound?'dotted quarter (♩.)':seven?'eighth (♪)':'quarter (♩)'};
}
function slotsPerBeat(m){
 if(prefs.division==='pulse')return 1;
 if(prefs.division==='triplet')return 3;
 if(prefs.division==='eighth')return m.compound?3:m.seven?1:2;
 return m.compound?6:m.seven?2:4;
}
function adjustForPattern(){
 if(prefs.pattern==='shuffle')prefs.division='triplet';
 if(prefs.pattern==='gallop')prefs.division='sixteenth';
 if(prefs.pattern==='offbeat'&&prefs.division==='pulse')prefs.division='eighth';
 if(prefs.pattern.startsWith('clave')){prefs.meter='4/4';prefs.division='sixteenth'}
}
function select(id,items,selected,fn){
 return '<select id="'+id+'" onchange="'+fn+'(this.value)">'+items.map(([v,label])=>'<option value="'+escape(v)+'"'+(v===selected?' selected':'')+'>'+escape(label)+'</option>').join('')+'</select>';
}
function meterLabel(){const m=info();return 'BPM counts '+m.label+' beats. '+(m.seven?'Accents follow 2+2+3.':m.compound?'Eighths are grouped in threes.':'')}
const style=document.createElement('style');
style.textContent='.pr-metro{border:1px solid #a7a083;border-radius:11px;background:#f0e4cb;padding:16px;margin:8px 0}.pr-metro-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:11px}.pr-metro-grid label{display:block;margin:4px 0}.pr-metro-grid select,.pr-metro-grid input[type=number]{display:block;width:100%;min-height:43px}.pr-metro-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:13px 0}.pr-metro-actions button{min-height:44px}.pr-metro-beats{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}.pr-metro-beat{display:grid;place-items:center;min-width:42px;min-height:42px;border:1px solid #9ca188;border-radius:9px;background:#e0d4ba;font-weight:700}.pr-metro-beat.lit{background:#87977d;color:#172319;box-shadow:0 0 0 2px #4e70547a}.pr-metro-muted{font-size:.89rem;color:#4e5b4b}.pr-metro-transport{font-weight:600}.pr-metro-meter{font-size:.88rem}.pr-metro-check{display:flex;align-items:center;gap:7px;margin:9px 0}.pr-metro-check input{width:20px;height:20px}.pr-metro-volume{display:flex;gap:10px;align-items:center}.pr-metro-volume input{width:100%}';
document.head.appendChild(style);
window.prMetroHTML=function(){
 adjustForPattern();save();
 const m=info();
 return '<div class="pr-metro"><p class="pr-metro-muted">Precision click · beat accents · rhythmic patterns</p>'
 +'<div class="pr-metro-grid">'
 +'<label>Tempo (BPM)<input id="pr-metro-bpm" type="number" inputmode="numeric" min="30" max="240" value="'+clamp(prefs.bpm,30,240)+'" onchange="prMetroSet(\'bpm\',this.value)"></label>'
 +'<label>Time signature'+select('pr-metro-meter',METERS.map(x=>[x,x]),prefs.meter,'prMetroMeter')+'</label>'
 +'<label>Note division'+select('pr-metro-div',DIVISIONS,prefs.division,'prMetroDivision')+'</label>'
 +'<label>Rhythmic pattern'+select('pr-metro-pattern',PATTERNS,prefs.pattern,'prMetroPattern')+'</label>'
 +'</div>'
 +'<p class="pr-metro-muted pr-metro-meter" id="pr-metro-meter-help">'+escape(meterLabel())+'</p>'
 +'<div class="pr-metro-beats" id="pr-metro-beats" aria-label="Beats in the bar">'+Array.from({length:m.beats},(_,i)=>'<span class="pr-metro-beat" data-beat="'+i+'">'+(i+1)+'</span>').join('')+'</div>'
 +'<div class="pr-metro-actions"><button class="primary" onclick="prMetroStart()">Start</button><button onclick="prMetroStop()">Stop</button><button onclick="prMetroTap()">Tap tempo</button></div>'
 +'<div class="pr-metro-grid"><label class="pr-metro-check"><input type="checkbox" '+(prefs.downbeat?'checked':'')+' onchange="prMetroSet(\'downbeat\',this.checked)">Accent first beat</label>'
 +'<label class="pr-metro-check"><input type="checkbox" '+(prefs.countIn?'checked':'')+' onchange="prMetroSet(\'countIn\',this.checked)">One-bar count-in</label>'
 +'<label>Click volume <span id="pr-metro-volume-value">'+clamp(prefs.volume,0,100)+'%</span><div class="pr-metro-volume"><input type="range" min="0" max="100" step="5" value="'+clamp(prefs.volume,0,100)+'" oninput="prMetroSet(\'volume\',this.value)"></div></label></div>'
 +'<p class="pr-metro-transport" id="pr-metro-status" role="status">'+(run?'Playing':'Stopped')+'</p>'
 +'<p class="pr-metro-muted">Shuffle plays the first and third triplet; gallop plays 1–&a. The 3–2 and 2–3 clave patterns last two bars of 4/4. Your preferences are saved on this iPad.</p>'
 +'</div>';
};
function repaint(){
 const bpm=document.getElementById('pr-metro-bpm');if(bpm)bpm.value=prefs.bpm;
 const meter=document.getElementById('pr-metro-meter');if(meter)meter.value=prefs.meter;
 const division=document.getElementById('pr-metro-div');if(division)division.value=prefs.division;
 const pattern=document.getElementById('pr-metro-pattern');if(pattern)pattern.value=prefs.pattern;
 const volume=document.getElementById('pr-metro-volume-value');if(volume)volume.textContent=prefs.volume+'%';
 const help=document.getElementById('pr-metro-meter-help');if(help)help.textContent=meterLabel();
 const beats=document.getElementById('pr-metro-beats');
 if(beats){const count=info().beats;if(beats.children.length!==count)beats.innerHTML=Array.from({length:count},(_,i)=>'<span class="pr-metro-beat" data-beat="'+i+'">'+(i+1)+'</span>').join('')}
 const status=document.getElementById('pr-metro-status');
 if(status)status.textContent=run?'Playing · '+prefs.bpm+' BPM · '+prefs.meter:'Stopped';
}
window.prMetroSet=function(field,value){
 if(!Object.prototype.hasOwnProperty.call(defaults,field))return;
 if(field==='bpm')prefs.bpm=clamp(value,30,240);
 else if(field==='volume')prefs.volume=clamp(value,0,100);
 else if(field==='countIn'||field==='downbeat')prefs[field]=!!value;
 else prefs[field]=value;
 adjustForPattern();save();
 if(run&&field!=='volume')window.prMetroStart();
 else repaint();
};
window.prMetroMeter=function(value){if(METERS.includes(value)){prefs.meter=value;save();if(run)window.prMetroStart();else repaint()}};
window.prMetroDivision=function(value){if(DIVISIONS.some(([v])=>v===value)){prefs.division=value;save();if(run)window.prMetroStart();else repaint()}};
window.prMetroPattern=function(value){if(PATTERNS.some(([v])=>v===value)){prefs.pattern=value;adjustForPattern();save();if(run)window.prMetroStart();else repaint()}};
window.prMetroTap=function(){
 const now=performance.now();
 if(taps.length&&now-taps[taps.length-1]>2500)taps=[];
 taps.push(now);if(taps.length>7)taps.shift();
 if(taps.length<2)return;
 const gaps=taps.slice(1).map((x,i)=>x-taps[i]).filter(d=>d>230&&d<2000);
 if(!gaps.length)return;
 const average=gaps.reduce((a,b)=>a+b,0)/gaps.length;
 prefs.bpm=clamp(Math.round(60000/average),30,240);save();
 if(run)window.prMetroStart();else repaint();
};
function hits(step,bar,m,grid){
 const pulse=Math.floor(step/grid),part=step%grid;
 if(prefs.pattern==='straight')return true;
 if(prefs.pattern==='backbeat')return part===0;
 if(prefs.pattern==='offbeat')return grid>1&&part===Math.floor(grid/2);
 if(prefs.pattern==='shuffle')return part===0||part===2;
 if(prefs.pattern==='gallop')return part===0||part===2||part===3;
 if(prefs.pattern.startsWith('clave')){
  const offset=((bar%2)*m.beats*grid)+step;
  const on32=[0,6,12,20,24],on23=[4,8,16,22,28];
  return (prefs.pattern==='clave32'?on32:on23).includes(offset);
 }
 return part===0;
}
function playTone(engine,time,pulse,part,m,grid,inCountIn){
 const main=part===0;
 const first=pulse===0&&main;
 const sevenAccent=m.seven&&[0,2,4].includes(pulse)&&main;
 const backbeat=prefs.pattern==='backbeat'&&[1,3].includes(pulse)&&main;
 const strong=(prefs.downbeat&&first)||sevenAccent||backbeat;
 const freq=strong?1220:main?880:590;
 let gain=(strong?.24:main?.14:.085)*clamp(prefs.volume,0,100)/100;
 if(prefs.pattern==='backbeat'&&!backbeat&&!first)gain*=.44;
 if(inCountIn)gain*=.65;
 if(gain<=0)return;
 const oscillator=context.createOscillator(),env=context.createGain();
 oscillator.type='sine';oscillator.frequency.setValueAtTime(freq,time);
 env.gain.setValueAtTime(.0001,time);
 env.gain.exponentialRampToValueAtTime(gain,time+.002);
 env.gain.exponentialRampToValueAtTime(.0001,time+.055);
 oscillator.connect(env);env.connect(engine.bus);
 oscillator.start(time);oscillator.stop(time+.067);
}
function paintBeat(engine,pulse,when,counting){
 const ms=Math.max(0,(when-context.currentTime)*1000);
 setTimeout(()=>{
  if(run!==engine)return;
  const beats=document.getElementById('pr-metro-beats');
  if(beats){for(const e of beats.children)e.classList.toggle('lit',Number(e.dataset.beat)===pulse)}
  const status=document.getElementById('pr-metro-status');
  if(status)status.textContent=(counting?'Count-in':'Playing')+' · '+prefs.meter+' · '+prefs.bpm+' BPM · beat '+(pulse+1);
 },ms);
}
function schedule(engine){
 const m=info(),grid=slotsPerBeat(m),stepsPerBar=m.beats*grid;
 const base=60/prefs.bpm/grid;
 while(engine.nextTime<context.currentTime+.17){
  const abs=engine.step++,step=abs%stepsPerBar,bar=Math.floor(abs/stepsPerBar);
  const pulse=Math.floor(step/grid),part=step%grid,counting=!!prefs.countIn&&bar===0;
  if(part===0)paintBeat(engine,pulse,engine.nextTime,counting);
  const musicalBar=bar-(prefs.countIn?1:0);
  if(counting?part===0:hits(step,musicalBar,m,grid))playTone(engine,engine.nextTime,pulse,part,m,grid,counting);
  // In eighth-note swing, two offbeats have a 2:1 duration when swung.
  engine.nextTime+=base;
 }
}
window.prMetroStop=function(){
 if(!run)return;
 const old=run;run=null;
 clearInterval(old.timer);
 try{old.bus.gain.cancelScheduledValues(context.currentTime);old.bus.gain.setValueAtTime(0,context.currentTime);old.bus.disconnect()}catch(e){}
 const beats=document.getElementById('pr-metro-beats');if(beats)for(const e of beats.children)e.classList.remove('lit');
 repaint();
};
window.prMetroStart=function(bpm){
 if(bpm!==undefined&&bpm!==null)prefs.bpm=clamp(bpm,30,240);
 adjustForPattern();save();
 window.prMetroStop();
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio){alert('Web Audio metronome is unavailable in this browser.');return}
 try{
  context??=new Audio();
  const resumed=context.resume();if(resumed?.catch)resumed.catch(e=>console.warn('Audio resume failed:',e));
  const bus=context.createGain();bus.gain.value=1;bus.connect(context.destination);
  const engine={id:++runId,step:0,nextTime:context.currentTime+.06,bus,timer:null};
  run=engine;
  schedule(engine);
  engine.timer=setInterval(()=>{if(run===engine)schedule(engine)},25);
  repaint();
 }catch(e){window.prMetroStop();console.error(e);alert('Metronome could not start: '+e.message)}
};
window.stopMetro=window.prMetroStop;
window.startMetro=window.prMetroStart;
window.prMetroSummary=function(){return prefs.meter+' · '+prefs.division+' · '+prefs.pattern};
})();
