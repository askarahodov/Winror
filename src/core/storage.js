// Explicit persistence facade; reads remain on the native Storage object.
const winrorPersistentStorage=new Proxy(Object.create(null),{
  get(_target,key){
    if(key==='setItem'||key==='removeItem')return (...args)=>{
      if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist())throw Error('Runtime persistence suspended');
      return localStorage[key](...args);
    };
    throw Error('Unsupported persistence operation');
  },
  set(_target,key,value){
    if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist())throw Error('Runtime persistence suspended');
    localStorage.setItem(key,value);return true;
  }
});
function load21(k,d){
  if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist()){storageReadFailures21.add(k);updateStorageWarning21();return d}
  try{
    const raw=localStorage.getItem(k);
    if(raw===null)return d;
    const v=JSON.parse(raw);
    if(Array.isArray(d)){if(!Array.isArray(v))throw Error('Invalid stored array');return v}
    if(d&&typeof d==='object'){if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid stored object');return {...d,...v}}
    return v??d;
  }catch(e){storageReadFailures21.add(k);updateStorageWarning21();return d}
}
const storageReadFailures21=new Set(),storageWriteFailures21=new Set();
function updateStorageWarning21(){
  try{
    const failed=storageReadFailures21.size>0||storageWriteFailures21.size>0;
    let notice=document.getElementById('winror-storage-warning21');
    if(!notice&&failed){
      notice=document.createElement('div');notice.id='winror-storage-warning21';notice.setAttribute('role','alert');
      notice.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:90%;box-sizing:border-box;padding:8px 12px;border:2px solid #806000;background:#fff2b0;color:#292000;font:14px sans-serif;pointer-events:none';
      document.body.append(notice);
    }
    if(notice){
      const message='Ошибка локального хранилища. Некоторые данные не сохранены или недоступны. Скопируйте важные изменения перед закрытием Winror.';
      if(notice.textContent!==message)notice.textContent=message;
      notice.hidden=!failed;notice.style.display=failed?'block':'none';
    }
  }catch(e){console.warn('Winror: не удалось отобразить предупреждение о хранилище')}
}
function store21(k,v,maxAge){
  if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist()){storageWriteFailures21.add(k);updateStorageWarning21();return false}
  if(storageReadFailures21.has(k)){updateStorageWarning21();return false}
  try{
    const serialized=JSON.stringify(v);
    if(typeof serialized!=='string')throw Error('Invalid stored value');
    localStorage.setItem(k,serialized);
    if(maxAge!==undefined){if(typeof maxAge!=='number'||!Number.isFinite(maxAge)||maxAge<0)throw Error('Invalid maxAge');localStorage.setItem(k+':ttl',String(Date.now()+maxAge));}else localStorage.removeItem(k+':ttl');
  }catch(e){storageWriteFailures21.add(k);updateStorageWarning21();return false}
  storageWriteFailures21.delete(k);updateStorageWarning21();return true;
}



function cleanupRecordings21(maxAge){
  if(typeof window==='undefined'||typeof indexedDB==='undefined')return;
  if(typeof maxAge!=='number'||!Number.isFinite(maxAge)||maxAge<0)return;
  if(typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist())return;
  const cutoff=Date.now()-maxAge;
  const req=indexedDB.open('WinCapture98',1);
  req.onupgradeneeded=()=>req.transaction.abort();
  req.onsuccess=()=>{
    const db=req.result;
    try{
      if(!db.objectStoreNames.contains('videos')){db.close();return;}
      const tx=winrorWriteTransaction(db,'videos');
      const store=tx.objectStore('videos');
      const r=store.openCursor();
      r.onsuccess=()=>{
        const c=r.result;
        if(!c)return;
        if(c.value.id<cutoff)store.delete(c.value.id);
        c.continue();
      };
      tx.oncomplete=()=>db.close();
      tx.onerror=tx.onabort=()=>db.close();
    }catch(e){try{db.close()}catch{};}
  };
  req.onerror=()=>{};
  req.onblocked=()=>{};
}

function winrorGuardTransaction(tx){
  if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'){
    if(!window.winrorCanPersist()){try{tx.abort()}catch{};throw Error('Runtime persistence suspended')}
    const suspend=()=>{try{tx.abort()}catch{}};
    const cleanup=()=>window.removeEventListener('pagehide',suspend,true);
    window.addEventListener('pagehide',suspend,true);
    tx.addEventListener('complete',cleanup,{once:true});
    tx.addEventListener('abort',cleanup,{once:true});
  }
  return tx;
}
function winrorWriteTransaction(db,store){
  if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist())throw Error('Runtime persistence suspended');
  return winrorGuardTransaction(db.transaction(store,'readwrite'));
}

 // Read-only consumers must not implicitly create an empty database.
function winrorOpenExistingDatabase(name,version){
  const request=indexedDB.open(name,version);
  request.onupgradeneeded=()=>request.transaction.abort();
  return request;
}
