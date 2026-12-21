// Animated level map drawn with the game's journey art
(()=>{
const cv=document.getElementById('map');if(!cv)return;const{img,calm,clamp}=G;
['node_current','node_done','node_locked','node_open','star_on','star_off','banner','gal_01','gal_03','gal_06','rocket'].forEach(img);
const N=240,GAP=96,themes=[['#141a5c','#3b2f8f'],['#3a1248','#7a2f62'],['#0b3550','#146a72'],['#2a1250','#5b2fb0']];
let cur=1,pos=1,scroll=1,hold=0,target=2,drag=null,manual=0,pop=1,bits=[];
const stars=n=>n%7===3?1:n%3===0?2:3;
const X=(n,W)=>W/2+Math.sin(n*.78)*Math.min(W*.32,220);
const G2=()=>{};
const S=G.stage(cv,(S,dt)=>{const{c,W,H,T}=S;
 if(!calm){if(pos<target){const step=dt*(target-pos>2?Math.max(2,(target-pos)*2):1.4);pos=Math.min(target,pos+step);if(pos===target){cur=target;pop=0;hold=.9;burst=true;for(let i=0;i<26;i++){const a=Math.random()*6.28,s=60+Math.random()*180;bits.push({n:cur,x:0,y:0,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.5+Math.random()*.6})}}}
  else if((hold-=dt)<=0)target=cur>=N?1:cur+1,target===1&&(pos=cur=1,target=2)}
 pop+=dt;manual-=dt;if(manual<=0&&drag===null)scroll+=(pos-scroll)*Math.min(1,dt*3);
 const sector=Math.floor((clamp(scroll,1,N)-1)/10),th=themes[sector%4],g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,th[0]);g.addColorStop(1,th[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<60;i++){c.globalAlpha=.3+.35*Math.sin(T*1.5+i);c.fillStyle='#fff';c.beginPath();c.arc((i*137.5)%W,((i*89+scroll*(14+i%5*6))%H+H)%H,.6+i%3*.6,0,7);c.fill()}c.globalAlpha=1;
 const Y=n=>H*.6-(n-scroll)*GAP,from=Math.max(1,Math.floor(scroll-4)),to=Math.min(N,Math.ceil(scroll+8));
 // sector art and banners
 for(let n=from;n<=to;n++)if((n-1)%10===0){const s=(n-1)/10,a=img(['gal_01','gal_03','gal_06'][s%3]),y=Y(n)+GAP*.62,w=Math.min(W-24,520);if(a.naturalWidth){c.globalAlpha=.55;c.drawImage(a,(W-w)/2,y-w*.143,w,w*.286);c.globalAlpha=1}const b=img('banner'),bw=Math.min(W-40,300);if(b.naturalWidth)c.drawImage(b,W/2-bw/2,y-bw*.104,bw,bw*.208);c.fillStyle='#fff';c.font='800 17px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText((document.documentElement.lang==='tr'?'Sektör ':'Sector ')+(s+1),W/2,y)}
 c.setLineDash([2,12]);c.lineCap='round';c.lineWidth=5;c.strokeStyle='rgba(255,224,130,.8)';c.lineDashOffset=-T*24;c.beginPath();for(let n=from;n<=to;n+=.2){const x=X(n,W),y=Y(n);n===from?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.setLineDash([]);
 for(let n=from;n<=to;n++){const x=X(n,W),y=Y(n),done=n<cur,now=n===cur,nm=done?'node_done':now?'node_current':n<=cur+2?'node_open':'node_locked',sz=(now?86:68)*(now?1+.05*Math.sin(T*4):1);
  if(now){const gl=c.createRadialGradient(x,y,10,x,y,70);gl.addColorStop(0,'rgba(60,230,255,.65)');gl.addColorStop(1,'rgba(60,230,255,0)');c.fillStyle=gl;c.fillRect(x-70,y-70,140,140)}
  c.drawImage(img(nm),x-sz/2,y-sz/2,sz,sz);
  if(nm!=='node_locked'){c.font='900 20px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#1b1450';c.strokeText(n,x,y);c.fillStyle='#fff';c.fillText(n,x,y)}
  if(done||now)for(let i=0;i<3;i++){const has=i<stars(n),k=now?clamp((pop-i*.18)*4):1,s=26*(has&&now&&k<1?k*1.6:1);c.drawImage(img(has&&k>0?'star_on':'star_off'),x+(i-1)*24-s/2,y+36+(i===1?5:0)-s/2,s,s)}}
 // rocket hops along the path
 const rp=pos<cur?cur:pos,rx=X(rp,W)+44,ry=Y(rp)-22-Math.sin((rp%1)*3.14)*26+Math.sin(T*3)*4,ro=img('rocket');if(ro.naturalWidth)c.drawImage(ro,rx-30,ry-42,60,60*ro.naturalHeight/ro.naturalWidth);
 c.globalCompositeOperation='lighter';bits=bits.filter(p=>(p.l-=dt)>0);for(const p of bits){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.94;p.vy*=.94;c.globalAlpha=Math.min(1,p.l*2);c.fillStyle='#ffe27a';c.beginPath();c.arc(X(p.n,W)+p.x,Y(p.n)+p.y,3,0,7);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
 c.fillStyle='rgba(10,6,40,.6)';c.fillRect(0,0,W,40);c.fillStyle='#ffd248';c.font='800 16px system-ui,sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillText((document.documentElement.lang==='tr'?'Bölüm ':'Level ')+cur+' / '+N,14,21)});
let burst=false,moved=0;
// drag sideways or up/down with a mouse; touch keeps page scrolling, so only taps there
cv.addEventListener('pointerdown',e=>{moved=0;if(e.pointerType==='mouse')drag=[e.clientY,scroll]});
addEventListener('pointermove',e=>{if(drag){const d=e.clientY-drag[0];moved=Math.max(moved,Math.abs(d));scroll=clamp(drag[1]+d/GAP,1,N);manual=2}});
addEventListener('pointerup',()=>drag=null);
cv.addEventListener('click',e=>{if(moved>6)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;for(let n=1;n<=N;n++){const ny=S.H*.6-(n-scroll)*GAP;if(Math.hypot(x-X(n,S.W),y-ny)<42){if(n>cur){target=n;hold=0}else{cur=target=pos=n;pop=0;hold=1.2}manual=0;break}}});
})();
