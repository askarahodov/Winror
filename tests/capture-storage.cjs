'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'..','src/apps/capture.js'),'utf8');
const sections=[[' function releasePlayer(){',' function render(){'],[' function metadata(v){',' function initStorage(){'],[' function saveVideo(v){',' function controls(){']];
const code=sections.map(([a,b])=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i,a);return source.slice(i,j)}).join('\n');
function fixture(){
 const txs=[],messages=[],revoked=[],events=[],player={src:'blob:old',pause(){this.paused=true},removeAttribute(k){delete this[k]},load(){this.loaded=true}};
 const db={transaction(){const tx={objectStore(){return {put(v){tx.put=v},delete(id){tx.deleted=id},get(id){tx.get=id;return tx.req={}},openCursor(){return tx.req={}}}}};txs.push(tx);return tx}};
 const c=vm.createContext({winrorWriteTransaction:(database,store)=>database.transaction(store,'readwrite'),db,stored:new Map(),temporary:new Map(),saving:new Set(),deleting:new Set(),refreshToken:0,playRequest:0,playId:1,playUrl:'blob:old',w:{isConnected:true,querySelector:()=>player},Blob,URL:{revokeObjectURL:u=>revoked.push(u)},window:{dispatchEvent:e=>events.push(e)},Event:class{},status:s=>messages.push(s),controls(){},render(){},storageFailed(){},session:null,pending:false});
 vm.runInContext(code,c);return {c,txs,player,revoked};
}
(async()=>{
 const f=fixture(),v={id:1,name:'record.webm',blob:new Blob(['abc'])};
 f.c.saveVideo(v);assert(f.c.saving.has(1));assert(f.c.temporary.has(1));
 assert.equal(f.c.deleteVideo(1),false);assert.equal(f.txs.length,1);
 assert.equal(await f.c.readVideo(1),null);
 f.txs[0].oncomplete();assert(!f.c.saving.has(1));assert(!f.c.temporary.has(1));assert.equal(f.c.stored.get(1).size,3);assert(!('blob' in f.c.stored.get(1)));
 const read=f.c.readVideo(1);assert.equal(f.txs[1].get,1);f.txs[1].req.result=v;f.txs[1].req.onsuccess();assert.equal(await read,v);
 assert.equal(f.c.deleteVideo(1),true);assert(f.player.paused);assert(f.player.loaded);assert(!('src' in f.player));assert.deepEqual(f.revoked,['blob:old']);assert.equal(await f.c.readVideo(1),null);
 f.txs[2].oncomplete();assert(!f.c.stored.has(1));assert(!f.c.deleting.has(1));
 const failed=fixture();failed.c.saveVideo(v);failed.txs[0].onabort();assert(!failed.c.saving.has(1));assert(failed.c.temporary.has(1));assert.equal(failed.c.deleteVideo(1),true);assert(!failed.c.temporary.has(1));
 const cursor=fixture();cursor.c.refreshCapture();const t=cursor.txs[0];let continued=false;t.req.result={value:v,continue(){continued=true}};t.req.onsuccess();assert(continued);t.req.result=null;t.req.onsuccess();t.oncomplete();assert.equal(cursor.c.stored.get(1).size,3);assert(!('blob' in cursor.c.stored.get(1)));
 const deletion=fixture();deletion.c.stored.set(1,{id:1,name:v.name,size:3});assert(deletion.c.deleteVideo(1));deletion.txs[0].onabort();assert(deletion.c.stored.has(1));assert(!deletion.c.deleting.has(1));assert(deletion.c.deleteVideo(1));deletion.txs[1].oncomplete();assert(!deletion.c.stored.has(1));
 const calls=[],p=vm.createContext({permission:'session',audioAllowed:true,pending:false,session:{id:1},settingsWin:null,dismissPrompt(){},permissionStatus(){},status(){},discard(s){calls.push('discard');p.session=null},stop(){calls.push('stop');p.pending=false}});
 vm.runInContext(source.slice(source.indexOf(' function resetPermissions(){'),source.indexOf(' function openPermissions(){')),p);
 p.applyPermission('deny',true);assert.deepEqual(calls,['discard']);p.pending=true;p.applyPermission('deny',true);assert.deepEqual(calls,['discard','stop']);p.session={id:2};p.resetPermissions();assert.deepEqual(calls,['discard','stop','discard']);assert.equal(p.permission,'ask');p.session={id:3};p.applyPermission('session',false);assert.equal(calls.at(-1),'discard');
 console.log('PASS: capture permission revocation, session reset and delete abort retry');
 console.log('PASS: capture storage transaction exclusion, metadata-only archive, lazy reads, player release and failed-save recovery');
})().catch(e=>{console.error(e);process.exitCode=1});
