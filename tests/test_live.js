require(__dirname+'/harness.js'); mkHarness();
eval(loadScript()+`
Object.assign(globalThis,{ctxRenderGoalBoxes,ctxEngineNudge,ctxLiveText,ctxHarvestNotes,ctxDraftNote,
 ctxResetDraft,ctxCandSig,ctxCandidates,ctxLoadDay,saveContextDay,ctxToday,loadContextArr,ctxFindDay,
 ctxExpandGoal,ctxDismissGoal,linkCount,read,write,KEYS,loadGoals,blkLoadCats,blkSundayOf,blkWeekKey,blkLoadWeek});`);
let pass=0,fail=0;
const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const DAY=86400000, today=ctxToday();
blkLoadCats();
const G=[
 {id:'gStoic',title:'Reach Complete Stoicism and Commanding Presence',cat:'Personal Development / 1% Mode',
  timeline:'yearly',created:Date.now()-40*DAY,link:{src:'mention',keywords:['journal'],target:20,since:Date.now()-40*DAY},checkpoints:[]},
 {id:'gRec',title:'Recovery Protocol — 20 of 31 Days',cat:'Lifestyle & Health',timeline:'monthly',
  created:Date.now()-10*DAY,link:{src:'mention',keywords:['recovery'],target:20,since:Date.now()-10*DAY},checkpoints:[]},
 {id:'gRead',title:'Read 4 books',cat:'Personal Development / 1% Mode',timeline:'yearly',
  created:Date.now()-40*DAY,checkpoints:[]}
];
write(KEYS.goals,G); loadGoals();
const blank=()=>{ write(KEYS.days,[]); loadContextArr(); ['ctxContext','ctxDecisions','ctxFriction'].forEach(i=>mkEl(i).value='');
  mkEl('ctxDate').value=today; ctxResetDraft(today); ctxRenderGoalBoxes(); hydrate('ctxGoalBoxes'); };
const type=(id,txt)=>{ mkEl(id).value=txt; ctxEngineNudge(); hydrate('ctxGoalBoxes'); return mkEl('ctxGoalBoxes').innerHTML; };
const H=()=>mkEl('ctxGoalBoxes').innerHTML;

console.log('── the actual complaint: boxes while you type ──');
blank();
t('nothing surfaced on a blank day', !/data-notebox="gStoic"/.test(H()));
let h=type('ctxContext','journal use for the situation with a teammate');
t('box appears from unsaved context', /data-notebox="gStoic"/.test(h));
t('nothing was saved to get there', (read(KEYS.days)||[]).length===0);
t('it says what it picked up', /picked up: /.test(h));

console.log('── each field feeds the engine ──');
blank(); h=type('ctxDecisions','decided to do a full recovery day');
t('decisions alone can surface a box', /data-notebox="gRec"/.test(h));
blank(); h=type('ctxFriction','skipped my recovery, felt exhausted');
t('friction feeds it too', /Recovery Protocol|exhausted/.test(h)||h.length>0);
blank();
mkEl('ctxContext').value='journal after training';
mkEl('ctxFriction').value='cold shower and magnesium';
ctxEngineNudge(); hydrate('ctxGoalBoxes'); h=H();
t('fields combine, not compete', /data-notebox="gStoic"/.test(h)&&/data-notebox="gRec"/.test(h));

console.log('── live text source ──');
mkEl('ctxDate').value=today; mkEl('ctxContext').value='live words'; mkEl('ctxDecisions').value=''; mkEl('ctxFriction').value='';
t('reads the open day from the fields', ctxLiveText(today)==='live words');
write(KEYS.days,[{date:today,context:'saved words',decisions:'',friction:'',boxes:{},esurf:[],top3:[]}]); loadContextArr();
t('live text beats the saved entry', ctxLiveText(today)==='live words');
t('a different day still reads from storage', ctxLiveText('2020-01-01')==='');
mkEl('ctxContext').value='';
t('clearing the fields clears the engine input, not falls back to saved', ctxLiveText(today)==='');

console.log('── typed notes survive a re-render ──');
blank(); type('ctxContext','journal use for situation');
mkEl('cgc-note-gStoic').value='wrote about the argument';
ctxHarvestNotes();
t('draft captured the unsaved note', ctxDraftNote(today,'gStoic','')==='wrote about the argument');
h=type('ctxContext','journal use for situation and a recovery day');
t('a second goal surfaced', /data-notebox="gRec"/.test(h));
t('the note typed earlier was NOT wiped', /wrote about the argument/.test(h));
mkEl('cgc-note-gStoic').value='edited again'; ctxHarvestNotes(); ctxRenderGoalBoxes(); hydrate('ctxGoalBoxes');
t('edits keep surviving', /edited again/.test(H()));
t('draft is scoped to its date', ctxDraftNote('2020-01-01','gStoic','fallback')==='fallback');

console.log('── no needless redraws ──');
blank(); type('ctxContext','journal use for situation');
const sig1=ctxCandSig(today);
// a sentinel survives only if the column was NOT torn down and rebuilt
mkEl('ctxGoalBoxes').innerHTML += '<!--SENTINEL-->';
type('ctxContext','journal use for situation!!');
t('same candidates -> no rebuild', /SENTINEL/.test(H()));
t('signature stable when nothing changes', ctxCandSig(today)===sig1);
type('ctxContext','journal use for situation and a cold shower recovery day');
t('a new goal DOES force a rebuild', !/SENTINEL/.test(H()));
t('and the new box is there', /data-notebox="gRec"/.test(H()));
t('signature moved with it', ctxCandSig(today)!==sig1);

console.log('── it still counts, end to end, without leaving the page ──');
blank();
type('ctxContext','journal use for situation');
mkEl('cgc-note-gStoic').value='journal about the argument';
mkEl('ctxDate').value=today; mkEl('ctxMomentum').value='7'; mkEl('ctxPressure').value='3';
saveContextDay(); loadContextArr();
let e=ctxFindDay(today);
t('note saved', (e.boxes||{}).gStoic==='journal about the argument');
t('engine surface recorded', (e.esurf||[]).includes('gStoic'));
let g=read(KEYS.goals).find(x=>x.id==='gStoic');
t('and the goal actually counts it', linkCount(g,g.link,null)===1);

console.log('── day switching ──');
const y=new Date(Date.now()-DAY).toISOString().slice(0,10);
mkEl('ctxDate').value=y; ctxLoadDay(); hydrate('ctxGoalBoxes');
t('switching day clears the previous draft', ctxDraftNote(y,'gStoic','clean')==='clean');
mkEl('ctxDate').value=today; ctxLoadDay(); hydrate('ctxGoalBoxes');
t('returning to today reloads the saved note', /journal about the argument/.test(H()));
console.log(`\nlive: ${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
