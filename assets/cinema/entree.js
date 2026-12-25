(() => {
 const grid=document.querySelector('#level-grid');
 if(!grid)return;
 const pictures={CP:'castle',CE1:'ship',CE2:'moai',CM1:'rome',CM2:'moon'};
 function decorate(){
  for(const a of grid.querySelectorAll('.level-button')){
   const mark=a.querySelector('.level-mark');
   if(!mark)continue;
   const name=pictures[a.dataset.levelLink]||'pool';
   mark.className='still shot-'+name;
   mark.innerHTML='<img class="scene" alt="" src="/assets/cinema/posters/'+name+'.webp">'+(name==='castle'?'<img class="prop guardian" alt="" src="/assets/cinema/posters/guardian.webp">':'');
  }
 }
 new MutationObserver(decorate).observe(grid,{childList:true});
 decorate();
})();
