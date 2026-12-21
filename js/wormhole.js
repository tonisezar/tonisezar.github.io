// Port of the game's wormhole (assets/wormhole/v3/rift.gdshader, tunnel.gdshader, scripts/gameplay/wormhole_rift.gd)
(async()=>{
const stage=document.getElementById('wstage'); if(!stage) return;
const gc=stage.querySelector('.gl'), ov=stage.querySelector('.ov'), o=ov.getContext('2d');
const gl=gc.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true});
const load=s=>new Promise((f,r)=>{const i=new Image();i.onload=()=>f(i);i.onerror=r;i.src=s});
const I={};await Promise.all(Object.entries(window.TEX).map(async([k,v])=>I[k]=await load(v)));
if(!gl){stage.classList.add('nogl');return}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={};return{p,u:n=>u[n]??=gl.getUniformLocation(p,n)}}
function tex(img,rep){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
 if(img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}

const bg=prog(`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`,
`in vec2 uv;uniform sampler2D s;out vec4 c;void main(){c=texture(s,uv);}`);
const rift=prog(`uniform vec2 ctr,res;uniform float half_;out vec2 UV;out vec2 SUV;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);UV=q;vec2 px=ctr+(q*2.-1.)*half_;SUV=px/res;gl_Position=vec4(px.x/res.x*2.-1.,1.-px.y/res.y*2.,0,1);}`,
`in vec2 UV,SUV;out vec4 COLOR;uniform sampler2D screen_tex,tunnel_tex,edge_tex;uniform vec2 res;uniform float half_;
uniform float t,seed,tilt,hole,wx,wy,zip,warp,ripple_r,ripple_a,bulge,glow,lens_on;uniform vec3 col_edge,col_spark,col_deep;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 p=(UV-.5)*2.;float qr=length(p);if(qr>1.)discard;vec2 dir=qr>.0001?p/qr:vec2(1,0);
 float cs=cos(tilt),sn=sin(tilt);vec2 s=vec2(p.x*cs+p.y*sn,-p.x*sn+p.y*cs);float sang=atan(s.y,s.x);vec2 sd=vec2(cos(sang),sin(sang));
 float rag=1.+.44*(vnoise(sd*1.5+seed)-.5)+.20*(vnoise(sd*3.4+seed*2.3+t*.30)-.5)+.05*(vnoise(sd*8.+seed*.7+t*1.5)-.5);
 float R=hole*rag,a=max(R*wx,.0005),lx=abs(s.x)/a;float zc=clamp(((1.-zip*1.3)-lx)/.3,0.,1.);
 float b=max(R*wy*mix(1.,zc,smoothstep(0.,.15,zip)),.0022);float d=length(vec2(s.x/a,s.y/b));
 float e=length(s)*(1.-1./max(d,.04))/hole,eo=max(e,0.);
 float fade=1.-smoothstep(.70,1.,qr),open_amt=clamp(wy*1.4,0.,1.);
 float pull=warp*open_amt*.56*hole*exp(-eo*2.1);pull-=bulge*.16*hole*exp(-eo*3.2);
 pull+=sin((qr-ripple_r)*36.)*exp(-pow((qr-ripple_r)*6.5,2.))*ripple_a*.030;
 float tw=warp*open_amt*.55*exp(-eo*2.6);pull*=fade*lens_on;tw*=fade*lens_on;
 float ca=cos(tw),sa=sin(tw);vec2 pr=vec2(p.x*ca-p.y*sa,p.x*sa+p.y*ca);
 vec2 to_screen=vec2(half_)/res;vec2 base=(pr-p)*to_screen,pv=dir*pull*to_screen;
 vec3 bgc=vec3(texture(screen_tex,SUV+base+pv*1.05).r,texture(screen_tex,SUV+base+pv).g,texture(screen_tex,SUV+base+pv*.95).b);
 float lw=warp*open_amt*lens_on;bgc*=1.-.42*lw*exp(-eo*6.5);float ring=exp(-pow((e-.36)/.075,2.))*lw;bgc+=bgc*ring*.35+col_edge*ring*.20;
 vec2 tuv=s/(hole*1.42)*.5*(1.-.22*bulge)+.5;vec3 inner=texture(tunnel_tex,vec2(tuv.x,1.-tuv.y)).rgb;
 float th=smoothstep(-.20,-.02,e),layer=.45+.55*vnoise(sd*13.+seed*3.1);
 inner=mix(inner,col_deep*(.5+layer),th*.82);inner*=mix(1.,.62,smoothstep(-.55,0.,e));inner+=col_edge*bulge*.25;
 float flick=.72+.56*vnoise(vec2(sang*5.+seed,t*6.5));
 vec3 strip=texture(edge_tex,vec2(sang/6.2831853*3.+seed+t*.11,clamp(.5+e*1.55,.03,.97))).rgb;
 float band=1.-smoothstep(0.,.34,abs(e)),core=exp(-abs(e)*42.),halo=exp(-abs(e)*8.5);
 vec3 add=strip*band*1.7*flick+col_edge*halo*.50+mix(col_spark,vec3(1),.55)*core*1.25*flick;add*=glow*(1.+bulge*.8);
 vec3 col=mix(inner,bgc,smoothstep(-.012,.012,e));col+=add*fade;COLOR=vec4(col,1);
}`);
const LEN=8;
const tun=prog(`layout(location=0) in vec2 g;uniform mat4 P;uniform float t,far_,rot;uniform vec3 cam;out vec2 UV;out float dep;
void main(){vec3 v;if(far_>.5){vec2 q=(g-.5)*5.;float c=cos(rot),s=sin(rot);v=vec3(c*q.x-s*q.y,s*q.x+c*q.y,-8.6);UV=vec2(g.x,1.-g.y);dep=1.;}
else{dep=g.y;float an=g.x*6.2831853,rs=mix(1.2,.5,pow(dep,.75)),bb=dep*dep*.75;
 vec3 m=vec3(sin(an)*rs+sin(dep*2.6+t*.55)*bb,(dep-.5)*8.,cos(an)*rs+cos(dep*2.1+t*.42+1.)*bb);
 v=vec3(m.x,m.z,-m.y-4.);UV=vec2(g.x,(1.-dep)*.5);}
 gl_Position=P*vec4(v-cam,1);}`,
`in vec2 UV;in float dep;out vec4 o;uniform sampler2D wall;uniform float t,flow,far_;uniform vec3 tint;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){vec3 c;if(far_>.5){c=lin(texture(wall,UV).rgb)*1.25;}else{
 vec2 uv=vec2(UV.x*3.+dep*1.6+t*.035,dep*4.-t*flow*.55);c=lin(texture(wall,uv).rgb);
 vec3 c2=lin(texture(wall,vec2(UV.x*2.-dep*.96-t*.02,dep*2.-t*flow*.9)+vec2(.37,.11)).rgb);c=c*.85+c2*c2*1.1;
 float fade=pow(max(1.-dep,0.),1.5),rings=.5+.5*sin(dep*26.-t*flow*5.);c*=.16+1.75*fade;c+=lin(tint)*pow(rings,6.)*.22*fade;c+=lin(tint)*pow(dep,3.)*.35;}
 o=vec4(pow(c,vec3(1./2.2)),1);}`);
// tunnel grid
const SEG=40,RG=28,verts=[];
for(let y=0;y<RG;y++)for(let x=0;x<SEG;x++)for(const[a,b]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])verts.push((x+a)/SEG,(y+b)/RG);
const nTube=verts.length/2;verts.push(0,0,1,0,0,1,0,1,1,0,1,1);
const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const empty=gl.createVertexArray();
const f=1/Math.tan(41*Math.PI/180),n=.05,fr=60,P=new Float32Array([f,0,0,0,0,f,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]);
const VP=320;
function mkRift(kind,col){const s=kind?'out':'in';const t=tex(null);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,VP,VP,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,VP,VP);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 return{kind,...col,fb,t,edge:tex(I['edge_'+s],1),wall:tex(I['wall_'+s],1),inner:tex(I['inner_'+s]),sheet:I['sparks_'+s],state:'off',st:0,dur:1,bulge:0,rip:-1,ripDone:false,seed:1,tilt:0,x:0,y:0,sp:[]}}
const IN=mkRift(0,{edgeC:[.616,.306,.867],spark:[0,.851,1],deep:[.10,.03,.24],tint:[.706,.42,1]});
const OUT=mkRift(1,{edgeC:[1,.62,.25],spark:[1,.824,.282],deep:[.26,.08,.01],tint:[1,.70,.278]});
const smooth=k=>k*k*(3-2*k),back=k=>1+2.70158*(k-1)**3+1.70158*(k-1)**2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k;
function open(r,d){Object.assign(r,{state:'opening',st:0,dur:d,bulge:0,rip:-1,ripDone:false,seed:Math.random()*60,tilt:Math.random()-.5})}
function close(r,d){if(r.state==='open'||r.state==='opening')Object.assign(r,{state:'closing',st:0,dur:d})}
let T=0;
function step(r,dt){ // same curves as wormhole_rift.gd _process
 if(r.state==='off')return null;r.st+=dt;r.bulge=Math.max(0,r.bulge-dt*3);if(r.rip>=0){r.rip+=dt;if(r.rip>.9)r.rip=-1}
 let wx=1,wy=1,zip=0,warp=1,glow=1,emit=false;
 if(r.state==='opening'){const k=clamp(r.st/r.dur),ks=clamp(k/.3),kw=clamp((k-.3)/.7);wx=lerp(lerp(.1,.8,1-(1-ks)**3),1,smooth(kw));wy=lerp(.032+.012*Math.sin(T*47),1,back(kw));warp=.12*ks+.88*smooth(kw);glow=clamp(k*8)*(1+.9*(1-kw));if(!r.ripDone&&k>=.3){r.ripDone=true;r.rip=0}emit=kw>.25;if(k>=1){r.state='open';r.st=0}}
 else if(r.state==='open'){wx=1+.03*Math.sin(T*3.1);wy=1+.035*Math.sin(T*2.3+1);warp=1+.06*Math.sin(T*1.9);emit=true}
 else if(r.state==='closing'){const k=clamp(r.st/r.dur);wy=lerp(1,.07,clamp(k/.6)**2);zip=clamp((k-.2)/.8);warp=1-smooth(clamp((k-.35)/.65));glow=1+1.6*smooth(clamp((k-.7)/.3));if(k>=1){r.state='ripple';r.st=0;r.rip=0}}
 else{const k=clamp(r.st/.9);zip=1;wy=.07;wx=lerp(1,.2,smooth(k));warp=0;glow=2.6*(1-k)**2;if(k>=1){r.state='off';return null}}
 return{wx,wy,zip,warp,glow,emit}}
let W=0,H=0,D=1,R=60,sc=document.createElement('canvas'),s2=sc.getContext('2d'),stars=[],sceneT=tex(null);
function size(){const b=stage.getBoundingClientRect();D=Math.min(devicePixelRatio||1,1.5);W=b.width;H=b.height;for(const c of[gc,ov,sc]){c.width=W*D;c.height=H*D}
 R=Math.min(W*.13,H*.2);const narrow=W<560;IN.x=W*(narrow?.3:.27);IN.y=H*(narrow?.3:.5);OUT.x=W*(narrow?.7:.73);OUT.y=H*(narrow?.7:.5);
 stars=Array.from({length:90},()=>[Math.random()*W,Math.random()*H,Math.random()*1.5+.3,Math.random()*6]);if(!running)frame(last)}
const names=['moon','mars','earth','jupiter'],szs=[.62,.76,.94,1.14];
const home=i=>{const a=i*1.571+.6,n=W<560;return n?[W*(.12+.2*i)+(i>1?W*.06:0),i<2?H*(.66+i*.17):H*(.1+(i-2)*.2)]:[W*.5+Math.sin(a)*W*.06,H*(.16+i*.23)]};
const pl=names.map((n,i)=>({img:n,i,x:0,y:0,s:1,a:0,in:false,hide:false}));
let seq=null,auto=false;
const ease=k=>k*k;
function play(){if(seq!==null)return;seq=0;if(IN.state!=='open')open(IN,.9)}
function sequence(dt){ // swallow → zip shut → exit tears open → spit out → close → entry reopens
 if(seq===null)return;const before=seq;seq+=dt;const at=x=>before<x&&seq>=x;
 pl.forEach((p,i)=>{const s=.55+i*.18,k=clamp((seq-s)/.9);if(seq>=s&&seq<4.2){const[hx,hy]=home(i),e=ease(k),an=e*5+i,rad=Math.sin(k*Math.PI)*R*.7;p.x=lerp(hx,IN.x,e)+Math.cos(an)*rad;p.y=lerp(hy,IN.y,e)+Math.sin(an)*rad;p.s=1-e*.92;p.a=e*8;p.in=true;p.hide=k>=1}
  const s3=4.2+i*.28,k3=clamp((seq-s3)/.8);if(seq>=4.2){p.hide=seq<s3;p.in=k3<1;const[hx,hy]=home(i),e=1-(1-k3)**3;p.x=lerp(OUT.x,hx,e);p.y=lerp(OUT.y,hy,e);p.s=Math.max(.05,back(clamp(k3*1.2)));p.a=(1-e)*-6}
  if(at(s3))OUT.bulge=1});
 if(at(2.4))close(IN,.7);if(at(3.3))open(OUT,.8);if(at(6))close(OUT,.7);if(at(6.6))open(IN,.9);
 if(seq>7.6){seq=null;pl.forEach(p=>{p.in=false;p.hide=false})}}
function drawPlanet(c,p,t){if(p.hide)return;const sz=R*szs[p.i]*p.s;let x=p.x,y=p.y;if(!p.in){[x,y]=home(p.i);y+=Math.sin(t*1.6+p.i*2)*5;p.x=x;p.y=y}c.save();c.translate(x,y);c.rotate(p.a*(p.in?1:0));c.drawImage(I[p.img],-sz/2,-sz/2,sz,sz);c.restore()}
function sparks(r,emit,dt){const rad=R*(r.kind?.95:1.75);if(emit&&r.sp.length<20&&Math.random()<dt*24){const a=Math.random()*6.283,v=10+Math.random()*35;r.sp.push({x:Math.cos(a)*rad,y:Math.sin(a)*rad,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,f:Math.random()*8|0,s:.1+Math.random()*.14,a:Math.random()*6.28})}
 const k=R/92;o.globalCompositeOperation='lighter';r.sp=r.sp.filter(p=>(p.l+=dt)<.85);
 for(const p of r.sp){const d=Math.hypot(p.x,p.y)||1,ux=p.x/d,uy=p.y/d,ra=(r.kind?230:-450)*k,ta=190*k;p.vx+=(ux*ra-uy*ta)*dt;p.vy+=(uy*ra+ux*ta)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  const q=p.l/.85;o.globalAlpha=q<.2?q*4.5:q<.7?.9-(q-.2)*.4:(1-q)*2.3;const sw=r.sheet.width/4,sh=r.sheet.height/2,ds=sw*p.s*k*1.6;o.save();o.translate(r.x+p.x,r.y+p.y);o.rotate(p.a);o.drawImage(r.sheet,(p.f%4)*sw,(p.f/4|0)*sh,sw,sh,-ds/2,-ds/2,ds,ds);o.restore()}
 o.globalAlpha=1;o.globalCompositeOperation='source-over'}
function frame(now){
 const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;T+=dt;sequence(dt);
 s2.setTransform(D,0,0,D,0,0);const g=s2.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b0a3a');g.addColorStop(.6,'#232a80');g.addColorStop(1,'#4b3aa8');s2.fillStyle=g;s2.fillRect(0,0,W,H);
 for(const[x,y,r,ph]of stars){s2.globalAlpha=.45+.35*Math.sin(T*1.5+ph);s2.fillStyle='#fff';s2.beginPath();s2.arc(x,y,r,0,7);s2.fill()}s2.globalAlpha=1;
 pl.forEach(p=>{if(!p.in)drawPlanet(s2,p,T)});
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sceneT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sc);
 const live=[IN,OUT].map(r=>[r,step(r,dt)]);
 gl.useProgram(tun.p);gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST);gl.uniformMatrix4fv(tun.u('P'),false,P);gl.uniform1i(tun.u('wall'),0);
 for(const[r,s]of live){if(!s)continue;gl.bindFramebuffer(gl.FRAMEBUFFER,r.fb);gl.viewport(0,0,VP,VP);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(tun.u('t'),T);gl.uniform1f(tun.u('flow'),r.kind?-1:1);gl.uniform3fv(tun.u('tint'),r.tint);gl.uniform3f(tun.u('cam'),Math.sin(T*.9)*.07,Math.cos(T*.7)*.07,.55);
  gl.bindTexture(gl.TEXTURE_2D,r.wall);gl.uniform1f(tun.u('far_'),0);gl.drawArrays(gl.TRIANGLES,0,nTube);
  gl.bindTexture(gl.TEXTURE_2D,r.inner);gl.uniform1f(tun.u('far_'),1);gl.uniform1f(tun.u('rot'),T*(r.kind?-.25:.25));gl.drawArrays(gl.TRIANGLES,nTube,6)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gc.width,gc.height);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(empty);
 gl.useProgram(bg.p);gl.bindTexture(gl.TEXTURE_2D,sceneT);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.useProgram(rift.p);const u=rift.u;gl.uniform1i(u('screen_tex'),0);gl.uniform1i(u('tunnel_tex'),1);gl.uniform1i(u('edge_tex'),2);gl.uniform2f(u('res'),W,H);
 for(const[r,s]of live){if(!s)continue;const half=R/.34;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,r.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,r.edge);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sceneT);
  gl.uniform2f(u('ctr'),r.x,r.y);gl.uniform1f(u('half_'),half);
  const v={t:T,seed:r.seed,tilt:r.tilt,hole:.34,wx:s.wx,wy:s.wy,zip:s.zip,warp:s.warp,glow:s.glow,bulge:r.bulge,lens_on:r.kind?.45:1,ripple_r:r.rip>=0?.1+.85*r.rip/.9:0,ripple_a:r.rip>=0?(1-r.rip/.9)**1.5:0};
  for(const k in v)gl.uniform1f(u(k),v[k]);gl.uniform3fv(u('col_edge'),r.edgeC);gl.uniform3fv(u('col_spark'),r.spark);gl.uniform3fv(u('col_deep'),r.deep);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 o.setTransform(D,0,0,D,0,0);o.clearRect(0,0,W,H);pl.forEach(p=>{if(p.in)drawPlanet(o,p,T)});
 for(const[r,s]of live)sparks(r,s&&s.emit,dt)}
let last=performance.now(),running=false;
function loop(now){if(!running)return;frame(now);requestAnimationFrame(loop)}
size();addEventListener('resize',size);
new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!running){running=true;last=performance.now();if(IN.state==='off'&&OUT.state==='off')open(IN,1.2);requestAnimationFrame(loop);
 if(!auto&&!calm){auto=true;setTimeout(play,1800)}}else if(!v)running=false},{threshold:.25}).observe(stage);
stage.addEventListener('click',play);
})();
