const locale=['fr','en','es','zh'].indexOf(new URLSearchParams(location.search).get('lang'));
const lexicon=`Tokyo sous la pluie / 60 secondes|Rainy Tokyo / 60 seconds|Tokio bajo la lluvia / 60 segundos|雨夜东京 / 60 秒
Choisis la voie du bon résultat. Enchaîne les bonnes réponses pour gagner plus de points.|Pick the lane with the right answer. Get several right in a row to score more points.|Elige el carril con la respuesta correcta. Encadena aciertos para ganar más puntos.|选择答案正确的车道。连续答对，得分更高！
Perles|Pearls|Perlas|珍珠
La cité engloutie · Sans chrono|The sunken city · No time limit|La ciudad sumergida · Sin límite de tiempo|海底之城 · 不限时
Choisis la bonne bulle pour récolter une perle. Remplis ta jauge pour rejoindre la cité.|Pick the right bubble to collect a pearl. Fill the progress bar to reach the city.|Elige la burbuja correcta para conseguir una perla. Llena la barra de progreso para llegar a la ciudad.|选对气泡就能获得一颗珍珠。集满珍珠，抵达海底之城！
Plonger|Dive in|Sumérgete|开始潜水
Plongée suspendue|Dive paused|Inmersión en pausa|潜水已暂停
Quitter la plongée|End dive|Salir de la inmersión|结束潜水
Plongeur|Diver|Buceador|潜水员
Cité atteinte !|You reached the city!|¡Has llegado a la ciudad!|你到达了海底之城！
 pts · +1 perle| pts · +1 pearl| pts · +1 perla| 分 · 珍珠 +1
Multiplications et divisions|Multiplication and division|Multiplicación y división|乘除法
Scores|Scores|Récords|排行
Pause|Pause|Pausa|暂停
Son activé|Sound on|Con sonido|声音开
Son coupé|Sound off|Sin sonido|声音关
Plein écran|Full screen|Pantalla completa|全屏
Points|Points|Puntos|得分
Temps|Time|Tiempo|时间
Série|Streak|Racha|连对
Touche une réponse ou utilise les flèches ← ↑ →|Tap an answer or use the arrow keys ← ↑ →|Toca una respuesta o usa las flechas ← ↑ →|点选答案或按方向键 ← ↑ →
La course infernale · 60 secondes|Lava rush · 60 seconds|A toda lava · 60 segundos|熔岩飞车 · 60 秒
Prends la bonne voie pour échapper à la lave. Toutes les 3 bonnes réponses de suite, gagne 2 secondes !|Pick the right lane to outrun the lava. Earn 2 extra seconds for every 3 correct answers in a row!|Elige el carril correcto para escapar de la lava. ¡Gana 2 segundos extra por cada 3 aciertos seguidos!|选对车道，逃离熔岩！每连续答对 3 题，就能多得 2 秒！
Classe|Year group|Curso|年级
CE2|Year 4|3.º|三年级
CM1|Year 5|4.º|四年级
CM2|Year 6|5.º|五年级
Calculs|Operations|Operaciones|运算
Multiplications|Multiplication|Multiplicación|乘法
Divisions|Division|División|除法
Mélange|Mixed|Mixto|混合
Tout sélectionner|Select all|Seleccionar todo|全选
Tout désélectionner|Clear all|Desmarcar todo|取消全选
Tables|Times tables|Tablas|乘法表
Lancer la course|Start race|Empezar la carrera|开始比赛
Course suspendue|Race paused|Carrera en pausa|比赛已暂停
Reprendre|Resume|Continuar|继续
Quitter la course|Quit race|Salir de la carrera|退出比赛
Tes initiales|Your initials|Tus iniciales|昵称（最多三个字）
Enregistrer|Save|Guardar|保存
Rang|Rank|Puesto|名次
Pilote|Driver|Piloto|车手
Réussite|Correct|Aciertos|答对题数
Classement sur cet appareil, pour ces réglages.|Scores on this device for these settings.|Clasificación en este dispositivo con estos ajustes.|本设备上相同设置下的排名
Rejouer|Dive again|Volver a jugar|再玩一次
Retour au menu|Back to menu|Volver al menú|返回菜单
Les 5 meilleurs scores sur cet appareil pour ces réglages.|Top five scores on this device with these settings.|Las cinco mejores puntuaciones en este dispositivo con estos ajustes.|本设备上相同设置下的前五名
Aucun score enregistré pour ces réglages.|No scores yet with these settings.|Aún no hay puntuaciones guardadas con estos ajustes.|当前设置下还没有成绩。
Tables 1 à 10|1 to 10 times tables|Tablas de multiplicar del 1 al 10|1 至 10 的乘法表
Arrivée !|Finish!|¡Meta!|到达终点！
Classement|Leaderboard|Clasificación|排行榜
Entre une à trois lettres ou chiffres.|Enter 1–3 letters or digits.|Escribe de 1 a 3 letras o cifras.|请输入一至三个汉字、字母或数字。
Ton score est en dehors des cinq premières places.|You finished outside the top five.|Tu puntuación no está entre las cinco mejores.|本次成绩未进入前五名。
Scores disponibles pendant cette visite.|Scores are available for this visit only.|Las puntuaciones solo se conservan durante esta sesión.|成绩仅在本次访问期间保留。
 pts| pts| pts| 分
 · Turbo +2 s| · Turbo +2 s| · Turbo +2 s| · 加速 +2 秒
 · Série record × | · Best streak × | · Mejor racha × | · 最长连对 × 
 sur | out of | de | / `.split('\n').map(l=>l.split('|'));
const tr=s=>lexicon.find(row=>row[0]===s)?.[locale]||s;
if(locale>0){
 document.documentElement.lang=['fr','en','es','zh-Hans'][locale];
 document.title='ABYSS · '+tr('Multiplications et divisions');
 document.querySelectorAll('button,label,small,em,p,th,h2').forEach(e=>{
 if(!e.children.length){let s=e.textContent.replace(/\s+/g," ").replace('→','').trim();e.textContent=tr(s)+(e.id==='go'?' →':'')}
 });
 document.querySelector('#full').setAttribute('aria-label',tr('Plein écran'));
 if(locale===3)document.querySelector('#tag').placeholder='小明'
}
