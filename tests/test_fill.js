require(__dirname+'/harness.js'); mkHarness();
eval(loadScript()+`Object.assign(globalThis,{ctxParseFill,ctxImpResolve,ctxApplyFill,ctxFillFromClaude,ctxFillKit,ctxCopyFillKit,
 ctxImpAppend,ctxFindDay,loadContextArr,ctxToday,ctxRenderGoalBoxes,ctxResetDraft,linkCount,goalHadBlockOn,
 loadGoals,loadHabits,read,write,KEYS,milestoneMet});`);
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const DAY=86400000, D='2026-11-20';
const G=()=>[
 {id:'gS',title:'Reach Complete Stoicism and Commanding Presence',cat:'Personal Development / 1% Mode',timeline:'yearly',created:Date.now()-20*DAY,
  link:{src:'mention',keywords:['journal'],target:20,since:Date.now()-20*DAY},
  checkpoints:[{id:'s1',text:'process setbacks without dwelling',done:false},{id:'s2',text:'well-spoken and composed in every room',done:false}]},
 {id:'gR4',title:'Read 4 books',cat:'Personal Development / 1% Mode',timeline:'yearly',created:Date.now()-20*DAY,
  checkpoints:[{id:'r1',text:'1 read',done:true},{id:'r2',text:'2 read',done:false},{id:'r3',text:'3 read',done:false}]},
 {id:'gR8',title:'Read 8 to 10 Nights This Month',cat:'Personal Development / 1% Mode',timeline:'monthly',created:Date.now()-5*DAY,
  link:{src:'mention',keywords:['read','pages'],target:8,since:Date.now()-5*DAY},
  checkpoints:[{id:'n1',text:'15 pages minimum per session',done:false,link:{src:'mention',keywords:['pages'],target:3,since:Date.now()-5*DAY}}]},
 {id:'gRun',title:'Build and Start Running Programme',cat:'Athletic / Soccer',timeline:'monthly',created:Date.now()-5*DAY,checkpoints:[]},
 {id:'gOld',title:'Old finished thing',cat:'Athletic / Soccer',timeline:'monthly',created:Date.now()-5*DAY,completed:true,checkpoints:[]}
];
const H=()=>[{id:'h1',name:'Meditate',days:'1111111',ticks:{},created:1},{id:'h2',name:'Cold shower',days:'1111111',ticks:{},created:1},
            {id:'h3',name:'Read 10 pages',days:'1111111',ticks:{},created:1}];
const reset=(days)=>{ write(KEYS.goals,G()); write(KEYS.habits,H()); write(KEYS.days,days||[]);
  loadGoals(); loadHabits(); loadContextArr();
  ['ctxContext','ctxDecisions','ctxFriction','ctxTop1','ctxTop2','ctxTop3','ctxFillText'].forEach(i=>mkEl(i).value='');
  mkEl('ctxDate').value='2026-11-01'; ctxResetDraft('2026-11-01'); };
const day=()=>{ loadContextArr(); return ctxFindDay(D)||{}; };
const goal=id=>read(KEYS.goals).find(g=>g.id===id);
const habit=id=>read(KEYS.habits).find(h=>h.id===id);
const block=o=>JSON.stringify(Object.assign({lodestar:1,date:D},o));

console.log('── reading what Claude sends ──');
t('plain JSON parses', !!ctxParseFill(block({context:'x'})).obj);
t('a fenced block wrapped in prose parses', !!ctxParseFill('Here you go:\n```json\n'+block({context:'x'})+'\n```\nhave a good night').obj);
t('a cut-off block is refused', !!ctxParseFill('{"lodestar":1,"context":"x"').err);
t('no block at all is refused', !!ctxParseFill('I had a good day').err);
t('an array is refused', !!ctxParseFill('[1,2]').err);

console.log('── matching names to goals ──');
reset(); const act=read(KEYS.goals).filter(g=>!g.completed);
const T=g=>g.title;
t('matches by id', ctxImpResolve('gS',act,T).item.id==='gS');
t('matches the exact title', ctxImpResolve('Read 4 books',act,T).item.id==='gR4');
t('ignores case and punctuation', ctxImpResolve('read 4 books!',act,T).item.id==='gR4');
t('a unique partial name matches', ctxImpResolve('running programme',act,T).item.id==='gRun');
t('"read" is ambiguous, not guessed', ctxImpResolve('read',act,T).err==='ambiguous');
t('an unknown goal is unmatched', ctxImpResolve('learn piano',act,T).err==='none');
t('completed goals are not candidates', ctxImpResolve('Old finished thing',act,T).err==='none');

console.log('── filling the daily log ──');
reset();
let r=ctxApplyFill({date:D,momentum:7,pressure:'4',energy:12,sleep:7.4,context:'Lecture, then the library',
  decisions:'Skipped going out to study',friction:'Tired after practice',top3:['Finish the case study','Gym']});
let e=day();
t('the day was created', e.date===D);
t('momentum set', e.momentum===7);
t('a number sent as text still works', e.pressure===4);
t('out-of-range energy is clamped to 10', e.energy===10);
t('sleep rounds to the quarter hour', e.sleep===7.5);
t('context filled', e.context==='Lecture, then the library');
t('decisions and friction filled', e.decisions==='Skipped going out to study' && e.friction==='Tired after practice');
t('top 3 filled', JSON.stringify(e.top3)==='["Finish the case study","Gym"]');
t('report counts all 8 fields', r.fields.length===8);

console.log('── merging, never deleting ──');
ctxApplyFill({date:D,context:'Northmark call in the evening',top3:['Gym','Call Ali','Read','Laundry']});
e=day();
t('new context is appended', e.context==='Lecture, then the library. Northmark call in the evening');
t('existing ratings untouched when not sent', e.momentum===7 && e.pressure===4);
t('duplicate top-3 item ignored, empty slot filled', JSON.stringify(e.top3)==='["Finish the case study","Gym","Call Ali"]');
r=ctxApplyFill({date:D,top3:['Laundry']});
t('a 4th priority is reported, not squeezed in', r.skipped.length===1 && day().top3.length===3);
const before=JSON.stringify(day());
r=ctxApplyFill({date:D,context:'Lecture, then the library',decisions:'Skipped going out to study'});
t('pasting the same text twice adds nothing', day().context===JSON.parse(before).context && day().decisions===JSON.parse(before).decisions);
t('and the report says so', r.fields.length===0);

console.log('── goal notes that actually count ──');
reset();
r=ctxApplyFill({date:D,goals:[{id:'gS',note:'Used my journal after a tough loss'},{goal:'Read 8 to 10 Nights This Month',note:'read 20 pages before bed'}]});
e=day();
t('note written into the goal’s own box', e.boxes.gS==='Used my journal after a tough loss');
t('note found by goal name too', e.boxes.gR8==='read 20 pages before bed');
t('both goals marked so their notes can count', e.esurf.includes('gS') && e.esurf.includes('gR8'));
t('no block that day', !goalHadBlockOn('gS',D));
let g=goal('gS');
t('the stoicism link counts it', linkCount(g,g.link,null)===1);
g=goal('gR8');
t('the reading link counts it', linkCount(g,g.link,null)===1);
t('other goals get no box', !('gRun' in e.boxes));
ctxApplyFill({date:D,goals:[{id:'gS',note:'Stayed composed in the team meeting'}]});
t('a second note for the same goal is appended', day().boxes.gS==='Used my journal after a tough loss. Stayed composed in the team meeting');
r=ctxApplyFill({date:D,goals:[{goal:'read',note:'x'},{goal:'learn piano',note:'y'}]});
t('ambiguous goal reported, not applied', r.unmatched.some(u=>/read.*ambiguous/.test(u)));
t('unknown goal reported', r.unmatched.some(u=>/learn piano/.test(u)));
t('neither wrote a note anywhere', !Object.values(day().boxes).some(v=>v==='x'||v==='y'));

console.log('── milestones, only when explicit ──');
reset();
r=ctxApplyFill({date:D,goals:[{id:'gR4',note:'Finished my second book',milestones_done:['r2']}]});
t('plain milestone ticked done', goal('gR4').checkpoints.find(c=>c.id==='r2').done===true);
t('only that one', goal('gR4').checkpoints.find(c=>c.id==='r3').done===false);
t('reported', r.milestones===1);
r=ctxApplyFill({date:D,milestones_done:[{goal:'Read 8 to 10 Nights This Month',milestone:'15 pages minimum per session'}]});
const lc=goal('gR8').checkpoints[0];
t('a linked milestone is set as a manual override', lc.manualDone===true);
t('and survives a recompute', milestoneMet(goal('gR8'),lc)===true && lc.done===true);
r=ctxApplyFill({date:D,goals:[{id:'gR4',milestones_done:['r2']}]});
t('ticking an already-done milestone counts nothing', r.milestones===0);
r=ctxApplyFill({date:D,goals:[{id:'gS',milestones_done:['composed']}]});
t('a partial milestone name resolves when unique', goal('gS').checkpoints.find(c=>c.id==='s2').done===true);
r=ctxApplyFill({date:D,goals:[{id:'gR4',milestones_done:['read']}]});
t('an ambiguous milestone is reported, nothing ticked', r.milestones===0 && r.unmatched.length===1 && goal('gR4').checkpoints.find(c=>c.id==='r3').done===false);

console.log('── habit ticks ──');
reset();
r=ctxApplyFill({date:D,habits:['h1','Cold shower','meditation app','Read 10 pages']});
t('ticked by id', habit('h1').ticks[D]===1);
t('ticked by name', habit('h2').ticks[D]===1 && habit('h3').ticks[D]===1);
t('unknown habit reported', r.unmatched.some(u=>/meditation app/.test(u)));
t('count is right', r.habits===3);
r=ctxApplyFill({date:D,habits:['h1']});
t('re-ticking counts nothing', r.habits===0);
const hs=read(KEYS.habits); hs[1].ticks[D]=2; write(KEYS.habits,hs);
ctxApplyFill({date:D,habits:['h2']});
t('an excused day becomes done when you say you did it', habit('h2').ticks[D]===1);
t('other days untouched', Object.keys(habit('h1').ticks).length===1);

console.log('── unsaved typing on screen survives ──');
reset();
mkEl('ctxDate').value=D; ctxResetDraft(D);
mkEl('ctxContext').value='Typed this but never hit save';
mkEl('cgc-note-gRun').value='ran 3k'; mkEl('cgc-note-gRun').dataset.notebox='gRun'; mkEl('cgc-note-gRun').dataset.esurf='gRun';
ctxApplyFill({date:D,context:'Gym with the boys'});
e=day();
t('on-screen context kept and merged', e.context==='Typed this but never hit save. Gym with the boys');
t('on-screen goal note kept', e.boxes.gRun==='ran 3k');
t('and still counts as surfaced', e.esurf.includes('gRun'));
reset([{date:D,context:'Saved earlier',boxes:{gRun:'ran 2k'},esurf:['gRun'],momentum:6}]);
ctxApplyFill({date:D,goals:[{id:'gS',note:'journal'}]});
e=day();
t('a different day’s screen does not leak in', e.context==='Saved earlier');
t('existing notes for other goals are kept', e.boxes.gRun==='ran 2k' && e.esurf.includes('gRun'));
t('existing rating kept', e.momentum===6);

console.log('── the date ──');
reset(); mkEl('ctxDate').value='2026-11-18';
r=ctxApplyFill({context:'no date given'});
t('no date falls back to the day on screen', r.date==='2026-11-18');
r=ctxApplyFill({date:'next tuesday',context:'bad date'});
t('a non-ISO date falls back too', r.date==='2026-11-18');

console.log('── the button, end to end ──');
reset();
mkEl('ctxFillText').value='Sure:\n```\n'+block({momentum:8,context:'Good day',goals:[{id:'gS',note:'journal'},{goal:'nope',note:'z'}],habits:['h1']})+'\n```';
ctxFillFromClaude();
const res=mkEl('ctxFillResult');
t('the log was filled', day().momentum===8 && day().context==='Good day');
t('the form switched to that day', mkEl('ctxDate').value===D);
t('the result names what happened', /2 fields/.test(res.innerHTML) && /1 goal note/.test(res.innerHTML) && /1 habit/.test(res.innerHTML));
t('unmatched goal is listed for you', /Not matched/.test(res.innerHTML) && /nope/.test(res.innerHTML));
t('text is kept when something didn’t match', mkEl('ctxFillText').value.length>0);
reset();
mkEl('ctxFillText').value=block({context:'clean'}); ctxFillFromClaude();
t('text clears when everything landed', mkEl('ctxFillText').value==='');
reset([{date:D,context:'keep me'}]);
mkEl('ctxFillText').value='{"lodestar":1,"context":"cut'; ctxFillFromClaude();
t('a broken paste shows an error', /err/.test(mkEl('ctxFillResult').className));
t('and changes nothing', day().context==='keep me');

console.log('── the kit Claude gets ──');
reset(); mkEl('ctxDate').value=D;
const kit=ctxFillKit();
t('dated', kit.includes(D));
t('lists active goals with ids', kit.includes('[gS] Reach Complete Stoicism') && kit.includes('[gRun] Build and Start'));
t('leaves out completed goals', !kit.includes('Old finished thing'));
t('includes the keywords that make links count', kit.includes('log keywords: journal') && kit.includes('log keywords: read, pages'));
t('lists open milestones only', kit.includes('[r2] 2 read') && !kit.includes('[r1] 1 read'));
t('lists habits with ids', kit.includes('[h2] Cold shower'));
t('says never invent', /Never invent/.test(kit));
t('says milestones only when clearly finished', /clearly said it is finished/.test(kit));
t('carries the format', kit.includes('"milestones_done"') && kit.includes('"habits"'));
global.__clip.text=''; ctxCopyFillKit();
t('copy button puts the kit on the clipboard', global.__clip.text===ctxFillKit());

console.log(`\nfill: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
