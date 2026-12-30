'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {candidate,preload,fromSources}=require('../scripts/build-modular.cjs');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const a=candidate(html),b=candidate(html);
assert.deepEqual(a,b);assert.deepEqual(fromSources(),a);assert.equal(a.size,51);
assert(Buffer.byteLength(a.get('index.html'))<=20480);
assert.equal((a.get('index.html').match(/data-winror-resource="/g)||[]).length,50);
assert(a.get('index.html').includes('<style id="winror-modular-loading">#monitor{display:none}</style>'),'missing modular loading style');
assert.throws(()=>candidate(html.replace('data-winror-order="0"','data-winror-order="9"')),/order/);
assert.throws(()=>candidate(html.replace(/<style>[\s\S]*?<\/style>/,'')));
const src=preload.toString();
assert(src.includes('pageshow')&&src.includes('persisted')&&src.includes('location.reload'),'missing pageshow persisted reload guard');
assert(src.includes('pagehide'),'missing pagehide suspend/abort');
assert(src.includes('winror-modular-loading')&&src.includes('loading.remove()'),'missing loading style removal in preload');
console.log('PASS: deterministic modular candidate, shell limit, order and missing block rejection');

const {outputs,write}=require('../scripts/build-dual.cjs');
const {createHash}=require('node:crypto');
const dual=outputs();
assert.deepEqual(dual,outputs());
assert(dual.get('index.html').equals(Buffer.from(html)));
assert.equal(dual.size,53);
const sums=dual.get('SHA256SUMS').toString().trim().split('\n');
assert.equal(sums.length,52);
for(const line of sums){
  const [digest,name]=line.split('  ');
  assert.equal(createHash('sha256').update(dual.get(name)).digest('hex'),digest);
}
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'winror-dual-'));
try{
  const out=path.join(temp,'dist');
  write(out,dual);
  for(const [name,bytes] of dual)assert(fs.readFileSync(path.join(out,name)).equals(bytes));
  assert.throws(()=>write(out,dual),/EEXIST/);
  assert(fs.readFileSync(path.join(out,'index.html')).equals(dual.get('index.html')));
}finally{fs.rmSync(temp,{recursive:true,force:true})}
console.log('PASS: dual output determinism, standalone equivalence, checksums and existing-directory refusal');
