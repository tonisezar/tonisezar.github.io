// Animated title scene built from the game's own planet sprites
(()=>{
const cv=document.getElementById('hero');if(!cv)return;const{planet,rnd,calm}=G;
let mx=0,my=0,bits=[],hit=[];
const orbit=[[2,.27,.62,.75,.6],[4,.37,.48,.95,3.6],[5,.48,.37,1.15,1.9],[3,.58,.31,.85,5.1],[9,.70,.19,1.75,.2],[8,.81,.15,1.5,2.7],[7,.91,.11,1.15,4.3],[6,1,.09,1.1,5.9]];
const stars=Array.from({length:60},()=>[rnd(-.5,.5),rnd(-.5,.5),rnd(.6,2.2),rnd(0,6)]);
const bounce=Array(13).fill(0);
function burst(x,y,col){for(let i=0;i<22;i++){const a=rnd(0,6.28),s=rnd(60,240);bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.4,.9),c:col,r:rnd(1.5,4)})}}
const st=G.stage(cv,(S,dt)=>{const{c,W,H,T}=S;const cx=W/2,cy=H/2,base=Math.min(W*(W<700?.046:.03),H*.058),M=base*2.3+12,RX=Math.min(W/2-M,640),RY=Math.min(H/2-base*1.9-8,RX*.62),t=calm?0:T;
 const g=c.createRadialGradient(cx,cy,0,cx,cy,RX);g.addColorStop(0,'rgba(120,70,255,.4)');g.addColorStop(.6,'rgba(60,40,170,.14)');g.addColorStop(1,'rgba(30,20,90,0)');c.save();c.translate(cx,cy);c.scale(1,.62);c.translate(-cx,-cy);c.fillStyle=g;c.fillRect(0,cy-RX*1.2,W,RX*2.4);c.restore();
 for(const[x,y,r,p]of stars){c.globalAlpha=.4+.4*Math.sin(T*2+p);c.fillStyle='#fff';c.beginPath();c.arc(cx+x*W+mx*r*4,cy+y*H+my*r*4,r,0,7);c.fill()}c.globalAlpha=1;
 const ox=mx*8,oy=my*6;
 c.lineWidth=1.3;for(const[,f]of orbit){c.strokeStyle='rgba(150,140,255,.28)';c.beginPath();c.ellipse(cx+ox,cy+oy,RX*f,RY*f,0,0,7);c.stroke()}
 const list=[{lv:10,x:cx+ox,y:cy+oy,r:base*2.1*(1+.02*Math.sin(T*3)),z:0,sun:1}];
 for(let i=0;i<46;i++){const a=i*2.4+t*.07,f=.64+(i*7%9-4)*.006;list.push({ast:1,x:cx+ox+Math.cos(a)*RX*f,y:cy+oy+Math.sin(a)*RY*f,r:base*(.1+(i%4)*.045),z:Math.sin(a)*f,a:T+i})}
 for(const[lv,f,sp,size,ph]of orbit){const a=ph+t*sp*.55,z=Math.sin(a),p={lv,x:cx+ox+Math.cos(a)*RX*f,y:cy+oy+z*RY*f,r:base*size*(1+z*.16),z:z*f};list.push(p);
  if(lv===5){const m=t*1.5,mz=Math.sin(m);list.push({lv:1,x:p.x+Math.cos(m)*p.r*1.75,y:p.y+mz*p.r*.65,r:p.r*.38,z:p.z+mz*.02})}}
 list.sort((a,b)=>a.z-b.z);hit=list.filter(p=>!p.ast);
 for(const p of list){if(p.ast){const im=G.img('ast');c.save();c.translate(p.x,p.y);c.rotate(p.a*.4);c.globalAlpha=.85;c.drawImage(im,-p.r,-p.r,p.r*2,p.r*2);c.restore();continue}
  if(p.sun){const sg=c.createRadialGradient(p.x,p.y,p.r*.6,p.x,p.y,p.r*2.3);sg.addColorStop(0,'rgba(255,180,40,.75)');sg.addColorStop(1,'rgba(255,120,0,0)');c.fillStyle=sg;c.beginPath();c.arc(p.x,p.y,p.r*2.3,0,7);c.fill()}
  bounce[p.lv]=Math.max(0,bounce[p.lv]-dt*2);const b=Math.sin(bounce[p.lv]*14)*bounce[p.lv]*.22;planet(c,p.lv,p.x,p.y-bounce[p.lv]*18,p.r,Math.sin(T*1.1+p.lv)*.07,1+b,1-b)}
 c.globalCompositeOperation='lighter';bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.93;b.vy*=.93;c.globalAlpha=Math.min(1,b.l*2);c.fillStyle=b.c;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill()}
 for(let i=0;i<7;i++){const k=(T*.45+i/7)%1,a=i*2.4,R=Math.min(RX,RY*1.6);c.globalAlpha=Math.sin(k*3.14);c.fillStyle='#ffe9a0';const x=cx+Math.cos(a)*R*(.45+i*.06),y=cy+Math.sin(a)*R*.55,s=3+6*Math.sin(k*3.14);c.beginPath();c.moveTo(x,y-s*2);c.quadraticCurveTo(x,y,x+s*2,y);c.quadraticCurveTo(x,y,x,y+s*2);c.quadraticCurveTo(x,y,x-s*2,y);c.quadraticCurveTo(x,y,x,y-s*2);c.fill()}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'});
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=(e.clientX-b.left)/b.width-.5;my=(e.clientY-b.top)/b.height-.5});
cv.addEventListener('pointerleave',()=>{mx=my=0});
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;for(let i=hit.length-1;i>=0;i--){const p=hit[i];if(Math.hypot(x-p.x,y-p.y)<p.r){bounce[p.lv]=1;burst(p.x,p.y,['#ffd248','#3ad6ff','#ff7ad0'][p.lv%3]);break}}});
})();
