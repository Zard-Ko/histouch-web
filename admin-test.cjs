/* Browserless integration test. Uses a DOM and GitHub API mock; no network or real credentials. */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
class Element{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.className='';this.value='';this.textContent='';this.dataset={};this.style={};this.disabled=false;this.hidden=false;this.classList={toggle:(k,v)=>v,add(){},remove(){}};}
 append(...x){this.children.push(...x)}
 replaceChildren(...x){this.children=x}
 setAttribute(k,v){this[k]=v}
 querySelectorAll(){return []}
 showModal(){this.open=true}
 close(){this.open=false}
}
const ids={};const get=id=>ids[id]??=(new Element());
get('settings').elements=Object.fromEntries(['phone','email','address','about'].map(k=>[k,new Element('input')]));
let base='a'.repeat(40),head=base,next='b'.repeat(40),tree='c'.repeat(40),blobSha='d'.repeat(40),calls=[],treeBody,uploaded,commitBody,updateBody;
const initial={content:JSON.parse(fs.readFileSync('content.json')),settings:JSON.parse(fs.readFileSync('settings.json'))};
const data=JSON.parse(fs.readFileSync('site/admin/data.json'));assert.deepEqual(initial,data);
let deployed=initial,timer=null,nextTimer=0;
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64');
const response=x=>({ok:true,json:async()=>x});
const fetch=async(url,options={})=>{
 if(url==='/admin/data.json')return response(initial);
 if(url.startsWith('/admin/data.json?check='))return response(deployed);
 assert(url.startsWith('https://api.github.com/'));
 assert.equal(options.headers.Authorization,'Bearer github_pat_TEST_ONLY_MOCK');
 const p=new URL(url).pathname,m=options.method||'GET',body=options.body?JSON.parse(options.body):null;calls.push([m,p]);
 if(p==='/user')return response({login:'Zard-Ko'});
 if(p.endsWith('/repos/Zard-Ko/histouch-web'))return response({permissions:{push:true}});
 if(p.endsWith('/git/ref/heads/main'))return response({object:{sha:head}});
 if(p.endsWith('/contents/content.json'))return response({encoding:'base64',content:enc(initial.content)});
 if(p.endsWith('/contents/settings.json'))return response({encoding:'base64',content:enc(initial.settings)});
 if(p.endsWith('/git/commits/'+base))return response({tree:{sha:tree}});
 if(p.endsWith('/git/blobs')){uploaded=body;return response({sha:blobSha})}
 if(p.endsWith('/git/trees')){treeBody=body;return response({sha:tree})}
 if(p.endsWith('/git/commits')){commitBody=body;return response({sha:next})}
 if(p.endsWith('/git/refs/heads/main')){updateBody=body;head=next;return response({object:{sha:next}})}
 throw Error('Unexpected request '+url);
};
const file=fs.readFileSync('site/assets/6f827fbee7597026f2c1.jpeg');
class Img{set src(v){this.naturalWidth=700;this.naturalHeight=926;queueMicrotask(()=>this.onload())}}
const document={getElementById:get,createElement:t=>t==='canvas'?{getContext:()=>({fillRect(){},drawImage(){}}),toBlob:fn=>fn(new Blob([file],{type:'image/jpeg'}))}:new Element(t)};
const context=vm.createContext({document,window:{addEventListener(){}},fetch,Image:Img,URL,Blob,crypto:require('crypto').webcrypto,TextDecoder,TextEncoder,btoa,atob,console,setTimeout:(fn)=>{timer={id:++nextTimer,fn};return timer.id;},clearTimeout:id=>{if(timer?.id===id)timer=null;}});
vm.runInContext(fs.readFileSync('site/admin/admin.js','utf8'),context);
const run=s=>vm.runInContext(s,context);
const event={preventDefault(){}};
async function confirmPublish(){const p=get('publish').onclick();await Promise.resolve();get('confirm-yes').onclick();await p;}
(async()=>{
 await get('demo').onclick();assert.equal(run('demo'),true);assert.equal(get('cards').children.length,initial.content['home-photos'].length);assert(get('publish').disabled);
 await get('logout').onclick();get('token').value='github_pat_TEST_ONLY_MOCK';await get('login-form').onsubmit(event);assert.equal(run('demo'),false);assert.equal(get('token').value,'');assert.equal(get('connection').textContent,'Zard-Ko 연결됨');
 await new Promise(setImmediate);assert.equal(get('deployment-status').textContent,'홈페이지 반영 완료');
 // Direct numeric jump, then first/last. The selected cover/picks must not change.
 const cover=JSON.stringify(initial.settings.cover),picks=JSON.stringify(initial.settings.picks);
 const first=run('content["home-photos"][0].src'),count=initial.content['home-photos'].length;
 run('openOrder(0)');get('order-target').value=String(count);get('order-form').onsubmit(event);assert.equal(run('content["home-photos"].at(-1).src'),first);
 run('openOrder(content["home-photos"].length-1)');get('order-first').onclick();assert.equal(run('content["home-photos"][0].src'),first);
 // Native drag handlers move exactly the selected card to the target position.
 const card=get('cards').children[0],target=get('cards').children[2];
 card.ondragstart({preventDefault(){},dataTransfer:{setData(){}}});target.ondrop(event);assert.equal(run('content["home-photos"][2].src'),first);
 run('openOrder(2)');get('order-first').onclick();assert.equal(run('content["home-photos"][0].src'),first);
 // Jump works even when filtered, then clears the search to reveal location.
 get('filter').value=first.slice(7,15);run('renderCards();openOrder(0)');get('order-last').onclick();assert.equal(get('filter').value,'');assert.equal(run('content["home-photos"].at(-1).src'),first);
 run('openOrder(content["home-photos"].length-1)');get('order-first').onclick();
 assert.equal(run('JSON.stringify(settings.cover)'),cover);assert.equal(run('JSON.stringify(settings.picks)'),picks);
 
 run('move(0,1)');assert(run('draft'));run('openEditor(0)');get('caption').value='테스트 포트폴리오';get('edit-form').onsubmit(event);assert.equal(run('content["home-photos"][0].caption'),'테스트 포트폴리오');
 context.testFile=new Blob([file],{type:'image/jpeg'});context.testFile.name='sample.jpeg';
 await run('addPhotos([testFile])');assert.equal(run('content["home-photos"].length'),initial.content['home-photos'].length+1);
 run('active="home-videos";render();openEditor(null)');get('video-url').value='https://youtu.be/z8XwNPiiVvk';get('caption').value='새 영상';get('edit-form').onsubmit(event);assert.equal(run('content["home-videos"][0].video'),'https://www.youtube.com/watch?v=z8XwNPiiVvk');
 run('active="settings";render()');get('settings').oninput({target:{name:'phone',value:'010-1234-5678'}});
 await confirmPublish();assert.equal(head,next);assert.equal(updateBody.force,false);assert.equal(commitBody.parents[0],base);assert.equal(treeBody.base_tree,tree);assert.equal(treeBody.tree.length,3);assert(!run('draft'));
 const edited=JSON.parse(treeBody.tree.find(x=>x.path==='content.json').content),editedSettings=JSON.parse(treeBody.tree.find(x=>x.path==='settings.json').content);
 await new Promise(setImmediate);assert(get('deployment-status').textContent.includes('대기 중'));assert(timer);
 deployed={content:edited,settings:editedSettings};const check=timer.fn;timer=null;await check();assert.equal(get('deployment-status').textContent,'홈페이지 반영 완료');
 assert.equal(editedSettings.phone,'010-1234-5678');assert.equal(edited['home-photos'].length,initial.content['home-photos'].length+1);assert.equal(edited['home-photos'][1].caption,'테스트 포트폴리오');
 assert(Buffer.from(uploaded.content,'base64').subarray(0,2).equals(Buffer.from([255,216])));
 const mockOutput={content:edited,settings:editedSettings,asset:{path:treeBody.tree.find(x=>x.path.startsWith('site/assets')).path,content:uploaded.content}};
 if(process.env.ADMIN_TEST_OUTPUT)fs.writeFileSync(process.env.ADMIN_TEST_OUTPUT,JSON.stringify(mockOutput));
 // Concurrent edit must not write a blob, tree, commit or ref.
 run('settings.phone="010-2345-6789";changed()');head='f'.repeat(40);const n=calls.filter(x=>x[0]!=='GET').length;
 await confirmPublish();assert(get('notice').textContent.includes('다른 관리자 또는 깨비'));assert.equal(calls.filter(x=>x[0]!=='GET').length,n);
 run('restore()');assert.equal(run('settings.phone'),'010-1234-5678');assert(!run('draft'));
 assert.equal(run('cleanVideo("https://evil.example/watch?v=z8XwNPiiVvk")'),null);
 assert.equal(run('cleanVideo("https://www.youtube.com/shorts/z8XwNPiiVvk")'),'https://www.youtube.com/watch?v=z8XwNPiiVvk');
 run('settings.cover=[]');assert.throws(()=>run('validate()'),/대표 이미지/);
 run('restore()');await get('logout').onclick();assert.equal(run('token'),'');
 console.log('PASS: demo, scoped-key login, direct order, drag, first/last, filter jump, independent mobile picks, deployment confirmation, image upload, video, settings, atomic publish, conflict guard, reset, validation, logout');
})().catch(e=>{console.error(e);process.exitCode=1});
