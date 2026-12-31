(()=>{
const eq=document.querySelector('.equation'), frame=document.querySelector('.scene')||document.querySelector('#scene')
const css=document.createElement('style')
css.textContent='.question .equation{display:block!important;box-sizing:border-box;width:100%;min-width:0;white-space:nowrap!important;word-break:normal;line-height:1.28;font-variant-numeric:tabular-nums;letter-spacing:0}.equation span{display:inline!important;white-space:inherit!important}.details td:first-child{white-space:nowrap}.details{overflow-x:auto}'
document.head.append(css)
function fitSum(){
 if(!eq.clientWidth)return
 eq.style.removeProperty('font-size')
 const cap=parseFloat(getComputedStyle(eq).fontSize)
 if(eq.scrollWidth>eq.clientWidth-2){
 let size=Math.floor(cap*(eq.clientWidth-4)/eq.scrollWidth)
 eq.style.setProperty('font-size',size+'px','important')
 while(eq.scrollWidth>eq.clientWidth&&size>8)eq.style.setProperty('font-size',--size+'px','important')
 }
}
new MutationObserver(fitSum).observe(eq,{childList:true,subtree:true,characterData:true})
new ResizeObserver(fitSum).observe(eq.parentElement)
document.fonts.ready.then(fitSum)
window.addEventListener('resize',fitSum)
const sky=document.createElement('canvas'),ctx=sky.getContext('2d')
sky.style.cssText='position:absolute;inset:0 auto auto 0;width:100%;height:100%;pointer-events:none;opacity:0'
frame.prepend(sky)
const clips=['crack','roll'].map(n=>new Audio('https://bleja972-github-io.pages.dev/assets/halloween-son/'+n+'.mp3'))
clips.forEach(a=>a.volume=.49)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let last=-1,delay,fade
function strike(index){
 const w=sky.clientWidth,h=Math.min(frame.clientHeight,innerHeight)*(frame.classList.contains('scene')?.74:.36)
 if(!w||!h||document.hidden)return
 clearTimeout(delay)
 const far=index%2
 delay=setTimeout(()=>{if(phase==='playing'&&!muted&&!document.hidden){let a=clips[far];a.currentTime=0;a.play().catch(()=>{})}},far?880:300)
 if(reduced.matches)return
 const d=Math.min(3,Math.max(1.5,devicePixelRatio))
 sky.width=w*d;sky.height=Math.ceil(h*d);sky.style.height=h+'px';ctx.scale(d,d)
 let x=w*[.68,.29,.81,.41,.62][index],y=h*.93
 let glow=ctx.createRadialGradient(x,0,1,x,0,h*1.25)
 glow.addColorStop(0,'rgba(221,238,255,.62)');glow.addColorStop(.42,'rgba(131,164,255,.22)');glow.addColorStop(1,'rgba(100,127,255,0)')
 ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 function branch(ax,ay,bx,by,depth){
 let pts=[[ax,ay],[bx,by]]
 for(let k=0;k<6;k++){
 let out=[pts[0]]
 for(let i=1;i<pts.length;i++){
 let [u,v]=pts[i-1],[r,s]=pts[i],j=Math.hypot(u-r,v-s)*.36
 out.push([(u+r)/2+(Math.random()-.5)*j*2,(v+s)/2+(Math.random()-.5)*j],pts[i])
 }
 pts=out
 }
 if(depth)for(let k=0;k<(depth===2?6:2);k++){
 let [u,v]=pts[6+Math.floor(Math.random()*42)],len=(by-ay)*(.15+.35*Math.random())
 branch(u,v,u+len*(k%2?1:-1)*.84,Math.min(h*.98,v+len),depth-1)
 }
 ctx.beginPath();for(let [u,v] of pts)ctx.lineTo(u,v)
 ctx.lineJoin='round'
 for(let [width,color] of [[10,'#5266ff3b'],[4,'#97caff9a'],[1.45,'#f9ffff']]){
 ctx.strokeStyle=color;ctx.lineWidth=width*(depth===2?1:depth===1?.46:.2)*Math.max(.7,h/340);ctx.stroke()
 }
 }
 branch(x,0,x+(Math.random()-.5)*h*.55,y,2)
 ctx.globalCompositeOperation='destination-in'
 let mask=ctx.createLinearGradient(0,0,0,h);mask.addColorStop(.68,'black');mask.addColorStop(1,'transparent');ctx.fillStyle=mask;ctx.fillRect(0,0,w,h)
 fade?.cancel();fade=sky.animate([{opacity:.12},{opacity:far?.68:1,offset:.12},{opacity:.4,offset:.45},{opacity:0}],{duration:930})
}
function hush(){clearTimeout(delay);clips.forEach(a=>a.pause())}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()})
document.getElementById('sound').addEventListener('click',()=>{if(muted)hush()})
window.voltSky=(time)=>{
 if(time<0){last=-1;hush();fade?.cancel();return}
 let sec=Math.floor(time/1000)
 if(last===sec)return
 last=sec;const i=[2,14,24,39,50].indexOf(sec)
 if(i>=0)strike(i)
}
})()
