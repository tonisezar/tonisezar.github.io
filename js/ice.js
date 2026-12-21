// Ice planet: site version. 3 taps: cracks grow, then it shatters into pieces of itself with snow and a shockwave.
(async()=>{
const cv=document.getElementById('icec');if(!cv)return;const x=cv.getContext('2d'),btn=cv.closest('button');
const load=s=>new Promise(f=>{const i=new Image();i.onload=()=>f(i);i.src=s});
const[body,face]=await Promise.all([load('img/ice.webp'),load('img/ice_face.webp')]);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,D,R,hits=0,boom=0,shake=0,cracks=[],shards=[],bits=[],T=0,last=0,on=false,born=1;
function size(){const b=cv.getBoundingClientRect();D=Math.min(devicePixelRatio||1,2);W=b.width;H=b.height;cv.width=W*D;cv.height=H*D;R=Math.min(W*.38,H*.34);draw(0)}
const rnd=(a,b)=>a+Math.random()*(b-a);
function crack(n){for(let i=0;i<n;i++){let a=rnd(0,6.28),r=0,p=[[0,0]];const ox=rnd(-.25,.25),oy=rnd(-.25,.25);p=[[ox,oy]];let px=ox,py=oy;for(let j=0;j<6;j++){a+=rnd(-.7,.7);px+=Math.cos(a)*.17;py+=Math.sin(a)*.17;if(Math.hypot(px,py)>.9)break;p.push([px,py])}cracks.push({p,g:0})}}
function shatter(){const N=11,rings=[0,.45,1];const ang=Array.from({length:N+1},(_,i)=>i/N*6.283+(i%N?rnd(-.18,.18):0));ang[N]=ang[0]+6.283;
 for(let i=0;i<N;i++)for(let k=0;k<2;k++){const a=ang[i],b=ang[i+1],r0=rings[k]*R,r1=(k?1.15:rings[1])*R;const P=[[Math.cos(a)*r0,Math.sin(a)*r0],[Math.cos(a)*r1,Math.sin(a)*r1],[Math.cos((a+b)/2)*r1,Math.sin((a+b)/2)*r1],[Math.cos(b)*r1,Math.sin(b)*r1],[Math.cos(b)*r0,Math.sin(b)*r0]];
  const c=(a+b)/2,cr=(r0+r1)/2,sp=rnd(90,230)*(k?1:.7);shards.push({P,cx:Math.cos(c)*cr,cy:Math.sin(c)*cr,dx:0,dy:0,vx:Math.cos(c)*sp,vy:Math.sin(c)*sp-40,a:0,va:rnd(-4,4),l:1})}
 for(let i=0;i<80;i++){const a=rnd(0,6.28),s=rnd(40,320);bits.push({x:Math.cos(a)*R*.5,y:Math.sin(a)*R*.5,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.6,1.6),r:rnd(1,3.5)})}}
function planet(){x.drawImage(body,-R*1.08,-R*1.08,R*2.16,R*2.16);if(hits)x.drawImage(face,-R*1.08,-R*1.08,R*2.16,R*2.16)}
function draw(dt){
 T+=dt;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);x.translate(W/2,H/2);
 const gr=x.createRadialGradient(0,0,R*.6,0,0,R*1.7);gr.addColorStop(0,'rgba(90,200,255,.35)');gr.addColorStop(1,'rgba(90,200,255,0)');x.fillStyle=gr;x.fillRect(-W/2,-H/2,W,H);
 // drifting snow
 x.fillStyle='#dff6ff';for(let i=0;i<34;i++){const px=((i*97.3+Math.sin(T*.6+i)*18)%W+W)%W-W/2,py=((i*53.7+T*(14+i%7*5))%H)-H/2;x.globalAlpha=.25+(i%4)*.12;x.beginPath();x.arc(px,py,1+i%3*.7,0,7);x.fill()}x.globalAlpha=1;
 if(boom){boom+=dt;
  if(boom<.7){x.strokeStyle=`rgba(190,240,255,${1-boom/.7})`;x.lineWidth=10*(1-boom/.7)+1;x.beginPath();x.arc(0,0,R+boom*R*2.6,0,7);x.stroke()}
  for(const s of shards){s.dx+=s.vx*dt;s.dy+=s.vy*dt;s.vy+=220*dt;s.a+=s.va*dt;s.l-=dt*.75;if(s.l<=0)continue;x.save();x.globalAlpha=Math.min(1,s.l*1.6);x.translate(s.cx+s.dx,s.cy+s.dy);x.rotate(s.a);x.translate(-s.cx,-s.cy);
   x.beginPath();s.P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.save();x.clip();x.drawImage(body,-R*1.08,-R*1.08,R*2.16,R*2.16);x.restore();x.strokeStyle='rgba(230,250,255,.9)';x.lineWidth=1.5;x.save();x.beginPath();x.arc(0,0,R*.93,0,7);x.clip();x.beginPath();s.P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke();x.restore();x.restore()}
  x.fillStyle='#eaffff';for(const b of bits){b.l-=dt;if(b.l<=0)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.95;b.vy=b.vy*.95+90*dt;x.globalAlpha=Math.min(1,b.l);x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fill()}x.globalAlpha=1;
  if(boom>2){boom=0;hits=0;cracks=[];shards=[];bits=[];born=0}}
 else{born=Math.min(1,born+dt*1.8);const sc=1+2.70158*(born-1)**3+1.70158*(born-1)**2;shake=Math.max(0,shake-dt*2.5);
  x.save();x.translate(Math.sin(T*60)*shake*12,Math.sin(T*2)*6);x.rotate(Math.sin(T*47)*shake*.12);x.scale(sc,sc);planet();
  x.lineCap='round';x.lineJoin='round';for(const c of cracks){c.g=Math.min(1,c.g+dt*5);const n=Math.max(2,Math.ceil(c.p.length*c.g));for(const[col,w]of[['rgba(80,210,255,.55)',6],['#fff',1.8]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();c.p.slice(0,n).forEach((p,i)=>i?x.lineTo(p[0]*R,p[1]*R):x.moveTo(p[0]*R,p[1]*R));x.stroke()}}
  x.restore()}}
function loop(n){if(!on)return;draw(Math.min(.05,(n-last)/1000));last=n;requestAnimationFrame(loop)}
size();addEventListener('resize',size);
new IntersectionObserver(es=>{if(es[0].isIntersecting){if(!on){on=true;last=performance.now();requestAnimationFrame(loop)}}else on=false}).observe(cv);
btn.addEventListener('click',()=>{if(boom)return;hits++;shake=.5+hits*.15;if(hits<3)crack(hits*4);else{boom=.001;shatter()}});
})();
