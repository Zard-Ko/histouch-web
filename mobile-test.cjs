const fs=require('fs'),vm=require('vm'),assert=require('assert');
const el=()=>({style:{},setAttribute(){},addEventListener(){},focus(){}});
const count=JSON.parse(fs.readFileSync('settings.json','utf8')).cover.length;
let open=false,images=Array.from({length:count},el);
const map=Object.fromEntries(['toggle','menu','.cover','main','footer','#before','#after','.dial span','b','dialog img'].map(x=>[x,el()]));
const select=k=>map[k];
map['.cover'].querySelector=select;
map['.cover'].querySelectorAll=()=>images;
const document={body:{classList:{toggle:(k,v)=>open=v,contains:()=>open}},getElementById:select,querySelector:select,addEventListener(){}};
const phone={matches:true,addEventListener(){}};
function videoElement(tag){
 return {...el(),tag,events:{},children:[],append(...items){this.children.push(...items)},
  setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},addEventListener(k,fn){this.events[k]=fn},
  replaceWith(node){this.replacement=node},scrollIntoView(){}};
}
const clips=['NBVrQxPxO3I','UrzKHA2mf-8'].map(id=>Object.assign(videoElement('a'),{href:'https://www.youtube.com/watch?v='+id}));
document.querySelectorAll=()=>clips;
document.createElement=videoElement;
vm.runInNewContext(fs.readFileSync('site/mobile.js','utf8'),{document,window:el(),matchMedia:()=>phone,URL});
map.toggle.onclick();assert(open&&map.main.inert);
map.toggle.onclick();assert(!open&&!map.main.inert);
map['#before'].onclick();assert.equal(images[count-1].style.opacity,'1');
map['#after'].onclick();assert.equal(images[0].style.opacity,'1');
for(let i=1;i<=count;i++){map['#after'].onclick();assert.equal(images[i%count].style.opacity,'1')}
console.log('Menu and cover PASS')

const click=(link,opts={})=>{
 let stopped=false;
 link.events.click({preventDefault(){stopped=true},...opts});
 return stopped;
};
assert(!click(clips[0],{ctrlKey:true}));
assert(click(clips[0]));
const first=clips[0].replacement;
assert.equal(first.children[0].tag,'iframe');
assert(first.children[0].src.includes('/embed/NBVrQxPxO3I?playsinline=1'));
assert.equal(first.children[1].children[0].href,clips[0].href);
assert(click(clips[1]));
assert.equal(first.replacement,clips[0]);
const second=clips[1].replacement;
second.children[1].children[1].events.click();
assert.equal(second.replacement,clips[1]);
phone.matches=false;
assert(!click(clips[0]));
console.log('Mobile video, switch, close, fallback and desktop navigation PASS');
