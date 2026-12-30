(()=>{
 'use strict';
 if(window.__winrorSupportCenterInstalled)return;
 window.__winrorSupportCenterInstalled=true;

 const desk=document.getElementById('desk'),menu=document.getElementById('menu');
 if(!desk||!menu)return;

 const key='support-center';
  const hidden10=load21('winrorHidden10',[]),icons10=load21('winrorIcons10',{});

 function buildPanel(){
  return '<div class="support-panel" id="support-center">'+
   '<div class="support-header"><h2>Центр поддержки Winror</h2></div>'+
   '<div class="support-faq">'+
   '<h3>Часто задаваемые вопросы</h3>'+
   '<details><summary>Как открыть приложение?</summary><p>Нажмите ярлык на рабочем столе или выберите приложение в меню \u00abПуск\u00bb.</p></details>'+
   '<details><summary>Где хранятся данные?</summary><p>Локально в вашем браузере (localStorage и IndexedDB). Сервер и онлайн-аккаунты не используются.</p></details>'+
   '<details><summary>Есть ли телеметрия или автоматическая отправка?</summary><p>Нет. Обращение готовит только черновик GitHub Issue и открывает его по вашему явному действию.</p></details>'+
   '</div>'+
   '<div class="support-form">'+
   '<h3>Написать в поддержку</h3>'+
   '<form id="support-center-form" novalidate>'+
   '<label>Тема <input name="title" required maxlength="200"></label>'+
   '<label>Описание <textarea name="body" required maxlength="4000"></textarea></label>'+
   '<button type="submit">Открыть черновик в GitHub Issues</button>'+
   '<button type="button" id="support-center-cancel">Отмена</button>'+
   '<p id="support-center-status" aria-live="polite"></p>'+
   '</form>'+
   '</div>'+
   '</div>';
 }

  function openSupport(){
   menu.style.display='none';
   if(typeof win!=='function'){alert('Окно недоступно: функция win() не найдена.');return;}
  const w=win('Центр поддержки',buildPanel(),'support-center');
  const form=w&&w.querySelector('#support-center-form');
  if(!form)return;
  form.addEventListener('submit',(event)=>{
   event.preventDefault();
   const data=new FormData(form);
   const title=String(data.get('title')||'').trim();
   const body=String(data.get('body')||'').trim();
   if(!title||!body)return;
   const url='https://github.com/askarahodov/Winror/issues/new?'+new URLSearchParams({title:'[Support Center] '+title,body:'\n'+body+'\n'}).toString();
   let opened=false,openedWindow=null;
   try{openedWindow=window.open(url,'_blank')}catch(error){openedWindow=null}
   if(openedWindow){try{openedWindow.opener=null}catch(error){}opened=true}
   const status=w.querySelector('#support-center-status');
   if(status){
    if(opened){
     status.textContent='Черновик открыт в новом окне браузера. Отправьте Issue вручную.';
     form.reset();
    }else{
     status.textContent='Не удалось открыть окно браузера. ';
     const link=document.createElement('a');
     link.href=url;link.target='_blank';link.rel='noopener';link.textContent='Открыть черновик в GitHub';
     status.appendChild(link);
    }
   }
  });
  w.querySelector('#support-center-cancel').addEventListener('click',()=>{w.style.display='none'});
 }

 const deskIcon=document.createElement('div');
 deskIcon.className='ico';
 deskIcon.dataset.custom10=key;
 deskIcon.role='button';
 deskIcon.tabIndex=0;
 deskIcon.setAttribute('aria-label','Центр поддержки');
 deskIcon.innerHTML='<b>'+((typeof appIcon==='function'?appIcon('mail'):'')||'&#9993;')+'</b>Центр поддержки';
 if(icons10[key])changeIcon10(deskIcon,icons10[key]);
 deskIcon.onclick=openSupport;
  deskIcon.addEventListener('keydown',(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openSupport();}});
  if(!hidden10.includes(key))desk.append(deskIcon);

 const menuBtn=document.createElement('button');
 menuBtn.type='button';
 menuBtn.setAttribute('aria-label','Центр поддержки');
 menuBtn.textContent='Центр поддержки';
 menuBtn.onclick=openSupport;
 menuBtn.addEventListener('keydown',(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openSupport();}});
 menu.append(menuBtn);
})();
