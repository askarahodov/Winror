'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'winror-docs-'));
try{
 for(const p of ['docs','AGENTS.md','.github/ISSUE_TEMPLATE/agent-task.md','.github/pull_request_template.md','README.md','CONTRIBUTING.md','CHANGELOG.md','scripts/check-docs.cjs']){
  const dest=path.join(tmp,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.cpSync(path.join(root,p),dest,{recursive:true});
 }
 const run=()=>spawnSync(process.execPath,[path.join(tmp,'scripts/check-docs.cjs')],{encoding:'utf8'});
 const fail=pattern=>{const r=run();assert.notEqual(r.status,0);assert.match(r.stderr,pattern)};
 {const result=run();assert.equal(result.status,0,result.stderr);}
 for(const p of ['docs/PRODUCT.md','docs/SECURITY.md','docs/agents/README.md','docs/agents/COORDINATOR.md','docs/agents/ARCHITECTURE.md','docs/agents/DEVELOPMENT.md','docs/agents/SECURITY.md','docs/agents/QA-REVIEW.md','docs/agents/UX-CONTENT.md','docs/agents/DOCUMENTATION-RELEASE.md','docs/agents/HANDOFF.md','AGENTS.md','docs/GITFLOW.md','.github/ISSUE_TEMPLATE/agent-task.md','.github/pull_request_template.md']){
  const f=path.join(tmp,p),saved=fs.readFileSync(f);fs.unlinkSync(f);fail(/ENOENT/);fs.writeFileSync(f,saved);
 }
 const policy=path.join(tmp,'docs/adr/ADR-0009.md'),policyOriginal=fs.readFileSync(policy),registry=path.join(tmp,'docs/adr/README.md'),registryOriginal=fs.readFileSync(registry,'utf8');
 fs.unlinkSync(policy);fs.writeFileSync(registry,registryOriginal.split('\n').filter(line=>!line.includes('(ADR-0009.md)')).join('\n'));fail(/Missing baseline ADR/);fs.writeFileSync(policy,policyOriginal);fs.writeFileSync(registry,registryOriginal);
 const file=path.join(tmp,'docs/adr/ADR-0001.md'),original=fs.readFileSync(file,'utf8');
 fs.unlinkSync(file);fail(/Missing baseline ADR/);fs.writeFileSync(file,original);
 fs.writeFileSync(file,original.replace(/(\n## Контекст\n)[\s\S]*?(?=\n## )/,'$1\n'));fail(/empty Контекст/);fs.writeFileSync(file,original);
 fs.writeFileSync(file,original+'\n## Контекст\nDuplicate\n');fail(/duplicate Контекст/);fs.writeFileSync(file,original);
 fs.unlinkSync(file);fs.symlinkSync(path.join(root,'docs/adr/ADR-0001.md'),file);fail(/Symlink not allowed/);fs.unlinkSync(file);fs.writeFileSync(file,original);
 assert.equal(run().status,0);
 console.log('PASS: documentation gate rejects missing baseline, empty or duplicate sections and symlinks');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
