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

// 4. Desk icon and menu button conventions and no network calls in source.
assert(js.includes("className='ico'"),'desk icon class ico missing');
assert(js.includes("dataset.base10"),'dataset.base10 convention missing');
assert(js.includes("dataset.custom10"),'dataset.custom10 convention missing');
assert(js.includes("role='button'"),'role button missing');
assert(js.includes("tabIndex=0"),'tabIndex 0 missing');
assert(js.includes("setAttribute('aria-label'"),'aria-label missing');
assert(js.includes("event.key==='Enter'||event.key===' '"),'Enter/Space keyboard access missing');
assert(js.includes("typeof win!=='function'"),'graceful fallback when win missing missing');
assert(js.includes('desk.append(deskIcon)'),'desk icon not appended');
assert(js.includes('menu.append(menuBtn)'),'menu button not appended');
assert(!/\bfetch\b/.test(js),'fetch must not be used');
assert(!/XMLHttpRequest/.test(js),'XMLHttpRequest must not be used');
assert(!/\bsendBeacon\b/.test(js),'sendBeacon must not be used');

// 5. maxlength on form fields.
assert(js.includes('maxlength="200"'),'title maxlength missing');
assert(js.includes('maxlength="4000"'),'body maxlength missing');

// 6. Responsive media query in styles.
assert(/@media\s*\(max-width:620px\)/.test(css),'media query 620px missing');
assert(/@media\s*\(max-width:680px\)/.test(css),'media query 680px missing');

// 7. Script syntax is valid.
new vm.Script(js,{filename:'src/apps/support-center.js'});

console.log('PASS: support-center integration (blocks, markers, built HTML, no network, maxlength, media query, syntax)');
