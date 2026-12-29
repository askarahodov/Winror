
(()=>{
 const title='WinCapture 98 — Winror';
 let w=null,db=null,storageState='loading',stored=new Map(),temporary=new Map(),session=null,pending=false,requestId=0,playUrl=null,playId=null,playRequest=0;
 const saving=new Set(),deleting=new Set();let refreshToken=0;
 let message='Готов к записи', permission='ask', audioAllowed=true, promptWin=null, settingsWin=null;
 const descriptions={
  NotAllowedError:['CAP-101','Разрешение на запись не получено. Нажмите «Запись» ещё раз и разрешите захват вкладки Winror.'],
  PermissionDeniedError:['CAP-101','Разрешение на запись не получено. Разрешите захват вкладки Winror.'],
  NotFoundError:['CAP-102','Не найден доступный источник изображения. Откройте Winror в отдельной вкладке и повторите попытку.'],
  AbortError:['CAP-103','Запись отменена или источник захвата был отключён. Повторите попытку.'],
  NotReadableError:['CAP-104','Не удалось получить изображение вкладки. Закройте другие программы записи, проверьте разрешения и повторите попытку.'],
  NotSupportedError:['CAP-105','Этот браузер не поддерживает запись вкладки или выбранный формат видео. Откройте файл Winror в браузере с поддержкой записи вкладок, например Chrome или Edge.'],
  InvalidStateError:['CAP-106','Запись можно запускать только из активной вкладки Winror. Перейдите в неё и нажмите «Запись».'],
  SecurityError:['CAP-107','Браузер заблокировал захват. Откройте файл Winror отдельно, а не во встроенном предпросмотре.'],
  TypeError:['CAP-108','Браузер не поддерживает необходимые параметры записи. Откройте Winror в браузере с поддержкой записи вкладок.'],
  OverconstrainedError:['CAP-108','Не удалось подобрать поддерживаемые параметры захвата. Попробуйте ещё раз.'],
  QuotaExceededError:['CAP-109','Хранилище переполнено. Скачайте запись и освободите место.'],
  EncodingError:['CAP-110','Не удалось закодировать видео. Попробуйте начать новую запись.'],
  InvalidModificationError:['CAP-110','Источник изменился во время записи. Начните новую запись.'],
  UnknownError:['CAP-111','Устройство записи завершило работу с ошибкой. Повторите попытку.']
 };
 function captureError(code,text){const e=new Error(text);e.wrCode=code;return e}
 function describe(e){return e?.wrCode?[e.wrCode,e.message]:descriptions[e?.name]||['CAP-199','Не удалось выполнить операцию записи. Откройте Winror в отдельной вкладке и повторите попытку.']}
 function status(t){message=t;if(w?.isConnected){const el=w.querySelector('[data-status]');if(el)el.textContent=t}}
 function showError(e){
  const [code,text]=describe(e);status(code+' — '+text);
  const winError=win('Ошибка WinCapture 98 — Winror','<div class="cap12-error"><strong data-code></strong><p data-reason></p></div><div style="text-align:right"><button data-ok>OK</button></div>');
  winError.querySelector('[data-code]').textContent=code+' — Ошибка записи';
  winError.querySelector('[data-reason]').textContent=text;
  winError.querySelector('[data-ok]').onclick=()=>{winError.task?.remove();winError.remove()};
 }
 function allVideos(){return [...new Map([...stored,...temporary]).values()].sort((a,b)=>b.id-a.id)}
 function storageHint(){if(!w?.isConnected)return;const el=w.querySelector('[data-storage]');if(el)el.textContent=storageState==='ready'?'Записи сохраняются локально.':storageState==='loading'?'Подключение хранилища записей…':'Хранилище недоступно. Временную запись можно скачать до закрытия страницы. Перед новой записью скачайте и удалите её.'}
 function releasePlayer(){playRequest++;playId=null;const player=w?.querySelector('video');if(player){player.pause();player.onerror=null;player.removeAttribute('src');player.load()}if(playUrl){URL.revokeObjectURL(playUrl);playUrl=null}}
 function render(){
  if(!w?.isConnected)return;const list=w.querySelector('[data-videos]');if(!list)return;list.replaceChildren();
  const videos=allVideos();if(!videos.length){list.textContent='Записей пока нет.';return}
  for(const v of videos){
   const row=document.createElement('div');row.className='cap12-record';
   const label=document.createElement('span');label.textContent=v.name+' · '+Math.round((v.blob?.size??v.size)/1024)+' КБ'+(temporary.has(v.id)?' · временно':'');row.append(label);
   const actions=document.createElement('div');
   const add=(name,fn,disabled=false)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;b.disabled=disabled;actions.append(b)};
   add('Смотреть',()=>playVideo(v.id),saving.has(v.id)||deleting.has(v.id));
   add('Скачать',()=>downloadVideo(v.id),saving.has(v.id)||deleting.has(v.id));
   add('Удалить',()=>{if(confirm('Удалить эту запись из WinCapture 98?'))deleteVideo(v.id)},saving.has(v.id)||deleting.has(v.id));
   row.append(actions);list.append(row);
  }
 }
 function storageFailed(){storageState='unavailable';storageHint()}
 function metadata(v){return {id:v.id,name:v.name,size:v.blob.size}}
 function refreshCapture(){
  if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist()){status('CAP-121 — Приватность приостановлена. Запись недоступна.');return}
  if(!db)return;const token=++refreshToken;
  try{const next=new Map(),tx=db.transaction('videos','readonly'),r=tx.objectStore('videos').openCursor();
   r.onsuccess=()=>{const c=r.result;if(!c)return;const v=c.value;if(v?.blob instanceof Blob)next.set(v.id,metadata(v));c.continue()};
   tx.oncomplete=()=>{if(token===refreshToken){stored=next;render()}};
   tx.onerror=tx.onabort=()=>{if(token===refreshToken)storageFailed()};
  }catch(e){storageFailed()}
 }
 async function readVideo(id){
  if(typeof window!=='undefined'&&typeof window.winrorCanPersist==='function'&&!window.winrorCanPersist()){status('CAP-121 — Приватность приостановлена. Запись недоступна.');return}
  if(saving.has(id)||deleting.has(id))return null;
  if(temporary.has(id))return temporary.get(id);
  if(!db||!stored.has(id))return null;
  return new Promise((resolve,reject)=>{const r=db.transaction('videos','readonly').objectStore('videos').get(id);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)});
 }
 async function playVideo(id){
  releasePlayer();const token=playRequest;
  try{const v=await readVideo(id);if(token!==playRequest||!w?.isConnected||!v||deleting.has(id)||(!stored.has(id)&&!temporary.has(id)))return;
   const player=w.querySelector('video');playId=id;playUrl=URL.createObjectURL(v.blob);player.src=playUrl;player.onerror=()=>status('Не удалось воспроизвести запись.');player.play().catch(()=>{if(token===playRequest)status('Нажмите кнопку воспроизведения в плеере.')});
  }catch(e){if(token===playRequest)status('CAP-112 — Не удалось открыть запись.')}
 }
 let downloadBusy=false;
 async function downloadVideo(id){
  if(downloadBusy)return;downloadBusy=true;let url=null;
  try{const v=await readVideo(id);if(!v||deleting.has(id)||(!stored.has(id)&&!temporary.has(id)))return;
   const a=document.createElement('a');url=URL.createObjectURL(v.blob);a.href=url;a.download=v.name;a.click();
  }catch(e){status('CAP-112 — Не удалось скачать запись.')}
  finally{if(url)setTimeout(()=>{try{URL.revokeObjectURL(url)}finally{downloadBusy=false}},30000);else downloadBusy=false}
 }
 function deleteVideo(id){
  if(saving.has(id)||deleting.has(id))return false;
  releasePlayer();
  if(temporary.has(id)&&!stored.has(id)){temporary.delete(id);controls();render();return true}
  if(!stored.has(id)||!db)return false;
  deleting.add(id);render();
  try{const tx=winrorWriteTransaction(db,'videos');tx.objectStore('videos').delete(id);
   tx.oncomplete=()=>{refreshToken++;stored.delete(id);temporary.delete(id);deleting.delete(id);controls();render();window.dispatchEvent(new Event('winror-video-change'))};
   tx.onabort=()=>{deleting.delete(id);render();status('CAP-112 — Не удалось удалить запись.')};
  }catch(e){deleting.delete(id);render();status('CAP-112 — Не удалось удалить запись.');return false}return true;
 }
 function initStorage(){
  try{const req=indexedDB.open('WinCapture98',1);
   req.onupgradeneeded=()=>{winrorGuardTransaction(req.transaction);if(!req.result.objectStoreNames.contains('videos'))req.result.createObjectStore('videos',{keyPath:'id'})};
   req.onsuccess=()=>{db=req.result;storageState='ready';storageHint();refreshCapture()};req.onerror=storageFailed;req.onblocked=storageFailed;
  }catch(e){storageFailed()}
 }
 function saveVideo(v){
  temporary.set(v.id,v);controls();render();
  if(!db){status('Запись завершена. Видео доступно временно — скачайте его.');return}
  try{const tx=winrorWriteTransaction(db,'videos');saving.add(v.id);render();tx.objectStore('videos').put(v);
   tx.oncomplete=()=>{refreshToken++;stored.set(v.id,metadata(v));temporary.delete(v.id);saving.delete(v.id);controls();render();window.dispatchEvent(new Event('winror-video-change'));if(!session&&!pending)status('Запись завершена и сохранена.');};
   tx.onabort=()=>{saving.delete(v.id);controls();render();if(!session&&!pending)status('CAP-109 — Не удалось сохранить запись. Скачайте видео из списка.')};
  }catch(e){saving.delete(v.id);controls();render();if(!session&&!pending)status('CAP-109 — Не удалось сохранить запись. Скачайте видео из списка.');}
 }
 function controls(){
  if(!w?.isConnected)return;const r=session?.rec,active=!!session,stopping=active&&r.state==='inactive';
  w.querySelector('[data-start]').disabled=pending||active||temporary.size>0;
  w.querySelector('[data-pause]').disabled=!active||stopping;
  w.querySelector('[data-stop]').disabled=!active&&!pending||!!stopping;
  w.querySelector('[data-stop]').textContent=pending?'Отмена':'■ Стоп';
  w.querySelector('[data-pause]').textContent=r?.state==='paused'?'Продолжить':'Пауза';
 }
 const MAX_CAPTURE_BYTES=128*1024*1024,MAX_CAPTURE_MS=10*60*1000;

 function captureUsedBytes(){let n=0;for(const v of stored.values())n+=v.size||0;for(const v of temporary.values())n+=v.blob?.size||0;return n|0}
 let handleOwner=0;
 function captureSupported(){return typeof navigator.mediaDevices?.getDisplayMedia==='function'&&typeof window.MediaRecorder==='function'&&typeof navigator.mediaDevices?.setCaptureHandleConfig==='function'&&typeof window.MediaStreamTrack?.prototype?.getCaptureHandle==='function'&&typeof globalThis.crypto?.randomUUID==='function'}
 const unsupportedCaptureMessage='CAP-105 — Браузер не поддерживает безопасное подтверждение игровой вкладки. Запись недоступна. Попробуйте актуальный Chrome или Edge. Архив записей остаётся доступен.';
 function stopTracks(stream){for(const t of stream?.getTracks?.()||[])try{t.stop()}catch(e){}}
 function clearHandle(token){
  if(handleOwner!==token)return;
  handleOwner=0;
  try{navigator.mediaDevices.setCaptureHandleConfig({handle:'',exposeOrigin:false,permittedOrigins:[]})}catch(e){status('CAP-121 — Не удалось очистить идентификатор вкладки. Перезагрузите страницу.');handleOwner=-1}
 }
 function verified(track,identity){
  try{return track.readyState==='live'&&track.getSettings().displaySurface==='browser'&&typeof track.getCaptureHandle==='function'&&track.getCaptureHandle()?.handle===identity}catch(e){return false}
 }
 function cleanup(s){
  clearInterval(s.timer);clearTimeout(s.stopTimer);s.track.onended=null;s.track.oncapturehandlechange=null;
  stopTracks(s.stream);clearHandle(s.token);if(session===s)session=null;
 }
 function discard(s,reason){
  if(session!==s)return;
  s.discarded=true;s.chunks.length=0;s.bytes=0;
  s.rec.ondataavailable=null;s.rec.onerror=null;s.rec.onstop=null;
  try{if(s.rec.state!=='inactive')s.rec.stop()}catch(e){}
  cleanup(s);status(reason);controls();render();
 }
 function checkSource(s){
  if(session!==s)return false;
  if(verified(s.track,s.identity))return true;
  discard(s,'CAP-121 — Идентичность вкладки потеряна. Запись удалена.');return false;
 }
 function tick(s){
  if(session!==s||s.rec.state==='inactive'||!checkSource(s))return;
  if(Date.now()-s.wallStarted>=MAX_CAPTURE_MS){s.limited=true;stop();return}
  const ms=s.elapsed+(s.rec.state==='recording'?Date.now()-s.started:0);
  status((s.rec.state==='paused'?'ПАУЗА ':'● ЗАПИСЬ ')+new Date(Math.max(0,ms)).toISOString().slice(11,19)+(s.hasAudio?'':' · без звука'));
 }
 function stop(){
  if(pending&&!session){const token=requestId++;pending=false;clearHandle(token);status('Запись отменена.');controls();return}
  const s=session;if(!s||!checkSource(s))return;
  try{if(s.rec.state!=='inactive'){s.rec.stop();if(session===s)s.stopTimer=setTimeout(()=>discard(s,'CAP-110 — Завершение записи не подтверждено. Запись удалена.'),10000)}}catch(e){discard(s,'CAP-110 — Не удалось остановить запись. Запись удалена.')}controls();
 }
 function togglePause(){const s=session;if(!s||!checkSource(s))return;try{if(s.rec.state==='recording'){s.rec.pause();s.elapsed+=Date.now()-s.started}else if(s.rec.state==='paused'){s.rec.resume();s.started=Date.now()}tick(s)}catch(e){showError(e)}controls()}
 let captureSuspended=false;
 function suspendCapture(){
  captureSuspended=true;
  if(session)discard(session,'Запись удалена при уходе со страницы.');else if(pending)stop();
 }
 async function record(includeAudio){
  if(captureSuspended||!window.winrorCanPersist())return;
  if(!captureSupported()){status(unsupportedCaptureMessage);return}
  if(session||pending)return;if(temporary.size>0){status('CAP-122 — Сначала сохраните или удалите временную запись.');return}const token=++requestId;let stream=null;pending=true;status('Ожидание разрешения на запись вкладки Winror…');controls();

  if(captureUsedBytes()>=MAX_CAPTURE_BYTES){status("CAP-122 — Лимит ресурсов записи исчерпан. Удалите старые видеозаписи.");return}
  try{
   if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder)throw captureError('CAP-105','Запись вкладки недоступна в этом браузере.');
   if(handleOwner===-1||typeof navigator.mediaDevices.setCaptureHandleConfig!=='function'||typeof crypto?.randomUUID!=='function')throw captureError('CAP-121','Браузер не позволяет подтвердить выбранную вкладку. Запись отключена для защиты приватности.');
   const identity=crypto.randomUUID();
   // file: contexts may have opaque origins. Expose only a fresh random handle, never origin or user data.
   const origin=location.origin;const permittedOrigins=origin&&origin!=='null'?[origin]:['*'];
   // Restrict ordinary origins to self. Opaque file:// contexts require wildcard; only a fresh random, short-lived handle is exposed.
   handleOwner=token;navigator.mediaDevices.setCaptureHandleConfig({handle:identity,exposeOrigin:false,permittedOrigins});
   stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:!!includeAudio,preferCurrentTab:true,selfBrowserSurface:'include',monitorTypeSurfaces:'exclude',surfaceSwitching:'exclude'});
   if(token!==requestId||captureSuspended||!window.winrorCanPersist()){stopTracks(stream);if(token===requestId){pending=false;clearHandle(token);controls()}return}
   if(!includeAudio)for(const t of stream.getAudioTracks()){t.stop();stream.removeTrack(t)}
   const track=stream.getVideoTracks()[0];
   if(!track||!verified(track,identity))throw captureError('CAP-121','Не удалось подтвердить, что выбрана именно эта вкладка Winror. Запись не начата.');
   const rec=new MediaRecorder(stream);
   const s={rec,stream,track,identity,token,chunks:[],bytes:0,timer:null,stopTimer:null,started:Date.now(),wallStarted:Date.now(),elapsed:0,hasAudio:stream.getAudioTracks().length>0,discarded:false,limited:false};session=s;
   rec.ondataavailable=e=>{
    if(!checkSource(s)||!e.data.size)return;
    if(e.data.size>MAX_CAPTURE_BYTES-s.bytes){discard(s,'CAP-122 — Превышен лимит 128 МиБ. Запись удалена.');return}
    s.chunks.push(e.data);s.bytes+=e.data.size;
    if(s.bytes===MAX_CAPTURE_BYTES){s.limited=true;stop()}
   };
   rec.onerror=()=>discard(s,'CAP-110 — Ошибка кодирования. Запись удалена.');
   rec.onstop=()=>{
    if(!checkSource(s)||s.discarded)return;
    cleanup(s);
    const type=rec.mimeType||'video/webm',blob=new Blob(s.chunks,{type});s.chunks.length=0;s.bytes=0;
    if(blob.size){const v={id:Date.now(),name:'WinCapture-'+new Date().toISOString().replace(/[:.]/g,'-')+(type.includes('mp4')?'.mp4':'.webm'),blob};status(s.limited?'Достигнут лимит записи. Сохраняю…':'Запись завершена. Сохраняю…');saveVideo(v)}else status('CAP-114 — Видео пустое. Начните запись ещё раз.');controls();render();
   };
   track.onended=()=>discard(s,'CAP-121 — Источник захвата отключён. Запись удалена.');
   track.oncapturehandlechange=()=>checkSource(s);
   rec.start(1000);pending=false;s.timer=setInterval(()=>tick(s),250);tick(s);controls();
  }catch(e){stopTracks(stream);if(token!==requestId)return;pending=false;if(session?.token===token){const s=session;s.rec.ondataavailable=null;s.rec.onstop=null;s.rec.onerror=null;try{if(s.rec.state!=='inactive')s.rec.stop()}catch(e){}cleanup(s)}else clearHandle(token);showError(e);controls()}
 }
  function permissionStatus(){
  if(!w?.isConnected)return;
  const label=w.querySelector('[data-permission]');if(label){label.textContent='Доступ: '+({ask:'спрашивать при записи',session:'разрешён на сеанс',deny:'запрещён'}[permission]);label.dataset.mode=permission}
 }
 function removeWindow(target){if(target?.isConnected){target.task?.remove();target.remove()}}
 function dismissPrompt(){removeWindow(promptWin);promptWin=null}
 function resetPermissions(){
  dismissPrompt();if(session)discard(session,'Запись удалена при завершении сеанса.');else if(pending)stop();permission='ask';audioAllowed=true;permissionStatus();settingsWin=null;
 }
 function applyPermission(mode,audio){
  const wasAudio=audioAllowed;permission=mode;audioAllowed=!!audio;dismissPrompt();permissionStatus();
  if(mode==='deny'||(wasAudio&&!audioAllowed)){if(session)discard(session,'Запись удалена при отзыве разрешения.');else if(pending)stop();}
  if(mode==='deny')status('CAP-120 — Запись запрещена в настройках Winror.');
  else if(!pending&&!session)status('Разрешения Winror обновлены. Нажмите «Запись» для запуска.');
 }
 function openPermissions(){
  if(settingsWin?.isConnected){settingsWin.style.display='block';focusWin(settingsWin);return settingsWin}
  const p=settingsWin=win('Разрешения приложений — Winror','<div class="cap13-panel"><div class="cap12-head"><strong>Разрешения приложений</strong><small>WinCapture 98</small></div><h3>Доступ к записи экрана</h3><fieldset><legend>Запись игровой вкладки</legend><label><input type="radio" name="cap13mode" value="ask"> Спрашивать каждый раз</label><label><input type="radio" name="cap13mode" value="session"> Разрешить до выключения Winror</label><label><input type="radio" name="cap13mode" value="deny"> Запретить</label></fieldset><p><label><input type="checkbox" data-audio> Разрешить запись звука вкладки</label></p><p class="cap13-help">Эти настройки управляют доступом внутри Winror. При каждом реальном захвате браузер отдельно запрашивает разрешение.</p><div class="cap13-buttons"><button data-save-permission>Применить</button><button data-cancel-permission>Отмена</button></div></div>');
  const q=x=>p.querySelector(x);
  q('[name="cap13mode"][value="'+permission+'"]').checked=true;q('[data-audio]').checked=audioAllowed;
  q('[data-save-permission]').onclick=()=>{const mode=q('[name="cap13mode"]:checked')?.value||'ask';applyPermission(mode,q('[data-audio]').checked);removeWindow(p);settingsWin=null};
  q('[data-cancel-permission]').onclick=()=>{removeWindow(p);settingsWin=null};
  return p;
 }
 function requestRecord(){
  if(session||pending)return;
  if(!captureSupported()){status(unsupportedCaptureMessage);return}
  if(temporary.size>0){status('CAP-122 — Сначала скачайте и удалите временную запись.');return}
  if(promptWin?.isConnected){promptWin.style.display='block';focusWin(promptWin);return}
  if(permission==='session'){record(audioAllowed);return}
  if(permission==='deny'){
   status('CAP-120 — Запись запрещена в настройках Winror.');
   const p=promptWin=win('Запись запрещена — Winror','<div class="cap13-panel"><b>WinCapture 98 не имеет разрешения на запись.</b><p>Откройте настройки разрешений и предоставьте доступ, если хотите записать игровой процесс.</p><div class="cap13-buttons"><button data-settings>Разрешения</button><button data-cancel>Закрыть</button></div></div>');
   p.querySelector('[data-settings]').onclick=()=>{dismissPrompt();openPermissions()};p.querySelector('[data-cancel]').onclick=dismissPrompt;return;
  }
  const p=promptWin=win('Запрос разрешения — Winror','<div class="cap13-panel"><div class="cap13-icon">●</div><h2>Разрешить запись?</h2><p><b>WinCapture 98</b> запрашивает доступ к изображению игровой вкладки Winror.</p><p><label><input type="checkbox" data-audio> Записывать также звук вкладки</label></p><p class="cap13-help">Следующим шагом браузер предложит выбрать вкладку Winror. Если браузер не может подтвердить её идентичность, запись недоступна. Микрофон не запрашивается.</p><div class="cap13-buttons"><button data-once>Разрешить один раз</button><button data-session>До выключения Winror</button><button data-deny>Запретить</button></div></div>');
  p.querySelector('[data-audio]').checked=audioAllowed;
  function allow(mode){if(!w?.isConnected){dismissPrompt();return}const audio=p.querySelector('[data-audio]').checked;audioAllowed=audio;permission=mode;dismissPrompt();permissionStatus();record(audio)}
  p.querySelector('[data-once]').onclick=()=>allow('ask');p.querySelector('[data-session]').onclick=()=>allow('session');
  p.querySelector('[data-deny]').onclick=()=>applyPermission('deny',p.querySelector('[data-audio]').checked);
 }

 function open(){
  if(w?.isConnected){w.style.display='block';focusWin(w);return w}
  w=win(title,'<div class="cap12"><div class="cap12-head"><strong>WinCapture 98</strong><small>Запись игрового процесса Winror 1.9</small></div><div class="cap13-access"><span data-permission></span><button data-permissions>Разрешения</button></div><p>Нажмите «Запись», разрешите захват в Winror и выберите игровую вкладку в окне браузера.</p><video controls style="width:100%;max-height:180px;background:#111"></video><p class="cap12-status" data-status></p><button data-start>● Запись</button> <button data-pause>Пауза</button> <button data-stop>■ Стоп</button><p><small>Для продолжения игры сверните это окно. Закрытие окна останавливает запись. Лимит: 10 минут и 128 МиБ; при превышении объёма запись удаляется.</small></p><h3>Мои видеозаписи</h3><small data-storage></small><div data-videos></div></div>');
  w.querySelector('[data-start]').onclick=requestRecord;w.querySelector('[data-permissions]').onclick=openPermissions;w.querySelector('[data-stop]').onclick=stop;w.querySelector('[data-pause]').onclick=togglePause;
  const thisWin=w;w.__wrDispose=()=>{if(w===thisWin){dismissPrompt();if(session||pending)stop();releasePlayer();w=null}};
  w.querySelector('.title button:last-child').addEventListener('click',()=>{thisWin.__wrDispose?.()},{once:true});
  status(captureSupported()?message:unsupportedCaptureMessage);controls();permissionStatus();storageHint();render();refreshCapture();return w;
 }
 window.winrorCapturePermissions={open:openPermissions};
 const prevLogin=login;login=function(...args){resetPermissions();return prevLogin(...args)};
 const prevShutdown=shutdown;shutdown=function(...args){resetPermissions();return prevShutdown(...args)};
 window.addEventListener('pagehide',suspendCapture,true);
 window.addEventListener('winror-video-change',refreshCapture);
 initStorage();
 let d=document.createElement('div');d.className='ico';d.innerHTML='<b>📹</b>WinCapture 98';d.onclick=open;document.getElementById('desk').append(d);let b=document.createElement('button');b.textContent='📹 WinCapture 98';b.onclick=open;document.getElementById('menu').append(b);

function ensureUnloadCleanup(){
  window.addEventListener('beforeunload', ()=>suspendCapture(), {once:true, capture:true});
  window.addEventListener('unload', ()=>suspendCapture(), {once:true, capture:true});
}
// call once at module init
ensureUnloadCleanup();
})();

