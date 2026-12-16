/* The Practice Room — Open Music Theory v2, exact source chapters from Pressbooks XML.
   The user imports official WXR XML; the app stores the original chapter HTML locally.
   No synthetic textbook lessons or exercises are generated. */
(function(){
'use strict';
const PUBLISHER='https://viva.pressbooks.pub/openmusictheory/';
const DOWNLOAD=PUBLISHER+'open/download?type=wxr';
const LICENSE='https://creativecommons.org/licenses/by-sa/4.0/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let catalog=null, query='', filter='all', latest=0;
const style=document.createElement('style');
style.textContent='.omt-shell{max-width:1000px;margin:15px auto 32px}.omt-shell h2,.omt-shell h3{font-family:Georgia,serif}.omt-shell .omt-credits{color:#485b48;font-size:.85rem;line-height:1.5}.omt-search{display:flex;gap:12px;flex-wrap:wrap}.omt-search label{flex:1;min-width:220px}.omt-search input,.omt-search select{width:100%;max-width:100%}.omt-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:8px;max-height:60vh;overflow:auto;padding:7px;border:1px solid #a8a087;border-radius:8px}.omt-list button{background:#e9dcbe;text-align:left;padding:13px;line-height:1.4}.omt-list button small{display:block;color:#485b48}.omt-original{background:#fff9ef;border:1px solid #b8a987;border-radius:10px;padding:clamp(14px,4vw,34px);overflow-wrap:anywhere;font:1.03rem/1.7 Georgia,serif}.omt-original h1,.omt-original h2,.omt-original h3{font-family:Georgia,serif;line-height:1.3}.omt-original img,.omt-original svg,.omt-original video{max-width:100%;height:auto}.omt-original figure{max-width:100%}.omt-original table{max-width:100%;display:block;overflow:auto}.omt-original pre{overflow:auto}.omt-original a{color:#376681}.omt-controls{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin:12px 0}.omt-controls button{min-height:44px}.omt-note{background:#e9dcbe;border-left:4px solid #87977d;padding:12px 16px;margin:14px 0;line-height:1.5}.omt-shell textarea{width:100%}';
document.head.appendChild(style);
function childText(el,local){const c=Array.from(el.children||[]).find(x=>x.localName===local);return c?.textContent?.trim()||''}
function sanitize(html){
 const doc=new DOMParser().parseFromString(html,'text/html');
 for(const item of Array.from(doc.querySelectorAll('script,iframe,object,embed,form,button,input,canvas,base,style,link,meta'))){
  if(item.tagName.toLowerCase()==='iframe'){
   const link=item.getAttribute('src')||'',p=doc.createElement('p');p.textContent='Interactive media from the original book: ';
   if(/^https:\/\//.test(link)){const a=doc.createElement('a');a.href=link;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open media at its source';p.append(a)}
   else p.append('not included in the XML export');
   item.replaceWith(p);
  }else item.remove();
 }
 for(const e of doc.querySelectorAll('*')){
  for(const a of Array.from(e.attributes)){
   if(/^on/i.test(a.name)||a.name==='srcdoc'||(a.name==='style'&&/url\s*\(|expression\s*\(/i.test(a.value)))e.removeAttribute(a.name);
   if(['href','src','xlink:href','poster'].includes(a.name)&&/^\s*(javascript:|vbscript:|data:text)/i.test(a.value))e.removeAttribute(a.name);
  }
  if(e.tagName==='IMG'){const src=e.getAttribute('src')||'';if(!/^(https?:\/\/|data:image\/)/i.test(src))e.removeAttribute('src');e.loading='lazy'}
  if(e.tagName==='A'){const href=e.getAttribute('href')||'';if(!/^(https?:\/\/|\/|#)/i.test(href))e.removeAttribute('href');e.rel='noopener noreferrer';}
 }
 return doc.body.innerHTML;
}
function textOnly(html){const doc=new DOMParser().parseFromString(html,'text/html');return (doc.body?.textContent||'').replace(/\s+/g,' ').trim()}
function parseXML(xmlStr){
 const doc=new DOMParser().parseFromString(xmlStr,'application/xml');
 if(doc.querySelector('parsererror'))throw Error('The XML is not readable. Download Pressbooks XML, not PDF or EPUB.');
 const items=Array.from(doc.getElementsByTagName('item'));
 if(items.length<15)throw Error('This is not a full Pressbooks book export.');
 const parts=new Map(),chapters=[];
 items.forEach((item,idx)=>{
  const type=childText(item,'post_type').toLowerCase(),status=childText(item,'status').toLowerCase();
  const id=childText(item,'post_id'),parent=childText(item,'post_parent'),title=childText(item,'title');
  const order=parseInt(childText(item,'menu_order'),10)||0;
  if(type==='part'){if(id)parts.set(id,{title,order,idx});return}
  if(!['chapter','front-matter','back-matter'].includes(type)||status&&status!=='publish')return;
  const html=childText(item,'encoded');
  if(!id||!title||!html)return;
  chapters.push({id:'omt-'+id,title,parent,order,idx,type,html,slug:childText(item,'post_name'),url:childText(item,'link')});
 });
 if(chapters.length<15)throw Error('Only '+chapters.length+' chapters were found in this file. Please use the publisher export.');
 const priority={'front-matter':0,chapter:1,'back-matter':2};
 chapters.sort((a,b)=>{
  if(priority[a.type]!==priority[b.type])return priority[a.type]-priority[b.type];
  const pa=parts.get(a.parent),pb=parts.get(b.parent);
  if(pa&&pb&&pa.order!==pb.order)return pa.order-pb.order;
  if(a.parent===b.parent&&a.order!==b.order)return a.order-b.order;
  return a.idx-b.idx;
 });
 return chapters.map((x,pos)=>({id:x.id,title:x.title,part:parts.get(x.parent)?.title||'Other sections',type:x.type,slug:x.slug,url:x.url,pos,html:sanitize(x.html),text:textOnly(x.html)}));
}
function store(){if(!db?.objectStoreNames.contains('omtChapters'))throw Error('Textbook storage is not ready. Close and reopen the latest app.');return db.transaction('omtChapters','readonly').objectStore('omtChapters')}
function retrieve(id){return new Promise((ok,fail)=>{try{const q=store().get(id);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>fail(q.error)}catch(e){fail(e)}})}
async function load(){if(!catalog)catalog=(await retrieve('meta'))?.value||null;return catalog}
function root(){return document.getElementById('omt-reader')}
function intro(message){
 const el=root();if(!el)return;
 el.innerHTML='<section class="omt-shell"><small>THE PRACTICE ROOM · ORIGINAL OPEN TEXTBOOK</small><h2>Open Music Theory, Version 2</h2>'
 +'<div class="omt-note">'+message+'</div>'
 +'<p><a href="'+DOWNLOAD+'" target="_blank" rel="noopener">Download original Pressbooks XML from VIVA</a> · <a href="'+PUBLISHER+'" target="_blank" rel="noopener">Read publisher edition</a></p>'
 +'<label>Import book chapters from Apple Files <input type="file" accept=".xml,text/xml,application/xml" onchange="prOMTImportXML(this.files[0])"></label>'
 +'<p class="omt-credits">Original text and included figures are preserved from the official publisher XML. No rewritten lessons. Mark Gotham and colleagues, <em>Open Music Theory v2</em>, VIVA Open Publishing, <a href="'+LICENSE+'" target="_blank">CC BY-SA 4.0</a> except where otherwise noted. Some embedded or third-party media are available only online.</p>'
 +(catalog?'<button onclick="prOMTBrowse()">Browse '+catalog.entries.length+' chapters</button>':'')
 +'</section>';
 el.scrollIntoView({behavior:'smooth',block:'start'});
}
window.prOMTImportXML=async function(file){
 if(!file)return;
 if(!/\.xml$/i.test(file.name)){intro('Please select the official Pressbooks XML file (not PDF).');return}
 const el=root();if(el)el.innerHTML='<section><h3>Integrating original book chapters</h3><p>Reading the publisher XML and preparing the chapter library…</p></section>';
 try{
  if(file.size>100000000)throw Error('File exceeds the 100 MB import limit.');
  const chapters=parseXML(await file.text());
  const entries=chapters.map(({id,title,part,type,slug,url,pos})=>({id,title,part,type,slug,url,pos}));
  const metadata={title:'Open Music Theory, Version 2',entries,importedAt:new Date().toISOString(),source:DOWNLOAD};
  await new Promise((ok,fail)=>{const tx=db.transaction('omtChapters','readwrite'),s=tx.objectStore('omtChapters');s.clear();for(const c of chapters)s.put(c);s.put({id:'meta',value:metadata});tx.oncomplete=ok;tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error)});
  catalog=metadata;state.omtChapter=0;save();window.prOMTBrowse();
 }catch(e){intro('Import could not be completed: '+esc(e.message)+'. Your other libraries were not changed.')}
};
window.prOMTOpen=async function(){
 if(page!=='Textbook')go('Textbook');
 try{await load();if(catalog)window.prOMTBrowse();else intro('The publisher currently offers Pressbooks XML and PDF. For individual, fully integrated chapters, download <strong>Pressbooks XML</strong> and import it here once. Your existing PDF remains in Files as a visual reference.')}
 catch(e){intro('Book library unavailable: '+esc(e.message))}
};
window.prOMTBrowse=async function(){
 if(!catalog)await load();if(!catalog)return window.prOMTOpen();
 const el=root(),parts=[...new Set(catalog.entries.map(x=>x.part))];
 el.innerHTML='<section class="omt-shell"><small>ORIGINAL PUBLISHER TEXT · CHAPTER LIBRARY</small><h2>'+esc(catalog.title)+'</h2>'
 +'<p class="omt-credits">'+catalog.entries.length+' imported chapters · '+Object.values(state.omtRead||{}).filter(Boolean).length+' read · Saved on this iPad</p>'
 +'<div class="omt-search"><label>Find chapter <input id="omt-search" placeholder="Search chapters…" value="'+esc(query)+'" oninput="prOMTFilter(this.value)"></label>'
 +'<label>Section <select onchange="prOMTSection(this.value)"><option value="all">All sections</option>'+parts.map(p=>'<option value="'+esc(p)+'"'+(filter===p?' selected':'')+'>'+esc(p)+'</option>').join('')+'</select></label></div>'
 +'<div id="omt-list"></div>'
 +'<div class="omt-controls"><button onclick="prOMTChapter('+(state.omtChapter||0)+')">Resume reading</button><button onclick="prOMTImportPanel()">Import updated XML</button></div>'
 +'<p class="omt-credits">Gotham et al., <a href="'+PUBLISHER+'" target="_blank">Open Music Theory v2</a>, VIVA Open Publishing, <a href="'+LICENSE+'" target="_blank">CC BY-SA 4.0</a> except where noted.</p></section>';
 window.prOMTUpdateList();el.scrollIntoView({behavior:'smooth',block:'start'});
};
window.prOMTFilter=function(v){query=v;window.prOMTUpdateList()};
window.prOMTSection=function(v){filter=v;window.prOMTUpdateList()};
window.prOMTUpdateList=function(){
 const list=document.getElementById('omt-list');if(!list||!catalog)return;
 const s=query.trim().toLowerCase(),matches=catalog.entries.filter(x=>(filter==='all'||x.part===filter)&&(!s||(x.title+' '+x.part).toLowerCase().includes(s)));
 list.innerHTML='<div class="omt-list">'+matches.map(x=>'<button onclick="prOMTChapter('+x.pos+')"><small>'+esc(x.part)+'</small><strong>'+(state.omtRead?.[x.id]?'✓ ':'')+esc(x.title)+'</strong></button>').join('')+'</div><p class="omt-credits">'+matches.length+' matching chapters</p>';
};
window.prOMTImportPanel=function(){intro('To replace the imported book, choose another official Pressbooks XML file. Existing chapter notes and read progress remain saved.')};
window.prOMTChapter=async function(pos){
 try{
  if(!catalog)await load();if(!catalog)return window.prOMTOpen();
  pos=Math.max(0,Math.min(catalog.entries.length-1,Number(pos)||0));
  const entry=catalog.entries[pos],chapter=await retrieve(entry.id);
  if(!chapter)throw Error('Chapter not found. Please reimport official XML.');
  const el=root();if(!el)return;
  state.omtChapter=pos;save();
  el.innerHTML='<section class="omt-shell"><small>'+esc(entry.part)+' · CHAPTER '+(pos+1)+' / '+catalog.entries.length+'</small><h2>'+esc(entry.title)+'</h2>'
  +'<div class="omt-controls"><button onclick="prOMTBrowse()">Chapter library</button><button '+(pos===0?'disabled':'')+' onclick="prOMTChapter('+(pos-1)+')">Previous</button><button '+(pos===catalog.entries.length-1?'disabled':'')+' onclick="prOMTChapter('+(pos+1)+')">Next</button></div>'
  +'<article class="omt-original" id="omt-source-html">'+chapter.html+'</article>'
  +'<div class="omt-note"><strong>Original publisher chapter.</strong> Its source text and embedded image references have not been rewritten. Some images and interactive media require internet. <a href="'+esc(entry.url||PUBLISHER)+'" target="_blank" rel="noopener">Compare with source online</a>.</div>'
  +'<div class="omt-controls"><button class="primary" onclick="prOMTMark('+(pos)+')">'+(state.omtRead?.[entry.id]?'Mark unread':'Mark chapter read')+'</button><button onclick="prOMTBrowse()">All chapters</button></div>'
  +'<label>Private notes<textarea rows="3" oninput="prOMTNote('+(pos)+',this.value)">'+esc(state.omtNotes?.[entry.id]||'')+'</textarea></label>'
  +'<p class="omt-credits">Source: <a href="'+PUBLISHER+'" target="_blank">Open Music Theory v2</a>, Gotham et al., VIVA Open Publishing · <a href="'+LICENSE+'" target="_blank">CC BY-SA 4.0</a> except where otherwise noted.</p></section>';
  const article=document.getElementById('omt-source-html');
  article?.addEventListener('click',event=>{const a=event.target.closest('a[href]');if(!a)return;const href=a.href||'';const next=catalog.entries.findIndex(x=>(x.url&&x.url===href)||(x.slug&&href.includes('/chapter/'+x.slug+'/')));if(next>=0){event.preventDefault();window.prOMTChapter(next)}});
  el.scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){intro('Could not open chapter: '+esc(e.message))}
};
window.prOMTMark=function(n){const c=catalog?.entries[n];if(!c)return;state.omtRead??={};state.omtRead[c.id]=!state.omtRead[c.id];save();window.prOMTChapter(n)};
window.prOMTNote=function(n,v){const c=catalog?.entries[n];if(!c)return;state.omtNotes??={};state.omtNotes[c.id]=v;save()};
})();