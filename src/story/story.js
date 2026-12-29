(()=>{
 const entries=[
  ['end','Тишина','Выйти из архива'],['stay','Наблюдатель','Продолжить наблюдение'],['erase','Пустой сектор','Решение об архиве'],['transmit','Сигнал','Передать копию'],['realization','Осознание','Восстановить последний фрагмент памяти'],
  ['cycle','Разрыв цикла','В журнале есть минута, которой нет на часах'],['operator','Оператор 07','Воспоминания и подпись в README.TXT'],['backup','Резервная копия','Сохранить память отдельно от архива'],['zero','Нулевой байт','Проверить нулевой резервный сектор'],['callback','Обратный вызов','Подключиться к сети и дождаться ответа'],['camera0','Камера 00','Увидеть сигнал после сбоя'],['last','Последняя загрузка','Открыть все остальные концовки']
 ];
 const newEndings={
  cycle:'03:18.\n\nЧасы впервые пошли вперёд.\nНа записи коридор пуст. Оператор больше не возвращается.\n\nСистема: временная петля разорвана.',
  operator:'ПРОПУСК № 07 — ПОДЛИННОСТЬ ПОДТВЕРЖДЕНА.\n\nRSD — не имя пользователя. Это название процедуры сохранения памяти.\n\nНа последней строке журнала стоит твоё имя.\nОператор найден.',
  backup:'РЕЗЕРВНАЯ КОПИЯ СОЗДАНА.\n\nТы поместил воспоминания на отдельный виртуальный диск, не стирая источник.\nВ архиве больше нет ни одного сообщения.\n\nС внешнего сектора впервые приходит ответ: «Я здесь».',
  zero:'СЕКТОР 0000 / ПОВРЕЖДЕНИЕ ВОССТАНОВЛЕНО.\n\nВсе байты повреждённого файла были нулевыми. Но его резервная копия сохранилась.\n\nНа экране появляется единственная строка: «Ничто не исчезает полностью».\nАрхив закрыт без потерь.',
  callback:'ВХОДЯЩИЙ ВЫЗОВ / RSD-NET.\n\nТы услышал голос на другом конце линии. Это был ты.\n\n«Не пытайся передать архив. Я уже его получил».\n\nМодем отключается. Время вызова: 18 ноября 1998.',
  camera0:'CAMERA 00 / ПОДКЛЮЧЕНО.\n\nНа кадре — не комната 04, а её пустой чертёж.\nСистема больше не может определить наблюдателя.\n\nПоследний кадр удалён из виртуального журнала.\nТебя никто не наблюдает.',
  last:'ARCHIVE BIOS / ПОСЛЕДНЯЯ ЗАГРУЗКА.\n\nВсе версии события сохранены.\nСистема помнит каждый раз, когда ты пытался спасти оператора.\n\nСегодня на панели задач впервые появляется новая дата.\n\n18.11.1998. 08:00.\nДоброе утро, Рома.'
 };
 const key='winrorEndings16',known=new Set(entries.map(e=>e[0]));let collected=new Set();
 try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))collected=new Set(a.filter(x=>known.has(x)))}catch(e){}
 function remember(id){if(!known.has(id))return;collected.add(id);try{winrorPersistentStorage.setItem(key,JSON.stringify([...collected]))}catch(e){}refreshJournals()}
 // Migrate the latest ending from previous builds when available.
 if(state.ended&&known.has(state.ending))remember(state.ending);
 const hasAll=()=>entries.slice(0,11).every(e=>collected.has(e[0]));
 function allowed(id){
  if(id==='last')return hasAll();
  if(!state.restored||!state.unlocked)return false;
  if(id==='operator'||id==='backup')return !!state.memory;
  if(id==='camera0')return !!state.crashed;
  if(id==='callback')return !!window.winrorNet?.online();
  return ['cycle','zero'].includes(id)
 }
 const titles={cycle:'Системные часы',operator:'Пропуск оператора',backup:'Резервная копия',zero:'Резервный сектор',callback:'Входящий сигнал',camera0:'Камера 00',last:'Последняя загрузка'};
 function missing(id){if(id==='last')return 'Сначала откройте все остальные концовки.';if(!state.restored||!state.unlocked)return 'Восстановите LOG_17.DAT и откройте ARCHIVE.';if(id==='operator'||id==='backup')return 'Сначала откройте MEMORY.ARC в личных документах.';if(id==='camera0')return 'В журнале нет отметки о системном сбое.';if(id==='callback')return 'Подключите игровой модем.';return 'Доступ к операции отсутствует.'}
 function close(w){w.task?.remove();w.remove()}
 function text(tag,content){const e=document.createElement(tag);e.textContent=content;return e}
 function button(parent,label,fn){const b=text('button',label);b.onclick=fn;parent.append(b);return b}
 function finish(id){
  if(!newEndings[id]||!allowed(id))return false;
  if(id==='cycle'){const clock=document.getElementById('clock');if(clock)clock.textContent='03:18'}
  if(id==='last'){const clock=document.getElementById('clock');if(clock)clock.textContent='08:00'}
  state.ended=true;state.ending=id;remember(id);save();if(amb)amb.gain.value=0;
  let o=overlay();const entry=entries.find(x=>x[0]===id);o.classList.add('story16-ending');const head=text('h2','КОНЦОВКА '+(entries.indexOf(entry)+1)+' / '+entry[1].toUpperCase());const body=text('p',newEndings[id]);body.className='story16-text';const score=text('p','Открыто концовок: '+collected.size+' / '+entries.length);score.className='story16-score';o.append(head,body,score);
  addAction(o,'Новая игра',()=>{try{winrorPersistentStorage.removeItem('archive98v10')}catch(e){}location.reload()});
  addAction(o,'Выключить компьютер',()=>shutdown());return true
 }
 function challenge(id){
  const w=win(titles[id]+' — ARCHIVE 98','<div class="story16-dialog"><p data-intro></p><div data-form></div><p data-result></p></div>'),p=w.querySelector('[data-form]'),info=w.querySelector('[data-intro]'),result=w.querySelector('[data-result]');
  if(!allowed(id)){info.textContent=missing(id);if(id==='callback')button(p,'Подключить модем',()=>window.winrorNet.require('Обратный вызов'));return w}
  const puzzle={
   cycle:['Системные часы заморожены. Введите следующую минуту из восстановленного журнала.','03:18',v=>v.replace(/\s/g,'')==='03:18'||v==='0318','Установить время'],
   operator:['Оператор оставил подпись в README.TXT. Введите номер его пропуска.','00',v=>v==='07'||v==='7','Проверить пропуск'],
   zero:['Recovery.exe нашёл скрытый сектор резервной копии. Введите четырёхзначный адрес из SHIFT.TXT.','0000',v=>v==='0000','Восстановить сектор'],
   camera0:['После сбоя обнаружен дополнительный канал. Введите номер камеры из заметки в SHIFT.TXT.','00',v=>v==='00'||v==='0','Переключить сигнал']
  }[id];
  if(puzzle){
   info.textContent=puzzle[0];const input=document.createElement('input');input.placeholder='Введите код';input.maxLength=8;input.setAttribute('aria-label','Код доступа');p.append(input);
   const submit=()=>{if(!allowed(id)){result.textContent=missing(id);return}if(!puzzle[2](input.value.trim())){result.textContent='Код не принят. Проверьте найденные документы.';return}finish(id)};
   button(p,puzzle[3],submit);input.onkeydown=e=>{if(e.key==='Enter')submit()};return w
  }
  if(id==='backup'){info.textContent='Память оператора можно изолировать от повреждённого архива. Создать безопасную копию на отдельном виртуальном диске?';button(p,'Создать резервную копию',()=>finish(id))}
  if(id==='callback'){info.textContent='Модем принял входящий вызов. Идентификатор отправителя: RSD. Дата: завтра.';button(p,'Ответить на вызов',()=>{if(!finish(id))window.winrorNet.require('Обратный вызов')})}
  if(id==='last'){info.textContent='Все 11 версий событий сохранены. BIOS предлагает финальную загрузку.';button(p,'Загрузить последний сектор',()=>finish(id))}
  return w
 }
 function extra(){
  const w=win('Дополнительные операции архива','<div class="story16-dialog"><h3>ARCHIVE / Дополнительные операции</h3><div data-actions></div></div>'),p=w.querySelector('[data-actions]');
  for(const id of ['cycle','operator','backup','zero','callback','camera0']){button(p,titles[id],()=>challenge(id));}
  button(p,'Журнал концовок',journal);return w
 }
 function refreshJournals(){for(const el of document.querySelectorAll('[data-story-journal]'))el.__storyDraw?.()}
 function journal(){
  const w=win('Журнал концовок — ARCHIVE 98','<div class="story16-dialog"><h2>Журнал концовок</h2><p data-story-count></p><div data-story-journal></div></div>'),p=w.querySelector('[data-story-journal]');
  p.__storyDraw=()=>{w.querySelector('[data-story-count]').textContent='Открыто '+collected.size+' из '+entries.length+' · сохраняется между прохождениями';p.replaceChildren();entries.forEach(([id,name,hint],i)=>{const row=text('div',(i+1)+'. '+(collected.has(id)?name:'???')+' — '+(collected.has(id)?'Открыто':hint));row.className='story16-journal-row';if(collected.has(id))row.dataset.done='1';p.append(row)});if(hasAll()&&!collected.has('last'))button(p,'Последняя загрузка',()=>challenge('last'))};
  p.__storyDraw();return w
 }
 window.winrorStory16={remember,extra,challenge,journal,allowed};
 const menu=document.getElementById('menu'),b=text('button','Журнал концовок');b.onclick=()=>{menu.style.display='none';journal()};(menu.querySelector('.wr-apps')||menu).append(b);
 const clock=document.getElementById('clock');clock.title='Системные часы';clock.tabIndex=0;clock.setAttribute('role','button');clock.onclick=()=>challenge('cycle');clock.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();challenge('cycle')}};
 // Keep autoplay graceful: browsers may suspend the existing audio context until the first action.
 document.addEventListener('pointerdown',()=>{if(sound&&ac?.state==='suspended')ac.resume().catch(()=>{})},{once:true});
 function autoBoot(){gate.style.display='none';boot(true)}
 if(typeof window.winrorDeferStartup==='function')window.winrorDeferStartup(autoBoot);
 else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',autoBoot,{once:true});else autoBoot();
})();
