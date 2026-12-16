/* The Practice Room: verbatim private-source reader.
 * No substitute teaching text. Source paragraphs originate only from the FB2 the user imports.
 * Damaged OCR is not silently reconstructed. Copyrighted book text stays in IndexedDB on device. */
(function(){
'use strict';
const style=document.createElement('style');
style.textContent='.pr-source-shell{max-width:850px;margin:10px auto 32px}.pr-source-notice{border-left:5px solid #8d7650;background:#e9dcbe;padding:14px 18px;border-radius:8px;margin:14px 0;line-height:1.5}.pr-source-quote{border-left:4px solid #87977d;padding:12px 20px;margin:14px 0;background:#ffffff21;font:1.06rem/1.72 Georgia,serif;overflow-wrap:anywhere}.pr-source-quote p{margin:0 0 1.15em;white-space:pre-wrap}.pr-source-title{font-family:Georgia,serif}.pr-source-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}.pr-source-controls button{min-height:44px}.pr-source-shell select{width:100%;max-width:100%}.pr-source-meta{color:#485b48;font-size:.9rem}.pr-source-quote p.score-fragment{font-family:ui-monospace,SFMono-Regular,monospace;font-size:.9rem;letter-spacing:.03em}';
document.head.append(style);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let units=[],title='',filename='',current=0;
function parseSource(raw){
 const doc=new DOMParser().parseFromString(raw,'application/xml');
 if(doc.querySelector('parsererror'))throw Error('This FB2 file could not be read as XML.');
 const bookTitle=doc.getElementsByTagNameNS('*','book-title')[0]?.textContent.trim()||'Imported music-theory book';
 const body=Array.from(doc.getElementsByTagNameNS('*','body'))[0];
 if(!body)throw Error('No book text was found.');
 // Preserve every paragraph's exact extracted wording, including malformed OCR and score glyphs.
 const paragraphs=Array.from(body.getElementsByTagNameNS('*','p')).map(p=>p.textContent||'');
 let currentUnit={label:'Front matter and contents',number:null,paragraphs:[]},sections=[currentUnit];
 for(const p of paragraphs){
  const trimmed=p.trim();
  const m=trimmed.match(/^Lesson\s*(\d{2})\s*[.\s:]+\s*(.{2,72})$/i);
  if(m&&trimmed.length<95&&!/\.{3,}/.test(trimmed)&&+m[1]>=37&&+m[1]<=64){
   if(currentUnit.number!==+m[1]){
    currentUnit={label:'Lesson '+m[1]+' · '+m[2].trim(),number:+m[1],paragraphs:[]};
    sections.push(currentUnit);
   }
  }
  currentUnit.paragraphs.push(p);
 }
 return {title:bookTitle,sections:sections.filter(s=>s.paragraphs.some(p=>p.trim().length))};
}
function quote(p){
 let safe=esc(p);
 let notational=/^[\s&b#nœw0-9.\-\/]+$/i.test(p.trim())&&p.trim().length<80;
 return '<p'+(notational?' class="score-fragment"':'')+'>'+safe+'</p>';
}
function draw(i){
 if(!units.length)return;
 current=Math.max(0,Math.min(units.length-1,Number(i)||0));
 let u=units[current],target=document.getElementById('reader');
 if(!target)return;
 target.innerHTML='<div class="pr-source-shell">'
  +'<small>THE PRACTICE ROOM · PRIVATE SOURCE TEXT</small>'
  +'<h2 class="pr-source-title">'+esc(title)+'</h2>'
  +'<p class="pr-source-meta">Imported from '+esc(filename)+' · Exact wording as extracted from your FB2 file, with no invented explanation or exercises.</p>'
  +'<div class="pr-source-notice"><strong>Important source limitation:</strong> This FB2 contains damaged OCR: joined words, missing spaces and musical-notation fragments. The app cannot faithfully reconstruct the original printed music from those fragments. This reader preserves what the file actually contains rather than inventing repairs. For a readable faithful edition, import a properly formatted PDF/EPUB instead.</div>'
  +'<label>Choose original section <select id="pr-source-select" onchange="prTheoryShowSource(+this.value)">'+units.map((section,k)=>'<option value="'+k+'"'+(current===k?' selected':'')+'>'+esc(section.label)+'</option>').join('')+'</select></label>'
  +'<h3>'+esc(u.label)+'</h3>'
  +'<div class="pr-source-meta">Quoted extracted source · '+u.paragraphs.length+' source paragraphs · section '+(current+1)+' of '+units.length+'</div>'
  +'<blockquote class="pr-source-quote">'+u.paragraphs.map(quote).join('')+'</blockquote>'
  +'<div class="pr-source-controls"><button onclick="prTheoryShowSource('+(current-1)+')"'+(current===0?' disabled':'')+'>Previous section</button><button onclick="prTheoryShowSource('+(current+1)+')"'+(current===units.length-1?' disabled':'')+'>Next section</button></div>'
  +'<p class="pr-source-meta">A source passage is not necessarily a complete musical illustration. Figures unavailable in the uploaded file are not reproduced here.</p>'
  +'</div>';
 target.scrollIntoView({block:'start',behavior:'smooth'});
}
window.prTheoryShowSource=draw;
window.prTheorySource=async function(){
 window.go('Textbook');const target=document.getElementById('reader');if(!target)return;
 const all=await window.files();
 const x=all.find(f=>/\.fb2$/i.test(f.name));
 if(!x){
  target.innerHTML='<section><h3>Read your original book text</h3><p>Choose the source FB2 from Apple Files. It will remain private on this iPad.</p><input type="file" accept=".fb2" onchange="prTheoryImport(this.files[0])"></section>';
  target.scrollIntoView({block:'start'});
  return;
 }
 try{
  const parsed=parseSource(await x.blob.text());units=parsed.sections;title=parsed.title;filename=x.name;draw(Math.min(current,units.length-1));
 }catch(e){target.innerHTML='<section><h3>Cannot read source</h3><p>'+esc(e.message)+'</p></section>'}
};
window.prTheoryImport=async function(f){if(!f)return;await window.importFiles([f]);await window.prTheorySource()};
window.prTheoryGuide=window.prTheorySource; // Old buttons lead to source, NEVER to a substitute companion.
window.openBook=window.prTheorySource;
function insert(){
 const main=document.getElementById('main');
 if(!main||!main.querySelector('h2')||!main.textContent.includes('My textbook')||main.querySelector('#pr-native-theory'))return;
 const area=document.createElement('section');area.id='pr-native-theory';
 area.innerHTML='<small>PRIVATE BOOK · SOURCE-FIRST READER</small><h3>Music Theory · Original Source</h3><p>Read the actual extracted passages from your imported book, chapter by chapter. No rewritten study companion.</p><button class="primary" onclick="prTheorySource()">Read original source text</button><p class="pr-source-meta">The source contains OCR errors and damaged notation; a better source file is needed for reliable reproduction of the printed book.</p>';
 const after=main.querySelector('section:nth-of-type(2)');
 if(after)after.insertAdjacentElement('afterend',area);else main.prepend(area);
}
let root=document.getElementById('main');
if(root){new MutationObserver(insert).observe(root,{childList:true});insert()}
})();
