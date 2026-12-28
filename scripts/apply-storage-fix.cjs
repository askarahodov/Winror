// Temporary migration for issue #7; apply only to the verified develop blob.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const path='index.html';
const original=fs.readFileSync(path);
assert.equal(execFileSync('git',['hash-object',path],{encoding:'utf8'}).trim(),'d45948066cb29924ef3638acfe398a00f9e9e599','Unexpected source blob');
let source=original.toString('utf8');
assert(Buffer.from(source,'utf8').equals(original),'Source must round-trip as UTF-8');
for(const [before,after] of [
  [
    "function load21(k,d){try{const v=JSON.parse(localStorage.getItem(k));if(Array.isArray(d))return Array.isArray(v)?v:d;if(d&&typeof d==='object')return v&&typeof v==='object'&&!Array.isArray(v)?{...d,...v}:d;return v??d}catch(e){return d}}function store21(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}",
    "function load21(k,d){\n  try{\n    const raw=localStorage.getItem(k);\n    if(raw===null)return d;\n    const v=JSON.parse(raw);\n    if(Array.isArray(d)){if(!Array.isArray(v))throw Error('Invalid stored array');return v}\n    if(d&&typeof d==='object'){if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid stored object');return {...d,...v}}\n    return v??d;\n  }catch(e){storageReadFailures21.add(k);updateStorageWarning21();return d}\n}\nconst storageReadFailures21=new Set(),storageWriteFailures21=new Set();\nfunction updateStorageWarning21(){\n  try{\n    const failed=storageReadFailures21.size>0||storageWriteFailures21.size>0;\n    let notice=document.getElementById('winror-storage-warning21');\n    if(!notice&&failed){\n      notice=document.createElement('div');notice.id='winror-storage-warning21';notice.setAttribute('role','alert');\n      notice.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:90%;box-sizing:border-box;padding:8px 12px;border:2px solid #806000;background:#fff2b0;color:#292000;font:14px sans-serif;pointer-events:none';\n      document.body.append(notice);\n    }\n    if(notice){\n      const message='Ошибка локального хранилища. Некоторые данные не сохранены или недоступны. Скопируйте важные изменения перед закрытием Winror.';\n      if(notice.textContent!==message)notice.textContent=message;\n      notice.hidden=!failed;notice.style.display=failed?'block':'none';\n    }\n  }catch(e){console.warn('Winror: не удалось отобразить предупреждение о хранилище')}\n}\nfunction store21(k,v){\n  if(storageReadFailures21.has(k)){updateStorageWarning21();return false}\n  try{\n    const serialized=JSON.stringify(v);\n    if(typeof serialized!=='string')throw Error('Invalid stored value');\n    localStorage.setItem(k,serialized);\n  }catch(e){storageWriteFailures21.add(k);updateStorageWarning21();return false}\n  storageWriteFailures21.delete(k);updateStorageWarning21();return true;\n}"
  ],
  [
    "store21('winrorSent21',sent);a.value='';r.textContent='Отправлено'",
    "if(!store21('winrorSent21',sent)){r.textContent='Не сохранено — повторить';return}a.value='';r.textContent='Отправлено'"
  ]
]){
  assert.equal(source.split(before).length,2,'Expected exactly one occurrence of patch target');
  source=source.replace(before,after);
}
fs.writeFileSync(path,source,'utf8');
console.log('Applied exact storage helper and Mail patch to verified source.');
