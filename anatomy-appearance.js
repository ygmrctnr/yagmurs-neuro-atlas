/* Final light/material policy; source positions, topology and transforms are untouched. */
(()=>{'use strict';
const shell=document.getElementById('brain-atlas-app-shell');if(!shell)return;
const lights=new WeakMap();let installed=null;
function material(m,values){if(!m)return;const recompile=('transparent'in values&&m.transparent!==values.transparent)||('side'in values&&m.side!==values.side)||m.flatShading;Object.assign(m,values);if(recompile)m.needsUpdate=true;}
function apply(scene){
 const T=window.THREE;if(!T||!scene||shell.classList.contains('hidden')||scene.name?.startsWith('Clinic ')||window.NeuroClinicActive?.())return;
 let rig=lights.get(scene);
 if(!rig){rig=new T.Group();rig.name='Yagmur anatomy studio';
  const ambient=new T.HemisphereLight(0xffeee8,0x493f47,.63);
  const key=new T.DirectionalLight(0xfff0e9,.96);key.position.set(-8,10,7);
  const fill=new T.DirectionalLight(0xffe9df,.26);fill.position.set(7,2,4);
  const rim=new T.DirectionalLight(0xe3e8f5,.20);rim.position.set(3,6,-8);
  for(const light of [ambient,key,fill,rim]){light.userData.ynaStudio=true;rig.add(light)}scene.add(rig);lights.set(scene,rig);
 }
 // Consolidate only this atlas scene's competing legacy light rigs.
 scene.traverse(o=>{if(o.isLight&&!o.userData.ynaStudio)o.intensity=0});
 let surfaces=[];try{surfaces=pwRealBrainSurfaceMeshes||[]}catch(_){}
 for(const mesh of surfaces){const mat=mesh?.material;if(!mat||Array.isArray(mat))continue;
  material(mat,{roughness:.86,metalness:0,clearcoat:0,clearcoatRoughness:1,transmission:0,emissiveIntensity:.015,flatShading:false,depthTest:true});
  if(mat.opacity>=.99)material(mat,{transparent:false,opacity:1,depthWrite:true});
 }
 const inv=window.foldContextInventory93?.();if(!inv)return;
 const selected=new Set(inv.selectedMeshes||[]),seen=new Set();
 const deepMode=(()=>{try{return brainAtlasMode==='deep'}catch(_){return false}})();
 for(const row of inv.rows){if(['cortex','white','sulcus','context'].includes(row.item.binding?.kind))continue;
  for(const mesh of row.meshes){if(!mesh?.isMesh||!mesh.material||Array.isArray(mesh.material)||seen.has(mesh))continue;seen.add(mesh);
   const mat=mesh.material;
   material(mat,{roughness:.82,metalness:0,clearcoat:0,clearcoatRoughness:1,flatShading:false,depthTest:true,emissiveIntensity:.025});
   const innerCerebellum=/Cerebellar (white matter|deep nuclei)/.test(inv.selected?.name||'');
   if(!(innerCerebellum&&row.item.name==='Cerebellum')&&(selected.has(mesh)||deepMode&&mat.opacity>=.8)){
    material(mat,{transparent:false,opacity:1,depthWrite:true});if(row.item.color)mat.color?.set(row.item.color);
   }
  }
 }
}
function install(){let renderer;try{renderer=brainAtlasRenderer}catch(_){}
 if(!renderer||installed===renderer)return;const render=renderer.render;
 renderer.render=function(scene,...args){apply(scene);return render.call(this,scene,...args)};installed=renderer;
}
window.YNAAnatomyAppearance={apply};install();setInterval(install,600);
})();
