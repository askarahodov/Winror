(()=>{
 'use strict';
 const {letters,diaries,archives}=window.winrorPersonal17Data;
 const key='winrorPersonal17';let progress={read:[],unlocked:[],extracted:{}};
 try{const parsed=JSON.parse(localStorage.getItem(key)||'{}');if(Array.isArray(parsed.read))progress.read=parsed.read;if(Array.isArray(parsed.unlocked))progress.unlocked=parsed.unlocked;if(parsed.extracted&&typeof parsed.extracted==='object')progress.extracted=parsed.extracted}catch(e){}
 const saveProgress=()=>{try{winrorPersistentStorage.setItem(key,JSON.stringify(progress));return true}catch(e){return false}};
 const hasRead=id=>progress.read.includes(id);
 function read(id){if(!hasRead(id)){progress.read.push(id);saveProgress()}}
 function el(tag,txt='',cls=''){let e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
 function button(parent,label,fn,cls=''){let b=el('button',label,cls);b.type='button';b.onclick=fn;parent.append(b);return b}
 function screen(path,back){const w=win('Личные документы — Winror','<div class="pers17"></div>'),p=w.querySelector('.pers17');const bar=el('div','','pers17-bar');if(back)button(bar,'◀ Назад',back);button(bar,'🏠 Личное',open);button(bar,'📁 Документы',()=>openFile('docs'));p.append(bar,el('div','C:\\DOCUMENTS\\Личное'+(path?'\\'+path:''),'pers17-path'));return p}
 function row(p,icon,name,detail,fn,unread=false){const b=button(p,'',fn,'pers17-row');const glyph=el('span','','pers17-icon');if(window.winrorIcons19){const key=name==='Дневник'?'journal':name==='Письма'?'mail':name==='Архивы'?'zip':icon==='✉'?'mail':icon==='▣'?'zip':'file';glyph.innerHTML=window.winrorIcons19.icon(key)}else glyph.textContent=icon;b.append(glyph);let t=el('span','','pers17-rowtext');t.append(el('strong',name),el('small',detail));b.append(t);if(unread)b.append(el('span','●','pers17-unread'));return b}
 function heading(p,title,description){p.append(el('h3',title));if(description)p.append(el('p',description,'pers17-description'))}
 function searchList(p,items,render,words){const search=el('input');search.type='search';search.placeholder='Поиск по названию или тексту';search.setAttribute('aria-label','Поиск файлов');search.className='pers17-search';p.append(search);const list=el('div','','pers17-list'),count=el('div','','pers17-status');p.append(list,count);const draw=()=>{let q=search.value.trim().toLocaleLowerCase('ru');let found=items.filter(x=>words(x).toLocaleLowerCase('ru').includes(q));list.replaceChildren();found.forEach(x=>render(list,x));count.textContent=found.length+' из '+items.length+' объектов';if(!found.length)list.append(el('p','Ничего не найдено.'))};search.oninput=draw;draw()}
 function open(){const p=screen('',null);heading(p,'Личное','Файлы владельца профиля RSD');const folders=el('div','','pers17-grid');p.append(folders);
  row(folders,'✉','Письма',letters.length+' писем · '+letters.filter(x=>!hasRead(x[0])).length+' непрочитанных',showLetters);
  row(folders,'▤','Дневник',diaries.length+' новых записей',showDiaries);
  row(folders,'▣','Архивы',archives.length+' ZIP / ARC архивов',showArchives);
  p.append(el('h4','Исходные файлы'));const list=el('div','','pers17-list');p.append(list);
  for(const [id,name,detail] of [['day1','DAY_01.TXT','Дневник · день 1'],['day2','DAY_02.TXT','Дневник · день 2'],['day3','DAY_03.TXT','Дневник · день 3'],['hidden','MEMORY.ARC','Исходный архив памяти']])row(list,id==='hidden'?'▣':'▤',name,detail,()=>openFile(id));
  p.append(el('div',letters.length+' писем · '+(diaries.length+3)+' записей дневника · '+(archives.length+1)+' архивов','pers17-status'));return p
 }
 function showLetters(){const p=screen('Письма',open);heading(p,'Письма','Входящие, отправленные и черновики');searchList(p,letters,(list,x)=>row(list,'✉',x[4],x[2]+' → '+x[3]+' · '+x[1],()=>showLetter(x),!hasRead(x[0])),x=>x.join(' '));return p}
 function showLetter(x){read(x[0]);const p=screen('Письма\\'+x[0]+'.EML',showLetters);heading(p,x[4]);const meta=el('div','','pers17-meta');for(const line of ['От: '+x[2],'Кому: '+x[3],'Дата: '+x[1]])meta.append(el('div',line));p.append(meta,el('article',x[5],'pers17-paper'));return p}
 function showDiaries(){const p=screen('Дневник',open);heading(p,'Дневник','Продолжение личных записей');searchList(p,diaries,(list,x)=>row(list,'▤',x[0],x[1],()=>showDiary(x),!hasRead(x[0])),x=>x.join(' '));return p}
 function showDiary(x){read(x[0]);const p=screen('Дневник\\'+x[0],showDiaries);heading(p,x[0],x[1]);p.append(el('article',x[2],'pers17-paper'));return p}
 function isUnlocked(a){return !a.pass||progress.unlocked.includes(a.name)}
 function showArchives(){const p=screen('Архивы',open);heading(p,'Архивы ZIP-10','Защищённые архивы открываются по подсказкам из писем.');searchList(p,archives,(list,a)=>row(list,'▣',a.name,a.date+' · '+a.files.length+' файла'+(a.pass?' · '+(isUnlocked(a)?'разблокирован':'пароль'):' · без пароля'),()=>showArchive(a)),a=>a.name+' '+a.date+' '+(a.pass?'защищённый':'открытый'));return p}
 function extractedFolder(a){const api=window.fs98api,id=progress.extracted[a.name];return api?.findArchive(a.name,id)}
 function rememberExtraction(a,folder){const had=Object.hasOwn(progress.extracted,a.name),old=progress.extracted[a.name];progress.extracted[a.name]=folder.id;if(!saveProgress()){if(had)progress.extracted[a.name]=old;else delete progress.extracted[a.name]}}
 function extract(a){const api=window.fs98api;if(!api||!isUnlocked(a))return null;const existing=extractedFolder(a);if(existing){if(progress.extracted[a.name]!==existing.id){rememberExtraction(a,existing)}return existing;}const folder=api.extractBatch(a.name.replace(/\.(ZIP|ARC)$/i,''),'D:',a.files,a.name);if(!folder)throw Error('Archive extraction failed');rememberExtraction(a,folder);return folder}
 function showArchive(a){const p=screen('Архивы\\'+a.name,showArchives);heading(p,a.name,'ZIP-10 / '+a.date+' · '+a.files.length+' файла');
  if(!isUnlocked(a)){p.append(el('p','Архив защищён паролем.'));let input=el('input');input.type='password';input.maxLength=32;input.placeholder='Пароль';input.setAttribute('aria-label','Пароль архива');p.append(input);let status=el('p','','pers17-error');const submit=()=>{if(input.value.trim().toUpperCase()===a.pass){if(!progress.unlocked.includes(a.name))progress.unlocked.push(a.name);saveProgress();showArchive(a)}else status.textContent='Пароль неверный. Архив не открыт.'};button(p,'Открыть архив',submit);input.onkeydown=e=>{if(e.key==='Enter')submit()};p.append(status,el('p','Подсказка: '+a.hint,'pers17-description'));return p}
  const list=el('div','','pers17-list');p.append(list);for(const f of a.files)row(list,'▤',f[0],'Документ внутри архива',()=>showArchiveFile(a,f),!hasRead(a.name+'/'+f[0]));
  const actions=el('div','','pers17-bar'),status=el('p','','pers17-status');p.append(actions,status);let folder=extractedFolder(a);
  const update=()=>{actions.replaceChildren();button(actions,folder?'Распаковано ✓':'Распаковать на D:',()=>{try{folder=extract(a);update()}catch(e){status.textContent='Не удалось распаковать архив.'}}).disabled=!!folder;if(folder){button(actions,'Открыть папку D:',()=>window.fs98api.explorer(folder.id,folder.name));status.textContent='D:\\'+folder.name+' · '+a.files.length+' файла'}else status.textContent='Распаковка создаёт файлы на виртуальном диске Winror.';if(a.route)button(actions,a.action,()=>window.winrorStory16.challenge(a.route))};update();return p
 }
 function showArchiveFile(a,f){if(!isUnlocked(a))return showArchive(a);const [name,body]=f;read(a.name+'/'+name);const q=screen('Архивы\\'+a.name+'\\'+name,()=>showArchive(a));heading(q,name);q.append(el('article',body,'pers17-paper'));return q}
 window.winrorPersonal17={open,showLetters,showLetter,showDiaries,showDiary,showArchives,showArchive,showArchiveFile,extract,isUnlocked};
})();
