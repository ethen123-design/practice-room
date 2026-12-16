/* Pentatonic Lab — calculated fretboard reference and private original book studies. */
(function(){
'use strict';
const H=window.PRMusic;if(!H)return;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=s=>E(H.pretty(s)),el=id=>document.getElementById(id);
const modes={minorPent:'Minor pentatonic',majorPent:'Major pentatonic',blues:'Minor blues scale',mixolydian:'Mixolydian',combined:'Major + minor pentatonic'};
const tabs=[['scale','Scale Explorer'],['exercises','Scale Exercises'],['campbell','Beyond Pentatonic'],['blues','Blues Changes'],['turnaround','Turnarounds'],['licks','Lick Library'],['tracks','Backing Tracks']];
const defaults={root:'Ab',tuning:'eb',scale:'minorPent',position:'all',labels:'interval',tab:'scale',bar:0,quick:false,turn:true,tempo:90,loop:'all',trackTempo:90,match:'shape',lickFilter:'key'};
function p(){state.prPent??={};for(const [k,v] of Object.entries(defaults))if(state.prPent[k]===undefined)state.prPent[k]=v;return state.prPent}
function call(fn,...args){return fn+'('+args.map(v=>typeof v==='number'?v:'&quot;'+E(v)+'&quot;').join(',')+')'}
function btn(t,fn,on=false){return '<button type="button" class="'+(on?'primary':'')+'" onclick="'+fn+'">'+E(t)+'</button>'}
function opts(a,v){return a.map(([k,n])=>'<option value="'+E(k)+'"'+(String(k)===String(v)?' selected':'')+'>'+E(n)+'</option>').join('')}
function sel(label,k,a,v){return '<label>'+E(label)+'<select onchange="prPentSet(&quot;'+k+'&quot;,this.value)">'+opts(a,v)+'</select></label>'}
const st=document.createElement('style');
st.textContent='.prpt-tabs,.prpt-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.prpt-tabs button,.prpt-actions button{min-height:44px}.prpt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}.prpt-grid label{display:block}.prpt-grid select,.prpt-grid input{display:block;width:100%;min-height:44px}.prpt-map{overflow:auto;border:1px solid #a79b80;background:#f6edd8;border-radius:10px;padding:8px;margin:10px 0}.prpt-map svg{display:block;width:100%;min-width:600px;height:auto}.prpt-muted{font-size:.9rem;line-height:1.45;opacity:.85}.prpt-bars{display:grid;grid-template-columns:repeat(4,minmax(55px,1fr));gap:8px}.prpt-bars button{min-height:65px;white-space:normal;padding:8px}.prpt-bars small,.prpt-bars strong{display:block}.prpt-note{background:#eee0c4;border-left:4px solid #87977d;padding:12px;margin:12px 0}.prpt-lick{border:1px solid #a79b80;border-radius:9px;padding:12px;margin:8px 0}.prpt-lick button{margin-top:6px}.prpt-chips{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0}.prpt-chips>span{border:1px solid #a79b80;background:#f5ead4;border-radius:7px;padding:9px}.prpt-track audio{width:100%}.prpt-beat{font-weight:bold;font-variant-numeric:tabular-nums}.prpt-legend{font-size:.9rem;display:flex;gap:15px;flex-wrap:wrap}';
document.head.appendChild(st);
// Each shape is an exact two-note-per-string pentatonic box, low E to high E,
// anchored on the minor pentatonic tonic on string 6. Major shapes are
// the same five boxes of the relative minor, with major tonic relabelled.
const boxes=[
 [[0,3],[0,2],[0,2],[0,2],[0,3],[0,3]],
 [[3,5],[2,5],[2,5],[2,4],[3,5],[3,5]],
 [[5,7],[5,7],[5,7],[4,7],[5,8],[5,7]],
 [[7,10],[7,10],[7,9],[7,9],[8,10],[7,10]],
 [[10,12],[10,12],[9,12],[9,12],[10,12],[10,12]]
];
function opens(tune){return [4,9,2,7,11,4].map(n=>H.mod(n+(tune==='eb'?-1:0)))}
function box(root,mode,tune,pos){
 const minorRoot=H.mod(H.pc(root)+(mode==='majorPent'?9:0)),o=opens(tune);
 const pattern=boxes[pos-1];let anchor=H.mod(minorRoot-o[0]);
 const low=Math.min(...pattern.flat()),high=Math.max(...pattern.flat());
 while(anchor+high>22&&anchor+low>=12)anchor-=12;
 const frets=pattern.map(a=>a.map(n=>anchor+n));
 return {frets,min:Math.min(...frets.flat()),max:Math.max(...frets.flat())};
}
function board(root,mode,tune,pos,labels,target=null){
 const o=opens(tune),formula=H.formulas[mode],base=mode==='majorPent'?H.formulas.majorPent:H.formulas.minorPent;
 const b=pos==='all'?null:box(root,mode,tune,Number(pos));
 const lo=b?b.min:0,hi=b?b.max:22,count=hi-lo+1,L=43,step=b?Math.min(105,560/count):43,W=L+step*count+18;
 const deg=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];const r=H.pc(root);
 let svg='<svg viewBox="0 0 '+W+' 224" style="min-width:'+(b?600:W)+'px" aria-label="Guitar fretboard, highest string at top"><rect x="'+L+'" y="24" width="'+step*count+'" height="166" rx="4" fill="#c7ab7d"/>';
 for(let f=0;f<=count;f++)svg+='<line x1="'+(L+f*step)+'" x2="'+(L+f*step)+'" y1="24" y2="190" stroke="#82725b" stroke-width="'+(lo===0&&f===1?3:1)+'"/>';
 for(let f=lo;f<=hi;f++)svg+='<text x="'+(L+(f-lo+.5)*step)+'" y="212" text-anchor="middle" fill="#30352f" font-size="12">'+f+'</text>';
 for(let s=0;s<6;s++){
  const j=5-s,y=38+s*28;svg+='<text x="18" y="'+y+'" text-anchor="middle" dominant-baseline="central" fill="#30352f" font-size="12">'+D(H.names[o[j]])+'</text><line x1="'+L+'" x2="'+(L+step*count)+'" y1="'+y+'" y2="'+y+'" stroke="#625746" stroke-width="'+(.8+s*.25)+'"/>';
  for(let f=lo;f<=hi;f++){
   const pitch=H.mod(o[j]+f),n=H.mod(pitch-r),inBox=!b||b.frets[j].includes(f),selected=formula.includes(n),isTarget=!!target&&target.includes(pitch);
   if(!selected&&!isTarget)continue;
   if(b&&!inBox&&base.includes(n)&&!isTarget)continue;
   const x=L+(f-lo+.5)*step,fill=isTarget?'#9b6739':n===0?'#527d96':!base.includes(n)?'#b7864d':'#768c6e';
   svg+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="'+fill+'" stroke="'+(isTarget?'#3f3027':'#f8f0da')+'" stroke-width="'+(isTarget?2:1.2)+'"/><text x="'+x+'" y="'+y+'" fill="white" font-size="10" font-weight="bold" dominant-baseline="central" text-anchor="middle">'+D(labels==='notes'?H.names[pitch]:deg[n])+'</text>';
  }
 }
 return '<div class="prpt-map">'+svg+'</svg></div><div class="prpt-legend"><span>Blue: tonic</span><span>Green: pentatonic tones</span><span>Amber: '+(target?'chord-tone targets / added notes':'added scale tones')+'</span></div>';
}
function controls(){const v=p();return '<div class="prpt-grid">'+sel('Sounding key','root',H.names.map(n=>[n,H.pretty(n)]),v.root)+sel('Tuning','tuning',[['eb','E♭ standard'],['standard','E standard']],v.tuning)+sel('Scale / overlay','scale',Object.entries(modes),v.scale)+sel('Position','position',[['all','Full neck · frets 0–22'],...[1,2,3,4,5].map(n=>[String(n),'Position '+n])],v.position)+sel('Note labels','labels',[['interval','Intervals'],['notes','Note names']],v.labels)+'</div>'}
function scalePage(){const v=p(),r=H.pc(v.root),shape=H.names[H.mod(r+(v.tuning==='eb'?1:0))];return '<section><h3>'+D(v.root)+' · '+E(modes[v.scale])+'</h3>'+controls()+'<p class="prpt-muted">Standard-tuning shape key: '+D(shape)+'. '+(v.scale==='majorPent'?'The five boxes use the relative-minor shape order, with the major tonic highlighted.':'Positions follow the minor-pentatonic box order. Added notes are overlays, not alternative fingerings.')+'</p><div class="prpt-chips">'+H.formulas[v.scale].map(n=>'<span>'+D(H.names[H.mod(r+n)])+'</span>').join('')+'</div>'+board(v.root,v.scale,v.tuning,v.position,v.labels)+'<div class="prpt-actions">'+btn('Previous position',call('prPentMove',-1))+btn('Next position',call('prPentMove',1))+btn('Find original studies',call('prStudyFromKey',v.root,v.tuning))+btn('Explore tonic chord',call('prChordFromWheel',v.root+(v.scale==='minorPent'||v.scale==='blues'?'m':v.scale==='mixolydian'?'7':''),v.tuning))+'</div></section>'}
function sourceLink(title,detail,pageNo){return '<div class="prpt-lick"><strong>'+E(title)+'</strong><p class="prpt-muted">'+E(detail)+'</p>'+btn('Open original source',call('prBookGoto','campbell','study-'+pageNo))+'</div>'}
function exercises(){return '<section><h3>Original scale and technique studies</h3><p class="prpt-muted">Use the calculated map to locate notes; learn the actual musical examples from the authors. Original fret numbers are never silently transposed.</p>'+sourceLink('Blues scale and original solo','Campbell · Chapter 4 · printed page 21',22)+sourceLink('Major/minor pentatonic connection','Campbell · Chapter 5 · printed page 30',31)+sourceLink('Chord-change exercises','Campbell · Chapter 6 · printed page 47',48)+sourceLink('Arpeggios and chromatic enclosures','Campbell · Chapter 9 · printed page 96',97)+'<div class="prpt-actions">'+btn('Rock Lead — original scale studies',call('prBookFind','rock','Three-Note'))+btn('Pratt — chord and scale fills',call('prBookFind','pratt','pentatonic'))+'</div></section>'}
function turnaround(){return '<section><h3>Original turnaround studies</h3><p>Campbell’s Chapter 8 explores the final four bars of a twelve-bar blues. Open the original chapter or isolate bars 9–12 in the visual trainer.</p>'+sourceLink('Mastering the turnaround','Campbell · Chapter 8 · printed pages 67–95',68)+btn('Browse all turnaround pages',call('prBookFind','campbell','Mastering the turnaround'))+'<div class="prpt-actions">'+btn('Loop bars 9–12',call('prPentTurnLoop'))+'</div></section>'}
function offsets(v){return [0,v.quick?5:0,0,0,5,5,0,0,7,5,0,v.turn?7:0]}
function chordAt(v,i){const pc=H.mod(H.pc(v.root)+offsets(v)[i]);return H.names[pc]+'7'}
function barBoard(){const v=p(),c=chordAt(v,v.bar),tones=H.chordTones(c)||[];return '<h3>'+D(c)+' · bar '+(v.bar+1)+'</h3><div class="prpt-chips">'+tones.map(t=>'<span>'+D(t.degree)+' · '+D(t.name)+'</span>').join('')+'</div>'+board(v.root,v.scale,v.tuning,v.position,v.labels,tones.map(t=>t.pc))}
function blues(){const v=p();return '<section><h3>12-bar blues trainer</h3>'+controls()+'<div class="prpt-actions"><label><input type="checkbox" '+(v.quick?'checked':'')+' onchange="prPentSet(&quot;quick&quot;,this.checked)"> Quick IV in bar 2</label><label><input type="checkbox" '+(v.turn?'checked':'')+' onchange="prPentSet(&quot;turn&quot;,this.checked)"> V7 in bar 12</label></div><div class="prpt-bars" id="prpt-bars">'+offsets(v).map((o,i)=>'<button id="prpt-bar-'+i+'" class="'+(v.bar===i?'primary':'')+'" onclick="'+call('prPentBar',i)+'"><small>Bar '+(i+1)+'</small><strong>'+D(chordAt(v,i))+'</strong><small>'+({0:'I7',5:'IV7',7:'V7'}[o])+'</small></button>').join('')+'</div><div class="prpt-grid"><label>Tempo (quarter-note BPM)<input type="number" min="30" max="240" value="'+v.tempo+'" onchange="prPentSet(&quot;tempo&quot;,this.value)"></label>'+sel('Loop region','loop',[['all','All 12 bars'],['change','Bars 3–6 · I–IV'],['turn','Bars 9–12 · turnaround']],v.loop)+'</div><div class="prpt-actions">'+btn('Start visual loop',call('prPentStart'))+btn('Stop',call('prPentStop'))+btn('Previous bar',call('prPentBar',(v.bar+11)%12))+btn('Next bar',call('prPentBar',(v.bar+1)%12))+'<span id="prpt-beat" class="prpt-beat">Beat 1 / 4</span></div><p class="prpt-muted">Silent 4/4 bar timer. Use imported backing audio or your metronome separately. Amber outlines show current chord tones, including pitches outside the selected scale.</p><div id="prpt-bar-map">'+barBoard()+'</div><div class="prpt-actions">'+btn('Explore current chord',call('prPentChord'))+btn('Save blues progression to Studio',call('prPentSaveBlues'))+'</div></section>'}
let timer=null,origin=0,lastBar=-1;
function region(v){return v.loop==='turn'?[8,11]:v.loop==='change'?[2,5]:[0,11]}
function paintBar(i,beat){const v=p();v.bar=i;for(let n=0;n<12;n++)el('prpt-bar-'+n)?.classList.toggle('primary',n===i);if(el('prpt-beat'))el('prpt-beat').textContent='Beat '+beat+' / 4';if(lastBar!==i&&el('prpt-bar-map')){el('prpt-bar-map').innerHTML=barBoard();lastBar=i}}
window.prPentStop=function(){if(timer!==null)clearInterval(timer);timer=null;save()};
window.prPentStart=function(){window.prPentStop();const v=p(),[a,b]=region(v);origin=performance.now();lastBar=-1;const tick=()=>{if(page!=='Pentatonic'||p().tab!=='blues'||!el('prpt-bars')){window.prPentStop();return}const t=Math.floor((performance.now()-origin)*v.tempo/60000),i=a+Math.floor(t/4)%(b-a+1);paintBar(i,t%4+1)};tick();timer=setInterval(tick,35)};
window.prPentBar=function(i){window.prPentStop();lastBar=-1;paintBar(i,1);save()};
window.prPentChord=function(){const v=p();window.prChordFromWheel(chordAt(v,v.bar),v.tuning)};
window.prPentTurnLoop=function(){p().loop='turn';p().bar=8;window.prPentSet('tab','blues')};
window.prPentSaveBlues=function(){const v=p();state.notes??=[];state.notes.unshift([new Date().toLocaleString(),H.pretty(v.root)+' 12-bar blues (sounding)\n'+offsets(v).map((_,i)=>H.pretty(chordAt(v,i))).join(' | ')]);save();alert('Blues progression saved to Studio.')};
function licks(){const v=p();const f=v.lickFilter||'key';return '<section><h3>Cross-library Study Finder</h3>'+controls()+'<div class="prpt-grid">'+sel('Match key','match',[['shape','Match sounding key in my tuning'],['original','Match original printed key']],v.match)+sel('Search mode','lickFilter',[['key','Exact indexed key'],['scale','Exact key and scale'],['chord','Exact indexed chord shape'],['topic','Topic / title across all books']],f)+sel('Book','book',[['all','All installed books'],['neo','Neo-Soul'],['lead','Lead Licks'],['country','Country'],['fusion','Fusion'],['hybrid','Hybrid Picking'],['rock','Rock Lead'],['pratt','Rhythm & Lead'],['agresta','Rock Progressions'],['campbell','Beyond Pentatonic'],['fleser','Chord Wheel']],v.book||'all')+'<label>Topic filter<input value="'+E(v.query||'')+'" placeholder="e.g. turnaround, minor, hybrid picking" onchange="prPentSet(&quot;query&quot;,this.value)"></label>'+(f==='chord'?'<label>Sounding chord<input value="'+E(v.chord||v.root)+'" onchange="prPentSet(&quot;chord&quot;,this.value)"></label>':'')+'</div><label><input type="checkbox" '+(v.personal?'checked':'')+' onchange="prPentSet(&quot;personal&quot;,this.checked)"> Include my personal tags</label><p class="prpt-muted">Exact matches use explicitly indexed source metadata; chord shapes are not treated as a complete musical key. Topic search includes unclassified studies. Personal classifications are identified separately. Original TAB is never silently transposed.</p><div id="prpt-lick-results">Checking installed libraries…</div></section>'}
function matchStudy(x,v){
 const shift=v.match==='shape'&&v.tuning==='eb'?1:0,mode=v.lickFilter||'key',wanted=H.mod(H.pc(v.root)+shift),query=(v.query||'').toLowerCase().trim(),t=v.personal?x.personal||{}:{};
 if(v.book&&v.book!=='all'&&x.book!==v.book)return null;
 if(query&&![x.title,x.chapter,x.detail,x.genre,x.bookLabel,t.note].join(' ').toLowerCase().includes(query))return null;
 function same(a,b){try{return H.pc(a)===H.pc(b)}catch{return false}}
 if(mode==='topic')return 'Topic/title match';
 if(mode==='chord'){
  try{const c=H.parseChord(v.chord||v.root);const target=H.mod(c.pc+shift);
   const matches=a=>{try{const d=H.parseChord(a);return d.pc===target&&d.quality===c.quality&&(!c.bass&&!d.bass||c.bass&&d.bass&&H.pc(d.bass)===H.mod(H.pc(c.bass)+shift))}catch{return false}};
   if(matches(x.chord))return 'Indexed original chord shape';
   if(matches(t.chord))return 'Personal chord tag';
   return null;
  }catch{return null}
 }
 const sourceKey=same(x.key,H.names[wanted]),userKey=same(t.key,H.names[wanted]);
 if(mode==='scale'){
  if(sourceKey&&x.scaleTags?.includes(v.scale))return 'Indexed key and scale';
  if((sourceKey||userKey)&&(x.scaleTags?.includes(v.scale)||t.scale===v.scale))return 'Includes personal tag';
  return null;
 }
 if(sourceKey)return x.evidence||'Indexed original key';
 if(userKey)return 'Personal key tag';return null
}
async function loadLicks(){const target=el('prpt-lick-results');if(!target)return;const v={...p()};
 try{
 const list=await window.prBooksIndex();if(!target.isConnected)return;
 const hits=list.map(x=>({x,reason:matchStudy(x,v)})).filter(a=>a.reason);
 target.innerHTML='<p>'+hits.length+' matching studies across installed books</p>'+hits.slice(0,120).map(({x,reason})=>'<div class="prpt-lick"><strong>'+E(x.bookLabel)+' · '+E(x.title)+'</strong><p class="prpt-muted">'+E(reason)+(x.key?' · Indexed original key '+D(x.key):'')+(x.chord?' · Chord shape '+D(x.chord):'')+' · '+E(x.detail||x.chapter||'')+'</p>'+btn('Open original study',call('prBookGoto',x.book,x.id))+'</div>').join('')+(hits.length>120?'<p>Showing the first 120 matches. Narrow the book or topic filter for more specific results.</p>':'')+(hits.length?'':'<p>No matching installed studies. Try Topic search, check your installed books, or add personal tags to an original example.</p>');
 }catch(e){if(target.isConnected)target.textContent='Could not read installed book indexes: '+e.message}
}
window.PRStudyMatch=matchStudy;
window.prStudyFromChord=function(symbol,tune){try{const c=H.parseChord(symbol),v=p();Object.assign(v,{root:H.names[c.pc],tuning:tune==='standard'?'standard':'eb',tab:'licks',match:'shape',lickFilter:'chord',chord:c.symbol,query:'',book:'all'});save();go('Pentatonic')}catch(e){alert(e.message)}};
window.prStudyFromKey=function(root,tune){try{const v=p();Object.assign(v,{root:H.names[H.pc(root)],tuning:tune==='standard'?'standard':'eb',tab:'licks',match:'shape',lickFilter:'key',query:'',book:'all'});save();go('Pentatonic')}catch(e){alert(e.message)}};
function get(id){return new Promise((resolve,reject)=>{try{const q=db.transaction('bookAssets','readonly').objectStore('bookAssets').get(id);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>reject(q.error)}catch(e){reject(e)}})}
function put(r){return new Promise((resolve,reject)=>{try{const tx=db.transaction('bookAssets','readwrite');tx.objectStore('bookAssets').put(r);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Import interrupted'))}catch(e){reject(e)}})}
function trackId(){const v=p();return 'pent-track:'+H.pc(v.root)+':'+v.trackTempo}
let audioUrl=null;
function releaseAudio(){if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}}
function tracks(){const v=p();return '<section class="prpt-track"><h3>Backing tracks</h3><div class="prpt-grid">'+sel('Recording’s sounding key','root',H.names.map(n=>[n,H.pretty(n)]),v.root)+'<label>Original recorded tempo (BPM)<input type="number" min="30" max="240" value="'+v.trackTempo+'" onchange="prPentSet(&quot;trackTempo&quot;,this.value)"></label></div><p class="prpt-muted">Attach a matching original audio file for this key and tempo. The selected key labels the recording; no pitch shift is applied. Audio remains on this device.</p><input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" onchange="prPentImportTrack(this.files[0])"><div id="prpt-track-player">Checking saved audio…</div><p><a href="https://www.guitarvivo.com/BPBG" target="_blank" rel="noopener">Campbell’s original publisher media</a></p></section>'}
async function loadTrack(){const target=el('prpt-track-player');if(!target)return;const id=trackId();releaseAudio();try{const rec=await get(id);if(!target.isConnected||id!==trackId())return;if(!rec?.blob){target.textContent='No audio attached for this key and tempo.';return}audioUrl=URL.createObjectURL(rec.blob);target.innerHTML='<p>'+E(rec.name)+'</p><audio id="prpt-audio" controls playsinline src="'+audioUrl+'"></audio><div class="prpt-actions"><label>Speed <select onchange="prPentSpeed(this.value)">'+opts([['0.5','50%'],['0.75','75%'],['1','100%'],['1.25','125%']],'1')+'</select></label><label><input type="checkbox" onchange="document.getElementById(&quot;prpt-audio&quot;).loop=this.checked"> Loop</label></div>'}catch(e){target.textContent='Unable to load track: '+e.message}}
window.prPentSpeed=function(s){const a=el('prpt-audio');if(a){a.preservesPitch=true;a.webkitPreservesPitch=true;a.playbackRate=Number(s)}};
window.prPentImportTrack=async function(file){if(!file)return;const id=trackId();try{if(file.size>150*1024*1024||(!file.type.startsWith('audio/')&&!/\.(mp3|m4a|wav|ogg)$/i.test(file.name)))throw Error('Choose an individual audio file under 150 MB.');await put({id,blob:file,name:file.name});if(page==='Pentatonic'&&p().tab==='tracks')loadTrack()}catch(e){alert('Audio import failed: '+e.message)}};
function refresh(){save();if(page==='Pentatonic')window.prPentRender(el('main'))}
window.prPentSet=function(k,val){const v=p();if(k==='root'&&H.names.includes(val))v.root=val;else if(k==='scale'&&Object.hasOwn(modes,val))v.scale=val;else if(k==='tab'&&tabs.some(x=>x[0]===val))v.tab=val;else if(k==='tuning'&&['eb','standard'].includes(val))v.tuning=val;else if(k==='position'&&['all','1','2','3','4','5'].includes(String(val)))v.position=String(val);else if(k==='labels'&&['interval','notes'].includes(val))v.labels=val;else if(['quick','turn'].includes(k))v[k]=!!val;else if(['tempo','trackTempo'].includes(k))v[k]=Math.max(30,Math.min(240,Math.round(Number(val)||90)));else if(k==='loop'&&['all','change','turn'].includes(val))v.loop=val;else if(k==='match'&&['shape','original'].includes(val))v.match=val;else if(k==='lickFilter'&&['key','scale','chord','topic'].includes(val))v.lickFilter=val;else if(k==='book'&&['all','neo','lead','country','fusion','hybrid','rock','pratt','agresta','campbell','fleser'].includes(val))v.book=val;else if(k==='query')v.query=String(val).slice(0,200);else if(k==='chord'){try{v.chord=H.parseChord(val).symbol}catch(e){alert(e.message);return}}else if(k==='personal')v.personal=!!val;else return;window.prPentStop();refresh()};
window.prPentMove=function(d){const v=p();v.position=String(((v.position==='all'?(d>0?0:1):Number(v.position))+d-1+5)%5+1);refresh()};
window.prPentFromChord=function(symbol,tune){try{const c=H.parseChord(symbol),v=p();v.root=H.names[c.pc];v.tuning=tune==='standard'?'standard':'eb';const tones=H.chordFormulas[c.quality];const choices=['minorPent','majorPent','mixolydian','combined','blues'];const preferred=c.quality.startsWith('m')&&!c.quality.startsWith('maj')?'minorPent':c.quality==='7'||c.quality==='9'||c.quality==='13'?'mixolydian':'majorPent';v.scale=tones&&tones.every(n=>H.formulas[preferred].includes(n))?preferred:choices.find(k=>tones&&tones.every(n=>H.formulas[k].includes(n)))||preferred;v.tab='scale';v.position='all';save();go('Pentatonic')}catch(e){alert(e.message)}};
window.prPentRender=function(target){const v=p();releaseAudio();target.innerHTML='<h2>Pentatonic Lab</h2><p class="prpt-muted">Practical fretboard maps, blues changes and original musical studies.</p><div class="prpt-tabs">'+tabs.map(([k,t])=>btn(t,call('prPentSet','tab',k),v.tab===k)).join('')+'</div>'+(v.tab==='campbell'?'<div id="prb-pentatonic"></div>':({scale:scalePage,exercises,blues,turnaround,licks,tracks}[v.tab]||scalePage)());if(v.tab==='campbell')window.prBookOpen('campbell',false);if(v.tab==='licks')loadLicks();if(v.tab==='tracks')loadTrack()};
window.PRPentBox=box;window.PRPentOffsets=offsets;
})();