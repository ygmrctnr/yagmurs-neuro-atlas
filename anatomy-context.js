/* Context surfaces share geometry with their source; never change its visibility. */
(()=>{'use strict';
const shell=document.getElementById('brain-atlas-app-shell');if(!shell)return;
const landmarks=new Set(['Thalamus','Hippocampus','Amygdala','Caudate nucleus','Putamen','Globus pallidus','Nucleus accumbens','Corpus callosum','Medulla oblongata','Fornix','Hypothalamus']);
let enabled=true,group=null,button=null;const clones=new Map();
function remove(id){const m=clones.get(id);if(m){m.parent?.remove(m);m.material.dispose();clones.delete(id)}}
function clear(){for(const id of [...clones.keys()])remove(id)}
function sync(){
 const T=window.THREE,inv=window.foldContextInventory93?.();let scene;try{scene=pwRealBrainScene}catch(_){}
 let isolated=false;try{isolated=!!brainAtlasSelected?.isolated}catch(_){}
 if(window.NeuroClinicActive?.()||!enabled||!T||!scene||!inv?.selected||isolated||shell.classList.contains('hidden')){clear();return}
 if(['cortex','white','sulcus'].includes(inv.selected.binding?.kind)){clear();return}
 if(!group){group=new T.Group();group.name='Anatomical context — translucent landmarks';scene.add(group)}
 // Explicitly requested hidden rows remain hidden. Do not duplicate selected anatomy.
 const selected=new Set(inv.selectedMeshes);const used=new Set();scene.updateMatrixWorld(true);const inverse=new T.Matrix4().copy(scene.matrixWorld).invert();
 const relevant=inv.selected.name==='Corpus callosum'?new Set(['Thalamus','Fornix','Lateral ventricle','Third ventricle']):landmarks;
 for(const row of inv.rows){if(!relevant.has(row.item.name)||row.item.name===inv.selected.name)continue;
  if(inv.selected.binding?.nsd&&row.item.name==='Hypothalamus')continue;
  for(const source of row.meshes){if(!source?.isMesh||!source.geometry||selected.has(source)||used.has(source.uuid))continue;
   let sourceVisible=true;for(let ancestor=source;ancestor;ancestor=ancestor.parent)if(!ancestor.visible){sourceVisible=false;break}if(sourceVisible)continue;
   let hemisphere='both';try{hemisphere=baV161Hemisphere}catch(_){}
   const key=source.userData?.atlasKey||'';if(hemisphere==='left'&&/_r$/.test(key)||hemisphere==='right'&&/_l$/.test(key))continue;
   used.add(source.uuid);let m=clones.get(source.uuid);
   if(!m){const material=new T.MeshStandardMaterial({color:row.item.color||0x9baab9,roughness:.62,emissive:row.item.color||0x9baab9,emissiveIntensity:.025,transparent:true,opacity:.62,depthWrite:false,depthTest:true,side:T.FrontSide});m=new T.Mesh(source.geometry,material);m.name='Context: '+row.item.name;m.userData.foldContext93=true;m.raycast=()=>{};m.matrixAutoUpdate=false;m.renderOrder=10;group.add(m);clones.set(source.uuid,m)}
   source.updateWorldMatrix(true,false);m.matrix.multiplyMatrices(inverse,source.matrixWorld);m.matrixWorldNeedsUpdate=true;m.visible=true;
  }
 }
 for(const id of [...clones.keys()])if(!used.has(id))remove(id);
 window.brainAtlasRequestRender?.();
}
function controls(){if(button?.isConnected)return;const left=shell.querySelector('.ba-v163-left');if(!left)return;
 const block=document.createElement('div');block.style.cssText='padding:10px 14px;color:#cdd9e5;font:12px/1.5 system-ui';
 button=document.createElement('button');button.type='button';button.textContent='Nearby structures · On';button.setAttribute('aria-pressed','true');button.style.cssText='width:100%;padding:10px;border:1px solid #607c91;border-radius:9px;background:#142332;color:#e1edf4;cursor:pointer';
 button.onclick=()=>{enabled=!enabled;button.textContent='Nearby structures · '+(enabled?'On':'Off');button.setAttribute('aria-pressed',String(enabled));sync()};
 const note=document.createElement('div');note.textContent='Selected structure: solid · Nearby anatomy: softly translucent';note.style.marginTop='6px';block.append(button,note);
 const details=[...left.querySelectorAll('details')].find(x=>/scene.*opacity/i.test(x.querySelector('summary')?.textContent||''));(details||left).append(block);
}
shell.addEventListener('fold:atlas-state',sync);shell.addEventListener('fold:reference-mesh-status',sync);const timer=setInterval(()=>{if(!shell.isConnected){clearInterval(timer);clear();return}controls();sync()},350);
window.FoldContext93={sync,get count(){return clones.size},setEnabled(v){enabled=!!v;sync()}};controls();sync();
})();
