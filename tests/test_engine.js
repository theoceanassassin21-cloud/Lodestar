const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
let eng=h.split('===CTXENGINE_START===')[1].split('===CTXENGINE_END===')[0];
eng=eng.slice(eng.indexOf('*/')+2); eng=eng.slice(0, eng.lastIndexOf('/*'));
eval(eng+'\nObject.assign(globalThis,{ctxTok,ctxDL,ctxWordMatch,ctxFindTerm,ctxNegAt,ctxScoreLex,ctxSeedFor,ctxAutoTerms,CTX_SEED});');
let pass=0,fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'  ok  ':'  FAIL')+'  '+n); };
const lex=id=>CTX_SEED.find(p=>p.id===id);
const sc=(id,txt)=>ctxScoreLex(lex(id),ctxTok(txt));
const tier=s=>s>=3?'open':(s>=1?'suggest':'none');
console.log('── typos from the real logs ──');
t('mroning -> morning', ctxWordMatch('mroning','morning'));
t('recovvery -> recovery', ctxWordMatch('recovvery','recovery'));
t('tournoment -> tournament', ctxWordMatch('tournoment','tournament'));
t('freinds -> friends', ctxWordMatch('freinds','friends'));
t('psuhed -> pushed', ctxWordMatch('psuhed','pushed'));
t('faile -> failed', ctxWordMatch('faile','failed'));
t('short words stay exact', !ctxWordMatch('red','bed') && !ctxWordMatch('nap','map'));
t('unrelated long words do not match', !ctxWordMatch('northmark','morning'));
console.log('── the substring bug in his data ──');
t('credit does not satisfy read/red', sc('reading','credit card stuff').score===0);
t('reading still fires on the real word', sc('reading','read a chapter tonight').score>=3);
t('spa alone only suggests reading', tier(sc('reading','spa and chill night').score)==='suggest');
console.log('── negation ──');
t('didnt journal is not a journal day', sc('stoicism','didnt journal today').score<3);
t('meant to journal is not a journal day', sc('stoicism','meant to journal but didnt').score<3);
t('faile dto use stoicism reads as negated', !sc('stoicism','faile dto use stoicism').hits.some(x=>x.kind==='strong'));
t('plain journal is a journal day', sc('stoicism','journal use for situation').score>=3);
console.log('── avoid-triggers flip on negation ──');
t('instead of doomscroll = a win', sc('phone','watch video instead of doomscroll').score>=3);
t('less phone pickups = a win', sc('phone','less phone pickups').score>=3);
t('plain phone distraction = no credit', sc('phone','phone distraction').score===0);
console.log('── the open/suggest rule ──');
t('no strong trigger can never open', tier(sc('stoicism','calmed contemplating lost bad news alex frustrated tilted').score)==='suggest');
t('one strong trigger opens', tier(sc('stoicism','journaled').score)==='open');
t('empty text scores nothing', sc('stoicism','').score===0);
console.log('── clause boundaries ──');
t('comma stops negation reaching the next clause', sc('reading','didnt go out, read a book').score>=3);
t('period stops negation reaching the next sentence', sc('stoicism','didnt work out. journaled after').score>=3);
t('negation still works inside one clause', sc('reading','didnt read today').score<3);
t('clause marker never matches a real term', ctxFindTerm(ctxTok('a . b'),'read').length===0);
console.log('── the six labelled days ──');
[['Aug 19','stoicism','open','work in morning for dad, journal use for situation . situation with alex but resolved it'],
 ['Aug 4','stoicism','suggest','friction with alex and faile dto use stoicism let emotions have say during event'],
 ['Jul 27','stoicism','suggest','alex doing weed, trusting her to be okay but getting over the friction of letting the person im seeing do that'],
 ['Aug 16','stoicism','suggest','calmed for game and played well, then more contemplating later about girls and how im not the man i want to be yet'],
 ['Aug 5','reading','open','work, system building, chill time, spa, read . decided to stay in and get a spa done and red instead of going out'],
 ['Jul 26','recovery','open','slept in to catch up on sleep, recovvery sauna and ice bath, hockey']
].forEach(([d,id,want,txt])=>t(`${d} ${id} -> ${want}`, tier(sc(id,txt).score)===want));
console.log('── stability ──');
t('repeats do not stack', sc('stoicism','journal journal journal').score===sc('stoicism','journal').score);
t('scoring is deterministic', sc('recovery','sauna and nap').score===sc('recovery','sauna and nap').score);
t('unknown goal text seeds nothing', ctxSeedFor('buy a watch')===null);
t('stoicism goal text finds its profile', (ctxSeedFor('Stoicism journaling')||{}).id==='stoicism');
t('auto bigrams built from content words', ctxAutoTerms('Learn Piano to Grade 3').strong.some(x=>x.includes('piano')));
t('auto terms drop stopwords', !ctxAutoTerms('Learn Piano to Grade 3').weak.includes('to'));
console.log(`\nengine: ${pass} passed, ${fail} failed`); process.exit(fail?1:0);
