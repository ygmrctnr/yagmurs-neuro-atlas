/* Categorical interpolation of the original per-vertex Destrieux labels.
 * No vertices, parcels or coordinates are changed. At a boundary this is a
 * display approximation, not a new anatomical segmentation. */
(function(root){
  'use strict';
  function labelFromWeights(ids, weights){
    const totals=new Map();
    for(let i=0;i<3;i++) totals.set(ids[i],(totals.get(ids[i])||0)+Math.max(0,weights[i]));
    const ranked=Array.from(totals).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
    // Do not invent a label when a point lies exactly on a categorical boundary.
    return ranked.length>1 && Math.abs(ranked[0][1]-ranked[1][1])<1e-8 ? 0 : ranked[0][0];
  }
  function labelAtPoint(ids, verts, point){
    const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
    const u=sub(verts[1],verts[0]),v=sub(verts[2],verts[0]),w=sub(point,verts[0]);
    const uu=dot(u,u),uv=dot(u,v),vv=dot(v,v),wu=dot(w,u),wv=dot(w,v),den=uu*vv-uv*uv;
    if(!Number.isFinite(den)||den<=0)return null;
    const b=(vv*wu-uv*wv)/den,c=(uu*wv-uv*wu)/den;
    if(!Number.isFinite(b)||!Number.isFinite(c))return null;
    return labelFromWeights(ids,[1-b-c,b,c]);
  }
  function fromHit(hit){
    const obj=hit?.object, face=hit?.face, labels=obj?.geometry?.getAttribute('regionId'),pos=obj?.geometry?.getAttribute('position');
    if(!face||!labels||!pos||!hit.point||!root.THREE)return null;
    const indices=[face.a,face.b,face.c];
    if(indices.some(i=>!Number.isInteger(i)||i<0||i>=pos.count||i>=labels.count))return null;
    const ids=indices.map(i=>Math.round(labels.getX(i)));
    if(ids.every(x=>x===ids[0]))return ids[0];
    const verts=indices.map(i=>new root.THREE.Vector3(pos.getX(i),pos.getY(i),pos.getZ(i)).applyMatrix4(obj.matrixWorld).toArray());
    return labelAtPoint(ids,verts,hit.point.toArray());
  }
  const api={labelFromWeights,labelAtPoint,fromHit};
  root.FoldCorticalPicking=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
