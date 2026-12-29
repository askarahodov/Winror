'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'..','src/apps/capture.js'),'utf8');
const start=source.indexOf(' const MAX_CAPTURE_BYTES='),end=source.indexOf('  function permissionStatus()',start);
assert(start>=0&&end>start,'Capture lifecycle missing');
function fixture({surface='browser',match=true,unsupported=false,missingTrackAPI=false,deferred=false,origin='https://winror.test'}={}){
 let handle='',clock=1000,resolvePicker,pickerCalls=0;
 const statuses=[],saved=[],configs=[],tracks=[],recorders=[];
 const temporary=new Map(),timers=new Map();let timerId=0;
 const track={readyState:'live',getSettings:()=>({displaySurface:surface}),getCaptureHandle:()=>{const c=configs.at(-1);const allowed=c&&(c.permittedOrigins.includes('*')||c.permittedOrigins.includes(origin));return (match&&allowed)?{handle}:null},stop(){this.readyState='ended'}};
 const audio={readyState:'live',stop(){this.readyState='ended'}};
 tracks.push(track,audio);
 const stream={getTracks:()=>tracks.slice(),getVideoTracks:()=>[track],getAudioTracks:()=>tracks.filter(t=>t===audio),removeTrack:t=>tracks.splice(tracks.indexOf(t),1)};
 const media={getDisplayMedia:()=>{pickerCalls++;return deferred?new Promise(r=>resolvePicker=r):Promise.resolve(stream)}};
 if(!unsupported)media.setCaptureHandleConfig=c=>{configs.push(c);handle=c.handle};
 class Recorder{
  constructor(){this.state='inactive';recorders.push(this)}
  start(){this.state='recording'} pause(){this.state='paused'} resume(){this.state='recording'}
  stop(){this.state='inactive'}
 }
 const ctx=vm.createContext({location:{origin},navigator:{mediaDevices:media},window:{MediaRecorder:Recorder,MediaStreamTrack:missingTrackAPI?undefined:{prototype:{getCaptureHandle(){}}},winrorCanPersist:()=>true},MediaRecorder:Recorder,crypto:{randomUUID:()=> 'fresh-random-handle'},Date:class extends Date{static now(){return clock}},Blob,session:null,pending:false,requestId:0,status:t=>statuses.push(t),controls(){},render(){},temporary,saveVideo:v=>{saved.push(v);temporary.set(v.id,v)},captureError:(c,t)=>Object.assign(new Error(t),{wrCode:c}),showError:e=>statuses.push(e.wrCode),setInterval:()=>1,clearInterval(){},setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id)});
 vm.runInContext(source.slice(start,end)+'\n globalThis.inspect=()=>({session,pending,handleOwner});globalThis.advance=()=>tick(session);',ctx);
 return {pickerCalls:()=>pickerCalls,ctx,track,audio,stream,statuses,saved,configs,recorders,temporary,timers,resolve:()=>resolvePicker(stream),advance:ms=>{clock+=ms;ctx.advance()}};
}
(async()=>{
 for(const opts of [{surface:'monitor'},{match:false},{unsupported:true}]){
  const f=fixture(opts);await f.ctx.record(false);assert.equal(f.recorders.length,0);assert.equal(f.saved.length,0);assert.equal(f.ctx.inspect().pending,false);
  if(!opts.unsupported){assert.equal(f.track.readyState,'ended');assert.equal(f.configs.at(-1).handle,'')}
 }
 for(const opts of [{unsupported:true},{missingTrackAPI:true}]){const f=fixture(opts);await f.ctx.record(false);assert.equal(f.pickerCalls(),0);assert.equal(f.configs.length,0);assert.match(f.statuses.at(-1),/CAP-105/);assert.equal(f.ctx.inspect().pending,false)}
 const scoped=fixture();await scoped.ctx.record(false);assert.deepEqual(Array.from(scoped.configs[0].permittedOrigins),['https://winror.test']);scoped.ctx.stop();scoped.recorders[0].onstop();
  const opaque=fixture({origin:'null'});await opaque.ctx.record(false);assert.deepEqual(Array.from(opaque.configs[0].permittedOrigins),['*']);opaque.ctx.stop();opaque.recorders[0].onstop();
 const cancelled=fixture({deferred:true});const pending=cancelled.ctx.record(false);cancelled.ctx.stop();assert.equal(cancelled.configs.at(-1).handle,'');cancelled.resolve();await pending;assert.equal(cancelled.track.readyState,'ended');assert.equal(cancelled.recorders.length,0);
 const good=fixture();await good.ctx.record(false);assert.equal(good.audio.readyState,'ended');let rec=good.recorders[0];rec.ondataavailable({data:new Blob(['ok'])});good.ctx.stop();rec.onstop();assert.equal(good.saved.length,1);assert.equal(good.saved[0].blob.size,2);assert.equal(good.configs.at(-1).handle,'');assert.equal(good.ctx.inspect().session,null);
 await good.ctx.record(false);assert.equal(good.recorders.length,1,'Unsaved recording must block new capture');assert.match(good.statuses.at(-1),/CAP-122/);
 assert.equal(good.timers.size,0,'Successful stop clears watchdog');
 const stalled=fixture();await stalled.ctx.record(false);const late=stalled.recorders[0].onstop;stalled.ctx.stop();assert.equal(stalled.timers.size,1);[...stalled.timers.values()][0]();assert.equal(stalled.ctx.inspect().session,null);assert.equal(stalled.track.readyState,'ended');assert.equal(stalled.saved.length,0);late();assert.equal(stalled.saved.length,0,'Late stop cannot save discarded data');
 const changed=fixture();await changed.ctx.record(true);rec=changed.recorders[0];rec.ondataavailable({data:new Blob(['private'])});changed.track.getCaptureHandle=()=>({handle:'other'});changed.track.oncapturehandlechange();assert.equal(changed.saved.length,0);assert.equal(changed.track.readyState,'ended');assert.equal(changed.audio.readyState,'ended');assert.equal(changed.ctx.inspect().session,null);assert.equal(changed.configs.at(-1).handle,'');
 const leaving=fixture();await leaving.ctx.record(true);const lateStop=leaving.recorders[0].onstop;leaving.ctx.suspendCapture();assert.equal(leaving.track.readyState,'ended');assert.equal(leaving.audio.readyState,'ended');lateStop();assert.equal(leaving.saved.length,0);await leaving.ctx.record(false);assert.equal(leaving.recorders.length,1);
 const leavingPicker=fixture({deferred:true});const waiting=leavingPicker.ctx.record(false);leavingPicker.ctx.suspendCapture();leavingPicker.resolve();await waiting;assert.equal(leavingPicker.track.readyState,'ended');assert.equal(leavingPicker.recorders.length,0);assert.equal(leavingPicker.configs.at(-1).handle,'');
 const overflow=fixture();await overflow.ctx.record(false);overflow.recorders[0].ondataavailable({data:{size:128*1024*1024+1}});assert.equal(overflow.saved.length,0);assert.equal(overflow.ctx.inspect().session,null);assert.match(overflow.statuses.at(-1),/CAP-122/);
 const duration=fixture();await duration.ctx.record(false);duration.ctx.togglePause();duration.advance(600000);assert.equal(duration.recorders[0].state,'inactive');duration.recorders[0].onstop();assert.equal(duration.ctx.inspect().session,null);
 console.log('PASS: capture rejects foreign/unsupported sources, cancels picker, cleans up, discards identity loss and overflow, bounds wall time, blocks unsaved accumulation and times out stalled stop');
})().catch(e=>{console.error(e);process.exitCode=1});
