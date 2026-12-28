// My Material. Only neutral weekly prompts travel in weekly.json.
// The device pack never enters the main database, prState or its exports.
(() => {
'use strict';
const days=['Mon','Tue','Wed','Thu','Fri','Sat'];
const planKey='pr-material-plan-v1';
const text=v=>typeof v==='string' && v.trim().length>0;
const validPlan=rows=>Array.isArray(rows)&&rows.length===6&&new Set(rows.map(x=>x?.slot)).size===6&&
  rows.every(x=>x&&Number.isInteger(x.slot)&&x.slot>=1&&x.slot<=8&&[x.focus,x.drill,x.check].every(v=>text(v)&&v.length<=800));
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
let plan=read(planKey);
if(!validPlan(plan?.rows))plan=null;
// Called by weeklyAccept only after its manual, pause and week guards.
window.prMaterialPlan=data=>{
  if(!validPlan(data.myMaterial))return;
  const next={week:data.weekOf,rows:data.myMaterial.map(({slot,focus,drill,check})=>({slot,focus,drill,check}))};
  if(JSON.stringify(next)===JSON.stringify(plan))return;
  plan=next;
  write(planKey,next);
  const panel=document.querySelector('pr-material');
  if(panel)queueMicrotask(()=>{if(panel.isConnected)panel.sync()});
};
function isPack(v){
  if(v?.format!=='practice-room-material-1'||!Array.isArray(v.cards)||v.cards.length!==8||
    !Array.isArray(v.recordings)||v.recordings.length!==8)return false;
  return v.cards.every((c,i)=>{
    const sounds=v.recordings[i];
    return c?.slot===i+1&&['tag','name','source','ear','note','pattern','pass','headline','back'].every(k=>text(c[k]))&&
      Number.isFinite(c.bpm)&&c.bpm>=40&&c.bpm<=240&&[0,1,2].includes(c.start)&&
      Array.isArray(c.bars)&&c.bars.length>0&&c.bars.length<=16&&c.bars.every(t=>text(t)&&t.split('|').length===4)&&
      Array.isArray(c.cue)&&c.cue.length===c.bars.length&&c.cue.every(text)&&
      Array.isArray(c.steps)&&c.steps.length===3&&c.steps.every(r=>Array.isArray(r)&&r.length===2&&r.every(text))&&
      Array.isArray(sounds)&&sounds.length===(i===3?1:4)&&sounds.every(s=>text(s)&&s.startsWith('UklGR')&&s.length>100);
  });
}
function packStore(value){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('PracticeRoom-MyMaterial',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('packs');
    request.onerror=request.onblocked=()=>reject(new Error('Device storage unavailable'));
    request.onsuccess=()=>{
      const db=request.result;
      try{
        const tx=db.transaction('packs',value?'readwrite':'readonly');
        const store=tx.objectStore('packs');
        const op=value?store.put(value,'songs'):store.get('songs');
        tx.oncomplete=()=>{db.close();resolve(op.result)};
        tx.onabort=()=>{db.close();reject(tx.error)};
      }catch(e){db.close();reject(e)}
    };
  });
}
const view=`<style>
*{box-sizing:border-box}:host{margin:0;background:#f6f2e8;color:#1c2d27;--g:#153d34;--accent:#a73b1e;--line:#cecbbb;--lime:#e9eaa6;font:16px/1.46 Arial,Helvetica,sans-serif}
.room{width:min(1120px,100%);margin:auto;padding:24px 32px 48px}
button,select{font:inherit;color:inherit;cursor:pointer;border:none;background:transparent;touch-action:manipulation}button:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #3fa4b9;outline-offset:3px}button{padding:0}nav button:hover,.mark:hover{background:#e8e4d6}h1,h2,p,h3{margin:0}h1,h2{font-family:Georgia,serif;font-weight:400;letter-spacing:-.043em;line-height:1.06}
.micro,small,.kicker{font:700 12px/1.4 'Courier New',monospace;letter-spacing:.07em;text-transform:uppercase}.flex,header,.footline,.marks{display:flex;align-items:center;justify-content:space-between;gap:12px}header{border-top:5px solid var(--g);padding:13px 0 15px;border-bottom:1px solid var(--line);color:var(--g)}.logo{display:flex;gap:9px;align-items:center}.logo svg{width:34px;height:20px}.intro{margin:22px 0 24px;display:flex;align-items:center;justify-content:space-between;gap:22px}.intro p{max-width:370px;font-size:15px}.intro h1{font-size:clamp(44px,5vw,66px)}em{color:var(--accent)}.wrap{display:grid;grid-template-columns:233px 1fr;gap:28px}.aside{border-top:2px solid var(--g);padding-top:12px}.aside>div{margin-bottom:10px}.aside small{font-size:11px}.aside p{margin:16px 0;font-size:14px;color:#48584e}nav button{display:block;text-align:left;width:100%;border-top:1px solid var(--line);padding:13px 10px;border-left:4px solid transparent}nav button:last-child{border-bottom:1px solid var(--line)}nav button.active{border-left:4px solid var(--accent);background:#e9e5d7}nav b{display:block;font-size:16px;line-height:1.5}nav span{font-size:13px;color:#545d54}nav small{color:var(--accent)}.finished b:after{content:' ✓';color:#237052}.aside summary,summary{cursor:pointer;font-weight:bold}.aside details{font-size:14px;line-height:1.45;padding:12px 0;border-top:1px solid var(--line)}
main{min-width:0}article{padding:22px 24px;border-radius:10px;background:var(--g);color:#fffdf2;box-shadow:0 4px 0 #d5d1c0}article .micro{color:var(--lime)}.head h2{font-size:clamp(36px,4vw,51px);margin:7px 0 3px}.head p{font-size:17px}.listen{display:flex;gap:14px;align-items:center;padding:15px 0;margin:14px 0;border-block:1px solid #527064}.listen p{font-size:14px;color:#f4f2e6;flex:1}.listen button{border-radius:6px;border:1px solid #a2b2a3;padding:8px 14px;font-weight:700;font-size:14px;min-width:130px;line-height:1.25}.listen button small{display:block;font-size:11px;margin-top:4px}.listen button:hover,.listen button.playing{background:#395a4e}
.settings{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:13px}.options{display:flex;gap:8px;align-items:center;flex-wrap:wrap}select{border:1px solid #80978b;background:var(--g);border-radius:5px;padding:7px 3px;font-size:14px;line-height:1.4;color:white}#bpm{min-width:72px;text-align:right}.controls{display:flex;align-items:center;gap:16px}#play{background:var(--lime);color:#14362e;padding:12px 19px;font-weight:700;border-radius:6px;min-width:151px;white-space:nowrap}#play:hover{filter:brightness(1.08)}#play.stop{background:#ffceab}.meter{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;flex:1} .meter>div{font-size:15px;padding:8px 2px;background:#2b5148;border-radius:4px;color:#f9f7ea;font-weight:bold;text-align:center}.meter>div.on{background:var(--lime);color:var(--g)}.cue{font:700 14px/1.4 'Courier New',monospace;color:var(--lime);padding-top:11px;min-height:32px}#backing{font-size:13px;margin-top:6px;color:#d1ddd4}
.score{margin:23px 0}.score .micro,.study>.micro{color:var(--accent)}.score>p{margin:7px 0 13px;font-size:15px}.sheet{display:grid;grid-template-columns:1.8fr repeat(4,1fr);align-items:stretch;font-size:14px;text-align:center;border-bottom:1px solid var(--line);overflow:hidden}.sheet>div{padding:7px 1px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:center;min-width:0;line-height:1.3}.sheet .first{justify-content:flex-start;gap:7px;padding-right:5px;font-weight:bold;text-align:left}.sheet .first span{color:var(--accent);font:700 12px 'Courier New',monospace}.sheet .label{font-weight:bold;background:#e4e2d5}.sheet .label.first{padding-left:5px}.sheet .quiet{color:#65685e;font-style:italic}.sheet .here{background:#e1e7d6}.sheet .beat{background:#215544;color:white;font-weight:bold}.key{font-size:13px;margin-top:8px;color:#535d52}.steps{list-style:none;counter-reset:num;padding:0;margin:7px 0 15px}.steps li{padding:12px 0 10px;border-top:1px solid var(--line);display:grid;grid-template-columns:30px 1fr;gap:6px}.steps li:before{counter-increment:num;content:counter(num,decimal-leading-zero);font:700 15px/1.6 'Courier New';color:var(--accent)}.steps h3{font-size:17px;line-height:1.4;padding-bottom:3px}.goal{background:#e4e8d5;border-top:3px solid #3e6248;padding:16px 18px;margin-bottom:13px}.goal p{margin:6px 0 10px}.mark{padding:9px 13px;background:#fffcf2;border:1px solid #8b9e83;font-size:14px;border-radius:6px;font-weight:700}.mark[aria-pressed=true]{background:var(--g);color:white}.goal span{font-weight:bold;font-size:13px}details.help{font-size:15px;margin:10px 0 20px}details.help p{padding:8px 0}.footline{border-top:1px solid var(--line);font-size:13px;align-items:flex-start;padding-top:14px;color:#616452}footer{margin-top:26px}#next{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
@media(max-width:880px){.room{padding:16px 18px 28px}.intro{display:block;margin:16px 0}.intro p{margin-top:8px;max-width:none}.wrap{display:block}.aside{margin-bottom:12px}.aside>p,.aside>details{display:none}nav{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}nav button,nav button:last-child{padding:6px 7px;border:1px solid var(--line);border-left:3px solid var(--line);border-radius:4px}nav b{font-size:14px}nav button.active{border-left-width:3px}.aside>div{margin-bottom:8px}}
@media(max-width:560px){.room{padding:11px 12px 22px}header{gap:3px;padding:10px 0}header .micro{font-size:10px;letter-spacing:.02em}header>span{text-align:right;max-width:145px}.logo svg{display:none}.intro h1{font-size:39px}.intro p{font-size:14px}.aside{padding-top:7px}nav{grid-template-columns:1fr 1fr;gap:4px}nav button{min-height:44px}nav span{display:none}nav b{line-height:1.25;font-size:14px}nav small{font-size:10px}article{padding:16px 13px}.listen{gap:9px;align-items:start;margin:11px 0;padding:11px 0}.listen button{min-width:99px;font-size:13px;padding:9px 4px}.listen button small{font-size:10px;letter-spacing:0}.listen p{font-size:13px}.head p{font-size:15px}.meter{gap:3px}.controls{gap:9px}#play{min-width:121px;padding:12px 8px;font-size:15px}.options{gap:5px}select{font-size:13px;padding:7px 0}.settings{gap:8px}#bpm{text-align:left;min-width:0}.sheet{font-size:12px;grid-template-columns:1.9fr repeat(4,1fr)}.sheet .first{gap:4px;font-size:12px}.sheet .first span{font-size:10px}.footline{display:block}#next{display:block;margin-top:12px}.goal{padding:12px}.score .flex{flex-wrap:wrap;gap:5px}.score .flex small{font-size:11px}.steps p{font-size:15px}}

:host{display:block;color:var(--ink,#30352f);background:transparent;--line:#7776;font:inherit;line-height:1.45;overflow-wrap:anywhere}
[hidden]{display:none!important}.room{padding:0 0 20px}.intro{margin:0 0 12px;align-items:center}.intro h1{font-size:clamp(31px,4vw,44px);font-weight:600;letter-spacing:-.03em}.intro p{font-size:14px}
#bar{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;border-block:1px solid var(--line);padding:10px 0;margin-bottom:18px}
#bar p{flex:1 1 220px;font-size:14px}#bar button,#collection{padding:9px 12px;border:1px solid #7778;border-radius:8px;background:#ffffff35;font-weight:600;font-size:14px}
#bar #load{background:var(--sage);color:#172319}#bar #status:empty{display:none}#status{flex-basis:100%;font-weight:600}
#collection{width:100%;margin-top:12px}#assignment{margin-bottom:14px;scroll-margin-top:160px;background:#ffffff40;border-radius:10px;padding:15px 18px;border-left:4px solid var(--sage)}
#assignment h2{font-weight:600;font-size:26px;letter-spacing:-.015em;margin:6px 0}
#assignment p{font-size:16px}.wrap{gap:20px;grid-template-columns:204px minmax(0,1fr)}nav button.active{background:#ffffff55;border-left-color:var(--accent)}
nav span,.aside p,.key,.footline,.sheet .quiet{color:inherit;opacity:.88}
nav small,#next,.score .micro,.study>.micro,.sheet .first span,.steps li:before{color:var(--ink)}
nav button:hover{color:#23362e}nav .finished b:after{color:var(--ink)}
article{box-shadow:none;padding:18px 20px}.head h2{font-size:clamp(32px,4vw,42px)}.goal,.sheet .label,.sheet .here,.mark{color:#23362e}
.sheet .beat{color:white}.goal{border-radius:5px}.sheet .here span,.sheet .label span{color:inherit}
#more{padding:12px 0;border-top:1px solid var(--line);margin-bottom:14px}#more>p{margin-top:5px}#ref small{white-space:nowrap}.aside{border-color:var(--sage)}
#week{display:block;margin-bottom:5px}.flex,.marks{flex-wrap:wrap}.score{margin:18px 0}.footline{align-items:center}
@media(max-width:880px){.wrap{display:block}.aside nav{grid-template-columns:repeat(3,minmax(0,1fr))}.aside #collection{margin:8px 0 0;padding:6px}.aside{border:none;padding:0}#bar{margin-bottom:12px}.intro h1{font-size:34px}}
@media(max-width:560px){.aside nav{grid-template-columns:repeat(2,minmax(0,1fr))}#assignment{padding:12px;scroll-margin-top:280px}#assignment p{font-size:15px}#bar{gap:7px}#bar p{flex-basis:100%}#bar button{padding:9px}article{padding:14px 12px}.sheet{font-size:12px}.intro h1{font-size:31px}.mark{min-height:42px}.settings select{min-height:38px}}
</style><div class="room">
<div class="intro"><div><small id="week"></small><h1>My Material</h1></div><p id="intro"></p></div>
<div id="bar"><div><small id="packState">Private song library</small></div><p id="instructions">Choose My-Material-Private.json once on this device for song names, guided exercises and your recordings. The file stays here.</p><input type="file" accept=".json,application/json" id="file" hidden><button id="load">Load private file</button><span id="status" role="status"></span></div>
<div class="wrap"><div class="aside"><div class="flex"><small id="caption"></small><small id="tally"></small></div><nav aria-label="Song exercises"></nav>
<button id="collection" hidden>Browse all 8 songs</button>
<p>On a 15-minute day, use 2 minutes to warm up, 8 on the weekly study and 5 here.</p>
<details><summary>Playing the grid</summary><p>Tune E♭ A♭ D♭ G♭ B♭ E♭, low to high. Each row is one bar. A four-click count-in starts each exercise. Try the base part first, then the weekly variation. Use a phone or voice recorder to compare takes.</p></details>
</div><main>
<div id="assignment"><div class="micro" id="pair"></div><h2 id="focus"></h2><p id="drill"></p></div>
<div id="player" hidden><article><div class="head"><h2 id="song"></h2><p id="headline"></p></div>
<div class="listen"><button id="ref"></button><p id="ear"></p></div>
<div class="settings"><div class="options">
<select id="mode" aria-label="Practice backing"><option value="both">Band + click</option><option value="band">Band only</option><option value="click">Click only</option></select>
<select id="speed" aria-label="Practice speed"><option>75%</option><option>90%</option><option>100%</option></select>
<select id="loops" aria-label="Repetitions"><option value="1">1 pass</option><option value="3" selected>3 passes</option><option value="4">4 passes</option><option value="0">Loop</option></select></div>
<small id="bpm" class="micro"></small></div>
<div class="controls"><button id="play">Start practice</button><div class="meter" aria-hidden="true"><div>1</div><div>2</div><div>3</div><div>4</div></div></div>
<div class="cue" id="cue"></div><div id="backing"></div></article>
<div class="score"><div class="flex"><span class="micro">Base part · by the beat</span><small>4/4 · E♭ standard · no capo</small></div><p id="pattern"></p><div class="sheet" id="sheet" role="table" aria-label="Beat by beat exercise"></div><div class="key" id="key"></div></div>
<div class="study"><div class="micro">How to play the base part</div><ol class="steps"></ol></div>
<details id="more"><summary>Check the base part</summary><p id="baseCheck"></p></details>
<details class="help"><summary>Make it easier</summary><p id="ease"></p></details></div>
<div class="goal"><strong>Listening check</strong><p id="pass"></p><div class="marks"><button class="mark" aria-pressed="false">Mark as checked</button><span id="saved" role="status"></span></div></div>
<div class="footline"><span>These checks stay separate from Today.</span><button id="next"></button></div>
</main></div></div>`;
class MaterialPanel extends HTMLElement{
  connectedCallback(){
    const root=this.shadowRoot||this.attachShadow({mode:'open'});
    root.innerHTML=view;
    const $=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
    let pack=null,rows=[],week='',key='',signature='',selection=0,checks={},list=[],library=false;
    let ix=0,ctx,cache=new Map(),token=0,active='',raf,clock,beat,last=-1,player,clicks=[],passCount=0;
    let cards=[],recordings=[],disposed=false,loadId=0;

    const report=msg=>$('#status').textContent=msg;
    function load(p){
      pack=p;cards=p.cards;recordings=p.recordings;
      $('#load').textContent='Replace private file';
      $('#instructions').textContent='E♭ standard · no capo. The recording stays on this device. Use the click alone to hear the space you leave.';
      $('#packState').textContent='8 songs on device';
      $('#collection').hidden=!rows.length;
      paint();
    }
    async function install(file){
      if(!file)return;
      ++loadId;
      if(cards.length)stop();
      $('#file').disabled=true;$('#load').disabled=true;
      report('Checking the private file…');
      try{
        if(file.size>64*1024*1024)throw Error();
        const candidate=JSON.parse(await file.text());
        if(!isPack(candidate))throw Error();
        for(const row of candidate.recordings)for(const clip of row){
          const raw=atob(clip);
          if(raw.slice(8,12)!=='WAVE'||raw.slice(36,40)!=='data'||new DataView(Uint8Array.from(raw.slice(40,44),s=>s.charCodeAt(0)).buffer).getUint32(0,true)!==raw.length-44)throw Error();
        }
        report('Saving eight songs on this device…');
        let saved=true;
        try{await packStore(candidate)}catch{saved=false}
        if(disposed)return;
        load(candidate);
        if(!saved)$('#packState').textContent='8 songs this session';
        report(saved?'Saved here for offline practice.':'Device storage is unavailable. Reopen your file next session.');
      }catch{report('Choose My-Material-Private.json from Files. Your existing songs are unchanged.')}
      finally{$('#file').value='';$('#file').disabled=false;$('#load').disabled=false}
    }
    $('#file').onchange=e=>install(e.target.files[0]);
    $('#load').onclick=()=>$('#file').click();
    function today(){
      const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const d=Math.round((Date.parse(date)-Date.parse(week))/86400000);
      return (d>=0&&d<=5)?d:0;
    }
    this.sync=()=>{
      const current=state.weekKey||'';
      const entries=plan?.week===current?plan.rows:[];
      const sig=JSON.stringify([current,entries,state.curriculum.map(a=>a.slice(0,2))]);
      if(sig===signature)return;
      signature=sig;
      if(week!==current||!rows.length){week=current;selection=today();library=false}
      rows=entries;
      key='pr-material-checks-v1-'+(week||'library');
      checks=read(key)||{};
      if(typeof checks!=='object'||Array.isArray(checks))checks={};
      $('#week').textContent=week?'Week of '+week:'Song practice';
      $('#collection').hidden=!pack||!rows.length;
      paint();
    };
    function paint(){
      if(cards.length)stop();
      const ordered=rows.map(x=>x.slot);
      list=(library||!rows.length)?cards.map(x=>x.slot):ordered;
      if(!list.includes(selection+1))selection=list[0]-1||0;
      if(!list.length)selection=0;
      $('#collection').textContent=library?'Show this week':'Browse all 8 songs';
      $('#caption').textContent=library||!rows.length?'Song library':'This week';
      $('#intro').textContent=rows.length?'Five minutes per session. Sunday is open for a replay or a day off.':'Choose any song to practice. Weekly sessions appear here when a plan with My Material is accepted.';
      $('nav').replaceChildren();
      for(const id of list){
        const b=document.createElement('button'),j=ordered.indexOf(id),c=cards[id-1];
        b.innerHTML='<small></small><b></b><span></span>';
        b.children[0].textContent=j<0?'Free practice':days[j];
        b.children[1].textContent=c?c.name:rows[j].focus;
        b.children[2].textContent=c?(rows[j]?.focus||c.tag):'Exercise '+id;
        b.onclick=()=>choose(id-1);
        $('nav').append(b);
      }
      $('main').hidden=!list.length;
      $('#player').hidden=!pack;
      $('.goal').hidden=!list.length;
      if(list.length)choose(selection);
    }
    function refresh(){
      const checked=!!checks[ix+1];
      $('.mark').setAttribute('aria-pressed',checked);
      $('.mark').textContent=checked?'Checked · undo':'Mark as checked';
      $('#tally').textContent=list.length?list.filter(id=>checks[id]).length+' / '+list.length:'';
      all('nav button').forEach((b,j)=>{
        b.classList.toggle('finished',!!checks[list[j]]);
        b.classList.toggle('active',list[j]===ix+1);
        b.setAttribute('aria-pressed',list[j]===ix+1);
      });
    }
    function choose(i){
      if(cards.length)stop();
      ix=selection=i;cache.clear();
      const id=i+1,d=rows.findIndex(x=>x.slot===id),task=rows[d],c=cards[i];
      const course=state.curriculum[d];
      $('#pair').textContent=d<0?'Free practice':days[d]+'  /  '+(d===5?'Weekly take':(course?course[0]+' · '+course[1]:'Weekly study'));
      $('#focus').textContent=task?.focus||c.tag;
      $('#drill').textContent=task?.drill||c.headline;
      $('#pass').textContent=task?.check||c.pass;
      $('#saved').textContent='';
      const next=list[(list.indexOf(id)+1)%list.length];
      $('#next').textContent='Next · '+(cards[next-1]?.name||rows.find(x=>x.slot===next).focus)+' →';
      refresh();
      if(!c)return;
      for(const k of ['headline','ear','pattern'])$('#'+k).textContent=c[k];
      $('#song').textContent=c.name;
      refLabel();$('#ease').textContent=c.back;
      $('.help').open=false;
      $('#backing').textContent=c.note;
      const clickOnly=recordings[ix].length===1;
      $('#mode').value=clickOnly?'click':'both';$('#mode').disabled=clickOnly;
      $('#speed').selectedIndex=c.start;$('#loops').value=i===0?'4':'3';
      $('#key').textContent=i===5?'String / fret · 8 → 10 stays on string 2. 8 → 9* crosses from string 2 to string 3.':'String / fret · 1 is the thinnest string. Count through every rest.';
      $('.steps').innerHTML=c.steps.map(p=>'<li><div><h3>'+esc(p[0])+'</h3><p>'+esc(p[1])+'</p></div></li>').join('');
      $('#baseCheck').textContent=c.pass;
      $('#more').open=false;
      $('#sheet').innerHTML=['Bar','1','2','3','4'].map((t,k)=>'<div class="label '+(k===0?'first':'')+'" role="columnheader">'+t+'</div>').join('')+c.bars.map((r,j)=>'<div role="rowheader" class="first" data-row="'+j+'"><span>'+(j+1)+'</span>'+esc(c.cue[j])+'</div>'+r.split('|').map((x,k)=>'<div role="cell" class="'+(['Mute','Listen','Rest'].includes(x)?'quiet':'')+'" data-row="'+j+'" data-col="'+k+'">'+esc(x)+'</div>').join('')).join('');
      idle();
    }
    $('.mark').onclick=()=>{checks[ix+1]=!checks[ix+1];$('#saved').textContent=write(key,checks)?'Saved here':'This session only';refresh()};
    $('#collection').onclick=()=>{library=!library;paint()};
    $('#next').onclick=()=>{choose(list[(list.indexOf(ix+1)+1)%list.length]-1);$('#assignment').scrollIntoView({block:'start'})};
    function refLabel(){
      $('#ref').innerHTML='Hear passage<small></small>';
      $('#ref small').textContent=cards[ix].source;
    }
function tempo(){return cards[ix].bpm*[.75,.9,1][$('#speed').selectedIndex]}
function idle(){let bpm=Math.round(tempo()*10)/10;$('#bpm').textContent=bpm+' BPM';$('#cue').textContent='4 clicks in · '+cards[ix].bars.length+' bars per pass'}
function stop(){token++;active='';cancelAnimationFrame(raf);if(player){try{player.stop()}catch(e){}player=null}clicks.forEach(a=>{try{a.stop()}catch(e){}});clicks=[];$('#play').textContent='Start practice';$('#play').classList.remove('stop');refLabel();$('#ref').classList.remove('playing');all('.here,.beat,.on').forEach(x=>x.classList.remove('here','beat','on'));last=-1;idle()}
async function audio(id,slot){const key=id+'-'+slot;if(cache.has(key))return cache.get(key);let s=atob(recordings[id][slot]),a=new Uint8Array(s.length);for(let k=0;k<s.length;k++)a[k]=s.charCodeAt(k);const buf=await ctx.decodeAudioData(a.buffer);cache.set(key,buf);return buf}
function source(buf,loop,volume){let p=ctx.createBufferSource();p.buffer=buf;p.loop=loop;let g=ctx.createGain();g.gain.value=volume;p.connect(g);g.connect(ctx.destination);return p}
function ticks(period,beatsN,when,until,volume){
 const len=Math.round(ctx.sampleRate*period*beatsN),buff=ctx.createBuffer(1,len,ctx.sampleRate),v=buff.getChannelData(0);
 for(let j=0;j<beatsN;j++){const s=Math.round(j*ctx.sampleRate*period),freq=j%4===0?1260:820;for(let k=0;k<.045*ctx.sampleRate;k++){const z=k/ctx.sampleRate;v[s+k]=Math.sin(2*Math.PI*freq*z)*Math.exp(-z*110)*Math.min(1,k/16)*(j%4===0?1:.7)}}
 const src=source(buff,true,volume);clicks.push(src);src.start(when);if(until)src.stop(until)}
function draw(){
 if(active!=='drill')return;
 const n=cards[ix].bars.length*4,now=ctx.currentTime-clock;
 const pos=Math.floor(now/beat);
 if(pos>=n*passCount && passCount>0){stop();$('#cue').textContent='Passes complete · check the last release';return}
 if(pos!==last&&pos>=-4){last=pos;let b=(pos+4)%4;
 all('.meter>div').forEach((el,j)=>el.classList.toggle('on',j===b));
 all('.here,.beat').forEach(x=>x.classList.remove('here','beat'));
 if(pos<0)$('#cue').textContent='Count in · '+(b+1)+' of 4';
 else{let row=Math.floor((pos%n)/4);$('#cue').textContent='Pass '+(Math.floor(pos/n)+1)+' · Bar '+(row+1)+' · '+cards[ix].cue[row];all('[data-row="'+row+'"]').forEach(el=>el.classList.add('here'));$('[data-row="'+row+'"][data-col="'+b+'"]').classList.add('beat')}}
 raf=requestAnimationFrame(draw)}
async function start(kind){
 const same=kind===active;stop();if(same)return;active=kind;const i=ix,tk=token;
 try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();if(tk!==token)return;
 if(kind==='listen'){$('#ref').textContent='Stop passage';$('#ref').classList.add('playing');$('#cue').textContent='Listening · original speed';const f=await audio(i,0);if(tk!==token)return;player=source(f,false,.87);player.onended=()=>{if(tk===token)stop()};player.start();return}
 $('#play').textContent='Stop';const top=document.getElementById('nav').getBoundingClientRect().height;
 if($('.sheet').getBoundingClientRect().bottom>innerHeight && $('.settings').getBoundingClientRect().top>top+20)window.scrollBy(0,$('.settings').getBoundingClientRect().top-top-10);
 $('#play').classList.add('stop');const mode=$('#mode').value;
 const f=mode==='click'?null:await audio(i,$('#speed').selectedIndex+1);if(tk!==token)return;
 beat=60/tempo();passCount=Number($('#loops').value);const total=cards[i].bars.length*4;const first=ctx.currentTime+.13;clock=first+4*beat;const end=passCount?clock+total*passCount*beat:0;
 ticks(beat,4,first,clock,.23);
 if(mode!=='band')ticks(beat,total,clock,end,.18);
 if(f){player=source(f,true,.84);player.start(clock);if(end)player.stop(end)}
 draw()
 }catch(err){console.error(err);stop();$('#cue').textContent='Audio unavailable. Stop and retry, or use the click alone.'}
}
$('#ref').onclick=()=>start('listen');$('#play').onclick=()=>start('drill');all('select').forEach(el=>el.onchange=stop);

    function escape(e){if(e.key==='Escape'&&cards.length)stop()}
    function leave(){if(cards.length)stop()}
    document.addEventListener('keydown',escape);
    window.addEventListener('pagehide',leave);
    this.dispose=()=>{
      disposed=true;
      leave();
      document.removeEventListener('keydown',escape);
      window.removeEventListener('pagehide',leave);
      cache.clear();if(ctx)ctx.close().catch(()=>{});
    };
    this.sync();
    const id=++loadId;
    packStore().then(p=>{
      if(disposed||id!==loadId||!p)return;
      if(isPack(p))load(p);else report('Choose your private file again to restore song playback.');
    }).catch(()=>{if(!disposed&&id===loadId)report('Device storage is unavailable. The file will work for this session.')});
  }
  disconnectedCallback(){this.dispose?.()}
}
customElements.define('pr-material',MaterialPanel);
})();
