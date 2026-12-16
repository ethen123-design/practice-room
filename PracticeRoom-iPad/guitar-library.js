/* The Practice Room — practical guitar theory and lick library.
   Verbatim source material is NOT copied from unlicensed third-party sites.
   CC book authors, teaching sources, tabs/media rights are distinguished.
   Links and brief bibliographic descriptions point to original lesson pages. */
(function(){
'use strict';
const lessons=[

{id:'fret-intervals',topic:'Intervals and fretboard shapes',title:'Guitar Intervals — Shapes and Sounds',by:'FretJam',kind:'Fretboard diagrams · playable intervals',url:'https://www.fretjam.com/guitar-intervals.html',note:'Hear and play thirds, fifths, sevenths and other fretboard relationships.',license:'Free to read · original lesson at source'},
{id:'fret-interval-chart',topic:'Intervals and fretboard shapes',title:'Intervals Across the Fretboard',by:'FretJam',kind:'Fretboard diagrams · movable patterns',url:'https://www.fretjam.com/guitar-intervals-fretboard.html',note:'Locate interval shapes anywhere on the neck and relate them to chords and solos.',license:'Free to read · original lesson at source'},
{id:'fret-interval-practice',topic:'Intervals and fretboard shapes',title:'Guitar Interval Practice',by:'FretJam',kind:'Physical fretboard exercises',url:'https://www.fretjam.com/guitar-interval-practice.html',note:'Practise locating and hearing note distances without reading sheet music.',license:'Free to read · original lesson at source'},
{id:'fret-chord-theory',topic:'Chords and blues progressions',title:'Build Chords from Intervals on Guitar',by:'FretJam',kind:'Movable chord shapes · fretboard diagrams',url:'https://www.fretjam.com/guitar-chord-theory.html',note:'Play major and minor chords through their root, third and fifth.',license:'Free to read · original lesson at source'},
{id:'fret-sevenths',topic:'Chords and blues progressions',title:'Seventh Chords on Guitar',by:'FretJam',kind:'Movable 7th chord shapes',url:'https://www.fretjam.com/guitar-chord-theory-3.html',note:'Play major 7, minor 7 and dominant 7 and compare their character.',license:'Free to read · original lesson at source'},
{id:'fret-extended',topic:'Chords and blues progressions',title:'Extended Chords — 9ths, 11ths and 13ths',by:'FretJam',kind:'Fretboard diagrams · guitar voicings',url:'https://www.fretjam.com/guitar-chord-theory-4.html',note:'Find useful blues, funk and jazz-colored chord grips.',license:'Free to read · original lesson at source'},
{id:'fret-inversions',topic:'Chords and blues progressions',title:'Chord Inversions Across the Neck',by:'FretJam',kind:'Fretboard diagrams · movable chord shapes',url:'https://www.fretjam.com/chord-inversion-positions.html',note:'Use alternative chord shapes for rhythm guitar, fills and voice leading.',license:'Free to read · original lesson at source'},
{id:'fret-blues-prog',topic:'Chords and blues progressions',title:'Blues Chord Progressions — 12, 8 and 16 Bars',by:'FretJam',kind:'Blues progression playing examples',url:'https://www.fretjam.com/blues-chord-progressions.html',note:'Play I–IV–V progressions and turnaround bars on guitar.',license:'Free to read · original lesson at source'},
{id:'fret-song-prog',topic:'Chords and blues progressions',title:'Guitar Chord Progressions — Turn Chords into Songs',by:'FretJam',kind:'Chord sequences · applied guitar theory',url:'https://www.fretjam.com/guitar-chord-progressions.html',note:'See how guitar chord shapes form rock, blues and modal changes.',license:'Free to read · original lesson at source'},
{id:'fret-chord-scale',topic:'Modes, improvisation and jazz chords',title:'Link Chord Shapes and Scales',by:'FretJam',kind:'Chord and scale fretboard diagrams',url:'https://www.fretjam.com/chord-scale-relationships.html',note:'Find chord tones within the scale patterns you already use for soloing.',license:'Free to read · original lesson at source'},

{id:'fret-minor-major',topic:'Blues and lead licks',title:'Using Minor and Major Pentatonic Together Effectively',by:'FretJam',kind:'Written lesson, tabbed examples, backing track',url:'https://www.fretjam.com/minor-major-pentatonic.html',note:'Blues phrases built by combining major and minor pentatonic colors over I, IV and V chords.',license:'Free to read · original lesson at source'},
{id:'fret-chromatic',topic:'Blues and lead licks',title:'Playing Guitar With Feeling — Chromatic Approach',by:'FretJam',kind:'Written lesson, TAB diagrams, backing track',url:'https://www.fretjam.com/chromatic-approach.html',note:'Practical slides, bends and hammer-ons approaching scale tones from a fret below.',license:'Free to read · original lesson at source'},
{id:'fret-blues-solo',topic:'Blues and lead licks',title:'Most Effective Way of Soloing Over Blues Progressions',by:'FretJam',kind:'Written lesson, chord-tone diagrams, tabbed examples',url:'https://www.fretjam.com/soloing-over-blues.html',note:'Lead phrases that follow I–IV–V chord changes instead of staying in one pentatonic box.',license:'Free to read · original lesson at source'},
{id:'fret-phrasing',topic:'Blues and lead licks',title:'Guitar Scale Phrasing — The Basics',by:'FretJam',kind:'Written lesson and fretboard examples',url:'https://www.fretjam.com/scale-phrasing.html',note:'Turning familiar scale patterns into expressive phrases for improvisation.',license:'Free to read · original lesson at source'},
{id:'fret-lick-learning',topic:'Blues and lead licks',title:'How to Learn Guitar Licks — 10 Crucial Tips',by:'FretJam',kind:'Written, practical lesson',url:'https://www.fretjam.com/how-to-learn-guitar-licks.html',note:'How to adapt, move and connect licks so they become usable soloing vocabulary.',license:'Free to read · original lesson at source'},

{id:'pg-hybrid',topic:'Chicken pickin’ foundations',title:'5 Steps to Better Hybrid Picking',by:'Premier Guitar',kind:'Written lesson + five interactive Soundslice examples',url:'https://www.premierguitar.com/lessons/country/hybrid-picking-guitar-lesson',note:'Five progressive applications of pick-and-fingers technique in chords and lead lines.',license:'Free-to-read article · copyrighted source'},
{id:'berklee-country',topic:'Chicken pickin’ foundations',title:'Country Music Guitar Essentials: Chicken Pickin’, String Bending, and More',by:'Berklee Online',kind:'Written text + original notation images + videos',url:'https://online.berklee.edu/takenote/country-music-guitar-essentials-chicken-pickin-string-bending-and-more/',note:'Country hybrid picking, clucking/muted notes, bends and Travis picking.',license:'Free-to-read article · copyrighted source'},
{id:'pg-intervals',topic:'Chicken pickin’ foundations',title:'Twang 101 — Chicken Pickin’ Intervals',by:'Premier Guitar',kind:'Written lesson + diagrams + audio',url:'https://www.premierguitar.com/lessons/twang-101-chicken-pickin-intervals',note:'Sixth intervals and palm-muted notes with a snapped fingerpicked upper note.',license:'Free-to-read article · copyrighted source'},
{id:'gcompass-hybrid',topic:'Chicken pickin’ foundations',title:'Beginning Hybrid Picking Lick',by:'Guitar Compass · Jody Worrell',kind:'Free video lesson; downloadable tab in premium course',url:'https://guitarcompass.com/free-lessons/country/hybrid-picking-lick/',note:'Introduction to pick-and-fingers mechanics and a single country lick.',license:'Free lesson video · premium tab supplements'},
{id:'pg-rockers',topic:'Chicken pickin’ foundations',title:'Chicken Pickin’ for Rockers',by:'Premier Guitar',kind:'Written country-rock lesson + guitar examples',url:'https://www.premierguitar.com/lessons/country/chicken-pickin-for-rockers',note:'Connects hybrid picking and twang with existing rock and blues lead-guitar vocabulary.',license:'Free-to-read article · copyrighted source'},

{id:'pg-country-master',topic:'Country lick vocabulary',title:'Pluck ’Em! A Crash Course in Country Guitar',by:'Premier Guitar',kind:'Comprehensive written course + 20+ interactive Soundslice examples',url:'https://www.premierguitar.com/lessons/country/country-guitar-scales',note:'Country licks, open strings, double-stops, steel-style bends, chicken pickin’ and rhythm.',license:'Free-to-read article · copyrighted source'},
{id:'pg-double-stop',topic:'Country lick vocabulary',title:'Twang 101 — 8 Essential Double-Stop Licks',by:'Premier Guitar',kind:'Eight country licks with source figures/audio',url:'https://www.premierguitar.com/lessons/twang-101-8-essential-double-stop-licks',note:'Double-stop shapes and position-shifting country vocabulary in A, with chord awareness.',license:'Free-to-read article · copyrighted source'},
{id:'pg-triads',topic:'Country lick vocabulary',title:'Twang 101 — Chicken-Pickin’ Triads',by:'Premier Guitar',kind:'Written lesson and guitar examples',url:'https://www.premierguitar.com/lessons/twang-101-chicken-pickin-triads',note:'Using major triad fingerings as a framework for chicken-pickin’ licks.',license:'Free-to-read article · copyrighted source'},
{id:'pg-openstrings',topic:'Country lick vocabulary',title:'Twang 101 — Open String Licks',by:'Premier Guitar',kind:'Written lesson and examples',url:'https://www.premierguitar.com/lessons/twang-101-open-string-licks',note:'Country picking vocabulary built around open strings and hybrid-picked accents.',license:'Free-to-read article · copyrighted source'},
{id:'guitarlicks-country',topic:'Country lick vocabulary',title:'Chicken Picking Guitar Licks — 9 Playable Examples',by:'GuitarLicks.net',kind:'Individual TAB, fretboard diagrams, adjustable playback',url:'https://guitarlicks.net/guitar-licks/technique/chicken-picking/',note:'Short chicken-pickin’ phrases with audio that can be slowed down. Individual tabs not independently audited.',license:'Free-to-read source · reuse license not verified'},

{id:'haus-chords',topic:'Chords and blues progressions',title:'Haus of Chords',by:'dersergioni',kind:'Open guitar chord book · original fretboard diagrams',url:'https://dersergioni.github.io/haus-of-chords/',note:'27 chord types, inversions, fingerings, CAGED shapes and chords in major/minor keys.',license:'CC BY 4.0 · text and diagrams reusable with credit',open:true},
{id:'fret-chords',topic:'Chords and blues progressions',title:'Learn Guitar Chords the Right Way',by:'FretJam',kind:'Written guide with original chord diagrams',url:'https://www.fretjam.com/learn-guitar-chords.html',note:'Guitar chord construction, variations, and relationships between chord tones and scales.',license:'Free to read · original lesson at source'},
{id:'fret-blues-chords',topic:'Chords and blues progressions',title:'Blues Guitar Chords — Open & Movable Forms',by:'FretJam',kind:'Written lesson + chord diagrams + turnaround examples',url:'https://www.fretjam.com/blues-guitar-chords.html',note:'Dominant 7th, 9th, 13th, and shell voicings with blues turnaround phrasing.',license:'Free to read · original lesson at source'},

{id:'fret-modes',topic:'Modes, improvisation and jazz chords',title:'Guitar Modes — Solving the Modal Mystery',by:'FretJam',kind:'Mode lessons + examples and jam tracks',url:'https://www.fretjam.com/guitar-modes.html',note:'Using modal interval sounds in connection with chord progressions.',license:'Free to read · optional paid supplements'},
{id:'fret-scales',topic:'Modes, improvisation and jazz chords',title:'Guitar Scales in Depth',by:'FretJam',kind:'Guitar scale diagrams and applied playing exercises',url:'https://www.fretjam.com/guitar-scales.html',note:'Pentatonics, blues scales and modes with fretboard application.',license:'Free to read · original lesson at source'},
];
const libraryById=new Map(lessons.map(l=>[l.id,l]));
const paths={
fretboard:['fret-intervals','fret-interval-chart','fret-interval-practice','fret-chord-theory','haus-chords'],
chords:['haus-chords','fret-chord-theory','fret-sevenths','fret-extended','fret-inversions','fret-blues-chords','fret-blues-prog','fret-song-prog'],
modes:['fret-scales','fret-modes','fret-chord-scale','fret-blues-solo'],
blues:['fret-minor-major','fret-chromatic','fret-blues-solo','fret-phrasing','fret-lick-learning'],
country:['pg-hybrid','berklee-country','pg-intervals','pg-double-stop','pg-country-master','pg-rockers']
};
const pathLabels={
fretboard:'Intervals & fretboard',
chords:'Chords, progressions & turnarounds',
modes:'Modes & improvisation',
blues:'Rock & blues licks',
country:'Chicken pickin’ & country'
};
const headings={
'Intervals and fretboard shapes':'Intervals & fretboard shapes',
'Blues and lead licks':'Blues & rock lead licks',
'Chicken pickin’ foundations':'Chicken pickin’ — start here',
'Country lick vocabulary':'Country lead — licks and phrases',
'Chords and blues progressions':'Chords, turnarounds & progressions',
'Modes, improvisation and jazz chords':'Modes & jazz-colored guitar chords'
};
const styles=document.createElement('style');
styles.textContent='.gl-shell{max-width:1000px;margin:12px auto 40px}.gl-shell h2,.gl-shell h3{font-family:Georgia,serif}.gl-lead{line-height:1.55;max-width:75ch}.gl-path{background:#e9dcbe;border:1px solid #ad9c79;border-radius:12px;padding:16px;margin:14px 0}.gl-path .gl-selector{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.gl-path .gl-selector button{flex:1;min-width:165px}.gl-source{background:#f2e5c8;border:1px solid #bcaa88;border-radius:10px;padding:14px;margin:10px 0}.gl-source h3{margin:6px 0;font:600 1.12rem/1.3 system-ui}.gl-source p{margin:7px 0;line-height:1.55}.gl-source .gl-meta{font-size:.8rem;color:#485b48}.gl-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.gl-actions a{display:inline-block;background:#87977d;color:#223024;text-decoration:none;padding:11px 15px;border:1px solid #6f8068;border-radius:8px;font-weight:600}.gl-actions button{min-height:44px}.gl-shell .gl-group{margin:10px 0;border:1px solid #ab9f84;border-radius:10px;padding:14px}.gl-shell .gl-group summary{font-weight:700;cursor:pointer}.gl-shell .gl-copyright{font-size:.82rem;color:#485b48;max-width:82ch;line-height:1.55}';
document.head.appendChild(styles);
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sourceCard(l,compact=false){
const done=!!state.glCompleted?.[l.id],saved=!!state.glSaved?.[l.id];
return '<div class="gl-source"><p class="gl-meta">'+escapeHTML(l.by)+' · '+escapeHTML(l.kind)+'</p><h3>'+escapeHTML(l.title)+'</h3>'
+'<p>'+escapeHTML(l.note)+'</p>'
+'<p class="gl-meta">'+escapeHTML(l.license)+'</p>'
+'<div class="gl-actions"><a href="'+escapeHTML(l.url)+'" target="_blank" rel="noopener noreferrer">Open original lesson</a>'
+'<button onclick="prGLMark(\''+l.id+'\')">'+(done?'Practiced ✓':'Mark practised')+'</button>'
+'<button onclick="prGLSave(\''+l.id+'\')">'+(saved?'Saved ★':'Save for later ☆')+'</button></div>'
+(compact?'':'')+'</div>';
}
window.prGLMark=function(id){state.glCompleted??={};state.glCompleted[id]=!state.glCompleted[id];save();window.prGuitarOpen(false)};
window.prGLSave=function(id){state.glSaved??={};state.glSaved[id]=!state.glSaved[id];save();window.prGuitarOpen(false)};
window.prGLTrack=function(track){if(!paths[track])return;state.glTrack=track;state.glStep??={};save();window.prGuitarOpen(false)};
window.prGLMove=function(delta){const tr=paths[state.glTrack||'country']||paths.country;state.glStep??={};state.glStep[state.glTrack||'country']=Math.min(tr.length-1,Math.max(0,(state.glStep[state.glTrack||'country']||0)+delta));save();window.prGuitarOpen(false)};
window.prGuitarOpen=function(scroll=true){
if(page!=='Textbook')go('Textbook');
const target=document.getElementById('guitar-library');if(!target)return;
const track=paths[state.glTrack]?state.glTrack:'fretboard';
const path=paths[track],step=Math.max(0,Math.min(path.length-1,state.glStep?.[track]||0)),item=libraryById.get(path[step]);
const topics=[...new Set(lessons.map(l=>l.topic))],marked=Object.values(state.glCompleted||{}).filter(Boolean).length;
target.innerHTML='<div class="gl-shell"><small>THE PRACTICE ROOM · PRACTICAL GUITAR SCHOOL</small><h2>Guitar Theory, TAB & Licks</h2>'
+'<p class="gl-lead">Learn by playing: fretboard diagrams, chord shapes, TAB when offered, guitar licks, and audio or video demos. No staff-notation reading lessons and no rewritten course content.</p>'
+'<div class="gl-path"><strong>Choose a practical learning path</strong><div class="gl-selector">'
+Object.keys(paths).map(key=>'<button class="'+(track===key?'primary':'')+'" onclick="prGLTrack(&quot;'+key+'&quot;)">'+escapeHTML(pathLabels[key])+'</button>').join('')+'</div>'
+'<p class="gl-meta">One lesson at a time · step '+(step+1)+' of '+path.length+'. Lessons offer fretboard diagrams, TAB, or audio/video examples; formats vary by source.</p>'
+sourceCard(item,true)
+'<div class="gl-actions"><button '+(step===0?'disabled':'')+' onclick="prGLMove(-1)">Previous lesson</button><button class="primary" '+(step===path.length-1?'disabled':'')+' onclick="prGLMove(1)">Next lesson</button></div></div>'
+'<details class="gl-group"><summary>Browse all source lessons by topic · '+lessons.length+' entries</summary>'
+topics.map(topic=>'<details class="gl-group"><summary>'+escapeHTML(headings[topic])+' · '+lessons.filter(l=>l.topic===topic).length+' lessons</summary>'
+lessons.filter(l=>l.topic===topic).map(l=>sourceCard(l)).join('')+'</details>').join('')+'</details>'
+'<details class="gl-group"><summary>My saved lessons · '+lessons.filter(l=>state.glSaved?.[l.id]).length+'</summary>'
+(lessons.filter(l=>state.glSaved?.[l.id]).map(l=>sourceCard(l)).join('')||'<p>No saved lessons yet.</p>')+'</details>'
+'<p class="gl-copyright">'+marked+' lessons marked practised. Links to FretJam, Premier Guitar, Berklee and other third-party courses open the original sites, which retain their copyrights. Haus of Chords is CC BY 4.0; other linked publishers retain their respective rights. Original lesson material has not been copied into this app. No staff-reading requirement; some linked lessons also show notation alongside guitar diagrams, TAB or video. Your saved and practised markers stay on this device. E♭ standard: examples in E standard sound a semitone lower unless you retune or transpose accompaniment.</p></div>';
if(scroll)target.scrollIntoView({behavior:'smooth',block:'start'});
};
})();
