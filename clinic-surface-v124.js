/* Clinic-only bounded Taubin fairing. Source segmentation and topology remain unchanged.
   Display approximation, not a new anatomical segmentation. */
(function(root){'use strict';
function volume(v,f){let s=0;const x=v[0],y=v[1],z=v[2];for(let j=0;j<f.length;j+=3){let a=f[j]*3,b=f[j+1]*3,c=f[j+2]*3;const ax=v[a]-x,ay=v[a+1]-y,az=v[a+2]-z,bx=v[b]-x,by=v[b+1]-y,bz=v[b+2]-z,cx=v[c]-x,cy=v[c+1]-y,cz=v[c+2]-z;s+=ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx)}return s/6;}
function center(v){let x=0,y=0,z=0;for(let i=0;i<v.length;i+=3){x+=v[i];y+=v[i+1];z+=v[i+2]}return [x*3/v.length,y*3/v.length,z*3/v.length];}
function cross(v,a,b,c){const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2];return [y*t-z*w,z*u-x*t,x*w-y*u];}
function fair(src,faces,key){const n=src.length/3,skip=reason=>({positions:src,metrics:{key,status:'preserved',reason}});if(n<100||!faces?.length||faces.length%3||!src.every(Number.isFinite))return skip('insufficient geometry');
 const adj=Array.from({length:n},()=>new Set()),edges=new Map();for(let i=0;i<faces.length;i+=3){const a=faces[i],b=faces[i+1],c=faces[i+2];if(a>=n||b>=n||c>=n||a===b||b===c||a===c)return skip('invalid topology');for(const [u,v] of [[a,b],[b,c],[c,a]]){adj[u].add(v);adj[v].add(u);const k=Math.min(u,v)*n+Math.max(u,v);edges.set(k,(edges.get(k)||0)+1)}}
 if([...edges.values()].some(x=>x!==2)||adj.some(x=>x.size<3))return skip('not closed two-manifold by edge incidence');
 const orig=Float64Array.from(src),oldVol=volume(orig,faces),oldCenter=center(orig);if(Math.abs(oldVol)<1e-6)return skip('invalid volume');
 // Conservative limits in atlas coordinate units (mm for native aseg). Small structures receive smaller displacement budgets.
 const cap=Math.min(/^cerebellum_ctx/.test(key)?1.0:.85,Math.cbrt(Math.abs(oldVol))*.055),neighbors=adj.map(a=>Array.from(a));let p=orig.slice(),q=new Float64Array(p.length);
 for(let pass=0;pass<16;pass++){const k=pass%2===0?.50:-.53;for(let i=0;i<n;i++){const a=3*i,near=neighbors[i];let x=0,y=0,z=0;for(const j of near){x+=p[j*3];y+=p[j*3+1];z+=p[j*3+2]}q[a]=p[a]+k*(x/near.length-p[a]);q[a+1]=p[a+1]+k*(y/near.length-p[a+1]);q[a+2]=p[a+2]+k*(z/near.length-p[a+2]);} [p,q]=[q,p];}
 for(let i=0;i<p.length;i+=3){const dx=p[i]-orig[i],dy=p[i+1]-orig[i+1],dz=p[i+2]-orig[i+2],d=Math.hypot(dx,dy,dz),s=d>cap?cap/d:1;p[i]=orig[i]+dx*s;p[i+1]=orig[i+1]+dy*s;p[i+2]=orig[i+2]+dz*s;}
 for(const factor of [1,.75,.5,.25]){const out=Float32Array.from(orig,(x,i)=>x+(p[i]-x)*factor),vol=volume(out,faces),c=center(out),drift=Math.hypot(...c.map((x,i)=>x-oldCenter[i])),dv=100*(vol-oldVol)/oldVol;let flipped=0;for(let j=0;j<faces.length;j+=3){const a=faces[j]*3,b=faces[j+1]*3,c=faces[j+2]*3,u=cross(orig,a,b,c),v=cross(out,a,b,c);if(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]<=0)flipped++;}if(flipped||Math.abs(dv)>2||drift>.15)continue;
 const dis=[];for(let i=0;i<out.length;i+=3)dis.push(Math.hypot(out[i]-orig[i],out[i+1]-orig[i+1],out[i+2]-orig[i+2]));dis.sort((a,b)=>a-b);return {positions:out,metrics:{key,status:'display-smoothed',vertices:n,triangles:faces.length/3,volumeChangePct:dv,centroidShift:drift,maxMatchedVertexShift:dis.at(-1),p95MatchedVertexShift:dis[Math.floor(.95*(n-1))],flippedFaces:flipped,blend:factor,cap}};}
 return skip('bounded volume/centroid/face orientation checks failed');}
root.NeuroClinicSurfaceV124={fair};if(typeof module!=='undefined')module.exports={fair};
})(typeof window!=='undefined'?window:globalThis);
