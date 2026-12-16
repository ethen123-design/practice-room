/* The Practice Room — original Riff Quest spider warm-ups only.
   No generated tab or fallbacks. Requires the private imported Riff Quest pack. */
(function(){
'use strict';
const spiderIndices=[0,1,2,3,4,5,7];
function randomBelow(n){if(n<=1)return 0;const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}
function localDay(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function available(){return rqPrivate?.drills?spiderIndices.filter(i=>rqPrivate.drills[i]):[]}
function show(){
 const title=document.getElementById('warm'),detail=document.getElementById('warmdetail');
 if(!title||!detail)return;
 const pool=available();
 if(!pool.length){
  title.innerHTML='<h3>Import the original Riff Quest spider drills</h3><p>Original tab and instructions are required. No replacement patterns are shown.</p><p><button onclick="go(\'Workbench\');document.getElementById(\'rq-technique-lab\').open=true">Open Technique Lab to import</button></p>';
  detail.innerHTML='<p><strong>Courtesy of <a href="https://riff.quest/guitar-speed-hand-synchronization-exercises#spider-exercises-the-foundation" target="_blank" rel="noopener noreferrer">Riff Quest</a></strong>.</p>';return;
 }
 const date=localDay();let i=pool.find(n=>'rq-'+n===state.warmupPick);
 if(state.warmupDay!==date||i===undefined){
  i=pool[randomBelow(pool.length)];state.warmupPick='rq-'+i;state.warmupDay=date;state.warmupPoolSize=pool.length;save();
 }
 const d=rqPrivate.drills[i];
 title.innerHTML='<h3>'+esc(d.title)+'</h3><p class="muted">Riff Quest original exercise · '+esc(d.minutes)+' min</p><p><button onclick="prDifferentWarmup()">Different spider warm-up</button></p>';
 tlRender(i,'warmdetail');
}
window.warmupRender=show;
window.prDifferentWarmup=function(){
 const pool=available(),remaining=pool.filter(n=>'rq-'+n!==state.warmupPick);
 if(!remaining.length){alert('Import the private Riff Quest drill pack for spider warm-ups.');return}
 const i=remaining[randomBelow(remaining.length)];
 state.warmupPick='rq-'+i;state.warmupDay=localDay();save();show();
};
})();