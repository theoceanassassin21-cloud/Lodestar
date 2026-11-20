require(__dirname+'/harness.js'); mkHarness();
eval(loadScript()+`Object.assign(globalThis,{copyGoalTitles,copyGoalsReview,goalTabLabel,goalsInCurrentTab,linkTextFor,goalLinkList,loadGoals,read,write,KEYS,blkLoadCats,blkSundayOf,blkWeekKey,blkLoadWeek,isActive});
globalThis.__setTab=(t,c)=>{ activeTier=t; if(c!==undefined) activeCat=c; };`);
__setTab('all','all');
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const DAY=86400000; blkLoadCats();
const mon=blkSundayOf(new Date()); const KEY=blkWeekKey(mon);
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const today=iso(new Date()), dIdx=(new Date().getDay()+6)%7;
const G=[
 {id:'gRun',title:'Build and Start Running Programme',cat:'Athletic / Soccer',timeline:'monthly',
  created:Date.now()-10*DAY,link:{src:'soccer',type:'training',target:3,since:Date.now()-10*DAY},
  checkpoints:[{id:'r1',text:'Research sprint programme',done:true},
               {id:'r2',text:'complete first run by end of week 2',done:false,
                link:{src:'mention',keywords:['run','running'],target:1,since:Date.now()-10*DAY}},
               {id:'r3',text:'run consistently weeks 3 and 4',done:false}]},
 {id:'gRead',title:'Read 8 to 10 Nights This Month',cat:'Personal Development / 1% Mode',timeline:'monthly',
  created:Date.now()-10*DAY,link:{src:'mention',keywords:['read','nights'],target:8,since:Date.now()-10*DAY},checkpoints:[]},
 {id:'gPlain',title:'Poubel Silver Tax-Optimiser Set',cat:'Future Dream Purchases',timeline:'yearly',
  created:Date.now()-10*DAY,checkpoints:[]},
 {id:'gMet',title:'Recovery Protocol — 20 of 31 Days',cat:'Lifestyle & Health',timeline:'monthly',
  created:Date.now()-10*DAY,link:{src:'mention',keywords:['sauna'],target:1,since:Date.now()-10*DAY},checkpoints:[]},
 {id:'gDead',title:'Finished thing',cat:'Athletic / Soccer',timeline:'monthly',created:Date.now()-10*DAY,completed:true,checkpoints:[]}
];
write(KEYS.goals,G); loadGoals();
write(KEY,[{id:'b1',placed:true,day:dIdx,start:600,end:660,type:'work',label:'Solo run',goals:['gRun'],source:'mode',done:true}]);
blkLoadWeek();
write(KEYS.days,[{date:today,context:'x',boxes:{gRead:'read 20 pages',gMet:'sauna and ice bath'},esurf:['gRead','gMet']}]);
global.__clip.text=''; copyGoalTitles();
const out=global.__clip.text;
// scope assertions to one goal's block — a loose regex just runs into the next goal
const section=title=>{ const p=out.split('\n- ').find(x=>x.startsWith(title)); return p||''; };

console.log('── titles still usable verbatim ──');
t('copied something', out.length>0);
t('each goal on its own "- " line', /\n- Build and Start Running Programme\n/.test(out));
t('title line carries nothing but the title', !/- Build and Start Running Programme .+/.test(out));
t('instruction says copy verbatim', /exactly as written after "- "/.test(out));
t('instruction warns off the indented lines', /never paste those as a goal name/.test(out));
t('completed goals excluded', !out.includes('Finished thing'));
t('all three active goals present', ['Build and Start Running Programme','Read 8 to 10 Nights This Month','Poubel Silver Tax-Optimiser Set'].every(x=>out.includes('- '+x)));

console.log('── the links are now in there ──');
t('goal-level session link described', /goal tracks solo training sessions/i.test(out));
t('its progress is shown', /0 of 3|1 of 3/.test(out));
t('remaining count is spelled out', /to go/.test(out));
t('mention link lists its keywords', /keywords: read, nights/.test(out));
t('milestone-level link included', /milestone \u201ccomplete first run by end of week 2\u201d tracks/.test(out));
t('milestone link type described', /daily-log mention \u00b7 keywords: run, running/.test(out));
t('a met link is marked met, not "to go"', /1 of 1 total \u00b7 met/.test(out));
t('an unmet link is not marked met', /0 of 3 total \u00b7 3 to go|1 of 3 total \u00b7 2 to go/.test(out));

console.log('── planning context ──');
t('timeline included', /monthly/i.test(out));
t('milestone progress included', /1\/3 milestones/.test(out));
t('unlinked open milestones listed', /open milestones with no link: .*run consistently weeks 3 and 4/.test(out));
t('block hint for a soccer goal', /suggested block: soccer category/.test(out));
t('block hint carries a duration', /~\d+ min/.test(out));
t('no invented category for a Purchases goal', !/suggested block/.test(section('Poubel Silver Tax-Optimiser Set')));
t('but soccer goal does get one', /suggested block/.test(section('Build and Start Running Programme')));

console.log('── goals with no links ──');
t('a linkless goal still appears', out.includes('- Poubel Silver Tax-Optimiser Set'));
t('and claims no tracking', !/tracks /.test(section('Poubel Silver Tax-Optimiser Set')));
t('while a linked goal does claim tracking', /tracks /.test(section('Read 8 to 10 Nights This Month')));

console.log('── link describer ──');
t('mention link', /daily-log mention/.test(linkTextFor({src:'mention',keywords:['a','b']})));
t('number link names its unit', linkTextFor({src:'number',unit:'km'}).includes('km'));
t('session link names the type', linkTextFor({src:'soccer',type:'gym'}).toLowerCase().includes('gym'));
t('null link is empty, not a crash', linkTextFor(null)==='');
t('mention link with no keywords says so', /none set/.test(linkTextFor({src:'mention',keywords:[]})));

console.log('── safety ──');
write(KEYS.goals,[]); loadGoals(); global.__clip.text=''; copyGoalTitles();
t('no goals copies nothing', global.__clip.text==='');
write(KEYS.goals,[{id:'gx',title:'Odd one',cat:'',timeline:'monthly',created:Date.now(),checkpoints:null,link:{src:'mention',target:2}}]);
loadGoals(); let threw=false; try{ global.__clip.text=''; copyGoalTitles(); }catch(e){ threw=true; }
t('malformed goal does not throw', !threw);
t('and still gets exported', global.__clip.text.includes('- Odd one'));
console.log('\u2500\u2500 the export follows the page \u2500\u2500');
const TG=[
 {id:'w1',title:'Weekly thing',cat:'Athletic / Soccer',timeline:'weekly',created:Date.now()-2*DAY,checkpoints:[]},
 {id:'m1',title:'Monthly thing',cat:'Athletic / Soccer',timeline:'monthly',created:Date.now()-2*DAY,checkpoints:[]},
 {id:'m2',title:'Monthly business thing',cat:'Business & Finance',timeline:'monthly',created:Date.now()-2*DAY,checkpoints:[]},
 {id:'y1',title:'Yearly thing',cat:'Personal Development / 1% Mode',timeline:'yearly',created:Date.now()-2*DAY,checkpoints:[]},
 {id:'d1',title:'Done thing',cat:'Athletic / Soccer',timeline:'monthly',created:Date.now()-2*DAY,completed:true,checkpoints:[]}
];
write(KEYS.goals,TG); loadGoals();
const grab=(tier,cat)=>{ __setTab(tier,cat===undefined?'all':cat); global.__clip.text=''; copyGoalTitles(); return global.__clip.text; };
let o=grab('weekly');
t('weekly tab copies only weekly', o.includes('- Weekly thing')&&!o.includes('- Monthly thing')&&!o.includes('- Yearly thing'));
t('weekly header names the tab', /Weekly \(active\) \(1\)/.test(o));
o=grab('monthly');
t('monthly tab copies only monthly', o.includes('- Monthly thing')&&o.includes('- Monthly business thing')&&!o.includes('- Weekly thing'));
t('monthly header counts them', /Monthly \(active\) \(2\)/.test(o));
o=grab('yearly');
t('yearly tab copies only yearly', o.includes('- Yearly thing')&&!o.includes('- Monthly thing'));
o=grab('all');
t('all tab copies every active goal', ['Weekly thing','Monthly thing','Monthly business thing','Yearly thing'].every(x=>o.includes('- '+x)));
t('all tab still excludes completed', !o.includes('- Done thing'));
t('all header says Active', /Active \(4\)/.test(o));
o=grab('completed');
t('completed tab copies the completed goal', o.includes('- Done thing'));
t('completed tab excludes active ones', !o.includes('- Monthly thing'));
console.log('\u2500\u2500 category filter narrows it too \u2500\u2500');
o=grab('monthly','Business & Finance');
t('category filter applies', o.includes('- Monthly business thing')&&!o.includes('- Monthly thing\n'));
t('header names the category', /Monthly \(active\) \u00b7 Business/.test(o));
o=grab('all','Athletic / Soccer');
t('all + category filters correctly', o.includes('- Weekly thing')&&o.includes('- Monthly thing')&&!o.includes('- Yearly thing'));
console.log('\u2500\u2500 empty tab \u2500\u2500');
write(KEYS.goals,[TG[0]]); loadGoals();
o=grab('yearly');
t('an empty tab copies nothing', o==='');
console.log('\u2500\u2500 both exports agree on scope \u2500\u2500');
write(KEYS.goals,TG); loadGoals(); __setTab('monthly','all');
t('tab label is shared', goalTabLabel()==='Monthly (active)');
t('review export sees the same goals', goalsInCurrentTab().length===2);
global.__clip.text=''; copyGoalsReview(); const rev=global.__clip.text;
global.__clip.text=''; copyGoalTitles(); const blk=global.__clip.text;
t('review and block exports cover the same goals',
  ['Monthly thing','Monthly business thing'].every(x=>rev.includes(x)&&blk.includes(x))
  && !rev.includes('Weekly thing') && !blk.includes('Weekly thing'));

console.log(`\ngoalcopy: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
