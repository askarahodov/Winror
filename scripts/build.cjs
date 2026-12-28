// Transitional byte-preserving assembler. No runtime imports or dependencies.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const base=fs.readFileSync(path.join(root,'index.html'));
const input=base.toString('utf8');
assert(Buffer.from(input,'utf8').equals(base),'index.html is not canonical UTF-8');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'src/blocks.json'),'utf8'));
assert(Array.isArray(manifest)&&manifest.length>0,'Missing extracted blocks');
const indices=new Set(),paths=new Set();
for(const entry of manifest){
  assert(Number.isSafeInteger(entry.index)&&entry.index>=0,'Invalid block index');
  assert(!indices.has(entry.index),'Duplicate block index');
  assert(typeof entry.path==='string'&&/^src\/(styles|story|apps)\/[a-z0-9-]+\.(css|js)$/.test(entry.path),'Invalid module path');
  assert(!paths.has(entry.path),'Duplicate module path');
  indices.add(entry.index);paths.add(entry.path);
}
let index=0,used=0;
const output=input.replace(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi,(whole,kind,attrs,body)=>{
  const position=index++;
  const entry=manifest.find(e=>e.index===position);
  if(!entry)return whole;
  const open=whole.slice(0,whole.indexOf('>')+1),close=whole.slice(whole.lastIndexOf('</'));
  assert.equal(open,entry.open,'Opening tag drift: '+entry.path);
  assert.equal(close,entry.close,'Closing tag drift: '+entry.path);
  assert(entry.path.endsWith(kind.toLowerCase()==='script'?'.js':'.css'),'Wrong module kind');
  const file=path.join(root,entry.path);
  const actual=fs.realpathSync(file);
  assert.equal(actual,file,'Symlink not allowed');
  const bytes=fs.readFileSync(actual),text=bytes.toString('utf8');
  assert(Buffer.from(text,'utf8').equals(bytes),'Invalid module UTF-8');
  assert(!new RegExp('</'+kind+'(?=[\\s/>])','i').test(text),'Premature closing tag');
  used++;
  return open+text+close;
});
assert.equal(used,manifest.length,'Missing extracted block');
const result=Buffer.from(output,'utf8');
const args=process.argv.slice(2);
if(args.length===1&&args[0]==='--check'){
  assert(result.equals(base),'Generated HTML differs from index.html; rebuild and review');
  console.log('PASS: byte-identical build from '+used+' extracted modules');
}else if(args.length===0){
  if(!result.equals(base)){
    const target=path.join(root,'index.html');
    assert.equal(fs.realpathSync(target),target,'Symlink not allowed');
    fs.writeFileSync(target,result);
  }
  console.log('Built index.html from '+used+' extracted modules');
}else throw Error('Usage: node scripts/build.cjs [--check]');
