/* Name-based reference correspondence, not 3D mesh-to-subject registration. */
(function(root){
'use strict';
function resolve(structures,name,side){
 const entry=structures?.[name];if(!entry)return null;
 const hemisphere=side==='right'?'right':'left';
 const point=entry.points?.[hemisphere];
 if(!point||point.length!==3||!point.every(Number.isFinite))return null;
 return {name,hemisphere,mm:point.slice(),labels:entry.labels};
}
root.YNAMRINavigation={resolve};
})(typeof window==='undefined'?globalThis:window);
