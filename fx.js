// Weather and light for the browser build. A WebGL layer sits exactly over the game
// canvas, takes each finished frame as a texture and redraws it with colour grading for
// the habitat and the player's local time of day, a soft bloom, a vignette, and weather
// drawn procedurally in the shader (no particle lists). It only runs outdoors, in rooms
// (light grading) and in battles; menus are left untouched. If WebGL is missing it
// simply stays off.
'use strict';
window.AsterraFX=(function(){
const VS=`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D T;uniform vec2 R;uniform float t,amt,wx,soft,night,dusk,dawn,flash,wind,bloomK,vig;
uniform vec4 W1;// rain, snow, petals, embers
uniform vec4 W2;// fireflies, dust motes, mist, sun rays
uniform vec4 W3;// aurora, star glitter, heat shimmer, darkness (caves)
uniform vec3 tint;
varying vec2 v;
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
// One layer of drifting round particles: density 0..1, size in cell units.
float dots(vec2 uv,float sc,vec2 vel,float size,float dens,float sway,float seed){
 vec2 p=uv*sc+vel*t;p.x+=sin(p.y*.9+t*.7+seed)*sway;
 vec2 id=floor(p),f=fract(p)-.5;
 if(h(id+seed)>dens)return 0.;
 vec2 o=vec2(h(id+seed+1.3),h(id+seed+2.7))-.5;
 return smoothstep(size,size*.25,length(f-o*.6));
}
// Pixel rain: short 1-pixel dashes on the game's own pixel grid (192 rows), sparse and soft.
float pxRain(vec2 uv,float cell,float len,float sp,float dens,float seed){
 float ps=R.y/192.;vec2 g=floor(vec2(uv.x*R.x,(1.-uv.y)*R.y)/ps);
 float y=g.y-floor(t*sp);float x=g.x+floor(y*(.18+wind*.3)/4.);
 vec2 id=floor(vec2(x/cell,y/(cell*2.)));vec2 l=vec2(mod(x,cell),mod(y,cell*2.));
 if(h(id+seed)>dens)return 0.;
 float cx=floor(h(id+seed+5.)*cell),cy=floor(h(id+seed+9.)*(cell*2.-len));
 return (abs(l.x-cx)<.5&&l.y>=cy&&l.y<cy+len)?1.:0.;
}
void main(){
 vec2 uv=v,a=vec2(R.x/R.y,1.),q=uv*a;
 // Heat shimmer in the lower half.
 if(W3.z>0.){float s=W3.z*(1.-uv.y)*.0035;uv+=vec2(n(q*18.+vec2(0.,t*2.5))-.5,n(q*18.+vec2(9.,t*2.))-.5)*s;}
 vec2 st=vec2(1.)/R;
 vec3 c=texture2D(T,vec2(uv.x,1.-uv.y)).rgb,base=c;
 // Bloom: bright parts bleed light into their neighbours.
 vec3 b=vec3(0.);float r=R.y*.012;
 for(int i=0;i<12;i++){float ang=float(i)*.5236,rr=r*(i<6?1.:2.2)*(mod(float(i),2.)+1.)*.6;
  vec3 s=texture2D(T,vec2(uv.x,1.-uv.y)+vec2(cos(ang),sin(ang))*rr*st).rgb;b+=s*max(lum(s)-.74,0.)*(i<6?1.2:.8);}
 c+=b/12.*bloomK*amt*2.2;
 // Habitat tint, then time of day.
 c*=mix(vec3(1.),tint,.55*amt);
 c=mix(c,c*vec3(1.12,.9,.78)+vec3(.04,.01,0.),dusk*.6*amt);
 c=mix(c,c*vec3(1.05,.93,.95)+vec3(.03,.015,.03),dawn*.5*amt);
 float L=lum(base);vec3 nc=c*mix(vec3(.5,.56,.78),vec3(.78,.8,.9),soft)+vec3(L)*vec3(.03,.05,.1);
 nc=mix(nc,c*vec3(1.1,.95,.75),smoothstep(.72,.95,L)*.85);   // lamps, windows and fire keep their glow
 nc+=b/12.*vec3(1.,.8,.5)*2.5*night;
 c=mix(c,nc,night*min(1.,.85*amt)*(1.-.45*soft));
 c*=1.-W3.w*.25*amt;
 // Saturation and a gentle S-curve.
 c=mix(vec3(lum(c)),c,1.+.06*amt);c=mix(c,c*c*(3.-2.*c),.1*amt);
 // Sun rays falling from the upper left.
 if(W2.w>0.){vec2 d=q-vec2(-.15,1.25);float ang=atan(d.x,-d.y);float ray=fbm(vec2(ang*7.,t*.06))*smoothstep(.2,.9,fbm(vec2(ang*3.-t*.03,1.)));
  c+=vec3(1.,.9,.65)*ray*W2.w*(1.-night)*smoothstep(1.7,.2,length(d))*.42*wx;}
 // Low mist that drifts sideways.
 if(W2.z>0.){float m=fbm(q*vec2(2.2,4.)+vec2(t*.035+wind*t*.05,0.))*smoothstep(.75,0.,uv.y);
  c=mix(c,mix(vec3(.86,.9,.95),vec3(.42,.5,.7),night),m*W2.z*.55*wx);}
 // Aurora ribbons at the top.
 if(W3.x>0.){float y=uv.y-.72-.08*sin(q.x*2.2+t*.25)-.06*fbm(vec2(q.x*3.,t*.1));float band=exp(-y*y*90.)*fbm(vec2(q.x*9.,t*.3));
  c+=mix(vec3(.25,1.,.7),vec3(.7,.35,1.),.5+.5*sin(q.x*1.5+t*.2))*band*W3.x*.9*wx;}
 float A=wx;
 // Rain: two layers of small pixel drops, a slightly cooler sky, the odd lightning flash.
 if(W1.x>0.){c*=1.-.05*W1.x*A;c=mix(c,c*vec3(.9,.95,1.03),.25*W1.x*A);
  float rr=max(pxRain(uv,13.,3.,96.,.55,1.)*.75,pxRain(uv,9.,2.,64.,.45,7.)*.4);
  c=mix(c,vec3(.82,.9,1.),rr*W1.x*(.35+.65*A));c+=flash*vec3(.9,.95,1.)*.35;}
 // Snow.
 if(W1.y>0.){float s=0.;vec2 wv=vec2(-wind*1.6,1.);
  s+=dots(q,6.,wv*.5,.13,.55,.35,1.);s+=dots(q,10.,wv*.38,.11,.55,.3,4.)*.8;s+=dots(q,17.,wv*.27,.09,.6,.25,9.)*.55;
  c=mix(c,vec3(.97,.98,1.),clamp(s*W1.y*A,0.,.9));}
 // Petals: pink, swaying, slower.
 if(W1.z>0.){float s=dots(q,5.,vec2(-.18,.22),.14,.35,.7,3.)+dots(q,9.,vec2(-.14,.16),.11,.4,.6,8.)*.75;
  c=mix(c,vec3(1.,.74,.84),clamp(s*W1.z*A,0.,.85));}
 // Embers rising.
 if(W1.w>0.){float s=dots(q,7.,vec2(.05,-.35),.08,.4,.25,2.)+dots(q,12.,vec2(.04,-.25),.07,.4,.2,6.)*.7;
  float flick=.6+.4*sin(t*9.+q.x*20.);c+=vec3(1.,.48,.15)*s*W1.w*flick*A*1.2;}
 // Fireflies (more of them at night).
 if(W2.x>0.){float k=W2.x*(.35+.65*night);vec2 f=q+vec2(n(q*2.+t*.15),n(q*2.-t*.12))*.15;
  float s=dots(f,8.,vec2(.03,.02),.11,.28,.2,5.)*(.5+.5*sin(t*2.3+h(floor(f*8.))*30.));c+=vec3(.85,1.,.45)*s*k*1.4*A;}
 // Dust motes floating in the light.
 if(W2.y>0.){float s=dots(q,14.,vec2(.02,.04),.05,.3,.5,11.)*(.5+.5*sin(t*1.3+q.y*9.));c+=vec3(1.,.95,.8)*s*W2.y*.35*A;}
 // Star glitter.
 if(W3.y>0.){vec2 p=q*42.;vec2 id=floor(p);float tw=pow(.5+.5*sin(t*3.+h(id)*40.),8.);float s=step(.93,h(id+3.))*smoothstep(.22,0.,length(fract(p)-.5))*tw;
  c+=vec3(.85,.9,1.)*s*W3.y*A;}
 // Vignette.
 vec2 d=v-.5;c*=1.-dot(d,d)*(.55+.35*night+W3.w*.6)*amt*vig;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
// Habitat weather: [rain,snow,petals,embers],[fireflies,motes,mist,rays],[aurora,glitter,shimmer,dark],tint,wind
const Z=[
 [[0,0,0,0],[.5,.6,0,.7],[0,0,0,0],[1.03,1,.96],.1],             // Central Settlement
 [[0,0,1,0],[.6,.5,0,1],[0,0,0,0],[1.06,.97,1],.15],             // Blossom Grove: petals, sun rays
 [[1,0,0,0],[.7,0,.6,.25],[0,0,0,0],[.92,1.04,.95],.3],          // Emerald Rainforest: rain, mist
 [[0,0,0,0],[0,.4,.35,.8],[0,.35,0,0],[.97,1.02,1.08],.5],       // Saltglass Coast: sea haze, glints
 [[0,0,0,0],[0,.9,.25,0],[0,.3,0,1],[.9,.95,1.08],0],            // Deepvein Caverns: dust, crystal glints, dark
 [[0,.7,0,0],[0,0,.3,.4],[0,0,0,0],[.95,1,1.08],.6],             // Frostpetal Highlands: snow
 [[0,0,0,0],[1,0,.8,0],[0,0,0,0],[1.02,1.03,.9],.1],             // Amberfall Marsh: fireflies, fog
 [[0,1,0,0],[0,0,.55,0],[.3,0,0,.2],[.92,.98,1.12],1.4],          // Frostpetal Summit: blizzard, aurora
 [[0,0,0,1],[0,.3,0,0],[0,0,1,0],[1.1,.92,.82],.2],              // Cinderreach: embers, heat shimmer
 [[0,0,0,0],[.8,0,.6,0],[0,.4,0,.35],[.82,.88,1.1],.1],          // Moonlit Ruins: night mist, fireflies
 [[0,0,0,0],[0,.4,0,0],[1,1,0,.15],[.96,.9,1.1],0],              // Astral Rift: aurora, star glitter
];
let gl=null,cv=null,prog=null,tex=null,U={},on=false,t0=performance.now(),fresh=false,flashT=-9,nextBolt=0;
function init(parent){
 cv=document.createElement('canvas');cv.id='fx';cv.setAttribute('aria-hidden','true');
 Object.assign(cv.style,{position:'absolute',pointerEvents:'none',display:'none'});parent.appendChild(cv);
 try{gl=cv.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'})}catch(e){gl=null}
 if(!gl)return;
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null}return s};
 const vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);if(!vs||!fs){gl=null;return}
 prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(prog));gl=null;return}
 gl.useProgram(prog);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 for(const k of ['T','R','t','amt','wx','soft','night','dusk','dawn','flash','wind','bloomK','vig','W1','W2','W3','tint'])U[k]=gl.getUniformLocation(prog,k);
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();on=false;cv.style.display='none';gl=null});
}
// Place the layer over the game canvas (same CSS box, same backing size).
function place(src,left,top){if(!cv)return;cv.style.left=left+'px';cv.style.top=top+'px';cv.style.width=src.style.width;cv.style.height=src.style.height;cv.style.borderRadius=src.style.borderRadius;
 if(cv.width!==src.width||cv.height!==src.height){cv.width=src.width;cv.height=src.height;}fresh=true;}
let liteT=0;
function changed(){fresh=true}
// In-game day: a 20-minute cycle. Daylight (5:00 to 21:00) runs one game hour per real
// minute, the night hours pass twice as fast. The cycle is kept in localStorage so it
// carries across visits, and resting at camp skips ahead to 7:00.
const CYCLE=20*60000,CLOCK_KEY='asterra.clock';
let clockStart=+localStorage.getItem(CLOCK_KEY)||0,lastRests=null;
function setHour(hr){const p=hr>=5&&hr<21?hr-5:16+((hr-21+24)%24)/2;clockStart=Date.now()-p*60000;try{localStorage.setItem(CLOCK_KEY,String(clockStart))}catch(e){}}
if(!clockStart)setHour(9);
function gameHour(){const p=((Date.now()-clockStart)%CYCLE+CYCLE)%CYCLE/60000;return p<16?5+p:(21+(p-16)*2)%24}
function rested(n){if(lastRests!==null&&n>lastRests)setHour(7);lastRests=n}
let hourOverride=null;
let sceneHour=null;
function sky(){const hr=hourOverride!=null?hourOverride:sceneHour!=null?sceneHour:gameHour();const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
 const night=Math.max(1-ramp(hr,5,7),ramp(hr,20,22));const dawn=hr<12?Math.min(ramp(hr,5,6.5),1-ramp(hr,7.5,9)):0;const dusk=hr>12?Math.min(ramp(hr,16.5,18.5),1-ramp(hr,20,21.5)):0;return {night,dawn,dusk}}
// scene: null (off) or {zone, kind:'field'|'room'|'battle'|'title', level:0..2}
function frame(src,scene){
 const want=!!(gl&&scene&&scene.level>0);
 if(want!==on){on=want;cv.style.display=on?'block':'none';fresh=true}
 if(!on)return;
 const now=(performance.now()-t0)/1000,lite=scene.level===3;
 // Lite: no weather, so the picture only changes with a new game frame or the slow day clock.
 if(lite){if(!fresh&&now-liteT<1)return;liteT=now}
 if(fresh){gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);fresh=false}
 const zc=Z[Math.max(0,Math.min(Z.length-1,scene.zone|0))],room=scene.kind==='room';
 sceneHour=scene.hour!=null?scene.hour:null;
 const s=room||scene.zone===4||scene.zone===10?{night:0,dawn:0,dusk:0}:sky();
 if(scene.zone===9)s.night=Math.max(s.night,.85);
 const amt=lite?.55:scene.level>=2?1.15:.8;
 // The game draws falling weather itself (rain, snow, petals, ash) on its pixel grid; the
 // shader adds the sky that goes with the current weather: clouds, fog, shimmer, lightning.
 const wt=scene.kind==='field'||scene.kind==='title'?(scene.weather|0):0;
 let w1=[0,0,0,0],w2=zc[1].slice(),w3=zc[2].slice(),tint=zc[3];
 const clouds=[0,.28,.12,.1,.22,0,.5,0,0,.35,0,0][wt]||0;
 if(wt&&wt!==7&&wt!==8)w2[3]=0;                                   // no sun rays under cloud
 if(wt===3)w2[2]=Math.max(w2[2],.85);
 if(wt===2)w2[2]=Math.max(w2[2],.3);
 if(wt===9)w2[2]=1;
 if(wt===1||wt===6)w2[2]=Math.max(w2[2],.25);
 if(wt===11)w3[2]=Math.max(w3[2],1);
 if(wt===5)w3[1]=Math.max(w3[1],.7);
 if(wt===4)tint=[tint[0]*1.06,tint[1]*.96,tint[2]*.9];
 if(wt===1||wt===6||wt===9)tint=[tint[0]*.95,tint[1]*.98,tint[2]*1.05];
 w3[3]=Math.min(1,w3[3]+clouds);
 const g=window.asterraGfx||{},no=k=>g[k]===false;
 if(lite){w1=[0,0,0,0];w2=[0,0,0,0];w3=[0,0,0,zc[2][3]]}
 if(room){w1=[0,0,0,0];w2=[0,.5,0,0];w3=[0,0,0,0]}
 if(no('weather'))w1=[0,0,0,0];
 if(no('ambient')){w2=[0,0,w2[2],w2[3]];w3=[w3[0],0,w3[2],w3[3]]}
 if(no('atmos')){w2=[w2[0],w2[1],0,0];w3=[0,w3[1],0,w3[3]]}
 if(no('daylight')){s.night=s.dawn=s.dusk=0}
 // Storms: lightning every so often.
 if(wt===6&&!lite){if(now>nextBolt){if(nextBolt&&Math.random()<.6)flashT=now;nextBolt=now+6+Math.random()*12}}
 const fl=no('lightning')?0:Math.max(0,1-(now-flashT)*4)*(now-flashT<.6?(Math.sin((now-flashT)*40)>0?1:.4):0);
 gl.viewport(0,0,cv.width,cv.height);
 gl.uniform1i(U.T,0);gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.t,now);gl.uniform1f(U.amt,amt);gl.uniform1f(U.soft,scene.kind==='battle'?1:0);   // battles keep Terra close to their true colours at night
 gl.uniform1f(U.wx,scene.level>=2?.6:.3);   // weather stays in the background: 30% by default, 60% on High
 gl.uniform1f(U.night,s.night);gl.uniform1f(U.dusk,s.dusk);gl.uniform1f(U.dawn,s.dawn);gl.uniform1f(U.flash,fl);gl.uniform1f(U.wind,zc[4]);
 gl.uniform1f(U.bloomK,no('bloom')?0:lite?0:room?.6:1);gl.uniform1f(U.vig,no('vignette')?0:1);gl.uniform4fv(U.W1,w1);gl.uniform4fv(U.W2,w2);gl.uniform4fv(U.W3,room?[0,0,0,0]:w3);gl.uniform3fv(U.tint,no('tint')?[1,1,1]:room?[1.04,.98,.92]:tint);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
return {init,place,changed,frame,get ok(){return !!gl},debug(hr){hourOverride=hr},rested,hour:gameHour,setHour};
})();
