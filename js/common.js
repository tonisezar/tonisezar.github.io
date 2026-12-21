// shared helpers for the live scenes
window.G=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, cache={};
const img=n=>cache[n]||(cache[n]=Object.assign(new Image(),{src:'img/g/'+n+'.webp'}));
// per texture [body fill, offset x, offset y] from the game's ball.gd
const M=[null,[.8755,-.0157,.0208],[.9454,0,0],[.8922,0,0],[.8413,-.0175,0],[.9456,0,0],[.8817,-.0095,.0108],[.7007,-.0175,.015],[.6616,0,-.007],[.8812,0,0],[.9318,-.0036,-.0024],[.87,0,-.0076],[.9258,0,-.0072]];
function planet(c,lv,x,y,r,a=0,sx=1,sy=1){const im=img('p'+lv);if(!im.complete||!im.naturalWidth)return;const m=M[lv],s=2*r/m[0];c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);c.drawImage(im,-s/2-m[1]*s,-s/2-m[2]*s,s,s);c.restore()}
// canvas that follows its box, animating only while on screen
function stage(cv,draw,resize){const c=cv.getContext('2d');let W=0,H=0,on=false,last=0,T=0;
 const api={c,get W(){return W},get H(){return H},get T(){return T},visible:()=>on};
 function size(){const b=cv.getBoundingClientRect(),D=Math.min(devicePixelRatio||1,2);if(!b.width)return;W=b.width;H=b.height;cv.width=W*D;cv.height=H*D;api.D=D;resize&&resize(api);frame(0)}
 function frame(dt){T+=dt;c.setTransform(api.D,0,0,api.D,0,0);c.clearRect(0,0,W,H);draw(api,dt)}
 function loop(n){if(!on)return;frame(Math.min(.034,Math.max(0,(n-last)/1000)));last=n;requestAnimationFrame(loop)}
 addEventListener('resize',size);size();
 new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(loop)}else if(!v)on=false}).observe(cv);
 return api}
return{calm,img,planet,stage,rnd:(a,b)=>a+Math.random()*(b-a),clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp:(a,b,k)=>a+(b-a)*k}})();
