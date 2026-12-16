/* Practice Room: shared pitch, chord, scale and key calculations.
   Independently calculated musical relationships. No copied book content. */
(function(){
'use strict';
const mod=n=>((n%12)+12)%12;
const letters=['C','D','E','F','G','A','B'],natural=[0,2,4,5,7,9,11];
const names=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const majorKeys=['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F'];
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10],harmonic=[0,2,3,5,7,8,11];
const formulas={major,minor,harmonic,minorPent:[0,3,5,7,10],majorPent:[0,2,4,7,9],blues:[0,3,5,6,7,10],mixolydian:[0,2,4,5,7,9,10],combined:[0,2,3,4,5,7,9,10]};
const chordFormulas={'':[0,4,7],m:[0,3,7],dim:[0,3,6],aug:[0,4,8],sus2:[0,2,7],sus4:[0,5,7],'5':[0,7],'6':[0,4,7,9],m6:[0,3,7,9],'7':[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],m7b5:[0,3,6,10],dim7:[0,3,6,9],mMaj7:[0,3,7,11],'maj7#5':[0,4,8,11],add9:[0,4,7,2],madd9:[0,3,7,2],'9':[0,4,7,10,2],maj9:[0,4,7,11,2],m9:[0,3,7,10,2],'11':[0,4,7,10,2,5],m11:[0,3,7,10,2,5],'13':[0,4,7,10,2,5,9],m13:[0,3,7,10,2,5,9]};
function normalize(s){return String(s).replace(/♯/g,'#').replace(/♭/g,'b').replace(/𝄪/g,'##').replace(/𝄫/g,'bb').trim()}
function pc(note){const m=normalize(note).match(/^([A-Ga-g])([#b]{0,2})$/);if(!m)throw Error('Invalid note '+note);return mod(natural[letters.indexOf(m[1].toUpperCase())]+[...m[2]].reduce((a,c)=>a+(c==='#'?1:-1),0))}
function pretty(s){return String(s).replace(/#/g,'♯').replace(/([A-G])b{1,2}/g,m=>m.replace(/b/g,'♭')).replace(/b(?=[0-9])/g,'♭')}
function spell(p,letter){const i=letters.indexOf(letter);if(i<0)throw Error('Invalid letter');const d=mod(p-natural[i]+6)-6;return letter+(d>0?'#'.repeat(d):'b'.repeat(-d))}
function scale(root,mode='major'){const offsets=formulas[mode];if(!offsets)throw Error('Unknown scale');const r=pc(root),i=letters.indexOf(normalize(root)[0].toUpperCase());return offsets.map((v,j)=>offsets.length===7?spell(mod(r+v),letters[(i+j)%7]):names[mod(r+v)])}
const relative=k=>scale(k)[5];
function family(root,mode='major',sevenths=false){
 const s=scale(root,mode),qual=mode==='major'?(sevenths?['maj7','m7','m7','maj7','7','m7','m7b5']:['','m','m','','','m','dim']):mode==='harmonic'?(sevenths?['mMaj7','m7b5','maj7#5','m7','7','maj7','dim7']:['m','dim','aug','m','','','dim']):(sevenths?['m7','m7b5','maj7','m7','m7','maj7','7']:['m','dim','','m','m','','']);
 const roman=mode==='major'?['I','ii','iii','IV','V','vi','vii°']:mode==='harmonic'?['i','ii°','♭III+','iv','V','♭VI','vii°']:['i','ii°','♭III','iv','v','♭VI','♭VII'];
 return s.map((n,i)=>({root:n,quality:qual[i],symbol:n+qual[i],roman:roman[i],pc:pc(n)}))
}
function parseChord(v){const m=normalize(v).match(/^([A-Ga-g][#b]{0,2})([^/]*)(?:\/([A-Ga-g][#b]{0,2}))?$/);if(!m)throw Error('Cannot read chord '+v);const root=m[1][0].toUpperCase()+m[1].slice(1),bass=m[3]?m[3][0].toUpperCase()+m[3].slice(1):null;
 const aliases={min:'m',minor:'m',M:'',maj:'','M7':'maj7','Δ7':'maj7','-7':'m7','-':'m','°':'dim','°7':'dim7','ø7':'m7b5','m7(b5)':'m7b5','+':'aug'};
 const q=Object.hasOwn(aliases,m[2])?aliases[m[2]]:m[2];return {root,quality:q,bass,pc:pc(root),symbol:root+q+(bass?'/'+bass:'')}}
function parseProgression(s){const v=String(s).trim().split(/[\s,;|–—]+/).filter(Boolean);if(!v.length||v.length>64)throw Error('Enter 1–64 chord symbols separated by spaces.');return v.map(parseChord)}
function transpose(chords,delta,preferSharps=false){const chrom=preferSharps?['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']:names;return chords.map(c=>chrom[mod(c.pc+delta)]+c.quality+(c.bass?'/'+chrom[mod(pc(c.bass)+delta)] :''))}
function notes(c){const x=typeof c==='string'?parseChord(c):c;const f=chordFormulas[x.quality];return f?f.map(n=>mod(x.pc+n)):null}
const chordDegrees={'':['1','3','5'],m:['1','b3','5'],dim:['1','b3','b5'],aug:['1','3','#5'],sus2:['1','2','5'],sus4:['1','4','5'],'5':['1','5'],'6':['1','3','5','6'],m6:['1','b3','5','6'],'7':['1','3','5','b7'],maj7:['1','3','5','7'],m7:['1','b3','5','b7'],m7b5:['1','b3','b5','b7'],dim7:['1','b3','b5','bb7'],mMaj7:['1','b3','5','7'],'maj7#5':['1','3','#5','7'],add9:['1','3','5','9'],madd9:['1','b3','5','9'],'9':['1','3','5','b7','9'],maj9:['1','3','5','7','9'],m9:['1','b3','5','b7','9'],'11':['1','3','5','b7','9','11'],m11:['1','b3','5','b7','9','11'],'13':['1','3','5','b7','9','11','13'],m13:['1','b3','5','b7','9','11','13']};
function chordTones(chord){
 const c=typeof chord==='string'?parseChord(chord):chord,formula=chordFormulas[c.quality],degrees=chordDegrees[c.quality];
 if(!formula||!degrees)return null;
 const letter=letters.indexOf(c.root[0]);
 return formula.map((n,i)=>{const degree=degrees[i],d=Number(degree.replace(/[^0-9]/g,''));return {interval:n,degree,pc:mod(c.pc+n),name:spell(mod(c.pc+n),letters[(letter+d-1)%7])}})
}
function fretboard(root,intervals,tuning='eb',last=22){const r=pc(root),opens=[4,11,7,2,9,4].map(x=>mod(x+(tuning==='eb'?-1:0)));return opens.map(o=>Array.from({length:last+1},(_,f)=>({fret:f,pc:mod(o+f),interval:mod(o+f-r)})).filter(n=>intervals.includes(n.interval)))}
function analyze(chords){const results=[];for(const root of majorKeys)for(const mode of ['major','minor','harmonic']){
 const key=mode==='major'?root:relative(root),s=scale(key,mode).map(pc),fam=[...family(key,mode),...family(key,mode,true)];let exact=0,inside=0,unknown=0;
 const outsiders=[];for(const c of chords){const tones=notes(c);if(!tones){unknown++;continue}if(fam.some(x=>x.pc===c.pc&&x.quality===c.quality))exact++;if(tones.every(n=>s.includes(n))&&(!c.bass||s.includes(pc(c.bass))))inside++;else outsiders.push(c.symbol)}
 const last=chords[chords.length-1],first=chords[0];const center=(last.pc===pc(key)?0.6:0)+(first.pc===pc(key)?0.3:0);
 results.push({key,mode,exact,inside,unknown,outsiders,score:inside*2+exact+center})}
 return results.sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key))}
window.PRMusic={mod,names,majorKeys,formulas,chordFormulas,pc,pretty,scale,relative,family,parseChord,parseProgression,transpose,notes,chordTones,fretboard,analyze};
})();