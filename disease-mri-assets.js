/* Offline transport for the public MNI152 reference used by the Clinic MRI guide. */
(function(root){'use strict';
const path='data/mri/mni152-symmetric-t1.nii.gz',offline='data/mri/mni152-symmetric-t1.b64.js';let pending=null;
function localRead(){if(pending)return pending;pending=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=offline;script.async=true;script.onload=()=>{try{const encoded=root.FOLD_MRI_VOLUME_B64;if(typeof encoded!=='string')throw Error('Offline MNI152 payload did not register');const b=atob(encoded),out=new Uint8Array(b.length);for(let i=0;i<b.length;i++)out[i]=b.charCodeAt(i);resolve(out.buffer);}catch(e){reject(e);}finally{script.remove();}};script.onerror=()=>{script.remove();reject(Error('Missing MNI152 template payload. Extract the whole ZIP before opening this page.'));};document.head.appendChild(script);});return pending;}
async function read(){if(root.location.protocol==='file:')return localRead();const r=await fetch(path);if(!r.ok)throw Error('MNI152 template unavailable: HTTP '+r.status);return r.arrayBuffer();}
root.DiseaseMRIAssets={read};
})(window);
