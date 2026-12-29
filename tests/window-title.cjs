const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('function win(title,html,...identity){');
const end = html.indexOf('function focusWin(', start);
assert(start >= 0 && end > start, 'Window manager source must exist');

function node() {
  const title = {textContent: ''};
  const content = {innerHTML: ''};
  const bar = {style: {}};
  return {
    style: {}, dataset: {}, classList: {contains: () => false},
    get innerHTML() { return this._html || ''; },
    set innerHTML(value) {
      this._html = value;
      const match = /<div class="content">([\s\S]*)<\/div>$/.exec(value);
      if (match) content.innerHTML = match[1];
    },
    textContent: '',
    querySelector(selector) {
      if (selector === '.title span') return title;
      if (selector === '.content') return content;
      if (selector === '.title') return bar;
      throw new Error('Unexpected selector: ' + selector);
    },
    querySelectorAll(selector) {
      assert.equal(selector, '.title button');
      return [{}, {}, {}];
    }
  };
}
const windows = [], tasks = [];
const document = {
  querySelectorAll: selector => { assert.equal(selector, '.win'); return windows; },
  createElement: node,
  getElementById: id => ({append: value => (id === 'monitor' ? windows : tasks).push(value)})
};
const ctx = {document, sound: false, tone() {}, focusWin() {}};
vm.createContext(ctx);
vm.runInContext(html.slice(start, end), ctx);
const title = 'Документ <b>текст</b> & "кавычки"';
const w = ctx.win(title, '<p>Содержимое</p>');
assert.equal(w.querySelector('.title span').textContent, title);
assert(!w.innerHTML.includes(title), 'Untrusted title must not be inserted as markup');
assert.equal(w.dataset.title, title);
assert.equal(tasks[0].textContent, title);
assert.equal(ctx.win(title, '<p>Обновлено</p>'), w);
assert.equal(w.querySelector('.content').innerHTML, '<p>Обновлено</p>');
assert.equal(w.querySelector('.title span').textContent, title);
const ordinary = ctx.win('Блокнот', '<p>OK</p>');
assert.equal(ordinary.querySelector('.title span').textContent, 'Блокнот');
assert.equal(windows.length, 2);
console.log('PASS: literal window titles, taskbar, reuse and ordinary title');

const first=ctx.win('Проводник — Папка','one','explorer:a');
const second=ctx.win('Проводник — Папка','two','explorer:b');
assert.notEqual(first,second);
assert.equal(ctx.win('Проводник — Новое имя','updated','explorer:a'),first);
assert.equal(first.dataset.title,'Проводник — Новое имя');
assert.equal(first.task.textContent,'Проводник — Новое имя');
assert.equal(second.querySelector('.content').innerHTML,'two');
assert.notEqual(ctx.win('Проводник — Новое имя','legacy'),first);
console.log('PASS: independent identities, rename and legacy isolation');
