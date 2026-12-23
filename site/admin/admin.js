const $=id=>document.getElementById(id);
const groups=[
 ['Home',[['home-posters','홈 드라마 포스터'],['home-videos','홈 영상'],['home-photos','홈 사진']]],
 ['Photo',[['asian','Asian'],['western','Western'],['cafe','Cafe'],['original-foods','Original Foods'],['product','Product'],['behind','Behind the Scene']]],
 ['Video',[['tvc','TVC'],['cj','CJ제일제당'],['dorco','도루코'],['emart','이마트'],['seoul','서울시 6구'],['locknlock','락앤락'],['wmf','WMF'],['sunjin','선진포크']]],
 ['Drama',[['drama','드라마 포스터']]],
 ['Studio',[['settings','스튜디오 정보']]]
];
const categories=Object.fromEntries(groups.flatMap(([group,items])=>items.map(([key,label])=>[key,{group,label,video:group==='Video'||key==='home-videos'}])));
const API='https://api.github.com';
const REPO='/repos/Zard-Ko/histouch-web';
const MAX_NEW=25;
const clone=x=>JSON.parse(JSON.stringify(x));
let token='', head='', account='', demo=true, saved, content, settings, active='home-photos', busy=false, dragIndex=null, editing=null, editImage=null, pending=new Map(), draft=false, orderIndex=null, deploymentTimer=null, deploymentGeneration=0;
const assetPattern=/^assets\/[A-Za-z0-9_-]+\.(?:jpeg|jpg|png|webp|gif)$/i;
const youtubePattern=/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/;
function el(tag,className,text){const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=text;return e;}
function button(text,fn,cls='',label=text){const b=el('button',cls,text);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b;}
function status(message='',kind=''){const n=$('notice');n.className=kind;n.textContent=message;}
function setBusy(state){busy=state;refresh();$('logout').disabled=state;$('reset').disabled=state||!draft;$('filter').disabled=state;}
function changed(){draft=JSON.stringify({content,settings})!==JSON.stringify(saved);refresh();}
function prunePending(){
 const used=new Set(Object.values(content).flatMap(list=>list.map(t=>t.src)));
 for(const [path,file] of pending)if(!used.has(path)){URL.revokeObjectURL(file.url);pending.delete(path);}
}
function refresh(){
 $('draft-state').textContent=draft?'게시되지 않은 변경사항':'변경 없음';
 $('draft-state').classList.toggle('dirty',draft);
 $('reset').disabled=busy||!draft;$('publish').disabled=busy||!draft||demo;
 $('publish').textContent=busy?'처리 중…':'저장 및 게시';
 $('add').disabled=busy;
 $('settings').querySelectorAll('input,textarea').forEach(e=>e.disabled=busy);
}
function renderNav(){
 const nav=$('categories');nav.replaceChildren();
 for(const [group,items] of groups){
  nav.append(el('div','nav-group',group));
  for(const [key,label] of items){
   const b=button(label,()=>{if(!busy){active=key;$('filter').value='';status(demo?'둘러보기 모드입니다. 변경사항은 이 탭에서만 유지되며 게시되지 않습니다.':'');render();}},'nav-item');
   if(key!=='settings')b.append(el('span','',String(content[key].length)));
   b.classList.toggle('active',active===key);if(active===key)b.setAttribute('aria-current','page');nav.append(b);
  }
 }
}
function thumbnail(src){
 if(!src||!assetPattern.test(src))return el('span','placeholder','썸네일 없음');
 const img=el('img');img.alt='작품 이미지';img.loading='lazy';img.draggable=false;img.src=pending.get(src)?.url||'/'+src;
 if(!pending.has(src)&&head){img.onerror=()=>{img.onerror=null;img.src='https://raw.githubusercontent.com/Zard-Ko/histouch-web/'+head+'/site/'+src;};}
 return img;
}
function renderSelections(){
 const box=$('mobile-selection');box.hidden=active!=='home-photos';box.replaceChildren();
 if(box.hidden)return;
 for(const [key,label,help] of [['cover','모바일 첫 화면','홈페이지 첫 화면을 좌우로 넘길 때 보이는 대표 이미지'],['picks','모바일 Photo 미리보기','모바일 홈의 Photo 영역에 표시되는 작품 미리보기']]){
  const section=el('div','selection-section');const heading=el('div','selection-heading');heading.append(el('strong','',label+' '+settings[key].length+'/4'),el('p','selection-note',help));section.append(heading);const row=el('div','selection-row');
  settings[key].forEach((src,i)=>{
   const item=el('div','selection-item');item.append(thumbnail(src));
   const left=button('←',()=>shiftSelection(key,i,-1),'',label+' 순서 앞으로');
   const right=button('→',()=>shiftSelection(key,i,1),'',label+' 순서 뒤로');
   left.disabled=i===0;right.disabled=i===settings[key].length-1;item.append(left,right);row.append(item);
  });
  section.append(row);box.append(section);
 }
 box.append(el('p','selection-note','아래 작품의 첫 화면 / Photo 미리보기 버튼을 눌러 선택 또는 해제하세요. 각 1~4장, 순서는 위에서 따로 지정합니다. PC 홈의 사진 목록과 Photo 메뉴 전체 목록에는 영향을 주지 않습니다.'));
}
function shiftSelection(key,i,delta){if(busy)return;const a=settings[key];[a[i],a[i+delta]]=[a[i+delta],a[i]];changed();renderSelections();}
function toggleSelection(key,src){
 if(busy)return;
 const list=settings[key],i=list.indexOf(src);
 if(i>=0)list.splice(i,1);else if(list.length<4)list.push(src);else{status('최대 4장입니다. 기존 선택을 해제한 후 추가하세요.','error');return;}
 status();changed();renderCards();
}
function render(){
 renderNav();const cat=categories[active];
 $('breadcrumb').textContent=cat.group;$('title').textContent=cat.label;
 const isSettings=active==='settings';
 $('description').textContent=isSettings?'홈페이지의 소개와 연락처를 수정합니다.':active==='home-photos'?'PC에 표시할 사진과 모바일 대표 이미지를 관리합니다.':cat.video?'영상 링크, 썸네일 및 순서를 편집합니다.':'사진을 추가하고 원하는 순서로 정리합니다.';
 $('category-actions').hidden=isSettings;$('gallery-panel').hidden=isSettings;$('settings').hidden=!isSettings;
 $('add').textContent=cat.video?'＋ 영상 추가':'＋ 사진 추가';
 if(isSettings){for(const name of ['phone','email','address','about'])$('settings').elements[name].value=settings[name];}
 else renderCards();
 refresh();
}
function move(from,to){
 if(busy||!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>=content[active].length||to<0||to>=content[active].length||from===to)return;
 const list=content[active];list.splice(to,0,list.splice(from,1)[0]);changed();
 status((from+1)+'번 작품을 '+(to+1)+'번 위치로 옮겼습니다. 여러 작품을 수정한 후 한 번만 게시해도 됩니다.');
 renderCards();renderNav();
 const moved=Array.from($('cards').children).find(card=>Number(card.dataset.index)===to);
 if(moved){moved.classList.add('recently-moved');moved.scrollIntoView?.({block:'nearest',behavior:'auto'});}
}
function openOrder(i){
 if(busy||!content[active]?.[i])return;
 orderIndex=i;const max=content[active].length,t=content[active][i];
 $('order-preview').replaceChildren(thumbnail(t.src),el('strong','',t.caption||'작품 '+String(i+1).padStart(2,'0')));
 $('order-current').textContent='현재 '+(i+1)+'번 · 전체 '+max+'개 작품';
 $('order-target').max=String(max);$('order-target').value=String(i+1);
 $('order-first').disabled=i===0;$('order-last').disabled=i===max-1;$('order-status').textContent='';
 $('order-dialog').showModal();$('order-target').focus?.();$('order-target').select?.();
}
function closeOrder(){orderIndex=null;$('order-dialog').close();}
function applyOrder(n){
 if(orderIndex===null||busy)return;
 if(!Number.isInteger(n)||n<1||n>content[active].length){$('order-status').textContent='1번부터 '+content[active].length+'번 사이의 순번을 입력해 주세요.';return;}
 const from=orderIndex;closeOrder();if(from!==n-1){$('filter').value='';move(from,n-1);}
}
$('order-form').onsubmit=e=>{e.preventDefault();applyOrder(Number($('order-target').value));};
$('order-first').onclick=()=>applyOrder(1);
$('order-last').onclick=()=>applyOrder(content[active].length);
$('close-order').onclick=$('cancel-order').onclick=closeOrder;
$('order-dialog').oncancel=e=>{e.preventDefault();closeOrder();};
function destination(key){
 if(key==='drama')return 'home-posters';
 if(key==='home-posters')return 'drama';
 if(key==='home-videos'||key==='home-photos')return null;
 return categories[key].video?'home-videos':'home-photos';
}
function renderCards(){
 renderSelections();const box=$('cards'),list=content[active],cat=categories[active];box.replaceChildren();
 const search=$('filter').value.trim().toLowerCase();
 const visible=list.map((t,i)=>[t,i]).filter(([t])=>!search||[t.caption,t.src,t.video].some(v=>String(v||'').toLowerCase().includes(search)));
 $('count').textContent=search?visible.length+' / '+list.length+'개':list.length+'개 작품';
 $('order-hint').textContent=search?'검색 중에는 번호·이동으로 순번을 지정하세요.':'카드를 드래그하거나 번호·이동 버튼으로 원하는 위치로 이동하세요.';
 $('empty').hidden=visible.length>0;$('empty').textContent=search?'검색 결과가 없습니다.':'아직 등록된 작품이 없습니다. 사진 또는 영상을 추가해 보세요.';
 for(const [t,i] of visible){
  const card=el('article','card');card.draggable=!search&&!busy;card.dataset.index=i;
  card.ondragstart=e=>{if(busy||search){e.preventDefault();return;}dragIndex=i;card.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(i));};
  card.ondragend=()=>{dragIndex=null;card.classList.remove('dragging');box.querySelectorAll('.drop-target').forEach(c=>c.classList.remove('drop-target'));};
  card.ondragover=e=>{if(dragIndex!==null&&!busy){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='move';box.querySelectorAll('.drop-target').forEach(c=>c.classList.remove('drop-target'));if(dragIndex!==i)card.classList.add('drop-target');}};
  card.ondragleave=()=>card.classList.remove('drop-target');
  card.ondrop=e=>{e.preventDefault();if(dragIndex!==null)move(dragIndex,i);dragIndex=null;};
  const thumb=el('div','thumb');const position=button(String(i+1).padStart(2,'0')+' · 이동',()=>openOrder(i),'position-btn','순번 지정 '+(i+1));position.disabled=busy;position.title='원하는 순번으로 이동';
  const handle=el('span','drag-handle','⠿ 끌기');handle.title='끌어서 작품 순서 변경';handle.draggable=!search&&!busy;handle.hidden=!!search||busy;
  thumb.append(thumbnail(t.src),position,handle);
  if(cat.video)thumb.append(el('span','play','▶'));
  const details=el('div','card-details');const name=el('div','card-name',t.caption||'작품 '+String(i+1).padStart(2,'0'));name.title=t.caption||t.src||t.video;details.append(name,el('div','card-meta',cat.video?'YouTube':t.width+' × '+t.height));
  if(active==='home-photos'){
   const flags=el('div','mobile-tags');
   for(const [k,label] of [['cover','첫 화면'],['picks','Photo 미리보기']]){
    const marked=settings[k].includes(t.src);const b=button((marked?'✓ ':'＋ ')+label,()=>toggleSelection(k,t.src),marked?'active':'',label+' 선택 '+(i+1));b.setAttribute('aria-pressed',String(marked));b.title=k==='cover'?'모바일 홈 첫 화면에 표시':'모바일 홈의 Photo 미리보기 영역에 표시';flags.append(b);
   }
   details.append(flags);
  }
  const controls=el('div','card-controls');const up=button('←',()=>move(i,i-1),'','앞으로 이동 '+(i+1)),down=button('→',()=>move(i,i+1),'','뒤로 이동 '+(i+1));
  up.disabled=i===0||!!search||busy;down.disabled=i===list.length-1||!!search||busy;
  controls.append(up,down,button('편집',()=>openEditor(i),'edit','작품 편집 '+(i+1)),button('삭제',()=>remove(i),'delete','작품 삭제 '+(i+1)));
  details.append(controls);
  const dest=destination(active);
  if(dest){const copied=content[dest].some(x=>cat.video?x.video===t.video:x.src===t.src);const b=button(copied?'복사 완료':'＋ '+categories[dest].label+'에 복사',()=>{if(!busy){content[dest].unshift(clone(t));status(categories[dest].label+'에 복사했습니다.');changed();renderNav();renderCards();}},'card-copy');b.disabled=copied;details.append(b);}
  card.append(thumb,details);box.append(card);
 }
}
function confirm(title,message,action='확인'){
 const d=$('confirmation');$('confirm-title').textContent=title;$('confirm-text').textContent=message;$('confirm-yes').textContent=action;
 return new Promise(resolve=>{
  const done=value=>{d.oncancel=null;$('confirm-yes').onclick=null;$('confirm-no').onclick=null;d.close();resolve(value);};
  $('confirm-yes').onclick=()=>done(true);$('confirm-no').onclick=()=>done(false);d.oncancel=e=>{e.preventDefault();done(false);};d.showModal();
 });
}
async function remove(i){
 if(busy)return;
 if(!await confirm('작품 삭제','현재 분류에서만 삭제합니다. 다른 분류와 GitHub 원본 사진은 유지됩니다.','삭제'))return;
 const t=content[active][i];content[active].splice(i,1);
 if(active==='home-photos'&&!content[active].some(x=>x.src===t.src)){
  for(const k of ['cover','picks'])settings[k]=settings[k].filter(src=>src!==t.src);
 }
 prunePending();changed();render();
}
async function imageFile(file){
 if(file.size>40*1024*1024)throw Error('원본은 40MB 이하로 선택해 주세요.');
 if(!file.type.startsWith('image/')&&!/\.(heic|heif)$/i.test(file.name))throw Error('이미지 파일만 선택해 주세요.');
 const url=URL.createObjectURL(file);let image=new Image();
 try{
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('지원하지 않는 이미지입니다. JPG, PNG 또는 WebP로 변환해 주세요.'));image.src=url;});
  const scale=Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('이미지 변환 실패')),'image/jpeg',.86));
  if(blob.size>2*1024*1024)throw Error('압축 후에도 2MB를 초과합니다. 더 작은 사진을 사용해 주세요.');
  const src='assets/admin-'+crypto.randomUUID()+'.jpeg';
  return {item:{src,width:canvas.width,height:canvas.height},file:{blob,url:URL.createObjectURL(blob)}};
 }finally{URL.revokeObjectURL(url);}
}
async function addPhotos(files){
 if(busy||!files.length)return;
 if(files.length+pending.size>MAX_NEW){status('한 번 게시할 때 새 사진은 최대 '+MAX_NEW+'장입니다. 먼저 저장 및 게시해 주세요.','error');return;}
 setBusy(true);const added=[],errors=[];
 try{
  for(const [i,file] of Array.from(files).entries()){
   status('사진 최적화 중 '+(i+1)+' / '+files.length+'…');
   try{const optimized=await imageFile(file);pending.set(optimized.item.src,optimized.file);added.push(optimized.item);}
   catch(e){errors.push(file.name+': '+e.message);}
  }
  content[active].unshift(...added);changed();render();status(added.length+'장 추가'+(errors.length?' · '+errors.join(' / '):'했습니다. 게시 전 순서를 확인하세요.'),errors.length?'error':'success');
 }finally{setBusy(false);render();}
}
function cleanVideo(value){
 let u;try{u=new URL(value.trim());}catch{return null;}
 if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
 const host=u.hostname.toLowerCase();
 let id=host==='youtu.be'?u.pathname.slice(1):(['youtube.com','www.youtube.com','m.youtube.com'].includes(host)?u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})$/)?.[1]:null);
 return /^[A-Za-z0-9_-]{11}$/.test(id||'')?'https://www.youtube.com/watch?v='+id:null;
}
function openEditor(index){
 if(busy)return;
 editing=index;editImage=null;const video=categories[active].video,t=index===null?{}:content[active][index];
 $('edit-title').textContent=index===null?'영상 추가':'작품 편집';$('video-label').hidden=!video;$('video-url').required=video;$('video-url').value=t.video||'';$('caption').value=t.caption||'';$('replace-image').value='';$('edit-status').textContent='';$('apply-edit').disabled=false;
 $('edit-preview').replaceChildren(thumbnail(t.src));$('editor').showModal();
}
function closeEditor(){if(editImage)URL.revokeObjectURL(editImage.file.url);editImage=null;editing=null;$('editor').close();}
$('replace-image').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 $('apply-edit').disabled=true;$('cancel-edit').disabled=true;$('close-edit').disabled=true;$('edit-status').textContent='이미지 최적화 중…';
 try{
  if(pending.size>=MAX_NEW)throw Error('새 사진은 최대 '+MAX_NEW+'장까지 한 번에 게시할 수 있습니다.');
  const processed=await imageFile(file);if(editImage)URL.revokeObjectURL(editImage.file.url);editImage=processed;
  const img=el('img');img.alt='새 이미지 미리보기';img.src=processed.file.url;$('edit-preview').replaceChildren(img);$('edit-status').textContent='이미지 준비 완료';
 }catch(e){$('edit-status').textContent=e.message;}
 finally{$('apply-edit').disabled=false;$('cancel-edit').disabled=false;$('close-edit').disabled=false;}
};
$('edit-form').onsubmit=e=>{
 e.preventDefault();if(busy||$('apply-edit').disabled)return;
 const video=categories[active].video;
 const t=editing===null?{src:'',width:700,height:394}:clone(content[active][editing]);
 if(video){const url=cleanVideo($('video-url').value);if(!url){$('edit-status').textContent='올바른 YouTube 영상 링크를 입력해 주세요.';return;}t.video=url;}
 if($('caption').value.trim())t.caption=$('caption').value.trim();else delete t.caption;
 if(editImage){const old=t.src;Object.assign(t,editImage.item);pending.set(t.src,editImage.file);editImage=null;if(active==='home-photos')for(const k of ['cover','picks'])settings[k]=settings[k].map(src=>src===old?t.src:src);}
 if(editing===null)content[active].unshift(t);else content[active][editing]=t;
 closeEditor();prunePending();changed();render();
};
$('close-edit').onclick=$('cancel-edit').onclick=closeEditor;
$('editor').oncancel=e=>{e.preventDefault();if(!$('apply-edit').disabled)closeEditor();};
$('add').onclick=()=>{if(!busy){if(categories[active].video)openEditor(null);else $('upload').click();}};
$('upload').onchange=e=>{const files=Array.from(e.target.files);e.target.value='';addPhotos(files);};
$('filter').oninput=()=>{if(!busy)renderCards();};
$('settings').oninput=e=>{if(['phone','email','address','about'].includes(e.target.name)){settings[e.target.name]=e.target.value;changed();}};
$('settings').onsubmit=e=>e.preventDefault();
function validate(){
 for(const key of Object.keys(categories).filter(k=>k!=='settings')){
  const list=content[key];if(!Array.isArray(list)||list.length>1000)throw Error(categories[key].label+' 분류의 작품 수를 확인해 주세요.');
  if(['home-posters','home-photos','drama'].includes(key)&&!list.length)throw Error(categories[key].label+'에는 최소 1개 작품이 필요합니다.');
  for(const t of list){
   if(!t.src&&!categories[key].video||t.src&&!assetPattern.test(t.src))throw Error('사진 경로가 올바르지 않습니다.');
   if(categories[key].video&&!youtubePattern.test(t.video))throw Error('YouTube 링크를 확인해 주세요.');
   if(!Number.isInteger(t.width)||t.width<1||t.width>20000||!Number.isInteger(t.height)||t.height<1||t.height>20000)throw Error('사진 정보가 올바르지 않습니다.');
   if(t.caption&&t.caption.length>300)throw Error('작품명은 300자 이하여야 합니다.');
  }
 }
 for(const k of ['cover','picks']){
  if(!settings[k].length||settings[k].length>4||new Set(settings[k]).size!==settings[k].length||settings[k].some(src=>!content['home-photos'].some(t=>t.src===src)))throw Error('홈 사진에서 모바일 대표 이미지와 모바일 Photo를 각각 1~4장 선택해 주세요.');
 }
 if(!/^[0-9+() -]{7,24}$/.test(settings.phone)||settings.phone.replace(/\D/g,'').length<7||settings.phone.replace(/\D/g,'').length>15)throw Error('연락처 전화번호를 확인해 주세요.');
 if(!/^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(settings.email))throw Error('이메일을 확인해 주세요.');
 if(!settings.address.trim()||settings.address.length>300||!settings.about.trim()||settings.about.length>2000)throw Error('주소 및 소개 문구를 확인해 주세요.');
 if(new TextEncoder().encode(JSON.stringify(content,null,2)).length>750000)throw Error('콘텐츠 파일 용량 한도에 도달했습니다. 깨비에게 저장 구조 개선을 요청해 주세요.');
}
async function github(path,method='GET',body){
 if(!token)throw Error('먼저 GitHub 연결 키를 입력해 주세요.');
 const resp=await fetch(API+path,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',redirect:'error'});
 if(!resp.ok){
  const messages={401:'연결 키가 올바르지 않거나 만료되었습니다.',403:'GitHub 권한 또는 사용량 제한을 확인해 주세요. Contents: Read and write 권한이 필요합니다.',404:'저장소 또는 파일을 찾지 못했습니다. histouch-web 접근 권한을 확인해 주세요.',409:'다른 변경과 충돌했습니다. 최신 내용을 다시 불러와 주세요.',422:'GitHub가 변경을 거부했습니다. 다른 변경과 충돌했거나 권한/입력값을 확인해야 합니다.'};
  throw Error(messages[resp.status]||'GitHub 요청 실패 ('+resp.status+')');
 }
 return resp.json();
}
async function latestHead(){const r=await github(REPO+'/git/ref/heads/main');if(!/^[a-f0-9]{40}$/.test(r.object?.sha))throw Error('저장소 버전을 확인하지 못했습니다.');return r.object.sha;}
function fromB64(b64){return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
async function read(path,ref){const res=await github(REPO+'/contents/'+path+'?ref='+ref);if(res.encoding!=='base64')throw Error('저장된 콘텐츠 형식을 확인할 수 없습니다.');return JSON.parse(fromB64(res.content));}
async function base64(blob){const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary);}
function stopDeploymentCheck(){
 deploymentGeneration++;if(deploymentTimer!==null){clearTimeout(deploymentTimer);deploymentTimer=null;}
}
function verifyDeployment(){
 stopDeploymentCheck();
 if(demo||!saved){$('deployment').hidden=true;return;}
 const generation=deploymentGeneration,expected=JSON.stringify(saved),started=Date.now();
 const panel=$('deployment'),label=$('deployment-status');panel.hidden=false;panel.className='deployment pending';label.textContent='홈페이지 반영 확인 중…';
 async function check(){
  if(generation!==deploymentGeneration)return;
  try{
   const r=await fetch('/admin/data.json?check='+Date.now(),{cache:'no-store'});
   if(!r.ok)throw Error('배포 확인 실패');const live=await r.json();
   if(generation!==deploymentGeneration)return;
   if(JSON.stringify({content:live.content,settings:live.settings})===expected){
    panel.className='deployment done';label.textContent='홈페이지 반영 완료';return;
   }
  }catch(e){if(generation!==deploymentGeneration)return;}
  if(Date.now()-started>=240000){panel.className='deployment pending';label.textContent='GitHub 저장 완료 · 홈페이지 반영 아직 확인되지 않음';return;}
  panel.className='deployment pending';label.textContent='GitHub 최신 저장본 · 홈페이지 반영 대기 중';
  deploymentTimer=setTimeout(check,12000);
 }
 void check();
}
$('deployment-check').onclick=verifyDeployment;
function initialize(data,opts){
 content=clone(data.content);settings=clone(data.settings);saved=clone(data);validate();draft=false;demo=opts.demo;head=opts.head||'';account=opts.account||'';
 $('login').hidden=true;$('workspace').hidden=false;$('connection').classList.toggle('demo',demo);$('connection').textContent=demo?'둘러보기 모드':account+' 연결됨';$('logout').textContent=demo?'둘러보기 종료':'로그아웃';active='home-photos';$('filter').value='';render();
 status(demo?'둘러보기 모드입니다. 변경사항은 이 탭에서만 유지되며 게시되지 않습니다.':'최신 GitHub 콘텐츠를 불러왔습니다. 여러 작품을 수정한 후 한 번만 저장 및 게시를 누르세요.');
 verifyDeployment();
}
function loginBusy(state){$('connect').disabled=state;$('demo').disabled=state;$('token').disabled=state;}
$('login-form').onsubmit=async e=>{
 e.preventDefault();const key=$('token').value.trim();$('token').value='';
 if(!key.startsWith('github_pat_')){$('login-status').textContent='histouch-web 전용의 fine-grained 연결 키(github_pat_…)를 입력해 주세요.';return;}
 token=key;loginBusy(true);$('login-status').textContent='GitHub 연결 확인 중…';
 try{
  const user=await github('/user');const repo=await github(REPO);
  if(!repo.permissions?.push)throw Error('histouch-web 수정 권한이 있는 GitHub 계정의 연결 키가 필요합니다.');
  const ref=await latestHead(),data={content:await read('content.json',ref),settings:await read('settings.json',ref)};
  initialize(data,{demo:false,head:ref,account:user.login});$('login-status').textContent='';
 }catch(e){token='';$('login-status').textContent=e.message||'연결을 확인하지 못했습니다.';}
 finally{loginBusy(false);}
};
$('demo').onclick=async()=>{loginBusy(true);$('login-status').textContent='현재 포트폴리오 불러오는 중…';try{
 const r=await fetch('/admin/data.json',{cache:'no-store'});if(!r.ok)throw Error('데이터 로딩 실패');initialize(await r.json(),{demo:true});$('login-status').textContent='';
 }catch(e){$('login-status').textContent=e.message;}finally{loginBusy(false);}};
function restore(){for(const file of pending.values())URL.revokeObjectURL(file.url);pending.clear();content=clone(saved.content);settings=clone(saved.settings);draft=false;render();}
$('reset').onclick=async()=>{if(!busy&&await confirm('변경사항 취소','아직 게시하지 않은 수정과 추가 사진을 모두 취소할까요?','변경 취소')){restore();status('마지막 저장 상태로 복원했습니다.');}};
$('logout').onclick=async()=>{if(busy)return;if(draft&&!await confirm('편집 종료','게시하지 않은 변경사항이 사라집니다. 종료할까요?','종료'))return;restore();stopDeploymentCheck();$('deployment').hidden=true;token='';head='';account='';$('workspace').hidden=true;$('login').hidden=false;$('token').value='';};
window.addEventListener('beforeunload',e=>{if(draft||busy){e.preventDefault();e.returnValue='';}});
$('publish').onclick=async()=>{
 if(busy||demo||!draft)return;
 try{validate();}catch(e){status(e.message,'error');return;}
 if(!await confirm('홈페이지 게시','수정한 분류와 새 사진을 GitHub에 저장합니다. 공개 저장소에 게시되며 Cloudflare의 자동 빌드 후 홈페이지에 반영됩니다.','저장 및 게시'))return;
 setBusy(true);status('최신 GitHub 버전 확인 중…');
 try{
  if(await latestHead()!==head)throw Error('다른 관리자 또는 깨비가 먼저 수정했습니다. 덮어쓰지 않았습니다. 변경사항을 확인한 뒤 다시 로그인하여 편집해 주세요.');
  const parent=await github(REPO+'/git/commits/'+head);
  const tree=[{path:'content.json',mode:'100644',type:'blob',content:JSON.stringify(content,null,2)+'\n'},{path:'settings.json',mode:'100644',type:'blob',content:JSON.stringify(settings,null,2)+'\n'}];
  prunePending();let i=0;
  for(const [src,file] of pending){
   status('새 사진 업로드 중 '+(++i)+' / '+pending.size+'…');
   const result=await github(REPO+'/git/blobs','POST',{content:await base64(file.blob),encoding:'base64'});
   tree.push({path:'site/'+src,mode:'100644',type:'blob',sha:result.sha});
  }
  if(await latestHead()!==head)throw Error('저장하는 동안 다른 수정이 발견되었습니다. 기존 홈페이지는 변경하지 않았습니다.');
  status('변경사항 커밋 중…');
  const nextTree=await github(REPO+'/git/trees','POST',{base_tree:parent.tree.sha,tree});
  const commit=await github(REPO+'/git/commits','POST',{message:'Update Histouch portfolio via Studio Manager',tree:nextTree.sha,parents:[head]});
  await github(REPO+'/git/refs/heads/main','PATCH',{sha:commit.sha,force:false});
  head=commit.sha;saved=clone({content,settings});draft=false;for(const file of pending.values())URL.revokeObjectURL(file.url);pending.clear();render();
  status('GitHub 저장 완료. Cloudflare 반영을 확인할 때까지 상단에 배포 상태를 표시합니다.','success');verifyDeployment();
 }catch(e){status(e.message+' 게시 상태가 불확실하면 GitHub 커밋 내역을 확인해 주세요.','error');}
 finally{setBusy(false);render();}
};
