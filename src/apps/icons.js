(()=>{
 'use strict';
 const assets={"browser":"@@WINROR_ASSET_browser-icon@@","media":"@@WINROR_ASSET_media-icon@@"};
 const K='#263043', W='#fff9e8', G='#b7c3ca', D='#73838d', B='#265aa7', L='#6cc7e8', Y='#ffd474', O='#b66f30', R='#d64e4a', P='#7654a5', T='#39a28b';
 const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
 const path=(d,fill=K)=>`<path d="${d}" fill="${fill}"/>`;
 const outline=(x,y,w,h,color=G)=>rect(x,y,w,h,K)+rect(x+1,y+1,w-2,h-2,color)+rect(x+1,y+1,w-2,1,W)+rect(x+w-2,y+2,1,h-3,D)+rect(x+2,y+h-2,w-3,1,D);
 const folder=path('M2 7h12l3 3h12v19H2z')+path('M3 8h10l3 3h12v16H3z',Y)+path('M3 12h26l-3 15H2z',O)+path('M4 13h24l-3 13H3z','#ffe09a')+rect(4,13,23,1,W)+rect(4,25,21,1,'#d7a24b');
 const page=path('M7 2h13l6 6v22H7z')+path('M8 3h11v7h6v19H8z',W)+path('M20 4l4 4h-4z',G)+rect(10,12,11,1,B)+rect(10,16,13,1,D)+rect(10,20,13,1,D)+rect(10,24,8,1,D)+rect(9,28,15,1,G);
 const monitor=outline(3,3,26,21,G)+rect(6,6,20,14,K)+rect(7,7,18,12,'#275e85')+rect(7,7,18,2,L)+rect(8,10,9,1,'#89e0e8')+rect(9,13,6,1,'#65b4ce')+rect(26,21,2,1,T)+path('M12 24h8v3h5v3H7v-3h5z')+rect(13,24,6,3,D)+rect(8,27,16,2,G);
 const disk=outline(3,10,26,19,G)+path('M3 10l5-6h16l5 6z',K)+path('M5 10l5-4h12l5 4z','#e4edf0')+rect(6,15,20,5,D)+rect(7,15,18,1,W)+rect(7,18,18,1,K)+rect(7,23,10,2,'#303a43')+rect(23,23,3,2,'#69cc7d');
 const lock=path('M10 15V8l3-4h8l3 4v7h3v14H5V15z')+rect(13,8,8,7,'#8e9ba8')+rect(15,9,4,6,'#233348')+rect(6,16,20,12,O)+rect(7,17,18,9,Y)+rect(7,17,17,1,W)+rect(14,20,4,3,K)+rect(15,23,2,3,K);
 const glass=path('M5 3h13l5 5v10l-3 3-4 3H8l-5-5V8z')+path('M7 5h10l4 4v8l-4 4H9l-4-4V9z',L)+path('M9 7h8v2H9v2H7V9z',W)+path('M20 19l11 9-3 3-11-9z')+path('M22 21l8 7-2 2-8-8z',R);
 const arts={
 computer:monitor,
 file:page,
 notepad:page+rect(5,3,3,27,B)+rect(5,4,1,25,L)+[6,11,16,21,26].map(y=>rect(4,y,5,1,K)).join(''),
 folder,
 trash:path('M6 9h20l-3 21H9z')+path('M8 11h16l-3 17H11z',G)+rect(9,12,3,14,W)+rect(15,12,2,15,D)+rect(20,12,2,14,D)+outline(4,6,24,5,G)+outline(12,2,8,5,D),
 recovery:disk+path('M13 21l5 2 11-11 2 3-11 12-4 1z',K)+path('M17 23l11-10 1 1-10 12z',Y),
 archive:lock,
 disk,
 zip:folder+rect(16,12,6,15,O)+rect(17,12,4,15,'#f2b74e')+[13,16,19,22].map(y=>rect(17,y,3,1,K)).join('')+outline(16,24,6,5,D),
 mail:page+outline(3,12,26,17,Y)+path('M4 13l12 10 12-10v2L16 25 4 15z',O)+path('M4 27l9-8 1 1-9 8z',D)+path('M28 27l-9-8-1 1 9 8z',D),
 messenger:path('M2 3h21v15h-9l-7 6v-6H2z')+path('M3 4h19v13h-9l-5 4v-4H3z',L)+rect(5,7,12,1,B)+rect(5,10,9,1,B)+path('M14 13h16v13h-4l-1 5-6-5h-5z')+path('M15 14h14v11h-4v3l-5-3h-5z',Y)+rect(17,17,10,1,O)+rect(17,20,7,1,O),
 capture: outline(2,7,22,22,B)+rect(4,9,18,18,'#8daed0')+rect(6,11,14,13,K)+rect(7,12,12,11,'#406d89')+rect(8,13,9,2,L)+path('M24 13l6-4v17l-6-4z',K)+path('M25 14l4-3v13l-4-3z',D)+rect(5,5,8,3,K)+rect(6,6,6,1,R)+rect(18,9,3,3,R),
 video:outline(2,6,28,23,P)+rect(5,10,22,15,'#223b62')+rect(5,10,22,1,L)+path('M13 12h2v2h3v2h3v3h-3v2h-3v2h-2z',Y)+[6,12,18,24].map(x=>rect(x,7,3,2,W)+rect(x,26,3,2,W)).join(''),
 games:path('M4 10h24l3 14-4 5-9-6h-5l-8 6-4-5z',K)+path('M5 11h22l3 12-3 4-9-6h-5l-8 6-3-4z',G)+rect(6,14,8,3,K)+rect(9,11+0,3,10,K)+rect(22,14,3,3,R)+rect(25,18,3,3,B)+rect(18,17,3,3,T),
 paint:path('M7 4h17l6 6v11l-5 6H5l-3-6V10z')+path('M8 5h15l6 6v9l-5 6H6l-3-6V11z',W)+rect(7,10,5,5,R)+rect(14,8,5,5,Y)+rect(21,12,5,5,B)+rect(7,19,5,5,T)+rect(15,18,4,5,P)+path('M21 27l8-21 2 1-7 21z')+path('M24 23l5-15 1 1-5 15z',O),
 calc:outline(6,2,21,28,G)+rect(9,5,15,7,K)+rect(10,6,13,5,'#8bb899')+rect(18,7,4,3,'#304b44')+[14,19,24].map(y=>[9,15,21].map(x=>rect(x,y,4,3,x===21?B:W)+rect(x,y+3,4,1,D)).join('')).join(''),
 panel:outline(2,4,28,25,D)+rect(5,7,22,19,'#e1e9ed')+[8,15,22].map((x,i)=>rect(x,9,2,14,D)+outline(x-2,[12,18,11][i],6,5,i===1?Y:L)).join(''),
 bluetooth:path('M12 2h8l7 7v14l-7 7h-8l-7-7V9z')+path('M13 3h6l7 7v12l-7 7h-6l-7-7V10z',B)+rect(15,6,2,20,L)+path('M17 6l7 7-5 3 5 4-7 6v-3l4-3-5-4 5-4-4-3zm-9 3l7 6-7 7v-3l4-4-4-3z',W),
 download:folder+path('M14 2h8v12h5l-9 9-9-9h5z')+path('M15 3h6v12h4l-7 7-7-7h4z',B)+rect(16,4,4,9,L),
 forum:outline(3,4,26,24,B)+rect(6,7,20,18,'#e3edf3')+[9,15,21].map((y,i)=>rect(8,y,4,3,[T,P,O][i])+rect(14,y,10,1,D)+rect(14,y+2,7,1,G)).join(''),
 account:outline(4,5,24,24,B)+rect(6,7,20,20,'#e5e9d8')+path('M10 10h7v7h-7z',K)+rect(11,10,5,6,Y)+path('M7 25v-5l3-3h7l4 4v4z',B)+rect(19,11,5,2,D)+rect(20,15,4,1,D),
 modem:outline(2,11,28,15,G)+path('M3 11l4-5h18l4 5z')+path('M6 11l3-4h14l4 4z',D)+rect(5,16,22,5,'#33465a')+[7,12,17,22].map((x,i)=>rect(x,17,3,3,[T,Y,T,R][i])).join('')+rect(6,24,3,2,K)+rect(24,24,3,2,K),
 search:glass,
 cmd:outline(2,4,28,24,D)+rect(5,7,22,17,'#11252b')+rect(6,8,20,2,'#304c56')+path('M8 12h2v2h2v2h-2v2H8v-2h1v-1H8z','#80e6a3')+rect(14,18,8,2,'#80e6a3'),
 shield:path('M16 2l12 5v11l-4 7-8 5-8-5-4-7V7z')+path('M16 4l10 4v10l-3 6-7 4-7-4-3-6V8z',B)+rect(16,5,2,20,L)+path('M9 15h3v4h3v-3h3v-3h3v4h-3v3h-3v3h-3v-4H9z',Y),
 speaker:path('M3 12h7l9-8v24l-9-8H3z')+path('M4 13h7l7-6v18l-7-6H4z',G)+path('M22 10h2v3h2v6h-2v3h-2v-3h2v-6h-2z',Y)+path('M26 6h2v4h2v12h-2v4h-2v-4h2V10h-2z',W),
 journal:page+rect(6,3,4,26,P)+[8,14,20].map(y=>rect(12,y,2,2,T)+rect(16,y,7,1,D)).join(''),
 upload:outline(3,7,26,23,G)+rect(5,9,22,19,'#e7ebef')+path('M16 0l11 11h-6v10H11V11H5z')+path('M16 2l8 8h-5v10h-6V10H8z',T),
 bios:outline(5,5,22,22,'#34584e')+rect(11,11,10,10,K)+rect(12,12,8,8,D)+[7,12,17,22].map(x=>rect(x,1,2,5,D)+rect(x,26,2,5,D)+rect(1,x,5,2,D)+rect(26,x,5,2,D)).join(''),
 pictures:outline(3,4,26,25,G)+rect(5,6,22,21,'#c7e5ef')+rect(21,9,4,4,Y)+path('M5 23l8-10 6 8 4-5 4 6v5H5z',T)+path('M10 17l3-4 4 5-4-2z',W),
 };
 let seq=0;
 function icon(key){
  const shell=body=>`<svg data-wr-icon19="${key}" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  if(key==='browser')return shell(`<image href="${assets.browser}" x="0" y="0" width="32" height="32" preserveAspectRatio="xMidYMid meet" style="image-rendering:pixelated"/>`);
  if(key==='media'){
   const id='wr19-disc-'+(++seq);
   return shell(`<svg viewBox="83 58 154 173" width="32" height="32" overflow="hidden"><defs><clipPath id="${id}"><path d="M109 65H117V70H124V76H132V82H140V98H162V96H181V103H192V109H201V116H211V125H219V137H225V150H231V175H225V188H219V198H211V207H201V214H186V222H172V226H151V222H135V215H124V207H115V197H107V183H101V166H98V143H103V126H90V104H96V100H109Z"/></clipPath></defs><image href="${assets.media}" width="322" height="320" clip-path="url(#${id})" style="image-rendering:pixelated"/></svg>`);
  }
  return shell(arts[key]||arts.file);
 }
 const previousAppIcon=appIcon;appIcon=function(id){return icon(({readme:'file',docs:'folder',personal:'folder',hidden:'archive',text10:'notepad',zip10:'zip',folder10:'folder',recovery:'recovery',disk:'disk',cmd98:'cmd',music19:'media',modem98:'modem'})[id]||id)};
 // All original document/folder buttons that use pixelIcons now share this visual pack.
 ['computer','file','folder','trash','recovery','archive'].forEach((key,i)=>{pixelIcons[i]=`<g transform="scale(1.0625)">${arts[key]}</g>`});
 const norm=s=>String(s??'').replace(/^[^\p{L}\p{N}]+/u,'').trim().toLowerCase();
 function keyFor(name){const n=norm(name);if(!n)return null;
  if(/^(мой компьютер|компьютер)/.test(n))return 'computer';if(/^(диски|диск [cd]:)/.test(n))return 'disk';if(/корзин/.test(n))return 'trash';
  if(/recovery|восстановление/.test(n))return 'recovery';if(/^(archive|архив)$/.test(n))return 'archive';if(/winrar|zip-10|архиватор/.test(n))return 'zip';
  if(/wintube|youtube|видео сообщества/.test(n))return 'video';if(/опубликовать видео/.test(n))return 'upload';if(/wincapture|screen.?capture|запись экрана/.test(n))return 'capture';
  if(/internet explorer|браузер|winnet|retromusic/.test(n))return 'browser';if(/media player|проигрыватель|моя музыка|music player/.test(n))return 'media';if(/voicebot|звук/.test(n))return 'speaker';
  if(/модем/.test(n))return 'modem';if(/bluetooth/.test(n))return 'bluetooth';if(/почта|письм/.test(n))return 'mail';if(/messenger|мессенджер/.test(n))return 'messenger';if(/форум|forum/.test(n))return 'forum';if(/my winror|учетная запись|учётная запись/.test(n))return 'account';if(/модераци|разрешени/.test(n))return 'shield';
  if(/игры|змейка|сап[её]р|snake|mines/.test(n))return 'games';if(/paint|рисован/.test(n))return 'paint';if(/мои рисунки/.test(n))return 'pictures';if(/калькулятор/.test(n))return 'calc';if(/панель управления|настройки/.test(n))return 'panel';if(/командная строка|terminal|cmd/.test(n))return 'cmd';
  if(/загрузки/.test(n))return 'download';if(/поиск/.test(n))return 'search';if(/биос|bios/.test(n))return 'bios';if(/журнал концовок|дневник/.test(n))return 'journal';if(/документы|личное|папка/.test(n))return 'folder';if(/блокнот/.test(n))return 'notepad';if(/\.txt$|\.dat$|\.log$/.test(n))return 'file';if(/\.zip$|\.arc$/.test(n))return 'zip';return null;
 }
 function choice(el){try{const id=el.dataset.custom10||el.dataset.base10,override=typeof icons10!=='undefined'&&icons10[id];if(override)return override;if(el.dataset.custom10&&typeof custom10!=='undefined'){const a=custom10.find(x=>x.key===id);if(a)return a.art}}catch(e){}return keyFor(el.textContent)}
 function decorateDesk(){for(const el of document.querySelectorAll('#desk .ico')){if(el.dataset.wrIcon19)continue;const b=el.querySelector('b'),key=choice(el);if(b&&key){b.innerHTML=appIcon(key);el.dataset.wrIcon19=key}}}
 function decorateMenu(){for(const b of document.querySelectorAll('#menu button')){if(b.closest('.startfoot')||b.dataset.wrIcon19)continue;const key=keyFor(b.textContent);if(!key)continue;const s=b.textContent.replace(/^[^\p{L}\p{N}]+/u,'').trim();b.dataset.wrIcon19=key;b.innerHTML=icon(key);const label=document.createElement('span');label.textContent=s;b.append(label)}}
 window.winrorIcons19={icon,keyFor,decorateDesk,decorateMenu};
 decorateDesk();decorateMenu();
 const desk=document.getElementById('desk'),menu=document.getElementById('menu');
 new MutationObserver(decorateDesk).observe(desk,{childList:true});
 new MutationObserver(decorateMenu).observe(menu,{childList:true,subtree:true});
})();
