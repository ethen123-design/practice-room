/* The Practice Room — one optional, randomized daily warm-up from verified source libraries. */
(function(){
'use strict';
const gaWarm=[1,2,6,7,8,9,13,14,15,16,20,21,22,23,27,28];
const rqWarm=[0,1,2,3,4,5,6,7,9,12,13];
let warmBlobURL=null;
function rand(n){if(!n)return 0;let a=new Uint32Array(1);if(crypto?.getRandomValues)crypto.getRandomValues(a);else a[0]=Math.floor(Math.random()*0xFFFFFFFF);return a[0]%n}
function todayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
async function options(){
 const result=[];
 if(typeof rqPrivate!=='undefined'&&rqPrivate?.drills){for(const id of rqWarm)if(rqPrivate.drills[id])result.push({key:'rq-'+id,kind:'rq',index:id,title:rqPrivate.drills[id].title,source:'Riff Quest · original supplied TAB'})}
 if(typeof gaCount==='function'&&(await gaCount())===365){for(const n of gaWarm){let d=aerobics[n-1];if(d)result.push({key:'ga-'+n,kind:'ga',number:n,title:'Guitar Aerobics #'+n+' · '+d.t,source:'Troy Nelson · original exercise'})}}
 if(!result.length)result.push({key:'basic',kind:'basic',title:'1–2–3–4 · two-string spider',source:'Practice Room · fallback until original exercise packs are imported'});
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
 if(warmBlobURL){URL.revokeObjectURL(warmBlobURL);warmBlobURL=null}
 title.innerHTML='<h3>'+esc(selected.title)+'</h3><p class="muted">'+esc(selected.source)+' · 2–4 minutes</p>'
  +'<p><button onclick="prDifferentWarmup()">Different warm-up</button></p>';
 if(selected.kind==='rq'){tlRender(selected.index,'warmdetail');return}
 if(selected.kind==='basic'){detail.innerHTML=tlSafeSpider();return}
 let entry=await gaGet(selected.number);
 if(!entry?.blob){detail.innerHTML='<p>The original exercise image is unavailable; re-import the private Guitar Aerobics pack from Textbook.</p>';return}
 warmBlobURL=URL.createObjectURL(entry.blob);
 detail.innerHTML='<section class="ga-card"><small>ORIGINAL GUITAR AEROBICS EXERCISE #'+selected.number+'</small>'
  +'<p>Read the exact notation, TAB and instruction from the original exercise below.</p>'
  +'<div class="ga-image-wrap"><img style="display:block;max-width:100%;height:auto" src="'+warmBlobURL+'" alt="Original Guitar Aerobics exercise"></div>'
  +'<p><button onclick="openAerobics('+selected.number+')">Open complete exercise card, tempo and notes</button></p></section>';
}
window.warmupRender=show;
window.prDifferentWarmup=async function(){
 const all=await options(),previous=state.warmupPick,pool=all.filter(x=>x.key!==previous);
 if(!pool.length){alert('Import your Riff Quest or Guitar Aerobics exercise pack to unlock more warm-ups.');return}
 const next=pool[rand(pool.length)];
 state.warmupPick=next.key;state.warmupDay=todayKey();state.warmupPoolSize=all.length;save();show();
};
})();