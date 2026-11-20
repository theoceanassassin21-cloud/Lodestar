const fs=require('fs');
function loadEngine(goals){
  const h=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
  let eng=h.slice(h.indexOf('===CTXENGINE_START==='), h.indexOf('function blocksForDate('));
  eng=eng.slice(eng.indexOf('*/')+2);
  const store={};
  const ctx={ read:k=>store[k]!==undefined?JSON.parse(store[k]):null, write:(k,v)=>{store[k]=JSON.stringify(v);},
    KEYS:{lexicon:'lodestar:lexicon',goals:'g'}, goalsArr:goals, loadGoals(){}, isActive:g=>!g.completed&&!g.incomplete,
    goalHadBlockOn:()=>false, linkBlockedReason:()=>null, ctxFindDay:()=>null, __store:store,
    document:{getElementById:()=>null}, esc:s=>String(s==null?'':s) };
  const fn=new Function('CTXV','with(CTXV){'+eng+'\nreturn {ctxTok,ctxDL,ctxWordMatch,ctxFindTerm,ctxNegAt,ctxScoreLex,ctxSeedFor,ctxAutoTerms,ctxLexFor,ctxLoadLex,ctxSaveLex,ctxTargetKey,ctxBlockPrior,CTX_SEED,CTX_COMMON};}');
  return Object.assign(fn(ctx), {__ctx:ctx});
}
module.exports={loadEngine};
