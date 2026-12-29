'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {candidate}=require('./build-modular.cjs');
const root=path.resolve(__dirname,'..');
function outputs(){
  const standalone=execFileSync(process.execPath,[path.join(root,'scripts/build.cjs'),'--stdout'],{maxBuffer:32*1024*1024});
  const files=new Map([['index.html',standalone]]);
  for(const [name,body] of candidate(standalone.toString('utf8')))files.set('modular/'+name,Buffer.from(body,'utf8'));
  const sums=[...files].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([name,bytes])=>createHash('sha256').update(bytes).digest('hex')+'  '+name).join('\n')+'\n';
  files.set('SHA256SUMS',Buffer.from(sums));
  return files;
}
function write(out,files){
  fs.mkdirSync(out,{mode:0o700});
  try{
    for(const [name,bytes] of files){
      const target=path.join(out,name);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.writeFileSync(target,bytes,{flag:'wx',mode:0o644});
    }
  }catch(error){fs.rmSync(out,{recursive:true,force:true});throw error}
}
if(require.main===module){
  assert(process.argv.length===2||process.argv.length===3,'Usage: node scripts/build-dual.cjs [new-output-directory]');
  const files=outputs(),out=path.resolve(process.argv[2]||path.join(root,'dist'));
  write(out,files);
  console.log('Standalone: '+files.get('index.html').length+' bytes; modular shell: '+files.get('modular/index.html').length+' bytes; modular total: '+[...files].filter(([name])=>name.startsWith('modular/')).reduce((n,[,bytes])=>n+bytes.length,0)+' bytes');
}
module.exports={outputs,write};
