/* The Practice Room — exact publisher EPUB reader. Content stays on-device. */
(function(){
'use strict';
const PUBLISHER='https://viva.pressbooks.pub/openmusictheory/';
const LICENSE='https://creativecommons.org/licenses/by-sa/4.0/';
const FILE_ID='omt2-original-epub';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stylesheet=document.createElement('style');
stylesheet.textContent='.omt-reader{max-width:970px;margin:12px auto 40px}.omt-reader h2{font-family:Georgia,serif}.omt-reader iframe{width:100%;height:72vh;border:1px solid #b2a585;border-radius:10px;background:#fffaf0}.omt-reader select{width:100%;max-width:100%}.omt-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}.omt-notice{padding:14px;background:#e9dcbe;border:1px solid #aaa089;border-radius:9px;margin:12px 0;line-height:1.5}.omt-small{font-size:.85rem;color:#485b48}.omt-reader input[type="file"]{display:block;margin:10px 0}';
document.head.append(stylesheet);
let book=null,lock=false;
function pathResolve(base,href){
 const raw=String(href||'').split('#')[0].split('?')[0];let s;
 try{s=decodeURIComponent(raw)}catch{s=raw}
 if(/^[a-z][a-z0-9+.-]*:/i.test(s)||s.startsWith('//'))return null;
 const parts=((s.startsWith('/')?'':base.slice(0,base.lastIndexOf('/')+1))+s).replace(/\\/g,'/').split('/');
 const out=[];for(let p of parts){if(!p||p==='.')continue;if(p==='..'){if(!out.length)return null;out.pop()}else out.push(p)}
 return out.join('/');
}
function elements(node,name){return Array.from(node.getElementsByTagName('*')).filter(x=>x.localName===name)}
function first(node,name){return elements(node,name)[0]}
function xml(s){const x=new DOMParser().parseFromString(s,'application/xml');if(x.querySelector('parsererror'))throw Error('Invalid EPUB XML');return x}
function mime(p){return ({svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',mp3:'audio/mpeg',ogg:'audio/ogg',woff:'font/woff',woff2:'font/woff2'})[(p||'').split('.').pop().toLowerCase()]||'application/octet-stream'}
async function parseBook(file){
 if(!window.JSZip)throw Error('EPUB ZIP library is missing. Reload while online.');
 if(file.size>110000000)throw Error('EPUB exceeds 110 MB.');
 const zip=await JSZip.loadAsync(file);
 const f=zip.file('META-INF/container.xml');if(!f)throw Error('Not an EPUB: missing META-INF/container.xml');
 const root=first(xml(await f.async('string')),'rootfile');if(!root)throw Error('EPUB package missing');
 const packagePath=root.getAttribute('full-path'),packageFile=zip.file(packagePath);
 if(!packageFile)throw Error('EPUB package manifest missing');
 const packageXML=xml(await packageFile.async('string')),md=first(packageXML,'metadata')||packageXML;
 const title=first(md,'title')?.textContent.trim()||file.name;
 const authors=elements(md,'creator').map(x=>x.textContent.trim()).filter(Boolean).join(', ');
 const manifest=new Map();
 for(let el of elements(packageXML,'item'))manifest.set(el.getAttribute('id'),{
   path:pathResolve(packagePath,el.getAttribute('href')),
   type:el.getAttribute('media-type')||'',properties:el.getAttribute('properties')||''
 });
 const spine=first(packageXML,'spine');if(!spine)throw Error('No chapters in EPUB');
 const pages=[];
 for(let ref of elements(spine,'itemref')){
  const item=manifest.get(ref.getAttribute('idref'));
  if(item&&item.path&&zip.file(item.path)&&/html/i.test(item.type)&&ref.getAttribute('linear')!=='no')pages.push({path:item.path,title:'Section '+(pages.length+1)});
 }
 if(!pages.length)throw Error('No readable XHTML chapter files found');
 const nav=Array.from(manifest.values()).find(v=>/\bnav\b/.test(v.properties));
 if(nav&&zip.file(nav.path)){
  try{const doc=xml(await zip.file(nav.path).async('string'));
   for(let a of elements(doc,'a')){
    let p=pages.find(q=>q.path===pathResolve(nav.path,a.getAttribute('href')));
    if(p&&/^Section \d+$/.test(p.title)&&a.textContent.trim())p.title=a.textContent.trim().replace(/\s+/g,' ').slice(0,130);
   }
  }catch(e){console.warn('EPUB navigation unavailable',e)}
 }
 const ncx=Array.from(manifest.values()).find(v=>/ncx/.test(v.type));
 if(ncx&&zip.file(ncx.path)){
  try{const doc=xml(await zip.file(ncx.path).async('string'));
  for(let n of elements(doc,'navPoint')){
   let target=pathResolve(ncx.path,first(n,'content')?.getAttribute('src')),label=first(n,'text')?.textContent.trim();
   let p=pages.find(q=>q.path===target);if(p&&label&&/^Section \d+$/.test(p.title))p.title=label.slice(0,130);
  }}catch(e){console.warn('NCX unavailable',e)}
 }
 return {zip,title,authors,pages,assets:new Map(),filename:file.name};
}
async function assetUrl(path){
 if(book.assets.has(path))return book.assets.get(path);
 let f=book.zip.file(path);if(!f)return '';
 const blob=new Blob([await f.async('uint8array')],{type:mime(path)});
 const url=URL.createObjectURL(blob);book.assets.set(path,url);return url;
}
async function renderSource(p){
 const file=book.zip.file(p.path);if(!file)throw Error('Chapter not found');
 const text=await file.async('string');
 const doc=new DOMParser().parseFromString(text,'text/html');
 const originalCSS=[];
 for(let link of doc.querySelectorAll('link[rel~="stylesheet"]')){
  const loc=pathResolve(p.path,link.getAttribute('href'));
  if(loc&&book.zip.file(loc)){
   let css=await book.zip.file(loc).async('string');
   // Limit local-only styling; exclude network imports and remote images.
   css=css.replace(/@import[^;]*;/gi,'').replace(/url\(\s*['"]?(https?:|\/\/)[^)]+\)/gi,'none');
   originalCSS.push(css);
  }
  link.remove();
 }
 for(let node of doc.querySelectorAll('script,iframe,object,embed,form,button,base,video,input,meta[http-equiv]'))node.remove();
 for(let node of doc.querySelectorAll('*'))for(let attr of Array.from(node.attributes))if(/^on/i.test(attr.name)||attr.name==='srcdoc')node.removeAttribute(attr.name);
 for(let node of doc.querySelectorAll('img,source,audio')){
  const src=node.getAttribute('src');if(!src||/^data:/i.test(src))continue;
  const loc=pathResolve(p.path,src),url=loc?await assetUrl(loc):'';
  if(url)node.setAttribute('src',url);else node.removeAttribute('src');
 }
 const baseCSS='body{margin:0;padding:clamp(15px,4vw,36px);background:#fffaf1;color:#30352f;font:17px/1.65 Georgia,serif}h1,h2,h3{line-height:1.3}img,svg{max-width:100%;height:auto}table{display:block;max-width:100%;overflow-x:auto}pre{overflow:auto}audio{max-width:100%}a{color:#476b81}';
 const inner=doc.body?.innerHTML||'';
 return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+baseCSS+originalCSS.join('\n').replace(/<\/style/gi,'<\\/style')+'</style></head><body>'+inner+'</body></html>';
}
function notice(message){
 const target=document.getElementById('reader');if(!target)return;
 target.innerHTML='<div class="omt-reader"><small>OPEN-LICENSE TEXTBOOK · ORIGINAL PUBLISHER FILE</small><h2>Open Music Theory, Version 2</h2>'
  +'<div class="omt-notice">'+message+'</div>'
  +'<p><a href="'+PUBLISHER+'" target="_blank" rel="noopener">VIVA Open Publishing: original book and downloads</a></p>'
  +'<label>Choose the publisher EPUB from Apple Files <input type="file" accept=".epub,application/epub+zip" onchange="prOMTImport(this.files[0])"></label>'
  +'<p class="omt-small">Original authors: Mark Gotham, Kyle Gullings, Chelsey Hamm, Bryn Hughes, Brian Jarvis, Megan Lavengood, and John Peterson. <a href="'+LICENSE+'" target="_blank">CC BY-SA 4.0</a>, except where otherwise noted. Imported material stays on your iPad.</p></div>';
 target.scrollIntoView({block:'start'});
}
window.prOMTImport=async function(file){
 if(!file)return;
 if(!/\.epub$/i.test(file.name)){alert('Select an EPUB, not a PDF or ZIP.');return}
 try{
  const parsed=await parseBook(file);
  if(!/music theory/i.test(parsed.title)&&!confirm('Book title: "'+parsed.title+'". Import anyway?'))return;
  if(!window.put)throw Error('Local storage is not ready');
  await window.put({id:FILE_ID,name:file.name,blob:file});
  book=parsed;await window.prOMTShow(state.omtLast||0);
 }catch(e){alert('Could not import EPUB: '+e.message);console.error(e)}
};
window.prOMTOpen=async function(){
 window.go('Textbook');
 if(lock)return;lock=true;
 try{
  const saved=await window.files(),item=saved.find(x=>x.id===FILE_ID);
  if(!item){notice('Download the official EPUB from VIVA Open Publishing and save it in Files on this iPad. Import it here once to read its original chapters, figures and music examples offline.');return}
  if(!book)book=await parseBook(item.blob);
  await window.prOMTShow(state.omtLast||0);
 }catch(e){notice('Could not open the stored EPUB: '+esc(e.message)+'. You can import a replacement below.')}
 finally{lock=false}
};
window.prOMTShow=async function(n){
 if(!book)return;
 n=Math.max(0,Math.min(book.pages.length-1,Number(n)||0));
 const p=book.pages[n],target=document.getElementById('reader');if(!target)return;
 target.innerHTML='<div class="omt-reader"><small>PRIVATE EPUB · ORIGINAL TEXT</small><h2>'+esc(book.title)+'</h2>'
 +'<p class="omt-small">'+esc(book.authors)+' · '+book.pages.length+' sections · '+esc(book.filename)+'</p>'
 +'<label>Chapter / section <select id="omt-chapters" onchange="prOMTShow(+this.value)">'+book.pages.map((q,i)=>'<option value="'+i+'"'+(i===n?' selected':'')+'>'+esc(q.title)+'</option>').join('')+'</select></label>'
 +'<div class="omt-tools"><button '+(n===0?'disabled':'')+' onclick="prOMTShow('+(n-1)+')">Previous</button><button '+(n===book.pages.length-1?'disabled':'')+' onclick="prOMTShow('+(n+1)+')">Next</button><span class="omt-small">Section '+(n+1)+'/'+book.pages.length+'</span></div>'
 +'<iframe id="omt-frame" title="Original EPUB chapter" sandbox="allow-same-origin"></iframe>'
 +'<div class="omt-tools"><button '+(n===0?'disabled':'')+' onclick="prOMTShow('+(n-1)+')">Previous</button><button '+(n===book.pages.length-1?'disabled':'')+' onclick="prOMTShow('+(n+1)+')">Next</button></div>'
 +'<p class="omt-small">Source: <a href="'+PUBLISHER+'" target="_blank">Open Music Theory, VIVA Open Publishing</a>. <a href="'+LICENSE+'" target="_blank">CC BY-SA 4.0</a>, except where otherwise noted in the original. Some online-only quizzes and media may not be included in the EPUB.</p></div>';
 state.omtLast=n;window.save();
 try{
  const doc=await renderSource(p),frame=document.getElementById('omt-frame');if(!frame)return;
  frame.onload=()=>{try{frame.contentDocument.addEventListener('click',ev=>{
   const a=ev.target.closest('a[href]');if(!a)return;
   const href=a.getAttribute('href')||'';
   if(href.startsWith('#'))return;
   if(/^https?:\/\//i.test(href)){ev.preventDefault();window.open(href,'_blank','noopener');return}
   const resolved=pathResolve(p.path,href),next=book.pages.findIndex(page=>page.path===resolved);
   if(next>=0){ev.preventDefault();prOMTShow(next)}
  })}catch(e){}};
  frame.srcdoc=doc;
 }catch(e){const frame=document.getElementById('omt-frame');if(frame)frame.srcdoc='<p>Could not render this EPUB chapter: '+esc(e.message)+'</p>'}
};
function insert(){
 const main=document.getElementById('main');
 if(!main||!main.querySelector('h2')||!main.textContent.includes('My textbook')||main.querySelector('#omt-source-epub'))return;
 const section=document.createElement('section');section.id='omt-source-epub';
 section.innerHTML='<small>OPEN TEXTBOOK · VERBATIM SOURCE</small><h3>Open Music Theory, Version 2</h3>'
 +'<p>Native chapter reader for the complete original publisher EPUB: original wording, chapter order, images and included notation. No substitute study lessons.</p>'
 +'<button class="primary" onclick="prOMTOpen()">Open / import publisher EPUB</button>'
 +'<p class="omt-small"><a href="'+PUBLISHER+'" target="_blank" rel="noopener">Get the official text from VIVA Open Publishing</a> · CC BY-SA 4.0 except where noted.</p>';
 const firstSection=main.querySelector('section');if(firstSection)firstSection.insertAdjacentElement('afterend',section);else main.prepend(section);
}
let main=document.getElementById('main');
if(main){new MutationObserver(insert).observe(main,{childList:true});insert()}
})();
