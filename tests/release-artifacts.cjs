'use strict';
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'winror-release-'));
const env={...process.env};
delete env.GITHUB_SHA;
for(const name of Object.keys(env))if(name.startsWith('GIT_'))delete env[name];
const call=(command,args,extra={})=>spawnSync(command,args,{cwd:temp,env:{...env,...extra},encoding:'utf8'});
function git(...args){const result=call('git',args);assert.equal(result.status,0,result.stderr);return result.stdout.trim()}
const run=(extra={})=>call(process.execPath,['scripts/release-artifacts.cjs'],extra);
function fail(result,pattern){assert.notEqual(result.status,0);assert.match(result.stderr,pattern)}
const out=path.join(temp,'release-artifacts');
try{
  for(const name of ['src','index.html','scripts/build.cjs','scripts/release-artifacts.cjs','scripts/build-dual.cjs','scripts/build-modular.cjs','.gitattributes']){
    const dest=path.join(temp,name);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.cpSync(path.join(root,name),dest,{recursive:true});
  }
  git('init','-q');
  git('config','user.name','Winror test');
  git('config','user.email','test@example.invalid');
  git('config','commit.gpgsign','false');
  git('add','--all');
  git('commit','-qm','fixture');
  const head=git('rev-parse','HEAD');
  const htmlPath=path.join(temp,'index.html');
  const original=fs.readFileSync(htmlPath);
  const digest=createHash('sha256').update(original).digest('hex');
  fail(run({GITHUB_SHA:'0'.repeat(40)}),/Checkout does not match workflow SHA/);
  assert(!fs.existsSync(out));
  fs.appendFileSync(htmlPath,'dirty');
  fail(run(),/Release artifacts require a clean checkout/);
  assert(!fs.existsSync(out));
  fs.writeFileSync(htmlPath,original);
  fs.writeFileSync(path.join(temp,'untracked.txt'),'dirty');
  fail(run(),/Release artifacts require a clean checkout/);
  fs.unlinkSync(path.join(temp,'untracked.txt'));
  assert(!fs.existsSync(out));
  const result=run({GITHUB_SHA:head});
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(fs.readdirSync(out).sort(),['SHA256SUMS','build-info.json','index.html','modular','modular-build-info.json']);
  const check=()=>{
    assert(original.equals(fs.readFileSync(path.join(out,'index.html'))));
    const lines=fs.readFileSync(path.join(out,'SHA256SUMS'),'utf8').trim().split('\n');
    assert.equal(lines.length,52);
    assert.equal(lines[0],digest+'  index.html');
    const info=JSON.parse(fs.readFileSync(path.join(out,'modular-build-info.json'),'utf8'));
    assert.equal(info.commit,head);assert.equal(info.files.length,51);
    for(const entry of info.files){
      const bytes=fs.readFileSync(path.join(out,entry.name));
      assert.equal(bytes.length,entry.bytes);
      assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);
      assert(lines.includes(entry.sha256+'  '+entry.name));
    }
    assert.equal(new Set(info.files.map(e=>e.name)).size,51);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out,'build-info.json'),'utf8')),{schemaVersion:1,commit:head,nodeVersion:process.version,artifact:'index.html',bytes:original.length,sha256:digest});
  };
  check();
  fail(run(),/Release artifacts require a clean checkout/);
  check();
  fs.rmSync(out,{recursive:true,force:true});
  // A committed but stale generated artifact must be rejected even on a clean checkout.
  fs.appendFileSync(htmlPath,'stale');
  git('add','index.html');
  git('commit','-qm','stale artifact');
  fail(run(),/Generated HTML differs/);
  assert(!fs.existsSync(out));
  console.log('PASS: artifact checksum, metadata, clean checkout, SHA mismatch, existing output and stale artifact rejection');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
