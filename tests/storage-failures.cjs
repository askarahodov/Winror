const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function slice(start, end) {
  const a = html.indexOf(start), b = html.indexOf(end, a);
  assert(a >= 0 && b > a, 'Source section missing: ' + start);
  return html.slice(a,b);
}
function element(tag) {
  return {
    tag, id:'', style:{}, children:[], hidden:false, textContent:'', value:'',
    setAttribute(k,v) {this[k]=v;},
    append(...children) {this.children.push(...children);},
    replaceChildren(...children) {this.children=children;}
  };
}
function context(initial={}) {
  const data = new Map(Object.entries(initial)), body = element('body');
  const controls = {readError:null,writeError:null,writes:0};
  const document = {body, createElement:element, getElementById:id=>body.children.find(n=>n.id===id)||null};
  const localStorage = {
    getItem(k) {if(controls.readError)throw controls.readError;return data.has(k)?data.get(k):null;},
    setItem(k,v) {controls.writes++;if(controls.writeError)throw controls.writeError;data.set(k,String(v));}
  };
  const ctx=vm.createContext({document,localStorage,console:{warn(){}}});
  vm.runInContext(slice('function load21(', 'let chats21='),ctx);
  return {ctx, data, body, controls, warning:()=>document.getElementById('winror-storage-warning21')};
}
const x=context({notes:'["old"]'});
assert.equal(x.ctx.store21('notes',['new']),true,'Successful write must return true');
assert.equal(x.data.get('notes'),'["new"]');
assert.equal(x.ctx.load21('missing',[]).length,0);
assert.deepEqual(JSON.parse(JSON.stringify(x.ctx.load21('notes',[]))),['new']);
x.controls.writeError=Object.assign(new Error('private data'),{name:'QuotaExceededError'});
assert.equal(x.ctx.store21('notes',['secret draft']),false);
assert.equal(x.data.get('notes'),'["new"]','Existing record must survive failed write');
assert.equal(x.warning().hidden,false);
assert.equal(x.warning().role,'alert');
assert(!x.warning().textContent.includes('secret draft'));
assert(!x.warning().textContent.includes('private data'));
x.controls.writeError=null;
assert.equal(x.ctx.store21('other',{}),true);
assert.equal(x.warning().hidden,false,'Unrelated success must not clear failure');
assert.equal(x.ctx.store21('notes',['retry']),true);
assert.equal(x.warning().hidden,true);
const cycle={};cycle.self=cycle;
const before=x.controls.writes;
assert.equal(x.ctx.store21('notes',cycle),false);
assert.equal(x.ctx.store21('notes',undefined),false);
assert.equal(x.controls.writes,before,'Serialization failure must not write');
assert.equal(x.data.get('notes'),'["retry"]');
x.controls.writeError=Object.assign(new Error('blocked'),{name:'SecurityError'});
assert.equal(x.ctx.store21('notes',['blocked']),false);
assert.equal(x.data.get('notes'),'["retry"]');
for(const raw of ['{broken','{}','null']){
  const y=context({notes:raw});
  assert.equal(y.ctx.load21('notes',[]).length,0);
  assert.equal(y.warning().hidden,false);
  assert.equal(y.ctx.store21('notes',['replacement']),false,'Corrupt read must block overwrite');
  assert.equal(y.data.get('notes'),raw);
  assert.equal(y.controls.writes,0);
}
const blocked=context({notes:'["old"]'});
blocked.controls.readError=Object.assign(new Error('blocked'),{name:'SecurityError'});
assert.equal(blocked.ctx.load21('notes',[]).length,0);
blocked.controls.readError=null;
assert.equal(blocked.ctx.store21('notes',['replacement']),false,'Read failure remains blocked in this session');
assert.equal(blocked.data.get('notes'),'["old"]');

const m=context({winrorSent21:'[["Old","Letter"]]'});
const list=element('list'),letter=element('letter'),selectors={'[data-list]':list,'[data-letter]':letter};
for(const name of ['in','spam','sent'])selectors['[data-'+name+']']=element('button');
m.ctx.win=()=>({querySelector:()=>({querySelector:s=>selectors[s]})});
m.ctx.window={winrorNet:{require:()=>true}};
m.ctx.people21=[['Test']];
m.ctx.mail21=[[0,'Subject','Body']];
m.ctx.avatar21=()=>'';
vm.runInContext(slice('function mailApp21(', 'for(let [label,fn,art]'),m.ctx);
m.ctx.mailApp21();
list.children[0].onclick();
const [,,draft,send]=letter.children;
draft.value='unsaved draft';
m.controls.writeError=new Error('quota');
send.onclick();
assert.equal(draft.value,'unsaved draft');
assert.notEqual(send.textContent,'Отправлено');
assert.equal(m.data.get('winrorSent21'),'[["Old","Letter"]]');
m.controls.writeError=null;
send.onclick();
assert.equal(draft.value,'');
assert.equal(send.textContent,'Отправлено');
assert.deepEqual(JSON.parse(m.data.get('winrorSent21')),[['Old','Letter'],['Test','unsaved draft']]);
console.log('PASS: storage result, quota/security/serialization errors, read protection, warning isolation and mail draft retry');


const chat=context({winrorChats21:'[[[0,"old"]]]'});
const contacts=element('contacts'),log=element('log'),typing=element('typing'),input=element('input'),sendButton=element('button');
const chatSelectors={'[data-contacts]':contacts,'[data-chat]':log,'[data-typing]':typing,'[data-msg]':input,'[data-send]':sendButton};
chat.ctx.win=()=>({querySelector:()=>({querySelector:s=>chatSelectors[s]})});
chat.ctx.window={winrorNet:{require:()=>true,online:()=>true}};
chat.ctx.people21=[['Test']];
chat.ctx.avatar21=()=>'';
chat.ctx.reply21=()=>'reply';
chat.ctx.chats21=JSON.parse(chat.data.get('winrorChats21'));
const scheduled=[];
chat.ctx.setTimeout=fn=>scheduled.push(fn);
vm.runInContext(slice('function messenger21(', 'let mail21='),chat.ctx);
chat.ctx.messenger21();
input.value='draft';
chat.controls.writeError=new Error('quota');
sendButton.onclick();
assert.equal(input.value,'draft');
assert.equal(chat.ctx.chats21[0].length,1);
assert.equal(chat.data.get('winrorChats21'),'[[[0,"old"]]]');
assert.equal(scheduled.length,0);
assert.match(typing.textContent,/Не сохранено/);
chat.controls.writeError=null;
sendButton.onclick();
assert.equal(input.value,'');
assert.equal(chat.ctx.chats21[0].length,2);
assert.equal(scheduled.length,1);
chat.controls.writeError=new Error('quota');
scheduled.shift()();
assert.equal(chat.ctx.chats21[0].length,2);
assert.deepEqual(JSON.parse(chat.data.get('winrorChats21')),[[[0,'old'],[1,'draft']]]);
assert.match(typing.textContent,/не сохранён/);
chat.controls.writeError=null;
input.value='next';
sendButton.onclick();
scheduled.shift()();
assert.deepEqual(JSON.parse(chat.data.get('winrorChats21')),[[[0,'old'],[1,'draft'],[1,'next'],[0,'reply']]]);
console.log('PASS: Messenger retains draft, rolls back failed message/reply, retries without false success');
