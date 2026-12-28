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
      winrorStartupDOM:{activate(doc,count){require('node:assert/strict').equal(count,23);activations++}}};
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
