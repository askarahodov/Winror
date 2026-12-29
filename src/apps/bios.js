(()=>{
 const modules=[
  {id:'quickpost',file:'QUICKPOST.BEX',name:'QuickPOST',version:'2.0',kb:24,kind:'Скорость',description:'Ускоряет вывод строк POST примерно вдвое. Стартовый звук и сюжетная загрузка остаются.',art:'»'},
  {id:'diagnostics',file:'POST-DIAG.BEX',name:'POST Monitor',version:'1.2',kb:48,kind:'Диагностика',description:'Добавляет в BIOS проверку виртуальной памяти, контрольной суммы и состояние архива RSD.',art:'▤'},
  {id:'amber',file:'AMBER-CRT.BEX',name:'Amber CRT',version:'1.0',kb:16,kind:'Внешний вид',description:'Перекрашивает строки загрузки в тёплый янтарный цвет старого терминала.',art:'▣'},
  {id:'modem',file:'MODEM-POST.BEX',name:'Modem POST',version:'1.1',kb:32,kind:'Сеть',description:'При загрузке проверяет виртуальный модем 56K на COM3. Интернет подключается вручную.',art:'⌁'}
 ];
 const byId=new Map(modules.map(m=>[m.id,m])),key='winrorBiosExtensions14';
 const initial=load21(key,{});let config={};
 for(const m of modules)if(initial[m.id]==='on'||initial[m.id]==='off')config[m.id]=initial[m.id];
 const pack=m=>[m.file,'bios14',m.id];
 const downloaded=m=>dl20.some(a=>a[0]===m.file&&a[1]==='bios14'&&a[2]===m.id);
 const enabled=id=>config[id]==='on';
 function save(){try{winrorPersistentStorage.setItem(key,JSON.stringify(config));return true}catch(e){return false}}
 function status(m){return config[m.id]==='on'?'Установлено · включено':config[m.id]==='off'?'Установлено · выключено':downloaded(m)?'Скачано':'Доступно для загрузки'}
 function htmlEl(tag,name,text){const e=document.createElement(tag);if(name)e.className=name;if(text)e.textContent=text;return e}
 function button(parent,label,fn,disabled=false){const b=htmlEl('button','',label);b.disabled=disabled;b.onclick=fn;parent.append(b);return b}
 function refreshViews(){for(const el of document.querySelectorAll('[data-bios-list],[data-bios-manager]'))el.__biosDraw?.()}
 function setModule(id,value,info){
  const m=byId.get(id);if(!m)return;
  if(value==='on'&&!config[id]&&!downloaded(m)){if(info)info.textContent='Сначала скачайте пакет с bioslab.local.';return}
  if(value==='remove')delete config[id];else config[id]=value;
  const persisted=save();
  if(info)info.textContent=(value==='remove'?'Расширение удалено.':value==='on'?'Расширение включено.':'Расширение выключено.')+' Изменение вступит в силу после перезапуска Winror.'+(persisted?'':' Сохранение недоступно: настройки действуют до закрытия страницы.');
  refreshViews()
 }
 function moduleCard(m,container){
  const card=htmlEl('article','bios14-card');const head=htmlEl('div','bios14-card-head');head.append(htmlEl('span','bios14-chip',m.art));
  const names=htmlEl('div','bios14-names');names.append(htmlEl('strong','',m.name+' '+m.version),htmlEl('small','',m.file+' · '+m.kb+' КБ · '+m.kind));head.append(names);card.append(head,htmlEl('p','',m.description));
  const st=htmlEl('p','bios14-status',status(m));st.dataset.state=config[m.id]||'none';card.append(st);container.append(card);return card
 }
 function renderSite(page,downloadStatus){
  const head=htmlEl('div','bios14-header');head.append(htmlEl('strong','','BIOS LAB'),htmlEl('small','','Архив расширений · ARCHIVE BIOS 4.51'));page.append(head);
  const links=htmlEl('div','bios14-actions');button(links,'Управление расширениями',openManager);page.append(links);
  page.append(htmlEl('p','bios14-note','Пакеты .BEX предназначены только для игрового BIOS Winror. Скачайте пакет, откройте его и установите. Изменения будут заметны при следующем запуске.'));
  const list=htmlEl('div','bios14-list');list.setAttribute('data-bios-list','');page.append(list);
  list.__biosDraw=()=>{
   list.replaceChildren();for(const m of modules){const card=moduleCard(m,list),a=htmlEl('div','bios14-actions');
    button(a,downloaded(m)?'Открыть файл':'Скачать .BEX',()=>{if(!window.winrorNet.require('BIOS Lab'))return;if(downloaded(m))openPackage(m.id);else window.transfer98(pack(m),downloadStatus)});
    card.append(a)
   }
  };list.__biosDraw()
 }
 function openPackage(id){
  const m=byId.get(id);if(!m)return;
  const w=win('BIOS Lab — '+m.file,'<div class="bios14-manager"><div data-package></div><p data-info class="bios14-note"></p></div>'),target=w.querySelector('[data-package]'),info=w.querySelector('[data-info]');
  target.setAttribute('data-bios-manager','');target.__biosDraw=()=>{
   target.replaceChildren();const card=moduleCard(m,target),a=htmlEl('div','bios14-actions');
   if(config[id]){button(a,enabled(id)?'Выключить':'Включить',()=>setModule(id,enabled(id)?'off':'on',info));button(a,'Удалить',()=>{if(confirm('Удалить расширение из игрового BIOS?'))setModule(id,'remove',info)})}
   else button(a,'Установить',()=>setModule(id,'on',info),!downloaded(m));
   card.append(a)
  };
  target.__biosDraw();info.textContent=downloaded(m)||config[id]?'Пакет совместим с виртуальным ARCHIVE BIOS 4.51.':'Пакет не найден. Скачайте его с bioslab.local.';
  return w
 }
 function openManager(){
  const w=win('Расширения BIOS — Winror','<div class="bios14-manager"><div class="bios14-header"><strong>ARCHIVE BIOS</strong><small>Управление расширениями / виртуальная память</small></div><p>Настройки расширений сохраняются локально. Для их применения перезапустите Winror.</p><div data-bios-manager class="bios14-list"></div><p data-info class="bios14-note"></p><div class="bios14-actions" data-manager-actions></div></div>'),list=w.querySelector('[data-bios-manager]'),info=w.querySelector('[data-info]');
  list.__biosDraw=()=>{
   list.replaceChildren();for(const m of modules){const card=moduleCard(m,list),a=htmlEl('div','bios14-actions');
    if(config[m.id]){button(a,enabled(m.id)?'Выключить':'Включить',()=>setModule(m.id,enabled(m.id)?'off':'on',info));button(a,'Удалить',()=>{if(confirm('Удалить '+m.name+' из игрового BIOS?'))setModule(m.id,'remove',info)})}
    else if(downloaded(m))button(a,'Установить',()=>setModule(m.id,'on',info));else card.append(htmlEl('small','','Доступно на bioslab.local'));
    card.append(a)
   }
  };
  const actions=w.querySelector('[data-manager-actions]');
  button(actions,'Перезапуск',()=>shutdown(true));button(actions,'Завершить работу',()=>shutdown());list.__biosDraw();return w
 }
 function adaptLines(lines,story){
  const active=modules.filter(m=>enabled(m.id));if(!active.length)return lines;
  const extra=['BIOS EXTENSIONS: '+active.length+' ACTIVE'];
  if(enabled('quickpost'))extra.push('QUICKPOST 2.0 ........ FAST POST ENABLED');
  if(enabled('diagnostics'))extra.push('POST MONITOR 1.2 ..... CMOS CHECK OK','VIRTUAL RAM .......... 65536K OK','RSD ARCHIVE .......... '+(story?.reconstructed?'RECOVERED':'SCAN REQUIRED'));
  if(enabled('amber'))extra.push('AMBER CRT 1.0 ........ DISPLAY PROFILE OK');
  if(enabled('modem'))extra.push('MODEM POST 1.1 ....... COM3: 56K V.90','DIAL-UP .............. READY / OFFLINE');
  const out=lines.slice();out.splice(Math.min(4,out.length),0,...extra);return out
 }
 function applyPost(post){if(enabled('amber'))post.classList.add('bios14-amber')}
 window.winrorBios14={renderSite,openPackage,openManager,adaptLines,applyPost,interval:()=>enabled('quickpost')?100:220};
 catalog20.push(['bioslab','BIOS Lab','Расширения и обновления виртуального ARCHIVE BIOS',modules.map(pack)]);
 const originalItem=item20;item20=function(a){if(a?.[1]==='bios14')return openPackage(a[2]);return originalItem(a)};
 window.addEventListener('winror-download-change',refreshViews);
})();
