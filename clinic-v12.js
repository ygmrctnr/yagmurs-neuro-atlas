/* NeuroAtlas v12 — modular, additive Clinic UI and temporal tau-stage visualizer.
   This file intentionally does not alter atlas mesh geometry, MRI or built-in atlas data. */
(function(){
'use strict';
const registry=window.NEURO_CLINIC_REGISTRY||{},disease=registry.alzheimer;
if(!disease)return;
const q=(s,root=document)=>root.querySelector(s);
const qa=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=t=>t*t*(3-2*t);
const prefersReduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
const state={mounted:false,active:false,entering:false,index:0,progress:0,playhead:0,playing:false,timer:null,raf:0,opacityRaf:0,focusRaf:0,seeThrough:false,saved:null,surfaces:[],deep:[],white:[],stageCache:new Map(),colorCache:new Map(),lastPose:NaN,playClock:null,geometryAudit:[],currentWeights:[],currentDeep:{},cortexOpacity:1,renderScene:null,contextFull:false,nearbyNote:'',view:'medial',autoReveal:true,labels:null,selectedItem:null,selectionDirty:false,lastColourKey:"",colourUploads:0};
const shell=()=>q('#brain-atlas-app-shell');
const panel=()=>q('#yna-clinic-panel');
const stageObj=()=>disease.stages[state.index];
const getSurfaces=()=>{try{return typeof pwRealBrainSurfaceMeshes!=='undefined'?pwRealBrainSurfaceMeshes:[]}catch(_){return[]}};
const getDeep=()=>{try{return typeof pwAtlasStructureMeshes!=='undefined'?pwAtlasStructureMeshes:null}catch(_){return null}};
const getFine=()=>{try{return typeof pwTianMeshes!=='undefined'?pwTianMeshes:null}catch(_){return null}};
const getControl=()=>{try{return typeof brainAtlasControls!=='undefined'?brainAtlasControls:null}catch(_){return null}};
const getCamera=()=>{try{return typeof brainAtlasCamera!=='undefined'?brainAtlasCamera:null}catch(_){return null}};
const getCore=()=>{try{return typeof pwAtlasCoreGroup!=='undefined'?pwAtlasCoreGroup:null}catch(_){return null}};
const getRenderer=()=>{try{return typeof brainAtlasRenderer!=='undefined'?brainAtlasRenderer:null}catch(_){return null}};
const getScene=()=>{try{return typeof pwRealBrainScene!=='undefined'?pwRealBrainScene:null}catch(_){return null}};
function papers(){return disease.references.map(p=>`<article class="ync-paper"><a href="https://doi.org/${encodeURIComponent(p.doi)}" rel="noopener noreferrer" target="_blank">${esc(p.title)} ↗</a><small>${esc(p.authors)} · ${esc(p.journal)}, ${p.year} · ${esc(p.kind)}<br>DOI: ${esc(p.doi)}</small><p>${esc(p.relevance)}</p></article>`).join('')}
function makeUI(){
 const host=shell();if(!host||state.mounted)return;
 const main=q('.ba-v163-layout',host);if(!main)return;
 const el=document.createElement('aside');el.id='yna-clinic-panel';el.className='ba-panel';el.setAttribute('aria-label','Alzheimer disease visualization controls');
 el.innerHTML=`<div class="ync-scroll">
   <header class="ync-header"><div class="ync-eyebrow">${esc(disease.category)}</div><h2>${esc(disease.title)}</h2><p class="ync-lead">Explore where tau-related changes may occur. Choose a stage or play the sequence; use MRI guide above to learn how brain structure appears in a scan.</p></header>
   <p class="ync-no-3d-note" role="status">3D graphics could not start in this browser. You can still read the guide below, or choose MRI guide above to explore the scans.</p>
   <div class="ync-controls" aria-label="Progression controls">
    
    <div class="ync-stages" role="group" aria-label="Braak pathology stages">${disease.stages.map((s,i)=>`<button class="ync-stage-btn" type="button" data-ync-stage="${i}" aria-label="${i===0?'Healthy reference':'Braak '+esc(s.short)}" aria-pressed="${i===0}"><span class="ync-stage-kicker">${i===0?'Start':'Braak'}</span><span class="ync-stage-value">${i===0?'Reference':esc(s.short)}</span></button>`).join('')}</div>
    <div class="ync-actions"><button type="button" class="ync-action primary" id="ync-play">Play the progression</button><button type="button" class="ync-action" id="ync-restart">Restart</button></div>
    <div class="ync-scrub" aria-label="Schematic tau staging transition controls, not a time or severity scale"><input id="ync-timeline" type="range" min="0" max="3" step="0.01" value="0" aria-label="Scrub schematic Braak tau-stage transitions"><span id="ync-timeline-current" class="ync-sr-only">Schematic · Healthy</span></div>
    <div class="ync-switches"><label class="ync-switch"><input type="checkbox" role="switch" id="ync-transparency" /> <span>See inside the brain</span></label></div>
   </div>
   <section class="ync-stagehead" aria-live="polite"><h3 id="ync-stage-title"></h3><p class="ync-copy" id="ync-stage-summary"></p></section>
   <section class="ync-section ync-notice-section"><h3>What the person may notice</h3><p class="ync-copy" id="ync-notice"></p></section>
   <section class="ync-section ync-structures-section"><div class="ync-section-heading"><h3><span id="ync-structures-title">Structures involved</span></h3></div><div class="ync-regions" id="ync-regions"></div><button type="button" id="ync-more-regions" class="ync-more-regions" aria-expanded="false" aria-controls="ync-regions" hidden>Show more</button><div class="ync-region-message" id="ync-region-message" role="status"></div><div class="ync-legend" aria-label="Visualization legend"><span><i class="ync-dot"></i> Cortical tau</span><span><i class="ync-dot deep"></i> Deep tau</span><span><i class="ync-dot selected"></i> Selection</span><span class="ync-legend-note">Qualitative colours; other anatomy is context.</span></div></section>
   <details class="ync-disclaimer"><summary>How to read the colours</summary><p>Violet marks cortical tau emphasis; pink marks involved deep structures. Smaller/larger mark illustrative structural volume changes, not measured Braak-specific atrophy. Cyan ventricular emphasis indicates CSF-space expansion, not tau. This is not a diagnostic tool or patient-specific scan.</p></details>
   <details class="ync-secondary"><summary>Display & anatomy</summary><label class="ync-switch ync-auto-switch"><input type="checkbox" id="ync-auto-reveal" checked /> <span>Auto-reveal <small id="ync-visibility-status">Manual control</small></span></label><div class="ync-view-controls"><button type="button" class="ync-action ync-back" id="ync-back">← Return to atlas</button></div>
   <section class="ync-section ync-context-section"><h3>Explore other anatomy</h3><div class="ync-context-tags" id="ync-context-tags"></div><label class="ync-switch ync-full-context"><input type="checkbox" id="ync-all-anatomy" /> Include fine nuclei and all deep structures</label><p class="ync-copy ync-cerebellum-note">Context colours do not imply absence of disease. The cerebellum is not a standard Braak tau-stage target.</p></section></details>
   <details><summary>Go Deeper</summary><h3>What changes in the brain?</h3><p class="ync-copy" id="ync-stage-note"></p><h3>Selected stage in detail</h3><p class="ync-copy" id="ync-detail-summary"></p><p class="ync-copy" id="ync-detail-note"></p><h3>Pathology and clinical staging</h3><p class="ync-copy">${esc(disease.intro)}</p><p class="ync-copy">${esc(disease.biology)}</p><p class="ync-copy">${esc(disease.clinical)}</p><h3>Structural MRI changes (separate from tau)</h3><p class="ync-copy">${esc(disease.structural||'')}</p></details>
   <details><summary>Read About It <span class="ync-label">${disease.references.length} publications</span></summary>${papers()}</details>
   
  </div>`;
 main.appendChild(el);
 const chip=document.createElement('div');chip.className='ync-overlay-chip';chip.id='ync-overlay-chip';chip.innerHTML='<strong>Tau pathology · teaching schematic</strong><span id="ync-overlay-stage">Healthy reference</span>';
 q('.ba-stage',host)?.appendChild(chip);
 // Add Clinic to all existing main navigation groups; no original nav item is removed.
 qa('.yna-main-nav').forEach(nav=>{if(q('.yna-clinic-nav',nav))return;const btn=document.createElement('button');btn.type='button';btn.className='yna-clinic-nav';btn.textContent='Clinic';btn.dataset.ynaNav='clinic';btn.onclick=()=>window.enterNeuroClinic();nav.appendChild(btn)});
 el.addEventListener('click',ev=>{
  if(state.degraded&&ev.target.closest('.ync-controls,.ync-regions,.ync-secondary'))return;
  const s=ev.target.closest('[data-ync-stage]');if(s){stopPlayback();setStage(Number(s.dataset.yncStage));return}
  if(ev.target.closest('#ync-play')){togglePlayback();return}
  if(ev.target.closest('#ync-restart')){restartPlayback();return}
  if(ev.target.closest('#ync-back')){exitClinic();return}
  if(ev.target.closest('#ync-more-regions')){const r=q('#ync-regions',el);r.dataset.expanded=r.dataset.expanded==='true'?'false':'true';updateRegionDisclosure(r);return}
  const view=ev.target.closest('[data-ync-view]');if(view){setClinicView(view.dataset.yncView);return}
  if(ev.target.closest('#ync-focus-stage')){if(state.index===0)setClinicView('medial');else focusRegion(0);return}
  const tag=ev.target.closest('[data-ync-region]');if(tag){focusRegion(Number(tag.dataset.yncRegion));return}
  const context=ev.target.closest('[data-ync-context]');if(context){focusContext(context.dataset.yncContext);return}
 });
 q('#ync-transparency',el).addEventListener('change',ev=>setSeeThrough(ev.target.checked));
 q('#ync-auto-reveal',el).addEventListener('change',ev=>{if(state.opacityRaf)cancelAnimationFrame(state.opacityRaf);state.opacityRaf=0;state.autoReveal=!!ev.target.checked;if(state.autoReveal){state.seeThrough=false;const manual=q('#ync-transparency');if(manual)manual.checked=false;renderPose(state.playhead,true);}else{setSeeThrough(state.seeThrough);renderContent();}});
 q('#ync-all-anatomy',el).addEventListener('change',ev=>{state.contextFull=!!ev.target.checked;updateDeep();});
 q('#ync-timeline',el).addEventListener('input',ev=>{const value=Number(ev.target.value);stopPlayback();state.playClock=null;if(state.raf)cancelAnimationFrame(state.raf);state.raf=0;renderPose(value,true)});
 // Only exit if navigating away; normal camera/interaction controls remain functional.
 document.addEventListener('click',ev=>{if(!state.active&&!state.degraded)return;const dock=ev.target.closest('.ba-v163-dock [data-ba-view],.ba-v163-dock [onclick="brainAtlasHome()"]');if(dock&&state.renderScene){ev.preventDefault();ev.stopImmediatePropagation();if(state.focusRaf)cancelAnimationFrame(state.focusRaf);state.focusRaf=0;state.view=dock.dataset.baView||'left';fitClinic(state.view);renderContent();return;}if(ev.target.closest('#fold-v9-mri')){ev.preventDefault();ev.stopImmediatePropagation();stopPlayback();window.location.href='disease-mri.html';return}const action=ev.target.closest('[onclick]');if(!action)return;const handler=action.getAttribute('onclick')||'';if(/\b(showLandingPage|enterAtlas|enterPathways|enterBrainAtlas)\s*\(/.test(handler)&&!ev.target.closest('#yna-clinic-panel'))exitClinic({navigate:true});},true);
 let pointerStart=null;
 const interrupt=e=>{if(!state.active)return;pointerStart={x:e.clientX,y:e.clientY};if(state.focusRaf){cancelAnimationFrame(state.focusRaf);state.focusRaf=0}};
 const canvas=q('#ba-brain-canvas');canvas?.addEventListener('pointerdown',interrupt,{passive:true});
 canvas?.addEventListener('dblclick',e=>{if(!state.active)return;e.preventDefault();e.stopImmediatePropagation();if(state.focusRaf)cancelAnimationFrame(state.focusRaf);state.focusRaf=0;state.view='left';fitClinic('left');renderContent();},true);
 canvas?.addEventListener('click',e=>{if(!state.active||!state.renderScene||!pointerStart||Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>5)return;pointerStart=null;
  const box=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2),getCamera());
  const deep=ray.intersectObjects(state.deep.filter(x=>x.mesh.visible).map(x=>x.mesh),false),cortex=ray.intersectObjects(state.surfaces.map(x=>x.mesh),false);
  const hit=state.cortexOpacity<.55?(deep[0]||cortex[0]):[deep[0],cortex[0]].filter(Boolean).sort((a,b)=>a.distance-b.distance)[0];if(!hit){clearSelection();return;}
  const surf=state.surfaces.findIndex(s=>s.mesh===hit.object),deepHit=state.deep.find(d=>d.mesh===hit.object);let item=null;
  if(surf>=0){const id=window.FoldCorticalPicking?.fromHit(hit);const meta=PW_EMBEDDED_ATLAS.regions.find(r=>r.id===id);if(meta&&id>0&&meta.name!=='Medial_wall')item={label:meta.name.replace(/_/g,' '),region:meta.name,meshIndex:surf,kind:'context'};}
  else if(deepHit)item={label:hit.object.userData?.atlasName||deepHit.key.replace(/_/g,' '),key:deepHit.key,kind:'context'};
  if(item)selectAnatomy(item,false);else clearSelection();
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.playing)stopPlayback()});
 state.mounted=true;renderContent();
}
function captureVisual(){
 const camera=getCamera(),controls=getControl();
 const copy={mode:typeof brainAtlasMode!=='undefined'?brainAtlasMode:'natural',layers:typeof brainAtlasLayerState!=='undefined'?{...brainAtlasLayerState}:null,opacity:(typeof baV161CortexOpacity!=='undefined'?baV161CortexOpacity:.94),hemi:(typeof baV161Hemisphere!=='undefined'?baV161Hemisphere:'both'),selected:(typeof brainAtlasSelected!=='undefined'?brainAtlasSelected:null), camera:camera?camera.position.clone():null,target:controls?controls.target.clone():null};
 copy.minDistance=controls?.minDistance;copy.maxDistance=controls?.maxDistance;copy.mri=window.foldAtlasV9?.mode||'brain';copy.autoRotate=typeof brainAtlasAutoRotate!=='undefined'?brainAtlasAutoRotate:false;state.saved=copy;state.surfaces=[];state.deep=[];state.white=[];
 // In production this isolated scene is mandatory; the legacy branch only supports historical mock harnesses.
 if(getRenderer()&&!window.NeuroClinicRenderV123)throw Error('Clinic render module unavailable');
 if(window.NeuroClinicRenderV123){state.renderScene=window.NeuroClinicRenderV123.create({T:window.THREE||THREE,renderer:getRenderer(),sourceScene:getScene(),surfaces:getSurfaces(),whiteSurfaces:typeof pwAtlasWhiteMeshes!=='undefined'?pwAtlasWhiteMeshes:[],lateWeights:disease.stages[3].cortex,primary:disease.primaryLate,deepMaps:[getDeep(),getFine()],regions:PW_EMBEDDED_ATLAS.regions});}
 const sourceSurfaces=state.renderScene?.cortical||getSurfaces();
 sourceSurfaces.filter(Boolean).forEach(mesh=>{
  const a=mesh.geometry?.getAttribute('color'),reg=mesh.userData?.regions,mat=mesh.material;
  if(!a||!reg||!mat)return;
  const depth=mesh.geometry?.getAttribute('sulcDepth')?.array;
  const regionId=reg.length===a.count?reg:Array.from({length:a.count},(_,i)=>a.getX(i));
  let neutral=new Uint8Array(a.count*3);const positions=mesh.geometry.getAttribute('position');
  const linearByte=v=>Math.round(255*(v/255<=.04045?v/255/12.92:Math.pow((v/255+.055)/1.055,2.4)));
  const base=[linearByte(234),linearByte(174),linearByte(185)];
  const sorted=depth?Array.from(depth).filter(Number.isFinite).sort((a,b)=>a-b):[];
  const low=sorted[Math.floor(sorted.length*.06)]??-1,high=sorted[Math.floor(sorted.length*.94)]??1;
  for(let i=0;i<a.count;i++){
    const groove=depth?smooth(clamp((Number(depth[i])-low)/Math.max(high-low,1e-6),0,1)):0;
    const shade=1-.22*groove;
    for(let c=0;c<3;c++)neutral[i*3+c]=Math.round(base[c]*shade);
  }
  if(state.renderScene&&window.NeuroClinicRenderV123?.corticalNeutral)neutral=window.NeuroClinicRenderV123.corticalNeutral(depth,a.count);
  state.surfaces.push({mesh,a,regionId,positions,neutral,oldColors:new Uint8Array(a.array),oldVisible:mesh.visible,oldRenderOrder:mesh.renderOrder,oldMat:cloneMaterialState(mat),neighborDegree:null});
 });
 const seen=new Set();
 if(state.renderScene){for(const it of state.renderScene.deep)state.deep.push({...it,oldVisible:it.mesh.visible,oldMat:cloneMaterialState(it.mesh.material)});}
 else for(const mm of [getDeep(),getFine()])mm?.forEach?.((mesh,key)=>{
  if(!mesh||!mesh.material||seen.has(mesh))return;
  seen.add(mesh);state.deep.push({mesh,key,oldVisible:mesh.visible,oldMat:cloneMaterialState(mesh.material),isMain:mm===getDeep()});
 });
 try{if(!state.renderScene&&typeof pwAtlasWhiteMeshes!=='undefined')for(const mesh of pwAtlasWhiteMeshes||[]){if(mesh)state.white.push({mesh,visible:mesh.visible})}}catch(_){}
 state.stageCache.clear();state.colorCache.clear();state.lastPose=NaN;state.lastColourKey='';state.colourUploads=0;
 state.labels?.dispose();state.labels=null;
 if(state.renderScene&&window.NeuroClinicLabelsV1255){state.labels=window.NeuroClinicLabelsV1255.create({T:window.THREE||THREE,canvas:q('#ba-brain-canvas'),host:q('.ba-stage',shell()),surfaces:state.surfaces,deep:state.deep,patches:state.renderScene.patches,regions:PW_EMBEDDED_ATLAS.regions});state.renderScene.afterRender=camera=>{if(state.active&&state.labels)try{state.labels.update(camera,[],state.cortexOpacity,state.selectedItem);}catch(err){console.error("[Clinic labels]",err);state.labels.dispose();state.labels=null;}};}
}
function cloneMaterialState(m){return{color:m.color?.clone(),emissive:m.emissive?.clone(),opacity:m.opacity,emissiveIntensity:m.emissiveIntensity,vertexColors:m.vertexColors,transparent:m.transparent,depthWrite:m.depthWrite,roughness:m.roughness,metalness:m.metalness,clearcoat:m.clearcoat,clearcoatRoughness:m.clearcoatRoughness,transmission:m.transmission,side:m.side}}
function restoreMaterial(m,b){if(!m||!b)return;for(const k of ['opacity','emissiveIntensity','vertexColors','transparent','depthWrite','roughness','metalness','clearcoat','clearcoatRoughness','transmission','side'])if(b[k]!==undefined)m[k]=b[k];if(b.color&&m.color)m.color.copy(b.color);if(b.emissive&&m.emissive)m.emissive.copy(b.emissive);m.needsUpdate=true;}
function featherMask(values,surface){
 // Two local, bounded passes across EXISTING triangle adjacency soften FreeSurfer
 // atlas parcel boundaries. They do not deform geometry or infer new anatomy.
 const idx=surface.mesh.geometry?.getIndex?.()?.array,n=values.length;
 if(!idx||idx.length<3||n===0)return values;
 if(!surface.neighborDegree){
  const degree=new Uint32Array(n);
  for(let i=0;i+2<idx.length;i+=3){const u=idx[i],v=idx[i+1],w=idx[i+2];if(u>=n||v>=n||w>=n)continue;degree[u]+=2;degree[v]+=2;degree[w]+=2}
  surface.neighborDegree=degree;
 }
 let prev=values;
 for(let pass=0;pass<2;pass++){
  const sums=new Float32Array(n),degree=surface.neighborDegree,next=new Float32Array(n);
  for(let i=0;i+2<idx.length;i+=3){const u=idx[i],v=idx[i+1],w=idx[i+2];if(u>=n||v>=n||w>=n)continue;
   sums[u]+=prev[v]+prev[w];sums[v]+=prev[u]+prev[w];sums[w]+=prev[u]+prev[v];}
  for(let i=0;i<n;i++)next[i]=values[i]>0&&degree[i]?Math.min(values[i],Math.max(values[i]*.78,prev[i]*.70+(sums[i]/degree[i])*.30)):values[i];
  prev=next;
 }
 return prev;
}
function weightsFor(stageIndex,surface){
 const key=stageIndex+'-'+state.surfaces.indexOf(surface);
 if(state.stageCache.has(key))return state.stageCache.get(key);
 const stage=disease.stages[stageIndex],ids=surface.regionId,regions=typeof PW_EMBEDDED_ATLAS!=='undefined'?PW_EMBEDDED_ATLAS.regions:[];
 let vals=new Float32Array(ids.length),hasTarget=false;
 const regionWeights=regions.map(r=>Math.max(...disease.stages.slice(0,stageIndex+1).map(st=>st.cortex[r?.name]||0)));
 for(let i=0;i<ids.length;i++){
  const region=regions[ids[i]];let weight=regionWeights[ids[i]]||0;
  if(stageIndex===1&&region?.name==='G_oc-temp_med-Parahip'&&window.NeuroClinicRenderV123?.anteriorCut){if(surface.earlyCut===undefined)surface.earlyCut=window.NeuroClinicRenderV123.anteriorCut(surface.mesh.geometry,ids,ids[i]);const y=surface.positions?.getY?.(i);if(surface.earlyCut!==null&&Number.isFinite(y))weight*=smooth(clamp((y-surface.earlyCut+3)/6,0,1));}
  vals[i]=weight;if(weight)hasTarget=true;
 }
 if(hasTarget)vals=featherMask(vals,surface);
 state.stageCache.set(key,vals);return vals;
}
// Fixed stage colours are baked once per clinic entry; playback blends cached bytes.
function colorsFor(index,surface){
 const key=index+'-'+state.surfaces.indexOf(surface);if(state.colorCache.has(key))return state.colorCache.get(key);
 const weights=index===4?Float32Array.from(weightsFor(3,surface),(v,i)=>disease.primaryLate?.includes(PW_EMBEDDED_ATLAS.regions[surface.regionId[i]]?.name)?0:v):weightsFor(index,surface),neutral=surface.neutral;
 if(state.renderScene&&window.NeuroClinicRenderV123?.stageColors){const out=window.NeuroClinicRenderV123.stageColors(neutral,weights);state.colorCache.set(key,out);return out;}
 const out=new Uint8Array(neutral.length);
 const linear=v=>Math.round(255*(v/255<=.04045?v/255/12.92:Math.pow((v/255+.055)/1.055,2.4)));
 const violet=[linear(158),linear(106),linear(245)],baseRed=linear(234);
 for(let i=0;i<weights.length;i++){const k=i*3,t=Math.pow(clamp(weights[i],0,1),.76),shade=neutral[k]/Math.max(1,baseRed);for(let c=0;c<3;c++)out[k+c]=Math.round(neutral[k+c]*(1-t)+violet[c]*shade*t);}
 state.colorCache.set(key,out);return out;
}
function visibleStageItems(){const items=stageObj().regions.filter(it=>!it.lateOnly||state.playhead>=2.87);return state.index===3&&state.cortexOpacity<.55?[...items.filter(it=>it.key||it.keys),...items.filter(it=>it.region)]:items;}
function timelineText(p){const lo=Math.floor(p),hi=Math.min(lo+1,3);return hi!==lo&&p-lo>.015&&p-lo<.985?disease.stages[lo].short+' → '+disease.stages[hi].short:'Schematic · '+disease.stages[Math.round(p)].short;}
function selectionIdentity(it){return it?JSON.stringify([it.region||'',it.key||'',it.keys||[],!!it.proxy,it.meshIndex??null]):'';}
function clearSelection(){state.selectedItem=null;state.selectionDirty=true;state.labels?.invalidate();if(state.active)renderPose(state.playhead,true);}
function selectAnatomy(item,focus=true){if(!state.active)return;
 if(selectionIdentity(item)===selectionIdentity(state.selectedItem)){clearSelection();return;}
 state.selectedItem={...item};state.selectionDirty=true;state.labels?.invalidate();renderPose(state.playhead,true);
 if(focus&&!state.playing){if(!item.region&&state.cortexOpacity>.55&&(item.key||item.keys||[]).toString().match(/hippocampus|amygdala|thalamus|latvent|thirdvent|fourthvent|callosum|caudate|putamen|pallidum/)){const box=q("#ync-transparency");if(box)box.checked=true;setSeeThrough(true);}focusItem(item);}else{const note=q('#ync-region-message');if(note)note.textContent=item.note||'Selected anatomy · separate from tau highlighting.';}
}
function applySelection(surface){const it=state.selectedItem;if(!it?.region||it.meshIndex!=null&&state.surfaces.indexOf(surface)!==it.meshIndex)return;
 const id=PW_EMBEDDED_ATLAS.regions.find(r=>r.name===it.region)?.id;if(id==null)return;const out=surface.a.array;
 const accent=[67,220,211].map(v=>Math.round(255*Math.pow(v/255,2.2)));
 for(let i=0;i<surface.regionId.length;i++){if(surface.regionId[i]!==id)continue;if(it.proxy&&surface.earlyCut!=null&&surface.positions.getY(i)<surface.earlyCut)continue;for(let c=0;c<3;c++)out[i*3+c]=Math.round(out[i*3+c]*.58+accent[c]*.42);}
}
function renderPose(position,updatePanel=false){
 if(!state.active)return;
 const p=clamp(Number(position)||0,0,3),lo=Math.floor(p),hi=Math.min(lo+1,3),frac=smooth(p-lo),poseChanged=p!==state.lastPose;
 const newIndex=Math.min(3,Math.round(p)),changed=newIndex!==state.index,lateChanged=(p>=2.87)!==(state.lastPose>=2.87);
 if(changed){state.selectedItem=null;state.selectionDirty=true;state.labels?.invalidate();if(state.focusRaf)cancelAnimationFrame(state.focusRaf);state.focusRaf=0;}
 state.index=newIndex;state.playhead=p;state.progress=p/3;
 if(state.autoReveal){const revealIn=smooth(clamp(p,0,1)),revealOut=smooth(clamp((p-2.20)/.80,0,1));state.cortexOpacity=1-.74*revealIn*(1-revealOut);}
 // V-like association emphasis precedes VI-like primary fields. Four public stage controls remain.
 const ca=p>2&&p<2.72?2:p>=2.72&&p<3?4:lo,cb=p>2&&p<2.72?4:p>=2.72&&p<3?3:hi;
 const cf=p>2&&p<2.72?smooth((p-2)/.72):p>=2.72&&p<3?smooth((p-2.72)/.28):frac;
 const bucket=Math.round(cf*96),ck=ca+':'+cb+':'+bucket;
 if(ck!==state.lastColourKey||state.selectionDirty){for(const surface of state.surfaces){const from=colorsFor(ca,surface),to=colorsFor(cb,surface),out=surface.a.array,t=bucket/96;if(t===0||ca===cb)out.set(from);else for(let i=0;i<out.length;i++)out[i]=Math.round(from[i]+(to[i]-from[i])*t);applySelection(surface);surface.a.needsUpdate=true;surface.mesh.visible=true;state.colourUploads++;}state.lastColourKey=ck;}
 if(poseChanged||state.selectionDirty){state.renderScene?.setStructuralPose(p);state.labels?.invalidate();const a=disease.stages[lo].deep,b=disease.stages[hi].deep;state.currentDeep={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))state.currentDeep[k]=(a[k]||0)+((b[k]||0)-(a[k]||0))*frac;updateDeep();state.lastPose=p;state.selectionDirty=false;}
 applyCortexMaterial();
 updateVisibilityStatus();
 if(changed||lateChanged||updatePanel)renderContent();
 const timeline=q('#ync-timeline');if(timeline&&poseChanged){timeline.value=String(p);timeline.style.setProperty('--ync-progress',(p/3*100).toFixed(1)+'%')}
 const current=q('#ync-timeline-current');if(current){const text=timelineText(p);if(current.textContent!==text)current.textContent=text;if(timeline)timeline.setAttribute('aria-valuetext',text);}
 if(changed)document.dispatchEvent(new CustomEvent('neuroclinic:stage',{detail:{index:newIndex,stage:disease.stages[newIndex].id}}));
}
function setStage(index){
 if(!state.active)return;
 stopPlayback();state.playClock=null;if(state.focusRaf){cancelAnimationFrame(state.focusRaf);state.focusRaf=0;}index=clamp(index|0,0,3);
 if(state.raf)cancelAnimationFrame(state.raf);state.raf=0;
 const startPos=state.playhead,to=index,duration=prefersReduced()?0:850,start=performance.now();
 function frame(now){if(!state.active)return;const u=duration?clamp((now-start)/duration,0,1):1;
  renderPose(startPos+(to-startPos)*smooth(u),u>=1);
  if(u<1)state.raf=requestAnimationFrame(frame);else state.raf=0;
 }
 state.raf=requestAnimationFrame(frame);

}

function applyCortexMaterial(){
 const opacity=clamp(state.cortexOpacity,0,1),transparent=opacity<.999;
 for(const {mesh} of state.surfaces){const mat=mesh.material;const nextSide=THREE.FrontSide??0;
  const recompile=mat.transparent!==transparent||!mat.vertexColors||mat.side!==nextSide;
  mat.vertexColors=true;mat.color?.set(0xffffff);mat.emissive?.set(0x000000);mat.emissiveIntensity=0;
  mat.transparent=transparent;mat.opacity=opacity;mat.side=nextSide;mat.depthTest=true;mat.depthWrite=state.renderScene?false:!transparent;
  if(state.renderScene&&window.NeuroClinicRenderV123?.applyStyle)window.NeuroClinicRenderV123.applyStyle(mat,'cortex');else{if('transmission'in mat)mat.transmission=0;mat.roughness=.86;mat.metalness=0;if('clearcoat'in mat)mat.clearcoat=0;}mesh.renderOrder=0;
  if(recompile)mat.needsUpdate=true;
 }
 const lo=Math.floor(state.playhead),hi=Math.min(lo+1,3),f=smooth(state.playhead-lo),k='G_oc-temp_med-Parahip';
 const w=(disease.stages[lo].cortex[k]||0)*(1-f)+(disease.stages[hi].cortex[k]||0)*f;
 state.renderScene?.setProxy(w,opacity);
}
function updateDeep(){
 const relevant=/^(hippocampus|amygdala)_[lr]$/;
 // The primary brainstem surface is shown, rather than its overlapping subdivisions.
 const core=/^(cerebellum_(ctx|wm)_[lr]|brainstem|thalamus_[lr]|hippocampus_[lr]|amygdala_[lr]|latvent_[lr]|thirdvent|fourthvent|corpus_callosum|caudate_[lr]|putamen_[lr]|pallidum_[lr]|fornix_[lr]|(?:allen_)?olfactory.*|(?:allen_)?optic_chiasm)$/;
 const accent=state.renderScene?window.NeuroClinicRenderV123.linear(THREE,window.NeuroClinicRenderV123.display?.deepTau??0xe85898):new THREE.Color(0xe85898);
 for(const it of state.deep){
  const {mesh,key,oldMat}=it,mat=mesh.material;
  mesh.visible=core.test(String(key))||state.contextFull;
  if(!mesh.visible)continue;
  const w=relevant.test(String(key))?clamp(state.currentDeep[key]||0,0,1):0;
  if(oldMat.color&&mat.color){mat.color.copy(oldMat.color);if(w)mat.color.lerp(accent,Math.pow(w,.80));else if(/^latvent_[lr]$/.test(key)&&state.renderScene){const scale=window.NeuroClinicRenderV123.structuralScale(key,state.playhead);mat.color.lerp(window.NeuroClinicRenderV123.linear(THREE,0x80def5),clamp((scale-1)/.18,0,1)*.8);}}
  const selected=state.selectedItem&&(state.selectedItem.key===key||state.selectedItem.keys?.includes(key));if(mat.emissive)mat.emissive.set(selected?0x187f83:0x000000);mat.emissiveIntensity=selected?.45:0;
  const changed=mat.transparent||mat.side!==(THREE.FrontSide??0);
  mat.opacity=1;mat.transparent=false;mat.depthWrite=true;mat.depthTest=true;mat.side=THREE.FrontSide??0;
  if(state.renderScene&&window.NeuroClinicRenderV123?.applyStyle)window.NeuroClinicRenderV123.applyStyle(mat,'deep',String(key));else{if('transmission'in mat)mat.transmission=0;mat.roughness=/^cerebellum/.test(key)?.89:/vent/i.test(key)?.78:.83;mat.metalness=0;if('clearcoat'in mat)mat.clearcoat=0;}
  if(changed)mat.needsUpdate=true;
 }
}

const CLINIC_BRIEF=[
 {summary:'Natural reference anatomy, with no tau overlay. Not a verified healthy patient scan.',changes:'Reference state: no pathological change is simulated.'},
 {summary:'Earliest cortical tau changes centre on transentorhinal and entorhinal territories. The highlighted anterior parahippocampal patch is a proxy; CA1 is not separately segmented.',changes:'Early neurofibrillary involvement in medial temporal circuits. A subtle hippocampal volume reduction is illustrated separately; it is not required by Braak I–II.'},
 {summary:'Tau involvement extends through the hippocampal formation and nearby limbic and temporal regions. Earlier areas remain highlighted. Deep tissue shrinks while lateral ventricles enlarge.',changes:'Regional tau involvement and vulnerability of memory circuits. Hippocampi and amygdalae shrink; lateral ventricles enlarge in this illustrative structural sequence.'},
 {summary:'Association neocortex is broadly emphasized; primary-field proxies emerge later in the grouped V–VI transition. Cortical thinning, deep atrophy and ventricular enlargement are illustrated separately.',changes:'Association cortex thins schematically; hippocampi, amygdalae, thalami and corpus callosum shrink, while lateral ventricles enlarge. Amyloid deposition is not animated.'}
];
function updateRegionDisclosure(r){
 const buttons=qa('[data-ync-region]',r),more=q('#ync-more-regions');if(!more)return;
 const expanded=r.dataset.expanded==='true';const preferred=state.index===3?[7,8,9,10,11]:state.index===2?[0,1,5,2]:[0,1,2];
 const compact=buttons.filter(b=>preferred.includes(Number(b.dataset.yncRegion)));
 buttons.forEach(b=>{b.hidden=!expanded&&!compact.includes(b);});
 const count=buttons.length-compact.length;more.hidden=count<=0;more.setAttribute('aria-expanded',String(expanded));more.textContent=expanded?'Show less':`Show ${count} more`;
}
function renderContent(){
 const root=panel();if(!root)return;
 const st=stageObj(),brief=CLINIC_BRIEF[state.index];updateVisibilityStatus();
 qa('[data-ync-stage]',root).forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.yncStage)===state.index)));
 const set=(id,txt)=>{const el=q('#'+id,root);if(el&&el.textContent!==txt)el.textContent=txt;};
 set('ync-counter',String(state.index+1).padStart(2,'0')+' / 04');set('ync-stage-title',['Healthy reference','Braak stages I–II · transentorhinal','Braak stages III–IV · limbic','Braak stages V–VI · isocortical'][state.index]);set('ync-stage-summary',brief.summary);set('ync-notice',st.notice);set('ync-structures-title',state.index===0?'Reference structures':'Structures involved');set('ync-stage-note',brief.changes);set('ync-detail-summary',st.summary);set('ync-detail-note',st.note);
 const r=q('#ync-regions',root);if(r){const key=st.id+':'+(state.playhead>=2.87);if(r.dataset.renderKey!==key){r.innerHTML=st.regions.map((it,i)=>({it,i})).sort((a,b)=>state.index===3?Number(!!b.it.change)-Number(!!a.it.change):0).map(({it,i})=>it.lateOnly&&state.playhead<2.87?'':`<button type="button" class="ync-region" data-ync-region="${i}" aria-pressed="false" aria-label="${esc(it.label+(it.change?' · '+it.change+' (illustrative)':''))}" title="${esc(it.note||'Select the existing anatomical region')}">${esc(it.shortLabel||it.label)}${it.change?` <span class="ync-size-change">${esc(it.change)}</span>`:''}</button>`).join('');r.dataset.renderKey=key;r.dataset.expanded='false';updateRegionDisclosure(r);}qa('[data-ync-region]',r).forEach(el=>el.setAttribute('aria-pressed',String(selectionIdentity(st.regions[Number(el.dataset.yncRegion)])===selectionIdentity(state.selectedItem))));}
 const message=q('#ync-region-message',root);if(message&&!state.selectedItem)message.textContent='';
 const p=q('#ync-play',root);if(p)p.textContent=state.playing?'Pause progression':'Play the progression';
 const ctx=q('#ync-context-tags',root);if(ctx&&!ctx.dataset.ready){ctx.innerHTML=[
  ['cerebellum','Cerebellum'],['brainstem','Brainstem'],['thalamus','Thalamus'],['ventricles','Ventricles'],['basal-ganglia','Basal ganglia'],['callosum','Corpus callosum']
 ].map(([k,label])=>`<button type="button" class="ync-region ync-context-tag" data-ync-context="${k}" title="Focus existing anatomical meshes (not a Braak tau highlight)">${label}</button>`).join('');ctx.dataset.ready='1';}if(ctx)qa('[data-ync-context]',ctx).forEach(el=>el.setAttribute('aria-pressed',String(!!state.selectedItem&&JSON.stringify(state.selectedItem.keys||[])===JSON.stringify(CONTEXT_GROUPS[el.dataset.yncContext]||[]))));
 const slider=q('#ync-timeline',root);if(slider){slider.value=String(state.playhead);slider.style.setProperty('--ync-progress',(state.progress*100).toFixed(1)+'%');}
 const text=q('#ync-timeline-current',root);if(text)text.textContent=timelineText(state.playhead);
 const chip=q('#ync-overlay-stage');if(chip)chip.textContent=`${st.name} · ${state.index===1?'medial temporal proxy':state.index===0?'reference anatomy':'regional tau emphasis'}`;
  qa('[data-ync-view]',root).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.yncView===state.view)));
  qa('.yna-clinic-nav').forEach(el=>{el.classList.toggle('active',!!(state.active||state.degraded));if(state.active||state.degraded)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
  if(state.active||state.degraded){const nav=q('[data-yna-nav="brain"]',shell());nav?.removeAttribute('aria-current');nav?.classList.remove('active');}
}
function fitClinic(view='left'){
 const c=getCamera(),o=getControl(),T=window.THREE||THREE;if(!c||!o||!T.Sphere||!state.renderScene){window.brainAtlasSetView?.(view);return;}
 const fitMeshes=[...state.surfaces.map(x=>x.mesh),...state.deep.filter(x=>/^cerebellum_ctx|^brainstem$/.test(x.key)).map(x=>x.mesh)];
 const box=new T.Box3();for(const mesh of fitMeshes)box.union(new T.Box3().setFromObject(mesh));if(box.isEmpty())return;
 const sphere=box.getBoundingSphere(new T.Sphere()),dirs={left:[-1,.09,.12],right:[1,.09,.12],medial:[-.82,.14,1.1],superior:[0,1,.035],inferior:[0,-1,.035]};const direction=new T.Vector3(...(dirs[view]||dirs.left)).normalize();
 const aspect=Math.max(.25,c.aspect||1),vf=(c.fov||28)*Math.PI/360,hf=Math.atan(Math.tan(vf)*aspect);
 // Fit the actual vertices, not an enclosing sphere or its empty bounding-box corners.
 // NDC half extents 0.62/0.74 correspond to 62%/74% of the canvas.
 const right=new T.Vector3().crossVectors(c.up||new T.Vector3(0,1,0),direction).normalize(),up=new T.Vector3().crossVectors(direction,right).normalize();
 const v=new T.Vector3(),tanH=Math.tan(hf)*.62,tanV=Math.tan(vf)*.74;let dist=0;
 for(const mesh of fitMeshes){const pos=mesh.geometry.getAttribute('position');if(!pos)continue;mesh.updateWorldMatrix(true,false);for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).sub(sphere.center);const depth=v.dot(direction);dist=Math.max(dist,depth+Math.abs(v.dot(right))/tanH,depth+Math.abs(v.dot(up))/tanV,depth+Math.max(c.near||1,1));}}
 if(!Number.isFinite(dist)||dist<=0)dist=sphere.radius/Math.sin(Math.min(vf,hf))*1.045;
 dist*=1.015;
 state.fitDistance=dist;o.target.copy(sphere.center);c.position.copy(sphere.center).add(direction.multiplyScalar(dist));o.minDistance=dist*.70;o.maxDistance=dist*2.4;o.update();c.updateProjectionMatrix?.();
 const lbl=q('#ba-view-label');if(lbl)lbl.textContent=({left:'LEFT LATERAL',right:'RIGHT LATERAL',medial:'MEDIAL OBLIQUE',superior:'SUPERIOR',inferior:'INFERIOR'})[view]||'LEFT LATERAL';qa('[data-ba-view]').forEach(b=>b.classList.toggle('active',b.dataset.baView===view));
}
function setClinicView(view){
 if(!['left','right','medial'].includes(view))return;
 if(state.focusRaf)cancelAnimationFrame(state.focusRaf);state.focusRaf=0;state.view=view;fitClinic(view);renderContent();
}
function updateVisibilityStatus(){const el=q('#ync-visibility-status');if(!el)return;const revealed=state.cortexOpacity<.55,text=(state.autoReveal?'Auto · ':'Manual · ')+(revealed?'revealed':'opaque');if(el.textContent!==text)el.textContent=text;const box=q('#ync-transparency');if(state.autoReveal&&box)box.checked=revealed;}
function setSeeThrough(checked){state.autoReveal=false;const auto=q('#ync-auto-reveal');if(auto)auto.checked=false;state.seeThrough=!!checked;const manual=q('#ync-transparency');if(manual)manual.checked=state.seeThrough;if(state.opacityRaf)cancelAnimationFrame(state.opacityRaf);
 const from=state.cortexOpacity,to=checked?.26:1,start=performance.now(),duration=prefersReduced()?0:660;
 function tick(now){if(!state.active)return;const t=duration?clamp((now-start)/duration,0,1):1;state.cortexOpacity=from+(to-from)*smooth(t);applyCortexMaterial();updateVisibilityStatus();if(t<1)state.opacityRaf=requestAnimationFrame(tick);else state.opacityRaf=0;}
 state.opacityRaf=requestAnimationFrame(tick);
}
function stopPlayback(){state.playing=false;if(state.timer){clearTimeout(state.timer);state.timer=null}if(state.raf){cancelAnimationFrame(state.raf);state.raf=0}renderContent()}
// Educational playback only (10.8 s), not a biological timescale.
const STEPS=[{start:0,end:500,from:0,to:0},{start:500,end:2700,from:0,to:1},{start:2700,end:4100,from:1,to:1},{start:4100,end:6300,from:1,to:2},{start:6300,end:7900,from:2,to:2},{start:7900,end:10600,from:2,to:3},{start:10600,end:12000,from:3,to:3}];
const PROGRESSION_MS=12000;
function timeToPose(t){const step=STEPS.find(x=>t<x.end)||STEPS.at(-1);return step.from+(step.to-step.from)*clamp((t-step.start)/(step.end-step.start),0,1);}
function poseToTime(p){if(p<=0)return 0;const step=STEPS.find(x=>x.to>x.from&&p>x.from&&p<=x.to);return step?step.start+(p-step.from)*(step.end-step.start):PROGRESSION_MS;}
function playbackFrame(now){
 if(!state.active||!state.playing)return;
 const elapsed=clamp(now-state.playStarted,0,PROGRESSION_MS);state.playClock=elapsed;
 const pos=timeToPose(elapsed);if(pos!==state.lastPose)renderPose(pos);
 if(elapsed>=PROGRESSION_MS){state.playing=false;state.raf=0;renderContent();return;}
 state.raf=requestAnimationFrame(playbackFrame);
}
function togglePlayback(){
 if(!state.active)return;
 if(state.playing){stopPlayback();return;}
 if(state.focusRaf){cancelAnimationFrame(state.focusRaf);state.focusRaf=0;}
 if(state.raf){cancelAnimationFrame(state.raf);state.raf=0;}
 if(state.playhead>=2.999&&(state.playClock===null||state.playClock>=PROGRESSION_MS)){state.playClock=0;renderPose(0,true);}
 if(state.playClock===null)state.playClock=poseToTime(state.playhead);
 state.playing=true;state.playStarted=performance.now()-state.playClock;
 renderContent();state.raf=requestAnimationFrame(playbackFrame);
}
function restartPlayback(){stopPlayback();if(state.focusRaf){cancelAnimationFrame(state.focusRaf);state.focusRaf=0;}state.playClock=null;state.selectedItem=null;state.selectionDirty=true;state.labels?.invalidate();renderPose(0,true);}

const CONTEXT_GROUPS={
 'cerebellum':['cerebellum_ctx_l','cerebellum_ctx_r','cerebellum_wm_l','cerebellum_wm_r'],
 'brainstem':['brainstem'],
 'thalamus':['thalamus_l','thalamus_r'],
 'ventricles':['latvent_l','latvent_r','thirdvent','fourthvent'],
 'basal-ganglia':['caudate_l','caudate_r','putamen_l','putamen_r','pallidum_l','pallidum_r'],
 'callosum':['corpus_callosum']
};
function focusContext(key){selectAnatomy({label:({'cerebellum':'Cerebellum','brainstem':'Brainstem','thalamus':'Thalamus','ventricles':'Ventricles','basal-ganglia':'Basal ganglia','callosum':'Corpus callosum'})[key]||key,kind:'context',keys:CONTEXT_GROUPS[key]||[],note:'Anatomical context only · No Braak tau colouring is assigned to this group.'})}
function focusRegion(index){const st=stageObj(),item=st.regions[index];if(item)selectAnatomy(item)}
function focusItem(item){
 const note=q('#ync-region-message');let center=null;
 const keys=item.keys||(item.key?[item.key]:[]),centers=[];
 for(const key of keys){const mesh=state.deep.find(it=>it.key===key)?.mesh||getDeep()?.get?.(key)||getFine()?.get?.(key);if(mesh){const box=new THREE.Box3().setFromObject(mesh);if(!box.isEmpty())centers.push(box.getCenter(new THREE.Vector3()))}}
 if(item.region){const region=typeof PW_EMBEDDED_ATLAS!=='undefined'?PW_EMBEDDED_ATLAS.regions.find(x=>x.name===item.region):null;
  if(region){for(const {mesh:m} of state.surfaces){const attr=m?.geometry?.getAttribute('position'),ids=m?.userData?.regions;if(!attr||!ids)continue;let count=0,x=0,y=0,z=0;for(let i=0;i<ids.length;i++){if(ids[i]===region.id&&(!item.proxy||state.surfaces.find(s=>s.mesh===m)?.earlyCut==null||attr.getY(i)>=state.surfaces.find(s=>s.mesh===m).earlyCut)){x+=attr.getX(i);y+=attr.getY(i);z+=attr.getZ(i);count++}}if(count){const c=new THREE.Vector3(x/count,y/count,z/count);m.localToWorld(c);centers.push(c)}}}}
 if(centers.length){const cam=getCamera();center=cam?centers.slice().sort((a,b)=>a.distanceTo(cam.position)-b.distanceTo(cam.position))[0]:centers[0];}
 if(note)note.textContent=(item.note||(item.change?'Illustrative volume change, separate from tau colour.':'Anatomical navigation only; stage colours are an educational distribution schematic.'))+' Labels are hidden when their surface is occluded; rotate to inspect.';
 if(!center){if(note)note.textContent='Separate 3D segmentations are unavailable for this item. No mesh was invented.';return}
 const camera=getCamera(),controls=getControl();if(!camera||!controls)return;
 if(state.focusRaf)cancelAnimationFrame(state.focusRaf);
 const fromTarget=controls.target.clone(),fromCam=camera.position.clone(),dir=fromCam.clone().sub(fromTarget).normalize(),dist=Math.max(state.fitDistance?state.fitDistance*.85:95,fromCam.distanceTo(fromTarget)*.90),toCam=center.clone().add(dir.multiplyScalar(dist)),start=performance.now(),duration=prefersReduced()?0:800;
 function go(now){if(!state.active)return;const t=duration?clamp((now-start)/duration,0,1):1,v=smooth(t);controls.target.copy(fromTarget).lerp(center,v);camera.position.copy(fromCam).lerp(toCam,v);controls.update();if(t<1)state.focusRaf=requestAnimationFrame(go);else state.focusRaf=0}
 state.focusRaf=requestAnimationFrame(go);
}

async function enterClinic(){
 if(state.entering||state.active)return;state.entering=true;makeUI();state.degraded=false;shell()?.classList.remove('ync-no-3d');
 try{
  const sh=shell();if(!sh)return;sh.classList.add('yna-clinic-loading');
  if(sh.classList.contains('hidden'))await window.enterBrainAtlas();
  if(!getSurfaces()?.length)throw new Error('Cortical 3D geometry has not loaded');
  // Load already-packaged reference structures before taking the clinic scene snapshot.
  if(window.NeuroClinicRenderV123&&window.foldRef66?.ensure)await window.foldRef66.ensure();
  // Capture user state BEFORE applying clinic-only materials and visibility.
  captureVisual();
  if(window.foldAtlasV9?.mode==='mri')window.foldAtlasV9.setMode('brain');
  if(!state.renderScene&&typeof brainAtlasLayerState!=='undefined'){brainAtlasLayerState.left=true;brainAtlasLayerState.right=true;brainAtlasLayerState.deep=true;brainAtlasLayerState.white=false;}
  const sc=q('.ba-v163-stage',sh);if(sc)sc.scrollTop=0;
  sh.classList.add('yna-clinic-open');sh.classList.remove('yna-clinic-loading');state.active=true;try{if(typeof brainAtlasAutoRotate!=='undefined')brainAtlasAutoRotate=false}catch(_){}state.index=0;state.selectedItem=null;state.selectionDirty=true;state.playhead=0;state.playClock=null;state.lastPose=NaN;state.progress=0;state.contextFull=false;state.autoReveal=true;state.white.forEach(x=>x.mesh.visible=false);state.surfaces.forEach(x=>{x.mesh.material.needsUpdate=true});state.deep.forEach(x=>{x.mesh.material.needsUpdate=true});state.currentWeights=[];state.currentDeep={};state.cortexOpacity=1;state.seeThrough=false;
  const transparency=q('#ync-transparency');if(transparency)transparency.checked=false;const autoreveal=q('#ync-auto-reveal');if(autoreveal)autoreveal.checked=true;const full=q('#ync-all-anatomy');if(full)full.checked=false;
  for(const surface of state.surfaces)for(let i=0;i<5;i++)colorsFor(i,surface);
  renderPose(0,true);
  document.body.dataset.ynaClinic='alzheimer';
  state.view='left';renderContent();q('.ync-scroll',panel())?.scrollTo?.(0,0);
  requestAnimationFrame(()=>{if(!state.active)return;window.brainAtlasResize?.();fitClinic('left');});
 }catch(err){console.error('[NeuroClinic] cannot initialize',err);const sh=shell();if(sh)sh.classList.remove('yna-clinic-loading');if(sh)sh.classList.add('yna-clinic-open','ync-no-3d');state.degraded=true;state.active=false;state.labels?.dispose();state.labels=null;state.renderScene?.dispose();state.renderScene=null;state.saved=null;if(typeof brainAtlasStatus==='function')brainAtlasStatus('3D model unavailable · atlas data failed to initialize');renderContent();}
 finally{state.entering=false;}
}
function exitClinic(opts={}){
 if(state.degraded){state.degraded=false;shell()?.classList.remove('yna-clinic-open','ync-no-3d');renderContent();return;}
 if(!state.active)return;stopPlayback();for(const key of ['raf','opacityRaf','focusRaf']){if(state[key])cancelAnimationFrame(state[key]);state[key]=0}
 const save=state.saved;
 const isolated=!!state.renderScene;state.labels?.dispose();state.labels=null;state.selectedItem=null;state.renderScene?.dispose();state.renderScene=null;
 if(!isolated)for(const it of state.surfaces){it.a.array.set(it.oldColors);it.a.needsUpdate=true;it.mesh.visible=it.oldVisible;it.mesh.renderOrder=it.oldRenderOrder??0;restoreMaterial(it.mesh.material,it.oldMat)}
 if(!isolated)for(const it of state.deep){it.mesh.visible=it.oldVisible;restoreMaterial(it.mesh.material,it.oldMat)}
 for(const it of state.white){it.mesh.visible=it.visible}
 state.active=false;shell()?.classList.remove('yna-clinic-open');delete document.body.dataset.ynaClinic;const brainNav=q('[data-yna-nav="brain"]',shell());brainNav?.setAttribute('aria-current','page');
 if(save){
  try{if(typeof brainAtlasAutoRotate!=='undefined')brainAtlasAutoRotate=save.autoRotate}catch(_){}
  if(typeof brainAtlasLayerState!=='undefined'&&save.layers)Object.assign(brainAtlasLayerState,save.layers);
  try{if(typeof baV161CortexOpacity!=='undefined')baV161CortexOpacity=save.opacity}catch(_){}
  try{if(typeof baV161Hemisphere!=='undefined')baV161Hemisphere=save.hemi}catch(_){}
  try{if(typeof brainAtlasSelected!=='undefined')brainAtlasSelected=save.selected}catch(_){}
  window.brainAtlasSetMode?.(save.mode||'natural');
  window.brainAtlasApplyLayers?.();
  if(save.mri==='mri'&&!opts.navigate)window.foldAtlasV9?.setMode('mri');
  const camera=getCamera(),control=getControl();if(camera&&save.camera)camera.position.copy(save.camera);if(control&&save.target){if(save.minDistance!==undefined)control.minDistance=save.minDistance;if(save.maxDistance!==undefined)control.maxDistance=save.maxDistance;control.target.copy(save.target);control.update()}
 }
 state.saved=null;state.surfaces=[];state.deep=[];state.white=[];state.currentWeights=[];state.currentDeep={};state.stageCache.clear();state.colorCache.clear();state.lastPose=NaN;state.playClock=null;renderContent();
 if(!opts.navigate)window.brainAtlasResize?.();
}
window.NeuroClinicActive=()=>state.active;
window.NeuroClinicRotate=()=>{const c=getCamera(),o=getControl();if(!state.active||!c||!o?.target||!c.position?.applyAxisAngle)return;const d=c.position.clone().sub(o.target).applyAxisAngle(new THREE.Vector3(0,1,0),.003);c.position.copy(o.target).add(d);o.update();};
window.enterNeuroClinic=enterClinic;
window.exitNeuroClinic=exitClinic;
window.NeuroClinicQA=()=>({module:'v12.5.11',corticalMorph:state.renderScene?.morphs.map(it=>({amount:it.amount,vertices:it.base.length/3}))||[],structural:state.renderScene?.deep.filter(it=>it.center).map(it=>({key:it.key,scale:it.structuralScale,scaleKind:it.ventMorph?"progression-driver":it.key==="corpus_callosum"?"medial-lateral thickness":"isotropic",ventMorph:it.ventMorph?it.ventMorph.amount:null,registrationMismatch:!!it.registrationMismatch}))||[],labels:state.labels?.shown()||[],selected:state.selectedItem?.label||null,colourUploads:state.colourUploads,durationMs:PROGRESSION_MS,playClock:state.playClock,geometryAudit:state.renderScene?.geometryAudit||[],cachedColourFrames:state.colorCache.size,isolatedRender:!!state.renderScene,renderedPasses:state.renderScene?.passes||0,autoReveal:state.autoReveal,cortexOpacity:state.cortexOpacity,view:state.view,playhead:state.playhead,contextFull:state.contextFull,visibleCerebellum:state.deep.filter(it=>String(it.key).startsWith('cerebellum_')&&it.mesh.visible).map(it=>it.key),visibleBrainstem:state.deep.filter(it=>it.key==='brainstem'&&it.mesh.visible).map(it=>it.key),mounted:state.mounted,active:state.active,stage:disease.stages[state.index]?.id,playing:state.playing,seeThrough:state.seeThrough,actualCortexMeshes:state.surfaces.length,actualDeepMeshes:state.deep.length,regionProxy:'G_oc-temp_med-Parahip',hasEntorhinalSpecificMesh:false,doiCount:disease.references.length,fullAtlasPreserved:!!q('#ba-brain-canvas')&&!!q('#ba-selection')&&!!q('[data-ba-mode="natural"]')});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',makeUI,{once:true});else makeUI();
})();
