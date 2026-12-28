// Real-browser smoke test for #6; uses preinstalled WebDriver, no npm dependencies.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {existsSync} = require('node:fs');
const {join, resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {setTimeout: delay} = require('node:timers/promises');
const net = require('node:net');

const browser = process.argv[2];
assert(['chrome', 'firefox'].includes(browser), 'Use chrome or firefox');
const chrome = browser === 'chrome';
const exe = chrome ? 'chromedriver' : 'geckodriver';
const dir = process.env[chrome ? 'CHROMEWEBDRIVER' : 'GECKOWEBDRIVER'];
const driver = dir && existsSync(join(dir, exe)) ? join(dir, exe) : exe;
let child, session, base;
async function request(method, path, body) {
  const response = await fetch(base + path, {
    method, headers: {'Content-Type':'application/json'},
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30000)
  });
  const result = await response.json();
  if (!response.ok || result.value?.error) throw Error(JSON.stringify(result.value));
  return result.value;
}
async function main() {
  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  base = 'http://127.0.0.1:' + port;
  let spawnError;
  child = spawn(driver, chrome ? ['--port=' + port] : ['--host','127.0.0.1','--port',String(port)], {stdio:'inherit'});
  child.on('error', e => { spawnError = e; });
  let ready = false;
  for (let i=0;i<60;i++) {
    if (spawnError) throw spawnError;
    if (child.exitCode !== null) throw Error('WebDriver exited: ' + child.exitCode);
    try {
      const status = await request('GET','/status');
      if (status.ready) { ready = true; break; }
    } catch {}
    await delay(250);
  }
  assert(ready, 'WebDriver did not become ready');
  const options = chrome
    ? {'goog:chromeOptions':{args:['--headless=new','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--proxy-server=http://127.0.0.1:9']}}
    : {'moz:firefoxOptions':{args:['-headless'],prefs:{'network.proxy.type':1,'network.proxy.http':'127.0.0.1','network.proxy.http_port':9,'network.proxy.ssl':'127.0.0.1','network.proxy.ssl_port':9}}};
  const started = await request('POST','/session',{capabilities:{alwaysMatch:{browserName:browser,...options}}});
  session = started.sessionId;
  assert(session);
  console.log('Browser:',started.capabilities.browserName,started.capabilities.browserVersion);
  const cmd = (path, body) => request('POST','/session/'+session+path,body);
  await cmd('/url',{url:pathToFileURL(resolve(__dirname,'..','index.html')).href});
  const result = await cmd('/execute/sync',{args:[],script:`
    if (typeof win !== 'function') throw Error('Window manager unavailable');
    const title = 'Документ <b data-winror-smoke>текст</b> & "кавычки"';
    const w = win(title, '<p>Тестовое содержимое</p>');
    const span = w.querySelector('.title span');
    const before = {
      text: span.textContent, children: span.children.length,
      task: w.task.textContent, dataset: w.dataset.title,
      body: w.querySelector('.content').textContent
    };
    const reused = win(title, '<p>Обновлено</p>');
    const same = reused === w;
    const updated = w.querySelector('.content').textContent;
    const ordinary = win('Блокнот — smoke', '<p>OK</p>');
    const normal = ordinary.querySelector('.title span').textContent;
    return {title,before,same,updated,normal, injected:!!w.querySelector('[data-winror-smoke]')};
  `});
  assert.equal(result.before.text,result.title);
  assert.equal(result.before.children,0);
  assert.equal(result.before.task,result.title);
  assert.equal(result.before.dataset,result.title);
  assert.equal(result.before.body,'Тестовое содержимое');
  assert.equal(result.same,true);
  assert.equal(result.updated,'Обновлено');
  assert.equal(result.normal,'Блокнот — smoke');
  assert.equal(result.injected,false);
  console.log('PASS: real DOM literal titles, no markup, taskbar, reuse and content update');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  if(session) { try { await request('DELETE','/session/'+session); } catch(e) { console.error(e);process.exitCode=1; } }
  if(child && child.exitCode===null) child.kill();
});
