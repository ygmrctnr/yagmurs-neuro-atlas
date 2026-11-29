/* Lobes guide — teaching panel for the six cortical territories used by the atlas.
   Independent of the legacy selection pipeline (which gates brainAtlasSelectLobe).
   Geometry, transforms and region data are only read; the 3D highlight only
   recolors the existing cortex or adds a lobe-shaped overlay, and is always reversible. */
(()=>{'use strict';
const shell=document.getElementById('brain-atlas-app-shell');if(!shell)return;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const LOBES=[
{id:'frontal',name:'Frontal lobe',color:'#3D8BFF',pos:'Front of the brain',tag:'Plans, decides and moves.',
 where:'Everything in front of the central sulcus and above the lateral (Sylvian) fissure, from the frontal pole back to the precentral gyrus. The largest lobe.',
 borders:'Central sulcus · Lateral fissure',side:'Language output is usually left-lateralised',
 fn:[['Voluntary movement','Primary motor cortex in the precentral gyrus sends commands to the opposite side of the body; premotor and supplementary motor areas plan sequences first.'],
     ['Planning & working memory','Dorsolateral prefrontal cortex holds goals in mind, sequences steps and switches strategy when the rules change.'],
     ['Speech production','Broca’s area (inferior frontal gyrus, usually left) turns words into articulated speech.'],
     ['Judgement & social behaviour','Orbitofrontal and ventromedial cortex weigh reward, risk and social context, and restrain impulses.'],
     ['Directing the eyes','Frontal eye fields initiate voluntary gaze shifts and help select what to look at.']],
 regions:[['Precentral gyrus','Primary motor cortex, arranged as a body map'],['Superior, middle & inferior frontal gyri','Executive control; the inferior gyrus holds Broca’s area'],['Orbital gyri & gyrus rectus','Value, emotion and decision-making on the underside'],['Paracentral lobule (frontal part)','Leg and foot movement, bladder control']],
 clin:[['Motor cortex damage','Weakness or paralysis on the opposite side of the body.'],['Broca’s aphasia','Effortful, halting speech while understanding is largely preserved.'],['Prefrontal damage','Apathy, disinhibition, poor planning and personality change, as in the famous case of Phineas Gage.']],
 fact:'The prefrontal cortex is among the last regions to mature: myelination and synaptic pruning continue into the mid-twenties.'},
{id:'parietal',name:'Parietal lobe',color:'#35F2A0',pos:'Top and back',tag:'Feels, locates and orients.',
 where:'Behind the central sulcus and above the lateral fissure, reaching back to the parieto-occipital sulcus. It sits between touch, vision and movement.',
 borders:'Central sulcus · Parieto-occipital sulcus',side:'Spatial attention is stronger in the right hemisphere',
 fn:[['Touch & body sense','Primary somatosensory cortex in the postcentral gyrus maps touch, pressure, temperature and limb position.'],
     ['Space & attention','The superior parietal lobule and intraparietal sulcus build a map of the space around you and steer attention within it.'],
     ['Reaching & grasping','Parietal circuits translate where an object is into how the hand must move to reach it.'],
     ['Reading, writing & number','The angular and supramarginal gyri link symbols to sounds and meaning, and support calculation.'],
     ['Body schema','Right parietal cortex keeps a running model of where your body is and which parts belong to you.']],
 regions:[['Postcentral gyrus','Primary somatosensory cortex; hands and lips get a disproportionately large share'],['Superior parietal lobule','Spatial awareness and visually guided movement'],['Supramarginal gyrus','Phonological processing and tool use'],['Angular gyrus','Reading, number and semantic integration'],['Precuneus','Medial surface; self-related thought and visuospatial imagery']],
 clin:[['Right parietal damage','Hemispatial neglect: the left side of space and of one’s own body is ignored.'],['Dominant angular gyrus','Gerstmann syndrome: finger agnosia, left–right confusion, acalculia, agraphia.'],['Somatosensory damage','Loss of fine touch; objects cannot be identified by feel alone.']],
 fact:'The “sensory homunculus” drawn across the postcentral gyrus is distorted on purpose: fingertips and lips occupy far more cortex than the whole back.'},
{id:'temporal',name:'Temporal lobe',color:'#FF9B38',pos:'Side and underside',tag:'Hears, recognises and remembers.',
 where:'Below the lateral fissure, along the side and base of the hemisphere, from the temporal pole back toward the occipital lobe. Its inner surface wraps the hippocampus and amygdala.',
 borders:'Lateral fissure · Occipital lobe (preoccipital notch)',side:'Language comprehension is usually left-lateralised',
 fn:[['Hearing','Primary auditory cortex lies in the transverse temporal (Heschl’s) gyri, tucked inside the lateral fissure.'],
     ['Understanding language','Wernicke’s area in the posterior superior temporal region links sounds to meaning.'],
     ['Recognising objects & faces','The ventral visual stream ends in the inferior temporal and fusiform gyri.'],
     ['Forming memories','Medial temporal structures (hippocampus, entorhinal and parahippocampal cortex) lay down new episodic memories.'],
     ['Emotion & meaning','The temporal pole and amygdala attach emotional and semantic significance to what you perceive.']],
 regions:[['Superior temporal gyrus','Auditory cortex and speech perception'],['Middle temporal gyrus','Word meaning and semantic memory'],['Inferior temporal gyrus','High-level object and visual category recognition'],['Fusiform gyrus','Faces, words and objects on the underside'],['Temporal pole','Social and emotional knowledge']],
 clin:[['Wernicke’s aphasia','Fluent but empty speech with poor comprehension.'],['Hippocampal damage','Profound difficulty forming new memories, as in the patient known as H.M.'],['Fusiform damage','Prosopagnosia, the inability to recognise familiar faces.'],['Temporal lobe epilepsy','Seizures that often begin with déjà vu, odd smells or rising fear.']],
 fact:'Because the hippocampus is folded inside the temporal lobe, this lobe is where the most studied memory disorders originate.'},
{id:'occipital',name:'Occipital lobe',color:'#A866FF',pos:'Back of the brain',tag:'Builds what you see.',
 where:'The posterior pole of the hemisphere, behind the parieto-occipital sulcus. It is the smallest lobe, and most of it is on the medial surface around the calcarine sulcus.',
 borders:'Parieto-occipital sulcus · Preoccipital notch',side:'Largely symmetric between hemispheres',
 fn:[['Primary vision (V1)','Cortex along the calcarine sulcus receives signals from the retina via the thalamus.'],
     ['Edges, colour & motion','V2 to V5 extract contours, colour (V4) and movement (V5/MT) from the image.'],
     ['A map of the visual field','Neighbouring points in the visual field map to neighbouring points on cortex, with the centre of gaze magnified.'],
     ['Starting two visual streams','A dorsal “where/how” stream runs to parietal cortex and a ventral “what” stream runs to temporal cortex.']],
 regions:[['Calcarine sulcus','Primary visual cortex along its banks'],['Cuneus','Lower half of the visual field'],['Lingual gyrus','Upper half of the visual field; colour and word form'],['Lateral occipital gyri','Object shape and motion processing']],
 clin:[['V1 damage on one side','Homonymous hemianopia: half of the visual field is lost in both eyes.'],['Bilateral damage','Cortical blindness, sometimes with denial of the deficit (Anton syndrome).'],['Migraine with aura','Shimmering zig-zag patterns that spread across the cortex.']],
 fact:'The right half of the visual field of both eyes is represented in the left occipital lobe and vice versa, so a stroke here removes the same half of the view from each eye.'},
{id:'insula',name:'Insula',color:'#FF4D9B',pos:'Hidden inside the lateral fissure',tag:'Senses the state of the body.',
 where:'A fold of cortex buried deep in the lateral fissure and covered by the frontal, parietal and temporal opercula. A circular sulcus separates it from the lobes above and below.',
 borders:'Circular sulcus · Opercula of the frontal, parietal and temporal lobes',side:'Both sides contribute; left favours speech, right favours autonomic arousal',
 fn:[['Interoception','Heartbeat, breathing, gut tension and thirst are represented here and give emotions their bodily feel.'],
     ['Taste','The anterior insula and adjacent frontal operculum host primary gustatory cortex.'],
     ['Pain & temperature','Contributes to how unpleasant a painful or thermal stimulus feels.'],
     ['Disgust, empathy & salience','With the anterior cingulate it flags what matters right now and shares others’ feelings.'],
     ['Autonomic & visceral control','Influences heart rate, blood pressure and digestion through connections to the hypothalamus and brainstem.']],
 regions:[['Short insular gyri','Anterior insula; taste, emotion and salience'],['Long insular gyrus','Posterior insula; pain, touch and visceral input'],['Circular insular sulcus','The groove that outlines the insula']],
 clin:[['Insular stroke','Altered taste, pain perception and autonomic control; sometimes speech-planning difficulty.'],['Reduced insular activity','Linked to difficulty sensing one’s own heartbeat and to some disorders of emotional awareness.']],
 fact:'It is sometimes called the island of Reil. You cannot see it from outside because the lobes above and below grow over it during development.'},
{id:'limbic',name:'Limbic cortex',color:'#FFE04A',pos:'Inner (medial) rim',tag:'Feels, motivates and remembers.',
 where:'A belt of cortex on the medial surface that curves around the corpus callosum. In this atlas it covers the cingulate gyrus, the subcallosal region and the pericallosal sulcus; the parahippocampal gyrus is coloured with the temporal lobe.',
 borders:'Callosal sulcus · Cingulate sulcus',side:'Mirrored in both hemispheres',
 fn:[['Emotion regulation','The anterior cingulate monitors conflict and effort and helps regulate emotional responses.'],
     ['Motivation & initiative','Medial circuits drive the will to act; very large lesions can leave a person awake but without spontaneous behaviour.'],
     ['Memory circuits','The cingulate is part of the Papez circuit that links the hippocampus, thalamus and mammillary bodies.'],
     ['Self-referential thinking','Posterior cingulate cortex is a core hub of the default mode network, active when the mind wanders.'],
     ['Pain affect','Anterior cingulate cortex tracks how distressing pain is rather than where it is.']],
 regions:[['Anterior cingulate','Conflict monitoring, motivation and emotion'],['Mid-cingulate','Action selection and effort'],['Posterior cingulate','Default mode network hub; memory and self-reference'],['Subcallosal gyrus','Mood regulation and autonomic control']],
 clin:[['Anterior cingulate damage','Apathy, and in extreme cases akinetic mutism.'],['Early Alzheimer’s disease','Posterior cingulate and entorhinal regions show early metabolic decline.'],['Depression','Subcallosal cingulate activity is a target of deep brain stimulation studies.']],
 fact:'Paul Broca named it “le grand lobe limbique” in 1878, from the Latin limbus, a border, because it rings the brainstem.'}
];
const BY=Object.fromEntries(LOBES.map(l=>[l.id,l]));

let modal,state={lobe:'frontal',view:'highlight',active:null,shares:null},opener=null,btn=null;
const THUMBS=()=>window.LOBE_GUIDE_THUMBS||{};

/* ---------- data read from the live atlas ---------- */
const meshes=()=>{try{return (pwRealBrainSurfaceMeshes||[]).filter(m=>m?.geometry)}catch(_){return[]}};
const regions=()=>{try{return PW_EMBEDDED_ATLAS.regions}catch(_){return null}};
function lobeIndex(mesh){
  if(mesh.userData.__lgLobe)return mesh.userData.__lgLobe;
  const reg=regions(),rid=mesh.geometry.getAttribute('regionId');if(!reg||!rid)return null;
  const arr=new Uint8Array(rid.count),ids=LOBES.map(l=>l.id);
  for(let i=0;i<rid.count;i++){const lb=reg[Math.round(rid.getX(i))]?.lobe;const k=ids.indexOf(lb);arr[i]=k<0?255:k}
  return mesh.userData.__lgLobe=arr;
}
function computeShares(){
  if(state.shares)return state.shares;const ms=meshes();if(!ms.length)return null;
  const area=new Float64Array(LOBES.length);let total=0;
  for(const m of ms){const idx=m.geometry.index?.array,pos=m.geometry.attributes.position,lo=lobeIndex(m);if(!idx||!lo)return null;
    for(let f=0;f<idx.length;f+=3){const a=idx[f],b=idx[f+1],c=idx[f+2];const k=lo[a];if(k===255||(lo[b]!==k&&lo[c]!==k))continue;
      const ux=pos.getX(b)-pos.getX(a),uy=pos.getY(b)-pos.getY(a),uz=pos.getZ(b)-pos.getZ(a),vx=pos.getX(c)-pos.getX(a),vy=pos.getY(c)-pos.getY(a),vz=pos.getZ(c)-pos.getZ(a);
      const A=.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);area[k]+=A;total+=A}}
  if(!total)return null;return state.shares=Object.fromEntries(LOBES.map((l,i)=>[l.id,area[i]/total*100]));
}
function atlasGyri(lobe){
  const reg=regions();if(!reg)return[];const list=Array.isArray(reg)?reg:Object.values(reg);
  return list.filter(r=>r&&r.id&&r.lobe===lobe&&/^G[_&]/.test(r.name||'')).map(r=>({id:r.id,name:window.brainAtlasReadableName?.(r.name)||String(r.name).replace(/^G_(and_S_)?/,'').replace(/_/g,' '),color:Array.isArray(r.color)?`rgb(${r.color.join(',')})`:'#9fb4c9'}));
}

/* ---------- 3D highlight (reversible) ---------- */
function hexRGB(h){const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function clearHighlight(repaint=true){
  for(const m of meshes()){
    if(m.userData.__lgOverlay){m.remove(m.userData.__lgOverlay);m.userData.__lgOverlay.geometry.dispose();m.userData.__lgOverlay.material.dispose();delete m.userData.__lgOverlay}
    const s=m.userData.__lgSaved;if(s){Object.assign(m.material,s);m.material.needsUpdate=true;delete m.userData.__lgSaved}
  }
  state.active=null;if(repaint)try{window.brainAtlasPaintCortex?.()}catch(_){}
  render3d();setActiveUi();
}
function render3d(){try{window.brainAtlasRequestRender?.()}catch(_){}try{if(window.brainAtlasRenderer&&window.brainAtlasScene&&window.brainAtlasCamera)window.brainAtlasRenderer.render(window.brainAtlasScene,window.brainAtlasCamera)}catch(_){}}
function paintHighlight(){
  const a=state.active;if(!a||!window.THREE)return;const T=window.THREE,k=LOBES.findIndex(l=>l.id===a.lobe),[r,g,b]=hexRGB(BY[a.lobe].color);
  for(const m of meshes()){
    const lo=lobeIndex(m);if(!lo)continue;const col=m.geometry.getAttribute('color');
    if(a.view==='highlight'){
      for(let i=0;i<lo.length;i++){const on=lo[i]===k;col.array[i*3]=on?r:46;col.array[i*3+1]=on?g:58;col.array[i*3+2]=on?b:78}
      col.needsUpdate=true;
      if(m.userData.__lgSaved){Object.assign(m.material,m.userData.__lgSaved);delete m.userData.__lgSaved;m.material.needsUpdate=true}
      if(m.userData.__lgOverlay){m.remove(m.userData.__lgOverlay);m.userData.__lgOverlay.geometry.dispose();m.userData.__lgOverlay.material.dispose();delete m.userData.__lgOverlay}
    }else{ /* x-ray: faint brain, lobe drawn as a solid overlay */
      for(let i=0;i<lo.length;i++){col.array[i*3]=150;col.array[i*3+1]=168;col.array[i*3+2]=196}col.needsUpdate=true;
      if(!m.userData.__lgSaved)m.userData.__lgSaved={transparent:m.material.transparent,opacity:m.material.opacity,depthWrite:m.material.depthWrite};
      Object.assign(m.material,{transparent:true,opacity:.16,depthWrite:false});m.material.needsUpdate=true;
      if(!m.userData.__lgOverlay){
        const idx=m.geometry.index.array,keep=[];for(let f=0;f<idx.length;f+=3){const A=idx[f],B=idx[f+1],C=idx[f+2];if(lo[A]===k&&(lo[B]===k||lo[C]===k)||lo[B]===k&&lo[C]===k)keep.push(A,B,C)}
        const geo=new T.BufferGeometry();geo.setAttribute('position',m.geometry.attributes.position);geo.setAttribute('normal',m.geometry.attributes.normal);geo.setIndex(keep);
        const mat=new T.MeshStandardMaterial({color:new T.Color(BY[a.lobe].color),roughness:.5,metalness:0,emissive:new T.Color(BY[a.lobe].color),emissiveIntensity:.18,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
        const ov=new T.Mesh(geo,mat);ov.renderOrder=8;ov.raycast=()=>{};m.add(ov);m.userData.__lgOverlay=ov;
      }
    }
  }
  render3d();
}
function showOnBrain(lobe=state.lobe,view=state.view,keepCamera){
  try{window.foldReferenceClearSelection?.()}catch(_){}
  if(typeof brainAtlasMode==='undefined'||brainAtlasMode!=='lobes')window.brainAtlasSetMode?.('lobes');
  clearHighlight(false);state.active={lobe,view};paintHighlight();setActiveUi();
  if(!keepCamera)try{window.brainAtlasSetView?.(lobe==='limbic'?'medial':'left')}catch(_){}
}
for(const name of ['brainAtlasPaintCortex','brainAtlasSetMode']){const old=window[name];if(typeof old!=='function'||old.__lg)continue;
  const fn=function(...a){const r=old.apply(this,a);try{if(state.active){if(name==='brainAtlasSetMode'&&a[0]&&a[0]!=='lobes')clearHighlight(false);else paintHighlight()}}catch(_){}return r};fn.__lg=1;window[name]=fn}

/* ---------- UI ---------- */
function statTiles(l){
  const s=computeShares(),share=s?`${s[l.id].toFixed(s[l.id]<10?1:0)}%`:'—';
  return `<div class="lg-stats"><div><b>${share}</b><span>of lobar cortex surface<small>measured on this model</small></span></div><div><b>${esc(l.pos)}</b><span>Position</span></div><div><b>${esc(l.borders)}</b><span>Boundaries</span></div></div>`;
}
function body(l){
  const img=THUMBS()[l.id],gy=atlasGyri(l.id);
  return `<header class="lg-hero"><div class="lg-hero-text"><div class="lg-kicker"><i></i>${esc(l.pos.toUpperCase())}</div><h2 id="lg-title">${esc(l.name)}</h2><p class="lg-tag">${esc(l.tag)}</p><p class="lg-where">${esc(l.where)}</p></div>
  <figure class="lg-fig">${img?`<img src="${img}" alt="${esc(l.name)} highlighted on the atlas brain" width="420" height="300">`:`<div class="lg-fig-ph"></div>`}<figcaption>${l.id==='limbic'||l.id==='insula'?'Seen through a translucent cortex':'Lateral view'} · from the atlas model</figcaption></figure></header>
  ${statTiles(l)}
  <section><h3>What it is responsible for</h3><div class="lg-fn">${l.fn.map(([t,d],i)=>`<article><span class="lg-n">${String(i+1).padStart(2,'0')}</span><h4>${esc(t)}</h4><p>${esc(d)}</p></article>`).join('')}</div><p class="lg-side"><b>Lateralisation:</b> ${esc(l.side)}.</p></section>
  <section><h3>Key regions</h3><ul class="lg-reg">${l.regions.map(([n,d])=>`<li><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('')}</ul>
  ${gy.length?`<div class="lg-chips"><small>Inspect on the brain</small>${gy.map(g=>`<button type="button" data-gy="${g.id}"><i style="background:${g.color}"></i>${esc(g.name)}</button>`).join('')}</div>`:''}</section>
  <section><h3>When this region is injured</h3><div class="lg-clin">${l.clin.map(([t,d])=>`<article><h4>${esc(t)}</h4><p>${esc(d)}</p></article>`).join('')}</div></section>
  <aside class="lg-fact"><b>Did you know</b><p>${esc(l.fact)}</p></aside>
  <p class="lg-src">General neuroanatomy teaching summary, after standard texts (Purves, <i>Neuroscience</i>; Kandel, <i>Principles of Neural Science</i>; <i>Gray’s Anatomy</i>). Lobe membership follows the Destrieux parcellation used by this atlas. Functions are distributed across networks, so no lobe works alone. Not medical advice.</p>`;
}
function build(){
  if(modal)return;
  modal=document.createElement('div');modal.id='lobe-guide';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','lg-title');
  modal.innerHTML=`<div class="lg-backdrop" data-lg-close></div><div class="lg-panel"><div class="lg-top"><div><span class="lg-eyebrow">CEREBRAL LOBES</span><strong>Lobes guide</strong></div><button class="lg-x" type="button" data-lg-close aria-label="Close lobes guide">×</button></div>
  <div class="lg-main"><nav class="lg-rail" role="tablist" aria-label="Lobes">${LOBES.map(l=>`<button role="tab" type="button" data-lobe="${l.id}" style="--c:${l.color}"><i></i><span><b>${esc(l.name)}</b><small>${esc(l.tag)}</small></span></button>`).join('')}</nav>
  <div class="lg-detail" role="tabpanel" tabindex="0"></div></div>
  <footer class="lg-bar"><div class="lg-seg" role="group" aria-label="3D display"><button type="button" data-view="highlight">Highlight</button><button type="button" data-view="xray">X-ray</button></div><button class="lg-show" type="button" data-show>Show on 3D brain</button><button class="lg-clear" type="button" data-clear>Reset brain</button><span class="lg-pager"><button type="button" data-step="-1" aria-label="Previous lobe">←</button><button type="button" data-step="1" aria-label="Next lobe">→</button></span></footer></div>`;
  shell.append(modal);
  modal.addEventListener('click',e=>{
    const t=e.target.closest('button,[data-lg-close]');if(!t)return;
    if(t.hasAttribute('data-lg-close'))return close();
    if(t.dataset.lobe)return select(t.dataset.lobe,true);
    if(t.dataset.view){state.view=t.dataset.view;state.userView=true;if(state.active)showOnBrain(state.lobe,state.view,true);setActiveUi();return}
    if(t.hasAttribute('data-show'))return showOnBrain(state.lobe,state.view);
    if(t.hasAttribute('data-clear'))return clearHighlight();
    if(t.dataset.step)return select(LOBES[(LOBES.findIndex(l=>l.id===state.lobe)+Number(t.dataset.step)+LOBES.length)%LOBES.length].id,true);
    if(t.dataset.gy){close();try{window.brainAtlasSelectCortex?.(Number(t.dataset.gy),null)}catch(_){}}
  });
  modal.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.stopPropagation();close()}
    else if(e.key==='ArrowRight'&&e.target.closest('.lg-rail'))select(LOBES[(LOBES.findIndex(l=>l.id===state.lobe)+1)%LOBES.length].id,true);
    else if(e.key==='ArrowLeft'&&e.target.closest('.lg-rail'))select(LOBES[(LOBES.findIndex(l=>l.id===state.lobe)+LOBES.length-1)%LOBES.length].id,true);
    else if(e.key==='Tab'){const f=$$('button,[tabindex="0"]',modal).filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
  });
}
function setActiveUi(){
  if(!modal)return;
  $$('.lg-rail [role=tab]',modal).forEach(b=>{const on=b.dataset.lobe===state.lobe;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  $$('.lg-seg button',modal).forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===state.view));
  const showing=state.active?.lobe===state.lobe;$('[data-show]',modal).textContent=showing?'Showing on 3D brain':'Show on 3D brain';$('[data-show]',modal).classList.toggle('on',!!showing);
  modal.style.setProperty('--lobe',BY[state.lobe].color);
  if(btn)btn.classList.toggle('on',!!state.active);
}
function select(id,focus){
  if(!BY[id])return;state.lobe=id;build();
  const d=$('.lg-detail',modal);d.innerHTML=body(BY[id]);d.scrollTop=0;
  if(!state.userView)state.view=(id==='insula'||id==='limbic')?'xray':'highlight';
  if(state.active&&state.active.lobe!==id)showOnBrain(id,state.view,true);
  setActiveUi();if(focus)$(`.lg-rail [data-lobe="${id}"]`,modal)?.focus({preventScroll:true});
}
function open(id){
  build();opener=document.activeElement;state.shares=null;
  if(id&&BY[id])state.lobe=id;select(state.lobe);modal.hidden=false;document.documentElement.classList.add('lg-open');
  requestAnimationFrame(()=>$('.lg-rail [aria-selected=true]',modal)?.focus({preventScroll:true}));
}
function close(){if(!modal)return;modal.hidden=true;document.documentElement.classList.remove('lg-open');try{opener?.focus?.({preventScroll:true})}catch(_){}}

/* launcher + legend hook */
function launcher(){
  const left=$('.ba-v163-left',shell);if(!left)return;
  if(btn&&btn.isConnected)return;
  btn=document.createElement('button');btn.type='button';btn.id='lobe-guide-launch';
  btn.innerHTML='<span class="lg-l-ic" aria-hidden="true"><i style="--c:#3D8BFF"></i><i style="--c:#35F2A0"></i><i style="--c:#FF9B38"></i><i style="--c:#A866FF"></i></span><span class="lg-l-tx"><b>Lobes guide</b><small>What each lobe does</small></span><span class="lg-l-go" aria-hidden="true">→</span>';
  btn.addEventListener('click',()=>open());
  const anchor=$('#fold-mode-legends',left)||$('#fold82-controls .fold82-choice',left);
  if(anchor)anchor.after(btn);else left.prepend(btn);
}
shell.addEventListener('click',e=>{const b=e.target.closest('#ba-lobe-legend button');if(!b)return;const m=/'(\w+)'/.exec(b.getAttribute('onclick')||'');if(m&&BY[m[1]]){e.stopPropagation();e.preventDefault();open(m[1])}},true);
launcher();const timer=setInterval(()=>{if(!shell.isConnected){clearInterval(timer);return}launcher()},700);
window.LobeGuide={open,close,show:showOnBrain,clear:clearHighlight,shares:computeShares,lobes:LOBES};
})();
