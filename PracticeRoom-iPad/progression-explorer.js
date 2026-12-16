/* Independently calculated transposable progressions. Source references point to private original pages, not reproduced TAB. */
(function(){
'use strict';
const H=window.PRMusic;if(!H)return;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=s=>E(H.pretty(s));
const R={
'I':[0,''],'ii':[2,'m'],'iii':[4,'m'],'IV':[5,''],'V':[7,''],'vi':[9,'m'],'bVII':[10,''],
'i':[0,'m'],'iv':[5,'m'],'v':[7,'m'],'bIII':[3,''],'bVI':[8,''],'V7':[7,'7'],'I7':[0,'7'],'IV7':[5,'7'],'ii7':[2,'m7'],'Imaj7':[0,'maj7']
};
// The page references and pattern identifiers follow the source table of contents.
// The playable output is a new transposition of the abstract harmonic formula.
const rows=[
['Major','I ii',13,4],['Major','I IV',14,5],['Major','I V',17,6],['Major','I vi',18,7],['Mixolydian','I bVII',18,8],['Major','I ii IV',21,9],['Major','I ii V',22,10],['Major','I IV V',23,11],['Major','I ii iii IV',28,12],['Major','I ii iii IV V',30,13],['Major','I ii iii IV V vi',30,14],['Major','I vi IV V',31,15],['Major','I vi ii V',35,16],['Major','I IV ii V',36,17],
['Natural minor','i bIII',37,18],['Natural minor','i iv',37,19],['Natural minor','i v',38,20],['Natural minor','i bVI',38,21],['Natural minor','i bVII',38,22],['Natural minor','i iv v',39,23],['Natural minor','i iv bVII',39,24],['Natural minor','i bVI bVII',40,25],['Natural minor','i bIII bVI bVII',41,26],['Natural minor','i iv bVI bVII',42,27],['Natural minor','i v bVI bVII',43,28],['Harmonic minor','i iv V7',44,29],['Harmonic minor','i iv V bVI',46,30],
['Common rock reference','I bIII IV bVII',null,null],['Common rock reference','I bVI bVII',null,null],['Common blues reference','I7 IV7 V7',null,null],['Common jazz reference','ii7 V7 Imaj7',null,null]
].map((x,i)=>({id:i,category:x[0],roman:x[1].split(' '),page:x[2],topic:x[3]}));
const prettyRoman=r=>r.replace(/b/g,'♭');
function prefs(){state.prProgression??={key:'E',category:'All',index:7,tuning:'eb'};return state.prProgression}
function call(fn,...args){return fn+'('+args.map(v=>typeof v==='number'?v:'&quot;'+E(v)+'&quot;').join(',')+')'}
function btn(label,fn){return '<button type="button" onclick="'+fn+'">'+E(label)+'</button>'}
function opts(list,value){return list.map(([k,t])=>'<option value="'+E(k)+'"'+(String(k)===String(value)?' selected':'')+'>'+E(t)+'</option>').join('')}
function select(label,k,a,v){return '<label>'+E(label)+'<select onchange="prProgressionSet(&quot;'+k+'&quot;,this.value)">'+opts(a,v)+'</select></label>'}
function calc(root,row){const major=H.scale(root,'major');return row.roman.map(r=>{const [off,q]=R[r],p=H.mod(H.pc(root)+off),step=major.find(n=>H.pc(n)===p),name=step||H.names[p];return {roman:r,symbol:name+q}})}
function current(){const p=prefs();return rows[p.index]||rows[7]}
function draw(){const p=prefs(),r=current(),seq=calc(p.key,r),available=rows.filter(x=>p.category==='All'||x.category===p.category);const shapes=H.transpose(seq.map(c=>H.parseChord(c.symbol)),p.tuning==='eb'?1:0);return '<section><h3>Progression Explorer</h3><p class="prce-muted">Transpose an abstract chord pattern into any sounding key. Original song examples and TAB remain in Agresta’s private book.</p><div class="prce-grid">'+select('Sounding key','key',H.names.map(x=>[x,H.pretty(x)]),p.key)+select('Harmony','category',['All',...new Set(rows.map(x=>x.category))].map(x=>[x,x]),p.category)+select('Progression','index',available.map(x=>[x.id,x.roman.map(prettyRoman).join(' – ')]),p.index)+select('Guitar tuning','tuning',[['eb','E♭ standard'],['standard','E standard']],p.tuning)+'</div><h3>'+E(r.roman.map(prettyRoman).join(' – '))+' · '+D(p.key)+'</h3><div class="prce-grips">'+seq.map((c,i)=>'<div class="prce-grip"><small>'+E(prettyRoman(c.roman))+'</small><h3>'+D(c.symbol)+'</h3><p class="prce-muted">Finger: '+D(shapes[i])+'</p>'+btn('Explore voicings',call('prChordFromWheel',c.symbol,p.tuning))+btn('Find studies',call('prStudyFromChord',c.symbol,p.tuning))+'</div>').join('')+'</div><p class="prce-muted">Sounding chords above; the fingered shapes are named in standard tuning. '+(p.tuning==='eb'?'E♭ tuning sounds one semitone below those shapes. ':'')+'Enharmonic spelling may be simplified.</p><div class="prce-actions">'+(r.topic?btn('Open original Agresta study · p. '+r.page,call('prBookGoto','agresta','topic-'+r.topic)):'')+btn('Find studies in this key',call('prStudyFromKey',p.key,p.tuning))+btn('Analyze in Chord Wheel',call('prProgressionTransfer','analyze'))+btn('Transpose in Chord Wheel',call('prProgressionTransfer','transpose'))+btn('Edit in Composition',call('prProgressionTransfer','compose'))+btn('Save to Studio',call('prProgressionSave'))+'</div><p class="prce-muted">'+(r.page?'Indexed from Agresta’s progression heading on printed page '+r.page+'.':'General-purpose calculated pattern; not attributed to a specific book example.')+'</p></section>'}
window.prProgressionHTML=draw;
window.prProgressionSet=function(k,v){const p=prefs();if(k==='key'&&H.names.includes(v))p.key=v;else if(k==='category'&&(v==='All'||rows.some(x=>x.category===v))){p.category=v;if(v!=='All'&&current().category!==v)p.index=rows.find(x=>x.category===v).id}else if(k==='index'&&rows[Number(v)])p.index=Number(v);else if(k==='tuning'&&['eb','standard'].includes(v))p.tuning=v;else return;save();window.prChordRender(document.getElementById('main'))};
window.prProgressionTransfer=function(tab){const p=prefs(),r=current(),chords=calc(p.key,r).map(c=>c.symbol);state.prHarmony??={};const h=state.prHarmony;
 if(tab==='compose'){if(h.builder?.length&&!confirm('Replace the current unsaved progression? Saved progressions are kept.'))return;h.builder=chords;h.title=r.roman.map(prettyRoman).join(' – ')+' in '+p.key}
 else if(tab==='analyze')h.analysis=chords.join(' ');else if(tab==='transpose'){h.trans=chords.join(' ');h.source=p.key;h.target=p.key}else return;
 const minor=r.roman[0]==='i',family=H.majorKeys.findIndex(k=>H.pc(minor?H.relative(k):k)===H.pc(p.key));if(family>=0){h.family=family;h.mode=r.category==='Harmonic minor'?'harmonic':minor?'minor':'major';h.selected=H.family(minor?H.relative(H.majorKeys[family]):H.majorKeys[family],h.mode,!!h.sevenths)[0].symbol}
 h.tuning=p.tuning;h.tab=tab;save();go('Chord Wheel')};
window.prProgressionSave=function(){const p=prefs(),r=current();state.notes??=[];state.notes.unshift([new Date().toLocaleString(),r.roman.map(prettyRoman).join(' – ')+' in '+H.pretty(p.key)+' (sounding)\n'+calc(p.key,r).map(c=>H.pretty(c.symbol)).join(' – ')]);save();alert('Progression saved to Studio journal.')};
window.PRProgressionPatterns=rows;window.PRProgressionCalculate=calc;
})();