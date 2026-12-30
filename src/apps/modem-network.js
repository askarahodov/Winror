
(()=>{
 const dialSound="@@WINROR_ASSET_modem-dial@@";
const squeakSound="@@WINROR_ASSET_modem-squeak@@";
 let status="Отключено", timer=null, audio=null, attempt=0, generation=0, quality="", logText="", progress=0, modemWin=null, tray=null, settings={provider:"RSD-Net",number:"8-800-0317",user:"RSD"};
 const networkTitles=new Set(["Internet Explorer","Internet Explorer — VoiceBot 2007","Internet Explorer — RetroMusic.local","WallpaperWorld.local","Winror Messenger","Winror Mail","YouTube 98 — видеоканал","ARCHIVE Forum — настоящий онлайн-форум","YouTube 98 — ARCHIVE Video","WinCapture 98 — Публикация","ARCHIVE Forum — Модерация","My Winror — TEST","WinTube 98 — TEST"]);
 const activeRequests=new Set();
 const online=()=>status==="Подключено";
 const why=()=>status==="Соединение..."?"Модем ещё устанавливает соединение. Дождитесь окончания дозвона.":status==="Отключено"?"Модем не подключён к Интернету.":"Не удалось подключиться к Интернету: "+status+".";
 function closeWindow(w){w.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});w.task?.remove();w.remove()}
 function closeNetWindows(){let count=0;for(const w of document.querySelectorAll('.win'))if(networkTitles.has(w.dataset.title)||w.dataset.title.startsWith("Загрузка — ")){closeWindow(w);count++}return count}
 function showError(app,loss=false){
  const w=win("Ошибка сети — Winror",'<div class="net11-error"><span class="net11-error-icon" aria-hidden="true">×</span><div><b data-net-title></b><p data-net-detail></p><p class="net11-code">NET-619 · Нет подключения</p></div></div><div class="net11-actions"><button data-net-connect>Подключить модем</button><button data-net-ok>OK</button></div>');
  w.querySelector('[data-net-title]').textContent=loss?"Связь с Интернетом потеряна":app+" — доступ недоступен";
  w.querySelector('[data-net-detail]').textContent=why()+" Для доступа к сетевым приложениям установите соединение.";
  w.querySelector('[data-net-connect]').onclick=()=>{closeWindow(w);openModem()};
  w.querySelector('[data-net-ok]').onclick=()=>closeWindow(w);
 }
 function requireConnection(app){if(online())return true;showError(app);return false}
 function assertOnline(){if(!online())throw Error("NET-619: "+why())}
 async function netFetch(url,{expectedContentType,...opts}={}){assertOnline();const c=new AbortController();activeRequests.add(c);try{const result=await fetch(url,{...opts,signal:c.signal});assertOnline();if(!result.ok){c.abort();throw Error("NET-619: "+result.status+" "+result.statusText)}const requested=new URL(url, location.href).origin;const responded=new URL(result.url).origin;if(responded!==requested){c.abort();throw Error("NET-619: неожиданный источник ответа "+responded+" (запрос "+requested+")")}if(expectedContentType){const ct=result.headers.get('content-type')||'';if(!ct.startsWith(expectedContentType)){c.abort();throw Error("NET-619: неверный content-type ответа "+ct+" (ожидается "+expectedContentType+")")}}return result}finally{activeRequests.delete(c)}}
 function stopSound(){if(audio){try{audio.pause();audio.currentTime=0}catch(e){}audio=null}}
 function play(src,volume=.72){stopSound();try{audio=new Audio(src);audio.volume=volume;audio.play().catch(()=>{})}catch(e){}}
 function render(){
  if(tray){tray.dataset.net=online()?'on':status==='Соединение...'?'dial':'off';tray.textContent=online()?'●':status==='Соединение...'?'◌':'×';tray.title='Модем: '+status;tray.setAttribute('aria-label',tray.title)}
  if(!modemWin?.isConnected)return;
  const q=x=>modemWin.querySelector(x);
  q('#m98state').textContent=status;q('#m98quality').textContent=quality;q('#m98progress').style.width=progress+'%';q('#modem98').classList.toggle('connected',online());q('#modem98').classList.toggle('dialing',status==='Соединение...');
  const log=q('#m98log');log.textContent=logText;log.scrollTop=log.scrollHeight;
  const busy=online()||status==='Соединение...';
  q('#m98connect').disabled=busy;q('#m98disconnect').disabled=!busy;
  for(const id of ['#m98provider','#m98number','#m98user'])q(id).disabled=busy;
 }
 function disconnect(notify=true){
  const wasOnline=online();
  generation++;clearTimeout(timer);timer=null;stopSound();status="Отключено";progress=0;quality="";
  logText+="\nATH0 — NO CARRIER";for(const c of activeRequests)c.abort();activeRequests.clear();render();
  if(wasOnline){const count=closeNetWindows();if(notify&&count)showError("Интернет",true)}
 }
 window.winrorNet={online,require:requireConnection,assertOnline,fetch:netFetch};
 function openModem(){
  if(modemWin?.isConnected){modemWin.style.display='block';focusWin(modemWin);render();return modemWin}
  if(!logText)logText="WINROR 56K MODEM\nГотов к набору номера.\nУстройство: COM3 · V.90";
  const w=modemWin=win("Модем и подключение к Интернету",`
   <div id="modem98" class="modem-case">
    <h2>Winror 56K Dial-Up</h2>
    <p><span class="modem-led"></span><b id="m98state"></b> <span id="m98quality"></span></p>
    <div class="modem-screen" id="m98log"></div>
    <div class="modem-progress"><i id="m98progress"></i></div>
    <p>Провайдер: <select id="m98provider"><option>RSD-Net</option><option>Archive Online</option><option>NightLine 98</option><option>DialUp City</option><option>Unknown ISP</option></select></p>
    <p>Номер дозвона: <input id="m98number" value="8-800-0317" style="width:145px"></p>
    <p>Пользователь: <input id="m98user" value="RSD" style="width:130px"></p>
    <p><button class="modem-btn" id="m98connect">Набрать номер</button><button class="modem-btn" id="m98disconnect">Отключиться</button></p>
    <small>Игровое подключение. Не меняет настоящий Интернет компьютера.</small>
   </div>`);
  const q=s=>w.querySelector(s);
  for(const key of Object.keys(settings)){const field=q("#m98"+key);field.value=settings[key];field.onchange=()=>{settings[key]=field.value}}
  function write(t){logText+="\n"+t;render()}
  q('#m98connect').onclick=()=>{
   if(online()||status==="Соединение...")return;
   clearTimeout(timer);stopSound();attempt++;const token=++generation;progress=0;quality="";status="Соединение...";logText="WINROR 56K MODEM\nПопытка "+attempt+" — инициализация модема...";render();
   for(const key of Object.keys(settings))settings[key]=q("#m98"+key).value;
   const provider=settings.provider, number=settings.number;
   const outcomes=[
    {kind:"success",weight:42,lines:["ATZ — модем готов","ATDT "+number,"Набор номера...","Обнаружена несущая","Согласование V.90","Проверка логина "+q("#m98user").value,"IP-адрес получен: 192.0.2.98"],end:"Подключено",rate:"48 000 бит/с",quality:"Сигнал: отличный"},
    {kind:"busy",weight:17,lines:["ATZ — OK","ATDT "+number,"Набор номера...","ЗАНЯТО: линия провайдера занята"],end:"Линия занята"},
    {kind:"no_carrier",weight:15,lines:["ATZ — OK","ATDT "+number,"Набор номера...","Ожидание несущей...","NO CARRIER: удалённый модем не отвечает"],end:"Нет несущей"},
    {kind:"auth",weight:10,lines:["ATZ — OK","ATDT "+number,"Несущая обнаружена","Согласование протокола V.90","ОШИБКА: неверное имя пользователя или пароль"],end:"Ошибка авторизации"},
    {kind:"provider",weight:9,lines:["ATZ — OK","ATDT "+number,"Набор номера...","ОШИБКА 691: сервер провайдера недоступен"],end:"Провайдер недоступен"},
    {kind:"noise",weight:7,lines:["ATZ — OK","ATDT "+number,"Слабый сигнал несущей","Повторная синхронизация...","Помехи на линии","СОЕДИНЕНИЕ СОРВАНО"],end:"Плохая линия"}
   ];
   let roll=Math.random()*100,chosen=outcomes.find(o=>(roll-=o.weight)<0)||outcomes[0],i=0;
   play(dialSound,.78);
   const next=()=>{
    if(token!==generation||status!=="Соединение...")return;
    if(i<chosen.lines.length){progress=Math.round((i+1)/chosen.lines.length*92);write(chosen.lines[i++]);timer=setTimeout(next,chosen.kind==="success"?900:650+Math.random()*550);return}
    timer=null;stopSound();status=chosen.end;
    if(chosen.kind==="success"){progress=100;quality=" · "+chosen.quality;write("Соединение установлено — "+chosen.rate);write("Добро пожаловать в "+provider+"!")}
    else{progress=0;quality="";write("Повторите попытку.");if(chosen.kind==="noise")play(squeakSound,.65)}
    render();
   };
   next();
  };
  q('#m98disconnect').onclick=()=>disconnect();
  q('.title button[title="Закрыть"]')?.addEventListener('click',()=>{if(status==="Соединение...")disconnect(false);modemWin=null},{once:true});
  render();return w;
 }
 function install(){
  const desk=document.getElementById('desk'),menu=document.getElementById('menu');
  if(!desk||document.getElementById('modem98icon'))return;
  const icon=document.createElement('div');icon.id='modem98icon';icon.className='ico';icon.innerHTML='<b>'+appIcon('browser')+'</b>Модем';icon.title='Подключение к Интернету';icon.onclick=openModem;desk.append(icon);
  const b=document.createElement('button');b.textContent='Модем и Интернет';b.onclick=()=>{menu.style.display='none';openModem()};(menu.querySelector('.wr-apps')||menu).append(b);
  tray=document.createElement('button');tray.id='net11tray';tray.onclick=openModem;document.getElementById('clock').before(tray);render();
 }
 const originalLogin=login;login=function(...args){disconnect(false);modemWin=null;return originalLogin(...args)};
 const originalShutdown=shutdown;shutdown=function(...args){disconnect(false);return originalShutdown(...args)};
 if(typeof window.winrorDeferStartup==='function')window.winrorDeferStartup(install);
 else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();

