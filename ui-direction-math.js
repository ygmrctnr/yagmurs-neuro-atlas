/* Camera-space directions. Column-major rotation from the camera inverse matrix. */
(function(root){
 'use strict';
 const api={project(axis,m){
  const [a,b,c]=axis,x=m[0]*a+m[4]*b+m[8]*c,y=m[1]*a+m[5]*b+m[9]*c,z=m[2]*a+m[6]*b+m[10]*c;
  const length=Math.hypot(x,y,z)||1;
  return {x:x/length,y:-y/length,depth:z/length,depthAxis:Math.abs(z/length)>=.72};
 }};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.Fold89Axis=api;
})(typeof window==='object'?window:globalThis);
