const {execFileSync} = require('node:child_process');
const path = require('node:path');
for (const suite of ['modular-build', 'source', 'icons', 'personal', 'search', 'story', 'window-title', 'storage-failures', 'trash-restore', 'desktop-layout-persistence', 'system-settings-persistence', 'virtual-file-writes', 'startup-lock', 'startup-dom', 'capture-privacy', 'capture-storage', 'storage-validation', 'modem-network', 'support-center']) {
  execFileSync(process.execPath, [path.join(__dirname, suite + '.cjs')], {stdio: 'inherit'});
}

execFileSync(process.execPath,[path.join(__dirname,'../scripts/check-docs.cjs')],{stdio:'inherit'});

execFileSync(process.execPath,[path.join(__dirname,'docs.cjs')],{stdio:'inherit'});
