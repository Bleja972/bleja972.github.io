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
(()=>{
const scene=document.querySelector('.cscene'),motion=matchMedia('(prefers-reduced-motion: reduce), (max-width: 760px)');
const water=document.createElement('canvas'),ctx=water.getContext('2d');
water.width=1400;water.height=466;scene.append(water);
let active=false,frame=0,last=0;
function shine(t){
 frame=requestAnimationFrame(shine);
 if(t-last<50)return;
 last=t;ctx.clearRect(0,0,1400,466);
 if(!scene.classList.contains('on'))return;
 for(let k=1;k<95;k++){
 const z=(k*43%97)/97,x=750+Math.sin(k*254)*(26+90*z),y=342+91*z;
 const fade=Math.sin(k*321+t*.0018);
 ctx.fillStyle='rgba(255,215,146,'+(.34*fade*fade)+')';
 ctx.beginPath();ctx.ellipse(x+5*Math.sin(t*.001+k),y+2*Math.cos(t*.002+k),1+(1+fade)*4,.45+z*.65,0,0,7);ctx.fill()
 }
}
function sync(){cancelAnimationFrame(frame);water.hidden=motion.matches;if(active&&!motion.matches)frame=requestAnimationFrame(shine)}
new IntersectionObserver(([e])=>{active=e.isIntersecting;sync()}).observe(scene);
motion.addEventListener('change',sync);
})();
