/* Bootstrap Pixel. All preferences stay on this browser and origin. */
(() => {
  'use strict';
  const key = 'bootstrap-pixel.v1';
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const fonts = {
    roboto:'Roboto', inter:'Inter', poppins:'Poppins', montserrat:'Montserrat',
    nunito:'Nunito', 'open-sans':'Open Sans', ubuntu:'Ubuntu', audiowide:'Audiowide',
    'bebas-neue':'Bebas Neue', pacifico:'Pacifico', 'dm-mono':'DM Mono',
    'bodoni-moda':'Bodoni Moda', bungee:'Bungee', pressstart2p:'Press Start 2P',
    system:'System Default'
  };
  const colors = ['83E6BD','70B4FF','899AFF','C58BFD','E9A1FF','FF91B6','FF807E','FFAB54',
    'FFED68','B5F55D','56D96C','46F1D3','36D4CF','37C5FA','5785F8','9858F6'];
  const defaults = Object.freeze({scheme:'Light',accent:'#83E6BD',font:'roboto',size:16,
    weight:400,source:"Hornet Logo",image:"",fit:"Cover",background:true,opacity:15,transparent:true,transparency:25,
    buttons:'Smooth',refresh:'Smooth',menu:'Smooth',speed:'Normal'});
  const validHex = s => typeof s === 'string' && /^#[a-f0-9]{6}$/i.test(s);
  function normalize(input) {
    const out = {...defaults};
    for (const [k,v] of Object.entries(input || {})) {
      if (k==='image' && typeof v==='string' && v.length<1600000 && /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) out.image=v;
      if (k==='source' && ['Hornet Logo','Custom Image'].includes(v)) out.source=v;
      if (k==='fit' && ['Cover','Contain','Stretch'].includes(v)) out.fit=v;
      if (k === 'accent' && validHex(v)) out[k]=v.toUpperCase();
      if (k === 'font' && Object.hasOwn(fonts,v)) out[k]=v;
      if (k === 'scheme' && ['Auto','Dark','Light'].includes(v)) out[k]=v;
      if (k === 'speed' && ['Slow','Normal','Fast'].includes(v)) out[k]=v;
      if (['buttons','menu','refresh'].includes(k) && ['Smooth','Normal'].includes(v)) out[k]=v;
      if (['background','transparent'].includes(k) && typeof v==='boolean') out[k]=v;
      if (k==='weight' && [300,400,500,600,700].includes(v)) out[k]=v;
      if (k==='size' && Number.isInteger(v) && v>=12 && v<=20) out[k]=v;
      if (['opacity','transparency'].includes(k) && Number.isInteger(v) && v>=0 && v<=100) out[k]=v;
    }
    return out;
  }
  let saved={...defaults};
  try { saved=normalize(JSON.parse(localStorage.getItem(key))); } catch (_) {}
  let state={...saved};
  function apply() {
    const night=state.scheme==='Dark'||(state.scheme==='Auto' && dark.matches);
    const rgb=state.accent.slice(1).match(/../g).map(s=>parseInt(s,16));
    const mix=(base,n)=>rgb.map((v,i)=>Math.round(v*n+base[i]*(1-n)));
    const css=a=>'rgb('+a.join(',')+')';
    const tint=mix(night?[20,27,30]:[255,255,255],night ? .18 : .31);
    const fg=night ? mix([255,255,255],.47) : mix([0,0,0],.35);
    const lum=rgb.map(v=>v/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    const set=(k,v)=>root.style.setProperty('--'+k,String(v));
    root.dataset.darkmode=String(night);
    root.dataset.bpButtons=state.buttons;
    root.dataset.bpRefresh=state.refresh;
    root.dataset.bpMenu=state.menu;
    set('bp-duration',({Slow:320,Normal:180,Fast:95})[state.speed]+'ms');
    set('bp-accent',state.accent);
    set('bp-contrast',lum[0]*.2126+lum[1]*.7152+lum[2]*.0722>.179?'#080b0a':'#fff');
    set('bp-bar',css(mix([4,12,15],.26)));
    set('bp-band',css(tint));
    set('bp-fg',css(fg));
    const custom=state.source==='Custom Image' && state.image;
    set('bp-art',custom?'url("'+state.image+'")':'url("/luci-static/bootstrap-pixel/hornet.png")');
    set('bp-fit',custom?({Cover:'cover',Contain:'contain',Stretch:'100% 100%'})[state.fit]:'min(78vw,78vh) auto');
    set('bp-logo',state.background?state.opacity/100:0);
    set('bp-panel','rgba('+(night?'23,32,35':'255,255,255')+','+(state.transparent?1-state.transparency/100:1)+')');
    set('bp-family',(state.font==='system'?'':'bp-'+state.font+',')+'system-ui,sans-serif');
    set('bp-size',state.size+'px');
    set('bp-weight',state.weight);
    set('bp-leading',['pacifico','pressstart2p'].includes(state.font)?1.85:1.45);
    for (const level of ['high','medium','low']) set('primary-color-'+level,css(fg));
    set('on-primary-color',night?'#121719':'#fff');
  }
  apply();
  dark.addEventListener('change',apply);
  document.addEventListener('DOMContentLoaded',()=>{
    const open=document.getElementById('bp-open');
    if (!open) return;
    const el=(tag,props={},...children)=>{
      const node=Object.assign(document.createElement(tag),props);
      node.append(...children);
      return node;
    };
    const dialog=el('dialog',{id:'bp-dialog'});
    dialog.setAttribute('aria-labelledby','bp-title');
    document.body.append(dialog);
    let generation=0;
    const cancel=()=>{generation++; state={...saved};apply();dialog.close(); };
    dialog.oncancel=e=>{e.preventDefault();cancel();};
    function render() {
      const epoch=++generation;
      const sample=el('div',{className:'bp-example'},'HornetWrt · Wi-Fi 5 GHz · 192.168.1.1');
      
      const error=el('div',{role:'alert'});
      
      dialog.replaceChildren(el('div',{className:'bp-heading'},
        el('strong',{id:'bp-title'},'Bootstrap Pixel'),el('button',{type:'button',title:'Cancel',onclick:cancel},'×')),sample);
      const title=t=>dialog.append(el('strong',{className:'bp-heading'},t));
      const row=(t,ctrl)=>dialog.append(el('label',{className:'bp-row'},el('span',{},t),ctrl));
      const update=(k,v)=>{state[k]=v;apply();};
      function select(t,k,list){
        const ctrl=el('select');
        for(const [value,name] of Object.entries(list)){
          const opt=el('option',{value},name);
          if(k==='font' && value!=='system')opt.style.fontFamily='bp-'+value+',sans-serif';
          ctrl.append(opt);
        }
        ctrl.value=String(state[k]);
        ctrl.onchange=()=>{
          update(k,typeof defaults[k]==='number'?Number(ctrl.value):ctrl.value);
          
        };
        row(t,ctrl);
      }
      const options=names=>Object.fromEntries(names.map(v=>[v,v]));
      title('Appearance');
      select('Color scheme','scheme',options(['Light','Dark','Auto']));
      const palette=el('div',{className:'bp-palette'});
      const hex=el('input',{type:'text',maxLength:7,spellcheck:false,title:'HEX color'});
      const picker=el('input',{type:'color',title:'Custom color'});
      function shade(v){
        if(!validHex(v))return;
        update('accent',v.toUpperCase());hex.value=state.accent;picker.value=v;
        for(const b of palette.children)b.setAttribute('aria-pressed',String(b.title===state.accent));
        error.textContent='';
      }
      for(const code of colors) {
        const b=el('button',{type:'button',title:'#'+code,onclick:()=>shade('#'+code)});
        b.setAttribute('aria-label','#'+code);
        b.style.backgroundColor='#'+code;
        palette.append(b);
      }
      picker.oninput=()=>shade(picker.value);
      hex.oninput=()=>{if(validHex(hex.value))shade(hex.value);};
      dialog.append(el('div',{className:'bp-row'},'Accent color',palette));
      row('Custom HEX',el('span',{className:'bp-inline'},picker,hex));
      shade(state.accent);
      select('Font family','font',fonts);
      select('Font size','size',Object.fromEntries(Array.from({length:9},(_,i)=>[12+i,(12+i)+' px'])));
      select('Font weight','weight',{300:'Light',400:'Regular',500:'Medium',600:'Semi Bold',700:'Bold'});
      title('Background');
      function pair(label,flag,t,k){
        const value=el('output',{},state[k]+'%');
        const range=el('input',{type:'range',min:0,max:100,value:state[k],disabled:!state[flag]});
        const check=el('input',{type:'checkbox',checked:state[flag]});
        check.onchange=()=>{range.disabled=!check.checked;update(flag,check.checked);};
        range.oninput=()=>{value.textContent=range.value+'%';update(k,Number(range.value));};
        row(label,check);row(t,el('span',{className:'bp-inline'},range,value));
      }
      const img=el('img',{className:'bp-preview',alt:'Background preview'});
      const upload=el('input',{type:'file',accept:'image/png,image/jpeg,image/webp'});
      const remove=el('button',{type:'button'},'Remove Image');
      const restore=el('button',{type:'button'},'Hornet Logo');
      const info=el('p',{role:'status'});
      const source=el('select');
      for(const name of ['Hornet Logo','Custom Image'])source.append(el('option',{value:name},name));
      source.onchange=()=>{update('source',source.value);refreshImage();};
      function refreshImage(){
        const custom=state.source==='Custom Image' && state.image;
        img.src=custom || '/luci-static/bootstrap-pixel/hornet.png';
        source.value=state.source;
        remove.disabled=!state.image;
        info.textContent=custom?'Custom image stored in this browser only.':'Choose a JPEG, PNG or WebP up to 10 MB. Photos stay in this browser.';
      }
      let reading=false;
      upload.onchange=async()=>{
        const file=upload.files[0];
        if (!file) return;
        reading=true;upload.disabled=true;
        info.textContent='Preparing preview…';
        let bitmap;
        try{
          if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10485760)
            throw Error('Choose a JPEG, PNG or WebP up to 10 MB.');
          bitmap=await createImageBitmap(file);
          if(epoch!==generation)return;
          const ratio=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
          const canvas=document.createElement('canvas');
          canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
          canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
          canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
          let data=canvas.toDataURL('image/webp',.84);
          if(!data.startsWith('data:image/webp;')||data.length>=1600000)
            data=canvas.toDataURL('image/jpeg',.72);
          if(!normalize({image:data}).image)throw Error('Choose a smaller image.');
          state.image=data;state.source='Custom Image';state.background=true;
          apply(); const y=dialog.scrollTop;render();dialog.scrollTop=y;
        }catch(e){info.textContent=e.message || 'Could not load this image.';}
        finally{if(bitmap)bitmap.close();upload.disabled=false;upload.value='';reading=false;}
      };
      remove.onclick=()=>{state.image='';state.source='Hornet Logo';apply();refreshImage();};
      restore.onclick=()=>{update('source','Hornet Logo');refreshImage();};
      row('Background image',source);
      dialog.append(img);
      row('Choose image',upload);
      dialog.append(info,el('div',{className:'bp-row'},restore,remove));
      refreshImage();
      select('Image fit','fit',options(['Cover','Contain','Stretch']));
      pair('Show background','background','Background opacity','opacity');
      pair('Transparent panels','transparent','Panel transparency','transparency');
      title('Motion');
      for(const [k,t] of [['buttons','Button presses'],['refresh','Page refresh'],['menu','Menu transitions']])
        select(t,k,options(['Normal','Smooth']));
      select('Animation speed','speed',options(['Slow','Normal','Fast']));
      dialog.append(el('p',{},'Motion does not change the refresh interval. Preferences are saved in this browser.'),error);
      const save=()=>{
        if(reading){error.textContent='Wait for the preview to finish.';return;}
        if(state.source==='Custom Image'&&!state.image){error.textContent='Choose an image or select Hornet Logo.';upload.focus();return;}
        if(!validHex(hex.value)){error.textContent='Enter a color such as #83E6BD.';hex.focus();return;}
        try{localStorage.setItem(key,JSON.stringify(state));}
        catch(_){error.textContent='Browser storage is unavailable. Enable site storage to save.';return;}
        saved={...state};dialog.close();
      };
      dialog.append(el('div',{className:'bp-footer'},
        el('button',{onclick:()=>{state={...defaults};apply();render();dialog.scrollTop=0;}},'Reset'),
        el('button',{onclick:cancel},'Cancel'),el('button',{className:'bp-save',onclick:save},'Save & Apply')));
    }
    open.onclick=()=>{render();dialog.showModal();dialog.scrollTop=0;};
    if(location.hash==='#bootstrap-pixel')open.click();
  });
})();
