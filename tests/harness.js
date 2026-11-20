const fs=require('fs');
global.mkHarness=function(){
  const _ls={};
  global.localStorage={getItem:k=>k in _ls?_ls[k]:null,setItem:(k,v)=>{_ls[k]=String(v)},
    removeItem:k=>{delete _ls[k]},key:i=>Object.keys(_ls)[i],get length(){return Object.keys(_ls).length}};
  const reg={}; global.__reg=reg;
  global.mkEl=function(id){
    if(id!==undefined&&reg[id])return reg[id];
    const e={id,value:'',textContent:'',innerHTML:'',dataset:{},checked:false,
      style:{setProperty(){},display:''},
      classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},
        toggle(c,f){const h=f===undefined?!this._s.has(c):f;h?this._s.add(c):this._s.delete(c)},
        contains(c){return this._s.has(c)}},
      appendChild(){},insertBefore(){},removeChild(){},
      querySelector(){return mkEl(id+'q')},querySelectorAll(){return[]},
      addEventListener(){},focus(){},blur(){},remove(){},click(){global.__clicked=true},
      scrollIntoView(){},setAttribute(a,v){this.dataset[String(a).replace(/^data-/,'')]=v;},
      getAttribute(a){const k=String(a).replace(/^data-/,'');
        return (this.dataset&&this.dataset[k]!==undefined)?this.dataset[k]:null;},
      getBoundingClientRect:()=>({top:0,left:0,width:0,height:0})};
    if(id!==undefined)reg[id]=e; return e;
  };
  const qsa=sel=>{
    sel=String(sel||'');
    const m=sel.match(/^\[([a-zA-Z-]+)\]$/);
    if(m) return Object.values(reg).filter(e=>e.dataset&&e.dataset[m[1].replace(/^data-/,'')]!==undefined);
    return [];
  };
  global.document={getElementById:mkEl,querySelectorAll:qsa,querySelector:()=>mkEl('q'),
    createElement:()=>mkEl(undefined),body:mkEl('body'),addEventListener(){},
    documentElement:mkEl('html')};
  reg['log-type']=Object.assign(mkEl('log-type'),{value:'game'});
  global.window={addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),
    innerWidth:1200,scrollTo(){},location:{href:''}};
  global.__clip={text:''};
  Object.defineProperty(global,'navigator',{configurable:true,writable:true,
    value:{clipboard:{writeText:t=>{global.__clip.text=String(t);return Promise.resolve();}},userAgent:'node'}});
  global.confirm=()=>true; global.alert=()=>{}; global.prompt=()=>global.__promptVal||'';
  global.__timers=[];
  global.setTimeout=(f,ms)=>{ global.__timers.push(f); try{typeof f==='function'&&f();}catch(_){ } return global.__timers.length; };
  global.clearTimeout=()=>{}; global.setInterval=()=>0; global.clearInterval=()=>{};
  global.requestAnimationFrame=f=>{try{typeof f==='function'&&f();}catch(_){ }return 0;};
  global.btoa=s=>Buffer.from(s,'binary').toString('base64');
  global.atob=s=>Buffer.from(s,'base64').toString('binary');
  global.fetch=()=>Promise.reject(new Error('no network in harness'));
  return _ls;
};
// Turn a rendered innerHTML string into elements querySelectorAll can find,
// the way a real browser would after setting innerHTML.
global.hydrate=function(hostId){
  const html=(mkEl(hostId).innerHTML)||'';
  const grab=(re,make)=>{ let m; const r=new RegExp(re,'g');
    while((m=r.exec(html))!==null) make(m[1]); };
  grab('data-notebox="([^"]+)"', id=>{ const el=mkEl('cgc-note-'+id); el.dataset.notebox=id; });
  grab('data-esurf="([^"]+)"',   id=>{ const el=mkEl('cgc-note-'+id); el.dataset.esurf=id; });
  grab('data-numbox="([^"]+)"',  k =>{ const el=mkEl('numbox-'+k);   el.dataset.numbox=k; });
};
global.loadScript=function(){
  return fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
};
