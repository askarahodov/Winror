'use strict';
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'winror-build-'));
try{
  for(const name of ['src','index.html','scripts/build.cjs']){
    const dest=path.join(temp,name);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.cpSync(path.join(root,name),dest,{recursive:true});
  }
  const run=(...args)=>spawnSync(process.execPath,[path.join(temp,'scripts/build.cjs'),...args],{encoding:'utf8'});
  const check=()=>run('--check');
  const expectFail=(result,pattern)=>{assert.notEqual(result.status,0);assert.match(result.stderr,pattern)};
  assert.equal(check().status,0);
  const manifestFile=path.join(temp,'src/blocks.json');
  const original=fs.readFileSync(manifestFile,'utf8'),manifest=JSON.parse(original);
  const moduleFile=path.join(temp,manifest[0].path),source=fs.readFileSync(moduleFile,'utf8');
  fs.writeFileSync(moduleFile,source+'\n/* build test */\n');
  expectFail(check(),/Generated HTML differs/);
  assert.equal(run().status,0);
  assert.equal(check().status,0);
  const first=fs.readFileSync(path.join(temp,'index.html'));
  assert.equal(run().status,0);
  assert(first.equals(fs.readFileSync(path.join(temp,'index.html'))),'Repeated build must be deterministic');
  fs.writeFileSync(moduleFile,source+'</style>');
  expectFail(check(),/Premature closing tag/);
  fs.writeFileSync(moduleFile,source);
  function bad(entries,pattern){
    fs.writeFileSync(manifestFile,JSON.stringify(entries));
    expectFail(check(),pattern);
    fs.writeFileSync(manifestFile,original);
  }
  bad([...manifest,manifest[0]],/Duplicate block index/);
  bad([{...manifest[0],path:'../index.html'}],/Invalid module path/);
  bad([{...manifest[0],index:9999}],/Missing extracted block/);
  bad([{...manifest[0],open:'<style id="wrong">'}],/Opening tag drift/);
  fs.unlinkSync(moduleFile);
  expectFail(check(),/ENOENT/);
  fs.symlinkSync(path.join(temp,'index.html'),moduleFile);
  expectFail(check(),/Symlink not allowed/);
  console.log('PASS: build deterministic; rejects drift, bad manifest, missing files, symlinks and closing tags');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
