// The animated loading screen. Art: Rae's Avelune loading kit, packed into loading.webp by atlas.py.
// app.js tells it how far the download is (avLoading.progress) and when a tap may start the game (avLoading.ready).
// If the picture cannot load, the plain loader in index.html shows instead (#loader.plain).
(()=>{
// name:[x and y in loading.webp, w, h, x and y in the 1672x941 scene]
const A={"sky":[0,0,1672,941,0,0],"land":[0,1579,1672,541,0,400],"town":[0,2122,1672,288,0,488],"cliff":[616,943,725,293,0,648],"front":[0,2412,1029,151,643,790],"moon":[1031,2412,75,82,1432,21],"cloud-west":[751,2565,275,72,0,53],"cloud-high":[1028,2565,282,55,561,95],"cloud-center":[1108,2412,487,81,726,345],"cloud-east":[0,2699,215,47,1457,313],"sunset-ripples":[1343,943,294,106,801,748],"pier-reflection":[1312,2565,259,54,1157,767],"auvyrn":[0,943,614,634,58,52],"title":[0,2565,749,132,852,121],"subtitle":[747,2699,604,27,925,261],"loading":[570,2699,175,33,1367,838],"track":[217,2699,351,42,1278,874],"fill":[0,2748,324,16,1292,887],"star-1":[1639,943,21,21,998,47],"star-2":[1597,2412,21,21,1188,69],"star-3":[1620,2412,21,21,1296,28],"star-4":[1643,2412,21,21,1608,65],"window-1":[1573,2565,21,21,1276,621],"window-2":[1596,2565,21,21,1320,650],"window-3":[1619,2565,21,21,1383,645],"window-4":[1642,2565,21,21,1433,676],"window-5":[1353,2699,21,21,1514,618],"window-6":[1376,2699,21,21,1569,652]};
const box=document.getElementById('loader'),cv=document.getElementById('loadScene'),tap=document.getElementById('tapStart'),c=cv.getContext('2d');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,s=Math.sin,R=Math.round;
const DARK='#202751',SKY='#334189',WAVE=1.6; // DARK continues the front hill, SKY the top of the sky
let W=1672,H=941,goal=0,shown=0,ready=false,on=false,t=0,last=0,drawn=0,tapped=false,P;
const img=new Image();
// --- layout: the kit's scene is 1672x941. Other shapes keep the art whole and move its layers instead. ---
function place(){
 const vw=box.clientWidth||innerWidth,vh=box.clientHeight||innerHeight,a=vw/vh,o={};
 if(a>=1.15){ // sideways: full width. Short screens lose some lake, tall ones gain sky.
  W=1672;H=Math.max(690,R(W/a));const d=H-941,up=d<0?Math.max(d,-38):d,land=d<0?Math.max(-92,R(d*.62)):d,sky=d<0?up:R(d*.55);
  Object.assign(o,{sky:[0,up],land:[0,land],scene:[0,up],high:[0,sky],moon:[0,Math.max(-20,sky)],title:[852,121+sky,1],front:d,bar:[1278,874+d]});
 }else{ // upright: Auvyrn on the cliff, the name above, the bar below
  W=R(Math.max(760,1280*a));H=R(W/a);const y=R(H*.7)-686,k=Math.min(1,(W-70)/749),top=52+y;
  Object.assign(o,{sky:[0,y],land:[0,y],scene:[0,y],title:[R((W-749*k)/2),Math.max(40,R((top-167*k)*.55)),k],front:y,
   bar:[R((W-351)/2),R(941+y+(H-941-y)*.35)],tall:true});
 }
 P=o;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const css=Math.min(vw/W,vh/H);cv.style.width=W*css+'px';cv.style.height=H*css+'px';
 // Whole art pixels stay crisp when enlarged; when shrunk, smoothing stops thin lines from dropping out.
 cv.style.imageRendering=css*devicePixelRatio>=1?'pixelated':'auto';
 tap.style.setProperty('--ty',(vh-H*css)/2+(o.bar[1]-22)*css+'px');tap.style.setProperty('--tx',(vw-W*css)/2+(o.bar[0]+175)*css+'px');tap.style.setProperty('--tf',Math.max(20,R(3.6*css)*10)+'px');
}
const put=(n,x,y,k=1)=>{const a=A[n];c.drawImage(img,a[0],a[1],a[2],a[3],x,y,a[2]*k,a[3]*k)};
const at=(n,g,dx=0)=>put(n,A[n][4]+g[0]+dx,A[n][5]+g[1]);
const ripple=(n,g)=>{const a=A[n];for(let j=0;j<a[3];j+=8){const h=Math.min(8,a[3]-j);c.drawImage(img,a[0],a[1]+j,a[2],h,a[4]+g[0]+R(4*s(t*1.5+j/13)),a[5]+g[1]+j,a[2],h)}};
// --- Auvyrn: every pixel is taken from a spot a few pixels away. The amount changes smoothly over the
// body, so the crest, wing and tail move in the wind without the seams that separate cutouts would show. ---
const DW=A.auvyrn[2],DH=A.auvyrn[3],PAD=12,dc=document.createElement('canvas');dc.width=DW+PAD*2;dc.height=DH+PAD;const dx=dc.getContext('2d');
let src,dst,out,wind,tail;
function prepare(){
 const q=document.createElement('canvas');q.width=DW;q.height=DH;const g=q.getContext('2d',{willReadFrequently:true}),a=A.auvyrn;
 g.drawImage(img,a[0],a[1],DW,DH,0,0,DW,DH);src=new Uint32Array(g.getImageData(0,0,DW,DH).data.buffer);
 out=dx.createImageData(dc.width,dc.height);dst=new Uint32Array(out.data.buffer);
 const e=v=>(v=v<0?0:v>1?1:v,v*v*(3-2*v));
 wind=new Float32Array(dc.width);for(let i=0;i<dc.width;i++)wind[i]=e((520-(i-PAD))/470);
 tail=new Float32Array(dc.width);for(let i=0;i<dc.width;i++)tail[i]=e((250-(i-PAD))/150);
}
function auvyrn(g){
 const w=dc.width,h=dc.height,breath=3*(1-Math.cos(WAVE*t))/2,wave=new Float32Array(w);
 for(let i=0;i<w;i++)wave[i]=7*wind[i]*s(WAVE*t+i*.009);
 const e=v=>(v=v<0?0:v>1?1:v,v*v*(3-2*v));
 dst.fill(0);
 for(let j=0;j<h;j++){
  const y=j-PAD,up=e((450-y)/130),low=e((y-400)/90)*e((625-y)/170)*6*s(WAVE*t-1.2+y*.006),lift=breath*(1-y/DH);
  for(let i=0;i<w;i++){
   const x=i-PAD-(low?R(low*tail[i]):0),yy=R(y+lift+up*wave[i]);
   if(x>=0&&x<DW&&yy>=0&&yy<DH)dst[j*w+i]=src[yy*DW+x];
  }
 }
 dx.putImageData(out,0,0);const X=58+g[0],Y=52+g[1];c.drawImage(dc,X-PAD,Y-PAD);
 if(!still&&t%5.3>5.14){const l=R(breath*.75);c.fillStyle='#bf3449';c.fillRect(X+542,Y+149-l,18,8);c.fillStyle='#1a163e';c.fillRect(X+542,Y+157-l,18,5)} // blink
}
function draw(){
 const p=P,high=p.high||p.scene;c.imageSmoothingEnabled=false;c.globalAlpha=1;
 c.fillStyle=SKY;c.fillRect(0,0,W,H);at('sky',p.sky);
 const stars=p.tall?[[.1,.045],[.33,.02],[.56,.06],[.24,.31],[.9,.29],[.68,.025]]:null;
 for(let i=0;i<(stars?6:4);i++){const n='star-'+(i%4+1);c.globalAlpha=.62+.38*s(t*(1.3+i*.37)+i*2);stars?put(n,R(stars[i][0]*W),R(stars[i][1]*H)):at(n,high)}
 c.globalAlpha=1;
 if(p.tall){const[a,b,k]=p.title;put('moon',W-125,b>140||W-135>a+749*k?46:b+185)}else at('moon',p.moon);
 const y=p.scene[1];
 if(p.tall){put('cloud-high',W-265+R(22*s(t/8)),R(y+(p.title[1]>140?15:130)));at('cloud-west',p.scene,R(-14*Math.abs(s(t/10))));put('cloud-center',W-330+R(22*s(t/9)),345+y)}
 else{at('cloud-west',high,R(-14*Math.abs(s(t/10))));at('cloud-high',high,R(22*s(t/8)));at('cloud-center',p.scene,R(27*s(t/9)));at('cloud-east',p.scene,R(13*Math.abs(s(t/12))))}
 at('land',p.land);ripple('sunset-ripples',p.land);at('town',p.land);ripple('pier-reflection',p.land);
 for(let i=1;i<7;i++){c.globalAlpha=.8+.16*s(1.7*t+i*1.9)+.04*s(7*t+i);at('window-'+i,p.land)}
 c.globalAlpha=1;
 if(!p.tall){
  const f=A.front,cut=p.front<0?82:0; // short screens: the hill rises, but the bush beside the cliff stays with the cliff
  if(cut)put('front',643,790+y);c.drawImage(img,f[0]+cut,f[1],f[2]-cut,f[3],643+cut,790+p.front,f[2]-cut,f[3]);at('cliff',p.scene)}
 else{at('cliff',p.scene);const f=790+p.front;put('front',-269,f);if(W>760){c.save();c.translate(1789,0);c.scale(-1,1);put('front',0,f);c.restore()}c.fillStyle=DARK;c.fillRect(0,f+150,W,H-f-150)}
 auvyrn(p.scene);
 const [tx,ty,k]=p.title;c.imageSmoothingEnabled=k!==1;put('title',tx,ty,k);put('subtitle',tx+73*k,ty+140*k,k);c.imageSmoothingEnabled=false;
 const [bx,by]=p.bar;
 if(!ready||shown<1)put('loading',bx+89,by-36);
 put('track',bx,by);const n=R(324*shown),f=A.fill;if(n)c.drawImage(img,f[0],f[1],n,16,bx+14,by+13,n,16);
}
function tick(now){
 if(!cv.isConnected||tapped&&now-tapped>500)return;
 requestAnimationFrame(tick);
 if(now-drawn<40)return; // about 24 pictures a second, so the download and older phones keep their time
 const d=Math.min(80,now-last)/1000;last=drawn=now;if(!still)t+=d;
 shown=goal-shown<.004?goal:shown+(goal-shown)*Math.min(1,d*7);
 box.classList.toggle('ready',ready&&shown>=1);draw();
}
window.avLoading={
 progress(f){goal=Math.max(goal,Math.min(1,f))},
 ready(){goal=1;ready=true;if(!on)box.classList.add('ready')},
 fail(){box.classList.add('failed')},
 leave(){tapped=performance.now()}
};
img.onload=()=>{prepare();place();on=true;addEventListener('resize',place);draw();box.classList.add('scene');requestAnimationFrame(tick)};
img.onerror=()=>box.classList.add('plain');
img.src='loading.webp';
})();
