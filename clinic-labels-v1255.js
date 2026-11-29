/* Phase 5 — surface-anchored educational labels. No geometry deformation. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Only homogeneous labelled triangles are eligible; early proxy additionally uses the
// very same anterior subset as the existing context-pass proxy geometry.
function facesFor(geometry,ids,id,cut=null){const p=geometry.getAttribute('position'),idx=geometry.getIndex()?.array,out=[];if(!p||!idx)return out;
 for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2];if(ids&&(ids[a]!==id||ids[b]!==id||ids[c]!==id))continue;
  const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;if(cut!==null&&y<cut)continue;out.push([(p.getX(a)+p.getX(b)+p.getX(c))/3,y,(p.getZ(a)+p.getZ(b)+p.getZ(c))/3]);}
 return out;
}
function sample(points,n=40){if(points.length<=n)return points;return Array.from({length:n},(_,i)=>points[Math.floor((i+.5)*points.length/n)]);}
function layout(items,w,h){if(w<200||h<160)return [];const out=[];for(const it of items.slice(0,1)){const band=Math.min(170,w*.42),side=it.x+24+band<=w-8?1:-1,ly=clamp(it.y-22,14,h-14),lx=side===1?clamp(it.x+18,8,w-band-8):clamp(it.x-18-band,8,w-band-8);out.push({...it,side,ly,lx,band});}return out;}
function create({T,canvas,host,surfaces,deep,patches,regions}){
 if(!T?.Raycaster||!T?.Vector3?.prototype?.project||!canvas||!host)return null;
 const layer=document.createElement('div');layer.className='ync-anatomical-labels';layer.setAttribute('aria-hidden','true');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');layer.append(svg);host.append(layer);
 const cache=new Map(),ray=new T.Raycaster(),idByName=new Map(regions.map(r=>[r.name,r.id]));let last='',lastTime=0,shown=[];const prior=new Map();
 const identity=it=>JSON.stringify([it.region||'',it.key||'',it.keys||[],!!it.proxy,it.meshIndex??null]);
 function candidates(it){const key=identity(it);if(cache.has(key))return cache.get(key);let list=[];
  if(it.region){const id=idByName.get(it.region);if(id!==undefined){if(it.proxy&&patches.length){patches.forEach((mesh,j)=>{if(it.meshIndex!=null&&it.meshIndex!==j)return;list.push(...sample(facesFor(mesh.geometry,null,null)).map(p=>({mesh,p,patch:true})));});}
   surfaces.forEach((s,j)=>{if(it.meshIndex!=null&&it.meshIndex!==j)return;const cut=it.proxy?root.NeuroClinicRenderV123?.anteriorCut(s.mesh.geometry,s.regionId,id)??null:null;list.push(...sample(facesFor(s.mesh.geometry,s.regionId,id,cut)).map(p=>({mesh:s.mesh,p,cortical:true})));});}}
  else{const keys=it.keys||(it.key?[it.key]:[]);deep.filter(d=>keys.includes(d.key)).forEach(d=>list.push(...sample(facesFor(d.mesh.geometry,null,null),32).map(p=>({mesh:d.mesh,p}))));}
  cache.set(key,list);return list;
 }
 function update(camera,items,opacity,selected,force=false){const now=performance.now();if(!camera||!layer.isConnected||(!force&&now-lastTime<100))return;lastTime=now;
  const r=canvas.getBoundingClientRect(),hr=host.getBoundingClientRect(),w=r.width,h=r.height;if(!w||!h)return;
  const sig=[camera.matrixWorld?.elements?.map(x=>x.toFixed(3)).join(','),camera.projectionMatrix?.elements?.map(x=>x.toFixed(3)).join(','),w,h,opacity>.9,opacity>.55,items.map(identity).join(';'),selected?identity(selected):'',deep.filter(x=>x.mesh.visible).length].join('|');
  if(!force&&sig===last)return;last=sig;layer.style.left=(r.left-hr.left)+'px';layer.style.top=(r.top-hr.top)+'px';layer.style.width=w+'px';layer.style.height=h+'px';svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const cameraPos=camera.getWorldPosition(new T.Vector3());const core=deep.filter(d=>d.mesh.visible).map(d=>d.mesh),cort=surfaces.map(s=>s.mesh),resolved=[];const unique=new Set();
  for(const it of (selected?[{...selected,selected:true}]:[])){const ident=identity(it);if(unique.has(ident))continue;unique.add(ident);if(resolved.length>=1)break;
   const pool=candidates(it).filter(c=>c.mesh.visible&&(!it.proxy || (opacity>.55 ? !c.patch : c.patch||!patches.length))).map(c=>{const v=new T.Vector3(...c.p).applyMatrix4(c.mesh.matrixWorld),ndc=v.clone().project(camera);return {...c,v,ndc,dist:v.distanceTo(cameraPos)};}).filter(c=>Math.abs(c.ndc.x)<.96&&Math.abs(c.ndc.y)<.94&&c.ndc.z>=-1&&c.ndc.z<=1).sort((a,b)=>a.dist-b.dist);
   const previous=prior.get(ident);if(previous){const idx=pool.findIndex(c=>c.mesh===previous.mesh&&c.p===previous.p);if(idx>0)pool.unshift(pool.splice(idx,1)[0]);}
   let found=null;for(const c of pool.slice(0,10)){// Hide labels whose anchor is geometrically occluded; transparent cortex is ignored for deep targets.
    if(c.patch&&!c.mesh.visible)continue;const blockers=c.cortical?core.concat(cort):opacity>.55?core.concat(cort):core.concat(c.patch?[c.mesh]:[]);
    ray.setFromCamera(new T.Vector2(c.ndc.x,c.ndc.y),camera);ray.far=c.dist+2.2;const hits=ray.intersectObjects(blockers,false);const hit=hits[0];if(!hit||hit.object!==c.mesh||hit.point.distanceTo(c.v)>2.2)continue;found=c;break;}
   if(found){prior.set(ident,found);resolved.push({label:it.shortLabel||it.label,kind:it.selected?'selected':it.kind==='context'?'context':'tau',x:(found.ndc.x+1)*w/2,y:(1-found.ndc.y)*h/2});}else prior.delete(ident);
  }
  const output=layout(resolved,w,h);svg.replaceChildren();for(const old of [...layer.querySelectorAll('.ync-anatomical-tag')])old.remove();shown=output.map(x=>x.label);
  for(const it of output){const e=document.createElement('span');e.className='ync-anatomical-tag '+it.kind;e.textContent=it.label;e.style.left=it.lx+'px';e.style.top=it.ly+'px';e.style.maxWidth=it.band+'px';layer.append(e);const left=it.side>0?it.lx:it.lx+it.band-e.offsetWidth;e.style.left=left+'px';const end=it.side>0?left:left+e.offsetWidth;const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',`M${it.x} ${it.y} L${end} ${it.ly}`);path.setAttribute('class',it.kind);svg.append(path);const dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('cx',it.x);dot.setAttribute('cy',it.y);dot.setAttribute('r','2.5');dot.setAttribute('class',it.kind);svg.append(dot);}
 }
 return {update,dispose(){layer.remove();cache.clear();prior.clear();},shown:()=>shown.slice(),invalidate(){last='';lastTime=-Infinity;}};
}
const api={facesFor,sample,layout,create};root.NeuroClinicLabelsV1255=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
