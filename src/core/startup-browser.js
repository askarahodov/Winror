// Browser startup coordinator; loaded only by the guarded assembler.
(function(){
  'use strict';
  const monitor=document.getElementById('monitor');
  const status=document.getElementById('winror-startup-status');
  const messages={busy:'Winror уже открыт в другой вкладке. Закройте её и обновите страницу.',unsupported:'Браузер не поддерживает безопасный запуск.',denied:'Не удалось получить блокировку. Обновите страницу.',failed:'Ошибка запуска. Закройте вкладку и откройте приложение снова.'};
  monitor.inert=true;
  const deferred=[];
  window.winrorDeferStartup=fn=>{if(typeof fn!=='function')throw Error('Invalid startup hook');deferred.push(fn)};
  let locks;
  try{locks=navigator.locks}catch{}
  window.winrorStartupController.start({
    locks,
    activate(){
      window.winrorStartupDOM.activate(document,23);
      delete window.winrorDeferStartup;
      for(const fn of deferred)fn();
    },
    report(state){
      if(state==='active'){monitor.inert=false;status.hidden=true}
      else{monitor.inert=true;status.hidden=false;status.textContent=messages[state]||messages.failed}
    },
    hold:()=>new Promise(()=>{})
  });
})();
