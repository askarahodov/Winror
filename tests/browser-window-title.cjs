// Real-browser smoke test for #6; uses preinstalled WebDriver, no npm dependencies.
const assert = require('node:assert/strict');
const {spawn,execFileSync} = require('node:child_process');
const {once} = require('node:events');
const {existsSync,mkdtempSync,rmSync} = require('node:fs');
const {tmpdir}=require('node:os');
let profile;
const {join, resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {setTimeout: delay} = require('node:timers/promises');
const net = require('node:net');

const browser = process.argv[2];
assert(['chrome', 'firefox'].includes(browser), 'Use chrome or firefox');
const chrome = browser === 'chrome';
const exe = chrome ? 'chromedriver' : 'geckodriver';
const dir = process.env[chrome ? 'CHROMEWEBDRIVER' : 'GECKOWEBDRIVER'];
const driver = dir && existsSync(join(dir, exe)) ? join(dir, exe) : exe;
let child, session, base;
// Session creation starts an entire browser; keep all subsequent commands bounded separately.
async function request(method, path, body) {
  const timeoutMs = method === 'POST' && path === '/session' ? 120000 : path === '/status' ? 2000 : 30000;
  try {
    const response = await fetch(base + path, {
      method, headers: {'Content-Type':'application/json'},
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs)
    });
    const result = await response.json();
    if (!response.ok || result.value?.error) throw Error(JSON.stringify(result.value));
    return result.value;
  } catch (error) {
    throw new Error('WebDriver ' + browser + ' ' + method + ' ' + path + ' failed (deadline ' + timeoutMs + ' ms): ' + error.message, {cause:error});
  }
}
async function main() {
  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  base = 'http://127.0.0.1:' + port;
  let spawnError;
  child = spawn(driver, chrome ? ['--port=' + port] : ['--host','127.0.0.1','--port',String(port)], {stdio:'inherit'});
  child.on('error', e => { spawnError = e; });
  let ready = false;
  for (let i=0;i<60;i++) {
    if (spawnError) throw spawnError;
    if (child.exitCode !== null) throw Error('WebDriver exited: ' + child.exitCode);
    try {
      const status = await request('GET','/status');
      if (status.ready) { ready = true; break; }
    } catch {}
    await delay(250);
  }
  assert(ready, 'WebDriver did not become ready');
  profile=mkdtempSync(join(tmpdir(),'winror-recovery-'));
  const options = chrome
    ? {'goog:chromeOptions':{args:['--user-data-dir='+profile,'--headless=new','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--proxy-server=http://127.0.0.1:9']}}
    : {'moz:firefoxOptions':{args:['-headless','-profile',profile],prefs:{'network.proxy.type':1,'network.proxy.http':'127.0.0.1','network.proxy.http_port':9,'network.proxy.ssl':'127.0.0.1','network.proxy.ssl_port':9,'network.proxy.no_proxies_on':'localhost, 127.0.0.1'}}};
  console.log('Starting WebDriver session:',browser);
  const started = await request('POST','/session',{capabilities:{alwaysMatch:{browserName:browser,...options}}});
  session = started.sessionId;
  assert(session);
  console.log('Browser:',started.capabilities.browserName,started.capabilities.browserVersion);
  const cmd = (path, body) => request('POST','/session/'+session+path,body);
  const startupState=()=>cmd('/execute/sync',{args:[],script:`
    const status=document.getElementById('winror-startup-status');
    return {hidden:status?.hidden===true,message:status?.textContent,manager:typeof win==='function',inert:document.getElementById('monitor')?.inert,remaining:document.querySelectorAll('script[type="application/x-winror"]').length,locks:!!navigator.locks};
  `});
  async function waitActive(){
    let state;
    for(let i=0;i<100;i++){
      state=await startupState();
      if(state.hidden&&state.manager&&!state.inert&&state.remaining===0)return;
      await delay(100);
    }
    throw Error('Guarded startup did not complete: '+JSON.stringify(state));
  }
  await cmd('/url',{url:pathToFileURL(resolve(__dirname,'..','index.html')).href});
  await waitActive();
  const result = await cmd('/execute/sync',{args:[],script:`
    if (typeof win !== 'function') throw Error('Window manager unavailable');
    const title = 'Документ <b data-winror-smoke>текст</b> & "кавычки"';
    const w = win(title, '<p>Тестовое содержимое</p>');
    const span = w.querySelector('.title span');
    const before = {
      text: span.textContent, children: span.children.length,
      task: w.task.textContent, dataset: w.dataset.title,
      body: w.querySelector('.content').textContent
    };
    const reused = win(title, '<p>Обновлено</p>');
    const same = reused === w;
    const updated = w.querySelector('.content').textContent;
    const ordinary = win('Блокнот — smoke', '<p>OK</p>');
    const normal = ordinary.querySelector('.title span').textContent;
    return {title,before,same,updated,normal, injected:!!w.querySelector('[data-winror-smoke]')};
  `});
  assert.equal(result.before.text,result.title);
  assert.equal(result.before.children,0);
  assert.equal(result.before.task,result.title);
  assert.equal(result.before.dataset,result.title);
  assert.equal(result.before.body,'Тестовое содержимое');
  assert.equal(result.same,true);
  assert.equal(result.updated,'Обновлено');
  assert.equal(result.normal,'Блокнот — smoke');
  assert.equal(result.injected,false);
  console.log('PASS: real DOM literal titles, no markup, taskbar, reuse and content update');
  const storage = await cmd('/execute/sync',{args:[],script:`
    const key='winror-smoke-storage-test',bad='winror-smoke-corrupt-test';
    const original=Storage.prototype.setItem;
    const saved=store21(key,['old']);
    const read=load21(key,[]);
    let failed,unchanged,visible,unrelated,recovered,cleared,corrupt,protectedValue;
    try {
      Storage.prototype.setItem=function(k,v){
        if(k===key)throw new DOMException('synthetic quota','QuotaExceededError');
        return original.call(this,k,v);
      };
      failed=store21(key,['new']);
      unchanged=localStorage.getItem(key);
      const notice=document.getElementById('winror-storage-warning21');
      visible=!!notice&&!notice.hidden&&getComputedStyle(notice).display!=='none'&&notice.getAttribute('role')==='alert';
      store21('winror-smoke-other-test',[]);
      unrelated=!notice.hidden;
      Storage.prototype.setItem=original;
      recovered=store21(key,['retry']);
      cleared=notice.hidden;
      original.call(localStorage,bad,'{broken');
      load21(bad,[]);
      corrupt=store21(bad,['replacement']);
      protectedValue=localStorage.getItem(bad);
    } finally {
      Storage.prototype.setItem=original;
      for(const k of [key,bad,'winror-smoke-other-test'])localStorage.removeItem(k);
    }
    return {saved,read,failed,unchanged,visible,unrelated,recovered,cleared,corrupt,protectedValue};
  `});
  assert.equal(storage.saved,true);
  assert.deepEqual(storage.read,['old']);
  assert.equal(storage.failed,false);
  assert.equal(storage.unchanged,'["old"]');
  assert.equal(storage.visible,true);
  assert.equal(storage.unrelated,true);
  assert.equal(storage.recovered,true);
  assert.equal(storage.cleared,true);
  assert.equal(storage.corrupt,false);
  assert.equal(storage.protectedValue,'{broken');
  console.log('PASS: real browser storage failure, warning, retry and corrupt record protection');
  // Synthetic lifecycle event, real storage engines, isolated profile.
  const lifecycle=await cmd('/execute/async',{args:[],script:`
    const done=arguments[arguments.length-1];
    const bridge=document.createElement('script');
    const eventName='winror-smoke-lifecycle-result';
    document.addEventListener(eventName,event=>done(JSON.parse(event.detail)),{once:true});
    bridge.textContent=String.raw\`(async()=>{
      const key='winror-smoke-lifecycle',name='winror-smoke-lifecycle-db';
      const db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open(name,1);
        req.onupgradeneeded=()=>req.result.createObjectStore('records');
        req.onsuccess=()=>resolve(req.result);
        req.onerror=()=>reject(req.error);
      });
      const transactionDone=tx=>new Promise((resolve,reject)=>{
        tx.oncomplete=()=>resolve('complete');
        tx.onabort=()=>resolve('abort');
        tx.onerror=()=>{};
      });
      try{
        const initial=winrorWriteTransaction(db,'records'),initialDone=transactionDone(initial);
        initial.objectStore('records').put('original','key');
        if(await initialDone!=='complete')throw Error('Initial write failed');
        winrorPersistentStorage.setItem(key,'original');
        const pending=winrorWriteTransaction(db,'records'),pendingDone=transactionDone(pending);
        pending.objectStore('records').put('changed','key');
        window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
        let setDenied=false,removeDenied=false,propertyDenied=false,txDenied=false;
        try{winrorPersistentStorage.setItem(key,'changed')}catch{setDenied=true}
        try{winrorPersistentStorage.removeItem(key)}catch{removeDenied=true}
        try{winrorPersistentStorage[key]='changed'}catch{propertyDenied=true}
        try{winrorWriteTransaction(db,'records')}catch{txDenied=true}
        const sharedDenied=store21(key,'changed')===false;
        const outcome=await pendingDone;
        const stored=await new Promise((resolve,reject)=>{
          const req=db.transaction('records','readonly').objectStore('records').get('key');
          req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
        });
        return {allowed:window.winrorCanPersist(),inert:document.getElementById('monitor').inert,setDenied,removeDenied,propertyDenied,txDenied,sharedDenied,outcome,stored,local:localStorage.getItem(key)};
      }finally{db.close()}
    })().then(result=>document.dispatchEvent(new CustomEvent('winror-smoke-lifecycle-result',{detail:JSON.stringify(result)})),error=>document.dispatchEvent(new CustomEvent('winror-smoke-lifecycle-result',{detail:JSON.stringify({error:String(error)})})));\`;
    document.head.append(bridge);
    bridge.remove();
  `});
  assert.deepEqual(lifecycle,{allowed:false,inert:true,setDenied:true,removeDenied:true,propertyDenied:true,txDenied:true,sharedDenied:true,outcome:'abort',stored:'original',local:'original'});
  await cmd('/refresh',{});
  await waitActive();
  console.log('PASS: real storage engines reject suspended runtime writes and roll back pending IndexedDB transaction');

  // Real IndexedDB and UI, synthetic fixture only; no screen capture permission.
  const capture = await cmd('/execute/async',{args:[],script:`
    const done=arguments[arguments.length-1];
    (async()=>{
      const wait=async(fn)=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,100))}throw Error('capture UI timeout')};
      const db=await new Promise((ok,fail)=>{const r=indexedDB.open('WinCapture98',1);r.onupgradeneeded=()=>r.result.createObjectStore('videos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
      const id=Date.now(),name='winror-smoke-'+id+'.webm';
      const write=(mode,fn)=>new Promise((ok,fail)=>{const tx=db.transaction('videos',mode);fn(tx.objectStore('videos'));tx.oncomplete=ok;tx.onabort=tx.onerror=()=>fail(tx.error)});
      const launcher=[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes('WinCapture 98'));
      if(!launcher)throw Error('capture launcher missing');
      const original=URL.revokeObjectURL,confirmOriginal=window.confirm;let revoked=[];
      try{
        await write('readwrite',s=>s.put({id,name,blob:new Blob(['fixture'],{type:'video/webm'})}));
        launcher.click();window.dispatchEvent(new Event('winror-video-change'));
        const row=()=>[...document.querySelectorAll('.cap12-record')].find(x=>x.textContent.includes(name));
        await wait(row);
        URL.revokeObjectURL=function(u){revoked.push(u);return original.call(this,u)};
        row().querySelector('button').click();
        const player=()=>document.querySelector('.cap12 video');
        await wait(()=>player()?.getAttribute('src')?.startsWith('blob:'));
        const url=player().getAttribute('src');window.confirm=()=>true;
        [...row().querySelectorAll('button')].find(b=>b.textContent==='Удалить').click();
        await wait(()=>!row());
        const exists=await new Promise((ok,fail)=>{const r=db.transaction('videos').objectStore('videos').get(id);r.onsuccess=()=>ok(!!r.result);r.onerror=()=>fail(r.error)});
        return {exists,revoked:revoked.includes(url),released:!player().hasAttribute('src')};
      }finally{URL.revokeObjectURL=original;window.confirm=confirmOriginal;await write('readwrite',s=>s.delete(id));db.close()}
    })().then(done,e=>done({error:String(e)}));
  `});
  assert.deepEqual(capture,{exists:false,revoked:true,released:true});
  console.log('PASS: real IndexedDB capture listing, lazy blob open, deletion and URL release (synthetic fixture)');


  // Seed the durable intermediate state in an isolated WebDriver profile.
  await cmd('/execute/sync',{args:[],script:`
    const files=JSON.parse(localStorage.getItem('winrorFS98v1')||'[]');
    files.push({id:'smoke-purge',name:'smoke-purge.zip',source:'smoke-purge.zip',dir:'Корзина',purgePending:true,kb:1});
    localStorage.setItem('winrorFS98v1',JSON.stringify(files));
    const downloads=JSON.parse(localStorage.getItem('winrorDownloads')||'[]');
    downloads.push(['smoke-purge.zip','game','smoke']);
    localStorage.setItem('winrorDownloads',JSON.stringify(downloads));
  `});
  await cmd('/refresh',{});
  await waitActive();
  const recovery=await cmd('/execute/sync',{args:[],script:`
    window.fs98api.list('Корзина');
    return {files:JSON.parse(localStorage.getItem('winrorFS98v1')||'[]').filter(f=>f.id==='smoke-purge'||f.source==='smoke-purge.zip').length,downloads:JSON.parse(localStorage.getItem('winrorDownloads')||'[]').filter(a=>a[0]==='smoke-purge.zip').length};
  `});
  assert.deepEqual(recovery,{files:0,downloads:0});
  console.log('PASS: durable pending purge recovery after real browser page reload');
  // Probe lock scope across two actual file:// tabs, without changing application data.
  const first=await request('GET','/session/'+session+'/window');
  const lockName='winror-smoke-exclusive-lock';
  const acquired=await cmd('/execute/async',{args:[lockName],script:`
    const name=arguments[0],done=arguments[arguments.length-1];
    if(!navigator.locks){done({supported:false});return}
    navigator.locks.request(name,{ifAvailable:true},lock=>{
      if(!lock){done({supported:true,held:false});return}
      return new Promise(resolve=>{window.smokeReleaseLock=resolve;done({supported:true,held:true})});
    }).catch(e=>done({supported:false,error:String(e)}));
  `});
  assert.equal(acquired.supported,true,'Web Locks unavailable for file://');
  assert.equal(acquired.held,true);
  const second=await cmd('/window/new',{type:'tab'});
  await cmd('/window',{handle:second.handle});
  await cmd('/url',{url:pathToFileURL(resolve(__dirname,'..','index.html')).href});
  const probe=()=>cmd('/execute/async',{args:[lockName],script:`
    const name=arguments[0],done=arguments[arguments.length-1];
    navigator.locks.request(name,{ifAvailable:true},lock=>!!lock).then(done,e=>done({error:String(e)}));
  `});
  let blocked;
  for(let i=0;i<100;i++){
    blocked=await startupState();
    if(blocked.message?.includes('уже открыт'))break;
    await delay(100);
  }
  assert(blocked.message?.includes('уже открыт'),JSON.stringify(blocked));
  assert.equal(blocked.manager,false);
  assert.equal(blocked.inert,true);
  assert.equal(blocked.remaining,23);
  assert.equal(await probe(),false,'Second tab must not acquire held lock');
  await cmd('/window',{handle:first});
  await request('DELETE','/session/'+session+'/window');
  await cmd('/window',{handle:second.handle});
  let handedOff=false;
  for(let i=0;i<40;i++){if(await probe()===true){handedOff=true;break}await delay(100)}
  assert(handedOff,'Lock must be released when owner tab closes');
  await cmd('/refresh',{});
  await waitActive();
  console.log('PASS: file URL runtime exclusion and activation after owner tab closure');
  await cmd('/execute/sync',{args:[],script:`
    const files=JSON.parse(localStorage.getItem('winrorFS98v1')||'[]');
    files.push({id:'smoke-restart',name:'smoke-restart.zip',source:'smoke-restart.zip',dir:'Корзина',purgePending:true,kb:1});
    localStorage.setItem('winrorFS98v1',JSON.stringify(files));
    const downloads=JSON.parse(localStorage.getItem('winrorDownloads')||'[]');
    downloads.push(['smoke-restart.zip','game','smoke']);
    localStorage.setItem('winrorDownloads',JSON.stringify(downloads));
    localStorage.setItem('winror-smoke-restart-sentinel','persisted');
  `});
  await request('DELETE','/session/'+session);
  session=null;
  const restarted=await request('POST','/session',{capabilities:{alwaysMatch:{browserName:browser,...options}}});
  session=restarted.sessionId;
  assert(session&&session!==started.sessionId);
  await cmd('/url',{url:pathToFileURL(resolve(__dirname,'..','index.html')).href});
  await waitActive();
  const recovered=await cmd('/execute/sync',{args:[],script:`
    window.fs98api.list('Корзина');
    return {sentinel:localStorage.getItem('winror-smoke-restart-sentinel'),files:JSON.parse(localStorage.getItem('winrorFS98v1')||'[]').filter(f=>f.id==='smoke-restart'||f.source==='smoke-restart.zip').length,downloads:JSON.parse(localStorage.getItem('winrorDownloads')||'[]').filter(a=>a[0]==='smoke-restart.zip').length};
  `});
  assert.deepEqual(recovered,{sentinel:'persisted',files:0,downloads:0});
  console.log('PASS: persistent profile recovery across browser sessions');
  // Navigate away and let a second document acquire the runtime lock.
  const historyOwner=await request('GET','/session/'+session+'/window');
  await cmd('/execute/sync',{args:[],script:`
    window.__winrorHistoryProbe={restored:false};
    addEventListener('pageshow',event=>{window.__winrorHistoryProbe.restored=event.persisted});
  `});
  await cmd('/url',{url:'about:blank'});
  const replacement=await cmd('/window/new',{type:'tab'});
  await cmd('/window',{handle:replacement.handle});
  await cmd('/url',{url:pathToFileURL(resolve(__dirname,'..','index.html')).href});
  await waitActive();
  await cmd('/window',{handle:historyOwner});
  await cmd('/back',{});
  const historyProbe=await cmd('/execute/sync',{args:[],script:`
    return {sameDocument:!!window.__winrorHistoryProbe,persisted:window.__winrorHistoryProbe?.restored===true};
  `});
  console.log('History restoration evidence:',JSON.stringify(historyProbe));
  let historyState;
  for(let i=0;i<100;i++){
    historyState=await startupState();
    if(historyState.message?.includes('уже открыт'))break;
    await delay(100);
  }
  assert(historyState.message?.includes('уже открыт'),'History navigation must not restore an active competing runtime: '+JSON.stringify(historyState));
  assert.equal(historyState.manager,false);
  assert.equal(historyState.inert,true);
  assert.equal(historyState.remaining,23);
  console.log('PASS: history navigation cannot activate a competing runtime');
  // Linux CI only: kill the browser parent, not the driver or unrelated processes.
  if(process.platform==='linux'){
    await cmd('/window',{handle:replacement.handle});
    await cmd('/execute/sync',{args:[],script:`
      const files=JSON.parse(localStorage.getItem('winrorFS98v1')||'[]');
      files.push({id:'smoke-crash',name:'smoke-crash.zip',source:'smoke-crash.zip',dir:'Корзина',purgePending:true,kb:1});
      localStorage.setItem('winrorFS98v1',JSON.stringify(files));
      const downloads=JSON.parse(localStorage.getItem('winrorDownloads')||'[]');
      downloads.push(['smoke-crash.zip','game','smoke']);
      localStorage.setItem('winrorDownloads',JSON.stringify(downloads));
      localStorage.setItem('winror-smoke-crash-sentinel','persisted');
    `});
    // Allow browser storage to flush; this is a crash after a durable intent, not a power-loss test.
    await delay(5000);
    const processes=execFileSync('ps',['-eo','pid=,ppid=,args='],{encoding:'utf8'}).split('\n').map(line=>line.trim().match(/^(\d+)\s+(\d+)\s+(.+)$/)).filter(Boolean);
    const candidates=processes.filter(p=>Number(p[2])===child.pid&&p[3].includes(profile));
    assert.equal(candidates.length,1,'Expected exactly one driver-owned browser process with test profile');
    process.kill(Number(candidates[0][1]),'SIGKILL');
    try{await request('DELETE','/session/'+session)}catch(error){console.log('Expected dead session:',error.message)}
    session=null;
    const afterCrash=await request('POST','/session',{capabilities:{alwaysMatch:{browserName:browser,...options}}});
    session=afterCrash.sessionId;
    await cmd('/url',{url:pathToFileURL(resolve(__dirname,'..','index.html')).href});
    await waitActive();
    const crashRecovery=await cmd('/execute/sync',{args:[],script:`
      window.fs98api.list('Корзина');
      return {sentinel:localStorage.getItem('winror-smoke-crash-sentinel'),files:JSON.parse(localStorage.getItem('winrorFS98v1')||'[]').filter(f=>f.id==='smoke-crash'||f.source==='smoke-crash.zip').length,downloads:JSON.parse(localStorage.getItem('winrorDownloads')||'[]').filter(a=>a[0]==='smoke-crash.zip').length};
    `});
    assert.deepEqual(crashRecovery,{sentinel:'persisted',files:0,downloads:0});
    console.log('PASS: recovery after abrupt browser parent termination');
  }else console.log('SKIP: abrupt process termination requires Linux CI');
  // Serve only the generated candidate from a loopback, in-memory allowlist.
  const files=require('../scripts/build-modular.cjs').candidate(require('node:fs').readFileSync(resolve(__dirname,'..','index.html'),'utf8'));
  let fault='';
  const server=require('node:http').createServer((req,res)=>{
    const name=req.url==='/'?'index.html':req.url.slice(1);
    if(!files.has(name)||fault==='missing'&&name==='blocks/01.js'){res.writeHead(404);res.end();return}
    let body=files.get(name);
    if(fault==='corrupt'&&name==='blocks/01.js')body=(body[0]==='x'?'y':'x')+body.slice(1);
    if(fault==='oversize'&&name==='blocks/01.js')body+='x';
    res.writeHead(200,{'Content-Type':name.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream','Cache-Control':'no-store'});
    res.end(body);
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  try{
    const url='http://127.0.0.1:'+server.address().port+'/';
    for(const mode of ['missing','corrupt','oversize','']){
      fault=mode;
      await cmd('/url',{url});
      if(mode){
        let state;
        for(let i=0;i<100;i++){state=await startupState();if(state.message?.includes('Ошибка загрузки'))break;await delay(100)}
        assert(state.message?.includes('Ошибка загрузки'),JSON.stringify(state));
        assert.equal(state.manager,false);assert.equal(state.inert,true);assert.equal(state.remaining,23);
        console.log('PASS: modular runtime rejects '+mode+' resource before activation');
      }else{
        await waitActive();
        const result=await cmd('/execute/sync',{args:[],script:"return {allowed:window.winrorCanPersist(),fs:typeof window.fs98api?.list,styles:document.querySelectorAll('style').length}"});
        assert.equal(result.allowed,true);assert.equal(result.fs,'function');assert(result.styles>=25);
        console.log('PASS: modular HTTP runtime activation and filesystem API');
      }
    }
    const owner=await request('GET','/session/'+session+'/window');
    const other=await cmd('/window/new',{type:'tab'});
    await cmd('/window',{handle:other.handle});await cmd('/url',{url});
    let blocked;
    for(let i=0;i<100;i++){blocked=await startupState();if(blocked.message?.includes('уже открыт'))break;await delay(100)}
    assert(blocked.message?.includes('уже открыт'),JSON.stringify(blocked));
    assert.equal(blocked.manager,false);assert.equal(blocked.inert,true);
    await cmd('/window',{handle:owner});await request('DELETE','/session/'+session+'/window');
    await cmd('/window',{handle:other.handle});await cmd('/refresh',{});await waitActive();
    console.log('PASS: modular HTTP runtime exclusion and handoff');
  }finally{await new Promise(resolve=>server.close(resolve))}

}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  if(session) { try { await request('DELETE','/session/'+session); } catch(e) { console.error(e);process.exitCode=1; } }
  if(child && child.exitCode===null) child.kill();
  if(profile)rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
});
