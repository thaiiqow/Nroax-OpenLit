// Nroaxy: персонаж на стартовом экране и плавные анимации
(()=>{
const T=Math.PI*2,M=96,KEY='nroax-mascot';
const ang=i=>i/M*T;
// выпуклая оболочка кругов [x,y,r] -> радиус по каждому углу
function hull(circles){
  const p=circles.flatMap(([x,y,r])=>Array.from({length:40},(_,i)=>[x+Math.cos(i/40*T)*r,y+Math.sin(i/40*T)*r])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=l=>l.reduce((h,q)=>{while(h.length>1&&cr(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q);return h},[]);
  const h=[...half(p).slice(0,-1),...half([...p].reverse()).slice(0,-1)];
  return Array.from({length:M},(_,i)=>{const dx=Math.cos(ang(i)),dy=Math.sin(ang(i));let best=0;
    h.forEach((a,j)=>{const b=h[(j+1)%h.length],ex=b[0]-a[0],ey=b[1]-a[1],d=dx*ey-dy*ex;if(!d)return;
      const t=(a[0]*ey-a[1]*ex)/d,u=(a[0]*dy-a[1]*dx)/d;if(t>0&&u>=-1e-6&&u<=1+1e-6)best=Math.max(best,t)});
    return best});
}
const radial=f=>Array.from({length:M},(_,i)=>f(ang(i)));
const poly=(n,R,r,turn)=>hull(Array.from({length:n},(_,i)=>[Math.cos(i/n*T+turn)*R,Math.sin(i/n*T+turn)*R,r]));
const SHAPES={
  'Круг':radial(()=>80),
  'Галька':radial(a=>80+6*Math.sin(2*a+1)+4*Math.cos(3*a)),
  'Квадрат':radial(a=>74/Math.pow(Math.cos(a)**6+Math.sin(a)**6,1/6)),
  'Капсула':hull([[-35,0,58],[35,0,58]]),
  'Треугольник':poly(3,72,32,-Math.PI/2),
  'Шестиугольник':poly(6,72,18,0),
  'Облако':hull([[0,0,60]]).map((v,i)=>v+11*Math.abs(Math.sin(ang(i)*3.5))+4),
  'Капля':hull([[0,18,66],[0,-92,6]])
};
// глаз: [полуширина, полувысота, изгиб, толщина]
const E=(l,r=l)=>[...l,...r];
const EYES={
  'Обычный':E([0,9,0,13]),'Внимательный':E([0,15,0,14]),'Удивлён':E([0,0,0,27]),'Радостный':E([10,0,-14,7]),
  'Сонный':E([10,0,0,7]),'Злой':E([6,6,0,11],[-6,6,0,11]),'Подмигивает':E([0,11,0,13],[10,0,-6,7]),'Задумчивый':E([0,3,0,14],[0,10,0,13])
};
const COLORS=['#0b0b0f','#8a4b2a','#e23b32','#f07a16','#f0a61c','#32c780','#1fb89a','#2f80ed','#7c4dff','#d946a0','#9a9a9a','#5b8df6'];
let me={shape:'Капля',eyes:'Обычный',color:'#5b8df6'};
try{Object.assign(me,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}

const path=r=>'M'+r.map((v,i)=>(Math.cos(ang(i))*v).toFixed(1)+' '+(Math.sin(ang(i))*v).toFixed(1)).join('L')+'Z';
const eye=(x,y,[w,h,c,s])=>`<path d="M${x-w} ${y-h}Q${x} ${y+c} ${x+w} ${y+h}" fill="none" stroke="#fff" stroke-width="${s}" stroke-linecap="round"/>`;
const draw=(r,e,color,lx=0,ly=0,blink=1)=>{
  const f=e.map((v,i)=>{const k=i%4;return k===1?v*blink:k===3&&!e[i-3]?v*Math.max(blink,.25):v});
  return `<path d="${path(r)}" fill="${color}" stroke="rgba(255,255,255,.18)" stroke-width="2"/>`+eye(-20+lx,6+ly,f.slice(0,4))+eye(22+lx,6+ly,f.slice(4))};
const mini=(s,e,c)=>`<svg viewBox="-110 -110 220 220">${draw(SHAPES[s],EYES[e],c)}</svg>`;

// плавный переход между видами
let cur=[...SHAPES[me.shape]],eyes=[...EYES[me.eyes]],look=[0,0],aim=[0,0],svg=null,running=false;
const ease=(a,b,k=.14)=>a.forEach((v,i)=>a[i]=v+(b[i]-v)*k);
function frame(now){
  if(!svg?.isConnected){running=false;return}
  ease(cur,SHAPES[me.shape]);ease(eyes,EYES[me.eyes]);ease(look,aim,.08);
  const b=now%3800,blink=b<180?Math.abs(b-90)/90:1;
  svg.innerHTML=draw(cur,eyes,me.color,look[0],look[1],Math.max(.05,blink));
  requestAnimationFrame(frame);
}
addEventListener('pointermove',e=>{if(!svg?.isConnected)return;const r=svg.getBoundingClientRect(),
  dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2,d=Math.max(1,Math.hypot(dx,dy)/12);aim=[dx/d,dy/d]});

const css=document.createElement('style');
css.textContent=`
#hello{display:flex;flex-direction:column;align-items:center;transition:transform .45s cubic-bezier(.3,1.3,.5,1)}
body.dress #hello{transform:translateY(-22vh)}
.say{position:relative;background:var(--seg);border-radius:28px;padding:14px 22px;font-size:24px;line-height:1.3;animation:pop .5s .25s both cubic-bezier(.3,1.6,.5,1)}
.say::after{content:"";position:absolute;left:50%;top:100%;margin-left:-11px;border:11px solid transparent;border-top-color:var(--seg)}
#hello .say p:last-child{color:var(--mute)}
.nroaxy{width:190px;height:210px;margin-top:22px;cursor:pointer;animation:pop .55s both cubic-bezier(.3,1.6,.5,1)}
.nroaxy svg{width:100%;height:100%;overflow:visible;animation:float 3.2s ease-in-out infinite}
#dresser{position:fixed;z-index:6;left:8px;right:8px;bottom:8px;max-width:600px;margin:auto;max-height:52vh;overflow-y:auto;background:var(--bg);border:1px solid var(--line);border-radius:30px;padding:12px 16px calc(16px + env(safe-area-inset-bottom));transform:translateY(110%);visibility:hidden;transition:transform .45s cubic-bezier(.25,1,.4,1),visibility .45s}
body.dress #dresser{transform:none;visibility:visible}
#dresser h3{font-size:15px;margin:10px 0 8px}
#dresser .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#dresser .grid button{border:2px solid transparent;border-radius:16px;padding:6px;font-size:11px;color:var(--mute);transition:border-color .25s,transform .2s}
#dresser button:active{transform:scale(.92)}
#dresser button.on{border-color:var(--accent)}
#dresser svg{display:block;width:44px;height:44px;margin:auto}
#dresser .dots{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;justify-items:center}
#dresser .dots button{width:34px;height:34px;border-radius:50%;border:3px solid var(--line)}
#dresser .done{float:right;color:var(--accent);font-weight:700;padding:6px}
.msg{animation:rise .38s both cubic-bezier(.25,1,.4,1)}
#side:not([hidden]){animation:slide .35s both cubic-bezier(.25,1,.4,1)}
#models:not([hidden]){animation:pop .3s both cubic-bezier(.3,1.4,.5,1);transform-origin:top left}
@keyframes pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes slide{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}
@keyframes float{50%{transform:translateY(-8px)}}
@media (prefers-reduced-motion:reduce){.msg,.say,.nroaxy,.nroaxy svg,#side,#models{animation:none!important}}`;
document.head.append(css);

const panel=document.createElement('div');panel.id='dresser';document.body.append(panel);
function render(){
  const items=(key,list)=>Object.keys(list).map(n=>`<button data-k="${key}" data-v="${n}" class="${me[key]===n?'on':''}">${mini(key==='shape'?n:me.shape,key==='eyes'?n:me.eyes,me.color)}${n}</button>`).join('');
  const top=panel.scrollTop;
  panel.innerHTML=`<button class="done">Готово</button><h3>Форма</h3><div class="grid">${items('shape',SHAPES)}</div><h3>Выражение</h3><div class="grid">${items('eyes',EYES)}</div><h3>Цвет</h3><div class="dots">${COLORS.map(c=>`<button data-k="color" data-v="${c}" aria-label="Цвет ${c}" class="${me.color===c?'on':''}" style="background:${c}"></button>`).join('')}</div>`;
  panel.scrollTop=top;
}
panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.className==='done'){document.body.classList.remove('dress');return}
  me[b.dataset.k]=b.dataset.v;try{localStorage.setItem(KEY,JSON.stringify(me))}catch(err){}render();
};
function mount(){
  const hello=document.getElementById('hello');
  if(!hello){document.body.classList.remove('dress');return}
  if(hello.querySelector('.nroaxy'))return;
  hello.innerHTML='<div class="say"><p>Привет 👋</p><p>С чего начнём?</p></div><div class="nroaxy" role="button" aria-label="Изменить вид Nroaxy"><svg viewBox="-110 -125 220 240"></svg></div>';
  svg=hello.querySelector('svg');
  hello.querySelector('.nroaxy').onclick=()=>{render();document.body.classList.toggle('dress')};
  if(!running){running=true;requestAnimationFrame(frame)}
}
new MutationObserver(mount).observe(document.getElementById('log'),{childList:true});
mount();
})();
