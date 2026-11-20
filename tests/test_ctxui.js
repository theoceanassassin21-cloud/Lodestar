require(__dirname+'/harness.js'); const _ls=mkHarness();
eval(loadScript()+`Object.assign(globalThis,{ctxRenderGoalBoxes,ctxBoxCard,ctxExpandGoal,ctxAddGoalBox,ctxDismissGoal,ctxCandidates,linkCount,goalHadBlockOn,saveContextDay,ctxToday,loadContextArr,ctxFindDay,ctxResetDraft,blkWeekKey,blkSundayOf,blkLoadCats,blkLoadWeek,read,write,KEYS,loadGoals});`);
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const DAY=86400000, today=ctxToday();
const mon=blkSundayOf(new Date()); blkLoadCats(); const KEY=blkWeekKey(mon), dIdx=(new Date().getDay()+6)%7;
const G=[
 {id:'gStoic',title:'Reach Complete Stoicism and Commanding Presence',cat:'Personal Development / 1% Mode',
  timeline:'yearly',created:Date.now()-40*DAY,link:{src:'mention',keywords:['journal'],target:20,since:Date.now()-40*DAY},
  checkpoints:[{id:'c1',text:'process setbacks without dwelling',done:false}]},
 {id:'gRun',title:'Build and Start Running Programme',cat:'Athletic / Soccer',timeline:'monthly',
  created:Date.now()-10*DAY,checkpoints:[{id:'r1',text:'complete first run by end of week 2',done:false}]},
 {id:'gRead',title:'Read 4 books',cat:'Personal Development / 1% Mode',timeline:'yearly',
  created:Date.now()-40*DAY,checkpoints:[{id:'b1',text:'2 read',done:false}]}];
const setDay=(ctx,boxes,esurf)=>{ write(KEYS.days,[{date:today,context:ctx,decisions:'',friction:'',momentum:7,pressure:3,boxes:boxes||{},esurf:esurf||[],top3:[]}]); loadContextArr();
  mkEl('ctxContext').value=ctx||''; mkEl('ctxDecisions').value=''; mkEl('ctxFriction').value=''; ctxResetDraft(today); };
const render=()=>{ mkEl('ctxDate').value=today; ctxRenderGoalBoxes(); hydrate('ctxGoalBoxes'); return mkEl('ctxGoalBoxes').innerHTML; };
console.log('── engine boxes appear in the log ──');
write(KEYS.goals,G); loadGoals(); write(KEY,[]); blkLoadWeek();
setDay('journal use for situation after the argument');
let h=render();
t('stoicism box surfaces from the context', /data-notebox="gStoic"/.test(h));
t('it is marked as an engine box', /ctx-goal-card engine/.test(h));
t('it says what it picked up', /picked up: /.test(h));
t('it is flagged so the note can count', /data-esurf="gStoic"/.test(h));
t('it can be dismissed', /ctxDismissGoal\('gStoic'\)/.test(h));
console.log('── the whole point: an engine note counts ──');
setDay('journal use for situation', {gStoic:'journalled about the argument'}, []);
let g=read(KEYS.goals)[0];
t('without the surface flag the note does NOT count', linkCount(g,g.link,null)===0);
setDay('journal use for situation', {gStoic:'journalled about the argument'}, ['gStoic']);
g=read(KEYS.goals)[0];
t('engine-surfaced note DOES count, with no block', linkCount(g,g.link,null)===1);
t('and the goal genuinely had no block that day', !goalHadBlockOn('gStoic',today));
console.log('── saving records the surface flag ──');
setDay('journal use for situation', {}, []); render();
mkEl('cgc-note-gStoic').value='wrote it out tonight';
mkEl('ctxDate').value=today; mkEl('ctxMomentum').value='7'; mkEl('ctxPressure').value='3';
saveContextDay(); loadContextArr();
let e=ctxFindDay(today);
t('the note was saved', (e.boxes||{}).gStoic==='wrote it out tonight');
t('the goal was recorded as engine-surfaced', (e.esurf||[]).includes('gStoic'));
setDay('journal use for situation', {}, []); render(); mkEl('cgc-note-gStoic').value='';
saveContextDay(); loadContextArr(); e=ctxFindDay(today);
t('an empty box does not get flagged', !((e.esurf||[]).includes('gStoic')));
console.log('── suggestions and the manual fallback ──');
setDay('lost the final, tough game, contemplating it after');
h=render();
t('circumstantial evidence gives a suggestion chip', /ctx-sug/.test(h));
ctxExpandGoal('gStoic'); hydrate('ctxGoalBoxes'); h=mkEl('ctxGoalBoxes').innerHTML;
t('tapping a suggestion opens the box', /data-notebox="gStoic"/.test(h));
setDay('nothing at all happened today'); h=render();
t('a blank day still offers the manual picker', /ctx-picker/.test(h));
t('the picker lists active goals', /value="gRead"/.test(h));
ctxAddGoalBox({value:'gRead'}); hydrate('ctxGoalBoxes'); h=mkEl('ctxGoalBoxes').innerHTML;
t('manually added goal gets a box', /data-notebox="gRead"/.test(h));
t('manual box is labelled as yours', /added by you/.test(h));
t('manual box can still count', /data-esurf="gRead"/.test(h));
console.log('── dismissal ──');
setDay('journal use for situation'); render(); ctxDismissGoal('gStoic');
hydrate('ctxGoalBoxes'); h=mkEl('ctxGoalBoxes').innerHTML;
t('dismissed box disappears', !/data-notebox="gStoic"/.test(h));
t('dismissed goal is still reachable by hand', /value="gStoic"/.test(h));
console.log('── block boxes still work ──');
write(KEY,[{id:'b1',placed:true,day:dIdx,start:600,end:660,type:'work',label:'Solo run',goals:['gRun'],source:'mode'}]);
blkLoadWeek(); setDay('went for a run this morning'); h=render();
t('block-linked goal shows under Today\u2019s focus', /Today\u2019s focus/.test(h)&&/Running Programme/.test(h));
t('a goal with a block is not duplicated by the engine', (h.match(/data-notebox="gRun"/g)||[]).length===1);
console.log(`\nctxui: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
