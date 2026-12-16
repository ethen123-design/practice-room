/* The Practice Room — original Riff Quest source ONLY.
   No generated spider tablature, alternate fingerings, or rewritten lessons.
   Full source content is provided privately by the user's imported JSON pack.
*/
let rqPrivate=null;
const rqSourceURL='https://riff.quest/guitar-speed-hand-synchronization-exercises#spider-exercises-the-foundation';
const rqCourtesy='<p class="rq-credit"><strong>Courtesy of <a href="'+rqSourceURL+'" target="_blank" rel="noopener noreferrer">Riff Quest</a></strong> · <a href="'+rqSourceURL+'" target="_blank" rel="noopener noreferrer">View the original guitar speed & hand synchronization guide</a></p>';
function rqValidate(p){
 return !!(p && p.format==='practice-room-riffquest-exact' && p.version===1 &&
 Array.isArray(p.drills) && p.drills.length===14 &&
 p.drills.every((d,i)=>d.number===i+1 && typeof d.title==='string' &&
 typeof d.tab==='string' && d.tab.split('\n').length===6 &&
 Array.isArray(d.steps) && d.steps.length>0));
}
async function rqImport(f){
 if(!f)return;
 try{
  const p=JSON.parse(await f.text());
  if(p?.format==='practice-room-spider-warmups-private')throw Error('This is the separate spider warm-up manifest. For the four image exercises, go to TODAY and import SpiderWarmups-PRIVATE.zip, not this JSON file.');
  if(!rqValidate(p))throw Error('This field accepts only the original 14-drill PracticeRoom-RiffQuest-PRIVATE.json. To import the new spider images, go to TODAY and choose SpiderWarmups-PRIVATE.zip.');
  await put({id:'riffquest-source-pack-v1',name:'Riff Quest private source pack',blob:new Blob([JSON.stringify(p)],{type:'application/json'})});
  rqPrivate=p;
  render();
  if(page==='Workbench'){
   const details=document.getElementById('rq-technique-lab');
   if(details)details.open=true;
   tlRender(0,'lab');
  }
  if(page==='Today'&&typeof warmupRender==='function')warmupRender();
  alert('Original Riff Quest pack imported. The exact supplied tabs and instructions are available inside Technique Lab.');
 }catch(e){alert('Riff Quest import failed: '+e.message)}
}
async function rqLoad(){
 try{
  const library=await files();
  const item=library.find(x=>x.id==='riffquest-source-pack-v1');
  if(!item){rqPrivate=null;return}
  const p=JSON.parse(await item.blob.text());
  if(!rqValidate(p)){rqPrivate=null;return}
  rqPrivate=p;
  if(page==='Workbench')render();
  if(page==='Today'&&typeof warmupRender==='function')warmupRender();
 }catch(e){rqPrivate=null;console.warn('Original Riff Quest source pack unavailable',e)}
}
function tlHome(){
 const ready=!!rqPrivate;
 const choose=ready
  ? '<label>Select an original drill <select id="drillpick" onchange="tlRender(+this.value,\'lab\')">'+rqPrivate.drills.map((d,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(d.title)+'</option>').join('')+'</select></label><div id="lab"></div><p><button onclick="tlRender(+document.getElementById(\'drillpick\').value,\'lab\')">Open original drill</button></p>'
  : '<p><strong>Import the original Riff Quest pack to view exercises.</strong> No replacement spider tabs will be shown.</p>';
 return '<section><details id="rq-technique-lab"><summary><strong>Technique Lab · Riff Quest original tabs'+(ready?' (14 drills)':'')+'</strong></summary>'
   +rqCourtesy+'<p>The notation and instructions come from the text you provided. The app displays the source verbatim without added fingering interpretations or reconstructed tabs.</p>'
   +'<p><strong>This is the Riff Quest drill importer only.</strong> For your four image-based spider warm-ups, go to <button onclick="go(&quot;Today&quot;)">Today</button> and import <strong>SpiderWarmups-PRIVATE.zip</strong>.</p>'
   +'<label>Import or replace private Riff Quest pack <input type="file" accept=".json,application/json" aria-label="Import original Riff Quest exercise file" onchange="rqImport(this.files[0])"></label>'
   +choose+'</details></section>';
}
function rqGo(i,targetId){
 if(!rqPrivate?.drills?.[i])return;
 const pick=document.getElementById('drillpick');
 if(pick)pick.value=String(i);
 tlRender(i,targetId);
 document.getElementById(targetId)?.scrollIntoView({block:'start',behavior:'smooth'});
}
function tlRender(i,targetId){
 i=Number(i)||0;
 const el=document.getElementById(targetId);
 if(!el)return;
 if(!rqPrivate?.drills?.[i]){
  el.innerHTML='<section><h3>Original Riff Quest drill not imported</h3><p>Please import the source pack in Workbench → Technique Lab. The Practice Room will not replace it with invented tabs.</p>'+rqCourtesy+'</section>';
  return;
 }
 const d=rqPrivate.drills[i],p=state.tlProgress?.[i]||{},min=d.minBpm||30,max=d.maxBpm||220,b=Math.max(min,Math.min(max,p.bpm||60));
 const desc=[d.subtitle,d.explanation].filter(Boolean).map(text=>'<p>'+esc(text)+'</p>').join('');
 el.innerHTML='<article class="tl-card"><small>ORIGINAL RIFF QUEST · DRILL '+esc(d.number)+' OF '+rqPrivate.drills.length+'</small>'
 +'<h3>'+esc(d.title)+'</h3>'+rqCourtesy
 +'<p class="muted">'+esc(d.level)+' · '+esc(d.minutes)+' min · '+esc(min)+'–'+esc(max)+' BPM</p>'
 +desc
 +'<h4>Original plain-text tablature</h4>'
 +'<div class="tl-tab-wrap" style="max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #9d9b85;border-radius:8px;padding:12px;background:#f4e9cf">'
 +'<pre class="tl-tab" aria-label="Verbatim Riff Quest source tablature" style="white-space:pre;overflow:visible;width:max-content;min-width:100%;margin:0;font:13px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0;tab-size:4">'+esc(d.tab)+'</pre></div>'
 +'<p class="muted">The source tab is preserved character for character. Swipe horizontally to read its full width.</p>'
 +'<h4>Original practice instructions</h4><ol>'+d.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>'
 +'<details><summary>Practice tools (The Practice Room)</summary>'
 +'<div class="tl-controls"><label>Tempo <input type="number" min="'+min+'" max="'+max+'" id="tl-bpm-'+esc(targetId)+'" value="'+b+'" onchange="tlSetTempo('+i+',this.value)"> BPM</label>'
 +'<button onclick="tlClickStart('+i+',\''+esc(targetId)+'\')">Start metronome</button><button onclick="tlClickStop()">Stop</button></div>'
 +'<div class="tl-controls"><button onclick="tlClean('+i+',\''+esc(targetId)+'\')">Clean repetition ('+(p.streak||0)+'/3)</button>'
 +'<button onclick="tlSlow('+i+',\''+esc(targetId)+'\')">Reduce 10 BPM</button></div>'
 +'<p class="muted">Best clean tempo: '+(p.best||'—')+' BPM · Clean runs: '+(p.runs||0)+'</p>'
 +'<label>Private practice notes<textarea rows="3" oninput="tlNote('+i+',this.value)">'+esc(p.note||'')+'</textarea></label></details>'
 +'<div class="tl-controls"><button '+(i===0?'disabled':'')+' onclick="rqGo('+(i-1)+',\''+esc(targetId)+'\')">Previous drill</button>'
 +'<button '+(i===rqPrivate.drills.length-1?'disabled':'')+' onclick="rqGo('+(i+1)+',\''+esc(targetId)+'\')">Next drill</button></div></article>';
}
function tlSetTempo(i,v){
 state.tlProgress??={};const p=state.tlProgress[i]??={};const d=rqPrivate?.drills?.[i];
 p.bpm=Math.max(d?.minBpm||30,Math.min(d?.maxBpm||220,Number(v)||60));p.streak=0;save();
}
function tlClean(i,targetId){
 state.tlProgress??={};let p=state.tlProgress[i]??={};let bpm=p.bpm||60;
 p.runs=(p.runs||0)+1;p.streak=(p.streak||0)+1;p.best=Math.max(p.best||0,bpm);
 if(p.streak>=3){p.bpm=Math.min(rqPrivate?.drills?.[i]?.maxBpm||220,bpm+4);p.streak=0}
 save();tlRender(i,targetId);
}
function tlSlow(i,targetId){
 state.tlProgress??={};let p=state.tlProgress[i]??={};
 p.bpm=Math.max(rqPrivate?.drills?.[i]?.minBpm||30,(p.bpm||60)-10);p.streak=0;save();tlRender(i,targetId);
}
function tlNote(i,text){state.tlProgress??={};const p=state.tlProgress[i]??={};p.note=text;save()}
function tlClickStop(){stopMetro()}
function tlClickStart(i,targetId){
 stopMetro();
 const d=rqPrivate?.drills?.[i],p=state.tlProgress?.[i]||{};
 const bpm=Math.max(d?.minBpm||30,Math.min(d?.maxBpm||220,Number(document.getElementById('tl-bpm-'+targetId)?.value)||p.bpm||60));
 ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
 let beat=0;
 function click(){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=(beat++%4===0)?1120:840;
  g.gain.setValueAtTime(.12,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.055);
  o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.065);
 }
 click();timer=setInterval(click,60000/bpm);
}
function tlJump(i){
 go('Workbench');const details=document.getElementById('rq-technique-lab');if(details)details.open=true;
 const pick=document.getElementById('drillpick');if(pick)pick.value=String(i);
 tlRender(i,'lab');document.getElementById('lab')?.scrollIntoView({block:'start',behavior:'smooth'});
}
