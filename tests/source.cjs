const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
if (!scripts.length) throw Error('Нет встроенных скриптов');
const sources = new Map();
for (const [, attrs, code] of scripts) {
  const id = attrs.match(/\bid=["']([^"']+)["']/i)?.[1];
  if (id && sources.has(id)) throw Error('Повторяется ID ' + id);
  new vm.Script(code, {filename: id || 'inline'});
  if (id) sources.set(id, code);
}
if (require.main === module) console.log('Syntax OK:', scripts.length);
module.exports = id => {
  if (!sources.has(id)) throw Error('Не найден скрипт ' + id);
  const code=sources.get(id);
  if(!/\bwinror(?:PersistentStorage|WriteTransaction|GuardTransaction)\b/.test(code))return code;
  const storage=fs.readFileSync(path.join(__dirname,'../src/core/storage.js'),'utf8');
  return storage+'\n'+code;
};
