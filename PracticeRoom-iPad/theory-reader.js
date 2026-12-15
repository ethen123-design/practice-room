/* The Practice Room — private, device-local theory reader. No book text is shipped to a server. */
(() => {
 const modules = [
  {title:'Triads and chord symbols',range:'Lessons 37–41',items:[
   ['Major triads','A major triad contains root, major third and perfect fifth. In C: C–E–G. On guitar, play the notes together as a chord or separately as an arpeggio.','Find C–E–G on three adjacent strings. Then build G–B–D and A–C♯–E.'],
   ['Minor, augmented and diminished triads','Minor: root–minor third–fifth (C–E♭–G). Augmented: root–major third–raised fifth (C–E–G♯). Diminished: root–minor third–lowered fifth (C–E♭–G♭).','Play all four C triad qualities and listen to the single note that changes each time.'],
   ['Chord symbols','Common symbols include C, Cm, Caug (or C+), and Cdim (or C°). The symbol describes the chord quality rather than a particular guitar fingering.','Write the notes in D, Dm, Daug and Ddim without looking them up.']
  ]},
  {title:'Triad inversions and voice leading',range:'Lessons 42–46',items:[
   ['Inversions','Root position has the root in the bass; first inversion has the third; second inversion has the fifth. C/E and C/G name C major with E or G in the bass.','On strings G–B–E, find three different C-major voicings and compare their lowest notes.'],
   ['Bass notes and slash chords','The slash in C/E indicates a C chord over an E bass, not two separate chords. The bass can connect harmonies smoothly.','Try C → C/E → F and listen to how the bass line moves.'],
   ['Voice leading','Choose chord voicings that keep shared tones and move other notes as little as possible. Contrary motion means voices move in opposite directions; parallel motion means they move in the same direction.','Move between C and Am using the nearest available chord tones; identify a common tone.']
  ]},
  {title:'Seventh-chord types',range:'Lessons 47–51',items:[
   ['Major, dominant and minor sevenths','Cmaj7 = C–E–G–B; C7 = C–E–G–B♭; Cm7 = C–E♭–G–B♭. The third and seventh distinguish their characteristic colors.','Play Cmaj7 → C7 → Cm7 slowly and listen for the changing notes.'],
   ['Half-diminished and diminished sevenths','Cm7♭5 = C–E♭–G♭–B♭. Cdim7 = C–E♭–G♭–A. These often support harmonic tension and movement.','Spell the tones of Bm7♭5 and Bdim7, then locate the notes on the neck.']
  ]},
  {title:'Seventh-chord inversions and voice leading',range:'Lessons 52–55',items:[
   ['Seventh-chord inversions','Seventh chords have four positions: root, third, fifth or seventh in the bass. With C7, those bass notes are C, E, G and B♭.','Compare C7, C7/E, C7/G and C7/B♭ in a bass-and-chords arrangement.'],
   ['Guide tones','In functional harmony, thirds and sevenths often define chord movement. For G7 → Cmaj7, B can rise to C while F can fall to E.','Play only the thirds and sevenths of Dm7 → G7 → Cmaj7.']
  ]},
  {title:'Harmonizing lead sheets',range:'Lessons 56–59',items:[
   ['Building accompaniments','A lead sheet provides chord symbols and melody. Start with simple chord voicings, then vary register, rhythm and arpeggiation without obscuring the melody.','Take Am7 → D7, play whole-note chords, then quarter-note strums and finally arpeggios.'],
   ['Two-to-one accompaniment','A two-to-one pattern places two chord events against one larger melodic or harmonic unit. Keep the pulse clear and respect the written harmony.','Over each two-beat chord span, try two short chord attacks while counting evenly.']
  ]},
  {title:'Writing chord-tone melodies',range:'Lessons 60–61',items:[
   ['Melodic motion','A melody may move by step, skip or repetition. Shape and rhythm make a phrase identifiable even before embellishment.','Write a four-note motif using only C, E and G; repeat it with a different ending.'],
   ['Chord-tone targeting','Land on a chord tone at a strong beat to clarify the harmony. Passing tones can connect chord tones between beats.','Over Am7 → D7, aim first for C, then for F♯ on the chord change.']
  ]},
  {title:'Developing a melody',range:'Lessons 62–64',items:[
   ['Changing harmony','When chords change, a note may change function: E is the fifth of Am, but the ninth of D. Track what the melody does against each chord.','Sustain E across Am → D and describe the change in color.'],
   ['Sequences and repetition','A melodic sequence repeats an idea at a new pitch level. Retain its rhythm or contour so it is recognizable.','Compose a three-note phrase and repeat it one scale step higher over the next chord.']
  ]}
 ];
 const CSS=`
 .pr-theory-shell{max-width:880px;margin:12px auto 0}.pr-theory-nav{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.pr-theory-nav button{font-size:.9rem}.pr-theory-lesson{background:rgba(255,255,255,.23);padding:18px;border:1px solid #7775;border-radius:12px;margin:12px 0;line-height:1.65}.pr-theory-lesson h3{font-family:Georgia;margin:0 0 10px}.pr-theory-lesson p{margin:12px 0}.pr-theory-activity{padding:14px;background:rgba(135,151,125,.22);border-radius:9px}.pr-theory-search{width:100%;max-width:560px}.pr-theory-source p{margin:0 0 1.05em;line-height:1.8}.pr-theory-source{font:1.08rem/1.8 Georgia,serif;max-width:730px;margin:auto}.pr-theory-reading{font-size:1.08rem;line-height:1.8}.pr-theory-muted{opacity:.75;font-size:.86rem}.pr-theory-source-switch{margin-top:12px}
 `;
 document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}));
 const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let active=0, sourceUnits=[], sourceTitle='';
 window.prTheoryGuide = function(group=active){
  active=group;window.go('Textbook');let target=document.getElementById('reader');if(!target)return;
  const g=modules[group];target.innerHTML=`<div class="pr-theory-shell"><small>THE PRACTICE ROOM · ORIGINAL STUDY COMPANION</small><h2>Music theory: ${escapeHTML(g.title)}</h2><p class=pr-theory-muted>${escapeHTML(g.range)} · Original explanations and playable exercises, organized around the supplied book's contents. Not a verbatim transcription of the book.</p><label>Choose chapter <select onchange="prTheoryGuide(+this.value)">${modules.map((m,i)=>`<option value="${i}" ${group===i?'selected':''}>${escapeHTML(m.range)} · ${escapeHTML(m.title)}</option>`).join('')}</select></label>${g.items.map(([h,p,exercise])=>`<article class="pr-theory-lesson"><h3>${escapeHTML(h)}</h3><p>${escapeHTML(p)}</p><div class="pr-theory-activity"><strong>Try it on guitar</strong><p>${escapeHTML(exercise)}</p></div></article>`).join('')}<p class=pr-theory-muted>All fretboard positions and shapes sound one semitone lower when your guitar is tuned E♭ standard. These original exercises use written pitch names unless stated otherwise.</p><button onclick="prTheoryGuide(${(group+modules.length-1)%modules.length})">Previous chapter</button> <button class=primary onclick="prTheoryGuide(${(group+1)%modules.length})">Next chapter</button></div>`;
  target.scrollIntoView({behavior:'smooth',block:'start'});
 };
 function parseSource(xml){
  const x=new DOMParser().parseFromString(xml,'application/xml');
  if(x.querySelector('parsererror'))throw Error('Could not parse the FB2 book');
  const body=Array.from(x.getElementsByTagNameNS('*','body'))[0];if(!body)throw Error('Book has no body');
  // This source is one long OCR section, without real chapter markup. Find explicit lesson headings.
  const paragraphs=Array.from(body.getElementsByTagNameNS('*','p')).map(p=>p.textContent.trim()).filter(Boolean);
  const result=[];let current={label:'Front matter',lines:[]};result.push(current);
  for(const p of paragraphs){
   const head=p.match(/^Lesson\s*(\d{2})\s*[.\s:]+\s*(.{4,85})$/i);
   if(head&&Number(head[1])>=37&&Number(head[1])<=64&&p.length<=90){
    let label=`Lesson ${head[1]} · ${head[2].replace(/\.{3,}.*/, '').trim()}`;
    if(current.label!==label){current={label,lines:[]};result.push(current)}
   } else {current.lines.push(p)}
  }
  return result.filter(g=>g.lines.length>0);
 }
 window.prTheorySource = async function(){
  window.go('Textbook');let target=document.getElementById('reader');
  if(!window.indexedDB){target.innerHTML='<section>Local file storage is unavailable in this browser.</section>';return}
  let entries=await window.files();let book=entries.find(x=>/\.fb2$/i.test(x.name));
  if(!book){target.innerHTML='<section><h3>Import your private source text</h3><p>Choose your FB2 file once from Apple Files. The book stays on this iPad and is not published to GitHub.</p><input type="file" accept=".fb2" onchange="prTheoryImport(this.files[0])"></section>';return}
  try {sourceUnits=parseSource(await book.blob.text());sourceTitle=book.name;prTheoryShowSource(1)}
  catch(e){target.innerHTML=`<section>Could not read FB2: ${escapeHTML(e.message)}</section>`}
 };
 window.prTheoryImport=async function(file){if(!file)return;await window.importFiles([file]);await window.prTheorySource()};
 window.prTheoryShowSource=function(idx=0){
  let item=sourceUnits[idx],target=document.getElementById('reader');if(!item)return;
  target.innerHTML=`<div class="pr-theory-shell"><small>PRIVATE IMPORTED SOURCE · DEVICE-LOCAL</small><h2>Read source text</h2><p class=pr-theory-muted>${escapeHTML(sourceTitle)}. The FB2 has OCR damage: broken word spacing and garbled music notation are in the source file. This reader cannot reliably reconstruct them.</p><label>Choose lesson <select onchange="prTheoryShowSource(+this.value)">${sourceUnits.map((g,i)=>`<option value=${i} ${idx===i?'selected':''}>${escapeHTML(g.label)}</option>`).join('')}</select></label><article class="pr-theory-lesson pr-theory-source">${item.lines.map(p=>`<p>${escapeHTML(p)}</p>`).join('')}</article><button onclick="prTheoryShowSource(${Math.max(0,idx-1)})" ${idx===0?'disabled':''}>Previous</button> <button onclick="prTheoryShowSource(${Math.min(sourceUnits.length-1,idx+1)})" ${idx===sourceUnits.length-1?'disabled':''}>Next</button><p><button onclick="prTheoryGuide()">Open clean study companion</button></p></div>`;
  target.scrollIntoView({behavior:'smooth',block:'start'});
 };
 function insert(){const main=document.getElementById('main');if(!main||!main.querySelector('h2')||!main.textContent.includes('My textbook'))return;
  if(main.querySelector('#pr-native-theory'))return;
  const area=document.createElement('section');area.id='pr-native-theory';area.innerHTML=`<small>BUILT INTO THE APP</small><h3>Music Theory · Reading Room</h3><p>Clean, chapter-by-chapter study lessons on triads, seventh chords, voice leading, accompaniment and melody writing.</p><p><button class=primary onclick="prTheoryGuide()">Read lessons directly in the app</button> <button onclick="prTheorySource()">Open my imported book text</button></p><p class=pr-theory-muted>The clean study companion is original instructional material, not the full copyrighted book. The source text stays private on your iPad and may retain OCR errors.</p>`;
  const div=main.querySelector('section:nth-of-type(2)');if(div)div.insertAdjacentElement('afterend',area);else main.prepend(area);
 }
 new MutationObserver(insert).observe(document.getElementById('main'),{childList:true});
 insert();
})();
