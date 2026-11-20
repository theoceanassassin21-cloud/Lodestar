require(__dirname+'/harness.js'); mkHarness();
eval(loadScript()+`Object.assign(globalThis,{blkDoImport,blkResolveCat,blkFillCats,blkGuessCategory,blkWeekKey,blkSundayOf,blkLoadCats,blkLoadWeek,read,write,KEYS});
globalThis.__setWeek=d=>{blkWeekStart=d;}; globalThis.__cats=()=>blkCats;`);
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const mon=blkSundayOf(new Date()); __setWeek(mon); blkLoadCats();
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const day=n=>{const d=new Date(mon);d.setDate(mon.getDate()+n);return iso(d);};
const KEY=blkWeekKey(mon);
const reset=()=>{ write(KEY,[]); blkLoadWeek(); };
const imp=arr=>{ mkEl('bImpText').value=JSON.stringify(arr); blkDoImport(); };
const cal=()=>read(KEY).filter(b=>b.source==='gcal');
const find=l=>cal().find(b=>b.label===l);

console.log('── the reported bug ──');
reset();
imp([{date:day(0),start:"09:30",end:"10:20",title:"MATH 1ZA3 Lecture",category:"study"},
     {date:day(1),start:"14:00",end:"15:00",title:"Coach meeting",category:"study"},
     {date:day(2),start:"11:00",end:"12:00",title:"Team practice",category:"study"}]);
t('every event honours the category given', cal().every(b=>b.category==='study'));
t('a title that screams soccer still obeys the data', find('Team practice').category==='study');
t('a title containing "coach" still obeys the data', find('Coach meeting').category==='study');
t('nothing became coaching', !cal().some(b=>b.category==='coaching'));

console.log('── no category given -> no category ──');
reset();
imp([{date:day(0),start:"09:00",end:"10:00",title:"Coaching session"},
     {date:day(1),start:"11:00",end:"12:00",title:"Team practice"},
     {date:day(2),start:"13:00",end:"14:00",title:"Dentist"}]);
t('no guessing from a coaching-ish title', find('Coaching session').category===null);
t('no guessing from a soccer-ish title', find('Team practice').category===null);
t('a neutral title stays uncategorised', find('Dentist').category===null);
t('every imported block is uncategorised', cal().every(b=>b.category===null));

console.log('── resolving the named category ──');
t('matches by id', blkResolveCat('study')==='study');
t('matches by display name', blkResolveCat('Soccer')==='soccer');
t('case-insensitive', blkResolveCat('NORTHMARK')==='northmark');
t('trims whitespace', blkResolveCat('  gym  ')==='gym');
t('unknown name yields no category, not a guess', blkResolveCat('university')===null);
t('empty yields none', blkResolveCat('')===null && blkResolveCat(null)===null);

console.log('── an unrecognised category is reported, not silently dropped ──');
reset();
imp([{date:day(0),start:"09:00",end:"10:00",title:"Lecture",category:"university"}]);
t('block imported anyway', !!find('Lecture'));
t('with no category rather than a wrong one', find('Lecture').category===null);

console.log('── "cat" also accepted ──');
reset(); imp([{date:day(0),start:"09:00",end:"10:00",title:"Lift",cat:"gym"}]);
t('cat field works as well as category', find('Lift').category==='gym');

console.log('── merge behaviour ──');
reset(); imp([{date:day(0),start:"09:00",end:"10:00",title:"Lecture",category:"study"}]);
let arr=read(KEY); arr.find(b=>b.label==='Lecture').category='northmark'; write(KEY,arr); blkLoadWeek();
imp([{date:day(0),start:"11:00",end:"12:00",title:"Lecture"}]);
t('re-import without a category keeps your hand-set one', find('Lecture').category==='northmark');
t('and still reschedules', find('Lecture').start===11*60);
imp([{date:day(0),start:"11:00",end:"12:00",title:"Lecture",category:"study"}]);
t('an explicit category in the paste overrides', find('Lecture').category==='study');
imp([{date:day(0),start:"11:00",end:"12:00",title:"Lecture",category:""}]);
t('an empty category string is treated as "not specified"', find('Lecture').category==='study');

console.log('── the display regression ──');
blkFillCats(null);
let h=mkEl('bfCat').innerHTML;
t('there is an explicit no-category option', /value="" selected/.test(h));
t('it is the first option', h.indexOf('value=""')<h.indexOf('value="coaching"'));
t('so an unset category no longer shows as the first category', mkEl('bfCat').value==='');
blkFillCats('gym'); h=mkEl('bfCat').innerHTML;
t('a real category is still selected properly', /value="gym" selected/.test(h));
t('and the none option is not selected', !/value="" selected/.test(h));
t('select value matches', mkEl('bfCat').value==='gym');

console.log('── guessing still available where it was intended ──');
t('blkGuessCategory itself is unchanged', blkGuessCategory('Coaching session')==='coaching');
console.log(`\nimpcat: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
