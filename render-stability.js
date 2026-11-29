/* Single rendering policy for cerebellar surfaces; bounded explicit Focus. */
(()=>{'use strict';
const shell=document.getElementById('brain-atlas-app-shell');if(!shell)return;
function focus(){window.foldV151CancelCamera?.();return window.foldSafeFocus94?.()||false}
shell.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b||b.textContent.trim()!=='Focus')return;e.preventDefault();e.stopImmediatePropagation();focus()},true);
const selectionBackup=new Map();
function apply(){
 if(window.NeuroClinicActive?.())return;
 for(const [mat,old]of selectionBackup)Object.assign(mat,old);selectionBackup.clear();
 let map,cam,ctl;try{map=pwAtlasStructureMeshes;cam=brainAtlasCamera;ctl=brainAtlasControls}catch(_){return}
 if(!map)return;const item=window.FOLD_V146_PANEL_STATE?.selected;
 const inner=item?.name==='Cerebellar white matter'||item?.name==='Cerebellar deep nuclei';
 for(const [key,mesh]of map){if(!/^cerebellum_(ctx|wm)_[lr]$/.test(key)||!mesh?.material)continue;
  const mat=mesh.material,isCtx=key.includes('_ctx_'),translucent=isCtx&&inner;
  const changed=mat.transparent!==translucent||mat.side!==window.THREE.FrontSide||mat.flatShading;
  mat.transparent=translucent;mat.opacity=translucent?.22:1;mat.depthWrite=!translucent;mat.depthTest=true;mat.side=window.THREE.FrontSide;mat.flatShading=false;
  mat.roughness=.88;mat.metalness=0;if('clearcoat'in mat)mat.clearcoat=.025;
  mesh.renderOrder=translucent?2:0;if(changed)mat.needsUpdate=true;
 }
 // Remove stale legacy expanded outline shells, including those created before this policy.
 for(const mesh of map.values()){const outline=mesh.getObjectByName?.('ba-v167-outline');if(outline){outline.parent?.remove(outline);outline.material?.dispose?.()}}
 // Never draw old primitive anatomy as if it were a segmented structure.
 for(const [key,list]of (window.FOLD_SCHEMATIC_PREVIEW?.meshes||[]))if(key!=='cerebellar_deep_nuclei')for(const m of list)m.visible=false;
 const inv=window.foldContextInventory93?.();
 const deep=inv?.selected&&!inv.selected._unavailable&&!['cortex','white','sulcus','context'].includes(inv.selected.binding?.kind);
 if(deep){for(const mesh of inv.selectedMeshes||[]){if(!mesh.visible||!mesh.material||Array.isArray(mesh.material))continue;const mat=mesh.material;
  selectionBackup.set(mat,{opacity:mat.opacity,transparent:mat.transparent,depthWrite:mat.depthWrite});
  mat.opacity=1;mat.transparent=false;mat.depthWrite=true;mat.depthTest=true;
 }}
 // Near plane stays small at every zoom level. Never refit on selection.
 if(cam&&cam.near!==.08){cam.near=.08;cam.updateProjectionMatrix()}
}
let bound=null;
function install(){
 let r;try{r=brainAtlasRenderer}catch(_){}
 if(r&&r!==bound){const original=r.render;r.render=function(...args){apply();return original.apply(this,args)};bound=r}
 // All public focus entrypoints now use the same world-space fit.
 for(const name of ['brainAtlasFocusSelection','foldFocusInternalDetail','foldFocusBrainstemSubdivision','foldFocusVentricularDetail'])if(typeof window[name]==='function')window[name]=focus;
}
window.FoldRender94={apply,focus};install();const timer=setInterval(()=>{if(!shell.isConnected){clearInterval(timer);return}install()},500);
})();
