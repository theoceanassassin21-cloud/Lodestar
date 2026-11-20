require(__dirname+'/harness.js'); mkHarness();
eval(loadScript()+`Object.assign(globalThis,{blkTimeOptions,blkDurOptions,blkTimeBand,blkFmtTime,blkDoImport,blkWeekKey,blkSundayOf,blkLoadCats,blkLoadWeek,read,write,KEYS,BLK_SLOT,BLK_DAY_START,BLK_DAY_END});
globalThis.__setWeek=d=>{blkWeekStart=d;}; globalThis.__blocks=()=>blkBlocks;`);
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const mon=blkSundayOf(new Date()); __setWeek(mon); blkLoadCats();
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const day=n=>{const d=new Date(mon);d.setDate(mon.getDate()+n);return iso(d);};
const KEY=blkWeekKey(mon);
const imp=arr=>{ mkEl('bImpText').value=JSON.stringify(arr); blkDoImport(); };
const cal=()=>read(KEY).filter(b=>b.source==='gcal');
const find=l=>cal().find(b=>b.label===l);

console.log('── the reported bug: a 50-minute class ──');
write(KEY,[]); blkLoadWeek();
imp([{date:day(0),start:"09:30",end:"10:20",title:"MATH 1ZA3 Lecture"}]);
let b=find('MATH 1ZA3 Lecture');
t('the stored end time is correct', b.end===620);
t('the stored start time is correct', b.start===570);
const sel=mkEl('bfEnd'); blkTimeOptions(sel,b.end);
t('the end select can represent 10:20', sel.innerHTML.includes('value="620"'));
t('10:20 is the selected option', /value="620" selected/.test(sel.innerHTML));
t('the select value is 10:20, not 5 AM', sel.value==='620');
t('it is labelled correctly', sel.innerHTML.includes('>10:20 AM<'));

console.log('── ordering is preserved ──');
const vals=(sel.innerHTML.match(/value="(\d+)"/g)||[]).map(x=>+x.match(/\d+/)[0]);
t('options are in chronological order', vals.every((v,i)=>i===0||vals[i-1]<v));
t('10:20 sits between 10:15 and 10:30', vals[vals.indexOf(620)-1]===615 && vals[vals.indexOf(620)+1]===630);
t('it lands in the Morning band', /label="Morning"[\s\S]*?value="620"[\s\S]*?<\/optgroup>/.test(sel.innerHTML));
t('optgroups stay balanced', (sel.innerHTML.match(/<optgroup/g)||[]).length===(sel.innerHTML.match(/<\/optgroup>/g)||[]).length);

console.log('── on-grid times unaffected ──');
blkTimeOptions(sel,630);
t('10:30 still selects normally', /value="630" selected/.test(sel.innerHTML));
t('no duplicate option added', (sel.innerHTML.match(/value="630"/g)||[]).length===1);
const n1=(sel.innerHTML.match(/<option/g)||[]).length;
blkTimeOptions(sel,645);
t('option count stable for on-grid values', (sel.innerHTML.match(/<option/g)||[]).length===n1);
blkTimeOptions(sel,620);
t('off-grid adds exactly one option', (sel.innerHTML.match(/<option/g)||[]).length===n1+1);

console.log('── other off-grid times from real timetables ──');
[[555,'9:15 AM'],[620,'10:20 AM'],[740,'12:20 PM'],[1030,'5:10 PM'],[1055,'5:35 PM']].forEach(([v])=>{
  blkTimeOptions(sel,v);
  t(blkFmtTime(v)+' is selectable', sel.value===String(v) && sel.innerHTML.includes('value="'+v+'"'));
});

console.log('── edge cases ──');
blkTimeOptions(sel,null);
t('null selects nothing and does not crash', !/selected/.test(sel.innerHTML));
blkTimeOptions(sel,BLK_DAY_START);
t('the first slot still works', /value="300" selected/.test(sel.innerHTML));
blkTimeOptions(sel,BLK_DAY_END);
t('the last slot still works', /value="1440" selected/.test(sel.innerHTML));

console.log('── the same hazard in duration ──');
blkDurOptions(50);
let m=mkEl('bfDurM');
t('a 50-minute duration is representable', m.innerHTML.includes('value="50"'));
t('and selected', /value="50" selected/.test(m.innerHTML));
t('value is 50, not 0', m.value==='50');
t('minutes stay in order', (m.innerHTML.match(/value="(\d+)"/g)||[]).map(x=>+x.match(/\d+/)[0]).every((v,i,a)=>i===0||a[i-1]<v));
blkDurOptions(30);
t('a normal 30 still works', /value="30" selected/.test(m.innerHTML));
t('no stray extra option', (m.innerHTML.match(/<option/g)||[]).length===4);
blkDurOptions(110);
t('110 minutes reduces to 50 past the hour', m.value==='50');
blkDurOptions(null);
t('null duration does not crash', (m.innerHTML.match(/<option/g)||[]).length===4);
blkDurOptions(0);
t('zero minutes selects 0', m.value==='0');

console.log('── an untouched off-grid block survives a save ──');
write(KEY,[]); blkLoadWeek();
imp([{date:day(1),start:"11:30",end:"12:20",title:"CHEM Lab"}]);
b=find('CHEM Lab');
const beforeEnd=b.end;
blkTimeOptions(mkEl('bfStart'),b.start); blkTimeOptions(mkEl('bfEnd'),b.end);
t('editor shows the true end', mkEl('bfEnd').value===String(beforeEnd));
t('and the true start', mkEl('bfStart').value===String(b.start));
t('end is after start, not before it', +mkEl('bfEnd').value > +mkEl('bfStart').value);
console.log(`\noffgrid: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
