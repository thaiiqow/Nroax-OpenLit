// Ando: ответы живыми карточками из частиц
const Ando=(()=>{
const N=2400,R=Math.random,T=Math.PI*2;
const num=s=>parseFloat(s.replace(',','.'));
const COLORS={син:215,голуб:200,красн:355,желт:48,фиолет:275,розов:335,бел:null};
function parse(text){
  const q=text.toLowerCase().replace(/ё/g,'е');let m;
  if(/лун/.test(q)&&/далеко|расстоян|до луны|сколько (ехать|идти|лететь)/.test(q))
    return{type:'moon',way:/машин/.test(q)?'car':/пешком/.test(q)?'walk':''};
  if(/яйц|яйко/.test(q)&&/вар|сколько/.test(q))return{type:'egg',min:/вкрутую/.test(q)?10:/всмятку/.test(q)?4:7};
  if((m=/(\d+(?:[.,]\d+)?)\s*(минут|мин|секунд|сек|час)/.exec(q))&&/таймер|засеки/.test(q))
    return{type:'timer',sec:Math.round(num(m[1])*(m[2][0]==='м'?60:m[2][0]==='ч'?3600:1))};
  if(/скидк|%\s*(off|от|с )/.test(q)&&(m=/(\d+)\s*(?:%|процент\S*)\D*?(\d+(?:[.,]\d+)?)/.exec(q)))
    return{type:'sale',off:+m[1],price:num(m[2])};
  if(/(брось|кинь|подбрось|roll).*(кубик|кост|dice)/.test(q))
    return{type:'dice',dice:/два|две|2|two/.test(q)?2:1};
  if(/роз[ау](?![а-я])/.test(q)&&/нарис|покажи|сделай/.test(q)){
    const c=Object.keys(COLORS).find(k=>q.includes(k));return{type:'rose',hue:c?COLORS[c]:355}}
  return null;
}
// фигуры из точек [x,y,z,цвет]
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i,n));
const ball=(n,cx,cy,r,col)=>many(n,i=>{const y=1-2*(i+.5)/n,s=Math.sqrt(1-y*y),a=i*2.39996,x=Math.cos(a)*s,z=Math.sin(a)*s;
  return[cx+x*r,cy+y*r,z*r,col(x,y,z)]});
const hsl=(h,s,l)=>`hsl(${h} ${s}% ${l}%)`;
const shapes={
  orb:()=>ball(N,0,0,.75,(x,y)=>hsl(215+y*20,80,60+x*20)),
  moon:()=>[...ball(1400,-.65,.15,.42,(x,y,z)=>Math.sin(x*6)+Math.sin(y*5+z*4)>.5?'#4fbf7a':'#3a78d8'),
    ...ball(700,.7,-.1,.24,(x,y,z)=>hsl(0,0,55+Math.sin(x*9+y*7+z*5)*15)),
    ...many(300,i=>{const t=i/299;return[-.5+1.1*t,-.25-Math.sin(t*Math.PI)*.45+t*.05,0,'#cfd8ff']})],
  egg:()=>[...many(1200,i=>{const a=R()*T,d=Math.sqrt(R()),x=Math.cos(a)*d,y=Math.sin(a)*d;
      return[-.45+x*.4*(1+.14*y),y*.55,0,d<.45?hsl(36,95,48+R()*12):'#fffaf0']}),
    ...ball(1200,0,0,1,(x,y)=>hsl(22,50,45+x*12-y*10)).map(p=>[.48+p[0]*.38*(1+.14*p[1]),p[1]*.55,p[2]*.38,p[3]])],
  candle:(c,left=1)=>{const h=.25+.8*left,top=.6-h;return[
    ...many(1600,()=>{const a=R()*T;return[Math.cos(a)*.22,top+R()*h,Math.sin(a)*.22,hsl(42,60,60+Math.cos(a)*18)]}),
    ...many(450,()=>{const v=R(),a=R()*T,r=.11*Math.sin(Math.PI*Math.pow(v,.7));return[Math.cos(a)*r,top-.05-v*.36,Math.sin(a)*r,hsl(20+v*30,100,55+R()*15)]}),
    ...many(350,()=>{const a=R()*T,r=.35+R()*.08;return[Math.cos(a)*r,.64,Math.sin(a)*r,'#d8a441']})]},
  sale:()=>many(N,()=>{let x,y;do{x=R()*.96-.48;y=R()*1.35-.7}while(y<-.35&&Math.abs(x)>.48-(-.35-y)*.8||Math.hypot(x,y+.5)<.08);
    return[x,y,0,hsl(340,80,58+R()*10)]}),
  dice:c=>{const out=[],s=c.dice===2?.3:.45,n=N/c.dice;
    const pips={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
    (c.roll||[5,3].slice(0,c.dice)).forEach((v,d)=>{const cx=c.dice===2?(d?.48:-.48):0;
      for(let i=0;i<n;i++){const f=i%3,u=R()*2-1,w=R()*2-1,val=[v,v%6+1===7-v?(v+1)%6+1:v%6+1,(v+1)%6+1][f];
        const white=pips[val].some(([a,b])=>Math.hypot(u-a*.5,w-b*.5)<.2),col=white?'#fff':hsl(40,85,[40,32,52][f]);
        const p=f===0?[u,w,-1]:f===1?[1,w,u]:[u,-1,w];
        const ax=p[0]*.87+p[2]*.5,az=-p[0]*.5+p[2]*.87,ay=p[1]*.9-az*.43;
        out.push([cx+ax*s,ay*s,(p[1]*.43+az*.9)*s,col])}});
    return out},
  rose:c=>many(N,i=>{const k=i%6,u=Math.sqrt(R()),p=Math.floor(R()*5),a=p*T/5+k*.65+(R()-.5)*1.35*(1-.3*u*u),
    r=(.18+k*.14)*(.55+.45*u),h=u*u*(.42-k*.05);
    const x=Math.cos(a)*r,z=Math.sin(a)*r,y=.18-h+k*.02;
    const col=c.hue===null?hsl(40,20,62+u*30):hsl(c.hue,75,32+u*38+k*2);
    return[x,y*.75-z*.66,y*.66+z*.75,col]})
};
const live=new Set();let looping=false;
function loop(now){
  for(const s of live){
    if(!s.cv.isConnected){if(s.seen)live.delete(s);continue}s.seen=true;
    const box=s.cv.getBoundingClientRect();if(box.bottom<0||box.top>innerHeight)continue;
    const g=s.cv.getContext('2d'),w=s.cv.width,h=s.cv.height,k=Math.min(1,(now-s.t0)/900),e=1-(1-k)**3;
    const turn=s.spin?now/2500:Math.sin(now/1300)*.28,cos=Math.cos(turn),sin=Math.sin(turn);
    if(s.update)s.update(now);
    g.clearRect(0,0,w,h);
    s.to.forEach((p,i)=>{const f=s.from[i%N],x=f[0]+(p[0]-f[0])*e,y=f[1]+(p[1]-f[1])*e,z=f[2]+(p[2]-f[2])*e;
      const X=x*cos+z*sin,Z=z*cos-x*sin,d=3/(3+Z);g.fillStyle=p[3];g.fillRect(w/2+X*d*h*.6,h/2+y*d*h*.6,3*d,3*d)});
    if(s.label){g.fillStyle='#fff';g.font=`800 ${h*.13}px system-ui`;g.textAlign='center';g.globalAlpha=e;g.fillText(s.label,w/2,h*.62);g.globalAlpha=1}
  }
  looping=live.size>0;if(looping)requestAnimationFrame(loop);
}
const LOOK={moon:['#111322','#fff'],egg:['#9bcbfb','#0b1c3a'],timer:['#122a22','#f4efe0'],sale:['#fbd3dd','#3a0d1c'],
  dice:['#ffcd2e','#2b2100'],rose:['#dfe7ff','#14224a'],orb:['transparent','inherit']};
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const n=v=>String(Math.round(v*100)/100).replace('.',',');
function texts(c){
  if(c.type==='moon')return c.way==='car'?['160 дней','без остановок, 100 км/ч']:c.way==='walk'?['3203 дня','пешком без остановок, 5 км/ч']:['384 400 км','среднее расстояние до Луны'];
  if(c.type==='egg')return[c.min+' минут',(c.min===10?'вкрутую':c.min===4?'всмятку':'в мешочек')+', в кипящей воде'];
  if(c.type==='timer')return[clock(c.sec),c.start?'идёт':'отправь, чтобы запустить'];
  if(c.type==='sale')return[n(c.price*(1-c.off/100)),`экономия ${n(c.price*c.off/100)}`];
  if(c.type==='dice')return c.roll?[String(c.roll.reduce((a,b)=>a+b)),c.roll.join(' + ')]:['?','отправь, чтобы бросить'];
  return c.type==='rose'?['Роза','из частиц']:['',''];
}
function card(c,prev){
  const el=document.createElement('div'),cv=document.createElement('canvas'),big=document.createElement('b'),small=document.createElement('small');
  el.className='ando';[el.style.background,el.style.color]=LOOK[c.type];cv.width=640;cv.height=420;
  [big.textContent,small.textContent]=texts(c);el.append(cv,big,small);
  const s={cv,t0:performance.now(),from:prev||many(N,()=>[R()*3-1.5,R()*2-1,R()*2-1]),to:shapes[c.type](c),spin:c.type==='orb'||c.type==='dice'&&!c.roll};
  if(c.type==='sale')s.label=`−${c.off}%`;
  if(c.type==='timer'&&c.start){let last=-1;s.update=()=>{const left=Math.max(0,c.sec-Math.floor((Date.now()-c.start)/1000));
    if(left===last)return;last=left;big.textContent=clock(left);small.textContent=left?'идёт':'Время вышло!';s.to=shapes.candle(c,left/c.sec);}}
  if(c.type==='timer'){const make=shapes.candle;s.to=make(c,1)}
  live.add(s);if(!looping){looping=true;requestAnimationFrame(loop)}
  el.points=()=>s.to;return el;
}
shapes.timer=shapes.candle;
function start(c){ // в момент отправки бросаем кубики и запускаем таймер
  if(c.type==='dice')c.roll=many(c.dice,()=>1+Math.floor(R()*6));
  if(c.type==='timer')c.start=Date.now();
  return c;
}
return{parse,card,start};
})();
