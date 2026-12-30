// Browser startup coordinator; loaded only by the guarded assembler.
(function(){
  'use strict';
  const monitor=document.getElementById('monitor');
  const status=document.getElementById('winror-startup-status');
  const messages={busy:'Winror уже открыт в другой вкладке. Закройте её и обновите страницу.',unsupported:'Браузер не поддерживает безопасный запуск.',denied:'Не удалось получить блокировку. Обновите страницу.',failed:'Ошибка запуска. Закройте вкладку и откройте приложение снова.'};
  monitor.inert=true;
  let suspended=false,writeAllowed=false;
  Object.defineProperty(window,'winrorCanPersist',{value:()=>writeAllowed&&!suspended,writable:false,configurable:false});
  // Never resume an already initialized document from the history cache.
  window.addEventListener('pagehide',event=>{
    if(event.persisted){
      suspended=true;
      monitor.inert=true;
      status.hidden=false;
      status.textContent='Для безопасного продолжения требуется повторный запуск.';
    }
  },true);
  window.addEventListener('pageshow',event=>{
    if(event.persisted){
      suspended=true;
      monitor.inert=true;
      window.location.reload();
    }
  },true);
  const deferred=[];
  window.winrorDeferStartup=fn=>{if(typeof fn!=='function')throw Error('Invalid startup hook');deferred.push(fn)};
  let locks;
  try{locks=navigator.locks}catch{}
  window.winrorStartupController.start({
    locks,
    activate(){
      if(suspended)throw Error('Suspended startup document');
      writeAllowed=true;
      try{
        window.winrorStartupDOM.activate(document,24);
      delete window.winrorDeferStartup;
        for(const fn of deferred)fn();
      }catch(error){writeAllowed=false;throw error}
    },
    report(state){
      if(state==='active'&&!suspended){monitor.inert=false;status.hidden=true}
      else{writeAllowed=false;monitor.inert=true;status.hidden=false;status.textContent=messages[state]||messages.failed}
    },
    hold:()=>new Promise(()=>{})
  });
})();
