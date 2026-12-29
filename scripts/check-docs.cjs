const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=fs.realpathSync(path.resolve(__dirname,'..'));
const required=['docs/PRODUCT.md','docs/SECURITY.md','docs/agents/README.md','docs/agents/COORDINATOR.md','docs/agents/ARCHITECTURE.md','docs/agents/DEVELOPMENT.md','docs/agents/SECURITY.md','docs/agents/QA-REVIEW.md','docs/agents/UX-CONTENT.md','docs/agents/DOCUMENTATION-RELEASE.md','docs/agents/HANDOFF.md','AGENTS.md','docs/GITFLOW.md','.github/ISSUE_TEMPLATE/agent-task.md','.github/pull_request_template.md','README.md','CONTRIBUTING.md','CHANGELOG.md','docs/BUILD.md','docs/MODULE-MAP.md','docs/ARCHITECTURE.md','docs/TESTING.md','docs/adr/README.md'];
function read(p){const file=path.join(root,p);assert.equal(fs.realpathSync(file),file,'Symlink not allowed: '+p);assert(fs.lstatSync(file).isFile(),'Not a regular file: '+p);const s=fs.readFileSync(file,'utf8');assert(s.trim(),p+' is empty');return s}
for(const p of required)read(p);
const dir='docs/adr',index=read(dir+'/README.md'),ids=new Set();
for(const f of fs.readdirSync(path.join(root,dir)).filter(f=>f!=='README.md')){
 assert(/^ADR-\d{4}\.md$/.test(f),'Invalid ADR filename: '+f);
 const id=f.slice(0,-3),s=read(dir+'/'+f);
 assert(!ids.has(id));ids.add(id);
 assert(s.startsWith('# '+id+': '),'ADR heading mismatch: '+f);
 for(const h of ['Статус','Контекст','Решение и альтернативы','Последствия и проверка']){const sections=s.split(/\n## /).slice(1);const matches=sections.filter(x=>x.startsWith(h+'\n'));assert.equal(matches.length,1,f+' missing or duplicate '+h);assert(matches[0].slice(h.length+1).trim(),f+' empty '+h);}
 assert(index.includes(']('+f+')'),f+' missing from index');
}
for(let i=1;i<=9;i++)assert(ids.has('ADR-'+String(i).padStart(4,'0')),'Missing baseline ADR '+i);
for(const m of index.matchAll(/\]\((ADR-\d{4}\.md)\)/g))assert(ids.has(m[1].slice(0,-3)),'Unknown ADR: '+m[1]);
console.log('PASS: required documentation and ADR registry structure');
