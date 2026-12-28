'use strict';
const assert=require('node:assert/strict');
const {start}=require('../src/core/startup-lock.js');
async function main(){
  for(const [locks,expected] of [[null,'unsupported'],[{request:async(n,o,cb)=>cb(null)},'busy'],[{request:async()=>{throw Error('denied')}},'denied']]){
    const events=[];
    await start({locks,activate:()=>assert.fail('Unexpected activation'),report:s=>events.push(s),hold:()=>assert.fail('Unexpected hold')});
    assert.deepEqual(events,[expected]);
  }
  for(const fail of [false,true]){
    const events=[];let release;
    const held=new Promise(resolve=>{release=resolve});
    const locks={request:async(name,options,cb)=>{
      assert.equal(name,'winror-runtime-v1');
      assert.deepEqual(options,{mode:'exclusive',ifAvailable:true});
      events.push('acquired');await cb({name});events.push('released');
    }};
    const task=start({locks,activate:()=>{events.push('activate');if(fail)throw Error('activation')},report:s=>events.push(s),hold:()=>{events.push('hold');return held}});
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(events,['acquired','activate',fail?'failed':'active','hold']);
    release();await task;assert.equal(events.at(-1),'released');
  }
  console.log('PASS: startup controller refuses unavailable locks and holds through activation failure');
}
main().catch(error=>{console.error(error);process.exitCode=1});
