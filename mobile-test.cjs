const fs=require('fs'),vm=require('vm'),assert=require('assert');
const el=()=>({style:{},setAttribute(){},addEventListener(){},focus(){}});
const count=JSON.parse(fs.readFileSync('settings.json','utf8')).cover.length;
let open=false,images=Array.from({length:count},el);
const map=Object.fromEntries(['toggle','menu','.cover','main','footer','#before','#after','.dial span','b','dialog img'].map(x=>[x,el()]));
const select=k=>map[k];
map['.cover'].querySelector=select;
map['.cover'].querySelectorAll=()=>images;
const document={body:{classList:{toggle:(k,v)=>open=v,contains:()=>open}},getElementById:select,querySelector:select,addEventListener(){}};
vm.runInNewContext(fs.readFileSync('site/mobile.js','utf8'),{document,window:el(),matchMedia:el});
map.toggle.onclick();assert(open&&map.main.inert);
map.toggle.onclick();assert(!open&&!map.main.inert);
map['#before'].onclick();assert.equal(images[count-1].style.opacity,'1');
map['#after'].onclick();assert.equal(images[0].style.opacity,'1');
for(let i=1;i<=count;i++){map['#after'].onclick();assert.equal(images[i%count].style.opacity,'1')}
console.log('Menu and cover PASS')
