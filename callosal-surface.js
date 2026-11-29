/* Same-subject callosal selection; Allen source geometry retained for independent reference audit. */
(()=>{'use strict';
function geometry(T,r){
 if(r?.label!==10561||!Array.isArray(r.positions)||!Array.isArray(r.indices)||r.positions.length%3||r.indices.length%3)throw Error('Invalid callosal source');
 const count=r.positions.length/3;if(count<1000||r.positions.some(x=>!Number.isFinite(x))||r.indices.some(i=>!Number.isInteger(i)||i<0||i>=count))throw Error('Invalid callosal geometry');
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(r.positions,3));g.setIndex(r.indices);window.NeuroDeepDisplayV1253?.apply(T,g,'allen_whole_corpus_callosum');g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function ensure(){try{
 const map=typeof pwAtlasStructureMeshes!=='undefined'?pwAtlasStructureMeshes:null;
 const m=map?.get('corpus_callosum');
 if(!m?.parent||m.userData?.atlasType!=='aseg')return null;
 m.userData.source='sub-15 FreeSurfer aseg · midline callosal segmentation';
 m.userData.registration='Same native deep display transform as lateral ventricles; approximate display space';
 return m;
 }catch(e){console.error('[fold callosum]',e);return null}
}
window.Fold91Callosum={ensure,geometry};
})();
