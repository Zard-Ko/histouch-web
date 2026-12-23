const fs=require('fs'),vm=require('vm'),assert=require('assert');
for(let page of ['index','drama']){
 const html=fs.readFileSync('site/'+page+'.html','utf8');
 const original=Array.from(html.split('class="track">')[1].split('</div>')[0].matchAll(/src="([^"]+)"/g),m=>m[1]);
 assert.equal(original.length,20);
 for(let width of [252,180]){
 const children=original.map(src=>({src,getBoundingClientRect:()=>({width})}));
 let tick,animation,frames;
 const track={children,get firstElementChild(){return children[0]},get lastElementChild(){return children.at(-1)},append(){children.push(children.shift())},prepend(){children.unshift(children.pop())},animate(k){frames=k;return animation={}}};
 const controls={'.track':track,'.window':{addEventListener(){}},'[data-back]':{},'[data-next]':{},'[data-play]':{setAttribute(){}},output:{}};
 const box={querySelector:k=>controls[k]};
 const modal={querySelector:()=>({})};
 const document={querySelector:k=>k==='dialog'?modal:null,querySelectorAll:k=>k==='.carousel'?[box]:[]};
 vm.runInNewContext(fs.readFileSync('site/app.js','utf8'),{document,matchMedia:()=>({matches:false}),setInterval:(fn,t)=>{assert.equal(t,3000);tick=fn},clearInterval:()=>tick=null});
 for(let i=1;i<=20;i++){
 tick();assert.equal(frames[1].transform,'translateX(-'+width+'px)');animation.onfinish();assert.equal(children[0].src,original[i%20]);
 }
 controls['[data-play]'].onclick();assert.equal(tick,null);
 controls['[data-back]'].onclick();animation.onfinish();assert.equal(children[0].src,original[19]);
 controls['[data-next]'].onclick();animation.onfinish();assert.equal(children[0].src,original[0]);
 controls['[data-play]'].onclick();assert(tick);
 console.log(page,width,'PASS')
 }
}
