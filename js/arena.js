// Playable demo: merging plus the four powers. Effects follow the game's scripts
// (merge_glow.gd, fx_power.gd, black_hole_effect.gd, black_hole_art.gd, black_hole_disk.gdshader).
(()=>{
const cv=document.getElementById('arena');if(!cv)return;const{planet,img,rnd,clamp,lerp,calm}=G;
const RAD=[0,52,68,86,104,124,138,160,186,208,248,300,360];
const COL=[0,[235,235,255],[169,169,169],[220,20,60],[255,215,0],[30,144,255],[70,90,230],[0,255,255],[245,222,179],[190,120,60],[255,165,0],[220,60,40],[0,255,255]];
let balls=[],fx=[],bits=[],texts=[],k=.5,shakeT=0,rain=null,quake=null,scan=null,beam=null,bh=null,aim=.5,idle=9,dropT=0,combo=0,comboT=0,next=2,score=0;
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${clamp(a)})`, mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const mk=(lv,x,y,o={})=>({lv,x,y,vx:0,vy:0,r:RAD[lv]*k*.92,a:0,s:0,dead:false,age:0,...o});
function spawn(lv,x,y){balls.push(mk(lv,x,y))}
const roll=()=>{const p=Math.random();return p<.34?1:p<.62?2:p<.83?3:p<.95?4:5};
function seed(){balls=[];const W=S.W,H=S.H;[5,3,4,2,6,1,3,2,1,4].forEach((lv,i)=>spawn(lv,W*(.12+.19*(i%5)),H-40-(i>4?H*.2:0)))}
function glow(x,y,lv){const col=mix(COL[lv],[255,255,255],.45);fx.push({x,y,col,rad:Math.max(46+lv*13,RAD[lv]*1.05)*k,rays:8+Math.min(combo,4)*2,life:.38+Math.min(.25,lv*.02),t:0,rot:rnd(0,6.28)});
 for(let i=0;i<10+lv*2;i++){const a=rnd(0,6.28),s=rnd(80,330)*k*1.6;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.8),col,r:rnd(1.5,4)})}}
function merge(a,b){a.dead=b.dead=true;const lv=a.lv+1,x=(a.x+b.x)/2,y=(a.y+b.y)/2;combo=comboT>0?combo+1:1;comboT=1.1;
 const n=mk(lv,x,y,{vy:-90*k,s:1});balls.push(n);glow(x,y,lv);const pts=[0,0,4,8,15,25,40,60,90,140,220,350,600][lv];score+=pts*combo;texts.push({x,y,t:0,s:'+'+pts*combo,size:18,col:'#ffd248'});
 if(combo>1)texts.push({x:S.W/2,y:S.H*.24,t:0,s:'COMBO x'+combo+(combo>3?' 🔥':'!'),size:26+combo*2,col:'#7ff3ff'});if(lv>=8)shakeT=.35}
function physics(dt){const W=S.W,H=S.H-6,g=1500*Math.max(.6,k*1.6);
 for(const b of balls){if(b.held)continue;b.age+=dt;b.vy+=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt/Math.max(20,b.r)*.6;b.a*=.995;b.s=Math.max(0,b.s-dt*2.5)}
 for(let it=0;it<5;it++){
  for(let i=0;i<balls.length;i++){const a=balls[i];if(a.dead||a.held)continue;for(let j=i+1;j<balls.length;j++){const b=balls[j];if(b.dead||b.held)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,o=a.r+b.r-d;if(o<=-1)continue;
     if(a.lv===b.lv&&a.lv<12&&a.age>.08&&b.age>.08){merge(a,b);break}if(o<=0)continue;
     const nx=dx/d,ny=dy/d,ma=a.r*a.r,mb=b.r*b.r,pa=mb/(ma+mb),pb=ma/(ma+mb);a.x-=nx*o*pa*.8;a.y-=ny*o*pa*.8;b.x+=nx*o*pb*.8;b.y+=ny*o*pb*.8;
     const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const im=rv*1.08;a.vx+=nx*im*pa;a.vy+=ny*im*pa;b.vx-=nx*im*pb;b.vy-=ny*im*pb}}}
  for(const b of balls){if(b.held)continue;if(b.y<b.r&&b.vy<0){b.y=b.r;b.vy*=-.2}if(b.x<b.r+4){b.x=b.r+4;b.vx=Math.abs(b.vx)*.25}if(b.x>W-b.r-4){b.x=W-b.r-4;b.vx=-Math.abs(b.vx)*.25}if(b.y>H-b.r){b.y=H-b.r;if(b.vy>60&&it===0)b.s=Math.min(.5,b.vy/1400);b.vy=-Math.abs(b.vy)*.12;b.vx*=.93}}}
 balls=balls.filter(b=>!b.dead);
 // keep the demo alive: pop the pile when it gets too tall
 if(!bh&&!rain&&(balls.length>60||balls.some(b=>b.age>2.5&&b.y-b.r<S.H*.14&&Math.abs(b.vy)<30))){balls.sort((a,b)=>a.y-b.y).splice(0,Math.ceil(balls.length*.6)).forEach(b=>glow(b.x,b.y,b.lv))}}
// ---- black hole ----
const CR=[255,56,28],CO=[255,99,51],AM=[255,184,94],SP=[255,237,209];
const disk=(()=>{const c=document.createElement('canvas');c.width=640;c.height=390;const gl=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return null;
const fs=`precision highp float;uniform float time,flare;
vec4 over(vec4 b,vec3 l,float o){float a=clamp(o,0.,1.);return vec4(l*a,a)+b*(1.-a);}float rim(float d,float w){return exp(-abs(d)/w);}
vec4 eyes(vec4 color,vec2 p){float blink=smoothstep(.035,.15,abs(mod(time+.23,2.75)-1.375)),open=mix(.10,1.,blink);vec2 eye=vec2(p.x-(p.x<0.?-17.:17.),p.y+7.);float ct=length(eye/vec2(8.4,11.5*open)),mask=1.-smoothstep(.92,1.07,ct);
 vec3 glass=mix(vec3(.15,.028,.068),vec3(1,.47,.40),smoothstep(-1.,10.,eye.y));color=over(color,vec3(1,.69,.57),mask);color=over(color,glass,(1.-smoothstep(.73,.91,ct))*blink);
 float g=1.-smoothstep(2.,2.8,length(eye-vec2(-1.9,-3.7))),g2=1.-smoothstep(.85,1.5,length(eye-vec2(2.5,.7)));color=over(color,vec3(1,.97,.89),max(g,g2*.74)*mask*blink);
 float bl=length(vec2((abs(p.x)-27.)/8.,(p.y-9.)/3.5));return over(color,vec3(1,.17,.25),(1.-smoothstep(.1,1.25,bl))*(.29+.31*flare));}
void main(){vec2 p=(vec2(gl_FragCoord.x,390.-gl_FragCoord.y)/vec2(640,390)-.5)*vec2(640,390);float r=length(p),el=length(p/vec2(250,70)),th=atan(p.y/70.,p.x/250.),orb=th+time*2.7;
 float billow=sin(th*9.+time*1.8)+.38*sin(th*19.-time*3.1),rad=el+.013*billow;float strands=pow(.5+.5*sin(rad*149.+2.4*sin(orb*4.)+sin(orb*13.)),4.),knots=.48+.52*pow(.5+.5*sin(orb*5.+el*13.),2.);
 float band=smoothstep(.46,.59,el)*(1.-smoothstep(.84,1.05,el)),ap=mix(1.,.63,smoothstep(-180.,200.,p.x)),heat=clamp(strands*knots*ap*(1.+flare*.45),0.,1.);
 vec3 pl=mix(vec3(.70,.065,.09),vec3(1,.49,.21),heat);pl=mix(pl,vec3(1,.91,.73),smoothstep(.69,1.,heat));float da=band*(.48+heat*.60),front=smoothstep(-4.,6.,p.y);
 float halo=(1.-smoothstep(18.,250.,length(p/vec2(1,.59))))*.30;vec4 c=over(vec4(0),vec3(.41,.018,.04),halo);
 float sh=(1.-smoothstep(.76,1.12,el))*smoothstep(.29,.60,el);c=over(c,vec3(.16,.008,.017),sh*.68);float vap=rim(rad-.99,.056)*(.38+.62*knots);c=over(c,vec3(.92,.09,.10),vap*(.23+.21*flare));c=over(c,vec3(.88,.06,.06),band*.13);c=over(c,pl,da*(1.-front)*.88);
 float ed=r-55.,up=1.-smoothstep(-31.,8.,p.y);c=over(c,vec3(.91,.14,.07),rim(ed,7.)*(.53+flare*.30));c=over(c,vec3(.012,.003,.009),1.-smoothstep(-1.,1.,ed));c=over(c,mix(vec3(1,.28,.13),vec3(1,.89,.70),up),rim(ed-.9,1.45)*(.72+up*.24+flare*.20));
 float lens=length(vec2(p.x,p.y*.85))-59.;c=over(c,vec3(1,.25,.11),rim(lens,1.3)*up*.62);c=over(c,pl,da*front);if(r<40.)c=eyes(c,p);gl_FragColor=c;}`;
const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const ut=gl.getUniformLocation(p,'time'),uf=gl.getUniformLocation(p,'flare');return{c,draw(t,f){gl.uniform1f(ut,t);gl.uniform1f(uf,f);gl.drawArrays(gl.TRIANGLES,0,3)}}})();
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
function blackHole(){bh={t:0,x:S.W/2,y:S.H*.56,flare:.7,close:-1,orb:null,lens:[],lc:0};
 for(let i=0;i<5;i++)balls.push(mk(0+1,rnd(40,S.W-40),rnd(S.H*.3,S.H*.6),{ast:true,r:34*k}))}
const line=(c,x1,y1,x2,y2,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const ring=(c,r,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()};
function flare(c,a){line(c,-150,0,150,0,rgba(CR,a*.2),10);line(c,-91,0,91,0,rgba(AM,a*.68),2);dot(c,0,0,26,rgba(CR,a*.26));dot(c,0,0,9,rgba(AM,a*.64));dot(c,0,0,3.7,rgba(SP,a))}
function burstFx(c,spread,a,inw){for(let i=0;i<140;i+=1){const an=i*2.39996+spread*.7,reach=260+i%7*33,dx=Math.cos(an),dy=Math.sin(an)*.78,d=lerp(24,reach,spread),px=dx*d,py=dy*d,tl=(26+i%4*12)*spread*(inw?1:-1);line(c,px+dx*tl,py+dy*tl,px,py,rgba(i%3?CR:AM,a*.86),2.5);dot(c,px,py,2.6,rgba(AM,a))}}
function bhUpdate(dt){const b=bh;b.t+=dt;b.flare=Math.max(0,b.flare-dt*3.6);
 const ap0=clamp((b.t-.12)/.49);b.ap=ap0<1?1+2.70158*(ap0-1)**3+1.70158*(ap0-1)**2:1;
 if(b.t>=.61&&!b.orb){b.flare=1;const ax=Math.min(b.x,S.W-b.x),ay=Math.min(b.y,S.H-b.y);b.ax=ax;b.ay=ay;b.orb=balls.filter(o=>o.ast||o.lv<=5).map(o=>{o.held=true;const ox=(o.x-b.x)/ax,oy=(o.y-b.y)/ay,r=Math.hypot(ox,oy);return{o,r,an:Math.atan2(oy,ox),dur:lerp(2.15,3.5,clamp(r/1.35)),r0:o.r}})}
 if(b.orb&&b.close<0){const tm=b.t-.61;for(const q of b.orb){if(q.o.dead)continue;const pr=clamp(tm/q.dur),co=Math.pow(pr,1.16),ts=1-1/Math.max(q.r,1),turn=clamp((co-ts)/(1-ts)),an=q.an+6.283*.85*Math.pow(turn,1.2),rad=q.r*(1-co),o=q.o;o.x=b.x+Math.cos(an)*b.ax*rad;o.y=b.y+Math.sin(an)*b.ay*rad;const st=1+.16*smooth(.3,1,co);o.r=q.r0*lerp(1,.18,smooth(.28,1,pr));o.st=st;o.dir=an+Math.PI;o.al=1-smooth(.75,1,pr);if(pr>=1){o.dead=true;b.flare=1;score+=5}}
  if(tm>=4){b.close=0;shakeT=.44}}
 if(b.close>=0){b.close+=dt;b.ap=b.close<.14?1:1-Math.pow(clamp((b.close-.14)/.36),2);b.flare=1;if(b.close>.5+.69){balls.forEach(o=>{o.held=false;o.st=0;o.al=1});bh=null;return}}
 b.lc+=dt;if(b.ap>.3&&b.close<0&&b.lc>.85){b.lc=0;b.lens.push(0)}b.lens=b.lens.map(v=>v+dt/1.4).filter(v=>v<1)}
function bhDim(c){const b=bh;let a=b.t<.61?.49*clamp(b.t/.18):.49*clamp(1-(b.t-.61)/.78);if(b.close>=0)a=.38*clamp(1-(b.close-.5)/.69);c.fillStyle=`rgba(4,0,10,${a})`;c.fillRect(-20,-20,S.W+40,S.H+40)}
function bhDraw(c){const b=bh,gk=Math.min(k,S.W/720);c.save();c.translate(b.x,b.y);c.scale(gk,gk);c.lineCap='round';const ap=Math.max(0,b.ap||0),age=b.t;
 if(disk&&b.t>.45&&ap>0){disk.draw(age,b.flare);const sy=ap*lerp(.12,1,smooth(.05,.83,ap));c.drawImage(disk.c,-320*1.3*ap,-195*1.3*sy,640*1.3*ap,390*1.3*sy)}
 c.globalCompositeOperation='lighter';
 if(ap>.01){if(b.close<0){c.save();c.scale(ap,ap*.7);for(let i=0;i<4;i++){const ph=(age*.92+i/4)%1;ring(c,lerp(335,65,ph),rgba(CR,Math.sin(3.14*ph)*.19),1.8)}c.restore()}
  c.save();c.scale(ap,ap);const pt=(an,ph)=>{const r=lerp(345,62,ph);return[Math.cos(an)*r,Math.sin(an)*r*.59]};
  for(let i=0;i<144;i++){const ph=((i*.618+age*(.52+.055*(i%5)))%1+1)%1,an=6.283*i/144+ph*3.7+age*1.1,p=pt(an,ph),tr=.22+.055*(i%4),t=pt(an-tr,ph-tr*.24),s=pt(an-tr*.48,ph-tr*.115),br=Math.pow(Math.max(0,Math.sin(3.14*ph)),.75)*lerp(.66,1,.5+.5*Math.sin(age*(8+i%6)+i*2.4)),hot=i%4===0,col=hot?AM:CO;
   line(c,t[0],t[1],s[0],s[1],rgba(CR,br*.56),1.5);line(c,s[0],s[1],p[0],p[1],rgba(col,br*.86),hot?2.5:1.8);dot(c,p[0],p[1],hot?2.8:1.7,rgba(col,br));if(hot)dot(c,p[0],p[1],6,rgba(CR,br*.23))}c.restore()}
 c.save();c.scale(1,.62);for(const t of b.lens){const r=lerp(70,520,1-Math.pow(1-t,1/.6)),a=(1-t)*.21;ring(c,r,rgba(AM,a),2+6*(1-t));ring(c,r,`rgba(255,255,255,${a*.8})`,1.2)}c.restore();
 if(b.t<.61){const pr=b.t/.61,cv2=pr*pr;burstFx(c,1-cv2,Math.sin(3.14*pr),true);c.save();c.scale(1,.63);ring(c,lerp(460,49,cv2),rgba(CR,Math.sin(3.14*pr)*.53),3);c.restore();flare(c,Math.sin(3.14*clamp((pr-.13)/.65)))}
 if(b.close>=0&&ap>0)flare(c,Math.sin(3.14*(1-ap))*.85);
 const sh=b.close>=0?clamp((b.close-.5)/.69):0;if(sh>0){const sp=1-Math.pow(1-sh,2.4),r=lerp(26,600,sp),f=(1-sh)**2;c.save();c.scale(1,.63);ring(c,r,rgba(CR,f*.56),20*f+2);ring(c,r,rgba(SP,f*.94),3.1);if(sh>.12){const e=(sh-.12)/.88;ring(c,lerp(18,504,1-Math.pow(1-e,2.2)),rgba(CO,(1-e)*f),4.5)}c.restore();burstFx(c,sp,f,false);flare(c,1-smooth(.05,.39,sh))}
 c.restore()}
// ---- other powers ----
function doShake(){quake={t:0};shakeT=2}
function doRain(){rain={t:0,n:0}}
function doBeam(){if(beam)return;scan={t:0}}
function beamPick(){const by={};for(const b of balls){(by[b.lv]=by[b.lv]||[]).push(b)}let pair=Object.entries(by).filter(([l,a])=>a.length>1&&l<12).sort((a,b)=>b[0]-a[0])[0];
 if(pair)pair=pair[1].slice(0,2);else{const a=mk(3,S.W*.2,S.H*.4),b=mk(3,S.W*.8,S.H*.4);balls.push(a,b);pair=[a,b]}const[a,b]=pair;a.held=b.held=true;beam={a,b,t:0,ax:a.x,ay:a.y,bx:b.x,by:b.y}}
function powers(dt){
 if(quake){quake.t+=dt;if(quake.t<1.7){if(Math.random()<dt*9)for(const b of balls){b.vx+=rnd(-380,380)*k;if(b.y>S.H*.45&&b.vy>-200)b.vy-=rnd(60,300)*k}}else quake=null}
 if(rain){rain.t+=dt;if(rain.t>.35&&rain.n<26&&rain.t>.35+rain.n*.09){rain.n++;const lv=1+(Math.random()*3|0);balls.push(mk(lv,S.W*.5+rnd(-.38,.38)*S.W,S.H*.1,{vy:250*k,age:0}))}if(rain.t>3.4)rain=null}
 if(scan){scan.t+=dt;if(scan.t>.75&&!scan.done){scan.done=true;beamPick()}if(scan.t>1)scan=null}
 if(beam){const m=beam;m.t+=dt;const e=Math.pow(clamp((m.t-.35)/.6),2.2),x=(m.ax+m.bx)/2,y=Math.min(m.ay,m.by)-30*k;m.a.x=lerp(m.ax,x,e);m.a.y=lerp(m.ay,y,e);m.b.x=lerp(m.bx,x,e);m.b.y=lerp(m.by,y,e);if(m.t>=.95){m.a.held=m.b.held=false;merge(m.a,m.b);beam=null}}
 if(bh)bhUpdate(dt)}
function powerDraw(c){const W=S.W,H=S.H;c.save();c.globalCompositeOperation='lighter';
 if(quake){const o=Math.min(1,quake.t*4,(1.7-quake.t)*3),pu=.5+.5*Math.sin(quake.t*14);c.fillStyle=rgba([255,170,80],(.25+.35*pu)*o);c.fillRect(0,H-22,W,22);c.fillStyle=rgba([255,230,180],(.5+.4*pu)*o);c.fillRect(0,H-9,W,7);
  for(let i=0;i<60;i++){const l=(quake.t*.6+i*.37)%1;dot(c,(i*97.7)%W+Math.sin(quake.t*3+i)*12,H-l*(150+i%9*40),(2+i%4)*(1-l*.5),rgba([255,190,115],.55*(1-l)*o))}}
 if(rain){const o=Math.min(1,rain.t*3,(3.4-rain.t)*3),rx=W*.42*o,ry=26*o;for(let i=0;i<4;i++){const q=1+i*.18;c.strokeStyle=rgba([150,110,255],(.55-i*.12)*o);c.lineWidth=6-i;c.beginPath();c.ellipse(W/2,H*.09,rx*q,ry*q,0,0,7);c.stroke()}
  for(let i=0;i<40;i++){const a=i*2.4+rain.t*1.8,q=.6+(i%9)/20;dot(c,W/2+Math.cos(a)*rx*q,H*.09+Math.sin(a)*ry*q,1.5+i%3,`rgba(255,255,255,${.7*o})`)}}
 if(scan){const y=clamp(scan.t/.7)*H,a=1-clamp((scan.t-.7)/.3),col=[110,255,225];c.fillStyle=rgba(col,.12*a);c.fillRect(0,y-60,W,60);c.fillStyle=rgba(col,.45*a);c.fillRect(0,y-14,W,14);c.fillStyle=`rgba(255,255,255,${.9*a})`;c.fillRect(0,y-3,W,4)}
 if(beam){const{a,b}=beam;for(const[w,col]of[[18,'rgba(60,255,210,.18)'],[7,'rgba(150,255,235,.7)'],[2,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;c.quadraticCurveTo(mx+rnd(-9,9),my+rnd(-24,24),b.x,b.y);c.stroke()}for(const q of[a,b]){c.strokeStyle='rgba(120,255,225,.9)';c.lineWidth=3;c.setLineDash([10,8]);c.lineDashOffset=-beam.t*60;c.beginPath();c.arc(q.x,q.y,q.r+7,0,7);c.stroke();c.setLineDash([])}}
 c.restore()}
const stars=Array.from({length:70},()=>[Math.random(),Math.random(),rnd(.4,1.8),rnd(0,6)]);
let seeded=false,S;
S=G.stage(cv,(api,dt)=>{S=api;const{c,W,H,T}=S;if(!seeded&&W){seeded=true;seed()}
 idle+=dt;comboT-=dt;dropT+=dt;shakeT=Math.max(0,shakeT-dt);
 if(dt){powers(dt);physics(dt/2);physics(dt/2)}
 if(!calm&&idle>3&&dropT>.95&&!bh&&!rain&&!beam){dropT=0;const top=balls.filter(b=>b.lv<=5).sort((a,b)=>a.y-b.y)[0],match=top&&Math.random()<.6,lv=match?top.lv:next;aim=clamp((match?top.x:rnd(.1,.9)*W)/W,.08,.92);drop(lv)}
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b0a3a');g.addColorStop(.65,'#242b86');g.addColorStop(1,'#5a3fb4');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(const[x,y,r,p]of stars){c.globalAlpha=.4+.35*Math.sin(T*1.7+p);dot(c,x*W,y*H,r,'#fff')}c.globalAlpha=1;
 c.save();if(shakeT>0&&!calm){const a=Math.min(1,shakeT)*7;c.translate(rnd(-a,a),rnd(-a,a))}
 c.setLineDash([8,8]);line(c,8,H*.14,W-8,H*.14,'rgba(255,110,150,.55)',2);c.setLineDash([]);
 if(!bh){c.globalAlpha=.9;planet(c,next,aim*W,H*.075,Math.min(RAD[next]*k*.92,H*.055));c.globalAlpha=1;c.setLineDash([3,9]);line(c,aim*W,H*.14,aim*W,H-8,'rgba(255,255,255,.22)',2);c.setLineDash([])}
 if(bh){bhDim(c);bhDraw(c)}
 for(const b of balls){c.globalAlpha=b.al??1;const sq=b.s*.3+(b.age<.25&&b.lv>1?Math.sin(b.age*25)*.1:0);
  if(b.ast){const s=b.r*2.3;c.save();c.translate(b.x,b.y);c.rotate(b.a+T);c.drawImage(img('ast'),-s/2,-s/2,s,s);c.restore()}
  else if(b.st)planet(c,b.lv,b.x,b.y,b.r,b.dir,b.st,1/Math.sqrt(b.st));else planet(c,b.lv,b.x,b.y+b.r*sq*.5,b.r,b.a,1+sq,1-sq)}c.globalAlpha=1;
 powerDraw(c);
 c.globalCompositeOperation='lighter';c.lineCap='round';
 fx=fx.filter(f=>(f.t+=dt)<f.life);for(const f of fx){const q=f.t/f.life,e=1-(1-q)**3,a=1-q,r=f.rad;dot(c,f.x,f.y,r*(.55-.35*q),rgba(f.col,.3*a*a));c.save();c.translate(f.x,f.y);const rr=r*(.35+1.05*e);ring(c,rr,rgba(f.col,.85*a),Math.max(2,r*.1*a));ring(c,rr*.82,`rgba(255,255,255,${.35*a})`,Math.max(1.5,r*.04*a));
  for(let i=0;i<f.rays;i++){const an=f.rot+6.283*i/f.rays,dx=Math.cos(an),dy=Math.sin(an),p0=r*(.45+.75*e),p1=r*(.75+1.15*e);line(c,dx*p0,dy*p0,dx*p1,dy*p1,`rgba(255,255,255,${.8*a})`,Math.max(2,r*.06*a))}c.restore()}
 bits=bits.filter(p=>(p.l-=dt)>0);for(const p of bits){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.94;p.vy=p.vy*.94+260*dt;dot(c,p.x,p.y,p.r,rgba(p.col,p.l*1.8))}
 c.globalCompositeOperation='source-over';c.textAlign='center';c.textBaseline='middle';
 texts=texts.filter(t=>(t.t+=dt)<1);for(const t of texts){c.globalAlpha=Math.min(1,(1-t.t)*2);c.font=`900 ${t.size*(1+Math.max(0,.25-t.t)*2)}px system-ui,sans-serif`;c.lineWidth=5;c.strokeStyle='#1a0f4a';c.strokeText(t.s,t.x,t.y-t.t*40);c.fillStyle=t.col;c.fillText(t.s,t.x,t.y-t.t*40)}c.globalAlpha=1;
 c.restore();c.textAlign='left';c.font='800 18px system-ui,sans-serif';c.fillStyle='#ffd248';c.fillText('★ '+score,14,22)},
 S2=>{const nk=S2.W/1000;if(balls.length){const f=nk/k;balls.forEach(b=>{b.x*=f;b.r*=f})}k=nk});
function drop(lv=next){const x=clamp(aim*S.W,RAD[lv]*k+6,S.W-RAD[lv]*k-6);balls.push(mk(lv,x,S.H*.09,{vy:120}));next=roll()}
let lastDrop=0;
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();aim=clamp((e.clientX-b.left)/b.width,.04,.96);idle=0});
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect();aim=clamp((e.clientX-b.left)/b.width,.04,.96);idle=0;if(performance.now()-lastDrop>250&&!bh){lastDrop=performance.now();drop()}});
const act={shake:doShake,rain:doRain,beam:doBeam,hole:blackHole};
document.querySelectorAll('[data-power]').forEach(btn=>btn.addEventListener('click',()=>{if(bh||rain||quake||scan||beam)return;idle=-3;act[btn.dataset.power]()}));
})();
