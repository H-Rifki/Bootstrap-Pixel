const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const script=fs.readFileSync(__dirname+'/../root/www/luci-static/bootstrap-pixel/pixel.js','utf8');
const store={};
class Element {
 constructor(tag) {this.tag=tag;this.children=[];this.dataset={};this.style={setProperty(k,v){this[k]=v;}};}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=items;}
 setAttribute(k,v){this[k]=v;}
 click(){this.onclick();}
 close(){this.open=false;}
 showModal(){this.open=true;}
 focus(){}
 getContext(){return {drawImage(){}};}
 toDataURL(){return 'data:image/webp;base64,YWJj';}
}
function start(){
 const opener=new Element('button'),root=new Element('html'),body=new Element('body');
 const media={matches:true,addEventListener(t,f){this.notify=f;}};
 const document={documentElement:root,body,createElement:t=>new Element(t),addEventListener:(t,f)=>f(),getElementById:()=>opener};
 vm.runInNewContext(script,{document,location:{hash:''},matchMedia:()=>media,localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},createImageBitmap:async()=>({width:400,height:200,close(){}})});
 opener.click();
 const dlg=body.children[0];
 function flatten(node){return typeof node==='string'?[]:[node,...node.children.flatMap(flatten)];}
 function find(txt){return flatten(dlg).find(n=>n.children.includes(txt));}
 function field(txt){return dlg.children.find(n=>n.tag==='label'&&n.children[0].children[0]===txt).children[1];}
 return {root,media,find,field,dlg,opener};
}
(async()=>{
 const a=start();
 assert.equal(a.root.dataset.darkmode,'false');
 assert.equal(a.root.style['--bp-logo'],'0.15');
 assert.equal(a.root.style['--bp-panel'],'rgba(255,255,255,0.75)');
 assert.equal(a.field('Font family').children.length,15);
 const scheme=a.field('Color scheme');
 scheme.value='Auto';scheme.onchange();assert.equal(a.root.dataset.darkmode,'true');
 a.media.matches=false;a.media.notify();assert.equal(a.root.dataset.darkmode,'false');
 const tr=a.field('Transparent panels');tr.checked=false;tr.onchange();
 assert.equal(a.root.style['--bp-panel'],'rgba(255,255,255,1)');
 a.find('Cancel').click();a.opener.click();
 assert.equal(a.field('Transparent panels').checked,true);
 const upload=a.field('Choose image');
 upload.files=[{type:'image/svg+xml',size:10}];await upload.onchange();
 assert.equal(a.field('Background image').value,'Hornet Logo');
 upload.files=[{type:'image/jpeg',size:1030}];await upload.onchange();
 assert.equal(a.field('Background image').value,'Custom Image');
 assert.match(a.root.style['--bp-art'],/data:image/);
 const hex=a.field('Custom HEX').children[1];hex.value='#A854DE';hex.oninput();
 a.find('Save & Apply').click();
 const b=start();
 assert.equal(b.field('Background image').value,'Custom Image');
 assert.equal(b.root.style['--bp-accent'],'#A854DE');
 b.find('Remove Image').click();b.find('Save & Apply').click();
 const c=start();assert.equal(c.field('Background image').value,'Hornet Logo');
 c.find('Reset').click();c.find('Save & Apply').click();
 assert.equal(start().root.style['--bp-accent'],'#83E6BD');
 console.log('PASS: Light, Auto, transparency, fonts, cancel, image validation and persistence, custom color, removal and reset.');
})().catch(e=>{console.error(e);process.exitCode=1;});
