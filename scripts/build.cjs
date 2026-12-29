// Deterministic standalone assembler. Inputs are trusted, reviewed repository sources.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=fs.realpathSync(path.resolve(__dirname,'..'));
function regular(relative){
  const file=path.join(root,relative);
  assert.equal(fs.realpathSync(file),file,'Symlink not allowed: '+relative);
  assert(fs.lstatSync(file).isFile(),'Not a regular file: '+relative);
  return file;
}
function readText(relative){
  const bytes=fs.readFileSync(regular(relative)),text=bytes.toString('utf8');
  assert(Buffer.from(text,'utf8').equals(bytes),'Invalid UTF-8: '+relative);
  return text;
}
const manifest=JSON.parse(readText('src/blocks.json'));
const assets=JSON.parse(readText('src/assets.json'));
assert(Array.isArray(manifest)&&manifest.length>0,'Missing extracted blocks');
assert(Array.isArray(assets),'Invalid asset manifest');
const indices=new Set(),paths=new Set(),assetIds=new Map(),assetPaths=new Set();
for(const [position,entry] of manifest.entries()){
  assert(entry&&typeof entry==='object','Invalid block entry');
  assert(Number.isSafeInteger(entry.index)&&entry.index>=0,'Invalid block index');
  assert(!indices.has(entry.index),'Duplicate block index');
  assert.equal(entry.index,position,'Missing extracted block or out-of-order manifest');
  assert(typeof entry.path==='string'&&/^src\/(core|styles|story|apps)\/[a-z0-9-]+\.(css|js)$/.test(entry.path),'Invalid module path');
  const parts=entry.parts===undefined?[entry.path]:entry.parts;
  assert(Array.isArray(parts)&&parts.length>0&&parts[0]===entry.path,'Invalid module parts');
  if(entry.parts!==undefined)assert(entry.path.endsWith('.js'),'Only scripts may have parts');
  for(const part of parts){
    assert(typeof part==='string'&&/^src\/(core|styles|story|apps)\/[a-z0-9-]+\.(css|js)$/.test(part),'Invalid module path');
    assert(part.endsWith(entry.path.slice(entry.path.lastIndexOf('.'))),'Invalid part kind');
    assert(!paths.has(part),'Duplicate module path');
    paths.add(part);
  }
  assert(typeof entry.open==='string'&&typeof entry.close==='string','Invalid wrapper');
  indices.add(entry.index);
}
const extensions={'audio/mpeg':'mp3','image/jpeg':'jpg','image/png':'png'};
for(const entry of assets){
  assert(entry&&typeof entry==='object','Invalid asset entry');
  assert(typeof entry.id==='string'&&/^[a-z0-9-]+$/.test(entry.id),'Invalid asset ID');
  assert(!assetIds.has(entry.id),'Duplicate asset ID');
  assert(Object.hasOwn(extensions,entry.mime),'Unsupported asset MIME');
  assert(indices.has(entry.block),'Invalid asset block');
  assert(Array.isArray(entry.paths)&&entry.paths.length>0,'Missing asset parts');
  for(const [i,p] of entry.paths.entries()){
    const expected=entry.paths.length===1?'src/assets/'+entry.id+'.'+extensions[entry.mime]:'src/assets/'+entry.id+'.part-'+String(i).padStart(2,'0')+'.bin';
    assert.equal(p,expected,'Invalid asset path or part order');
    assert(!assetPaths.has(p),'Duplicate asset path');
    assetPaths.add(p);
  }
  assetIds.set(entry.id,entry);
}
const template=readText('src/index.template.html');
const usedAssets=new Set();
let index=0,scriptOrder=0;
let output=template.replace(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi,(whole,kind,attrs,body)=>{
  const position=index++,entry=manifest[position];
  assert(entry,'Unexpected inline block');
  const open=whole.slice(0,whole.indexOf('>')+1),close=whole.slice(whole.lastIndexOf('</'));
  assert.equal(open,entry.open,'Opening tag drift: '+entry.path);
  assert.equal(close,entry.close,'Closing tag drift: '+entry.path);
  assert.equal(body,'@@WINROR_BLOCK_'+position+'@@','Unexpected template block marker');
  assert(entry.path.endsWith(kind.toLowerCase()==='script'?'.js':'.css'),'Wrong module kind');
  let source=(entry.parts===undefined?[entry.path]:entry.parts).map(readText).join('');
  source=source.replace(/@@WINROR_ASSET_([a-z0-9-]+)@@/g,(_marker,id)=>{
    const asset=assetIds.get(id);
    assert(asset,'Unknown asset marker: '+id);
    assert.equal(asset.block,position,'Asset marker in wrong block');
    assert(!usedAssets.has(id),'Duplicate asset marker');
    usedAssets.add(id);
    const parts=asset.paths.map(p=>fs.readFileSync(regular(p)));
    assert(parts.every(p=>p.length>0),'Empty asset part');
    return 'data:'+asset.mime+';base64,'+Buffer.concat(parts).toString('base64');
  });
  assert(!source.includes('@@WINROR_'),'Unresolved module marker');
  assert(!new RegExp('</'+kind+'(?=[\\s/>])','i').test(source),'Premature closing tag');
  if(kind.toLowerCase()==='script'){
    assert(/^<script(?: id=(?:"[a-z0-9-]+"|'[a-z0-9-]+'))?>$/i.test(open),'Unsupported classic script wrapper');
    return open.slice(0,-1)+' type="application/x-winror" data-winror-order="'+scriptOrder+++'">'+source+close;
  }
  return open+source+close;
});
assert.equal(index,manifest.length,'Missing extracted block');
assert.equal(usedAssets.size,assetIds.size,'Unused asset entry');
assert(!output.includes('@@WINROR_'),'Unresolved template marker');
assert.equal(scriptOrder,23,'Unexpected runtime script count');
const startup=['startup-lock','startup-dom','startup-browser'].map(name=>{
  const source=readText('src/core/'+name+'.js');
  assert(!/<\/script(?=[\s/>])/i.test(source),'Premature startup closing tag');
  return '<script>'+source+'</script>';
}).join('');
assert(output.includes('<div id="monitor">'),'Missing monitor');
output=output.replace('<div id="monitor">','<div id="winror-startup-status" role="status">Безопасный запуск Winror…</div><div id="monitor" inert>');
assert(output.includes('</body>'),'Missing body end');
output=output.replace('</body>',startup+'</body>');
const result=Buffer.from(output,'utf8'),target=path.join(root,'index.html');
const args=process.argv.slice(2);
if(args.length===1&&args[0]==='--stdout'){
  process.stdout.write(result);
}else if(args.length===1&&args[0]==='--check'){
  const base=fs.readFileSync(regular('index.html'));
  if(!result.equals(base)){
    let offset=0;
    while(offset<Math.min(base.length,result.length)&&base[offset]===result[offset])offset++;
    throw Error('Generated HTML differs from index.html; first differing byte '+offset+', expected '+base.length+' bytes, generated '+result.length+' bytes; rebuild and review');
  }
  console.log('PASS: byte-identical build from '+manifest.length+' extracted modules and '+assets.length+' assets');
}else if(args.length===0){
  let present=true;
  try{fs.lstatSync(target)}catch(error){if(error.code!=='ENOENT')throw error;present=false}
  const current=present?fs.readFileSync(regular('index.html')):null;
  if(!current||!result.equals(current)){
    const tmp=fs.mkdtempSync(path.join(root,'.winror-build-'));
    try{
      const next=path.join(tmp,'index.html');
      fs.writeFileSync(next,result,{flag:'wx',mode:0o644});
      fs.renameSync(next,target);
    }finally{fs.rmSync(tmp,{recursive:true,force:true})}
  }
  console.log('Built index.html from '+manifest.length+' extracted modules and '+assets.length+' assets');
}else throw Error('Usage: node scripts/build.cjs [--check|--stdout]');
