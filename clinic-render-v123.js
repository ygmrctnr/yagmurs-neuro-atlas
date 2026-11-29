/* Clinic v12.3: independent material/visibility ownership and a nearest-surface
   cortical compositing pass. No source atlas vertices, labels or indices are edited. */
(function(){'use strict';
const hooks=new WeakMap();
/* Phase 4: all coefficients are display choices, not anatomical or tau measurements. */
const palette={hippocampus:0x398d78,amygdala:0x9d5269,thalamus:0x647e71,latvent:0x268fb9,thirdvent:0x268fb9,fourthvent:0x268fb9,lateral_ventricle:0x268fb9,corpus_callosum:0xe0be91,cerebellum_ctx:0x805345,cerebellum_wm:0xa88b71,brainstem:0x5c719b,caudate:0x547ba3,putamen:0xb17a4d,pallidum:0x8b739e,fornix:0xc6a36a,olfactory:0x78944d,optic:0xbca67c,hypothalamus:0x987665};
const display={healthy:[228,151,166],tau:[148,82,236],deepTau:0xd83d85,exposure:.94};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>x*x*(3-2*x);
function linear(T,hex){const c=new T.Color(hex);return c.convertSRGBToLinear?c.convertSRGBToLinear():c;}
function byte(v){const x=v/255;return Math.round(255*(x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)));}
function corticalNeutral(depth,count){
 const sorted=depth?Array.from(depth).filter(Number.isFinite).sort((a,b)=>a-b):[];
 const lo=sorted[Math.floor(sorted.length*.06)]??-1,hi=sorted[Math.floor(sorted.length*.94)]??1;
 const base=display.healthy.map(byte),out=new Uint8Array(count*3);
 for(let i=0;i<count;i++){const d=depth?.[i];const g=Number.isFinite(d)?smooth(clamp((d-lo)/Math.max(hi-lo,1e-6),0,1)):0;
  // FreeSurfer sulc: positive = sulcal; use real scalar field, no invented folds.
  const shade=1-.48*Math.pow(g,1.25);for(let c=0;c<3;c++)out[i*3+c]=Math.round(base[c]*shade);
 }return out;
}
function stageColors(neutral,weights){const base=byte(display.healthy[0]),violet=display.tau.map(byte),out=new Uint8Array(neutral.length);for(let i=0;i<weights.length;i++){const k=i*3,t=Math.pow(clamp(weights[i],0,1),.76),shade=neutral[k]/Math.max(1,base);for(let c=0;c<3;c++)out[k+c]=Math.round(neutral[k+c]*(1-t)+violet[c]*shade*t);}return out;}
function deepColor(T,key,source){key=key.replace(/^allen_/,'');const k=Object.keys(palette).sort((a,b)=>b.length-a.length).find(k=>key===k||key.startsWith(k+'_'));return k?linear(T,palette[k]):(source.userData?.baseColor?.clone?.()||source.material.color?.clone?.()||linear(T,0x8392a7));}
function style(kind,key=''){if(kind==='cortex')return {roughness:.86,metalness:0,clearcoat:0,clearcoatRoughness:1};if(/vent/i.test(key))return {roughness:.78,metalness:0,clearcoat:0,clearcoatRoughness:1};if(/cerebellum/i.test(key))return {roughness:.89,metalness:0,clearcoat:0,clearcoatRoughness:1};return {roughness:.83,metalness:0,clearcoat:0,clearcoatRoughness:1};}
function applyStyle(mat,kind,key){const values=style(kind,key);for(const [k,v] of Object.entries(values))if(k==='roughness'||k==='metalness'||k in mat)mat[k]=v;if('transmission'in mat)mat.transmission=0;}
// Facing-dependent opacity on the nearest cortical surface. Fully opaque remains fully opaque.
// Uses r128's standard/physical fragment-shader normal and view-position variables.
const ghostGLSL=`
float clinicFacing = clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.0,1.0);
float clinicRim = pow(1.0-clinicFacing,1.6);
float clinicGhost = 1.0-smoothstep(0.70,0.999,diffuseColor.a);
diffuseColor.a = clamp(diffuseColor.a * mix(1.0,mix(0.54,1.24,clinicRim),clinicGhost),0.0,1.0);
`;
function installGhost(mat){const marker='#include <normal_fragment_maps>';mat.onBeforeCompile=function(shader){if(shader.fragmentShader.includes(marker))shader.fragmentShader=shader.fragmentShader.replace(marker,marker+'\n'+ghostGLSL);};mat.customProgramCacheKey=()=> 'neuroclinic-phase4-facing-alpha-r128';}
function rig(T,scene){
 const h=new T.HemisphereLight(0xffeee7,0x594e59,.63);
 const key=new T.DirectionalLight(0xfff4ec,1.12);key.position.set(-105,155,115);
 const fill=new T.DirectionalLight(0xffe9df,.26);fill.position.set(130,40,80);
 const rim=new T.DirectionalLight(0xe3e8f5,.20);rim.position.set(25,105,-160);
 for(const l of [h,key,fill,rim]){l.userData.ynaStudio=true;scene.add(l);}
}
function sourceMatrix(T,source){
 // Ignore transient exploded offsets when the original atlas has saved a base position.
 source.updateWorldMatrix(true,false);const p=window.FOLD_V125_EXPLORATION;
 const base=p?.baseCortex?.get(source)||p?.basePos?.get(source);
 const pos=base?.position||base?.pos||((base?.isVector3)?base:null);
 if(pos&&source.parent){const local=new T.Matrix4().compose(pos,source.quaternion,source.scale);return new T.Matrix4().multiplyMatrices(source.parent.matrixWorld,local);}
 return source.matrixWorld.clone();
}
// Illustrative linear scale factors, NOT measured Braak-stage volume ratios.
const structuralScales={hippocampus:[1,.94,.85,.76],amygdala:[1,1,.90,.80],latvent:[1,1,1.10,1.18],thalamus:[1,1,1,.90],corpus_callosum:[1,1,1,.88]};
function structuralScale(key,p){const k=key==='corpus_callosum'?key:String(key).match(/^(hippocampus|amygdala|latvent|thalamus)_[lr]$/)?.[1],a=structuralScales[k];if(!a)return 1;p=clamp(Number(p)||0,0,3);const lo=Math.floor(p),hi=Math.min(lo+1,3);return a[lo]+(a[hi]-a[lo])*smooth(p-lo);}
function localCenter(g){const a=g.getAttribute('position');if(!a?.count||!a.getX||!a.getY||!a.getZ)return null;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<a.count;i++){const v=[a.getX(i),a.getY(i),a.getZ(i)];for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[j]);hi[j]=Math.max(hi[j],v[j]);}}return lo.map((v,j)=>(v+hi[j])/2);}
// M * T(c) * S(s) * T(-c). Recompute from the immutable healthy transform.
function scaledMatrix(base,c,s,out){for(let i=0;i<16;i++)out[i]=base[i];if(s===1)return out;for(let i=0;i<3;i++){out[12+i]=base[12+i]+(1-s)*(base[i]*c[0]+base[4+i]*c[1]+base[8+i]*c[2]);for(let j=0;j<3;j++)out[j*4+i]=base[j*4+i]*s;}return out;}
// Same-subject callosal label is a thin midline segmentation: preserve its arch,
// shrink only the medial-lateral thickness (local RAS X), not length or height.
function callosalMatrix(base,c,s,out){for(let i=0;i<16;i++)out[i]=base[i];for(let i=0;i<3;i++){out[i]=base[i]*s;out[12+i]=base[12+i]+(1-s)*base[i]*c[0];}return out;}
function ventricularAmount(p){return p<=2?(.10/.18)*smooth(clamp(p-1,0,1)):(.10/.18)+(1-.10/.18)*smooth(clamp(p-2,0,1));}
function meshAt(T,source,g,mat,matrix){const m=new T.Mesh(g,mat);m.name=source.name;m.userData={...source.userData};m.matrixAutoUpdate=false;m.matrix.copy(matrix);m.matrixWorldNeedsUpdate=true;return m;}
function anteriorCut(geom,regions,regionId){const p=geom.getAttribute('position'),ys=[];if(!p?.getY||!regions)return null;for(let i=0;i<regions.length;i++)if(regions[i]===regionId)ys.push(p.getY(i));ys.sort((a,b)=>a-b);return ys.length?ys[Math.floor(ys.length*.50)]:null;}
function proxyGeometry(T,geom,regions,regionId){const indices=geom.getIndex()?.array;if(!indices||regionId==null)return null;const p=geom.getAttribute('position'),cut=anteriorCut(geom,regions,regionId),subset=[];for(let j=0;j<indices.length;j+=3){const a=indices[j],b=indices[j+1],c=indices[j+2];if(regions[a]===regionId&&regions[b]===regionId&&regions[c]===regionId&&(cut===null||(p.getY(a)+p.getY(b)+p.getY(c))/3>=cut))subset.push(a,b,c);}if(!subset.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',p);g.setAttribute('normal',geom.getAttribute('normal'));g.setIndex(subset);g.computeBoundingSphere();return g;}
// Display-only thinning along the matched pial-to-white vertex direction. Not patient MRI morphometry.
function corticalMorphData(g,white,reg,regions,lateWeights,primary){
 const a=g.getAttribute('position')?.array,b=white?.getAttribute('position')?.array,idx=g.getIndex()?.array,wi=white?.getIndex()?.array;
 if(!a||!b||a.length!==b.length||!reg||reg.length*3!==a.length||!idx||!wi||idx.length!==wi.length||!idx.every((v,i)=>v===wi[i]))return null;
 const n=reg.length,base=new Float32Array(a),delta=new Float32Array(a.length),primarySet=new Set(primary||[]);
 let weights=Float32Array.from(reg,id=>{const k=regions[id]?.name;return primarySet.has(k)||k==='Medial_wall'||!k?0:Math.min(1,Math.max(0,lateWeights?.[k]||0));});
 // Smooth boundaries over two edge-neighbour passes; keep primary fields relatively spared.
 const degrees=new Uint16Array(n);for(let j=0;j<idx.length;j++)degrees[idx[j]]+=2;
 for(let pass=0;pass<2;pass++){const sum=new Float32Array(n);for(let j=0;j<idx.length;j+=3){const x=idx[j],y=idx[j+1],z=idx[j+2];sum[x]+=weights[y]+weights[z];sum[y]+=weights[x]+weights[z];sum[z]+=weights[x]+weights[y];}weights=weights.map((w,i)=>degrees[i]?w*.55+.45*sum[i]/degrees[i]:w);}
 for(let i=0;i<n;i++){const j=i*3,dx=b[j]-a[j],dy=b[j+1]-a[j+1],dz=b[j+2]-a[j+2],len=Math.hypot(dx,dy,dz);if(!Number.isFinite(len)||len<.05)continue;const f=Math.min(.14*weights[i],.55/len);delta[j]=dx*f;delta[j+1]=dy*f;delta[j+2]=dz*f;}
 // Reject local displacements that would reverse a triangle at any interpolation point.
 // Dot(original normal, deformed normal) is quadratic in the interpolation fraction.
 const blocked=new Uint8Array(n);
 for(let pass=0;pass<20;pass++){
  const newly=new Set();
  for(let j=0;j<idx.length;j+=3){const x=idx[j]*3,y=idx[j+1]*3,z=idx[j+2]*3;
   const u=[a[y]-a[x],a[y+1]-a[x+1],a[y+2]-a[x+2]],v=[a[z]-a[x],a[z+1]-a[x+1],a[z+2]-a[x+2]];
   const du=[delta[y]-delta[x],delta[y+1]-delta[x+1],delta[y+2]-delta[x+2]],dv=[delta[z]-delta[x],delta[z+1]-delta[x+1],delta[z+2]-delta[x+2]];
   const cross=(b,c)=>[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]],dot=(b,c)=>b[0]*c[0]+b[1]*c[1]+b[2]*c[2];
   const n0=cross(u,v),c=dot(n0,n0);if(c<1e-12)continue;const l=dot(n0,cross(du,v))+dot(n0,cross(u,dv)),q=dot(n0,cross(du,dv));
   const t=q>0?clamp(-l/(2*q),0,1):1;const min=Math.min(c,c+l+q,c+l*t+q*t*t);
   if(min<c*.12)for(const i of [x/3,y/3,z/3])if(!blocked[i])newly.add(i);
  }
  if(!newly.size)break;
  for(const i of newly){blocked[i]=1;delta.fill(0,i*3,i*3+3);}
  if(pass===19)delta.fill(0); // safe fallback if a pathological surface never stabilizes
 }
 return {base,delta};
}
function corticalAmount(p){return smooth(clamp((p-2),0,1));}
function writeCorticalPose(out,base,delta,amount){if(amount===0){out.set(base);return;}for(let i=0;i<out.length;i++)out[i]=base[i]+delta[i]*amount;}
function create({T,renderer,sourceScene,surfaces,whiteSurfaces=[],deepMaps,regions,lateWeights={},primary=[]}){
 if(!T?.Scene||!renderer?.render||!renderer?.clear||!sourceScene)throw Error('Clinic WebGL renderer unavailable');
 const contextScene=new T.Scene(),depthScene=new T.Scene(),cortexScene=new T.Scene();
 contextScene.name='Clinic opaque anatomical context';depthScene.name='Clinic nearest cortical depth';cortexScene.name='Clinic cortical colour';rig(T,contextScene);rig(T,cortexScene);
 const cortical=[],deep=[],patches=[],morphs=[],geometryAudit=[],owned=new Set();const seen=new Set();
 const proxyId=regions.find(r=>r.name==='G_oc-temp_med-Parahip')?.id;
 for(const [surfaceIndex,source] of surfaces.entries()){if(!source?.geometry?.getAttribute('color'))continue;
  const g=source.geometry.clone();owned.add(g);const matrix=sourceMatrix(T,source);
  const Physical=T.MeshPhysicalMaterial||T.MeshStandardMaterial;const m=new Physical({color:0xffffff,vertexColors:true,...style('cortex'),side:T.FrontSide,transparent:false,depthWrite:false,depthTest:true,depthFunc:T.LessEqualDepth});installGhost(m);
  const mesh=meshAt(T,source,g,m,matrix);cortexScene.add(mesh);owned.add(m);
  const dm=new T.MeshBasicMaterial({colorWrite:false,side:T.FrontSide,depthTest:true,depthWrite:true,depthFunc:T.LessEqualDepth});const depth=meshAt(T,source,g,dm,matrix);depthScene.add(depth);owned.add(dm);
  const reg=source.userData?.regions||source.geometry.getAttribute('regionId')?.array;
  cortical.push(mesh);
  const white=whiteSurfaces[surfaceIndex];const morph=corticalMorphData(g,white?.geometry,reg,regions,lateWeights,primary);if(morph)morphs.push({...morph,g,patch:null,amount:0});
  // Explicitly expose only the existing medial-temporal proxy parcel through the shell.
  // This is a display overlay of source faces, not a separate entorhinal segmentation.
  const pg=reg&&proxyGeometry(T,g,reg,proxyId);
  if(pg){const pm=new T.MeshStandardMaterial({color:linear(T,0xb56af2),roughness:.56,metalness:0,side:T.FrontSide,transparent:true,opacity:0,depthWrite:false,depthTest:true});const patch=meshAt(T,source,pg,pm,matrix);patch.name='Medial temporal region · schematic proxy';patch.visible=false;patch.renderOrder=2;contextScene.add(patch);patches.push(patch);if(morph)morphs[morphs.length-1].patch=pg;owned.add(pg);owned.add(pm);}
 }
 for(const [i,map] of deepMaps.entries())for(const [key,source] of map?.entries?.()||[]){if(!source?.geometry?.getAttribute('position')||seen.has(source))continue;seen.add(source);const g=source.geometry.clone();owned.add(g);
  // Only native aseg display copies are faired; independently validated Allen/reference meshes are unchanged.
  if(source.geometry.userData?.phase3Display){geometryAudit.push(source.geometry.userData.phase3Display);}else if(i===0&&source.userData?.atlasType==='aseg'&&window.NeuroClinicSurfaceV124){const attr=g.getAttribute('position'),idx=g.getIndex()?.array;if(attr?.array&&idx){const result=window.NeuroClinicSurfaceV124.fair(attr.array,idx,String(key));geometryAudit.push(result.metrics);if(result.metrics.status==='display-smoothed'){attr.array.set(result.positions);attr.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();}}}
  const ventMorph=window.NeuroClinicRegistrationV12511?.bind(key,g)||null;const matrix=sourceMatrix(T,source);const c=deepColor(T,String(key),source);const Physical=T.MeshPhysicalMaterial||T.MeshStandardMaterial;const mat=new Physical({color:c,emissive:0x000000,emissiveIntensity:0,...style('deep',String(key)),side:T.FrontSide,transparent:false,opacity:1,depthTest:true,depthWrite:true});owned.add(mat);const mesh=meshAt(T,source,g,mat,matrix);mesh.visible=false;contextScene.add(mesh);deep.push({key,mesh,isMain:i===0,baseMatrix:matrix.clone(),center:structuralScale(key,3)!==1?localCenter(g):null,structuralScale:1,ventMorph,registrationMismatch:/^latvent_[lr]$/.test(key)&&!ventMorph});}
 if(!cortical.length){for(const x of owned)x.dispose();throw Error('No usable source cortex');}
 const instance={cortical,deep,patches,geometryAudit,contextScene,depthScene,cortexScene,active:true,passes:0,
  morphs,
  setStructuralPose(p){const amount=Math.round(corticalAmount(p)*64)/64;for(const it of morphs){if(it.amount===amount)continue;const attr=it.g.getAttribute('position');writeCorticalPose(attr.array,it.base,it.delta,amount);attr.needsUpdate=true;it.g.computeVertexNormals();it.g.computeBoundingBox();it.g.computeBoundingSphere();it.patch?.computeBoundingSphere();it.amount=amount;}for(const it of deep){if(!it.center||!it.baseMatrix.elements||!it.mesh.matrix.elements)continue;const factor=structuralScale(it.key,p);if(factor===it.structuralScale)continue;if(/^latvent_[lr]$/.test(it.key)){
   // Fail closed on mismatched source rather than reverting to isotropic collision-prone growth.
   if(it.ventMorph){const a=it.mesh.geometry.getAttribute('position'),amount=ventricularAmount(p);window.NeuroClinicRegistrationV12511.write(a.array,it.ventMorph,amount);a.needsUpdate=true;it.mesh.geometry.computeVertexNormals();it.mesh.geometry.computeBoundingBox();it.mesh.geometry.computeBoundingSphere();it.ventMorph.amount=amount;}
   it.structuralScale=it.ventMorph?factor:1;
  }else{(it.key==='corpus_callosum'?callosalMatrix:scaledMatrix)(it.baseMatrix.elements,it.center,factor,it.mesh.matrix.elements);it.structuralScale=factor;}it.mesh.matrixWorldNeedsUpdate=true;it.mesh.updateMatrixWorld?.(true);}},
  setProxy(weight,opacity){const a=Math.min(.72,Math.max(0,weight*(1-opacity)*1.10));for(const p of patches){p.visible=a>.005;p.material.opacity=a;}},
  dispose(){instance.active=false;for(const x of owned)x.dispose();owned.clear();for(const sc of [contextScene,depthScene,cortexScene])sc.clear();const h=hooks.get(renderer);if(h?.instance===instance)h.instance=null;}
 };
 let h=hooks.get(renderer);if(!h){h={instance:null,original:renderer.render};hooks.set(renderer,h);renderer.render=function(scene,camera,...args){const r=h.instance;if(!r?.active||scene!==r.sourceScene)return h.original.call(this,scene,camera,...args);
   const prev=this.autoClear,exposure=this.toneMappingExposure;this.autoClear=false;this.toneMappingExposure=display.exposure;try{this.clear(true,true,true);h.original.call(this,r.contextScene,camera,...args);h.original.call(this,r.depthScene,camera,...args);h.original.call(this,r.cortexScene,camera,...args);r.passes++;r.afterRender?.(camera);}finally{this.autoClear=prev;this.toneMappingExposure=exposure;}
  };}
 h.instance=instance;instance.sourceScene=sourceScene;return instance;
}
window.NeuroClinicRenderV123={create,linear,anteriorCut,corticalNeutral,stageColors,applyStyle,display,ghostGLSL,structuralScale,scaledMatrix,callosalMatrix,ventricularAmount,localCenter,corticalMorphData,corticalAmount,writeCorticalPose};
})();
