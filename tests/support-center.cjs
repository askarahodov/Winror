'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'src/blocks.json'),'utf8'));
const template=fs.readFileSync(path.join(root,'src/index.template.html'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'src/styles/support-center.css'),'utf8');
const js=fs.readFileSync(path.join(root,'src/apps/support-center.js'),'utf8');

// 1. blocks.json: 50 blocks, new entries 48 (style) and 49 (script) at the end.
assert.equal(manifest.length,50,'manifest must have 50 blocks');
assert.equal(manifest[48].index,48);
assert.equal(manifest[48].path,'src/styles/support-center.css');
assert.equal(manifest[48].open,'<style>');
assert.equal(manifest[48].close,'</style>');
assert.equal(manifest[49].index,49);
assert.equal(manifest[49].path,'src/apps/support-center.js');
assert.equal(manifest[49].open,'<script>');
assert.equal(manifest[49].close,'</script>');

// 2. Template markers paired with manifest positions.
assert(template.includes('@@WINROR_BLOCK_48@@'),'template missing @@WINROR_BLOCK_48@@');
assert(template.includes('@@WINROR_BLOCK_49@@'),'template missing @@WINROR_BLOCK_49@@');
const marker48=template.indexOf('@@WINROR_BLOCK_48@@');
const marker49=template.indexOf('@@WINROR_BLOCK_49@@');
assert(marker48<marker49,'marker order 48 before 49');

// 3. Built index.html contains the assembled support-center block with runtime order.
assert(html.includes('__winrorSupportCenterInstalled'),'index.html must contain support-center script block');
assert(html.includes('data-winror-order'),'index.html must carry runtime block order');

// 4. Desk icon and menu button conventions: single consistent identifier, search-compatible onclick, no network calls in source.
assert(js.includes("className='ico'"),'desk icon class ico missing');
assert(js.includes("dataset.custom10=key"),'consistent custom10 identifier missing');
assert(js.includes("const key='support-center'"),'support-center key missing');
assert(!/dataset\.base10=/.test(js),'conflicting base10 dataset must not be set');
assert(js.includes("deskIcon.onclick=openSupport"),'desk launcher onclick missing (search-compatible)');
assert(js.includes("menuBtn.onclick=openSupport"),'menu launcher onclick missing (search-compatible)');
assert(!js.includes("deskIcon.addEventListener('click'"),'desk click must use onclick property');
assert(!js.includes("menuBtn.addEventListener('click'"),'menu click must use onclick property');
assert(js.includes("event.key==='Enter'||event.key===' '"),'Enter/Space keyboard access missing');
assert(js.includes("menu.style.display='none'"),'Start menu dismissed on support-center launch missing');
assert(js.includes("typeof win!=='function'"),'graceful fallback when win missing missing');
assert(js.includes("role='button'"),'role button missing');
assert(js.includes("tabIndex=0"),'tabIndex 0 missing');
assert(js.includes("setAttribute('aria-label'"),'aria-label missing');
assert(js.includes("if(!hidden10.includes(key))desk.append(deskIcon)"),'hidden10 must gate only desk icon append');
assert(js.includes('desk.append(deskIcon)'),'desk icon not appended');
assert(js.includes('menu.append(menuBtn)'),'menu button not appended');
assert(js.indexOf('menu.append(menuBtn)')>js.indexOf('if(!hidden10.includes(key))'),'menu button appended even when hidden10 includes key');
assert(!/\bfetch\b/.test(js),'fetch must not be used');
assert(!/XMLHttpRequest/.test(js),'XMLHttpRequest must not be used');
assert(!/\bsendBeacon\b/.test(js),'sendBeacon must not be used');

// 4b. Saved desktop preferences applied before appending the icon.
assert(js.includes("load21('winrorHidden10',[])"),'winrorHidden10 load missing');
assert(js.includes("load21('winrorIcons10',{"),'winrorIcons10 load missing');
assert(js.includes("hidden10.includes(key)"),'hidden preference check missing');
assert(/icons10\[key\]/.test(js)&&js.includes("changeIcon10"),'saved icon application missing');

// 5. Blocked window.open preserves draft, shows fallback link, no false success.
assert(js.includes("window.open(url,'_blank')"),'window.open call without noopener missing');
assert(!/window\.open\([\s\S]{0,40}?'noopener'/.test(js),'noopener feature must not be passed to window.open');
assert(/let opened=false/.test(js),'window.open return value not captured');
assert(/openedWindow\.opener=null/.test(js),'opener isolation (opener=null) missing');
assert(/try\{openedWindow\.opener=null\}/.test(js),'opener nulling must be inside try/catch');
assert(/if\(opened\)\{/.test(js),'success branch keyed on opened missing');
const submit=js.slice(js.indexOf('form.addEventListener(\'submit\''));
assert(submit.includes('form.reset();'),'form.reset present');
assert(submit.indexOf('form.reset();')>submit.indexOf('if(opened){'),'form.reset must be inside success branch');
assert(submit.includes("status.textContent='Черновик открыт"),'success status missing');
assert(submit.includes("Не удалось открыть окно браузера"),'blocked status message missing');
assert(submit.includes("Открыть черновик в GitHub"),'fallback GitHub link missing');
assert(submit.includes("target='_blank'"),'fallback link target missing');
assert(submit.includes("rel='noopener'"),'fallback link rel missing');
assert(!/window\.open\([\s\S]{0,60}?form\.reset/.test(submit),'form.reset must not immediately follow window.open');

// 6. maxlength on form fields.
assert(js.includes('maxlength="200"'),'title maxlength missing');
assert(js.includes('maxlength="4000"'),'body maxlength missing');

// 7. Responsive media query in styles.
assert(/@media\s*\(max-width:620px\)/.test(css),'media query 620px missing');
assert(/@media\s*\(max-width:680px\)/.test(css),'media query 680px missing');

// 8. Script syntax is valid.
new vm.Script(js,{filename:'src/apps/support-center.js'});

console.log('PASS: support-center integration (blocks, markers, built HTML, conventions, prefs, blocked-open, maxlength, media query, syntax)');
