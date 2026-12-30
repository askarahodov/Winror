'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const commit=git('rev-parse','HEAD');
assert(/^[a-f0-9]{40}$/.test(commit),'Invalid commit ID');
assert(!process.env.GITHUB_SHA||process.env.GITHUB_SHA===commit,'Checkout does not match workflow SHA');
assert.equal(git('status','--porcelain','--untracked-files=all'),'','Release artifacts require a clean checkout');
execFileSync(process.execPath,[path.join(root,'scripts/build.cjs'),'--check'],{cwd:root,stdio:'inherit'});
const html=fs.readFileSync(path.join(root,'index.html'));
const sha256=createHash('sha256').update(html).digest('hex');
const dual=require('./build-dual.cjs').outputs();
assert(dual.get('index.html').equals(html),'Standalone mismatch');
const out=path.join(root,'release-artifacts');
fs.mkdirSync(out,{mode:0o700});
try{
  const metadata={schemaVersion:1,commit,nodeVersion:process.version,artifact:'index.html',bytes:html.length,sha256};
  for(const [name,bytes] of [['index.html',html],['SHA256SUMS',dual.get('SHA256SUMS')],['build-info.json',JSON.stringify(metadata,null,2)+'\n']]){
    fs.writeFileSync(path.join(out,name),bytes,{flag:'wx',mode:0o644});
  }
  const modular=[...dual].filter(([name])=>name.startsWith('modular/'));
  for(const [name,bytes] of modular){
    const target=path.join(out,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,bytes,{flag:'wx',mode:0o644});
  }
  fs.writeFileSync(path.join(out,'modular-build-info.json'),JSON.stringify({schemaVersion:1,commit,nodeVersion:process.version,files:modular.map(([name,bytes])=>({name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}))},null,2)+'\n',{flag:'wx',mode:0o644});
  console.log('Prepared standalone artifact: '+html.length+' bytes; SHA-256 '+sha256);
}catch(error){fs.rmSync(out,{recursive:true,force:true});throw error}
