const fs=require('fs');
const goals=require(__dirname+'/goals_fixture.js');
function mk(extraGoals){
  const h=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
  let eng=h.slice(h.indexOf('===CTXENGINE_START==='), h.indexOf('function blocksForDate('));
  eng=eng.slice(eng.indexOf('*/')+2);
  const store={}; const G=goals.concat(extraGoals||[]);
  const TODAY='2026-08-20', YEST='2026-08-19';
  let day={date:TODAY,context:'',decisions:'',friction:'',top3:[]}, prevDay=null, blocked=[];
  const ctx={ read:k=>store[k]!==undefined?JSON.parse(store[k]):null, write:(k,v)=>{store[k]=JSON.stringify(v);},
    KEYS:{lexicon:'lex'}, goalsArr:G, loadGoals(){}, isActive:g=>!g.completed&&!g.incomplete,
    goalHadBlockOn:(gid)=>blocked.includes(gid), linkBlockedReason:()=>null,
    ctxFindDay:d=>d===TODAY?day:(d===YEST?prevDay:null),
    document:{getElementById:()=>null}, esc:s=>String(s==null?'':s) };
  const fn=new Function('V','with(V){'+eng+'\nreturn {ctxCandidates,ctxDismiss,ctxScoreLex,ctxLexFor,ctxAutoTerms,ctxSeedFor,ctxTok};}');
  const api=fn(ctx);
  return { api, set:(c,d,f)=>{day={date:TODAY,context:c,decisions:d||'',friction:f||'',top3:[]};},
           prime:(t3)=>{prevDay=t3?{date:YEST,top3:t3}:null;}, block:ids=>{blocked=ids;},
           run:()=>api.ctxCandidates(TODAY) };
}
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const H=mk(); const go=(txt,dec,fr)=>{ H.set(txt,dec,fr); return H.run(); };
const find=(r,frag)=>r.find(x=>x.goalTitle.toLowerCase().includes(frag.toLowerCase()));
const tierOf=(r,frag)=>{ const x=find(r,frag); return x?x.tier:'none'; };
console.log('── real logged days ──');
t('Aug 19 journal -> stoicism opens', tierOf(go('morning shift, journal use for situation','','situation with a teammate but resolved it'),'Stoicism')==='open');
t('Aug 4 failed stoicism -> suggest only', tierOf(go('work in mroning, soccer game','','friction with a friend and faile dto use stoicism let emotions have say'),'Stoicism')==='suggest');
t('Aug 16 circumstantial -> suggest only', tierOf(go('soccer tournoment lost','','calmed for game, contemplating about how i can be better'),'Stoicism')==='suggest');
t('Aug 5 read -> reading opens', tierOf(go('work, system building, chill time, spa, read'),'Read 4 books')==='open');
t('Jul 26 sauna+ice bath -> recovery opens', tierOf(go('recovvery sauna and ice bath, hockey'),'Recovery Protocol')==='open');
t('Aug 10 instead of doomscroll -> phone opens', tierOf(go('reset in between, chill night','decidec to watch video instead of doomscroll'),'Phone Under')==='open');
t('Aug 17 claude code -> opens', tierOf(go('driving home + claude code in car'),'Claude Code')==='open');
console.log('── one box per goal ──');
let r=go('journal use for situation','','friction with a teammate, resolved');
t('stoicism yields exactly one candidate', r.filter(x=>x.goalTitle.includes('Stoicism')).length===1);
r=go('recovvery sauna and ice bath, cold shower, magnesium');
t('recovery goal yields exactly one candidate', r.filter(x=>x.goalTitle.includes('Recovery Protocol')).length===1);
t('no goal ever appears twice', new Set(r.map(x=>x.gid)).size===r.length);
console.log('── blocked goals leave the pool ──');
H.block(['g20']); r=go('recovvery sauna and ice bath');
t('goal with a block that day is excluded', !find(r,'Recovery Protocol'));
t('other goals still surface', !!find(r,'Discipline Locked'));
H.block([]);
console.log('── invented days ──');
t('cold shower + magnesium opens recovery', tierOf(go('cold shower and magnesium before bed'),'Recovery Protocol')==='open');
t('closed a client opens northmark', tierOf(go('closed my first client for northmark, sent the invoice'),'Northmark')==='open');
t('tfsa deposit opens investing', tierOf(go('moved my paycheque into the tfsa today'),'Investing Accounts')==='open');
t('a run opens the running goal', tierOf(go('went for a run, first one of the programme'),'Running Programme')==='open');
t('20 pages opens reading', tierOf(go('read 20 pages before bed'),'Read 4 books')==='open');
t('meditated opens meditation', tierOf(go('meditated for 10 minutes after waking'),'Meditation')==='open');
t('property viewing opens real estate', tierOf(go('went to see a property listing downtown'),'property')==='open');
t('gym session opens physical shape', tierOf(go('gym session, squat and bench'),'Physical Shape')==='open');
t('unproductive phone day does not open phone', tierOf(go('phone was out of control today, doomscrolling all evening'),'Phone Under')!=='open');
t('bland day surfaces nothing', go('nothing much happened today').length===0);
t('empty day surfaces nothing', go('').length===0);
console.log('── negation and honesty ──');
t('meant to journal does not open', tierOf(go('meant to journal but never did'),'Stoicism')!=='open');
t('skipped the run does not open running', tierOf(go('skipped the run today'),'Running Programme')!=='open');
t('didnt read does not open reading', tierOf(go('didnt read tonight'),'Read 4 books')!=='open');
t('clause break protects the second half', tierOf(go('didnt go to the gym, read 30 pages instead'),'Read 4 books')==='open');
t('generic keyword cannot open (nights)', tierOf(go('another night out at the camp'),'Read 8 to 10')!=='open');
console.log('── a goal the engine has never seen ──');
const H2=mk([{id:'gx',title:'Learn Piano to Grade 3',cat:'Personal Development / 1% Mode',
  checkpoints:[{id:'x1',text:'practice scales daily',done:false},{id:'x2',text:'learn one full piece',done:false}]}]);
H2.set('practiced scales for twenty minutes on the piano','','');
let rx=H2.run();
t('brand-new goal is recognised from its own wording', !!rx.find(x=>x.goalTitle.includes('Piano')));
t('auto-derived phrase can open a box', (rx.find(x=>x.goalTitle.includes('Piano'))||{}).tier==='open');
H2.set('watched a film and went to bed','','');
t('new goal stays quiet on an unrelated day', !H2.run().find(x=>x.goalTitle.includes('Piano')));
const auto=H.api.ctxAutoTerms('Learn Piano to Grade 3');
t('auto bigrams are built from content words', auto.strong.some(x=>x.includes('piano')));
t('auto terms drop stopwords', !auto.weak.includes('to'));
console.log('── ranking and priors ──');
r=go('sauna and ice bath, closed a client for northmark');
t('both domains surface', !!find(r,'Recovery Protocol') && !!find(r,'Northmark'));
t('results are ordered by score', r.every((x,i)=>i===0||r[i-1].score>=x.score));
r=go('journal use for situation','','teammate');
t('unblockable-leaning goal ranks above a blockable tie', r[0].prior>=1);
console.log('── priming from yesterday ──');
H.prime(['stoicism about the teammate thing']); H.set('','','friction with a teammate today');
const primed=H.run(); H.prime(null); H.set('','','friction with a teammate today');
const unprimed=H.run();
const ps=(primed.find(x=>x.goalTitle.includes('Stoicism'))||{score:0}).score;
const us=(unprimed.find(x=>x.goalTitle.includes('Stoicism'))||{score:0}).score;
t("yesterday's priority raises today's score", ps>us);
t('priming still cannot open without a strong trigger', ps<3);
console.log('── dismissal ──');
r=go('recovvery sauna and ice bath');
H.api.ctxDismiss('2026-08-20', find(r,'Recovery Protocol').key.split('::')[0]);
t('dismissed goal disappears for that day', !find(H.run(),'Recovery Protocol'));
t('other goals survive the dismissal', !!find(H.run(),'Discipline Locked'));
console.log(`\nctxengine: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
