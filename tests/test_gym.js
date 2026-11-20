require(__dirname+'/harness.js'); mkHarness();
eval(loadScript()+`Object.assign(globalThis,{handleTypeChange,socVariant,buildGymSplits,getSplitTags,gymBits,
 saveEntry,socCopyForClaude,loadSoc,saveSoc,read,write,KEYS,SOC_CATS,SOC_REFL,SOC_RCHK,GYM_SPLITS,getChecks});
globalThis.__entries=()=>socEntries;`);
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const setType=(ty,style)=>{ mkEl('log-type').value=ty; if(style) mkEl('log-gymstyle').value=style; handleTypeChange(); };

console.log('── the two kinds of gym session ──');
setType('gym','general');
t('general lifting is its own variant', socVariant('gym')==='gymgen');
setType('gym','athletic');
t('athlete-specific keeps the original variant', socVariant('gym')==='gym');
t('a non-gym type is unaffected', socVariant('practice')==='practice');

console.log('── the questions change with the style ──');
setType('gym','general');
t('general asks about overload, not explosiveness', SOC_CATS.gymgen.includes('Progressive overload') && !SOC_CATS.gymgen.includes('Power / explosiveness'));
t('general asks about volume vs last time', SOC_CATS.gymgen.includes('Volume vs last time'));
t('athlete-specific still asks about power', SOC_CATS.gym.includes('Power / explosiveness'));
t('reflection prompt mentions the split', /split/i.test(SOC_REFL.gymgen.improve));
t('rating badge says general', mkEl('rating-badge').textContent==='Gym \u00b7 general');
setType('gym','athletic');
t('badge reverts for athlete-specific', mkEl('rating-badge').textContent==='Gym session');

console.log('── protocol suits the session ──');
const gg=SOC_RCHK.gymgen.flatMap(s=>s.items.map(i=>i.label));
t('general protocol checks progressive overload', gg.some(l=>/beat last session/i.test(l)));
t('general protocol checks rest discipline', gg.some(l=>/rest kept honest/i.test(l)));
t('general protocol checks protein', gg.some(l=>/protein/i.test(l)));
t('general protocol drops the soccer-only Normatec leg-day item', !gg.some(l=>/normatec/i.test(l)));
const ga=SOC_RCHK.gym.flatMap(s=>s.items.map(i=>i.label));
t('athlete-specific protocol still has it', ga.some(l=>/normatec/i.test(l)));
t('the two protocols use different ids', !gg.some(l=>ga.includes(l)));

console.log('── the split picker ──');
setType('gym','general');
buildGymSplits();
let h=mkEl('gym-splits').innerHTML;
t('splits rendered, ampersands escaped', /Chest &amp; triceps/.test(h)&&/Back &amp; biceps/.test(h));
t('raw ampersand never reaches the markup', !/Chest & triceps/.test(h));
t('push pull legs offered', ['Push','Pull','Legs'].every(x=>h.includes('>'+x+'<')));
t('there is an add-your-own', /data-add="1"/.test(h));
t('split picker only shows for general lifting', mkEl('gym-split-wrap').style.display==='flex');
setType('gym','athletic');
t('split picker hides for athlete-specific', mkEl('gym-split-wrap').style.display==='none');
t('key lifts stay available for both', mkEl('gym-lifts-wrap').style.display==='flex');
setType('practice');
t('gym fields hide for other session types', mkEl('gym-style-wrap').style.display==='none' && mkEl('gym-lifts-wrap').style.display==='none');

console.log('── what gets saved ──');
write(KEYS.sjEntries,[]); loadSoc();
setType('gym','general');
mkEl('log-headline').value='Chest day with the boys';
mkEl('log-lifts').value='Bench 3x8 @ 135\nIncline DB 3x10 @ 50s\n';
// simulate two chosen split tags
const a=mkEl('sp1'), b=mkEl('sp2');
a.textContent='Chest'; a.classList.add('on'); a.dataset.tag='1';
b.textContent='Chest & triceps'; b.classList.add('on'); b.dataset.tag='1';
document.querySelectorAll=sel=>String(sel).includes('gym-splits')?[a,b]:[];
saveEntry();
let e=__entries()[0];
t('entry saved', !!e && e.headline==='Chest day with the boys');
t('gym style recorded', e.gymStyle==='general');
t('splits recorded', JSON.stringify(e.splits)==='["Chest","Chest & triceps"]');
t('lifts recorded verbatim', /Bench 3x8 @ 135/.test(e.lifts));
t('checks came from the general protocol', Object.keys(e.checks||{}).some(k=>/beat last session/i.test(k)));

console.log('── the card you reflect on ──');
h=gymBits(e);
t('card shows the split, escaped', /Chest &amp; triceps/.test(h));
t('card lists the lifts', /Bench 3x8 @ 135/.test(h)&&/Incline DB/.test(h));
t('blank lines dropped', !/gym-lift"><\/span>/.test(h));
t('athlete specific is labelled on the card', /athlete specific/.test(gymBits({type:'gym',gymStyle:'athletic',splits:[],lifts:''})));
t('a non-gym entry gets nothing', gymBits({type:'practice'})==='');
t('a gym entry with no extras gets nothing', gymBits({type:'gym',splits:[],lifts:''})==='');

console.log('── the export ──');
mkEl('socRange').value='all'; global.__clip.text=''; socCopyForClaude();
const out=global.__clip.text;
t('export names the style', /Gym style: general lifting/.test(out));
t('export lists the split', /Split: Chest, Chest & triceps/.test(out));
t('export includes the lifts', /Bench 3x8 @ 135/.test(out));
t('lifts are indented under a heading', /Lifts:\n  Bench/.test(out));
console.log('\u2500\u2500 no escape sequences leaked into the markup \u2500\u2500');
const raw=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const markup=raw.split('<script>')[0];
const leaked=markup.match(/\\u[0-9a-fA-F]{4}/g)||[];
t('markup contains no literal \\uXXXX escapes'+(leaked.length?' (found: '+leaked.slice(0,3).join(', ')+')':''), leaked.length===0);
t('gym style options read plainly', /<option value="general">General lifting<\/option>/.test(markup));
t('athlete specific option is plain', /<option value="athletic">Athlete specific<\/option>/.test(markup));
t('split label uses a real em dash', /Split \u2014 what did you train/.test(markup));
t('lifts label uses a real em dash', /Key lifts \u2014 one per line/.test(markup));

console.log(`\ngym: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
