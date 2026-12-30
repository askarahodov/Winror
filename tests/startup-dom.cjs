'use strict';
const assert=require('node:assert/strict');
const {activate}=require('../src/core/startup-dom.js');
function fixture(order=['0','1'],failure=-1){
  const executed=[];
  const blocks=order.map((n,i)=>({id:'block-'+i,dataset:{winrorOrder:n},textContent:'source'+i,hasAttribute:()=>false,replaceWith(script){
    assert.equal(script.id,this.id);
    assert(script.textContent.startsWith(this.textContent));
    executed.push(i);
    if(i!==failure)globalThis.__winrorBlockComplete();
  }}));
  return {executed,document:{querySelectorAll:()=>blocks,createElement:()=>({})}};
}
let f=fixture();activate(f.document,2);assert.deepEqual(f.executed,[0,1]);
assert.equal(Object.hasOwn(globalThis,'__winrorBlockComplete'),false);
f=fixture(['1','0']);assert.throws(()=>activate(f.document,2),/order/);assert.deepEqual(f.executed,[]);
f=fixture();assert.throws(()=>activate(f.document,3),/count/);assert.deepEqual(f.executed,[]);
f=fixture(['0','1'],0);assert.throws(()=>activate(f.document,2),/failed: 0/);assert.deepEqual(f.executed,[0]);
assert.equal(Object.hasOwn(globalThis,'__winrorBlockComplete'),false);
console.log('PASS: startup DOM adapter validates order and stops after incomplete activation');


// Exercise the actual browser coordinator with deterministic lifecycle events.
{
  const vm=require('node:vm');
  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/core/startup-browser.js'),'utf8');
  function fixture(){
    const monitor={inert:false},status={hidden:false,textContent:''},listeners={};
    let callbacks,reloads=0,activations=0;
    const window={addEventListener:(name,fn)=>{listeners[name]=fn},location:{reload(){reloads++}},
      winrorStartupController:{start(options){callbacks=options}},
      winrorStartupDOM:{activate(doc,count){require('node:assert/strict').equal(count,24);activations++}}};
    vm.runInNewContext(source,{window,navigator:{locks:{}},document:{getElementById:id=>id==='monitor'?monitor:status}});
    return {monitor,status,listeners,callbacks,get reloads(){return reloads},get activations(){return activations}};
  }
  const a=require('node:assert/strict');
  const live=fixture();
  live.callbacks.activate();live.callbacks.report('active');
  a.equal(live.monitor.inert,false);
  live.listeners.pagehide({persisted:false});a.equal(live.monitor.inert,false);
  live.listeners.pagehide({persisted:true});a.equal(live.monitor.inert,true);
  live.callbacks.report('active');a.equal(live.monitor.inert,true);
  live.listeners.pageshow({persisted:true});a.equal(live.reloads,1);
  a.equal(live.monitor.inert,true);
  const pending=fixture();
  pending.listeners.pagehide({persisted:true});
  a.throws(()=>pending.callbacks.activate(),/Suspended startup/);
  a.equal(pending.activations,0);
  pending.listeners.pageshow({persisted:false});a.equal(pending.reloads,0);
  console.log('PASS: startup lifecycle suspension, late activation refusal and persisted reload');
}


// Persistence authorization and transaction lifecycle regression.
{
  const a=require('node:assert/strict'),vm=require('node:vm');
  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/core/storage.js'),'utf8');
  let allowed=true,opened=0,aborted=0;
  const data=new Map(),listeners=new Set();
  const window={winrorCanPersist:()=>allowed,addEventListener:(name,fn)=>listeners.add(fn),removeEventListener:(name,fn)=>listeners.delete(fn)};
  const localStorage={setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),getItem:k=>data.get(k)??null};
  const ctx=vm.createContext({window,localStorage,console:{warn(){}},document:{getElementById:()=>null,createElement:()=>{throw Error('fixture')}}});
  vm.runInContext(source,ctx);
  const run=code=>vm.runInContext(code,ctx);
  run("winrorPersistentStorage.setItem('a','1');winrorPersistentStorage.b='2'");
  a.equal(data.get('a'),'1');a.equal(data.get('b'),'2');
  allowed=false;
  a.throws(()=>run("winrorPersistentStorage.setItem('a','3')"),/suspended/);
  a.throws(()=>run("winrorPersistentStorage.removeItem('a')"),/suspended/);
  a.throws(()=>run("winrorPersistentStorage.b='4'"),/suspended/);
  a.equal(run("store21('a',5)"),false);
  a.equal(data.get('a'),'1');a.equal(data.get('b'),'2');
  function transaction(){
    const events={};
    return {addEventListener:(name,fn)=>events[name]=fn,abort(){aborted++;events.abort?.()},finish(){events.complete?.()}};
  }
  ctx.db={transaction(){opened++;return transaction()}};
  a.throws(()=>run("winrorWriteTransaction(db,'videos')"),/suspended/);
  a.equal(opened,0);
  allowed=true;
  const completed=run("winrorWriteTransaction(db,'videos')");
  a.equal(listeners.size,3);completed.finish();a.equal(listeners.size,2);
  run("winrorWriteTransaction(db,'videos')");
  allowed=false;
  for(const fn of [...listeners])fn();
  a.equal(aborted,1);a.equal(listeners.size,2);
  ctx.upgrade=transaction();
  a.throws(()=>run("winrorGuardTransaction(upgrade)"),/suspended/);
  a.equal(aborted,2);
  console.log('PASS: lifecycle persistence refusal and pending transaction cancellation');
}

{
  const a=require('node:assert/strict'),vm=require('node:vm');
  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/core/storage.js'),'utf8');
  let aborted=0;
  const request={transaction:{abort(){aborted++}}};
  const ctx=vm.createContext({indexedDB:{open(name,version){a.equal(name,'WinCapture98');a.equal(version,1);return request}}});
  vm.runInContext(source,ctx);
  a.equal(vm.runInContext("winrorOpenExistingDatabase('WinCapture98',1)",ctx),request);
  request.onupgradeneeded();
  a.equal(aborted,1);
  console.log('PASS: read-only database open refuses implicit schema creation');
}

{
  const a=require('node:assert/strict'),vm=require('node:vm');
  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/core/storage.js'),'utf8');
  let allowed=true;
  const data=new Map(),listeners=new Set();
  const window={winrorCanPersist:()=>allowed,addEventListener:(name,fn)=>listeners.add(fn),removeEventListener:(name,fn)=>listeners.delete(fn)};
  const localStorage={setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),getItem:k=>data.get(k)??null};
  const ctx=vm.createContext({window,localStorage,console:{warn(){}},document:{getElementById:()=>null,createElement:()=>{throw Error('fixture')}}});
  vm.runInContext(source,ctx);
  const run=code=>vm.runInContext(code,ctx);
  const suspend=()=>{for(const fn of listeners)fn({persisted:true});};
  const resume=()=>{for(const fn of listeners)fn({persisted:false});};
  run("winrorPersistentStorage.setItem('k1','v1');winrorPersistentStorage.k2='v2'");
  a.equal(data.get('k1'),'v1');a.equal(data.get('k2'),'v2');
  for(const fn of listeners)fn({persisted:false});
  a.equal(run("store21('k3',7)"),true);a.equal(data.get('k3'),'7');
  suspend();
  a.equal(run("store21('k4',8)"),false);
  a.throws(()=>run("winrorPersistentStorage.setItem('k5','v5')"),/suspended/);
  a.throws(()=>run("winrorPersistentStorage.k6='v6'"),/suspended/);
  a.equal(data.has('k4'),false);a.equal(data.has('k5'),false);a.equal(data.has('k6'),false);
  resume();
  a.equal(run("store21('k4',8)"),true);a.equal(data.get('k4'),'8');
  console.log('PASS: storage21 suspend blocks writes until resume; non-persisted pagehide is ignored');
}
