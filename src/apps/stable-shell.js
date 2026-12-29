
(()=>{
 'use strict';
 const mon=document.getElementById('monitor'), desk=document.getElementById('desk'), menu=document.getElementById('menu'),bar=mon.querySelector('.bar');
 const layoutKey='winrorDesktopLayout6';let slots=load21(layoutKey,{});if(!slots||typeof slots!=='object'||Array.isArray(slots))slots={};
 const key=e=>e.dataset.custom10||e.dataset.base10||('base:'+e.textContent.trim());
 let drag=null,suppress=null,raf=0,geometry=null;
 const spacer=document.createElement('div');spacer.setAttribute('aria-hidden','true');spacer.style.cssText='position:relative;width:1px;pointer-events:none;';desk.prepend(spacer);
 // Later apps from TEST 3/4 must respect desktop hiding and icon customizations too.
 for(const el of desk.querySelectorAll('.ico')){if(!el.dataset.custom10&&!el.dataset.base10)el.dataset.base10=key(el);if(hidden10.includes(key(el)))el.remove();else if(icons10[key(el)])changeIcon10(el,icons10[key(el)]);}
 const items=()=>[...desk.querySelectorAll('.ico')].filter(e=>!e.hidden&&e.style.display!=='none');
 function metrics(){const pad=8,gap=5,w=desk.clientWidth,h=desk.clientHeight;const iw=w<620?85:103,ih=h<430?66:78;const cols=Math.max(1,Math.floor((w-pad*2+gap)/(iw+gap))),rows=Math.max(1,Math.floor((h-pad*2+gap)/(ih+gap)));return {pad,gap,iw,ih,cols,rows,per:cols*rows};}
 function coords(slot,g){const page=Math.floor(slot/g.per),inPage=slot%g.per,col=Math.floor(inPage/g.rows),row=inPage%g.rows;return [g.pad+col*(g.iw+g.gap),g.pad+(page*g.rows+row)*(g.ih+g.gap)]}
 function cell(x,y,g){const col=Math.max(0,Math.min(g.cols-1,Math.round((x-g.pad)/(g.iw+g.gap)))),row=Math.max(0,Math.round((y-g.pad)/(g.ih+g.gap)));return Math.floor(row/g.rows)*g.per+col*g.rows+row%g.rows;}
 function layout(){raf=0;geometry=metrics();const g=geometry,a=items(),used=new Set();desk.style.setProperty('--wr-icon-w',g.iw+'px');desk.style.setProperty('--wr-icon-h',g.ih+'px');const assigned=new Map();let next=0;for(const e of a){let n=slots[key(e)];if(Number.isInteger(n)&&n>=0&&n<Math.max(100,a.length+50)&&!used.has(n)){assigned.set(e,n);used.add(n);}}for(const e of a){if(!assigned.has(e)){while(used.has(next))next++;assigned.set(e,next);used.add(next++);}}for(const [e,n] of assigned){slots[key(e)]=n;e.dataset.wrSlot=n;if(!e.title)e.title=e.textContent.trim();if(drag?.el===e&&drag.moved)continue;const [x,y]=coords(n,g);e.style.left=x+'px';e.style.top=y+'px';e.style.position='absolute';}const bottom=Math.max(0,...[...assigned.values()].map(n=>coords(n,g)[1]+g.ih+g.pad));spacer.style.height=Math.max(desk.clientHeight,bottom)+'px';}
 function schedule(){if(!raf)raf=requestAnimationFrame(layout)}
 function point(e){const r=desk.getBoundingClientRect();return [(e.clientX-r.left)*desk.clientWidth/r.width+desk.scrollLeft,(e.clientY-r.top)*desk.clientHeight/r.height+desk.scrollTop]}
 desk.addEventListener('pointerdown',e=>{const el=e.target.closest('.ico');if(!el||e.button!==0||drag)return;const [x,y]=point(e);drag={el,id:e.pointerId,x,y,left:parseFloat(el.style.left)||0,top:parseFloat(el.style.top)||0,old:Number(el.dataset.wrSlot),moved:false};});
 desk.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag,[x,y]=point(e),g=geometry||metrics();if(!d.moved&&Math.hypot(x-d.x,y-d.y)<6)return;if(!d.moved){d.moved=true;d.el.classList.add('dragging');try{d.el.setPointerCapture(e.pointerId)}catch{}}d.el.style.left=Math.max(0,Math.min(desk.clientWidth-g.iw,d.left+x-d.x))+'px';d.el.style.top=Math.max(0,Math.min(desk.scrollHeight-g.ih,d.top+y-d.y))+'px';e.preventDefault();});
 function saveLayoutMove(from,to,other,old){const next={...slots};if(other!==null)next[other]=old;next[from]=to;if(!store21(layoutKey,next))return false;slots=next;return true;}
 function end(e){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(d.moved){d.el.classList.remove('dragging');if(e.type==='pointerup'){const g=geometry||metrics(),a=items(),target=cell(parseFloat(d.el.style.left),parseFloat(d.el.style.top),g);const max=Math.max(g.per-1,...a.map(el=>Number(el.dataset.wrSlot)));const n=Math.min(target,max);const other=a.find(el=>el!==d.el&&Number(el.dataset.wrSlot)===n);saveLayoutMove(key(d.el),n,other?key(other):null,d.old);suppress=d.el;setTimeout(()=>{if(suppress===d.el)suppress=null},350);}layout();}}
 window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);desk.addEventListener('click',e=>{if(suppress&&suppress.contains(e.target)){e.stopImmediatePropagation();e.preventDefault();suppress=null;}},true);
 new MutationObserver(schedule).observe(desk,{childList:true});window.addEventListener('resize',schedule);layout();
 // Group the app launchers that used to be scattered below the shutdown button.
 const foot=menu.querySelector('.startfoot'), group=document.createElement('div');group.className='wr-apps';group.innerHTML='<div class="startlabel">ПРИЛОЖЕНИЯ</div>';
 for(const b of [...menu.children])if(b.tagName==='BUTTON')group.append(b);if(foot)menu.insertBefore(group,foot);else menu.append(group);
 // Keep every desktop application accessible via Start, even on tiny displays.
 const norm=s=>s.replace(/^[^\p{L}\p{N}]+/u,'').trim();const known=new Set([...menu.querySelectorAll('button')].map(b=>norm(b.textContent)));
 for(const el of items()){const label=norm(el.textContent);if(!label||known.has(label)||el.dataset.custom10)continue;const b=document.createElement('button');b.textContent=label;b.onclick=()=>{menu.style.display='none';el.click()};group.append(b);known.add(label);}
 const start=bar.querySelector('button');start.innerHTML='<span aria-hidden="true" style="font-size:16px;color:#225c94">◈</span> <b>Пуск</b>';
 start.setAttribute('aria-label','Пуск');let brand=document.getElementById('deskBrand19');if(brand)brand.innerHTML='<strong>Winror 1.9</strong><br>ARCHIVE 98';
 // Ensure custom wallpaper remains user-controlled; only replace the default variant.
 walls22.original='radial-gradient(ellipse at 16% 12%,#477fb8,#27568b 48%,#13335f 100%)';if(sys22.wall==='original')apply22();
 // Clamp windows to the visible workspace without overriding their drag or maximize styles.
 const observed=new Set();function clamp(w){if(!w.isConnected||w.classList.contains('maximized')||w.style.display==='none')return;const maxX=Math.max(0,mon.clientWidth-w.offsetWidth),maxY=Math.max(0,mon.clientHeight-bar.offsetHeight-w.offsetHeight),x=w.offsetLeft,y=w.offsetTop;w.style.left=Math.round(Math.max(0,Math.min(maxX,x)))+'px';w.style.top=Math.round(Math.max(0,Math.min(maxY,y)))+'px';}
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(es=>{for(const e of es)clamp(e.target)}):null;
 const previous=win;win=function(title,html,...identity){const before=new Set(mon.querySelectorAll('.win'));const w=previous(title,html,...identity);if(!before.has(w)){const n=Math.max(0,mon.querySelectorAll('.win').length-1)%5;w.style.transform='none';w.style.left=Math.round((mon.clientWidth-w.offsetWidth)/2+(n-2)*16)+'px';w.style.top=Math.round(24+n*24)+'px';}clamp(w);if(!observed.has(w)){observed.add(w);ro?.observe(w);}return w;};
 new MutationObserver(()=>{for(const w of observed)if(!w.isConnected){ro?.unobserve(w);w.__wrDispose?.();w.__wtClean?.();observed.delete(w)}}).observe(mon,{childList:true});
 window.addEventListener('resize',()=>{for(const w of mon.querySelectorAll('.win'))clamp(w)});
})();

