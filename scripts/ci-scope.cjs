'use strict';
const {execFileSync}=require('node:child_process');
function docsOnly(paths){
  return paths.length>0&&paths.every(p=>/^docs\/[a-zA-Z0-9_./-]+\.md$/.test(p)&&!p.split('/').includes('..'));
}
function classify(env,run=execFileSync){
  if(!['push','pull_request'].includes(env.EVENT)||!(/^[a-f0-9]{40}$/.test(env.BASE||''))||/^0+$/.test(env.BASE))return false;
  try{
    const raw=run('git',['diff','--name-only','--no-renames','-z',env.BASE,'HEAD','--'],{encoding:'utf8'});
    return docsOnly(raw.split('\0').filter(Boolean));
  }catch{return false}
}
if(require.main===module)console.log('docs_only='+classify(process.env));
module.exports={docsOnly,classify};
