(()=>{'use strict';
const shell=document.getElementById('brain-atlas-app-shell');if(!shell)return;
const mode=()=>typeof brainAtlasMode!=='undefined'?brainAtlasMode:'natural';
let box,gyri;
function build(){
 const tabs=shell.querySelector('#fold82-controls [data-fold82-mode]')?.closest('.fold82-choice');if(!tabs)return;
 if(!box){box=document.createElement('div');box.id='fold-mode-legends';tabs.after(box);}
 for(const id of ['ba-lobe-legend','fold-81-sulci-key']){const el=document.getElementById(id);if(el&&el.parentElement!==box)box.append(el);}
 document.getElementById('fold90-sulci')?.remove();
 if(!gyri&&typeof PW_EMBEDDED_ATLAS!=='undefined'){
  gyri=document.createElement('div');gyri.id='fold-gyri-key';gyri.setAttribute('aria-label','Gyrus names');
  const note=document.createElement('p');note.textContent='Gyri · select a cortical region to inspect its name and anatomy. Colors follow the atlas parcels.';gyri.append(note);
  const list=document.createElement('div');list.className='fold-gyri-list';
  for(const r of Object.values(PW_EMBEDDED_ATLAS.regions||{}).filter(r=>r?.id&&/^G[_&]/.test(r.name||''))){
   const b=document.createElement('button');b.type='button';b.dataset.gyrusId=r.id;
   const dot=document.createElement('i');const c=r.color;dot.style.background=Array.isArray(c)?`rgb(${c.join(',')})`:'#b5c8d9';
   const label=document.createElement('span');label.textContent=window.brainAtlasReadableName?.(r.name)||r.name.replace(/_/g,' ');b.append(dot,label);list.append(b);
  }
  list.addEventListener('click',e=>{const b=e.target.closest('[data-gyrus-id]');if(!b)return;window.foldReferenceClearSelection?.();window.brainAtlasSelectCortex?.(Number(b.dataset.gyrusId),null);if(typeof brainAtlasMode!=='undefined')brainAtlasMode='gyri';window.brainAtlasPaintCortex?.();sync();});
  gyri.append(list);box.append(gyri);
 }
}
function sync(){build();if(!box)return;box.dataset.mode=mode();box.hidden=!['lobes','sulci','gyri'].includes(mode());}
// Only explicit display-mode clicks clear a selection. Internal selection
// handlers can change mode without erasing the structure they just selected.
shell.addEventListener('click',e=>{
 const b=e.target.closest('[data-fold82-mode],[data-ba-mode],[data-fold80-action="brainAtlasSetMode"]');
 if(b){window.foldReferenceClearSelection?.();queueMicrotask(sync);}
},true);
new MutationObserver(sync).observe(shell,{attributes:true,attributeFilter:['data-fold85-mode']});
window.FoldAtlasState?.subscribe?.(sync);
sync();setTimeout(sync,1600);
})();
