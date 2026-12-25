(()=>{
const c=document.querySelector('#cine'),q=s=>c.querySelector(s),scenes=[...c.querySelectorAll('.cscene')],row=q('.cfilms');
let i=0;
function select(d){
i=(i+d+scenes.length)%scenes.length;
scenes.forEach((s,j)=>s.classList.toggle('on',j===i));
const m=scenes[i].dataset,t=q('.ctitle');
t.textContent=m.title;t.classList.toggle('long',m.title.length>25);
q('.cinfo small').textContent=m.label;
q('.cstart').href=m.game;q('.cstart').dataset.goatcounterClick=m.track;
q('.cpaper').href=m.pdf;q('.ccontrols span').textContent='0'+(i+1)+'  ───  0'+scenes.length;
}
c.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
const d=Number(b.dataset.step);
if(b.closest('.ccontrols'))return select(d);
const end=row.scrollWidth-row.clientWidth;
row.scrollTo({left:d>0&&row.scrollLeft>=end-2?0:d<0&&row.scrollLeft<2?end:row.scrollLeft+d*(row.children[1].offsetLeft-row.children[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
});
c.addEventListener('keydown',e=>{if(e.key==='Escape')q('details').open=false});
document.addEventListener('click',e=>{if(!e.target.closest('#cine details'))q('details').open=false});
})();
(()=>{const script=document.createElement('script');script.src='/assets/cinema/motion.js?v=1';document.head.append(script)})();

;import('/assets/print-library/menu.js');
