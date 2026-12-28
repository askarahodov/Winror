// Temporary, deterministic migration for issue #6. Run from repository root.
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const path = 'index.html';
const original = fs.readFileSync(path);
const blob = execFileSync('git', ['hash-object', path], {encoding:'utf8'}).trim();
assert.equal(blob, 'ce0ce27d67adb3212b4a666eaf1ecc5cc54e48ec', 'Unexpected source blob; inspect changes before applying');
let source = original.toString('utf8');
assert(Buffer.from(source, 'utf8').equals(original), 'Source must round-trip as UTF-8');
const replacements = [
  [
    "<span>'+title+'</span>",
    "<span></span>"
  ],
  [
    "document.getElementById('monitor').append(w);let task=",
    "w.querySelector('.title span').textContent=title;document.getElementById('monitor').append(w);let task="
  ],
  [
    "Адрес: '+title+'</div><div class=\"ex98\"><aside class=\"ex98side\">'+icon(0)+'<b>'+title+'</b>",
    "Адрес: </div><div class=\"ex98\"><aside class=\"ex98side\">'+icon(0)+'<b></b>"
  ],
  [
    "</div><div class=\"ex98status\"></div>';",
    "</div><div class=\"ex98status\"></div>';shell.querySelector('.ex98path').textContent='Адрес: '+title;shell.querySelector('.ex98side b').textContent=title;"
  ]
];
for (const [before, after] of replacements) {
  assert.equal(source.split(before).length, 2, 'Expected exactly one occurrence of ' + before);
  source = source.replace(before, after);
}
fs.writeFileSync(path, source, 'utf8');
console.log('Applied four exact replacements to verified TEST 19 source.');
