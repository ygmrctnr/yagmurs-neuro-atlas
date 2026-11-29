/* Interface-only navigation; original atlas geometry and handlers stay intact. */
(()=>{'use strict';
 const shell=document.getElementById('brain-atlas-app-shell');if(!shell)return;
 function sync(){
  document.querySelectorAll('[data-yna-nav="practice"],.yna-open-selection-mri').forEach(el=>{if(el.style.getPropertyValue("display")!=="none")el.style.setProperty("display","none","important");});
  const clinic=shell.classList.contains('yna-clinic-open'),a=document.getElementById('fold-v9-3d'),b=document.getElementById('fold-v9-mri'),picker=document.getElementById('fold-v9-view-picker');
  if(a&&a.textContent!==(clinic?'3D progression':'3D Brain'))a.textContent=clinic?'3D progression':'3D Brain';
  if(b&&b.textContent!==(clinic?'MRI guide':'MRI'))b.textContent=clinic?'MRI guide':'MRI';
  if(picker)picker.setAttribute('aria-label',clinic?'Clinic view':'Brain atlas view');
  if(b)b.title=clinic?'Learn to read structural MRI in Alzheimer disease':'View reference anatomy in MRI';
 }
 new MutationObserver(sync).observe(shell,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});sync();
})();
