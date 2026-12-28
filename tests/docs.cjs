'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'winror-docs-'));
try{
 for(const p of ['docs','README.md','CONTRIBUTING.md','CHANGELOG.md','scripts/check-docs.cjs']){
  const dest=path.join(tmp,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.cpSync(path.join(root,p),dest,{recursive:true});
 }
 const run=()=>spawnSync(process.execPath,[path.join(tmp,'scripts/check-docs.cjs')],{encoding:'utf8'});
 const fail=pattern=>{const r=run();assert.notEqual(r.status,0);assert.match(r.stderr,pattern)};
 assert.equal(run().status,0);
 const file=path.join(tmp,'docs/adr/ADR-0001.md'),original=fs.readFileSync(file,'utf8');
 fs.unlinkSync(file);fail(/Missing baseline ADR/);fs.writeFileSync(file,original);
 fs.writeFileSync(file,original.replace(/(\n## Контекст\n)[\s\S]*?(?=\n## )/,'$1\n'));fail(/empty Контекст/);fs.writeFileSync(file,original);
 fs.writeFileSync(file,original+'\n## Контекст\nDuplicate\n');fail(/duplicate Контекст/);fs.writeFileSync(file,original);
 fs.unlinkSync(file);fs.symlinkSync(path.join(root,'docs/adr/ADR-0001.md'),file);fail(/Symlink not allowed/);fs.unlinkSync(file);fs.writeFileSync(file,original);
 assert.equal(run().status,0);
 console.log('PASS: documentation gate rejects missing baseline, empty or duplicate sections and symlinks');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
