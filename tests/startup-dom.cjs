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
