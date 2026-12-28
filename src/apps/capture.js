
(()=>{
 const title='WinCapture 98 — Winror';
 let w=null,db=null,storageState='loading',stored=new Map(),temporary=new Map(),session=null,pending=false,requestId=0,playUrl=null;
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
 function storageHint(){if(!w?.isConnected)return;const el=w.querySelector('[data-storage]');if(el)el.textContent=storageState==='ready'?'Записи сохраняются локально.':storageState==='loading'?'Подключение хранилища записей…':'Хранилище недоступно. Новые записи можно скачать до закрытия страницы.'}
 function releasePlayer(){if(playUrl){URL.revokeObjectURL(playUrl);playUrl=null}}
 function render(){
  if(!w?.isConnected)return;const list=w.querySelector('[data-videos]');if(!list)return;list.replaceChildren();
  const videos=allVideos();if(!videos.length){list.textContent='Записей пока нет.';return}
  for(const v of videos){
   const row=document.createElement('div');row.className='cap12-record';
   const label=document.createElement('span');label.textContent=v.name+' · '+Math.round(v.blob.size/1024)+' КБ'+(temporary.has(v.id)?' · временно':'');row.append(label);
   const actions=document.createElement('div');
   const add=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;actions.append(b)};
   add('Смотреть',()=>{const player=w.querySelector('video');releasePlayer();playUrl=URL.createObjectURL(v.blob);player.src=playUrl;player.onerror=()=>status('Не удалось воспроизвести запись. Попробуйте скачать видео.');player.play().catch(()=>status('Нажмите кнопку воспроизведения в плеере.'))});
   add('Скачать',()=>{const a=document.createElement('a'),u=URL.createObjectURL(v.blob);a.href=u;a.download=v.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000)});
   add('Удалить',()=>{if(!confirm('Удалить эту запись из WinCapture 98?'))return;if(!stored.has(v.id)){temporary.delete(v.id);render();return}try{if(!db)throw captureError('CAP-112','Хранилище недоступно. Удаление невозможно.');const tx=db.transaction('videos','readwrite');tx.objectStore('videos').delete(v.id);tx.oncomplete=()=>{stored.delete(v.id);temporary.delete(v.id);render();window.dispatchEvent(new Event('winror-video-change'))};tx.onerror=()=>status('CAP-112 — Не удалось удалить запись.');tx.onabort=tx.onerror}catch(e){status('CAP-112 — Не удалось удалить запись.')}});
   row.append(actions);list.append(row);
  }
 }
 function storageFailed(){storageState='unavailable';storageHint()}
 function refreshCapture(){
  if(!db)return;try{const r=db.transaction('videos','readonly').objectStore('videos').getAll();r.onsuccess=()=>{stored=new Map((r.result||[]).map(v=>[v.id,v]));render()};r.onerror=storageFailed}catch(e){storageFailed()}
 }
 function initStorage(){
  try{const req=indexedDB.open('WinCapture98',1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('videos'))req.result.createObjectStore('videos',{keyPath:'id'})};
   req.onsuccess=()=>{db=req.result;storageState='ready';storageHint();refreshCapture()};req.onerror=storageFailed;req.onblocked=storageFailed;
  }catch(e){storageFailed()}
 }
 function saveVideo(v){
  temporary.set(v.id,v);render();
  if(!db){status('Запись завершена. Видео доступно временно — скачайте его.');return}
  try{const tx=db.transaction('videos','readwrite');tx.objectStore('videos').put(v);
   tx.oncomplete=()=>{stored.set(v.id,v);temporary.delete(v.id);render();window.dispatchEvent(new Event('winror-video-change'));if(!session&&!pending)status('Запись завершена и сохранена.');};
   tx.onerror=()=>{if(!session&&!pending)status('CAP-109 — Не удалось сохранить запись. Скачайте видео из списка.');render()};tx.onabort=tx.onerror;
  }catch(e){if(!session&&!pending)status('CAP-109 — Не удалось сохранить запись. Скачайте видео из списка.');}
 }
 function controls(){
  if(!w?.isConnected)return;const r=session?.rec,active=!!session,stopping=active&&r.state==='inactive';
  w.querySelector('[data-start]').disabled=pending||active;
  w.querySelector('[data-pause]').disabled=!active||stopping;
  w.querySelector('[data-stop]').disabled=!active&&!pending||!!stopping;
  w.querySelector('[data-stop]').textContent=pending?'Отмена':'■ Стоп';
  w.querySelector('[data-pause]').textContent=r?.state==='paused'?'Продолжить':'Пауза';
 }
 function stopTracks(stream){for(const t of stream?.getTracks?.()||[])try{t.stop()}catch(e){}}
 function tick(s){if(session!==s||s.rec.state==='inactive')return;const ms=s.elapsed+(s.rec.state==='recording'?Date.now()-s.started:0);status((s.rec.state==='paused'?'ПАУЗА ':'● ЗАПИСЬ ')+new Date(Math.max(0,ms)).toISOString().slice(11,19)+(s.hasAudio?'':' · без звука'))}
 function stop(){
  if(pending&&!session){requestId++;pending=false;status('Запись отменена.');controls();return}
  if(!session)return;try{if(session.rec.state!=='inactive')session.rec.stop()}catch(e){const s=session;session=null;clearInterval(s.timer);stopTracks(s.stream);showError(e)}controls()
 }
 function togglePause(){const s=session;if(!s)return;try{if(s.rec.state==='recording'){s.rec.pause();s.elapsed+=Date.now()-s.started}else if(s.rec.state==='paused'){s.rec.resume();s.started=Date.now()}tick(s)}catch(e){showError(e)}controls()}
 async function record(includeAudio){
  if(session||pending)return;const token=++requestId;let stream=null,identity=null;pending=true;status('Ожидание разрешения на запись вкладки Winror…');controls();
  try{
   if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder)throw captureError('CAP-105','Запись вкладки недоступна в этом браузере или встроенном предпросмотре. Откройте HTML-файл Winror в отдельной вкладке браузера с поддержкой захвата, например Chrome или Edge.');
   if(typeof navigator.mediaDevices.setCaptureHandleConfig!=='function')throw captureError('CAP-121','Браузер не позволяет подтвердить выбранную вкладку. Запись отключена для защиты приватности.');
   identity=crypto.randomUUID();navigator.mediaDevices.setCaptureHandleConfig({handle:identity,exposeOrigin:false,permittedOrigins:['*']});
   stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:!!includeAudio,preferCurrentTab:true,selfBrowserSurface:'include',monitorTypeSurfaces:'exclude',surfaceSwitching:'exclude'});
   if(token!==requestId){stopTracks(stream);return}
   if(!includeAudio)for(const t of stream.getAudioTracks()){t.stop();stream.removeTrack(t)}
   const track=stream.getVideoTracks()[0];if(!track)throw captureError('CAP-102','Не получено изображение вкладки Winror.');
   if(track.getSettings().displaySurface!=='browser')throw captureError('CAP-113','Выбрана не вкладка. Для безопасности WinCapture записывает только вкладки браузера, а не весь экран или окно. Выберите вкладку ARCHIVE 98 — Winror.');
   if(typeof track.getCaptureHandle!=='function'||track.getCaptureHandle()?.handle!==identity)throw captureError('CAP-121','Не удалось подтвердить, что выбрана именно эта вкладка Winror. Запись не начата.');
   const rec=new MediaRecorder(stream);
   const s={rec,stream,chunks:[],timer:null,started:Date.now(),elapsed:0,hasAudio:stream.getAudioTracks().length>0,hadError:false};session=s;
   rec.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)};
   rec.onerror=e=>{s.hadError=true;showError(e.error||captureError('CAP-110','Не удалось записать видео.'));if(rec.state!=='inactive')stop();};
   rec.onstop=()=>{
    clearInterval(s.timer);track.onended=null;track.oncapturehandlechange=null;stopTracks(stream);if(session===s)session=null;
    const type=rec.mimeType||'video/webm',blob=new Blob(s.chunks,{type});
    if(blob.size){const v={id:Date.now(),name:'WinCapture-'+new Date().toISOString().replace(/[:.]/g,'-')+(type.includes('mp4')?'.mp4':'.webm'),blob};status(s.hadError?'Запись остановлена с ошибкой. Сохраняю доступную часть…':'Запись завершена. Сохраняю…');saveVideo(v)}else if(!s.hadError)status('CAP-114 — Видео пустое. Начните запись ещё раз.');controls();render();
   };
   track.onended=()=>{if(session===s&&rec.state!=='inactive')stop()};
   track.oncapturehandlechange=()=>{if(session===s&&track.getCaptureHandle()?.handle!==identity){s.chunks.length=0;rec.ondataavailable=null;rec.onstop=()=>{clearInterval(s.timer);stopTracks(stream);if(session===s)session=null;status('CAP-121 — Идентичность вкладки потеряна. Запись удалена.');controls()};stopTracks(stream);stop()}};
   rec.start(1000);pending=false;s.timer=setInterval(()=>tick(s),250);tick(s);controls();
  }catch(e){stopTracks(stream);if(token!==requestId)return;pending=false;if(session){clearInterval(session.timer);session=null}showError(e);controls()}
 }
  function permissionStatus(){
  if(!w?.isConnected)return;
  const label=w.querySelector('[data-permission]');if(label){label.textContent='Доступ: '+({ask:'спрашивать при записи',session:'разрешён на сеанс',deny:'запрещён'}[permission]);label.dataset.mode=permission}
 }
 function removeWindow(target){if(target?.isConnected){target.task?.remove();target.remove()}}
 function dismissPrompt(){removeWindow(promptWin);promptWin=null}
 function resetPermissions(){
  dismissPrompt();if(pending||session)stop();permission='ask';audioAllowed=true;permissionStatus();settingsWin=null;
 }
 function applyPermission(mode,audio){
  const wasAudio=audioAllowed;permission=mode;audioAllowed=!!audio;dismissPrompt();permissionStatus();
  if((mode==='deny'||(wasAudio&&!audioAllowed))&&(pending||session))stop();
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
  if(promptWin?.isConnected){promptWin.style.display='block';focusWin(promptWin);return}
  if(permission==='session'){record(audioAllowed);return}
  if(permission==='deny'){
   status('CAP-120 — Запись запрещена в настройках Winror.');
   const p=promptWin=win('Запись запрещена — Winror','<div class="cap13-panel"><b>WinCapture 98 не имеет разрешения на запись.</b><p>Откройте настройки разрешений и предоставьте доступ, если хотите записать игровой процесс.</p><div class="cap13-buttons"><button data-settings>Разрешения</button><button data-cancel>Закрыть</button></div></div>');
   p.querySelector('[data-settings]').onclick=()=>{dismissPrompt();openPermissions()};p.querySelector('[data-cancel]').onclick=dismissPrompt;return;
  }
  const p=promptWin=win('Запрос разрешения — Winror','<div class="cap13-panel"><div class="cap13-icon">●</div><h2>Разрешить запись?</h2><p><b>WinCapture 98</b> запрашивает доступ к изображению игровой вкладки Winror.</p><p><label><input type="checkbox" data-audio> Записывать также звук вкладки</label></p><p class="cap13-help">Следующим шагом браузер предложит выбрать вкладку Winror. Микрофон не запрашивается.</p><div class="cap13-buttons"><button data-once>Разрешить один раз</button><button data-session>До выключения Winror</button><button data-deny>Запретить</button></div></div>');
  p.querySelector('[data-audio]').checked=audioAllowed;
  function allow(mode){if(!w?.isConnected){dismissPrompt();return}const audio=p.querySelector('[data-audio]').checked;audioAllowed=audio;permission=mode;dismissPrompt();permissionStatus();record(audio)}
  p.querySelector('[data-once]').onclick=()=>allow('ask');p.querySelector('[data-session]').onclick=()=>allow('session');
  p.querySelector('[data-deny]').onclick=()=>applyPermission('deny',p.querySelector('[data-audio]').checked);
 }

 function open(){
  if(w?.isConnected){w.style.display='block';focusWin(w);return w}
  w=win(title,'<div class="cap12"><div class="cap12-head"><strong>WinCapture 98</strong><small>Запись игрового процесса Winror 1.9</small></div><div class="cap13-access"><span data-permission></span><button data-permissions>Разрешения</button></div><p>Нажмите «Запись», разрешите захват в Winror и выберите игровую вкладку в окне браузера.</p><video controls style="width:100%;max-height:180px;background:#111"></video><p class="cap12-status" data-status></p><button data-start>● Запись</button> <button data-pause>Пауза</button> <button data-stop>■ Стоп</button><p><small>Для продолжения игры сверните это окно. Закрытие окна останавливает запись.</small></p><h3>Мои видеозаписи</h3><small data-storage></small><div data-videos></div></div>');
  w.querySelector('[data-start]').onclick=requestRecord;w.querySelector('[data-permissions]').onclick=openPermissions;w.querySelector('[data-stop]').onclick=stop;w.querySelector('[data-pause]').onclick=togglePause;
  const thisWin=w;w.__wrDispose=()=>{if(w===thisWin){dismissPrompt();if(session||pending)stop();releasePlayer();w=null}};
  w.querySelector('.title button:last-child').addEventListener('click',()=>{thisWin.__wrDispose?.()},{once:true});
  status(message);controls();permissionStatus();storageHint();render();refreshCapture();return w;
 }
 window.winrorCapturePermissions={open:openPermissions};
 const prevLogin=login;login=function(...args){resetPermissions();return prevLogin(...args)};
 const prevShutdown=shutdown;shutdown=function(...args){resetPermissions();return prevShutdown(...args)};
 window.addEventListener('winror-video-change',refreshCapture);
 initStorage();
 let d=document.createElement('div');d.className='ico';d.innerHTML='<b>📹</b>WinCapture 98';d.onclick=open;document.getElementById('desk').append(d);let b=document.createElement('button');b.textContent='📹 WinCapture 98';b.onclick=open;document.getElementById('menu').append(b);
})();

