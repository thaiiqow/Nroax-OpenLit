// Ando: ответы живыми карточками из частиц
window.Ando=(()=>{
const N=2400,R=Math.random,T=Math.PI*2;
const num=s=>parseFloat(s.replace(',','.'));
const COLORS={син:215,голуб:200,красн:355,желт:48,фиолет:275,розов:335,бел:null};
const star5=(x,y,cx,cy,R,r)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d>R)return false;if(d<r)return true;
  const a=(Math.atan2(dy,dx)+Math.PI/2+T)%T,s=T/5,t=Math.abs(((a%s)/s)-.5)*2;return d<=R*(1-t)+r*t};
const distSeg=(px,py,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l));
  return Math.hypot(px-(ax+vx*t),py-(ay+vy*t))};
// цвета флага в координатах u∈[0,1], v∈[0,1] (v=0 верх)
const FLAGS=[
  {id:'vietnam',name:'Вьетнам',re:/вьетнам/,color:(u,v)=>star5(u,v,.5,.5,.25,.095)?'#ffde00':'#da251d'},
  {id:'russia',name:'Россия',re:/росси|рф(?![а-я])/,color:(u,v)=>v<1/3?'#ffffff':v<2/3?'#0039a6':'#d52b1e'},
  {id:'uk',name:'Великобритания',re:/великобрит|британ|англи/,color:(u,v)=>{
    const dx=Math.abs(u-.5),dy=Math.abs(v-.5);
    if(dx<.06||dy<.1)return'#c8102e';
    if(dx<.1||dy<.165)return'#ffffff';
    const d1=distSeg(u,v,0,0,1,1),d2=distSeg(u,v,0,1,1,0),d=Math.min(d1,d2);
    if(d<.035)return'#c8102e';
    if(d<.078)return'#ffffff';
    return'#012169'}},
  {id:'usa',name:'США',re:/(?<![а-я])сша(?![а-я])|америк|соединенн/,color:(u,v)=>{
    if(u<.42&&v<7/13){
      const gx=(u/.42)*6,gy=(v/(7/13))*5,ix=Math.floor(gx),iy=Math.floor(gy);
      return Math.hypot(gx-ix-.5,gy-iy-.5)<.22?'#ffffff':'#3c3b6e'}
    return Math.floor(v*13)%2===0?'#b22234':'#ffffff'}},
  {id:'thailand',name:'Таиланд',re:/таиланд|тайланд/,color:(u,v)=>v<1/6||v>5/6?'#a51931':v<2/6||v>4/6?'#f4f5f8':'#2d2a4a'},
  {id:'japan',name:'Япония',re:/япони/,color:(u,v)=>Math.hypot((u-.5)*1.5,v-.5)<.3?'#bc002d':'#ffffff'},
  {id:'france',name:'Франция',re:/франци/,color:(u,v)=>u<1/3?'#0055a4':u<2/3?'#ffffff':'#ef4135'},
  {id:'germany',name:'Германия',re:/германи/,color:(u,v)=>v<1/3?'#111111':v<2/3?'#dd0000':'#ffce00'},
  {id:'italy',name:'Италия',re:/итали/,color:(u,v)=>u<1/3?'#009246':u<2/3?'#ffffff':'#ce2b37'},
  {id:'china',name:'Китай',re:/кита/,color:(u,v)=>{
    if(star5((u-.16)*1.5+.16,v,.16,.25,.14,.055))return'#ffde00';
    for(const[cx,cy]of[[.32,.11],[.39,.19],[.39,.31],[.32,.39]])if(Math.hypot((u-cx)*1.5,v-cy)<.045)return'#ffde00';
    return'#de2910'}},
  {id:'ukraine',name:'Украина',re:/украин/,color:(u,v)=>v<.5?'#0057b7':'#ffd700'},
  {id:'kazakhstan',name:'Казахстан',re:/казахстан/,color:(u,v)=>u<.07||Math.hypot((u-.52)*1.5,v-.47)<.14?'#fec50c':'#00afca'},
  {id:'belarus',name:'Беларусь',re:/беларус|белорус/,color:(u,v)=>u<.11?((Math.floor(u*60)+Math.floor(v*30))%2?'#c8313e':'#ffffff'):v<2/3?'#c8313e':'#4aa657'},
  {id:'turkey',name:'Турция',re:/турци/,color:(u,v)=>{
    if(star5((u-.62)*1.5+.62,v,.62,.5,.11,.045))return'#ffffff';
    const d1=Math.hypot((u-.38)*1.5,v-.5),d2=Math.hypot((u-.44)*1.5,v-.5);
    return d1<.24&&d2>.19?'#ffffff':'#e30a17'}},
  {id:'uae',name:'ОАЭ',re:/(?<![а-я])оаэ(?![а-я])|эмират/,color:(u,v)=>u<.25?'#ff0000':v<1/3?'#00732f':v<2/3?'#ffffff':'#111111'},
  {id:'korea',name:'Южная Корея',re:/коре/,color:(u,v)=>{
    const cx=.5,cy=.5,dx=(u-cx)*1.5,dy=v-cy,d=Math.hypot(dx,dy);
    if(d<.22){
      if(Math.hypot(dx+.11,dy)<.11)return'#cd2e3a';
      if(Math.hypot(dx-.11,dy)<.11)return'#0047a0';
      return dy<0?'#cd2e3a':'#0047a0'}
    for(const[sx,sy]of[[-.34,-.26],[.34,-.26],[-.34,.26],[.34,.26]])
      if(Math.abs(dx-sx)<.09&&Math.abs(dy-sy)<.07&&(Math.floor((dy-sy+.07)*40)%2===0))return'#111111';
    return'#ffffff'}},
  {id:'canada',name:'Канада',re:/канад/,color:(u,v)=>{
    if(u<.25||u>.75)return'#ff0000';
    const dx=Math.abs(u-.5)*1.5,dy=v-.52;
    if(Math.hypot(dx,dy+.04)<.16||Math.abs(dx)<.025&&dy>0&&dy<.26)return'#ff0000';
    return'#ffffff'}},
  {id:'brazil',name:'Бразилия',re:/бразили/,color:(u,v)=>{
    const dx=(u-.5)*1.5,dy=v-.5;
    if(Math.hypot(dx,dy)<.18)return Math.abs(dy+.04-dx*.18)<.03?'#ffffff':'#002776';
    if(Math.abs(dx)/0.56+Math.abs(dy)/0.37<1)return'#ffdf00';
    return'#009c3b'}},
  {id:'india',name:'Индия',re:/инди/,color:(u,v)=>{
    const d=Math.hypot((u-.5)*1.5,v-.5);
    if(d<.12&&d>.085||d<.03)return'#000080';
    return v<1/3?'#ff9933':v<2/3?'#ffffff':'#138808'}},
  {id:'spain',name:'Испания',re:/испани/,color:(u,v)=>v<.25||v>.75?'#aa151b':Math.hypot((u-.33)*1.5,v-.5)<.085?'#aa151b':'#f1bf00'},
  {id:'poland',name:'Польша',re:/польш/,color:(u,v)=>v<.5?'#ffffff':'#dc143c'},
  {id:'switzerland',name:'Швейцария',re:/швейцари/,color:(u,v)=>{
    const dx=Math.abs(u-.5)*1.5,dy=Math.abs(v-.5);
    return(dx<.1&&dy<.3)||(dx<.3&&dy<.1)?'#ffffff':'#d52b1e'}},
  {id:'sweden',name:'Швеция',re:/швеци/,color:(u,v)=>(u>.28&&u<.42)||(v>.4&&v<.6)?'#fecc00':'#006aa7'},
  {id:'norway',name:'Норвегия',re:/норвеги/,color:(u,v)=>{
    if((u>.31&&u<.39)||(v>.44&&v<.56))return'#00205b';
    if((u>.27&&u<.43)||(v>.38&&v<.62))return'#ffffff';
    return'#ba0c2f'}},
  {id:'finland',name:'Финляндия',re:/финлянди/,color:(u,v)=>(u>.27&&u<.43)||(v>.38&&v<.62)?'#003580':'#ffffff'},
  {id:'ireland',name:'Ирландия',re:/ирланди/,color:(u,v)=>u<1/3?'#169b62':u<2/3?'#ffffff':'#ff883e'},
  {id:'netherlands',name:'Нидерланды',re:/нидерланд|голланд/,color:(u,v)=>v<1/3?'#ae1c28':v<2/3?'#ffffff':'#21468b'},
  {id:'argentina',name:'Аргентина',re:/аргентин/,color:(u,v)=>Math.hypot((u-.5)*1.5,v-.5)<.09?'#f6b40e':v<1/3||v>2/3?'#74acdf':'#ffffff'},
];
const PLANETS=[
  {r:.28,size:.028,sp:2.2,ph:.4,col:()=>'#b5b2a8'},
  {r:.39,size:.042,sp:1.6,ph:1.8,col:()=>'#e6c27a'},
  {r:.52,size:.046,sp:1.25,ph:3.1,col:(x,y)=>Math.sin(x*20)+Math.cos(y*18)>0?'#4fbf7a':'#3a78d8'},
  {r:.65,size:.036,sp:.95,ph:5.0,col:()=>'#d45b3e'},
  {r:.84,size:.095,sp:.55,ph:.9,col:(x,y)=>Math.abs(Math.sin(y*35))>.45?'#d8a373':'#b67247'},
  {r:1.08,size:.078,sp:.38,ph:2.5,ring:true,col:()=>'#e0c98d'},
  {r:1.28,size:.052,sp:.26,ph:4.4,col:()=>'#7cd3e6'},
  {r:1.45,size:.05,sp:.19,ph:5.7,col:()=>'#3d62e0'},
];
const solarPoints=(t=0)=>{
  const out=[],tilt=.45,ct=Math.cos(tilt),st=Math.sin(tilt);
  const put=(px,py,pz,col)=>out.push([px,py*ct-pz*st,py*st+pz*ct,col]);
  // Солнце в центре
  ball(360,0,0,.17,(x,y,z)=>hsl(28+Math.sin(x*9+y*8+z*7)*16,100,58+Math.abs(Math.cos(x*13+y*11))*16)).forEach(p=>out.push(p));
  // Орбиты
  for(const pl of PLANETS){
    const cnt=Math.round(45+pl.r*55);
    for(let i=0;i<cnt;i++){const a=i/cnt*T;put(Math.cos(a)*pl.r,0,Math.sin(a)*pl.r,'rgba(180,200,255,.32)')}
  }
  // Планеты (и кольца Сатурна)
  for(const pl of PLANETS){
    const a=pl.ph+t*pl.sp,cx=Math.cos(a)*pl.r,cz=Math.sin(a)*pl.r;
    const n=pl.ring?150:pl.size>.08?240:Math.round(55+pl.size*1200);
    ball(n,0,0,pl.size,pl.col).forEach(p=>put(cx+p[0],p[1],cz+p[2],p[3]));
    if(pl.ring){
      for(let i=0;i<160;i++){const ra=i/160*T,rr=pl.size*(1.45+((i*37)%100)/100*.8);
        put(cx+Math.cos(ra)*rr,Math.sin(ra)*rr*.18,cz+Math.sin(ra)*rr,i%2?'#d6c49a':'#a89874')}
    }
  }
  // Далёкие звёзды
  for(let i=0;out.length<N;i++){const a=i*2.39996,d=.25+((i*53)%100)/100*1.4,yy=(((i*29)%100)/100-.5)*1.3;out.push([Math.cos(a)*d,yy,Math.sin(a)*d*.7,'rgba(255,255,255,.42)'])}
  return out.slice(0,N);
};
const flagPoints=(f,t=0)=>{
  const cols=60,rows=40,out=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=(i+.5)/cols,v=(j+.5)/rows,x=(u-.5)*1.55,y=(v-.5)*1.02;
    const z=Math.sin(u*5-t*2.4)*.08*(.2+.8*u);
    out.push([x,y,z,f.color(u,v)]);
  }
  return out;
};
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
  if(/флаг/.test(q)){
    const f=FLAGS.find(x=>x.re.test(q));
    if(f)return{type:'flag',country:f.id,name:f.name}}
  if(/солнечн[а-я]*\s+систем|планет[а-я]*\s+вокруг\s+солнц|солнц[а-я]*\s+и\s+(?:все\s+)?планет/.test(q))
    return{type:'solar'};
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
    return[x,y*.75-z*.66,y*.66+z*.75,col]}),
  flag:c=>flagPoints(FLAGS.find(x=>x.id===c.country)||FLAGS[0],0),
  solar:()=>solarPoints(0)
};
const live=new Set();let looping=false;
function loop(now){
  for(const s of live){
    if(!s.cv.isConnected){if(s.seen)live.delete(s);continue}s.seen=true;
    const box=s.cv.getBoundingClientRect();if(box.bottom<0||box.top>innerHeight)continue;
    const g=s.cv.getContext('2d'),w=s.cv.width,h=s.cv.height,k=Math.min(1,(now-s.t0)/900),e=1-(1-k)**3;
    const turn=s.spin?now/2500:s.fixed?0:Math.sin(now/1300)*.28,cos=Math.cos(turn),sin=Math.sin(turn);
    if(s.update)s.update(now);
    g.clearRect(0,0,w,h);
    s.to.forEach((p,i)=>{const f=s.from[i%N],x=f[0]+(p[0]-f[0])*e,y=f[1]+(p[1]-f[1])*e,z=f[2]+(p[2]-f[2])*e;
      const X=x*cos+z*sin,Z=z*cos-x*sin,d=3/(3+Z);g.fillStyle=p[3];g.fillRect(w/2+X*d*h*.6,h/2+y*d*h*.6,3*d,3*d)});
    if(s.label){g.fillStyle='#fff';g.font=`800 ${h*.13}px system-ui`;g.textAlign='center';g.globalAlpha=e;g.fillText(s.label,w/2,h*.62);g.globalAlpha=1}
  }
  looping=live.size>0;if(looping)requestAnimationFrame(loop);
}
const LOOK={moon:['#111322','#fff'],egg:['#9bcbfb','#0b1c3a'],timer:['#122a22','#f4efe0'],sale:['#fbd3dd','#3a0d1c'],
  dice:['#ffcd2e','#2b2100'],rose:['#dfe7ff','#14224a'],flag:['#141926','#fff'],solar:['#0a0d18','#fff'],orb:['transparent','inherit']};
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const n=v=>String(Math.round(v*100)/100).replace('.',',');
function texts(c){
  if(c.type==='moon')return c.way==='car'?['160 дней','без остановок, 100 км/ч']:c.way==='walk'?['3203 дня','пешком без остановок, 5 км/ч']:['384 400 км','среднее расстояние до Луны'];
  if(c.type==='egg')return[c.min+' минут',(c.min===10?'вкрутую':c.min===4?'всмятку':'в мешочек')+', в кипящей воде'];
  if(c.type==='timer')return[clock(c.sec),c.start?'идёт':'отправь, чтобы запустить'];
  if(c.type==='sale')return[n(c.price*(1-c.off/100)),`экономия ${n(c.price*c.off/100)}`];
  if(c.type==='dice')return c.roll?[String(c.roll.reduce((a,b)=>a+b)),c.roll.join(' + ')]:['?','отправь, чтобы бросить'];
  if(c.type==='flag')return[c.name,'флаг из частиц'];
  if(c.type==='solar')return['Солнечная система','Солнце и 8 планет'];
  return c.type==='rose'?['Роза','из частиц']:['',''];
}
function card(c,prev){
  const el=document.createElement('div'),cv=document.createElement('canvas'),big=document.createElement('b'),small=document.createElement('small');
  el.className='ando';[el.style.background,el.style.color]=LOOK[c.type];cv.width=640;cv.height=420;
  [big.textContent,small.textContent]=texts(c);el.append(cv,big,small);
  const s={cv,t0:performance.now(),from:prev||many(N,()=>[R()*3-1.5,R()*2-1,R()*2-1]),to:shapes[c.type](c),spin:c.type==='orb'||c.type==='dice'&&!c.roll,fixed:c.type==='flag'||c.type==='solar'};
  if(c.type==='sale')s.label=`−${c.off}%`;
  if(c.type==='timer'&&c.start){let last=-1;s.update=()=>{const left=Math.max(0,c.sec-Math.floor((Date.now()-c.start)/1000));
    if(left===last)return;last=left;big.textContent=clock(left);small.textContent=left?'идёт':'Время вышло!';s.to=shapes.candle(c,left/c.sec);}}
  if(c.type==='timer'){const make=shapes.candle;s.to=make(c,1)}
  if(c.type==='flag'){const f=FLAGS.find(x=>x.id===c.country)||FLAGS[0];s.update=now=>{s.to=flagPoints(f,now/1000)}}
  if(c.type==='solar'){const base=solarPoints(0),t0=performance.now();s.to=base;
    s.update=now=>{const t=(now-t0)/1000;if(t>0)s.to=solarPoints(t)}}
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