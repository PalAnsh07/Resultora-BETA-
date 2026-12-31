// Resultora BETA: separate workspace views (no scrolling to editor sections).
(()=>{
 const $=id=>document.getElementById(id);
 const editor=$('editor'), dashboard=$('dashboard');
 const scan=$('image').closest('details');
 const gallery=$('templateGallery').closest('fieldset');
 const tools=gallery.querySelector('.custom-tools');
 function view(id,title,content){const p=document.createElement('section');p.id=id;p.className='panel';p.hidden=true;const h=document.createElement('h2');h.textContent=title;p.append(h,content);dashboard.append(p);return p;}
 const scanView=view('sideScanView','Smart Import',scan);
 const designView=view('sideDesignView','Template Designer',tools);
 const galleryView=view('sideGalleryView','Templates',gallery);
 scan.open=true;
 const side=document.createElement('aside');side.id='workspaceSide';side.innerHTML=`<div class="sidebrand">◈ Resultora <small>BETA</small></div><div class="sidecaption">WORKSPACE</div><button data-go="editor">▦ &nbsp; Dashboard</button><button data-go="editor">▤ &nbsp; Report Generator</button><button data-go="scan">⇧ &nbsp; Smart Import</button><button data-go="blankTemplate">◇ &nbsp; Template Designer</button><button data-go="templateGallery">▧ &nbsp; Templates</button><button data-go="records">▣ &nbsp; Saved Records</button><div class="sidefoot">Resultora · BETA</div>`;
 document.body.prepend(side);
 const menu=document.createElement('button');menu.id='sideToggle';menu.textContent='☰';menu.setAttribute('aria-label','Toggle sidebar');document.querySelector('header').prepend(menu);
 const shade=document.createElement('button');shade.id='sideShade';shade.setAttribute('aria-label','Close sidebar');document.body.append(shade);
 function close(){document.body.classList.remove('sideopen');menu.setAttribute('aria-expanded','false');}
 menu.onclick=()=>{document.body.classList.toggle('sideopen');menu.setAttribute('aria-expanded',String(document.body.classList.contains('sideopen')));};shade.onclick=close;
 function hideExtras(){[scanView,designView,galleryView].forEach(p=>p.hidden=true);const a=$('classAnalytics');if(a)a.hidden=true;}
 function active(b){side.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b));}
 side.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  if(dashboard.hidden){$('email').focus();close();return;}
  const g=b.dataset.go;hideExtras();
  // Use existing handlers for loading records and preserving the current draft.
  if(g==='records')$('saved').click();else{show('editor');if(g!=='editor'){editor.hidden=true;const p=g==='scan'?scanView:g==='blankTemplate'?designView:galleryView;p.hidden=false;if(g==='scan')scan.open=true;}}
  active(b);close();window.scrollTo(0,0);
 });
 // Analytics is added by class-analytics.js after this script.
 side.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.dataset.go)hideExtras();},true);
 // Restore the normal workspace when its own controls are used.
 for(const id of ['new','saved','closePreview'])$(id).addEventListener('click',()=>{hideExtras();if(id==='saved')active(side.querySelector('[data-go="records"]'));else if(id==='new')active(side.querySelector('[data-go="editor"]'));});
 // Preview can be opened from records; returnTo is handled by the existing app.
 const sync=()=>{side.hidden=dashboard.hidden;document.body.classList.toggle('signed-in',!dashboard.hidden);if(dashboard.hidden){hideExtras();close();}else active(side.querySelector('[data-go="editor"]'));};
 new MutationObserver(sync).observe(dashboard,{attributes:true,attributeFilter:['hidden']});sync();
 // The dashboard heading and quick actions belong only to the editor view.
 // Other views live inside #dashboard but must not show its heading above them.
 const dashboardIntro=[...dashboard.children].filter(el=>el.matches('h1,#user,nav'));
 const extras=[scanView,designView,galleryView];
 function syncIntro(){
   const showIntro=!editor.hidden && !extras.some(p=>!p.hidden) && $('recordsPanel').hidden && $('previewPanel').hidden && (!$('classAnalytics')||$('classAnalytics').hidden);
   dashboardIntro.forEach(el=>el.hidden=!showIntro);
 }
 const introObserver=new MutationObserver(syncIntro);
 [editor,$('recordsPanel'),$('previewPanel'),...extras].forEach(el=>introObserver.observe(el,{attributes:true,attributeFilter:['hidden']}));
 const analytics=$('classAnalytics');
 if(analytics)introObserver.observe(analytics,{attributes:true,attributeFilter:['hidden']});
 // Analytics is inserted by the next script, so also watch for that panel.
 new MutationObserver(()=>{const a=$('classAnalytics');if(a){introObserver.observe(a,{attributes:true,attributeFilter:['hidden']});syncIntro();}}).observe(dashboard,{childList:true});
 syncIntro();
})();
