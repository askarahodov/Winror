'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const hash=s=>createHash('sha256').update(s).digest('hex');
function candidate(html){
  const files=new Map(),entries=[];
  let scripts=0,styles=0,startups=0;
  const shell=html.replace(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi,(whole,kind,attrs,body)=>{
    if(kind==='script'&&!attrs.includes('type="application/x-winror"')){
      assert.equal(attrs,'','Unexpected startup wrapper');
      startups++;
      return whole;
    }
    const index=entries.length;
    const name='blocks/'+String(index).padStart(2,'0')+'.'+(kind==='script'?'js':'css');
    if(kind==='script'){
      assert(attrs.includes('data-winror-order="'+scripts+'"'),'Script order drift');scripts++;
    }else styles++;
    files.set(name,body);
    entries.push({name,kind,sha256:hash(body),bytes:Buffer.byteLength(body)});
    return '<'+kind+attrs+' data-winror-resource="'+index+'"></'+kind+'>';
  });
  assert.equal(scripts,24);assert.equal(styles,26);assert.equal(startups,3);
  // Minimal loading state: hide #monitor until verified styles install; #winror-startup-status stays visible.
  assert(shell.includes('</head>'),'Missing shell head end');
  const loadingStyle='<style id="winror-modular-loading">#monitor{display:none}</style>';
  assert(!shell.includes(loadingStyle),'Loading style already present');
  const shellWithLoading=shell.replace('</head>',loadingStyle+'</head>');
  assert(shellWithLoading.includes(loadingStyle),'Loading style not injected');
  // Startup scripts must not execute until all resources have been verified.
  const startup=[];
  const inert=shellWithLoading.replace(/<script>([\s\S]*?)<\/script>/g,(_,body)=>{startup.push(body);return '';});
  assert.equal(startup.length,3);
  const loader='('+preload.toString()+')('+JSON.stringify(entries)+','+JSON.stringify(startup).replace(/</g,'\\u003c')+');';
  assert(!/<\/script/i.test(loader));
  const output=inert.replace('</body>','<script>'+loader+'</script></body>');
  assert(Buffer.byteLength(output)<=20480,'Candidate shell exceeds 20 KiB');
  files.set('index.html',output);
  return files;
}
async function preload(entries,startup){
const status=document.getElementById('winror-startup-status');let suspended=false;const controller=new AbortController();const suspend=()=>{suspended=true;controller.abort()};const deadline=setTimeout(()=>controller.abort(),15000);addEventListener('pageshow',e=>{if(e.persisted)location.reload()},{capture:true});addEventListener('pagehide',suspend,{once:true,capture:true});try{if(!['http:','https:'].includes(location.protocol)||!isSecureContext||!crypto.subtle||!navigator.locks)throw Error('Unsupported modular context');const nodes=Array.from(document.querySelectorAll('[data-winror-resource]'));if(nodes.length!==entries.length)throw Error('Invalid resource count');const bodies=await Promise.all(entries.map(async(entry,i)=>{if(nodes[i].dataset.winrorResource!==String(i)||nodes[i].localName!==entry.kind)throw Error('Resource order');const url=new URL(entry.name,location.href);if(url.origin!==location.origin)throw Error('Resource origin');const response=await fetch(url,{mode:'same-origin',credentials:'same-origin',redirect:'error',cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Resource unavailable');if(!response.body)throw Error('Missing resource body');const reader=response.body.getReader(),bytes=new Uint8Array(entry.bytes);let offset=0;try{for(;;){const {done,value}=await reader.read();if(done)break;if(value.byteLength>bytes.length-offset)throw Error('Resource exceeds expected length');bytes.set(value,offset);offset+=value.byteLength;}}finally{reader.releaseLock();}if(offset!==bytes.length)throw Error('Resource length');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==entry.sha256)throw Error('Resource integrity');return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);}));if(suspended||controller.signal.aborted)throw Error('Suspended preload');for(let i=0;i<nodes.length;i++){nodes[i].textContent=bodies[i];nodes[i].removeAttribute('data-winror-resource');}const loading=document.getElementById('winror-modular-loading');if(loading)loading.remove();for(const source of startup){let complete=false;Object.defineProperty(globalThis,'__winrorPreloadComplete',{value:()=>{complete=true},configurable:true});try{const script=document.createElement('script');script.textContent=source+'\n;globalThis.__winrorPreloadComplete();\n';document.body.append(script);if(!complete)throw Error('Startup script incomplete');}finally{delete globalThis.__winrorPreloadComplete}}}catch(error){status.hidden=false;status.textContent='Ошибка загрузки Winror. Обновите страницу.';}finally{controller.abort();clearTimeout(deadline);removeEventListener('pagehide',suspend,true);}}
function fromSources(){
  const html=execFileSync(process.execPath,[path.join(root,'scripts/build.cjs'),'--stdout'],{maxBuffer:32*1024*1024,encoding:'utf8'});
  return candidate(html);
}
if(require.main===module){
  assert.equal(process.argv.length,3,'Usage: node scripts/build-modular.cjs <new-output-directory>');
  const files=fromSources();
  const out=path.resolve(process.argv[2]);
  fs.mkdirSync(out,{mode:0o700});
  try{
    fs.mkdirSync(path.join(out,'blocks'));
    for(const [name,body] of files)fs.writeFileSync(path.join(out,name),body,{flag:'wx'});
  }catch(error){fs.rmSync(out,{recursive:true,force:true});throw error;}
  console.log('Modular candidate: '+Buffer.byteLength(files.get('index.html'))+' shell bytes; '+files.size+' files');
}
module.exports={candidate,preload,fromSources};
