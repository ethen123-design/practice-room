/* The Practice Room — randomized spider-focused warm-ups from imported original Riff Quest tabs. Guitar Aerobics is independent. */
(function(){
'use strict';
const rqWarm=[0,1,2,3,4,5,7]; // Spider patterns, finger permutations, diagonal/skipping spiders and legato spider.
function rand(n){if(!n)return 0;let a=new Uint32Array(1);if(crypto?.getRandomValues)crypto.getRandomValues(a);else a[0]=Math.floor(Math.random()*0xFFFFFFFF);return a[0]%n}
function todayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
async function options(){
 const result=[];
 if(typeof rqPrivate!=='undefined'&&rqPrivate?.drills){for(const id of rqWarm)if(rqPrivate.drills[id])result.push({key:'rq-'+id,kind:'rq',index:id,title:rqPrivate.drills[id].title,source:'Riff Quest · original supplied TAB'})}
 if(!result.length)result.push({key:'basic',kind:'basic',title:'1–2–3–4 · two-string spider',source:'Practice Room · temporary basic spider until Riff Quest is imported'});
 return result;
}
async function show(){
 const title=document.getElementById('warm'),detail=document.getElementById('warmdetail');
 if(!title||!detail)return;
 let available=await options();if(!document.getElementById('warm'))return;
 const day=todayKey();
 let selected=available.find(x=>x.key===state.warmupPick);
 if(state.warmupDay!==day||!selected||(selected.kind==='basic'&&available.length>1&&state.warmupPoolSize!==available.length)){
  selected=available[rand(available.length)];
  state.warmupDay=day;state.warmupPick=selected.key;state.warmupPoolSize=available.length;save();
 }
 title.innerHTML='<h3>'+esc(selected.title)+'</h3><p class="muted">'+esc(selected.source)+' · 2–4 minutes</p>'
  +'<p><button onclick="prDifferentWarmup()">Different warm-up</button></p>';
 if(selected.kind==='rq'){tlRender(selected.index,'warmdetail');return}
 if(selected.kind==='basic'){detail.innerHTML=tlSafeSpider();return}
}
window.warmupRender=show;
window.prDifferentWarmup=async function(){
 const all=await options(),previous=state.warmupPick,pool=all.filter(x=>x.key!==previous);
 if(!pool.length){alert('Import the private Riff Quest drill pack to unlock more spider warm-ups.');return}
 const next=pool[rand(pool.length)];
 state.warmupPick=next.key;state.warmupDay=todayKey();state.warmupPoolSize=all.length;save();show();
};
})();