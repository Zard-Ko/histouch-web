const toggle = document.getElementById('toggle');
const menu = document.getElementById('menu');
function setOpen(open) {
  document.body.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open ? '메뉴 닫기' : '메뉴 열기');
  document.querySelector('main').inert=open;
  document.querySelector('footer').inert=open;
}
toggle.onclick=()=>setOpen(!document.body.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape' && document.body.classList.contains('open')){setOpen(false);toggle.focus();}});
window.addEventListener('pageshow',()=>setOpen(false));
matchMedia('(max-width:700px)').addEventListener('change',()=>setOpen(false));
function swipe(el,move){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
   if(!start)return;
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);
   start=null;
 });
}
const cover=document.querySelector('.cover');
if(cover){
 const images=cover.querySelectorAll('img');
 let active=0;
 function change(step){
  active=(active+step+images.length)%images.length;
  images.forEach((img,i)=>img.style.opacity= i===active?'1':'0');
  cover.querySelector('.dial span').textContent=String(active+1).padStart(2,'0');
  cover.querySelector('b').style.width=(active+1)*100/images.length+'%';
 }
 cover.querySelector('#before').onclick=()=>change(-1);
 cover.querySelector('#after').onclick=()=>change(1);
 swipe(cover,change);
}
swipe(document.querySelector('dialog img'),step=>document.querySelector(step>0?'dialog .next':'dialog .prev').click());

// Load a single player only after the visitor selects a video.
(() => {
 const phone=matchMedia('(max-width:700px), (max-width:1000px) and (pointer:coarse)');
 let current=null;
 function zoom(player,reverse=false){
  const {stage,link,poster}=player;
  if(!stage.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  const a=link.getBoundingClientRect(),b=stage.getBoundingClientRect();
  if(!a.width||!a.height||!b.width||!b.height)return null;
  const origin='translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+(a.width/b.width)+','+(a.height/b.height)+')';
  const keys=[{transform:origin},{transform:'none'}];
  if(poster)poster.hidden=false;
  return stage.animate(reverse?keys.reverse():keys,{duration:reverse?220:340,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'});
 }
 function showDesktop(player,frame,bar,title){
  const {link,panel}=player;
  const dialog=document.createElement('dialog');
  dialog.className='video-viewer';
  dialog.setAttribute('aria-label',title+' 영상 재생');
  const stage=document.createElement('div');
  stage.className='video-stage';
  const poster=link.querySelector('img')?.cloneNode(false);
  if(poster){poster.alt='';poster.loading='eager';stage.append(poster);}
  stage.append(frame);
  panel.replaceChildren(stage,bar);
  panel.className='video-panel';
  dialog.append(panel);
  Object.assign(player,{dialog,stage,poster,frame});
  dialog.addEventListener('cancel',e=>{e.preventDefault();closePlayer(true);});
  dialog.addEventListener('click',e=>{if(e.target===dialog)closePlayer(true);});
  document.body.append(dialog);
  dialog.showModal();
  const reveal=()=>{
   if(player.closing||current!==player)return;
   if(poster)poster.hidden=true;
   frame.style.visibility='visible';
   bar.style.visibility='visible';
   player.motion?.cancel();
   player.motion=null;
  };
  player.motion=zoom(player);
  if(player.motion)player.motion.onfinish=reveal;
  else reveal();
 }
 function closePlayer(restoreFocus=false){
  if(!current)return;
  const {panel,link}=current;
  if(current.dialog){
   const player=current;
   if(player.closing&&restoreFocus)return;
   player.closing=true;
   player.motion?.cancel();
   player.frame.remove();
   const finish=()=>{
    if(current!==player)return;
    current=null;
    player.dialog.close();
    player.dialog.remove();
    if(restoreFocus)link.focus({preventScroll:true});
   };
   player.dialog.classList.add('leaving');
   player.motion=restoreFocus?zoom(player,true):null;
   if(player.motion)player.motion.onfinish=finish;
   else finish();
   return;
  }
  current=null;
  panel.replaceWith(link);
  if(restoreFocus)link.focus({preventScroll:true});
 }
 for(const link of document.querySelectorAll('a.clip')){
  const url=new URL(link.href);
  const id=url.searchParams.get('v');
  if(url.origin!=='https://www.youtube.com'||url.pathname!=='/watch'||!/^[\w-]{11}$/.test(id||''))continue;
  const label=link.getAttribute('aria-label')||'영상';
  const title=label.replace(/ 유튜브에서 보기$/,'');
  function updateLabel(){link.setAttribute('aria-label',phone.matches?title+' 이 자리에서 재생':title+' 확대 재생');}
  updateLabel();
  phone.addEventListener('change',updateLabel);
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button>0)return;
   event.preventDefault();
   closePlayer();
   const panel=document.createElement('div');
   panel.className='inline-video';
   const frame=document.createElement('iframe');
   frame.title=title+' YouTube 플레이어';
   frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
   frame.allowFullscreen=true;
   frame.referrerPolicy='strict-origin-when-cross-origin';
   frame.src='https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&autoplay=1&rel=0'+(phone.matches?'':'&mute=1');
   const bar=document.createElement('div');
   bar.className='video-actions';
   const external=document.createElement('a');
   external.href=link.href;
   external.target='_blank';
   external.rel='noopener';
   external.textContent='YouTube에서 보기 ↗';
   external.addEventListener('click',()=>setTimeout(()=>{if(current?.panel===panel)closePlayer();},0));
   const close=document.createElement('button');
   close.type='button';
   close.textContent='닫기 ×';
   close.setAttribute('aria-label','영상 닫기');
   close.addEventListener('click',()=>closePlayer(true));
   bar.append(external,close);
   panel.append(frame,bar);
   current={panel,link};
   if(!phone.matches){
    showDesktop(current,frame,bar,title);
    return;
   }
   link.replaceWith(panel);
   frame.focus({preventScroll:true});
   panel.scrollIntoView({block:'nearest'});
  });
 }
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&current&&!document.body.classList.contains('open'))closePlayer(true);
 });
 window.addEventListener('pagehide',()=>closePlayer());
})();
