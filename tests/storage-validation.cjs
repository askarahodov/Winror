'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'..','src/core/storage.js'),'utf8');
function norm(v){return JSON.parse(JSON.stringify(v));}
function context(stored=new Map()){
  const document={body:{children:[]},getElementById:()=>null,createElement:()=>({})};
  const window={winrorCanPersist:()=>true,addEventListener(){},removeEventListener(){}};
  const localStorage={
    getItem(k){return stored.has(k)?stored.get(k):null;},
    setItem(k,v){stored.set(k,String(v));return true;},
    removeItem(k){stored.delete(k);}
  };
  const ctx=vm.createContext({document,window,localStorage,console:{warn(){}}});
  vm.runInContext(source,ctx);
  return {ctx,stored};
}
// validateStoredValue — primitive shapes
assert.equal(context().ctx.validateStoredValue('text','text'),true,'primitive string shape matches');
assert.equal(context().ctx.validateStoredValue('text',5),false,'primitive string shape rejects number');
assert.equal(context().ctx.validateStoredValue('text',null),false,'primitive string shape rejects null');
assert.equal(context().ctx.validateStoredValue(42,42),true,'primitive number shape matches');
assert.equal(context().ctx.validateStoredValue(42,'42'),false,'primitive number shape rejects string');
assert.equal(context().ctx.validateStoredValue(true,true),true,'primitive boolean shape matches');
assert.equal(context().ctx.validateStoredValue(true,1),false,'primitive boolean shape rejects number');
// validateStoredValue — object shapes
assert.equal(context().ctx.validateStoredValue({name:'',age:0},{name:'Ada',age:36}),true,'object shape matches all keys');
// R-003 regression: object shape accepts missing default keys (filled by {...d,...v} in load21)
assert.equal(context().ctx.validateStoredValue({name:'',age:0},{name:'Ada'}),true,'object shape accepts missing default key');
assert.equal(context().ctx.validateStoredValue({name:'',age:0},{name:'Ada',age:'36'}),false,'object shape rejects wrong value type');
assert.equal(context().ctx.validateStoredValue({name:'',age:0},{name:'Ada',age:36,extra:1}),true,'object shape ignores extra keys');
assert.equal(context().ctx.validateStoredValue({name:'',age:0},null),false,'object shape rejects null');
assert.equal(context().ctx.validateStoredValue({name:'',age:0},[1,2]),false,'object shape rejects array');
assert.equal(context().ctx.validateStoredValue({name:'',age:0},'text'),false,'object shape rejects string');
assert.equal(context().ctx.validateStoredValue({},{a:1}),true,'empty object shape accepts any object');
// validateStoredValue — array shapes
assert.equal(context().ctx.validateStoredValue(['a','b'],['c','d']),true,'array shape matches same-length primitives');
assert.equal(context().ctx.validateStoredValue(['a','b'],['c']),false,'array shape rejects length mismatch');
assert.equal(context().ctx.validateStoredValue(['a','b'],['c',2]),false,'array shape rejects element type mismatch');
assert.equal(context().ctx.validateStoredValue([{x:0}],[{x:1}]),true,'array shape recurses into object elements');
// R-003 regression: missing nested keys allowed; nested wrong type still rejected
assert.equal(context().ctx.validateStoredValue([{x:0}],[{x:'a'}]),false,'array shape recurses rejects nested wrong type');
assert.equal(context().ctx.validateStoredValue([[1,2]],[[3,4]]),true,'array shape recurses into nested arrays');
assert.equal(context().ctx.validateStoredValue([[1,2]],[[3]]),false,'array shape recurses rejects nested length mismatch');
assert.equal(context().ctx.validateStoredValue(['a','b'],'text'),false,'array shape rejects non-array value');
assert.equal(context().ctx.validateStoredValue([],[]),true,'empty array shape matches empty array');
// R-003 regression: empty array shape accepts any non-empty array (paired/archives defaults)
assert.equal(context().ctx.validateStoredValue([],['a']),true,'empty array shape accepts non-empty array');
console.log('PASS: validateStoredValue unit cases');
// load21 — object branch validation
{
  const {ctx,stored}=context();
  stored.set('cfg','{"theme":"dark","volume":7}');
  assert.deepEqual(norm(ctx.load21('cfg',{theme:'light',volume:5})),{theme:'dark',volume:7},'load21 object default merges valid stored object');
  stored.set('cfg','{"theme":"dark","volume":"loud"}');
  assert.deepEqual(norm(ctx.load21('cfg',{theme:'light',volume:5})),{theme:'light',volume:5},'load21 returns default on wrong stored value type');
  stored.set('cfg','[1,2,3]');
  assert.deepEqual(norm(ctx.load21('cfg',{theme:'light',volume:5})),{theme:'light',volume:5},'load21 returns default when stored array for object default');
  stored.set('cfg','null');
  assert.deepEqual(norm(ctx.load21('cfg',{theme:'light',volume:5})),{theme:'light',volume:5},'load21 returns default when stored null for object default');
  stored.set('cfg','{"theme":"dark","volume":7,"extra":{}}');
  assert.deepEqual(norm(ctx.load21('cfg',{theme:'light',volume:5})),{theme:'dark',volume:7,extra:{}},'load21 keeps extra stored keys');
}
// load21 — array branch unaffected
{
  const {ctx,stored}=context();
  stored.set('notes','["a","b"]');
  assert.deepEqual(norm(ctx.load21('notes',[])),['a','b'],'load21 array default returns stored array');
  stored.set('notes','{broken');
  assert.deepEqual(norm(ctx.load21('notes',[])),[],'load21 array default returns default on corrupt JSON');
}
console.log('PASS: load21 object-branch validation and array-branch regression');
// R-003 regression: load21 with winrorSystem22 default preserves non-empty saved paired/archives
{
  const default22={wall:'original',bt:false,paired:[],archives:[]};
  const {ctx,stored}=context();
  stored.set('winrorSystem22',JSON.stringify({wall:'original',bt:true,paired:['Мышь'],archives:[{name:'a.zip',text:'hi'}]}));
  assert.deepEqual(norm(ctx.load21('winrorSystem22',default22)),{wall:'original',bt:true,paired:['Мышь'],archives:[{name:'a.zip',text:'hi'}]},'load21 preserves non-empty saved paired/archives for winrorSystem22');
  // missing default key is filled from default
  stored.set('winrorSystem22',JSON.stringify({wall:'original',bt:true}));
  assert.deepEqual(norm(ctx.load21('winrorSystem22',default22)),{wall:'original',bt:true,paired:[],archives:[]},'load21 fills missing default keys from default');
  // wrong value type for a present known key still rejects and returns default
  stored.set('winrorSystem22',JSON.stringify({wall:'original',bt:'yes',paired:[],archives:[]}));
  assert.deepEqual(norm(ctx.load21('winrorSystem22',default22)),default22,'load21 rejects wrong type for present known key and returns default');
}
console.log('PASS: R-003 load21 regression cases');
