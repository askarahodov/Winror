(()=>{
 'use strict';
 const norm=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
 const clean=s=>String(s??'').replace(/^[^\p{L}\p{N}]+/u,'').trim();
 const section={app:'Приложения',doc:'Документы',mail:'Письма',arc:'Архивы',folder:'Папки'};
 const personalPath='C:\\DOCUMENTS\\Личное';
 function index(){
  const rows=[],ids=new Set();
  function add(id,kind,name,path,details,open){if(ids.has(id)||!name||typeof open!=='function')return;ids.add(id);rows.push({id,kind,name,path,details:details||'',open})}
  // Use real app launchers, including custom desktop shortcuts. Do not index power actions.
  const launchers=[...document.querySelectorAll('#menu button:not([data-wr-search])'),...document.querySelectorAll('#desk .ico')];
  for(const node of launchers){
   if(node.disabled||node.closest('.startfoot')||typeof node.onclick!=='function')continue;
   const name=clean(node.textContent);if(!name||/^(перезапуск|перезагрузка|выключить|завершение работы|поиск)$/i.test(name.replace(/[.…]+$/g,'')))continue;
   const custom=typeof node.dataset.custom10==='string';const key='launcher:'+norm(name);let kind=custom&&/\.txt$/i.test(name)?'doc':custom&&/\.(zip|arc)$/i.test(name)?'arc':'app';
   add(key,kind,name,custom?'Рабочий стол':'Пуск / Рабочий стол','',()=>{document.getElementById('menu').style.display='none';node.click()});
  }
  for(const [id,kind,name,path,details] of [
   ['docs','folder','Документы','C:\\DOCUMENTS','DOCUMENTS'],['personal','folder','Личное',personalPath,'Личные документы'],['readme','doc','README.TXT','Рабочий стол','Инструкция оператора'],['note','doc','SHIFT.TXT','C:\\DOCUMENTS','Журнал смены'],['mail','mail','LETTER.TXT','C:\\DOCUMENTS','Письмо'],['log','doc','LOG_17.DAT','C:\\DOCUMENTS','Журнал восстановления'],['day1','doc','DAY_01.TXT',personalPath,'Дневник'],['day2','doc','DAY_02.TXT',personalPath,'Дневник'],['day3','doc','DAY_03.TXT',personalPath,'Дневник'],['hidden','arc','MEMORY.ARC',personalPath,'Архив памяти'],['archive','arc','ARCHIVE','Рабочий стол','Защищённый системный архив'],['systemfiles','folder','WINROR','C:\\WINROR','Системные файлы'],['pictures','folder','Мои рисунки','C:','Изображения']
  ]){add('story:'+id,kind,name,path,details,()=>openFile(id))}
  const d=window.winrorPersonal17Data,p=window.winrorPersonal17;
  if(d&&p){
   for(const [id,name,open] of [['letters','Письма',p.showLetters],['diary','Дневник',p.showDiaries],['archives','Архивы',p.showArchives]])add('personal:'+id,'folder',name,personalPath,'',open);
   for(const x of d.letters)add('letter:'+x[0],'mail',x[4],personalPath+'\\Письма\\'+x[0]+'.EML',[x[1],x[2],x[3],x[5]].join(' '),()=>p.showLetter(x));
   for(const x of d.diaries)add('diary:'+x[0],'doc',x[0],personalPath+'\\Дневник',x[1]+' '+x[2],()=>p.showDiary(x));
   for(const a of d.archives){const path=personalPath+'\\Архивы';add('arc:'+a.name,'arc',a.name,path,a.date+' ZIP-10 '+(p.isUnlocked(a)?'открытый':'защищённый архив'),()=>p.showArchive(a));
    // Never reveal locked files in results. Their archive still appears and requests a password.
    if(p.isUnlocked(a))for(const f of a.files)add('arcfile:'+a.name+'/'+f[0],'doc',f[0],path+'\\'+a.name,f[1],()=>p.showArchiveFile(a,f));
   }
  }
  const api=window.fs98api;
  if(api){const visited=new Set();function walk(dir,path){if(visited.has(dir)||dir==='Корзина')return;visited.add(dir);for(const f of api.list(dir)){if(!f||!f.id)continue;const kind=f.folder?'folder':/\.(zip|arc|rar)$/i.test(f.name)?'arc':/\.(eml|msg)$/i.test(f.name)?'mail':f.item?.[1]==='game'||f.app?'app':'doc';add('fs:'+f.id,kind,f.name,path,f.folder?'Папка':f.text||'',()=>api.launch(f));if(f.folder)walk(f.id,path+'\\'+f.name)}}
   for(const root of api.roots)if(root!=='Корзина'){add('root:'+root,'folder',root,root,'Виртуальный диск / папка',()=>api.explorer(root));walk(root,root)}
  }
  return rows;
 }
 function find(query,kind='all',rows=index()){
  const q=norm(query);if(!q)return [];
  const words=q.split(/\s+/).filter(Boolean);
  return rows.filter(x=>kind==='all'||x.kind===kind).map(x=>{
   const n=norm(x.name),p=norm(x.path),b=norm(x.details),hay=[n,p,b,norm(section[x.kind])].join(' ');
   if(!words.every(w=>hay.includes(w)))return null;
   const score=(n===q?100:n.startsWith(q)?65:n.includes(q)?45:0)+words.reduce((v,w)=>v+(n.includes(w)?18:p.includes(w)?6:1),0);
   return {row:x,score};
  }).filter(Boolean).sort((a,b)=>b.score-a.score||a.row.name.localeCompare(b.row.name,'ru')).map(x=>x.row);
 }
 const node=(tag,text='',cls='')=>{let e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
 function open(initial=''){
  const menu=document.getElementById('menu');menu.style.display='none';
  const w=win('Поиск — Winror','<div class="wrsearch18"><div class="wrsearch-controls"><input data-q type="search" placeholder="Название или часть текста" aria-label="Поисковый запрос"><button data-go>Найти</button></div><div class="wrsearch-filter"><label>Тип: <select data-kind aria-label="Тип объекта"><option value="all">Все объекты</option><option value="app">Приложения</option><option value="doc">Документы</option><option value="mail">Письма</option><option value="arc">Архивы</option><option value="folder">Папки</option></select></label></div><div data-count role="status" class="wrsearch-status"></div><div data-results class="wrsearch-results"></div></div>');
  const q=w.querySelector('[data-q]'),kind=w.querySelector('[data-kind]'),count=w.querySelector('[data-count]'),results=w.querySelector('[data-results]');q.value=initial;
  function render(){results.replaceChildren();if(!q.value.trim()){count.textContent='Введите название файла, письма или приложения.';return}const matches=find(q.value,kind.value);count.textContent='Найдено: '+matches.length+(matches.length>150?' (первые 150)':'');if(!matches.length){results.append(node('p','Ничего не найдено. Попробуйте другое слово.'));return}for(const r of matches.slice(0,150)){const b=node('button','','wrsearch-row');b.type='button';const glyph=node('span','','wrsearch-icon');if(window.winrorIcons19){glyph.innerHTML=window.winrorIcons19.icon(r.kind==='app'?(window.winrorIcons19.keyFor(r.name)||'computer'):({doc:'file',mail:'mail',arc:'zip',folder:'folder'})[r.kind]||'file')}else glyph.textContent=({app:'◈',doc:'▤',mail:'✉',arc:'▣',folder:'▰'})[r.kind]||'▤';b.append(glyph);const t=node('span','','wrsearch-desc');t.append(node('strong',r.name),node('small',section[r.kind]+' · '+r.path));b.append(t);b.onclick=()=>r.open();results.append(b)}}
  q.oninput=render;kind.onchange=render;w.querySelector('[data-go]').onclick=render;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();render()}else if(e.key==='ArrowDown'){let first=results.querySelector('button');if(first){e.preventDefault();first.focus()}}};render();q.focus();return w;
 }
 window.winrorSearch18={open,index,find};
 const menu=document.getElementById('menu'),b=node('button','🔎 Поиск файлов и приложений','wrsearch-start');b.dataset.wrSearch='1';b.type='button';b.onclick=()=>open();const head=menu.querySelector('.starthead');if(head)head.after(b);else menu.prepend(b);
 // The virtual OS search shortcut stays unavailable during BIOS and system endings.
 document.addEventListener('keydown',e=>{if(e.key!=='F3'||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;for(const id of ['post','power24','systemOverlay','gate','scare']){const el=document.getElementById(id);if(el&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden')return}e.preventDefault();open()});
})();
