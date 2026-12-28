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
  const originalHtml=fs.readFileSync(path.join(temp,'index.html'));
  fs.unlinkSync(path.join(temp,'index.html'));
  assert.equal(run().status,0,'Build must work without existing artifact');
  assert(originalHtml.equals(fs.readFileSync(path.join(temp,'index.html'))),'Fresh build must match original bytes');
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
  bad([{...manifest[0],open:'<style id="wrong">'},...manifest.slice(1)],/Opening tag drift/);
  fs.unlinkSync(moduleFile);
  expectFail(check(),/ENOENT/);
  fs.symlinkSync(path.join(temp,'index.html'),moduleFile);
  expectFail(check(),/Symlink not allowed/);
  fs.unlinkSync(moduleFile);
  fs.writeFileSync(moduleFile,source);
  assert.equal(run().status,0);
  const assetManifestFile=path.join(temp,'src/assets.json');
  const assetOriginal=fs.readFileSync(assetManifestFile,'utf8'),assets=JSON.parse(assetOriginal);
  function badAsset(entries,pattern){
    fs.writeFileSync(assetManifestFile,JSON.stringify(entries));
    expectFail(check(),pattern);
    fs.writeFileSync(assetManifestFile,assetOriginal);
  }
  badAsset([...assets,assets[0]],/Duplicate asset ID/);
  badAsset([{...assets[0],paths:['../index.html']},...assets.slice(1)],/Invalid asset path/);
  badAsset([{...assets[0],mime:'text\/html'},...assets.slice(1)],/Unsupported asset MIME/);
  badAsset([{...assets[0],block:0},...assets.slice(1)],/Asset marker in wrong block/);
  const multi=assets.find(a=>a.paths.length>1);
  badAsset(assets.map(a=>a===multi?{...a,paths:[...a.paths].reverse()}:a),/Invalid asset path or part order/);
  const binary=path.join(temp,assets[0].paths[0]),binaryOriginal=fs.readFileSync(binary);
  fs.unlinkSync(binary);
  expectFail(check(),/ENOENT/);
  fs.symlinkSync(path.join(temp,'index.html'),binary);
  expectFail(check(),/Symlink not allowed/);
  fs.unlinkSync(binary);
  fs.writeFileSync(binary,binaryOriginal);
  const templateFile=path.join(temp,'src/index.template.html'),template=fs.readFileSync(templateFile,'utf8');
  fs.writeFileSync(templateFile,template.replace('@@WINROR_BLOCK_0@@','@@WINROR_BLOCK_999@@'));
  expectFail(check(),/Unexpected template block marker/);
  fs.writeFileSync(templateFile,template);
  assert.equal(check().status,0);
  assert(originalHtml.equals(fs.readFileSync(path.join(temp,'index.html'))));
  fs.unlinkSync(path.join(temp,'index.html'));
  fs.symlinkSync(moduleFile,path.join(temp,'index.html'));
  expectFail(run(),/Symlink not allowed/);
  assert.equal(fs.readFileSync(moduleFile,'utf8'),source);
  console.log('PASS: independent deterministic build; rejects drift, invalid manifests, missing inputs, symlinks, asset reorder and closing tags');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
