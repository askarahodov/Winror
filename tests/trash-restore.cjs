'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../src/apps/filesystem.js'),'utf8');
const start=html.indexOf('function unique(name,dir,exclude=null)'),end=html.indexOf('function launch(f)',start);
assert(start>=0&&end>start,'Restore section missing');
function fixture(files,write=true){
  const ctx=vm.createContext({fs:files,roots:['C:','D:','Загрузки','Рабочий стол','Корзина'],key:'fs',store21:()=>write});
  vm.runInContext(html.slice(start,end),ctx);
  return ctx;
}
function test(origin,parents,expected,extra=[]){
  const f={id:'file',name:'note.txt',dir:'Корзина',origin,text:'keep'};
  const ctx=fixture([f,...parents,...extra]);
  assert.equal(ctx.restoreFile(f),true);
  assert.equal(f.dir,expected);
  assert.equal(f.text,'keep');
  assert(!Object.hasOwn(f,'origin'));
  return f;
}
assert.equal(test('D:',[],'D:').name,'note.txt');
assert.equal(test('missing',[],'Загрузки').name,'note.txt');
assert.equal(test('parent',[{id:'parent',folder:true,dir:'D:'}],'parent').name,'note.txt');
test('parent',[{id:'parent',folder:true,dir:'Корзина'}],'Загрузки');
test('parent',[{id:'parent',folder:false,dir:'D:'}],'Загрузки');
test('parent',[{id:'parent',folder:true,dir:'ancestor'},{id:'ancestor',folder:true,dir:'D:'}],'parent');
test('parent',[{id:'parent',folder:true,dir:'ancestor'},{id:'ancestor',folder:true,dir:'Корзина'}],'Загрузки');
test('parent',[{id:'parent',folder:true,dir:'parent'}],'Загрузки');
test('parent',[{id:'parent',folder:true,dir:'ancestor'},{id:'ancestor',folder:true,dir:'parent'}],'Загрузки');
test('Корзина',[],'Загрузки');
test(undefined,[],'Загрузки');
assert.equal(test('D:',[],'D:',[{id:'other',dir:'D:',name:'note.txt'}]).name,'note.txt (2)');
assert.equal(test('D:',[],'D:',[{id:'a',dir:'D:',name:'note.txt'},{id:'b',dir:'D:',name:'note.txt (2)'}]).name,'note.txt (3)');
const f={id:'file',name:'note.txt',dir:'Корзина',origin:'D:',text:'keep'};
const before={...f};
const ctx=fixture([f],false);
assert.equal(ctx.restoreFile(f),false);
assert.deepEqual(f,before,'Failed restore must preserve every property and value');
const live={id:'live',name:'live',dir:'C:'};
assert.equal(fixture([live]).restoreFile(live),false);
console.log('PASS: trash restore validates parent chain, falls back, resolves collisions and rolls back failed save');
