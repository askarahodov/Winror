const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const required=['README.md','CONTRIBUTING.md','CHANGELOG.md','docs/BUILD.md','docs/MODULE-MAP.md','docs/ARCHITECTURE.md','docs/TESTING.md','docs/adr/README.md'];
function read(p){const s=fs.readFileSync(path.join(root,p),'utf8');assert(s.trim(),p+' is empty');return s}
for(const p of required)read(p);
const dir='docs/adr',index=read(dir+'/README.md'),ids=new Set();
for(const f of fs.readdirSync(path.join(root,dir)).filter(f=>f!=='README.md')){
 assert(/^ADR-\d{4}\.md$/.test(f),'Invalid ADR filename: '+f);
 const id=f.slice(0,-3),s=read(dir+'/'+f);
 assert(!ids.has(id));ids.add(id);
 assert(s.startsWith('# '+id+': '),'ADR heading mismatch: '+f);
 for(const h of ['Статус','Контекст','Решение и альтернативы','Последствия и проверка'])assert(s.includes('\n## '+h+'\n'),f+' missing '+h);
 assert(index.includes(']('+f+')'),f+' missing from index');
}
assert(ids.size>=8,'Missing baseline ADRs');
for(const m of index.matchAll(/\]\((ADR-\d{4}\.md)\)/g))assert(ids.has(m[1].slice(0,-3)),'Unknown ADR: '+m[1]);
console.log('PASS: required documentation and ADR registry structure');
