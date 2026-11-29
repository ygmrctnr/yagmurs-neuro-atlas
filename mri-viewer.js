
(()=>{'use strict';
  const $$=(sel,ctx=document)=>Array.from(ctx.querySelectorAll(sel));
  const shell=document.getElementById('brain-atlas-app-shell');
  const stage=document.getElementById('ba-stage');
  if(!shell||!stage)return;
  // Retain the exact v1.152.48 3D renderer, source colors, materials, lights,
  // anatomical coordinates, camera and right inspector. This upgrade is UI-only.
  const picker=document.createElement('div');
  picker.id='fold-v9-view-picker'; picker.setAttribute('role','tablist');
  picker.setAttribute('aria-label','Brain atlas presentation');
  picker.innerHTML='<button role="tab" type="button" aria-selected="true" id="fold-v9-3d" aria-controls="ba-brain-canvas">3D Brain</button><button role="tab" type="button" aria-selected="false" id="fold-v9-mri" aria-controls="fold-v9-mri-layer">MRI</button>';
  const mri=document.createElement('section');mri.className='fold-v9-mri-layer';mri.id='fold-v9-mri-layer';
  mri.setAttribute('aria-label','MRI reference viewer');
  mri.innerHTML=`<header class="fold-v9-mri-head"><div><span class="fold-v9-kicker">REAL ANATOMICAL REFERENCE · T1</span><h2>Explore MRI</h2><p>Three linked views of an MNI152 reference MRI. This is not the individual used for the 3D atlas.</p></div><div class="fold-v9-mri-plane" role="group" aria-label="MRI plane"><button type="button" data-v9-plane="multi" aria-pressed="true">Multiplanar</button><button type="button" data-v9-plane="axial" aria-pressed="false">Axial</button><button type="button" data-v9-plane="coronal" aria-pressed="false">Coronal</button><button type="button" data-v9-plane="sagittal" aria-pressed="false">Sagittal</button></div></header><div class="fold-v9-mri-main"><canvas aria-label="Multiplanar anatomical MRI" id="fold-v9-mri-canvas"></canvas><div class="fold-v9-mri-alert" id="fold-v9-mri-alert" role="status"><strong>MRI reference ready to load</strong><p>The reference image loads the first time you open MRI.</p></div></div><footer class="fold-v9-mri-foot"><div><b id="fold-v9-mri-selected">No structure selected</b><small>Approximate atlas coordinates across different MNI templates; not a 3D-to-MRI registration or patient scan.</small></div><div class="fold-v9-mri-tools"><button type="button" id="fold-v9-mri-reset">Reset MRI</button><button type="button" id="fold-v9-mri-save">Save PNG</button><button type="button" id="fold-v9-mri-retry" hidden>Retry</button><a target="_blank" rel="noopener noreferrer" href="https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009">MRI source</a></div></footer>`;
  stage.appendChild(mri);
  const nav=shell.querySelector('.ba-head-actions')||shell.querySelector('.ba-header')||shell;
  nav.appendChild(picker);
  const brainButton=picker.querySelector('#fold-v9-3d'),mriButton=picker.querySelector('#fold-v9-mri');
  const alert=mri.querySelector('#fold-v9-mri-alert');
  const retry=mri.querySelector('#fold-v9-mri-retry');
  const selected=mri.querySelector('#fold-v9-mri-selected');
  const canvas=mri.querySelector('#fold-v9-mri-canvas');
  const controls=window.YNAMRIControls(mri);
  const sidebar=document.createElement('aside');sidebar.className='yna-mri-sidebar';sidebar.setAttribute('aria-label','MRI controls');
  const foot=mri.querySelector('.fold-v9-mri-foot');
  sidebar.append(foot,mri.querySelector('.yna-mri-controls'));mri.append(sidebar);
  const toolbar=document.createElement('div');toolbar.className='yna-mri-toolbar';
  toolbar.append(mri.querySelector('#fold-v9-mri-reset'),mri.querySelector('#fold-v9-mri-save'));
  mri.querySelector('.fold-v9-mri-head').append(toolbar);
  alert.append(retry);
  const resetButton=mri.querySelector('#fold-v9-mri-reset'),saveButton=mri.querySelector('#fold-v9-mri-save');
  function setReady(ready){resetButton.disabled=!ready;saveButton.disabled=!ready;sideSelect.disabled=!ready||!window.YNAMRINavigation.resolve(targets?.structures,structureName(),sideSelect.value);for(const b of $$('[data-v9-plane]',mri))b.disabled=!ready;}

  let mode='brain',nv=null,loadTask=null,plane='multi',reference='MNI152';
  function announce(title,msg){alert.hidden=false;alert.querySelector('strong').textContent=title;alert.querySelector('p').textContent=msg}
  function structureName(){
    const p=window.FOLD_V146_PANEL_STATE?.selected||window.FOLD_V145_PANEL_STATE?.selected;
    if(p?.name)return String(p.name);
    const active=shell.querySelector('#ba-reference-browser .ba-ref-item.active');
    if(active?.dataset.refItem)return String(active.dataset.refItem);
    const h=shell.querySelector('#ba-selection h3, #ba-selection h2');
    const label=h?.textContent?.trim();
    if(label&&!/Click any structure|Select a structure/i.test(label))return label;
    return 'No structure selected';
  }
  let last='',targets=null,lastTarget='';
  const targetStatus=document.createElement('p');targetStatus.className='yna-mri-target-status';targetStatus.setAttribute('role','status');
  selected.after(targetStatus);
  const targetTools=document.createElement('div');targetTools.className='fold-v9-mri-tools';
  targetTools.innerHTML='<label>Locate hemisphere <select aria-label="MRI target hemisphere"><option value="left">Left</option><option value="right">Right</option></select></label><button type="button">Locate selection</button>';
  targetStatus.after(targetTools);
  const sideSelect=targetTools.querySelector('select'),locateButton=targetTools.querySelector('button');setReady(false);locateButton.disabled=true;
  function currentSide(){try{return baV161Hemisphere==='right'?'right':'left'}catch(_){return 'left'}}
  function focusSelection(force=false){
    const name=structureName(),target=window.YNAMRINavigation.resolve(targets?.structures,name,sideSelect.value);
    if(!targets){locateButton.disabled=true;targetStatus.textContent='Reference target data is loading…';return false;}
    locateButton.disabled=!target||!nv;sideSelect.disabled=!target||!nv;
    if(!target){lastTarget='';targetStatus.textContent=name==='No structure selected'?'Choose a structure, such as Thalamus, in Brain Atlas first. Left / Right then locates its reference counterpart.':'No atlas reference coordinate for this structure. Crosshair remains at the previous position.';return false;}
    targetStatus.textContent=target.name+' · '+(target.hemisphere==='right'?'RIGHT':'LEFT')+' hemisphere · RAS '+target.mm.map(v=>Number(v).toFixed(1)).join(', ')+' mm. Approximate template landmark; no validated atlas-to-MRI registration.';
    if(!nv)return false;
    const key=name+'|'+target.hemisphere;if(!force&&lastTarget===key)return true;
    const frac=Array.from(nv.mm2frac(target.mm));
    if(frac.length<3||frac.slice(0,3).some(x=>!Number.isFinite(x)||x<0||x>1)){targetStatus.textContent='Reference target is outside this MRI. Navigation was not applied.';return false;}
    nv.scene.crosshairPos=frac.slice(0,3);nv.setPan2Dxyzmm([0,0,0,nv.scene.pan2Dxyzmm[3]]);nv.createOnLocationChange?.();nv.drawScene();controls.sync();lastTarget=key;return true;
  }
  sideSelect.addEventListener('change',()=>focusSelection(true));locateButton.addEventListener('click',()=>focusSelection(true));
  function syncName(){const name=structureName();if(name!==last){last=name;selected.textContent=name;sideSelect.value=currentSide();lastTarget='';}if(mode==='mri')focusSelection();}
  // Provide an explicit route without moving the 3D camera or stealing the active tab.
  const locate3D=document.createElement('button');locate3D.type='button';locate3D.className='yna-open-selection-mri';locate3D.textContent='View selection in MRI';
  locate3D.addEventListener('click',()=>{lastTarget='';setMode('mri')});
  shell.querySelector('#ba-selection')?.after(locate3D);

  shell.addEventListener('fold:atlas-state',()=>{if(mode==='mri')syncName()});
  const observer=new MutationObserver(()=>{if(mode==='mri')syncName();});
  const inspect=shell.querySelector('#ba-selection');if(inspect)observer.observe(inspect,{childList:true,subtree:true,characterData:true});
  const browser=shell.querySelector('#ba-reference-browser');if(browser)observer.observe(browser,{attributes:true,subtree:true,attributeFilter:['class']});
  function renameReferenceTitles(){
    for(const row of $$('.ba-ref-item',shell)){
      const name=row.dataset.refItem||'';if(!name)continue;
      if(/sulcus|fissure|calcarine|cingulate|sylvian/i.test(name)){
        row.dataset.foldV9Sulcus='true';
        row.title=name;
        const ctrl=row.querySelector('button:not(.ba-ref-eye)');if(ctrl&&!ctrl.hasAttribute('aria-label'))ctrl.setAttribute('aria-label','Select '+name);
      }
    }
  }
  const refHost=shell.querySelector('.ba-right');
  if(refHost)new MutationObserver(renameReferenceTitles).observe(refHost,{childList:true,subtree:true});
  renameReferenceTitles();
  function selectPlane(next){plane=next;for(const b of $$('[data-v9-plane]',mri))b.setAttribute('aria-pressed',String(b.dataset.v9Plane===next));
    if(nv){const types={axial:nv.sliceTypeAxial,coronal:nv.sliceTypeCoronal,sagittal:nv.sliceTypeSagittal,multi:nv.sliceTypeMultiplanar};nv.setSliceType(types[next]);nv.drawScene?.()}}
  $$('[data-v9-plane]',mri).forEach(b=>b.addEventListener('click',()=>selectPlane(b.dataset.v9Plane)));
  async function loadLibrary(){
    if(window.niivue?.Niivue)return window.niivue.Niivue;
    if(window.Niivue)return window.Niivue;
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='vendor/niivue-0.68.2.umd.js';
      script.onload=resolve;script.onerror=()=>reject(new Error('NiiVue library download failed'));document.head.appendChild(script);
      setTimeout(()=>reject(new Error('NiiVue library timed out')),18000);
    });
    if(!(window.niivue?.Niivue||window.Niivue))throw new Error('NiiVue library is unavailable');
    return window.niivue?.Niivue||window.Niivue;
  }
  // Use the compact NIfTI payload on HTTPS; file:// pages cannot use fetch() in most browsers.
  // The supplied offline JavaScript data is only loaded on demand when a local file is opened.
  function loadLocalScript(src,check){
    if(check())return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=src;
      script.onload=()=>check()?resolve():reject(new Error('Invalid local MRI file: '+src));
      script.onerror=()=>reject(new Error('Missing local MRI file: '+src));
      document.head.appendChild(script);
    });
  }
  async function loadTargets(){
    if(window.FOLD_MRI_TARGETS?.structures)return window.FOLD_MRI_TARGETS;
    if(location.protocol!=='file:'){
      try{
        const r=await fetch('data/mri/targets.json');
        if(r.ok){const data=await r.json();if(data?.structures)return data;}
      }catch(e){console.info('[MRI] Switching to packaged target data:',e?.message||e)}
    }
    await loadLocalScript('data/mri/targets.js',()=>!!window.FOLD_MRI_TARGETS?.structures);
    return window.FOLD_MRI_TARGETS;
  }
  function decodeEmbeddedMRI(b64){
    if(!b64||typeof b64!=='string')throw new Error('Local MRI image is empty');
    const binary=atob(b64),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    // Free the large Base64 string after decoding; keep memory use reasonable.
    window.FOLD_MRI_VOLUME_B64=null;
    return bytes.buffer;
  }
  async function loadVolumeBuffer(){
    if(location.protocol!=='file:'){
      try{
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
        try{
          const response=await fetch('data/mri/mni152-symmetric-t1.nii.gz',{signal:controller.signal});
          if(!response.ok)throw new Error('HTTP '+response.status);
          const bytes=await response.arrayBuffer();
          if(bytes.byteLength<1024)throw new Error('MRI image is incomplete');
          return bytes;
        }finally{clearTimeout(timer)}
      }catch(e){console.info('[MRI] Switching to packaged offline volume:',e?.message||e)}
    }
    await loadLocalScript('data/mri/mni152-symmetric-t1.b64.js',()=>!!window.FOLD_MRI_VOLUME_B64);
    return decodeEmbeddedMRI(window.FOLD_MRI_VOLUME_B64);
  }
  async function initializeMRI(){
    if(nv)return nv;if(loadTask)return loadTask;
    retry.hidden=true;setReady(false);announce('Loading MRI','Connecting to the MNI152 anatomical reference…');
    loadTask=(async()=>{
      try{
        targets=await loadTargets();syncName();
        const Niivue=await loadLibrary();
        const viewer=new Niivue({backColor:[0.045,0.030,0.065,1],isResizeCanvas:true,show3Dcrosshair:false,crosshairWidth:2,crosshairColor:[0.35,0.95,0.85,1],fontColor:[0.85,0.9,0.96,1]});
        await viewer.attachTo('fold-v9-mri-canvas');
        const bytes=await loadVolumeBuffer();
        // Load from memory, avoiding blob: URL + fetch() restrictions under file://.
        await viewer.loadFromArrayBuffer(bytes,'MNI152.nii.gz');
        if(!viewer.volumes?.length)throw new Error('MRI image loaded without a valid volume');
        reference='ICBM 2009c symmetric · approximate Allen landmark lookup';
        nv=viewer;controls.attach(nv,reference);selectPlane(plane);lastTarget='';syncName();alert.hidden=true;retry.hidden=true;setReady(true);
        nv.resizeListener?.();nv.drawScene?.();return nv;
      }catch(e){console.error('[MRI] Initialization failed:',e);nv=null;controls.detach();setReady(false);locateButton.disabled=true;retry.hidden=false;announce('MRI unavailable',String(e?.message||'Reference could not load')+'. Check the accompanying data/mri folder and try Retry.');return null}
      finally{loadTask=null}
    })();return loadTask;
  }
  function setMode(next){if(next!=='brain'&&next!=='mri')return;mode=next;shell.classList.toggle('fold-v9-show-mri',next==='mri');
    brainButton.setAttribute('aria-selected',String(next==='brain'));mriButton.setAttribute('aria-selected',String(next==='mri'));
    if(next==='mri'){sideSelect.value=currentSide();lastTarget='';syncName();initializeMRI().then(()=>{if(mode==='mri'){nv?.resizeListener?.();focusSelection();nv?.drawScene?.()}})}
  }
  brainButton.addEventListener('click',()=>setMode('brain'));mriButton.addEventListener('click',()=>setMode('mri'));
  picker.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const n=e.key==='ArrowLeft'||e.key==='Home'?'brain':'mri';e.preventDefault();setMode(n);(n==='brain'?brainButton:mriButton).focus()});
  retry.addEventListener('click',()=>{if(!loadTask)initializeMRI()});
  mri.querySelector('#fold-v9-mri-reset').addEventListener('click',()=>{selectPlane('multi');try{controls.reset();lastTarget=structureName()+'|'+sideSelect.value;targetStatus.textContent='MRI reset to centre. Use Locate selection to return to the selected structure.'}catch(e){console.warn('MRI reset',e)}});
  mri.querySelector('#fold-v9-mri-save').addEventListener('click',()=>{
    if(!nv){announce('MRI not loaded','Open MRI first.');return}
    try{nv.drawScene();canvas.toBlob(blob=>{if(!blob){announce('Export unavailable','The browser could not create a PNG. Please retry.');return;}const uri=URL.createObjectURL(blob);const a=document.createElement('a');a.href=uri;a.download='yagmur-neuro-atlas-'+plane+'-MNI152.png';a.click();setTimeout(()=>URL.revokeObjectURL(uri),1000)},'image/png')}catch(e){announce('Export unavailable',String(e?.message||e))}
  });
  // Reset is the only action that explicitly restores this default set of base anatomy.
  // Never change the 3D camera, tissue colors, sulcal geometry or positions here.
  function revealBaseStructures(){
    const reg=typeof pwAtlasStructureMeshes!=='undefined'?pwAtlasStructureMeshes:null;
    if(!reg?.forEach)return;
    const keys=new Set(['cerebellum_ctx_l','cerebellum_ctx_r','cerebellum_wm_l','cerebellum_wm_r','brainstem','pons','medulla','midbrain']);
    reg.forEach((mesh,key)=>{if(keys.has(String(key).toLowerCase())&&mesh?.isMesh)mesh.visible=true});
  }
  stage.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;
    if(/^(reset|home)$/i.test(b.textContent.trim())||b.hasAttribute('data-fold-reset')){
      setTimeout(revealBaseStructures,180);setTimeout(revealBaseStructures,500)}
  },true);
  // A standalone preview must never fail silently when an upstream source is absent.
  const status=document.getElementById('ba-status');
  setTimeout(()=>{if(!window.THREE||!window.FoldAtlasCompat){
    const hint=document.createElement('div');hint.id='fold-v9-runtime-note';
    hint.innerHTML='<strong>Source connection required</strong><span>This version preserves v1.152.48 anatomy from its published source. Internet access is needed to load its original scripts and meshes.</span><a href="https://fold-geometry-86n0zeseu-ygmrctnr-3098.vercel.app" target="_blank" rel="noopener">Open original atlas</a>';
    stage.appendChild(hint);
  }},14000);
  window.foldAtlasV9={get mode(){return mode},setMode,get mriLoaded(){return!!nv},get reference(){return reference},resetBaseStructures:revealBaseStructures};
})();
