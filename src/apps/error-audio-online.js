
(()=> {
 const ERROR_MP3='@@WINROR_ASSET_error-sound@@';
 const err=new Audio(ERROR_MP3); err.volume=.55;
 window.winrorErrorSound=()=>{try{err.currentTime=0;err.play().catch(()=>{})}catch(e){}};
 // Error sounds for explicit app/system failures; no interception of browser errors.
 const originalAlert=window.alert;
 window.winrorAlert=(msg)=>{window.winrorErrorSound();originalAlert(msg)};
 const oldOpen=window.openFile;
 function appIcon(id,label,glyph){let d=document.createElement('div');d.className='ico';d.innerHTML='<b>'+glyph+'</b>'+label;d.onclick=()=>openOnline(id);desk.append(d)}
 function winOnline(title,body){let w=win(title,body);let c=w.querySelector('.content');c.classList.add('online98');return {w,c}}
 function openOnline(id){
   if(id==='yt98')return youtube();
   if(id==='forum98')return forum();
 }
 function youtube(){if(!window.winrorNet?.require("YouTube 98"))return;
  let {w,c}=winOnline('YouTube 98 — видеоканал','<div class="toolbar"><b style="font-size:18px;color:#b00">▶ YouTube 98</b><span style="flex:1"></span><input id="ytq" placeholder="Поиск видео..." style="width:220px"><button id="ytsearch">Найти</button></div><div class="panel"><div class="notice">Видеопоиск открывает реальные результаты YouTube. Воспроизведение доступно через официальный сайт или встраиваемый плеер, если автор разрешил встраивание.</div><div id="ytplayer" style="background:#111;color:#fff;min-height:210px;display:grid;place-items:center">Выберите видео из результатов поиска</div><div class="ytgrid" id="ytresults"></div></div>');
  const q=c.querySelector('#ytq'),results=c.querySelector('#ytresults'),player=c.querySelector('#ytplayer');
  function search(){if(!window.winrorNet?.require('YouTube 98'))return;let term=q.value.trim();if(!term)return;results.innerHTML='';let link=document.createElement('a');link.href='https://www.youtube.com/results?search_query='+encodeURIComponent(term);link.target='_blank';link.rel='noopener';link.textContent='Открыть реальные результаты поиска YouTube ↗';link.style.display='block';link.style.margin='8px';results.append(link);
   // No fabricated videos: show a direct official search entry.
   let card=document.createElement('div');card.className='ytcard';card.innerHTML='<div class="ytthumb">▶</div><b>Результаты: '+term.replace(/[<>&"]/g,'')+'</b><p>Открыть поиск на YouTube</p>';card.onclick=()=>window.open(link.href,'_blank','noopener');results.append(card);
  }
  c.querySelector('#ytsearch').onclick=search;q.addEventListener('keydown',e=>{if(e.key==='Enter')search()});
  return w;
 }
 async function api(path,opts={}){window.winrorNet.assertOnline();if(location.protocol==='file:')throw Error('Откройте онлайн-версию Winror для подключения');let r=await window.winrorNet.fetch('/api'+path,{credentials:'same-origin',headers:{'Content-Type':'application/json',...(opts.headers||{})},...opts});let d=await r.json().catch(()=>({error:'Некорректный ответ сервера'}));if(!r.ok)throw Error(d.error||('HTTP '+r.status));return d}
 function forum(){if(!window.winrorNet?.require("ARCHIVE Forum"))return;
  let {w,c}=winOnline('ARCHIVE Forum — настоящий онлайн-форум','<div class="toolbar"><b style="font-size:18px">ARCHIVE Forum</b><span style="flex:1"></span><span id="authstate">Проверка подключения…</span></div><div class="panel"><div id="authbox"></div><div id="compose" style="display:none"><h3>Новая тема</h3><input id="ftitle" placeholder="Заголовок темы"><textarea id="fbody" rows="3" placeholder="Текст сообщения"></textarea><button id="fsubmit">Опубликовать</button></div><div id="forumstatus" class="notice">Подключение к серверу…</div><div id="threads"></div></div>');
  const auth=c.querySelector('#authbox'),state=c.querySelector('#authstate'),status=c.querySelector('#forumstatus'),threads=c.querySelector('#threads'),compose=c.querySelector('#compose');
  let me=null;
  function authUI(){auth.innerHTML=me?'<b>Вы вошли как '+esc(me.username)+'</b> <button id="logout">Выйти</button>':'<h3>Вход или регистрация</h3><input id="username" placeholder="Никнейм (3–24 символа)"><input id="password" type="password" placeholder="Пароль"><button id="login">Войти</button> <button id="register">Регистрация</button>';compose.style.display=me?'block':'none';
   if(me)c.querySelector('#logout').onclick=async()=>{try{await api('/logout',{method:'POST',body:'{}'});me=null;authUI();load()}catch(e){fail(e)}};
   else {for(let id of ['login','register'])c.querySelector('#'+id).onclick=async()=>{try{let username=c.querySelector('#username').value,password=c.querySelector('#password').value;let d=await api('/'+id,{method:'POST',body:JSON.stringify({username,password})});me=d.user;authUI();load()}catch(e){fail(e)}}}
  }
  function esc(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function fail(e){status.textContent=e.message;window.winrorErrorSound()}
  async function load(){try{let d=await api('/threads');state.textContent='● Онлайн-сервер подключён';status.textContent=d.threads.length+' тем';threads.innerHTML='';for(let t of d.threads){let el=document.createElement('article');el.className='post';el.innerHTML='<b>'+esc(t.title)+'</b><br><small>Автор: '+esc(t.username)+' · '+new Date(t.created_at).toLocaleString('ru-RU')+'</small><p>'+esc(t.body).replace(/\n/g,'<br>')+'</p><div data-replies></div><div><input placeholder="Ответить…" data-reply><button data-send>Ответить</button></div>';let rep=el.querySelector('[data-replies]');for(let x of t.replies||[]){let p=document.createElement('p');p.innerHTML='<small>'+esc(x.username)+' · '+new Date(x.created_at).toLocaleString('ru-RU')+'</small><br>'+esc(x.body);rep.append(p)}el.querySelector('[data-send]').onclick=async()=>{if(!me){fail(Error('Для ответа войдите на форум'));return}let body=el.querySelector('[data-reply]').value.trim();if(!body)return;try{await api('/threads/'+t.id+'/replies',{method:'POST',body:JSON.stringify({body})});load()}catch(e){fail(e)}};threads.append(el)}}catch(e){state.textContent='○ Сервер недоступен';status.textContent='Форум требует запущенный сервер. '+e.message;threads.innerHTML='<p>Нет демонстрационных пользователей или сообщений. Здесь отображаются только реальные публикации участников.</p>'}}
  c.querySelector('#fsubmit').onclick=async()=>{let title=c.querySelector('#ftitle').value.trim(),body=c.querySelector('#fbody').value.trim();if(!title||!body)return;try{await api('/threads',{method:'POST',body:JSON.stringify({title,body})});c.querySelector('#ftitle').value='';c.querySelector('#fbody').value='';load()}catch(e){fail(e)}};
  authUI();api('/me').then(d=>{me=d.user;authUI();load()}).catch(load);return w;
 }
 /* Official YouTube search remains available from Start. */
 appIcon('forum98','ARCHIVE Forum','💬');
 // Preserve existing apps and add forum/video launchers to Start menu.
 let y=document.createElement('button');y.textContent='▶ YouTube — поиск';y.onclick=()=>{menu.style.display='none';youtube()};menu.append(y);
 let f=document.createElement('button');f.textContent='💬 ARCHIVE Forum';f.onclick=()=>{menu.style.display='none';forum()};menu.append(f);
})();
