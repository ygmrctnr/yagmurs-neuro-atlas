/* NeuroAtlas v08 — educational overview + research readings for selected anatomy.
   Data: atlas-overview-data.js; sources and reviewer notes: anatomy-reading.json.
   Does not alter meshes, anatomy labels, scene visibility, selections or navigation. */
(()=>{'use strict';
const catalog=window.AtlasOverviewCatalog;
if(!catalog?.entries||!catalog?.papers)return;
const root=document.getElementById('ba-selection');if(!root)return;
const clean=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normalize(s){return String(s||'').replace(/[—–]/g,'-').replace(/\s+/g,' ').trim().toLowerCase().replace(/^(left|right|lh|rh|bilateral)\s*[:\-]?\s*/,'').replace(/\s*\((left|right|lh|rh)\)\s*$/,'').replace(/\s*\-\s*(left|right)$/,'')}
function labelToKey(original){
 const s=normalize(original);
 if(catalog.entries[s])return s;
 const aliases={
  'olfactory bulb':'olfactory bulb and tract','olfactory tract':'olfactory bulb and tract',
  'lateral fissure':'lateral (sylvian) fissure','sylvian fissure':'lateral (sylvian) fissure',
  'mammillary body':'mammillary bodies','nucleus basalis':'nucleus basalis of meynert',
  'cerebellar cortex':'cerebellum','cerebrum':'cerebral cortex',
  'white matter':'cerebral white matter','brain stem':'brainstem',
  'substantia nigra pars compacta (snc)':'substantia nigra pars compacta',
  'substantia nigra pars reticulata (snr)':'substantia nigra pars reticulata',
  'posterior hypothalamus':'posterior hypothalamic nucleus',
  'central sulcus of rolando':'central sulcus',
  'optic chiasma':'optic chiasm'
 };
 if(aliases[s])return aliases[s];
 if(s.startsWith('corpus callosum -'))return 'corpus callosum';
 if(/^(genu|splenium|rostrum|isthmus|body) of (the )?corpus callosum/.test(s))return 'corpus callosum';
 if(/\b(lateral|third|fourth) ventricle\b/.test(s)){let x=s.match(/(lateral|third|fourth) ventricle/);return x[0]}
 if(/^((anterior|posterior|superior|inferior|middle|lateral|medial|transverse) )*(frontal|parietal|temporal|occipital) lobe/.test(s)){let x=s.match(/(frontal|parietal|temporal|occipital) lobe/);return x[0]}
 return s;
}
function deriveUnknown(k,title){
 let group='cerebral cortex',article='cortex_function';
 if(/cerebell|vermis/.test(k)){group='cerebellum';article='cerebellum_cognition'}
 else if(/ventric|choroid|aqueduct/.test(k)){group='ventricular system';article='choroid'}
 else if(/nucleus|hypothalam|tuber/.test(k)){group='hypothalamus';article='hypomap'}
 else if(/peduncle|tract|fascicul|capsule|white matter/.test(k)){group='cerebral white matter';article='white_networks'}
 else if(/brainstem|pons|medull|olive/.test(k)){group='brainstem';article='basal'}
 const ref=catalog.entries[group]||catalog.entries['cerebral cortex'];
 return {title,summary:`${title} is a named anatomical region in the atlas. Its functional significance depends on neighbouring structures and connected circuits.`,where:'Use the selected atlas region and adjacent landmarks for localization; no independent anatomical position has been inferred for this supplemental label.',roles:['Participates in a larger anatomical network; a dedicated structure-specific functional summary has not yet been reviewed.'],clinical:'No individual diagnosis can be made from this structure label or this atlas rendering.',sliceHint:'Use multiple MRI planes and nearby landmarks; a dedicated atlas is needed to define precise boundaries.',analogy:'One part of an interconnected system rather than a single-purpose switch.',connections:[],deeper:[],papers:[article],_derived:true};
}
function researchCards(data, title){
 const ids=(data.papers||[]).filter(x=>!!catalog.papers[x]);
 const urls=new Set(),papers=[];
 for(const id of ids){const p=catalog.papers[id];if(!urls.has(p.url)){papers.push(p);urls.add(p.url)}if(papers.length===3)break}
 // Each card links to a real publisher or repository URL; no generated article titles.
 const cards=papers.map((p,i)=>`<article class="na-v08-paper"><div class="na-v08-paper-top"><span>${clean((p.citation||'Peer-reviewed publication').split('·').slice(-2).join('·').trim())}</span><span>${clean(p.scope||'Related research')}</span></div><a href="${clean(p.url)}" target="_blank" rel="noopener noreferrer">${clean(p.title)} <span aria-hidden="true">↗</span></a><p>${clean(p.note||'Research context for this anatomical system.')}</p></article>`).join('');
 const searchTerm=encodeURIComponent('"'+title+'" AND (brain OR neuroanatomy)');
 const justTitle=encodeURIComponent(title+' brain neuroanatomy');
 return `<div class="na-v08-paper-list">${cards}</div><div class="na-v08-more"><h5>Find more</h5>
  <a href="https://pubmed.ncbi.nlm.nih.gov/?term=${searchTerm}" target="_blank" rel="noopener noreferrer">Recent research &amp; reviews <small>PubMed ↗</small></a>
  <a href="https://www.nature.com/search?q=${justTitle}" target="_blank" rel="noopener noreferrer">Related Nature Portfolio research <small>Nature ↗</small></a>
  <a href="https://www.ncbi.nlm.nih.gov/books/?term=${justTitle}" target="_blank" rel="noopener noreferrer">Free textbook chapters <small>NCBI Bookshelf ↗</small></a>
  <a href="https://scholar.google.com/scholar?q=${justTitle}" target="_blank" rel="noopener noreferrer">More academic publications <small>Google Scholar ↗</small></a></div>
  <p class="na-v08-disclaimer">The linked papers are peer-reviewed publications or atlas methods. “Related” papers discuss a connected circuit or broader system, not necessarily this exact 3D boundary. Links do not establish clinical validation.</p>`;
}
function list(a){if(!Array.isArray(a)||!a.length)return '';return '<ul>'+a.slice(0,6).map(v=>`<li>${clean(v)}</li>`).join('')+'</ul>'}
function build(title, data, key){
 const fn=(data.roles||[]).filter(Boolean);
 const summary=data.summary||'Anatomical region within the human nervous system.';
 const role=fn.length>1?list(fn.slice(0,3)):`<p>${clean(fn[0]||summary)}</p>`;
 const research=researchCards(data,title);
 const closer=(data.connections?.length)?list(data.connections):`<p>${clean(data.where||'Use neighboring anatomical landmarks in the 3D model.')}</p>`;
 const deeper=(data.deeper?.length)?`<div class="na-v08-extra"><h5>Structure &amp; organization</h5>${list(data.deeper)}</div>`:'';
 return `<div class="na-v08-content" data-na-key="${clean(key)}" data-na-title="${clean(title)}">
  <div class="na-v08-lede">${clean(summary)}</div>
  <div class="na-v08-section"><h4>What it does</h4>${role}</div>
  <div class="na-v08-section"><h4>Where it is</h4><p>${clean(data.where||'See the highlighted anatomical label in the model.')}</p></div>
  <div class="na-v08-section"><h4>Clinical note</h4><p>${clean(data.clinical||'Anatomical location alone is not a diagnosis.')}</p></div>
  <details class="na-v08-expand"><summary>Go deeper</summary><div class="na-v08-expand-inner">
   <div class="na-v08-extra"><h5>Wired to / relationships</h5>${closer}</div>
   <div class="na-v08-extra"><h5>Find it in a slice</h5><p>${clean(data.sliceHint)}</p></div>
   <div class="na-v08-extra"><h5>Think of it as</h5><p>${clean(data.analogy)}</p></div>${deeper}</div></details>
  <details class="na-v08-expand na-v08-reading" open><summary>Read about it</summary><div class="na-v08-expand-inner">
   <div class="na-v08-reading-heading">Landmark papers &amp; scientific reviews</div>${research}</div></details>
 </div>`;
}
let scheduled=false,updates=0;
function enrich(){
 // The atlas inspector already owns Overview / Read about it / Go deeper tabs.
 // Do not wrap their content in a second set of expandable panels.
 const holder=root.querySelector('.ba-v180-inspector,.ba-v130-inspector');
 if(!holder)return;
 const buttons=Array.from(holder.querySelectorAll('.ba-v180-tabs button,.ba-v130-tabs button'));
 if(buttons.length>=3)return;
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(enrich)}}
new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
root.addEventListener('click',event=>{if(event.target.closest('.ba-v180-tabs,.ba-v130-tabs'))schedule()},true);
window.NeuroAtlasOverviewV08={lookup:labelToKey,catalog,refresh:schedule, count:Object.keys(catalog.entries).length};
schedule();
})();
