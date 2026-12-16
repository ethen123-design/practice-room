/* The Practice Room: private, original-source book study libraries.
   Book images and accompanying recordings are imported from Files, never published. */
(function(){
'use strict';
const catalog={
 fleser:{label:'Reference Guide',author:'Jim Fleser',title:'The Chord Wheel',place:'Chord Wheel',count:18,file:'PracticeRoom-ChordWheel-PRIVATE.zip'},
 campbell:{label:'Beyond Pentatonic',author:'Ross Campbell',title:'Beyond Pentatonic Blues Guitar',place:'Pentatonic',count:179,file:'PracticeRoom-BeyondPentatonic-PRIVATE.zip'},
 pratt:{label:'Rhythm & Lead',author:'Simon Pratt',title:'Beyond Rhythm Guitar: Riffs, Licks and Fills',place:'Rhythm & Chords',count:120,file:'PracticeRoom-RhythmLead-PRIVATE.zip'},
 agresta:{label:'Rock Progressions',author:'Ralph Agresta',title:'Chords and Progressions for Rock Guitar',place:'Rhythm & Chords',count:88,file:'PracticeRoom-RockProgressions-COMPLETE-PRIVATE.zip'},
 fusion:{label:'Fusion',author:'Nick Mellor',title:'100 Jazz-Rock Fusion Licks for Guitar',place:'Textbook',count:87,file:'PracticeRoom-Fusion-PRIVATE.zip'},
 neo:{label:'Neo-Soul',author:'Bence Bécsy',title:'150 Neo-Soul Guitar Licks',place:'Textbook',count:95,file:'PracticeRoom-Neo-Soul-PRIVATE.zip'},
 country:{label:'Country',author:'Johnny Hiland',title:'Authentic Country Guitar Soloing',place:'Textbook',count:88,file:'PracticeRoom-Country-PRIVATE.zip'},
 lead:{label:'Lead Licks',author:'Greg Koch',title:'Lead Licks',place:'Textbook',count:49,file:'PracticeRoom-LeadLicks-PRIVATE.zip'},
 hybrid:{label:'Hybrid Picking',author:'Brett Garsed',title:'Hybrid Picking',place:'Workbench',count:127,file:'PracticeRoom-HybridPicking-PRIVATE.zip'},
 rock:{label:'Rock Lead',author:'Nick Nolan & Danny Gill',title:'Rock Lead Techniques',place:'Workbench',count:38,file:'PracticeRoom-RockLead-PRIVATE.zip'}
};
const keys=Object.keys(catalog),cache={},selection={},filters={},view={},urls=new Map();
let generation=0;
const el=id=>document.getElementById(id),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeId=s=>typeof s==='string'&&/^[a-z0-9-]{1,100}$/.test(s);
const style=document.createElement('style');
style.textContent='.prb-tabs,.prb-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.prb-tabs button,.prb-actions button{min-height:44px}.prb-tabs .active{background:#87977d}.prb-shell{max-width:1200px;margin:0 auto}.prb-shell h2,.prb-shell h3{font-family:Georgia,serif}.prb-muted{font-size:.88rem;line-height:1.5;color:var(--ink,#30352f);opacity:.8}.prb-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}.prb-filters label{display:block}.prb-filters input,.prb-filters select{width:100%;max-width:100%}.prb-index{max-height:42vh;overflow:auto;border:1px solid #aaa18b;border-radius:8px;padding:6px;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px}.prb-index button{text-align:left;white-space:normal;line-height:1.35;min-height:44px;padding:10px}.prb-score{overflow:auto;background:white;border:1px solid #aaa18b;border-radius:10px;padding:8px;margin:10px 0;max-width:100%}.prb-score img{display:block;width:100%;height:auto;max-width:none;margin:0 0 10px;object-fit:contain}.prb-score img:last-child{margin-bottom:0}.prb-note{background:#e9dcbe;border-left:4px solid #87977d;padding:12px;margin:10px 0}.prb-source{font-size:.83rem;color:#465b46}.prb-audio audio,.prb-audio video{width:100%;max-height:55vh}.prb-card textarea{width:100%;max-width:100%}.prb-card .prb-actions input[type=number]{width:85px}.prb-progress{height:9px;width:100%}.prb-import{padding:12px;border:1px solid #b0a58b;border-radius:10px}.prb-shelf{margin-bottom:14px}.prb-current{border:1px solid #b0a58b;padding:12px;border-radius:9px;margin-top:12px}.prb-current h3{margin:6px 0}.prb-shell button[disabled]{opacity:.45}.prb-compare button{flex:1;min-width:100px}';
document.head.appendChild(style);
function get(k){return new Promise((resolve,reject)=>{try{if(!db)return resolve(null);const q=db.transaction('bookAssets','readonly').objectStore('bookAssets').get(k);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>reject(q.error)}catch(e){reject(e)}})}
function write(records){return new Promise((resolve,reject)=>{try{const tx=db.transaction('bookAssets','readwrite'),s=tx.objectStore('bookAssets');for(const r of records)s.put(r);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Import interrupted'));tx.onerror=()=>reject(tx.error||Error('Storage error'))}catch(e){reject(e)}})}
async function meta(b){if(Object.hasOwn(cache,b))return cache[b];const r=await get('meta:'+b);return cache[b]=r?.value||null}
const prog=(b,i)=>{state.bookProgress??={};return state.bookProgress[b+':'+i]??={}};
const saved=()=>state.bookVocab??={};
function clearUrls(root){const a=urls.get(root)||[];for(const u of a)URL.revokeObjectURL(u);urls.set(root,[])}
function makeUrl(root,blob){const u=URL.createObjectURL(blob);const a=urls.get(root)||[];a.push(u);urls.set(root,a);return u}
function activeRoot(place){return place==='Chord Wheel'?'prb-wheel':place==='Pentatonic'?'prb-pentatonic':place==='Rhythm & Chords'?'prb-rhythm':place==='Textbook'?'prb-textbook':'prb-workbench'}
function button(label,fn,active=false){return '<button class="'+(active?'primary active':'')+'" onclick="'+fn+'">'+E(label)+'</button>'}
function call(fn,...args){return fn+'('+args.map(a=>typeof a==='number'?String(a):'&quot;'+E(a)+'&quot;').join(',')+')'}
function tabs(place,b){
 const root=activeRoot(place);
 return '<div class="prb-tabs" aria-label="Book library tabs">'+button(place==='Textbook'?'Library home':'Tools',call('prBookBase',place),!b)
 +keys.filter(k=>catalog[k].place===place).map(k=>button(catalog[k].label,call('prBookOpen',k),k===b)).join('')+'</div>';
}
window.prBookTabs=function(place){const root=activeRoot(place);return '<div class="prb-shelf"><div id="'+root+'-tabs">'+tabs(place,null)+'</div><div id="'+root+'"></div></div>'};
window.prBookBase=function(place){const root=activeRoot(place),base=el('pr-base-'+place.toLowerCase());if(base)base.hidden=false;const box=el(root);if(box){clearUrls(root);box.innerHTML=''}if(el(root+'-tabs'))el(root+'-tabs').innerHTML=tabs(place,null);state.bookTab??={};state.bookTab[place]=null;save()};
window.prBooksMount=function(place){const b=state.bookTab?.[place];if(b&&catalog[b]?.place===place)window.prBookOpen(b,false);else window.prBookBase(place)};
function importBox(b){const c=catalog[b];return '<div class="prb-import"><strong>Import private book pack</strong><p class="prb-muted">Choose '+E(c.file)+' from Files. All original score images stay on this device.</p><input type="file" accept=".zip,application/zip" onchange="prBookImport(&quot;'+b+'&quot;,this.files[0])"></div>'}
function validate(m,b,z){
 if(!m||m.format!=='practice-room-book-pack'||m.version!==1||m.id!==b||m.pageCount!==catalog[b].count)throw Error('This ZIP is not the correct pack for '+catalog[b].label+'.');
 if(!Array.isArray(m.items)||!m.items.length||m.items.length>1000||!Array.isArray(m.pageItems)||m.pageItems.length!==m.pageCount||!Array.isArray(m.chapters))throw Error('Invalid book index');
 const ids=new Set();
 for(const i of [...m.items,...m.pageItems]){
  if(!safeId(i.id)||ids.has(i.id)||typeof i.title!=='string'||typeof i.chapter!=='string'||!Array.isArray(i.pages)||!i.pages.length||i.pages.some(p=>!Number.isInteger(p)||p<1||p>m.pageCount))throw Error('Invalid card '+i.id);
  ids.add(i.id);
  for(const part of ['exercise','application'])if(i[part]&&(!Array.isArray(i[part])||i[part].some(p=>!i.pages.includes(p))))throw Error('Invalid exercise pair');
 }
 for(let p=1;p<=m.pageCount;p++)if(!z.file('pages/'+p+'.jpg'))throw Error('Missing original page '+p);
 return m;
}
window.prBookImport=async function(b,file){
 if(!file||!catalog[b])return;
 const root=activeRoot(catalog[b].place),status=el(root);
 if(!status)return;
 if(!window.JSZip){alert('Reload while online to activate the ZIP reader.');return}
 if(file.size>150*1024*1024){alert('Choose the individual book ZIP, not a combined archive.');return}
 status.innerHTML='<section><h3>Importing '+E(catalog[b].label)+'</h3><p id="prb-import-status">Validating original source pages…</p></section>';
 try{
  const z=await JSZip.loadAsync(file),mf=z.file('manifest.json');if(!mf)throw Error('Missing book manifest');
  const m=validate(JSON.parse(await mf.async('string')),b,z);
  const records=[];
  for(let p=1;p<=m.pageCount;p++){
   const blob=await z.file('pages/'+p+'.jpg').async('blob');if(!blob.size||blob.size>15*1024*1024)throw Error('Invalid image at page '+p);
   records.push({id:'page:'+b+':'+p,blob:new Blob([blob],{type:'image/jpeg'})});
   if(el('prb-import-status'))el('prb-import-status').textContent='Preparing original page '+p+' of '+m.pageCount+'…';
  }
  // Commit the whole replacement atomically; an interrupted import preserves the old book.
  records.push({id:'meta:'+b,value:m});
  if(el('prb-import-status'))el('prb-import-status').textContent='Saving complete book to local storage…';
  await write(records);cache[b]=m;selection[b]=m.items[0].id;state.bookLast??={};state.bookLast[b]=selection[b];save();
  if(page===catalog[b].place)await window.prBookOpen(b,false);
  alert(catalog[b].label+' installed: '+m.pageCount+' original pages and '+m.items.length+' indexed studies.');
 }catch(e){alert('Book import failed: '+e.message);if(page===catalog[b].place)window.prBookOpen(b,false)}
};
function allItems(m){return [...m.items,...m.pageItems]}
function item(m,id){return allItems(m).find(x=>x.id===id)}
function filtered(b,m){const f=filters[b]||{},base=f.mode==='pages'?m.pageItems:m.items;const q=String(f.search||'').toLowerCase();return base.filter(x=>(!f.chapter||x.chapter===f.chapter)&&(!f.genre||x.genre===f.genre)&&(!q||[x.title,x.chapter,x.detail,x.genre,x.track].join(' ').toLowerCase().includes(q))&&(!f.saved||saved()[b+':'+x.id]))}
function opts(items,current){return items.map(([k,v])=>'<option value="'+E(k)+'"'+(k===current?' selected':'')+'>'+E(v)+'</option>').join('')}
window.prBookFilter=function(b,k,v){filters[b]??={};filters[b][k]=v;renderIndex(b)};
function renderIndex(b){
 const m=cache[b],target=el('prb-index-'+b);if(!m||!target)return;
 const list=filtered(b,m);target.innerHTML='<p class="prb-muted">'+list.length+' matching '+((filters[b]?.mode==='pages')?'source pages':'studies')+'</p><div class="prb-index">'+list.map(x=>button((state.bookProgress?.[b+':'+x.id]?.done?'✓ ':'')+x.title,call('prBookSelect',b,x.id),selection[b]===x.id)).join('')+'</div>';
}
window.prBookOpen=async function(b,scroll=true){
 if(!catalog[b])return;const c=catalog[b];if(page!==c.place)go(c.place);
 const root=activeRoot(c.place),target=el(root);if(!target)return;
 const token=++generation;clearUrls(root);
 const base=el('pr-base-'+c.place.toLowerCase());if(base)base.hidden=true;
 if(el(root+'-tabs'))el(root+'-tabs').innerHTML=tabs(c.place,b);
 state.bookTab??={};state.bookTab[c.place]=b;save();target.innerHTML='<section><h3>'+E(c.label)+'</h3><p>Opening private library…</p></section>';
 try{
  const m=await meta(b);if(token!==generation||!target.isConnected)return;
  if(!m){target.innerHTML='<section class="prb-shell"><h2>'+E(c.title)+'</h2><p>'+E(c.author)+'</p>'+importBox(b)+'</section>';if(scroll)target.scrollIntoView({block:'start',behavior:'smooth'});return}
  const f=filters[b]??={};selection[b]=selection[b]||state.bookLast?.[b]||m.items[0].id;if(!item(m,selection[b]))selection[b]=m.items[0].id;
  if(f.search){const matches=filtered(b,m);if(matches.length&&!matches.some(x=>x.id===selection[b]))selection[b]=matches[0].id}
  const completed=m.items.filter(x=>state.bookProgress?.[b+':'+x.id]?.done).length;
  const detail=(b==='pratt'||b==='agresta')?'Topic-indexed original source passages, with all pages preserved; individual examples have not been independently cropped.':(b==='fusion'||b==='rock'||b==='campbell')?'Chapter-indexed original source pages; examples may span pages.':'Indexed source studies retain complete original pages, including surrounding explanations and score markings.';
  target.innerHTML='<section class="prb-shell"><small>PRIVATE ORIGINAL-SOURCE LIBRARY</small><h2>'+E(c.label)+'</h2><p>'+E(c.title)+' · '+E(c.author)+'</p><progress class="prb-progress" max="'+m.items.length+'" value="'+completed+'"></progress><p class="prb-muted">'+completed+' / '+m.items.length+' marked complete · '+m.pageCount+' pages. '+detail+'</p>'
  +'<div class="prb-filters"><label>Browse<select onchange="prBookFilter(&quot;'+b+'&quot;,&quot;mode&quot;,this.value)">'+opts([['studies','Indexed studies'],['pages','All original pages']],f.mode||'studies')+'</select></label>'
  +'<label>Chapter<select onchange="prBookFilter(&quot;'+b+'&quot;,&quot;chapter&quot;,this.value)">'+opts([['','All chapters'],...m.chapters.map(x=>[x.title,x.title])],f.chapter||'')+'</select></label>'
  +(b==='lead'?'<label>Style<select onchange="prBookFilter(&quot;lead&quot;,&quot;genre&quot;,this.value)">'+opts([['','All styles'],...['Rock','Blues','Jazz','Country','Outside'].map(x=>[x,x])],f.genre||'')+'</select></label>':'')
  +'<label>Find a study<input placeholder="Title, key, chapter, track…" value="'+E(f.search||'')+'" oninput="prBookFilter(&quot;'+b+'&quot;,&quot;search&quot;,this.value)"></label></div>'
  +'<div class="prb-actions">'+button('Another study',call('prBookRandom',b))+'<label><input type="checkbox" '+(f.saved?'checked':'')+' onchange="prBookFilter(&quot;'+b+'&quot;,&quot;saved&quot;,this.checked)"> Saved only</label></div>'
  +'<details'+(f.search?' open':'')+'><summary>Browse chapter / exercise index</summary><div id="prb-index-'+b+'"></div></details>'
  +'<div id="prb-current-'+b+'" class="prb-current"></div><details><summary>Replace private pack</summary>'+importBox(b)+'</details><p class="prb-source">Original author and publisher material; no rewritten or generated tabs. For E♭ tuning, original fret numbers sound a semitone lower than standard-tuned recordings.</p></section>';
  renderIndex(b);await renderCard(b,selection[b],false);if(scroll&&target.isConnected)target.scrollIntoView({block:'start',behavior:'smooth'});
 }catch(e){if(target.isConnected)target.innerHTML='<section><p>Cannot open book: '+E(e.message)+'</p>'+importBox(b)+'</section>'}
};
window.prBookSelect=function(b,id){if(!cache[b]||!item(cache[b],id))return;selection[b]=id;state.bookLast??={};state.bookLast[b]=id;save();renderIndex(b);renderCard(b,id,true)};
window.prBookRandom=function(b){const m=cache[b];if(!m)return;let list=filtered(b,m).filter(x=>x.id!==selection[b]);if(!list.length)list=filtered(b,m);if(list.length)window.prBookSelect(b,list[Math.floor(Math.random()*list.length)].id)};
window.prBookMove=function(b,delta){const m=cache[b];if(!m)return;let list=filtered(b,m);if(!list.some(x=>x.id===selection[b]))list=allItems(m);const at=list.findIndex(x=>x.id===selection[b]);if(at<0||!list[at+delta])return;window.prBookSelect(b,list[at+delta].id)};
window.prBookPart=function(b,part){view[b]??={};view[b].part=part;renderCard(b,selection[b],false)};
window.prBookZoom=function(b,delta){view[b]??={};view[b].zoom=delta===0?100:Math.max(75,Math.min(250,(view[b].zoom||100)+delta));const r=el('prb-score-'+b);if(r)r.querySelectorAll('img').forEach(x=>x.style.width=view[b].zoom+'%');if(el('prb-zoom-'+b))el('prb-zoom-'+b).textContent=view[b].zoom+'%'};
window.prBookSet=function(b,id,k,v){const p=prog(b,id);p[k]=k==='tempo'||k==='best'?Math.max(30,Math.min(240,Number(v)||80)):v;save()};
window.prBookDone=function(b,id){const p=prog(b,id);p.done=!p.done;save();window.prBookOpen(b,false)};
window.prBookSave=function(b,id){const key=b+':'+id;const s=saved();if(s[key])delete s[key];else s[key]={book:b,id};save();renderCard(b,id,false)};
window.prBookMetro=function(b,id){const p=prog(b,id),inp=el('prb-tempo-'+b);const tempo=Number(inp?.value)||p.tempo||80;p.tempo=tempo;save();if(window.prMetroStart)window.prMetroStart(tempo)};
window.prBookAudio=async function(b,id,file){if(!file)return;const part=view[b]?.part||'exercise';try{if(!/^audio\/|^video\//.test(file.type)&&!/\.(mp3|m4a|wav|ogg|mp4|mov)$/i.test(file.name))throw Error('Choose an audio or video file.');if(file.size>200*1024*1024)throw Error('Choose a smaller individual track.');await write([{id:'media:'+b+':'+id+':'+part,blob:file,name:file.name}]);if(selection[b]===id)renderCard(b,id,false)}catch(e){alert(e.message)}};
async function renderCard(b,id,scroll){
 const m=cache[b],x=item(m,id),target=el('prb-current-'+b),root=activeRoot(catalog[b].place);if(!x||!target)return;
 const token=++generation;clearUrls(root);const p=prog(b,id);view[b]??={};const v=view[b],part=v.part||'exercise';
 const pages=x.kind==='pair'?(part==='application'&&x.application?.length?x.application:x.exercise?.length?x.exercise:x.pages):x.pages;
 const bpm=p.tempo||Math.max(30,Math.min(240,Number(x.tempo)||80));
 const key=b+':'+id,wasSaved=!!saved()[key];
 const companion=b==='lead'&&x.group?'<div class="prb-actions prb-compare">'+m.items.filter(z=>z.group===x.group).map(z=>button(z.genre,call('prBookSelect',b,z.id),z.id===id)).join('')+'</div><p class="prb-muted">Selected '+E(x.genre)+' variation. Full original five-style score is preserved below.</p>':'';
 target.innerHTML='<article class="prb-card"><small>'+E(x.chapter)+'</small><h3>'+E(x.title)+'</h3><p class="prb-muted">'+E(x.detail||'')+(x.track?' · Track '+E(x.track):'')+' · PDF page'+(pages.length>1?'s ':' ')+pages.join(', ')+'</p>'+companion+studyTagsHTML(b,x)
 +(x.kind==='pair'?'<div class="prb-actions">'+button('Technical exercise',call('prBookPart',b,'exercise'),part!=='application')+button('Musical application',call('prBookPart',b,'application'),part==='application')+'</div>':'')
 +'<div class="prb-actions">'+button('Previous',call('prBookMove',b,-1))+button('Next',call('prBookMove',b,1))+button('Zoom −',call('prBookZoom',b,-25))+button('Fit width',call('prBookZoom',b,0))+button('Zoom +',call('prBookZoom',b,25))+'<span id="prb-zoom-'+b+'">'+(v.zoom||100)+'%</span></div>'
 +'<div class="prb-score" id="prb-score-'+b+'"><p>Loading exact source images…</p></div>'
 +'<div class="prb-actions">'+button('Previous source page',call('prBookSourcePage',b,Math.max(1,pages[0]-1)))+button('Next source page',call('prBookSourcePage',b,Math.min(m.pageCount,pages[pages.length-1]+1)))+'</div>'
 +'<div class="prb-actions"><label>Tempo <input type="number" min="30" max="240" id="prb-tempo-'+b+'" value="'+bpm+'" onchange="prBookSet(&quot;'+b+'&quot;,&quot;'+id+'&quot;,&quot;tempo&quot;,this.value)"> BPM</label>'+button('Start metronome',call('prBookMetro',b,id))+'<button onclick="prMetroStop()">Stop</button><label>Best clean BPM <input type="number" min="30" max="240" value="'+E(p.best||'')+'" onchange="prBookSet(&quot;'+b+'&quot;,&quot;'+id+'&quot;,&quot;best&quot;,this.value)"></label></div>'
 +'<div class="prb-actions">'+button(p.done?'Completed ✓':'Mark complete',call('prBookDone',b,id),!!p.done)+button(wasSaved?'Saved to Vocabulary ✓':'Save to Vocabulary',call('prBookSave',b,id),wasSaved)+'</div>'
 +'<label>Practice notes<textarea rows="3" oninput="prBookSet(&quot;'+b+'&quot;,&quot;'+id+'&quot;,&quot;note&quot;,this.value)">'+E(p.note||'')+'</textarea></label>'
 +'<details class="prb-audio"><summary>Original audio / video and backing tracks</summary><p class="prb-muted">Attach your matching original media file. The PDFs do not include verified playable audio in this pack.</p><input type="file" accept="audio/*,video/*,.mp3,.m4a,.wav,.mp4" onchange="prBookAudio(&quot;'+b+'&quot;,&quot;'+id+'&quot;,this.files[0])"><div id="prb-media-'+b+'"></div>'+(typeof m.media==='string'&&/^https:\/\//.test(m.media)?'<p><a target="_blank" rel="noopener noreferrer" href="'+E(m.media)+'">Publisher media / support</a></p>':'')+'</details></article>';
 const images=await Promise.all(pages.map(n=>get('page:'+b+':'+n)));if(token!==generation||!target.isConnected)return;
 const score=el('prb-score-'+b);if(!score)return;score.innerHTML=images.map((r,j)=>r?.blob?'<img alt="Original PDF page '+pages[j]+'" style="width:'+(v.zoom||100)+'%" src="'+makeUrl(root,r.blob)+'">':'<p>Missing page '+pages[j]+' — reimport the book pack.</p>').join('');
 const media=await get('media:'+b+':'+id+':'+part);if(token!==generation||!target.isConnected)return;
 if(media?.blob){const tag=media.blob.type.startsWith('video/')?'video':'audio';el('prb-media-'+b).innerHTML='<p>'+E(media.name)+'</p><'+tag+' id="prb-player-'+b+'" controls playsinline src="'+makeUrl(root,media.blob)+'"></'+tag+'><div class="prb-actions"><label>Playback speed <select onchange="document.getElementById(&quot;prb-player-'+b+'&quot;).playbackRate=Number(this.value)">'+opts([['0.5','50%'],['0.75','75%'],['1','100%'],['1.25','125%']],'1')+'</select></label><label><input type="checkbox" onchange="document.getElementById(&quot;prb-player-'+b+'&quot;).loop=this.checked"> Loop</label></div>'}
 if(scroll)target.scrollIntoView({block:'start',behavior:'smooth'});
}
window.prBookSourcePage=function(b,n){filters[b]??={};filters[b].mode='pages';filters[b].chapter='';filters[b].genre='';filters[b].search='';filters[b].saved=false;selection[b]='page-'+n;state.bookLast??={};state.bookLast[b]=selection[b];save();window.prBookOpen(b,false)};
window.prBookGoto=async function(b,id){if(!catalog[b])return;const place=catalog[b].place;state.bookTab??={};state.bookTab[place]=b;state.bookLast??={};state.bookLast[b]=id;selection[b]=id;filters[b]={};if(place==='Chord Wheel'){state.prHarmony??={};state.prHarmony.tab='reference';save();if(page!==place)go(place);else window.prHWSet('tab','reference');return}if(place==='Pentatonic'){state.prPent??={};state.prPent.tab='campbell';save();if(page!==place)go(place);else window.prPentSet('tab','campbell');return}if(place==='Rhythm & Chords'){state.prChords??={};state.prChords.tab=b;save();if(page!==place)go(place);else window.prChordSet('tab',b);return}save();if(page!==place)go(place);else await window.prBookOpen(b,true)};
window.prBookFind=function(b,query){if(!catalog[b])return;filters[b]={search:query};const place=catalog[b].place;state.bookTab??={};state.bookTab[place]=b;if(place==='Chord Wheel'){state.prHarmony??={};state.prHarmony.tab='reference';save();if(page!==place)go(place);else window.prHWSet('tab','reference');return}if(place==='Pentatonic'){state.prPent??={};state.prPent.tab='campbell';save();if(page!==place)go(place);else window.prPentSet('tab','campbell');return}if(place==='Rhythm & Chords'){state.prChords??={};state.prChords.tab=b;save();if(page!==place)go(place);else window.prChordSet('tab',b);return}save();if(page!==place)go(place);else window.prBookOpen(b,true)};
// Index only source keys explicitly recorded in manifests or Neo-Soul's
// original key/tempo headings. Do not infer a scale from the key or genre.
// Source metadata is distinct from user classifications. A key is never guessed
// from a style, chapter, chord name, or an unspecified capo position.
function sourceMetadata(k,x){
 const H=window.PRMusic;
 let key=typeof x.key==='string'?x.key:null,tonality='',scales=Array.isArray(x.scaleTags)?x.scaleTags.filter(s=>typeof s==='string'):[],chord=null;
 let evidence=key?'Source manifest key':'';
 if(k==='neo'&&!key){
  const a=String(x.detail||'').match(/^([A-G][#b♯♭]?)\s+(Major|Minor|Blues|Dominant)\s*(?:[-–—]|$)/i);
  if(a){key=a[1][0].toUpperCase()+a[1].slice(1);tonality=a[2].toLowerCase();evidence='Original lick heading'}
 }
 // Pratt's non-capo topic headings explicitly name chord/scale shapes,
 // not necessarily the tonality of the entire musical passage.
 if(k==='pratt'){
  const a=String(x.title||'').match(/^([A-G][#b♯♭]?)\s+(major|minor|Mixolydian)\b/i);
  if(a&&!/capo/i.test(x.chapter||'')){
   const note=a[1][0].toUpperCase()+a[1].slice(1),kind=a[2].toLowerCase();
   if(kind==='mixolydian'){key=note;scales=[...new Set([...scales,'mixolydian'])];evidence='Indexed scale heading'}
   else if(/^(?:topic-[1-8])$/.test(x.id)){chord=note+(kind==='minor'?'m':'');evidence='Indexed chord-shape heading'}
   else if(/lick vocabulary/.test(x.title||'')){key=note;tonality=kind;evidence='Indexed lick-topic heading'}
  }
 }
 if(key){try{key=H.names[H.pc(key)]}catch{key=null}}
 return {key,tonality,scaleTags:scales,chord,evidence}
}
function personalTag(k,id){return state.prStudyTags?.[k+':'+id]||{}}
window.prBookTagSet=function(k,id,field,value){
 if(!catalog[k]||!cache[k]||!item(cache[k],id)||!['key','scale','chord','note'].includes(field))return;
 state.prStudyTags??={};const tag=state.prStudyTags[k+':'+id]??={};
 value=String(value||'').trim().slice(0,200);
 if(field==='key'&&value){try{value=window.PRMusic.names[window.PRMusic.pc(value)]}catch{alert('Use a note name such as A, Eb or F#.');return}}
 if(field==='chord'&&value){try{value=window.PRMusic.parseChord(value).symbol}catch{alert('Use a chord symbol such as Am7 or D7.');return}}
 if(field==='scale'&&!['','minorPent','majorPent','blues','mixolydian','combined'].includes(value))return;
 if(value)tag[field]=value;else delete tag[field];save();
};
function studyTagsHTML(k,x){
 if(k==='fleser')return '';
 const tag=personalTag(k,x.id),m=sourceMetadata(k,x),id=x.id;
 return '<details><summary>Musical context & personal study tags</summary><p class="prb-muted">'+(m.key?'Indexed key: '+E(m.key)+' · ':'')+(m.chord?'Indexed chord shape: '+E(m.chord)+' · ':'')+E(m.evidence||'No explicit key or chord has been indexed for this study.')+'</p><p class="prb-muted">Add your own original printed key, chord or scale after checking the source. Personal tags remain local and are labelled separately in search.</p><div class="prb-filters"><label>Original key<select onchange="prBookTagSet(&quot;'+k+'&quot;,&quot;'+id+'&quot;,&quot;key&quot;,this.value)">'+opts([['','Not tagged'],...window.PRMusic.names.map(n=>[n,window.PRMusic.pretty(n)])],tag.key||'')+'</select></label><label>Scale<select onchange="prBookTagSet(&quot;'+k+'&quot;,&quot;'+id+'&quot;,&quot;scale&quot;,this.value)">'+opts([['','Not tagged'],['minorPent','Minor pentatonic'],['majorPent','Major pentatonic'],['blues','Blues'],['mixolydian','Mixolydian'],['combined','Combined pentatonics']],tag.scale||'')+'</select></label><label>Original chord shape<input placeholder="e.g. A7" value="'+E(tag.chord||'')+'" onchange="prBookTagSet(&quot;'+k+'&quot;,&quot;'+id+'&quot;,&quot;chord&quot;,this.value)"></label><label>Personal search tags<input placeholder="e.g. turnaround, slides" value="'+E(tag.note||'')+'" onchange="prBookTagSet(&quot;'+k+'&quot;,&quot;'+id+'&quot;,&quot;note&quot;,this.value)"></label></div></details>'
}
window.prBooksIndex=async function(){
 const out=[];
 for(const k of keys){
  const m=await meta(k);if(!m)continue;
  for(const x of m.items){
   const a=sourceMetadata(k,x),t=personalTag(k,x.id);
   out.push({book:k,bookLabel:catalog[k].label,id:x.id,title:x.title,chapter:x.chapter,detail:x.detail||'',genre:x.genre||'',kind:x.kind,...a,personal:{...t}})
  }
 }
 return out
};
window.prBooksKeyIndex=async function(){return (await window.prBooksIndex()).filter(x=>x.key)};
function day(){const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
async function dailyCard(targetId,group,reroll=false){
 const target=el(targetId);if(!target)return;
 try{
 const list=[];
 for(const b of keys.filter(k=>group==='rhythm'?k==='pratt':group==='lick'?catalog[k].place==='Textbook':catalog[k].place==='Workbench')){
  const m=await meta(b);if(m)for(const x of m.items){
   if(group==='lick'&&!['lick','example','page'].includes(x.kind))continue;
   if(group==='lick'&&x.kind==='page'&&b!=='fusion')continue;
   if(group==='technique'&&!['pair','page'].includes(x.kind))continue;if(group==='rhythm'&&x.kind!=='topic')continue;
   list.push({b,x});
  }
 }
 if(!target.isConnected)return;
 if(!list.length&&group==='rhythm'){target.innerHTML='<p class="prb-muted">Install Simon Pratt’s private pack in Rhythm &amp; Chords to enable optional rhythm studies.</p>'+button('Open Rhythm & Lead',call('prBookGoto','pratt','topic-1'));return}if(!list.length){target.innerHTML='<p class="prb-muted">Import your private '+(group==='lick'?'genre and lick':'technique')+' book packs to start.</p>'+button(group==='lick'?'Open Textbook':'Open Workbench',call('go',group==='lick'?'Textbook':'Workbench'));return}
 state.bookDaily??={};const previous=state.bookDaily[group];let pick=previous?.day===day()&&!reroll?list.find(v=>v.b===previous.b&&v.x.id===previous.id):null;
 if(!pick){const choices=reroll&&list.length>1?list.filter(v=>v.b!==previous?.b||v.x.id!==previous?.id):list;pick=choices[Math.floor(Math.random()*choices.length)];state.bookDaily[group]={day:day(),b:pick.b,id:pick.x.id};save()}
 const {b,x}=pick;target.innerHTML='<h3>'+E(x.title)+'</h3><p class="prb-muted">'+E(catalog[b].label)+' · '+E(x.chapter)+' · '+E(catalog[b].author)+'</p><div class="prb-actions">'+button('Open original TAB',call('prBookGoto',b,x.id))+button('Another '+(group==='lick'?'lick':'study'),call('prBookDailyReroll',group))+'</div>';
 }catch(e){if(target.isConnected)target.textContent='Book library unavailable. Open the relevant book tab to import a pack.'}
}
window.prBooksToday=function(){dailyCard('pr-book-daily-lick','lick');dailyCard('pr-book-daily-technique','technique');dailyCard('pr-book-daily-rhythm','rhythm')};
window.prBookDailyReroll=function(group){dailyCard(group==='rhythm'?'pr-book-daily-rhythm':group==='lick'?'pr-book-daily-lick':'pr-book-daily-technique',group,true)};
window.prBooksVocabulary=async function(){
 const target=el('pr-book-vocabulary');if(!target)return;const arr=[];
 for(const [key,v] of Object.entries(saved())){if(!catalog[v.book])continue;const m=await meta(v.book);const x=m&&item(m,v.id);if(x)arr.push('<section><small>'+E(catalog[v.book].label)+' · '+E(x.chapter)+'</small><h3>'+E(x.title)+'</h3>'+button('Open original TAB',call('prBookGoto',v.book,v.id))+' '+button('Remove',call('prBookVocabRemove',v.book,v.id))+'</section>')}
 if(target.isConnected)target.innerHTML=arr.join('')||'<p class="prb-muted">Book licks you save will appear here.</p>';
};
window.prBookVocabRemove=function(b,id){delete saved()[b+':'+id];save();window.prBooksVocabulary()};
})();
