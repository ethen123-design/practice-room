/* The Practice Room — four user-selected spider warm-ups.
   Display the original image files, with no rewritten tab or external source labels.
   Store the images on this iPad from a local ZIP using IndexedDB.
   Riff Quest remains a separate Technique Lab, never part of Today warm-ups.
*/
(function(){
'use strict';
const warmups=[
 {id:'spider-1',title:'Spider — 19th Fret Walk',name:'spider_warmup_1_top.png'},
 {id:'spider-2',title:'Spider — Alternations',name:'spider_warmup_1_alternations.png'},
 {id:'spider-3',title:'Drunken Spider Walk',name:'spider_warmup_2_drunken.png'},
 {id:'spider-4',title:'Spider',name:'spider_warmup_3_teacherofguitar.png'}
];
const key='spider-warmup-img:';
const IMAGE_REVISION='corrected-crop-2026-12-16';
let activeUrl=null, requestToken=0;
const style=document.createElement('style');
style.textContent='.pr-spider-image{display:block;max-width:none;width:100%;height:auto;margin:0;object-fit:contain}.pr-spider-paper{border:1px solid #a9a084;background:#fff;padding:9px;border-radius:9px;max-width:100%;overflow-x:auto}.pr-spider-controls{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0}.pr-spider-controls button{min-height:44px}.pr-spider-image-link{font-size:.9rem}.pr-spider-muted{opacity:.8;font-size:.92rem}.pr-spider-reimport{margin:12px 0;padding:12px;border:1px solid #b49f75;border-radius:8px;background:#e9dcbe}.pr-spider-zoom-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:9px 0}';
document.head.appendChild(style);
function choose(n){
 if(n<=1)return 0;
 const a=new Uint32Array(1);
 if(window.crypto?.getRandomValues)crypto.getRandomValues(a);
 else a[0]=Math.floor(Math.random()*0x100000000);
 return a[0]%n;
}
function localDay(){
 const d=new Date();
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function read(id){
 return new Promise(resolve=>{
  if(typeof db==='undefined'||!db)return resolve(null);
  try{
   const q=db.transaction('files','readonly').objectStore('files').get(id);
   q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>resolve(null);
  }catch(e){resolve(null)}
 });
}
function getIds(){
 return new Promise(resolve=>{
  if(typeof db==='undefined'||!db)return resolve([]);
  try{
   const q=db.transaction('files','readonly').objectStore('files').getAllKeys();
   q.onsuccess=()=>resolve(q.result||[]);q.onerror=()=>resolve([]);
  }catch(e){resolve([])}
 });
}
async function pool(){
 const keys=new Set(await getIds());
 return warmups.filter(x=>keys.has(key+x.id));
}
function chooser(){
 return '<label><strong>Import the four spider exercise images</strong>'
 +'<input type="file" accept=".zip,application/zip,application/x-zip-compressed" onchange="prSpiderImport(this.files[0])"></label>';
}
function cleanupURL(){if(activeUrl){URL.revokeObjectURL(activeUrl);activeUrl=null}}
async function show(){
 const token=++requestToken,head=document.getElementById('warm'),body=document.getElementById('warmdetail');
 if(!head||!body)return;
 const options=await pool();
 if(token!==requestToken||!document.getElementById('warm'))return;
 if(!options.length){
  cleanupURL();
  head.innerHTML='<h3>Four spider warm-ups</h3><p>Import your SpiderWarmups-PRIVATE-CORRECTED.zip file once to display the exact exercise images directly here. No rewritten tabs.</p>'+chooser();
  body.innerHTML='<p class="pr-spider-muted">The exercise images stay on this device and are available offline after import.</p>';
  return;
 }
 const day=localDay();let selected=options.find(x=>x.id===state.spiderPick);
 if(state.spiderDay!==day||!selected){
  selected=options[choose(options.length)];
  state.spiderDay=day;state.spiderPick=selected.id;save();
 }
 head.innerHTML='<h3>'+esc(selected.title)+'</h3>'
 +'<div class="pr-spider-controls"><button onclick="prSpiderDifferent()">Different spider warm-up</button>'
 +(state.spiderImageRevision!==IMAGE_REVISION
   ?'<div class="pr-spider-reimport"><strong>Image correction available:</strong> the first image pack cropped the final measure of Spider. Import <strong>SpiderWarmups-PRIVATE-CORRECTED.zip</strong> below to restore the complete original notation.'+chooser()+'</div>'
   :'<details><summary>Replace warm-up images</summary>'+chooser()+'</details>')+'</div>';
 const file=await read(key+selected.id);
 if(token!==requestToken||!document.getElementById('warm'))return;
 if(!file?.blob){
  body.innerHTML='<p>The exercise image could not be read. Re-import the ZIP using Replace warm-up images.</p>';return;
 }
 cleanupURL();
 activeUrl=URL.createObjectURL(file.blob);
 const zoom=Math.max(75,Math.min(250,state.spiderZoom?.[selected.id]||100));
 body.innerHTML='<div class="pr-spider-zoom-controls"><button onclick="prSpiderZoom(-25)">Zoom −</button><button onclick="prSpiderZoomFit()">Fit width</button><button onclick="prSpiderZoom(25)">Zoom +</button><span id="pr-spider-zoom-value">'+zoom+'%</span></div>'
 +'<div class="pr-spider-paper"><img id="pr-spider-notation" class="pr-spider-image" style="width:'+zoom+'%" src="'+activeUrl+'" alt="Original guitar spider exercise notation and tablature"></div>'
 +'<div class="pr-spider-controls"><a class="pr-spider-image-link" href="'+activeUrl+'" target="_blank" rel="noopener">Open image full size</a>'
 +'<label>Tempo (BPM) <input type="number" id="pr-spider-bpm" min="30" max="220" value="'+(state.spiderTempo?.[selected.id]||80)+'" onchange="prSpiderTempo(this.value)"></label>'
 +'<button onclick="prSpiderStart()">Start metronome</button><button onclick="stopMetro()">Stop</button></div>'
 +'<label>Practice notes<textarea rows="2" placeholder="What felt difficult?" oninput="prSpiderNote(this.value)">'+esc(state.spiderNotes?.[selected.id]||'')+'</textarea></label>';
}
window.prSpiderImport=async function(file){
 if(!file)return;
 const head=document.getElementById('warm');
 if(!/\.zip$/i.test(file.name)){alert('Choose SpiderWarmups-PRIVATE-CORRECTED.zip');return}
 if(!window.JSZip){alert('ZIP reader is unavailable. Refresh the app while online.');return}
 if(file.size>35000000){alert('The ZIP is too large. Select the four-image SpiderWarmups ZIP.');return}
 if(head)head.innerHTML='<h3>Importing spider warm-ups…</h3><p>Saving the four exercise images on this iPad.</p>';
 try{
  const zip=await JSZip.loadAsync(file);
  const manifestFile=zip.file('SpiderWarmups-PRIVATE.json');
  if(!manifestFile)throw Error('The ZIP is missing its warm-up manifest.');
  const manifest=JSON.parse(await manifestFile.async('string'));
  if(manifest.format!=='practice-room-spider-warmups-private'||manifest.version!==1||!Array.isArray(manifest.warmups)||manifest.warmups.length!==4)throw Error('Not the correct four-image spider pack.');
  if(manifest.imageRevision!==IMAGE_REVISION)throw Error('That is the older ZIP with the cropped Spider exercise. Import SpiderWarmups-PRIVATE-CORRECTED.zip from this chat instead.');
  for(const def of warmups){
   const meta=manifest.warmups.find(x=>x.id===def.id&&x.image===def.name);
   if(!meta)throw Error('Missing '+def.name+' in the pack manifest.');
   const part=zip.file(def.name);
   if(!part)throw Error('Missing image '+def.name+' in ZIP.');
   const blob=await part.async('blob');
   if(blob.size<1000||blob.size>12000000)throw Error('Invalid image: '+def.name);
   await put({id:key+def.id,name:def.name,blob:new Blob([blob],{type:'image/png'})});
  }
  state.spiderImageRevision=IMAGE_REVISION;
  state.spiderDay=localDay();state.spiderPick=state.spiderPick||'spider-4';save();
  await show();
  alert('Corrected spider images installed, including the complete Spider TAB.');
 }catch(e){
  await show();alert('Spider warm-up import failed: '+e.message);
 }
};
window.warmupRender=show;
window.prSpiderDifferent=async function(){
 const opts=await pool();
 if(opts.length<2){alert('Import all four spider images to enable rotation.');return}
 const others=opts.filter(x=>x.id!==state.spiderPick);
 state.spiderDay=localDay();state.spiderPick=others[choose(others.length)].id;save();
 show();
};
window.prSpiderZoom=function(delta){
 const id=state.spiderPick;if(!id)return;
 state.spiderZoom??={};
 const value=Math.max(75,Math.min(250,(state.spiderZoom[id]||100)+delta));
 state.spiderZoom[id]=value;save();
 const image=document.getElementById('pr-spider-notation');if(image)image.style.width=value+'%';
 const label=document.getElementById('pr-spider-zoom-value');if(label)label.textContent=value+'%';
};
window.prSpiderZoomFit=function(){
 const id=state.spiderPick;if(!id)return;
 state.spiderZoom??={};state.spiderZoom[id]=100;save();
 const image=document.getElementById('pr-spider-notation');if(image)image.style.width='100%';
 const label=document.getElementById('pr-spider-zoom-value');if(label)label.textContent='100%';
};
window.prSpiderTempo=function(value){
 const id=state.spiderPick;if(!id)return;
 state.spiderTempo??={};state.spiderTempo[id]=Math.max(30,Math.min(220,Number(value)||80));save();
};
window.prSpiderNote=function(value){
 const id=state.spiderPick;if(!id)return;
 state.spiderNotes??={};state.spiderNotes[id]=value;save();
};
window.prSpiderStart=function(){
 stopMetro();
 const el=document.getElementById('pr-spider-bpm');
 const bpm=Math.max(30,Math.min(220,Number(el?.value)||80));
 const globalCtx=window.AudioContext||window.webkitAudioContext;
 if(!globalCtx){alert('Audio metronome unavailable in this browser.');return}
 ctx??=new globalCtx();ctx.resume();
 let beat=0;
 function click(){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=beat++%4===0?1100:800;
  g.gain.setValueAtTime(.13,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.05);
  o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.06);
 }
 click();timer=setInterval(click,60000/bpm);
};
})();