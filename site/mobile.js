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
