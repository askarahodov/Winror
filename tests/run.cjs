const {execFileSync} = require('node:child_process');
const path = require('node:path');
for (const suite of ['source', 'icons', 'personal', 'search', 'story', 'window-title', 'storage-failures', 'capture-privacy', 'capture-storage']) {
  execFileSync(process.execPath, [path.join(__dirname, suite + '.cjs')], {stdio: 'inherit'});
}
