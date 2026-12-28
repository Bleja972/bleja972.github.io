const game=+document.body.dataset.game,L=['fr','en','es','zh'].indexOf(document.documentElement.lang),tr=s=>s.split('|')[L],r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),shuffle=a=>{for(let j=a.length-1;j;j--){let k=r(0,j);[a[j],a[k]]=[a[k],a[j]]}return a},pick=a=>a[r(0,a.length-1)],steps=[1,2,5,10,20,50,100,500,1000],directions=tr('Nord Est Sud Ouest|North East South West|Norte Este Sur Oeste|北 东 南 西').split(' '),eras=tr('Lascaux/Égypte antique/Moyen Âge/Paris en 1889/Futur|Lascaux/Ancient Egypt/Middle Ages/Paris in 1889/Future|Lascaux/Egipto antiguo/Edad Media/París en 1889/Futuro|拉斯科/古埃及/中世纪/1889年的巴黎/未来').split('/'),modes=[['10','100','1 000'],steps.map(x=>'+'+x),['1 000','10 000'],tr('Centaine/Millier|Hundred/Thousand|Centena siguiente/Unidad de millar siguiente|整百/整千').split('/'),['+','−','✥'],['× 2','÷ 2','× 3','÷ 4'],tr('Nombres/Décompositions/Calculs|Numbers/Expanded forms/Calculations|Números/Descomposiciones/Cálculos|数字/展开式/计算').split('/'),tr('Pair/Impair/Multiple de 2/Multiple de 5/Multiple de 10|Even/Odd/Multiple of 2/Multiple of 5/Multiple of 10|Par/Impar/Múltiplo de 2/Múltiplo de 5/Múltiplo de 10|偶数/奇数/2的倍数/5的倍数/10的倍数').split('/'),tr('Composer/Comparer/Ranger/Encadrer/Décomposer/Compter/Chiffre des centaines/Parité/Suites|Build numbers/Compare/Order/Find bounds/Partition numbers/Count/Hundreds digit/Odd and even/Sequences|Componer/Comparar/Ordenar/Encuadrar/Descomponer/Contar/Cifra de las centenas/Pares e impares/Series|组成/比较/排序/范围/分解/计数/百位/奇偶/数列').split('/'),eras][game]
function make(n,level=-1){
let m=level>=0?level:n%modes.length,x=r(1100,9730),y=r(11,97),a,q,h,c,axis,tag=modes[m],big=tr('Choisis la plus grande valeur.|Choose the greater value.|Elige el valor mayor.|选择较大的值。'),digits=x=>[1000,100,10,1].map(z=>Math.floor(x/z)%10*z).filter(Boolean).join(' + '),near=(a,max)=>{let b=new Set([a]);while(b.size<3){let v=a+pick([-1,1])*pick([1,10,100,r(2,9)]);if(v>0&&v<max)b.add(v)}return shuffle([...b])}
if(game===0){
 let z=[10,100,1000][m],b=r(1,Math.floor(9500/z))*z,d=r(1,[8,48,95][m]);x=b-d;y=r(d+1,[9,89,199][m]);a=x+y;q=x+' + '+y+' = ?';h=x+' + '+d+' = '+b+'   •   '+b+' + '+(y-d)
}
if(game===1){
 let z=steps[m],b=r(0,Math.floor(10000/z)-10)*z,k=r(2,8);a=b+k*z;axis=[b,k,z];q=tr('Quel nombre se cache sous le repère ?|Which number is at the marker?|¿Qué número marca la flecha?|箭头指向哪个数？');h=b+' + '+k+' × '+z
}
if(game===2||game===3){
 let z=(game===2?1000:100)*10**m,b=game===2?z:r(1,10000/z)*z;a=r(1,z-1);x=b-a;q=x+' + ? = '+b;h=b+' − '+x;c=near(a,z)
}
if(game===4){
 if(level<0)m=n%4===3?2:n%2;tag=modes[m]
 if(m===2){let i=r(0,3);q=tr('Cap vers le trésor|Sail to the treasure|Rumbo al tesoro|驶向宝藏')+'  '+['↑','→','↓','←'][i];a=directions[i];c=shuffle([...directions]);h='↑ '+directions[0]+'   → '+directions[1]+'   ↓ '+directions[2]+'   ← '+directions[3]}
 else{a=r(101,x-1);q=x-a+' + ? = '+x;if(m)q=x+' − ? = '+(x-a);h=x+' − '+(x-a)}
}
if(game===5){
 let z=[2,2,3,4][m],v=r(5,Math.floor(10000/z)),div=m%2;x=div?v*z:v;a=div?v:v*z;q=x+' '+tag+' = ?';h=div?'? × '+z+' = '+x:Array(z).fill(x).join(' + ')
}
if(game===6){
 y=x+pick([-100,-10,-1,1,10,100]);let b=m===1?digits(x):m===2?(x-89)+' + 89':String(x),d=m===2?(y+19)+' − 19':String(y);c=shuffle([b,d]);a=x>y?b:d;q=big;h=m?b+' = '+x:tr('Compare de gauche à droite.|Compare from left to right.|Compara de izquierda a derecha.|从左到右比较。')
}
if(game===7){
 let test=v=>m===1?v%2===1:v%[2,2,2,5,10][m]===0;a=r(1000,9999);while(!test(a))a=r(1000,9999);c=[a];while(c.length<3){let v=r(1000,9999);if(!test(v)&&!c.includes(v))c.push(v)}shuffle(c);q=tag+' ?';h=tr('Dernier chiffre|Last digit|Última cifra|个位数字')+' ∈ '+['0, 2, 4, 6, 8','1, 3, 5, 7, 9','0, 2, 4, 6, 8','0, 5','0'][m]
}
if(game===8){
 let z=pick([10,100]),b=Math.floor(x/z)*z,v=Math.floor(x/100)%10;h=digits(x)
 if(m===0){q=h+' = ?';a=x;h=tag}
 if(m===1){q=big;c=shuffle([x,x+pick([-10,10])]);a=Math.max(...c)}
 if(m===2){c=shuffle([x,x-9,x+11,x-17]);q=tr('Deuxième en ordre croissant ?|Second smallest?|¿Segundo en orden creciente?|从小到大排第二的是？');a=x-9;h='1 < 2 < 3 < 4'}
 if(m===3){q=b+' ≤ '+x+' < ?  (+'+z+')';a=b+z;h=b+' + '+z}
 if(m===4){q=x+' = '+(x-v*100)+' + ?';a=v*100}
 if(m===5){q=x+' + 3 × '+z+' = ?';a=x+3*z;if(a>10000){x-=500;a-=500;q=x+' + 3 × '+z+' = ?'}h=x+' + '+z+' + '+z+' + '+z}
 if(m===6){q=tag+' • '+x+' ?';a=v}
 if(m===7){q=x+' ?';c=tr('Pair/Impair|Even/Odd|Par/Impar|偶数/奇数').split('/');a=c[x%2];h='0, 2, 4, 6, 8 → '+c[0]}
 if(m===8){z=pick([-25,50,5,-100]);q=[x,x+z,x+2*z,'?'].join(' • ');a=x+3*z;h=(z>0?'+':'')+z}
}
if(game===9){
 let e=Math.floor(n/4),v=r(3,9),w=r(3,10),b=r(15,80);tag=eras[e]
 if(n%4===0){q=digits(x)+' = ?';a=x;h=Math.floor(x/1000)+' × 1 000 + '+x%1000}
 if(n%4===1){q=x+' − '+y+' = ?';a=x-y;h=x+' − '+(y-y%10)+' − '+y%10}
 if(n%4===2){q=v+' × '+w+' = ?';a=v*w;h=Array(v).fill(w).join(' + ')}
 if(n%4===3){let obj=tr('pierres/perles/pièces/billets/cristaux|stones/beads/coins/tickets/crystals|piedras/perlas/monedas/billetes/cristales|石头/珠子/硬币/票/水晶').split('/')[e];q=tr('Lila a '+v+' sacs de '+b+' '+obj+'. Elle en donne '+w+'. Combien lui en reste-t-il ?|Lila has '+v+' bags of '+b+' '+obj+'. She gives away '+w+' '+obj+'. How many are left?|Lila tiene '+v+' bolsas de '+b+' '+obj+'. Regala '+w+' '+obj+'. ¿Cuántos le quedan?|莉拉有'+v+'袋'+obj+'，每袋'+b+'个。送出'+w+'个后还剩多少个？');a=v*b-w;h=v+' × '+b+' − '+w}
}
return {a,q,c,h,axis,tag}
}
let n=0,score=0,err=false,locked=false,current,entry='',sound=true,ac,history=[]
const mode=$('mode'),lane=$('lane'),msg=$('msg'),dir=document.body.dataset.dir,retry=tr('Recommencer|Restart|Reiniciar|重新开始'),help=tr('Indice|Hint|Pista|提示'),mix=tr('Parcours complet|Full journey|Recorrido completo|完整挑战')
mode.innerHTML=[mix,...modes].map((s,i)=>'<option value="'+(i-1)+'">'+s+'</option>').join('')
mode.hidden=game===9
$('hint').textContent='?  '+help;$('reset').title=retry
$('sound').onclick=()=>{$('sound').textContent=(sound=!sound)?'♪':'× ♪'}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function tone(ok){if(!sound||!window.AudioContext)return;ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.connect(g).connect(ac.destination);o.frequency.value=ok?520:220;o.frequency.exponentialRampToValueAtTime(ok?850:145,t+.18);g.gain.value=.065;g.gain.exponentialRampToValueAtTime(.001,t+.31);o.start();o.stop(t+.32)}
function press(k){
 if(locked||current.c||n===20)return
 if(k==='✓'){if(entry)check(entry);return}
 if(k==='⌫')entry=entry.slice(0,-1);else if(entry.length<5)entry+=k
 $('value').textContent=entry||'…'
}
document.onkeydown=e=>{if(document.querySelector("dialog")||e.target===mode||e.altKey||e.ctrlKey||e.metaKey)return;if(/^\d$/.test(e.key))press(e.key);if(e.key==='Backspace')press('⌫');if(e.key==='Enter'&&!current.c&&n<20){e.preventDefault();press('✓')}}
function render(){
 locked=false;err=false;entry='';msg.textContent=''
 $('hud').textContent=(n<20?n+1:20)+' / 20          ★ '+score
 document.querySelector('progress').value=n
 let b=$('badge'),stage=Math.min(4,Math.floor(n/4))
 if([5,9].includes(game))$('scenery').style.backgroundImage='url('+dir+([1,3,5,6,7][stage]&&game===9?[1,3,5,6,7][stage]:stage+1)+'.webp)'
 b.innerHTML=game===4||game===9?'◆ '.repeat(Math.floor(n/4))+'◇ '.repeat(5-Math.floor(n/4)):''
 if(game===8)$('planet').style.backgroundPosition=(n%3*50)+'% '+(Math.floor(n%9/3)*50)+'%'
 if(game===0)$('train').style.left=(3+n*.68)+'%'
 if(n===20){
 if(game===9)$('scenery').style.backgroundImage='url('+dir+'0.webp)'
 if(game===4)document.querySelector('.bateau-hd').src=dir+'coffre.webp'
 if(game===0)b.textContent='★ '+score
 
 $('task').textContent=(game===9?tr('Lila retrouvée !|Lila found!|¡Encontraste a Lila!|找到莉拉了！'):tr('Mission accomplie !|Mission complete!|¡Misión cumplida!|任务完成！'))+' ★ '+score+' / 20'
 lane.innerHTML='<button>'+retry+'</button>';lane.firstChild.onclick=restart;$('hint').disabled=true;return}
 $('hint').disabled=false
 current=make(n,+mode.value)
 let {q,c,h,axis,tag}=current
 $('task').innerHTML='<small>'+tag+'</small><div></div>';$('task').lastChild.textContent=q
 if(axis){
 let [base,k,z]=axis;b.innerHTML='<div class="line">'+Array.from({length:11},(_,i)=>'<i><strong>'+(i===k?'▼':i===0||i===10?base+i*z:'')+'</strong></i>').join('')+'</div>'
 }
 if(game===4&&n===0)document.querySelector('.bateau-hd').src=dir+'bateau-hd.webp'
 if(game===0)b.textContent=h.split(' • ')[0].split(' = ')[0]+' + ?'
 if(game===8)b.textContent='✦  '+(n%9+1)+' / 9'
 if(game===9){b.innerHTML+='<br>'+tag;$('hint').textContent='☷ '+tr('Journal|Journal|Diario|日志')}
 $('hint').onclick=()=>{if(game===9)journal(h);else msg.textContent=help+' — '+h}
 lane.className=c?'choices':'keys';lane.replaceChildren()
 function button(s,fn){let el=document.createElement('button');el.textContent=s;el.onclick=fn;lane.append(el);return el}
 if(c)c.forEach(v=>{let el=button(v,()=>check(v));if(game===7){el.className='walk';el.innerHTML='<canvas class="animal"></canvas>'+v}})
 else{lane.innerHTML='<output id="value">…</output>';[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].forEach(k=>button(k,()=>press(k)))}
}
function check(v){
 if(locked)return
 let ok=current.c?v===current.a:Number(v)===current.a;tone(ok)
 if(!ok){err=true;msg.textContent=tr('Essaie encore|Try again|Inténtalo de nuevo|再试试')+' · '+current.h;entry='';if($('value'))$('value').textContent='…';return}
 if(game===4&&current.c){let i=directions.indexOf(v);document.querySelector('.bateau-hd').animate([{translate:'0 0'},{translate:['0 -14%','14% 0','0 14%','-14% 0'][i]},{translate:'0 0'}],1000)}
 locked=true;if(!err)score++;history.push(current.q+'   →   '+current.a);n++;window.onScene?.(n,score)
 msg.textContent='★ '+tr('Bravo !|Well done!|¡Muy bien!|答对了！')
 $('badge').animate([{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],500)
 window.timer=setTimeout(render,620)
}
function restart(){clearTimeout(window.timer);history=[];score=n=0;window.onScene?.(0,0);render()}
mode.onchange=restart;$('reset').onclick=restart;render()
function journal(h){
 const sheet=document.createElement('dialog'),title=document.createElement('h2'),list=document.createElement('ol'),hint=document.createElement('p'),close=document.createElement('button')
 title.textContent=eras[Math.floor(n/4)]+' · '+Math.floor(n/4)+' / 5 ◆'
 const story=tr('Lila a disparu à minuit. Retrouve un éclat par époque pour la ramener.|Lila vanished at midnight. Find one shard in each era to bring her back.|Lila desapareció a medianoche. Encuentra un fragmento en cada época para traerla de vuelta.|莉拉在午夜消失了。每个时代找到一块碎片，带她回家。')
 for(let row of history){let item=document.createElement('li');item.textContent=row;list.append(item)}
 hint.textContent=help+' · '+h;close.textContent='✓';close.onclick=()=>sheet.close()
 sheet.append(title,story,list,hint,close);document.body.append(sheet);sheet.onclose=()=>sheet.remove();sheet.showModal()
}
