{
'use strict';
const BIT={A:1,B:2,SELECT:4,START:8,RIGHT:16,LEFT:32,UP:64,DOWN:128,R:256,L:512};
const SAVE_TIME='asterra.saveTime.v1',CLOUD_SYNCED='asterra.cloudSynced.v1',SAVE_KEY='asterra.save.v1',PREF_KEY='asterra.prefs.v1',SAVE_BYTES=15000;
const $=id=>document.getElementById(id);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
let prefs={volume:100,fps:0,opacity:70,haptic:true,hideTouch:false,touchMenus:true,uiWorld:100,uiBattle:100,arrowSize:100};
// Computers with a mouse and no touch screen start with the touch buttons hidden.
if(!('ontouchstart' in window)&&matchMedia('(pointer:fine)').matches)prefs.hideTouch=true;
try{Object.assign(prefs,JSON.parse(store.get(PREF_KEY)||'{}'))}catch(e){}
const volGain=()=>.85*Math.pow((prefs.volume??100)/100,2);
const savePrefs=()=>store.set(PREF_KEY,JSON.stringify(prefs));
if(prefs.ui!==3){prefs.uiTheme='hearth';prefs.ui=3;try{localStorage&&savePrefs()}catch(e){}}   // the new Hearth look becomes everyone's default once; the older themes stay in Settings
// Custom theme: every colour role picked by the player, laid over the Hearth look.
const CUSTOM_ROLES=[['page','Page','#ece3d3'],['card','Cards','#f5f1e9'],['line','Borders','#d2c8b8'],['ink','Text','#4a3f37'],['primary','Primary buttons','#e3403e'],['second','Secondary','#86c062'],['bar','Header bars','#5d5048'],['frame','Screen frame','#4a3f37'],['gem','Corner gems','#e3403e']];
const hx=h=>{h=(h||'#000').replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
const toHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixC=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const lumC=c=>(c[0]*.299+c[1]*.587+c[2]*.114)/255;
// Every preset is a full palette of the nine roles; Custom starts from the preset it was edited from.
const PRESETS={hearth:{},
 meadow:{page:'#e6edd3',card:'#f8f6ea',line:'#c9c3a0',ink:'#3d3626',primary:'#4e7f3a',second:'#e0a640',bar:'#556b3a',frame:'#3d4a2a',gem:'#e0a640'},
 dusk:{page:'#e7e0ee',card:'#f7f2fa',line:'#c8b8d6',ink:'#3a2d45',primary:'#7a52b0',second:'#e07c9a',bar:'#4a3d63',frame:'#2f2540',gem:'#e0a85a'},
 seaglass:{page:'#dceee8',card:'#f3faf7',line:'#b2d2c8',ink:'#24413c',primary:'#2f8f86',second:'#e08a5f',bar:'#2f5f5a',frame:'#1f3d3a',gem:'#f2c45a'},
 ember:{page:'#f2e3d3',card:'#fbf3ea',line:'#dcc0a6',ink:'#45281f',primary:'#c4502a',second:'#e0a040',bar:'#6b3426',frame:'#45281f',gem:'#f2b43c'}};
function customColours(){const t=prefs.uiTheme||'hearth',base=PRESETS[t]||PRESETS[prefs.uiBase]||{},over=t==='custom'?(prefs.uiCustom||{}):{},c={};
 for(const [k,,d] of CUSTOM_ROLES)c[k]=hx(over[k]||base[k]||d);return c}
let pxReady=false;
const paletted=t=>t==='custom'||t in PRESETS;
function applyCustomVars(){const st=document.documentElement.style,names=['--czCard','--czCard2','--czLine','--czInk','--czSoft','--czGreen','--czSage','--czLeaf','--czCoral','--czBg1','--czBg2','--czTeal','--czFrame','--czGold','--czLip','--czRedLip','--czGreenLip'];
 if(!paletted(prefs.uiTheme||'hearth')){names.forEach(n=>st.removeProperty(n));return}
 const c=customColours(),blk=[0,0,0];
 const v={'--czCard':c.card,'--czCard2':mixC(c.card,c.page,.6),'--czLine':c.line,'--czInk':c.ink,'--czSoft':mixC(c.ink,c.card,.42),'--czGreen':c.primary,'--czSage':mixC(c.second,[255,255,255],.25),'--czLeaf':c.second,'--czCoral':c.primary,'--czBg1':c.page,'--czBg2':mixC(c.page,blk,.08),'--czTeal':c.bar,'--czFrame':c.frame,'--czGold':c.gem,'--czLip':mixC(c.line,blk,.06),'--czRedLip':mixC(c.primary,blk,.28),'--czGreenLip':mixC(c.second,blk,.28)};
 for(const n in v)st.setProperty(n,toHex(v[n]));if(pxReady)pixelSkin();if(window.GM&&GM.open())GM.refresh()}
// The game's own menus take 13 colours: paper, faint, ink, leaf, moss, gold, red, bar, on-bar text, edge, trough, bar line, line.
function sendCustomPalette(){if(typeof ex==='undefined'||!ex||!ex.setCozyPal)return;const c=customColours(),blk=[0,0,0],wht=[255,255,255];
 const onBar=lumC(c.bar)>.6?mixC(c.ink,blk,.2):mixC(c.card,wht,.5);
 const P=[c.page,c.card,c.ink,c.primary,mixC(c.primary,c.card,.8),mixC(c.gem,wht,.6),c.primary,c.bar,onBar,c.line,mixC(c.line,c.ink,.35),mixC(c.bar,blk,.3),mixC(c.line,c.ink,.25)];
 P.forEach((q,i)=>ex.setCozyPal(i,q[0]|0,q[1]|0,q[2]|0))}
document.documentElement.dataset.theme=prefs.uiTheme==='classic'?'meadow':'hearth';document.documentElement.classList.toggle('cozy',prefs.uiTheme!=='classic');applyCustomVars();
if(prefs.v!==2){if(prefs.opacity===55)prefs.opacity=70;prefs.v=2}   // the old default was 55
// Graphics switches (Settings > Graphics). The page's shader reads window.asterraGfx; the game gets the bits it draws itself.
const GFX_KEYS=['weather','lightning','ambient','atmos','daylight','bloom','tint','vignette','dof','arrow','banner'];
const GFX_PRESETS={all:{},clean:{lightning:false,ambient:false,atmos:false,vignette:false,dof:false},fast:{weather:false,lightning:false,ambient:false,atmos:false,bloom:false,vignette:false,dof:false}};
prefs.gfx=Object.assign(Object.fromEntries(GFX_KEYS.map(k=>[k,true])),prefs.gfx||{});
window.asterraGfx=prefs.gfx;
function gfxBits(){const g=prefs.gfx;return (g.weather?0:1)|(g.ambient?0:4)|(g.daylight?0:16)|(g.dof?0:256)|(g.arrow?0:512)|(g.banner?0:1024)}
function applyGfx(){window.asterraGfx=prefs.gfx;if(typeof ex!=='undefined'&&ex&&ex.setGfx)ex.setGfx(gfxBits());if(typeof ex!=='undefined'&&ex&&ex.setArrowColor)ex.setArrowColor(parseInt((prefs.arrowColor||'#ffd65c').slice(1),16));if(typeof ex!=='undefined'&&ex&&ex.setArrowSize)ex.setArrowSize(prefs.arrowSize||100);if(window.AsterraFX)AsterraFX.changed()}

function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2200)}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s)};
const unb64=s=>{const b=atob(s.replace(/\s+/g,''));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};

// ---------- layout ----------
const canvas=$('screen'),box=$('screenBox'),ctx=canvas.getContext('2d',{alpha:false});
AsterraFX.init(box);
const small=document.createElement('canvas');small.width=416;small.height=192;const sctx=small.getContext('2d');
const big=document.createElement('canvas');const bctx=big.getContext('2d');
let img=null,scaleK=1;
let gameRect={left:0,top:0,width:416,height:192};
function layout(){
 const W=innerWidth,H=innerHeight,cs=getComputedStyle(document.documentElement);
 const px=v=>parseFloat(cs.getPropertyValue(v))||0;
 const sl=px('--sl'),sr=px('--sr'),st=px('--st'),sb=px('--sb');
 const portrait=H>W*1.05;
 document.body.classList.toggle('portrait',portrait);document.body.classList.toggle('landscape',!portrait);
 let aw,ah,top,left,s;
 if(portrait){aw=W-sl-sr;ah=H-st-sb;top=st;left=sl;
  if(!prefs.hideTouch){ah=Math.max(120,H-st-sb-300);top=st+Math.max(10,(H-st-sb-300-ah)/2+8)}
  s=Math.min(aw/416,ah/192);}
 else{// Landscape fills the whole display, under the notch and the home bar: the
  // game's side wings are scenery, so trimming a sliver of them is fine.
  aw=W;ah=H;top=0;left=0;const fit=Math.min(W/416,H/192),cover=Math.max(W/416,H/192);
  const touch=matchMedia('(pointer:coarse)').matches;s=touch&&cover/fit<=1.12?cover:fit;}
 const w=Math.round(416*s),h=Math.round(192*s);
 Object.assign(box.style,{left:left+'px',top:top+'px',width:aw+'px',height:ah+'px',overflow:'hidden'});
 canvas.style.width=w+'px';canvas.style.height=h+'px';canvas.style.flex='none';canvas.style.borderRadius=portrait?'6px':'0';
 const dpr=Math.min(3,window.devicePixelRatio||1);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 AsterraFX.place(canvas,(aw-w)/2,(ah-h)/2);
 scaleK=Math.max(1,Math.ceil(canvas.width/416));big.width=416*scaleK;big.height=192*scaleK;bigO.width=big.width;bigO.height=big.height;
 bctx.imageSmoothingEnabled=false;boctx.imageSmoothingEnabled=false;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const gl=left+(aw-w)/2,gt=top+(ah-h)/2;gameRect={left:gl,top:gt,width:w,height:h};
 document.body.classList.toggle('bands',W-w>24||H-h>24);
 // Widgets stay inside both the picture and the safe area.
 const hl=Math.max(gl,sl)+10,hr=Math.max(W-(gl+w),sr)+10,ht=Math.max(gt,st)+8;
 const r=document.documentElement.style;r.setProperty('--hl',hl+'px');r.setProperty('--hr',hr+'px');r.setProperty('--ht',ht+'px');
 r.setProperty('--bt',(!portrait&&gt-st>100?st+12:ht)+'px');r.setProperty('--gt',gt+'px');r.setProperty('--gb',(gt+h)+'px');r.setProperty('--gl',Math.max(gl,sl)+'px');r.setProperty('--gr',Math.max(W-(gl+w),sr)+'px');
 const hs=Math.max(portrait?.62:.8,Math.min(1.25,h/360));r.setProperty('--hs',hs);
 // Pixel font sizes land on whole device pixels per font pixel (the font is 10 units tall).
 const fpx=Math.max(Math.ceil(12*dpr/10),Math.round((portrait?15:15*hs)*dpr/10));r.setProperty('--fs',fpx*10/dpr+'px');r.setProperty('--fs2',Math.max(fpx+1,Math.round(20*dpr/10))*10/dpr+'px');
 const k=portrait?1:Math.min(1,Math.max(.72,H/400));
 for(const id of ['dpad','face'])$(id).style.transform=k<1?`scale(${k})`:'';
 $('dpad').style.transformOrigin='left bottom';$('face').style.transformOrigin='right bottom';
 // Separate size sliders for the open-world widgets and the battle panels.
 for(const [id,pct] of [['hud',prefs.uiWorld],['battle',prefs.uiBattle]]){const q=$(id).style,k2=pct/100,f=Math.max(Math.ceil(9*dpr/10),Math.round(fpx*k2));
  q.setProperty('--hs',Math.max(hs*k2,portrait?0:f*10/dpr/15));q.setProperty('--fs',f*10/dpr+'px');q.setProperty('--fs2',Math.max(f+1,Math.round(20*dpr/10*k2))*10/dpr+'px');}
 pixelSkin(fpx/dpr,Math.max(Math.ceil(9*dpr/10),Math.round(fpx*prefs.uiBattle/100))/dpr);
 $('uiWorldVal').textContent=prefs.uiWorld+'%';document.documentElement.style.setProperty('--uiK',prefs.uiWorld/100);$('uiBattleVal').textContent=prefs.uiBattle+'%';
 r.setProperty('--alpha',prefs.opacity/100);$('opacityVal').textContent=prefs.opacity+'%';
 document.body.classList.toggle('keyboard',prefs.hideTouch);
 paint();
}
// ---------- pixel art UI ----------
// Panels, buttons and frame gems are small pictures painted here, one art pixel at a time, in the
// colours of the chosen theme. Each is cut in nine so it stretches to any size: only the straight
// edges stretch, the corners never do. An art pixel (--u) is always a whole number of screen pixels.
let pxSizes=null;const pxDone=new Map();
const pxHex=v=>{const n=parseInt(v.trim().slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const pxCut=[2,1];                       // how far each row steps in at a corner
const pxIn=(x,y,w,h)=>{const c=pxCut[Math.min(y,h-1-y)]||0;return y>=0&&y<h&&x>=c&&x<w-c};
function pxImage(w,h,k,at){const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=at(i,j);if(q){x.fillStyle=`rgb(${q[0]},${q[1]},${q[2]})`;x.fillRect(i*k,j*k,k,k)}}
 return `url(${c.toDataURL()})`}
// A slab: outline, light upper edge, face, shaded lower edge, and a solid lip of `lip` rows underneath.
function pxSlab(k,o,lip){const n=11;return pxImage(n,n+lip,k,(x,y)=>{
 if(pxIn(x,y,n,n)){
  if(!pxIn(x-1,y,n,n)||!pxIn(x+1,y,n,n)||!pxIn(x,y-1,n,n)||!pxIn(x,y+1,n,n))return o.line;
  if(!pxIn(x,y-2,n,n))return o.hi;if(!pxIn(x,y+2,n,n))return o.lo;return o.face}
 for(let d=1;d<=lip;d++)if(pxIn(x,y-d,n,n))return pxIn(x,y+1-lip,n,n)&&pxIn(x-1,y-d,n,n)&&pxIn(x+1,y-d,n,n)?o.lip:o.line;
 return null})}
function pxSet(k){
 const cs=getComputedStyle(document.documentElement),v=n=>pxHex(cs.getPropertyValue(n)),W=[255,255,255];
 const card=v('--czCard'),card2=v('--czCard2'),line=v('--czLine'),ink=v('--czInk'),main=v('--czCoral'),mainLip=v('--czRedLip'),lip=v('--czLip'),gem=v('--czGold'),
  key=[k,card,card2,line,ink,main,mainLip,lip,gem].join();
 let r=pxDone.get(key);if(r)return r;
 const edge=mixC(line,ink,.5),up={line:edge,hi:mixC(card,W,.75),face:card,lo:card2,lip},gold=[242,193,78],goldFace=[247,226,164],goldLip=[190,136,40],goldInk=[122,84,24];
 r={'--pxCard':pxSlab(k,up,2),'--pxBtn':pxSlab(k,up,3),
  '--pxSel':pxSlab(k,{line:mixC(mainLip,ink,.45),hi:mixC(main,W,.35),face:main,lo:mixC(main,mainLip,.45),lip:mainLip},3),
  '--pxDisc':pxDisc(k,up),'--pxDiscOn':pxDisc(k,{line:mixC(mainLip,ink,.45),hi:mixC(main,W,.35),face:main,lo:mixC(main,mainLip,.45),lip:mainLip}),
  '--pxLead':pxSlab(k,{...up,line:mixC(mainLip,ink,.3),hi:main,lo:main,lip:mainLip},2),
  '--pxGreen':pxSlab(k,{line:mixC(v('--czGreenLip'),ink,.45),hi:mixC(v('--czLeaf'),W,.4),face:v('--czLeaf'),lo:mixC(v('--czLeaf'),v('--czGreenLip'),.45),lip:v('--czGreenLip')},3),
  '--pxCheck':pxImage(10,8,k,(x,y)=>['........XX','.......XXX','......XXX.','XX...XXX..','XXX.XXX...','.XXXXX....','..XXX.....','...X......'][y][x]==='X'?W:null),
  '--pxTurn':pxSlab(k,{...up,line:mixC(gold,ink,.3),hi:gold,lo:gold},2),
  '--pxAim':pxSlab(k,{line:mixC(gold,ink,.3),hi:gold,face:mixC(card,gold,.3),lo:gold,lip:gold},2),
  '--pxNext':pxSlab(k,{...up,line:mixC(v('--czLeaf'),ink,.25),hi:v('--czLeaf'),lo:v('--czLeaf')},2),
  '--pxPanel':pxSlab(k,{...up,face:v('--czBg1'),lo:mixC(v('--czBg1'),line,.5)},2),
  '--pxGold':pxSlab(k,{line:goldInk,hi:[255,244,206],face:goldFace,lo:gold,lip:goldLip},2),
  '--pxGoldNext':pxSlab(k,{line:mixC(v('--czLeaf'),ink,.25),hi:v('--czLeaf'),face:goldFace,lo:v('--czLeaf'),lip:goldLip},2),
  '--pxGoldOn':pxSlab(k,{line:mixC(mainLip,ink,.3),hi:main,face:goldFace,lo:main,lip:mainLip},2),
  '--pxGoldBtn':pxSlab(k,{line:goldInk,hi:goldFace,face:[239,195,85],lo:[218,166,60],lip:goldLip},3),
  '--pxGem':pxImage(8,8,k,(x,y)=>{const c=(y===0||y===7)?1:0;if(x<c||x>7-c)return null;if(!x||!y||x===7||y===7)return mixC(mainLip,ink,.45);
   if(y===6)return mixC(gem,mainLip,.8);if((x===2||x===3)&&y===2||x===2&&y===3)return mixC(gem,W,.65);return y===1||x===1?mixC(gem,W,.25):gem})};
 if(pxDone.size>12)pxDone.clear();pxDone.set(key,r);return r}
// world and battle: the size in CSS pixels of one art pixel for the frame and for the battle widgets.
function pixelSkin(world,battle){
 if(world)pxSizes=[world,battle];if(!pxSizes)return;const D=window.devicePixelRatio||1,on=prefs.uiTheme!=='classic';document.documentElement.classList.toggle('px',on);
 const wk=(prefs.uiWorld||100)/100;
 for(const [el,want] of [[document.documentElement,pxSizes[0]],[$('battle'),pxSizes[1]],...['topStrip','pill','chainTag','dock','edgeTab','ring'].map(i=>[$(i),pxSizes[0]*(i==='topStrip'&&document.body.classList.contains('portrait')?.75:.9)*wk])]){const k=Math.max(1,Math.round(want*D));
  el.style.setProperty('--u',k/D+'px');el.style.setProperty('--u3',Math.max(1,Math.min(k-1,Math.floor(1.05*D*wk)))/D+'px');el.style.setProperty('--u2',Math.max(1,Math.ceil(k*.7))/D+'px');   // --u2: the smaller letters
  if(on){const r=pxSet(k);for(const n in r)el.style.setProperty(n,r[n]);for(const [n,q] of [['--pxS',4*k]])el.style.setProperty(n,q)}}}
// A round button (A and B): the same outline, light edge and lip as the slabs, on a pixel circle.
function pxDisc(k,o){const n=Math.max(12,Math.round(64*(window.devicePixelRatio||1)/k)),b=n-3,r=b/2,inn=(x,y,q)=>(x+.5-r)**2+(y+.5-r)**2<=(r-q)**2;
 return pxImage(n,n,k,(x,y)=>{if(inn(x,y,0))return !inn(x,y,1)?o.line:!inn(x,y-1,1)?o.hi:!inn(x,y+1,1)?o.lo:o.face;if(inn(x,y-3,0))return inn(x,y-2,1)&&!0?o.lip:o.line;return null})}
// Icons drawn from rows of pixels.
const pxIcon=rows=>{let d='';rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='X'){const s=x;while(r[x]==='X')x++;d+=`M${s} ${y}h${x-s}v1h${s-x}z`}});
 return `<svg class="pxi" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" fill="currentColor" style="width:calc(${rows[0].length}*var(--u,1.5px));height:calc(${rows.length}*var(--u,1.5px))" aria-hidden="true"><path d="${d}"/></svg>`};
pxReady=true;
const PXI={
 team:['...XX........','..XXXX..XX...','..XXXX.XXXX..','..XXXX.XXXX..','...XX...XX...','.............','..XXXX.XXXX..','.XXXXXX.XXXX.','.XXXXXX.XXXX.','.XXXXXX.XXXX.'],
 bag:['....XXXX....','...XX..XX...','...X....X...','.XXXXXXXXXX.','.XXXXXXXXXX.','.X........X.','.XXXX..XXXX.','.XXXX..XXXX.','.XXXXXXXXXX.','.XXXXXXXXXX.','..XXXXXXXX..'],
 map:['.XX......XX.','X..XX..XX..X','X..X.XX.X..X','X..X.X..X..X','X..X.X..X..X','X..X.X..X..X','X..X.X..X..X','X..X.X..X..X','X..X.XX.X..X','X.XX....XX.X','.X........X.'],
 quests:['XXXXXXX...','X.....XX..','X.....XXX.','X..XX...X.','X..XX...X.','X..XX...X.','X..XX...X.','X.......X.','X..XX...X.','X..XX...X.','X.......X.','XXXXXXXXX.'],
 album:['....XX....','....XX....','...XXXX...','..XXXXXX..','..XXXXXX..','.XXXXXXXX.','.X.XXXXXX.','.X.XXXXXX.','.XX.XXXXX.','..XXXXXX..','...XXXX...'],
 camp:['.....XX.....','.....XX.....','....XXXX....','....XXXX....','...XXXXXX...','...XX..XX...','..XXX..XXX..','..XX....XX..','.XXX....XXX.','.XX......XX.','XXXXXXXXXXXX'],
 wardrobe:['..XX....XX..','.XXXX..XXXX.','XXXXXXXXXXXX','XXXXXXXXXXXX','XX.XXXXXX.XX','...XXXXXX...','...XXXXXX...','...XXXXXX...','...XXXXXX...','...XXXXXX...','...XXXXXX...'],
 settings:['....XXX....','.XX.XXX.XX.','.XXXXXXXXX.','..XXXXXXX..','XXXX...XXXX','XXX.....XXX','XXXX...XXXX','..XXXXXXX..','.XXXXXXXXX.','.XX.XXX.XX.','....XXX....'],
 play:['XX.......','XXXX.....','XXXXXX...','XXXXXXXX.','XXXXXXXXX','XXXXXXXX.','XXXXXX...','XXXX.....','XX.......'],
 spark:['.....X.....','.....X.....','....XXX....','....XXX....','..XXXXXXX..','XXXXXXXXXXX','..XXXXXXX..','....XXX....','....XXX....','.....X.....','.....X.....'],
 atlas:['.XXXXXXXXX','XX.......X','XX.......X','XX..XXX..X','XX.......X','XX.......X','XX.......X','XX.......X','XXXXXXXXXX','X........X','XXXXXXXXXX'],
 book:['.XXXX..XXXX.','X....XX....X','X....XX....X','X.XX.XX.XX.X','X....XX....X','X.XX.XX.XX.X','X....XX....X','X....XX....X','XXXX.XX.XXXX','....XXXX....'],
 save:['XXXXXXXXX..','XXX....XXX.','XXX....XXXX','XXX....XXXX','XXXXXXXXXXX','XXXXXXXXXXX','XX.......XX','XX.......XX','XX.......XX','XX.......XX','XXXXXXXXXXX'],
 flask:['..XXXXXX..','...X..X...','...X..X...','...X..X...','...X..X...','..X....X..','..X....X..','.XXXXXXXX.','.XXXXXXXX.','XXXXXXXXXX','XXXXXXXXXX','.XXXXXXXX.'],
 leaf:['......XXXX','...XXXXXXX','..XXXXXX.X','.XXXXXX.XX','.XXXXX.XXX','.XXXX.XXX.','.XXX.XXXX.','.XX.XXXX..','.X.XXX....','X.........'],
 coin:['..XXXX..','.X....X.','X..XX..X','X.X....X','X.X....X','X..XX..X','.X....X.','..XXXX..'],
 gifts:['..XX...XX..','.X..X.X..X.','.X...X...X.','..XXXXXXX..','XXXXX.XXXXX','XXXXX.XXXXX','...........','.XXXX.XXXX.','.XXXX.XXXX.','.XXXX.XXXX.','.XXXX.XXXX.','.XXXX.XXXX.'],
 up:['...X...','..XXX..','.XXXXX.','XXXXXXX']};
PXI.atlasTitle=PXI.atlas;
const pxI=k=>PXI[k]?pxIcon(PXI[k]):'';
for(const e of document.querySelectorAll('.lleaf,.tleaf,#topStrip .leaf'))e.insertAdjacentHTML('afterend',pxI('leaf').replace('"pxi"','"pxi leafpx"'));
document.querySelector('#purse svg').insertAdjacentHTML('afterend',pxI('coin'));
$('flask').insertAdjacentHTML('beforeend',pxI('flask'));
$('edgeTab').insertAdjacentHTML('beforeend',pxIcon(['....XX','...XXX','..XXX.','.XXX..','XXX...','.XXX..','..XXX.','...XXX','....XX']));
$('backBtn').insertAdjacentHTML('afterbegin',pxIcon(['....XX','...XXX','..XXX.','.XXX..','XXX...','.XXX..','..XXX.','...XXX','....XX']));
document.querySelector('#dpad .base').insertAdjacentHTML('afterend','<path class="basepx" d="M56 2h38v4h4v4h4v38h38v4h4v4h4v38h-4v4h-4v4h-38v38h-4v4h-4v4h-38v-4h-4v-4h-4v-38h-38v-4h-4v-4h-4v-38h4v-4h4v-4h38v-38h4v-4h4z"/>');
for(const k of 'udlr')document.querySelector('#dpad i.'+k).innerHTML=pxI('up');
$('bBack').insertAdjacentHTML('beforeend',pxIcon(['.....XX','....XXX','...XXXX','..XXXX.','.XXXX..','XXXX...','XXX....','XXXX...','.XXXX..','..XXXX.','...XXXX','....XXX','.....XX']));
$('menuBtn').insertAdjacentHTML('beforeend',pxIcon(['XXXXXXXXXX','XXXXXXXXXX','..........','XXXXXXXXXX','XXXXXXXXXX','..........','XXXXXXXXXX','XXXXXXXXXX']));
// Sharp scaling: nearest-neighbour to a whole multiple, then a smooth fit to the screen.
// Pixel art Terra (every size but the 384px paintings) keep square, even pixels when enlarged:
// first to a whole multiple with hard edges, then smoothly down to the exact size.
const sharpArts=new Map();
function sharpArt(art,w){
 if(art.width===384||w<=art.width)return art;
 const k=Math.min(6,Math.ceil(w/art.width-.02));if(k<2)return art;
 let e=sharpArts.get(art);if(e)sharpArts.delete(art);
 if(!e||e.k!==k){const c=document.createElement('canvas');c.width=c.height=art.width*k;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(art,0,0,c.width,c.height);e={k,c}}
 sharpArts.set(art,e);while(sharpArts.size>8)sharpArts.delete(sharpArts.keys().next().value);return e.c;
}
// Cards (cards.png: one 48x64 picture per kind). Enlarged to whole pixels once, then turned and scaled.
const cardSheet=new Image();cardSheet.onload=()=>{if(ex)ex.redraw()};cardSheet.src='cards.png';
const cardCv=[];
function cardPic(k,glow){
 if(!cardSheet.complete||!cardSheet.naturalWidth)return null;const key=k*32+glow;let c=cardCv[key];
 if(!c){const z=6;c=cardCv[key]=document.createElement('canvas');c.width=48*z;c.height=64*z;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(cardSheet,k*48,0,48,64,0,0,48*z,64*z);
  if(glow){x.globalCompositeOperation='source-atop';x.fillStyle=glow>16?'rgba(150,140,125,.72)':`rgba(255,255,255,${glow/16})`;x.fillRect(0,0,c.width,c.height)}}
 return c;
}
function drawCard(k,cx,cy,h,spin,turn,glow){
 const art=cardPic(k,glow>16?17:glow&~1);if(!art)return;const w=h*.75,c=Math.cos(spin*Math.PI/16);
 ctx.save();ctx.translate(cx,cy);ctx.rotate(turn*Math.PI/128);ctx.scale(Math.max(.06,Math.abs(c)),1);if(glow>16)ctx.globalAlpha=.6;
 ctx.imageSmoothingQuality='high';ctx.drawImage(art,-w/2,-h/2,w,h);ctx.restore();
}
const cardChip=k=>`<i class="cardpic" style="background-position:${k*100/15}% 0"></i>`;
const smallO=document.createElement('canvas');smallO.width=416;smallO.height=192;const soctx=smallO.getContext('2d');
const bigO=document.createElement('canvas');const boctx=bigO.getContext('2d');
let overImg=null;
function paint(){
 if(window.GM)GM.snap();
 AsterraFX.changed();
 if(!img)return;sctx.putImageData(img,0,0);bctx.drawImage(small,0,0,big.width,big.height);ctx.drawImage(big,0,0,canvas.width,canvas.height);
 if(!ex)return;
 const n=ex.spriteCount();if(!n){drawCozyUI();return;}
 const sx=canvas.width/416,sy=canvas.height/192,dv=new DataView(mem.buffer,ex.sprites(),n*20);
 const tv=ex.tint?ex.tint():0,tr=tv&1023,tg=(tv>>10)&1023,tb=(tv>>20)&1023,dim=tv&&!(tr===256&&tg===256&&tb===256)?`brightness(${((tr+tg+tb)/768).toFixed(2)})${tr>tb+40?' sepia(0.35)':''}${tb>tr+40?' hue-rotate(12deg) saturate(0.8)':''}`:'';
 for(let i=0;i<n;i++){const o=i*20,id=dv.getInt16(o,true),x=dv.getInt16(o+2,true),y=dv.getInt16(o+4,true),size=dv.getInt16(o+6,true),
  mirror=dv.getUint8(o+8),shiny=dv.getUint8(o+9),tint=dv.getUint8(o+10),cl=dv.getInt16(o+12,true),cr=dv.getInt16(o+14,true),ct=dv.getInt16(o+16,true),cb=dv.getInt16(o+18,true);
  if(id>=2000){drawCard(id-2000,x*sx,y*sy,size*sy,mirror,shiny,tint);continue}
  let art=id>=1000?dollArt(id-1000):artFor(id,shiny,tint);if(!art)continue;if(id<1000)art=sharpArt(art,size*sx);const hgt=id>=1000?size*1.6:size;
  ctx.save();if(dim)ctx.filter=dim;if(id>=1000&&size*sx>=57)ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(Math.max(0,cl)*sx,Math.max(0,ct)*sy,(Math.min(416,cr)-Math.max(0,cl))*sx,(Math.min(192,cb)-Math.max(0,ct))*sy);ctx.clip();
  if(mirror){ctx.translate((x+size)*sx,y*sy);ctx.scale(-1,1);ctx.drawImage(art,0,0,size*sx,hgt*sy)}
  else ctx.drawImage(art,x*sx,y*sy,size*sx,hgt*sy);
  ctx.restore();}
 // Anything drawn over a Terra after it (a speech bubble, a particle) goes back on top.
 if(!overImg||overImg.data.buffer!==mem.buffer)overImg=new ImageData(new Uint8ClampedArray(mem.buffer,ex.overlay(),416*192*4),416,192);
 soctx.putImageData(overImg,0,0);boctx.clearRect(0,0,bigO.width,bigO.height);boctx.drawImage(smallO,0,0,bigO.width,bigO.height);ctx.drawImage(bigO,0,0,canvas.width,canvas.height);
 drawCozyUI();
}
// Cozy UI: the game hands over its panels, buttons, type tags and words, and they are
// drawn here with rounded corners and a real typeface over the frame.
const c555=c=>`rgb(${(c&31)*255/31|0},${((c>>5)&31)*255/31|0},${((c>>10)&31)*255/31|0})`;
const mix555=(a,b,t)=>{const r=v=>[(v&31)*255/31,((v>>5)&31)*255/31,((v>>10)&31)*255/31],A=r(a),B=r(b);return `rgb(${A.map((v,i)=>v+(B[i]-v)*t|0).join(',')})`};
let cozyFont='';
const arr555=c=>[(c&31)*255/31|0,((c>>5)&31)*255/31|0,((c>>10)&31)*255/31|0];
// The game's own menus and message boxes in pixel art: the same list of panels, buttons, tags and
// words, drawn on whole screen pixels. k is one art pixel, about one pixel of the game's picture.
function drawPixelUI(n){
 const sx=canvas.width/416,sy=canvas.height/192,dv=new DataView(mem.buffer,ex.uiList(),n*20),px=img&&img.data,k=Math.max(1,Math.round(sy)),R=Math.round;
 const css=a=>`rgb(${a[0]|0},${a[1]|0},${a[2]|0})`,W3=[255,255,255],K3=[0,0,0],lum=a=>a[0]*.3+a[1]*.59+a[2]*.11;
 const cs=getComputedStyle(document.documentElement),ink=pxHex(cs.getPropertyValue('--czInk')),redLip=pxHex(cs.getPropertyValue('--czRedLip'));
 const sample=(x,y)=>{x=Math.max(0,Math.min(415,x|0));y=Math.max(0,Math.min(191,y|0));const o=(y*416+x)*4;return px?[px[o],px[o+1],px[o+2]]:K3};
 const box=(c,x,y,w,h)=>{ctx.fillStyle=css(c);ctx.fillRect(x,y,w,h)};
 // the outline of a slab with stepped corners, and the cells outside the steps
 const ring=(c,X,Y,W,H,u)=>{box(c,X+2*u,Y,W-4*u,u);box(c,X+2*u,Y+H-u,W-4*u,u);box(c,X,Y+2*u,u,H-4*u);box(c,X+W-u,Y+2*u,u,H-4*u);for(const [a,b] of [[X+u,Y+u],[X+W-2*u,Y+u],[X+u,Y+H-2*u],[X+W-2*u,Y+H-2*u]])box(c,a,b,u,u)};
 const steps=(c,X,Y,W,H,u)=>{for(const [a,b,f,g] of [[X,Y,1,1],[X+W,Y,-1,1],[X,Y+H,1,-1],[X+W,Y+H,-1,-1]]){box(c,f>0?a:a-2*u,g>0?b:b-u,2*u,u);box(c,f>0?a:a-u,g>0?b+u:b-2*u,u,u)}};
 const fill=(c,X,Y,W,H,u)=>{box(c,X+2*u,Y,W-4*u,H);box(c,X+u,Y+u,W-2*u,H-2*u);box(c,X,Y+2*u,W,H-4*u)};
 const word=(t,want,lim)=>{let q=Math.max(1,want);for(;;){ctx.font=`${q*10}px "Avelune Pixel",ui-monospace,monospace`;const m=ctx.measureText(t).width;if(m<=lim||q<=Math.max(1,want*.5))return [q,m];q--}};
 ctx.save();ctx.textBaseline='alphabetic';ctx.textAlign='left';
 // Words stay inside their panel, and lines of one paragraph share one letter size.
 const item=i=>{const o=i*20;return {kind:dv.getInt16(o,true),x:dv.getInt16(o+2,true),y:dv.getInt16(o+4,true),w:dv.getInt16(o+6,true),h:dv.getInt16(o+8,true),fl:dv.getInt16(o+10,true)}};
 const panels=[],para=new Map(),lims=[];
 for(let i=0;i<n;i++){const a=item(i);if(a.kind===5){panels.push(a);continue}if(a.kind>1)continue;
  let room=a.w*1.12+3,key='';
  if(!(a.fl&5)){let best=null;for(const q of panels)if(a.x>=q.x&&a.x<q.x+q.w&&a.y>=q.y-2&&a.y<q.y+q.h&&(!best||q.w*q.h<=best.w*best.h))best=q;if(best){let edge=best.x+best.w-3;for(let j=0;j<n;j++){const z=item(j);if(z.kind<2&&!(z.fl&5)&&z.x>a.x+4&&Math.abs(z.y-a.y)<5)edge=Math.min(edge,z.x-3)}room=Math.min(a.w*1.3+3,edge-a.x);key=[best.x,best.y,a.x,a.kind].join()}}
  lims[i]=[room*sx,key];if(key){const t=cstr(dv.getUint32(i*20+16,true));const q=word(t,a.kind===1?R(k*1.35):k,room*sx)[0];para.set(key,Math.min(para.get(key)||99,q))}}
 for(let i=0;i<n;i++){const o=i*20,kind=dv.getInt16(o,true),x=dv.getInt16(o+2,true),y=dv.getInt16(o+4,true),w=dv.getInt16(o+6,true),h=dv.getInt16(o+8,true),fl=dv.getInt16(o+10,true),col=dv.getUint16(o+12,true),aux=dv.getUint16(o+14,true),tp=dv.getUint32(o+16,true);
  const X=R(x*sx),Y=R(y*sy),W=R((x+w)*sx)-X,H=R((y+h)*sy)-Y,u=Math.max(1,Math.min(k,Math.floor(Math.min(W,H)/7)));
  if(kind===5){
   const out=x>3?sample(x-3,y+(h>>1)):sample(x+w+3,y+(h>>1)),face=arr555(col),line=fl&0x100?arr555(aux):mixC(mixC(arr555(aux),face,.3),ink,.25);
   steps(out,X,Y,W,H,u);ring(line,X,Y,W,H,u);if(fl&0x100)ring(line,X+u,Y+u,W-2*u,H-2*u,u);
   else{box(mixC(face,W3,.7),X+2*u,Y+u,W-4*u,u);box(mixC(face,line,.3),X+2*u,Y+H-2*u,W-4*u,u)}
  }else if(kind===6){
   const prim=fl&1,off=fl&2,face=arr555(col),line=prim?mixC(redLip,ink,.45):mixC(arr555(aux),ink,.3),lip=prim?redLip:mixC(face,line,.45);
   ctx.globalAlpha=off?.6:1;fill(line,X,Y+2*u,W,H,u);fill(lip,X+u,Y+2*u,W-2*u,H-u,u);fill(face,X,Y,W,H,u);ring(line,X,Y,W,H,u);
   box(mixC(face,W3,prim?.35:.7),X+2*u,Y+u,W-4*u,u);ctx.globalAlpha=1;
   const fg=prim?W3:mixC(arr555(aux),face,off?.55:0),chev=(cx,dir)=>{for(let j=-3;j<=3;j++){const a=Math.abs(j);box(fg,R(cx)+(dir<0?a:-a-1)*u,R(Y+H/2-u/2)+j*u,2*u,u)}};
   if(fl&4)chev(X+7*sx,-1);if(fl&8){chev(X+4.5*sx,-1);chev(X+W-4.5*sx,1)}
  }else if(kind===3){
   const t=cstr(tp),H=R(12*sy),face=arr555(col),v=Math.max(1,R(k*.8));
   box(face,X+u,Y,W-2*u,H);box(face,X,Y+u,W,H-2*u);box(mixC(face,W3,.3),X+u,Y,W-2*u,u);box(mixC(face,K3,.22),X+u,Y+H-u,W-2*u,u);
   const [q,m]=word(t,v,W-3*u);ctx.fillStyle='#fff';ctx.fillText(t,R(X+(W-m)/2+q/2),R(Y+(H+7*q)/2));
  }else if(kind===0||kind===1){
   let t=cstr(tp).replace(/\x9b/g,'\u203a');if(!t.trim())continue;if(t==='>')t='\u203a';else if(t==='<')t='\u2039';
   const head=kind===1,[q,m]=word(t,para.get(lims[i][1])||(head?R(k*1.35):k),Math.max(6*sx,lims[i][0]));
   let Q=x*sx;if(fl&1)Q-=m-q;else if(fl&4)Q-=m/2;
   ctx.fillStyle=c555(col);ctx.fillText(t,R(Q),R((y+(head?12:8))*sy));
  }
 }
 ctx.restore();
}
function drawCozyUI(){
 if(!ex||!ex.uiCount)return;const n=ex.uiCount();if(!n)return;
 if(document.documentElement.classList.contains('px')&&(!document.fonts||document.fonts.check('10px "Avelune Pixel"')))return drawPixelUI(n);
 if(!cozyFont)cozyFont=(getComputedStyle(document.documentElement).getPropertyValue('--czSerif')||'').trim()||'Georgia, "Iowan Old Style", "Palatino Linotype", serif';
 const sx=canvas.width/416,sy=canvas.height/192,dv=new DataView(mem.buffer,ex.uiList(),n*20),px=img&&img.data;
 const sample=(x,y)=>{x=Math.max(0,Math.min(415,x|0));y=Math.max(0,Math.min(191,y|0));const o=(y*416+x)*4;return px?`rgb(${px[o]},${px[o+1]},${px[o+2]})`:'#000'};
 const chunky=document.documentElement.dataset.theme==='hearth',redLip=chunky&&(getComputedStyle(document.documentElement).getPropertyValue('--czRedLip').trim()||'#ad2a2c');
 ctx.save();ctx.textBaseline='alphabetic';
 for(let i=0;i<n;i++){const o=i*20,k=dv.getInt16(o,true),x=dv.getInt16(o+2,true),y=dv.getInt16(o+4,true),w=dv.getInt16(o+6,true),h=dv.getInt16(o+8,true),fl=dv.getInt16(o+10,true),col=dv.getUint16(o+12,true),aux=dv.getUint16(o+14,true),tp=dv.getUint32(o+16,true);
  if(k===5){ // panel: soften the corners, a fine edge and a soft drop below (Hearth: squarer, with a solid lip)
   const X=x*sx,Y=y*sy,W=w*sx,H=h*sy,r=Math.min((chunky?3:6)*sy,H/2,W/2),outside=x>3?sample(x-3,y+(h>>1)):sample(x+w+3,y+(h>>1));
   ctx.beginPath();ctx.rect(X-1,Y-1,W+2,H+2);ctx.roundRect(X,Y,W,H,r);ctx.fillStyle=outside;ctx.fill('evenodd');
   ctx.beginPath();ctx.roundRect(X,Y+(chunky?2.2:1.5)*sy,W,H,r);ctx.roundRect(X,Y,W,H,r);ctx.fillStyle=chunky?'rgba(70,55,40,.22)':'rgba(60,40,20,.10)';ctx.fill('evenodd');
   ctx.beginPath();ctx.roundRect(X+.5,Y+.5,W-1,H-1,r);if(fl&0x100){ctx.strokeStyle=c555(aux);ctx.lineWidth=2*sy;}else{ctx.strokeStyle=mix555(aux,col,.45);ctx.lineWidth=Math.max(1,.6*sy);}ctx.stroke();
  }else if(k===6){ // button pill
   const X=x*sx,Y=y*sy,W=w*sx,H=h*sy,r=chunky?3*sy:H/2,prim=fl&1,off=fl&2;
   ctx.beginPath();ctx.roundRect(X,Y+(chunky?2.2:1)*sy,W,H,r);ctx.fillStyle=chunky?(prim?redLip:'rgba(70,55,40,.3)'):'rgba(60,40,20,.12)';ctx.fill();
   ctx.beginPath();ctx.roundRect(X,Y,W,H,r);ctx.fillStyle=c555(col);ctx.globalAlpha=off?.6:1;ctx.fill();
   if(!prim){ctx.strokeStyle=mix555(aux,col,.4);ctx.lineWidth=Math.max(1,.6*sy);ctx.stroke();}ctx.globalAlpha=1;
   const fg=prim?'#fff':mix555(aux,col,off?.55:0);ctx.strokeStyle=fg;ctx.lineWidth=Math.max(1,1.3*sy);ctx.lineCap='round';ctx.lineJoin='round';
   if(fl&4){ctx.beginPath();ctx.moveTo(X+11*sx,Y+H/2-3*sy);ctx.lineTo(X+8*sx,Y+H/2);ctx.lineTo(X+11*sx,Y+H/2+3*sy);ctx.stroke();}
   if(fl&8){ctx.beginPath();ctx.moveTo(X+8*sx,Y+H/2-3*sy);ctx.lineTo(X+5*sx,Y+H/2);ctx.lineTo(X+8*sx,Y+H/2+3*sy);ctx.moveTo(X+W-8*sx,Y+H/2-3*sy);ctx.lineTo(X+W-5*sx,Y+H/2);ctx.lineTo(X+W-8*sx,Y+H/2+3*sy);ctx.stroke();}
  }else if(k===3){ // type tag
   const t=cstr(tp),X=x*sx,Y=y*sy,W=w*sx,H=12*sy;
   ctx.beginPath();ctx.roundRect(X,Y,W,H,chunky?2.5*sy:H/2);ctx.fillStyle=c555(col);ctx.fill();
   ctx.font=`600 ${8.6*sy}px ${cozyFont}`;ctx.fillStyle='#fff';ctx.textAlign='center';
   let m=ctx.measureText(t).width;if(m>W-4*sx){ctx.font=`600 ${8.6*sy*(W-4*sx)/m}px ${cozyFont}`;}
   ctx.fillText(t,X+W/2,Y+H*.74);ctx.textAlign='left';
  }else if(k===0||k===1){
   let t=cstr(tp).replace(/\x9b/g,'\u203a');if(!t.trim())continue;if(t==='<')t='\u2039';else if(t==='>')t='\u203a';
   const head=k===1,fs=(head?13.5:10.4)*sy,weight=head||(aux&0x200)?'700':(col===0x7fff||c555(col)==='rgb(255,255,255)'?'600':'500');
   ctx.font=`${weight} ${fs}px ${cozyFont}`;let m=ctx.measureText(t).width;const lim=Math.max(6,w)*sx*1.04;
   if(m>lim){ctx.font=`${weight} ${fs*lim/m}px ${cozyFont}`;m=lim;}
   let X=x*sx;if(fl&1)X-=m;else if(fl&4)X-=m/2;
   ctx.fillStyle=c555(col);ctx.fillText(t,X,(y+(head?12.5:8.2))*sy);
  }
 }
 ctx.restore();
}

// ---------- HUD widgets ----------
const cstr=p=>{if(!p)return '';const u=new Uint8Array(mem.buffer,p,200);let s='';for(let i=0;i<200&&u[i];i++)s+=String.fromCharCode(u[i]);return s};
function readHud(){
 if(!ex)return null;const v=new Int32Array(mem.buffer,ex.hud(),33);
 const x=new Int32Array(mem.buffer,ex.hud()+33*4,3);return {fx:x[0],scene:x[1],rests:x[2],look:Array.from(new Int32Array(mem.buffer,ex.hud()+144,6)),...(e=>({chain:e[0],due:e[1],ink:e[2],lens:e[3],calm:e[4],chainName:cstr(e[6]),note:e[7]?cstr(e[7]):''}))(new Int32Array(mem.buffer,ex.hud()+168,8)),mode:v[0],view:v[1],coins:v[2],lead:v[3],zone:v[4],party:Array.from(v.subarray(6,12)),hp:Array.from(v.subarray(12,18)),mx:Array.from(v.subarray(18,24)),lv:Array.from(v.subarray(24,30)),zoneName:cstr(v[30]),task:cstr(v[31]),action:cstr(v[32])};
}
let hudKey='';
let lastHud=null;
function fxScene(){const h=lastHud;if(!h||!h.fx)return null;
 const kind=document.body.classList.contains('battle')?'battle':h.scene===1&&!(h.mode===3&&h.view===0)?'field':h.scene===2?'room':h.mode===0?'title':null;
 if(window.AsterraFX)AsterraFX.rested(h.rests);
 const z=window.fxZone!=null?window.fxZone:h.zone;
 return kind?{zone:z,kind,level:h.fx,weather:ex&&ex.weather?ex.weather():0,hour:ex&&ex.dayMinute?ex.dayMinute()/60:null}:null}
function placeHud(h){
 const c=$('clock');if(c&&h.clock!=null){$('clockT').textContent=h.clock;c.className='p'+h.ph;}
 placeCozy();
}
// Strip above the picture and dock below it in portrait; overlaid on the picture in landscape.
function placeCozy(){
 const r=document.documentElement.style,cs=getComputedStyle(document.documentElement),px=v=>parseFloat(cs.getPropertyValue(v))||0;
 const st=px('--st'),sb=px('--sb'),H=innerHeight,g=gameRect||{top:0,height:H};
 if(document.body.classList.contains('portrait')){
  const sh=($('topStrip').offsetHeight||36)+8;r.setProperty('--stripT',Math.max(st+6,g.top-sh)+'px');r.setProperty('--dockB',Math.max(sb+8,H-(g.top+g.height)-66)+'px');r.setProperty('--tabY',(g.top+g.height/2)+'px');
 }else{r.setProperty('--stripT',(st+6)+'px');r.setProperty('--dockB',(sb+30)+'px');r.setProperty('--tabY','33%');}
}
function updateHud(){
 const h=readHud();if(!h)return;lastHud=h;updateTalk(h);updatePortrait(h);updateTitle(h);
 if(ex.setTouchUI)ex.setTouchUI(prefs.touchMenus?1:0);
 if(ex.setGfx)ex.setGfx(gfxBits());if(ex.setArrowColor)ex.setArrowColor(parseInt((prefs.arrowColor||'#ffd65c').slice(1),16));if(typeof ex!=='undefined'&&ex&&ex.setArrowSize)ex.setArrowSize(prefs.arrowSize||100);
 {const on=touchMenuOn();if(on!==document.body.classList.contains('touchmenu')){document.body.classList.toggle('touchmenu',on);requestAnimationFrame(placeBattleBack)}}
 if(ex.clockText){h.clock=cstr(ex.clockText());h.ph=ex.clockPhase()}
 const key=JSON.stringify(h);if(key===hudKey)return;hudKey=key;
 const show=h.view>0;document.body.classList.toggle('hud',show);document.body.classList.toggle('field',h.view===1);if(h.view!==1&&document.body.classList.contains('ringOpen'))ringClose();
 $('actA').textContent=show&&h.action?h.action:'';
 if(!show)return;
 $('coins').textContent=h.coins.toLocaleString();if(ex.itemCount){const n=ex.itemCount(4);$('flaskN').textContent=n;$('flask').classList.toggle('none',!n)}
 $('zone').textContent=h.zoneName;$('task').textContent=h.task;
 $('party').innerHTML=h.party.map((id,i)=>{if(!id)return '<div class="slot empty"></div>';
  const f=h.mx[i]?Math.max(0,h.hp[i])/h.mx[i]:0,c=f>.5?'#76d684':f>.2?'#f0cc5c':'#e0607a';
  return `<div data-i="${i}" class="slot${i===0?' lead':''}${h.hp[i]<=0?' out':''}">${iconImg(id,h.look[i])}<i><b style="width:${Math.round(f*100)}%;background:${c}"></b></i>${tbar(id)}</div>`}).join('');
 placeHud(h);updatePill(h);
}
// Lures: a small pill under the top strip. Chain: a small counter at the bottom right. Tapping the pill opens the Shade Album.
let noteSeen='';
function updatePill(h){
 const p=$('pill'),bits=[];
 const c=$('chainTag'),ct=h.chain>0?`${h.chainName} \u00d7 ${h.chain}`:'';
 if(c.textContent!==ct){c.classList.remove('bump');if(ct&&c.textContent){void c.offsetWidth;c.classList.add('bump')}c.textContent=ct}
 c.classList.toggle('on',!!ct&&h.view===1);c.classList.toggle('due',!!h.due);
 if(h.ink)bits.push(`<i><s style="background:#e26e96"></s>Shade ${h.ink}</i>`);if(h.lens)bits.push(`<i><s style="background:#e0b03c"></s>Lens ${h.lens}</i>`);if(h.calm)bits.push(`<i><s style="background:#78aa78"></s>Quiet ${h.calm}</i>`);
 const html=bits.join('');if(p.dataset.k!==html){p.dataset.k=html;p.innerHTML=html}p.classList.toggle('on',!!html&&h.view===1);
 if(h.note&&h.note!==noteSeen)toast(h.note);noteSeen=h.note;
}
$('pill').addEventListener('click',e=>{e.stopPropagation();haptic();if(ex&&ex.kitGo)ex.kitGo(9);hudKey=''});
// ---------- battle widgets ----------
const TYPES=['Drake','Dusk','Earth','Flame','Flow','Frost','Gale','Life','Metal','Plain','Spark','Spirit','Tide','Venom'];
const TCOL=[[108,78,151],[92,66,111],[146,105,65],[181,72,57],[49,130,132],[88,145,170],[85,125,151],[80,124,66],[101,117,131],[134,115,89],[159,124,43],[135,94,157],[55,107,161],[128,79,132]].map(c=>`rgb(${c})`);
const MULS={8:'×2',6:'×1.5',4:'×1',2:'×½',1:'×¼'};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tbar=id=>{const t=ex.types?ex.types(id):0,a=t>>4,c=t&15;return `<u class="tbar"><s style="background:${TCOL[a]}">${TYPES[a].slice(0,3)}</s>${c!==a?`<s style="background:${TCOL[c]}">${TYPES[c].slice(0,3)}</s>`:''}</u>`};
const chip=t=>`<span class="tchip" style="background:${TCOL[t]}">${TYPES[t]}</span>`;
const hpCol=f=>f>.5?'#5fd08a':f>.2?'#f0cc5c':'#ec5f78';
function readBattle(){
 const v=new Int32Array(mem.buffer,ex.battle(),124);if(!v[0])return null;
 const b={menu:v[1],cursor:v[2],count:v[3],canBack:v[4],kind:v[5],foe:v[6],flv:v[7],fhp:v[8],fmax:v[9],known:v[10],t1:v[11],t2:v[12],shiny:v[13],lead:v[14],lv:v[15],hp:v[16],hpMax:v[17],charge:v[18],xp:v[19],phase:v[20],foeCount:v[21],foeIndex:v[22],
  foeName:cstr(v[24]),leadName:cstr(v[25]),title:cstr(v[26]),log:cstr(v[27]),yGender:v[70],fGender:v[71],boost:v[72],myStatus:v[73],foeStatus:v[74],look:v[121],chain:v[122],lookName:cstr(v[123]),opts:[]};
 for(let i=0;i<b.count;i++)b.opts.push({id:v[28+i],type:v[34+i],mul:v[40+i],cost:v[46+i],off:v[52+i],label:cstr(v[58+i]),sub:cstr(v[64+i]),use:v[75+i],useMax:v[81+i]});
 if(v[87]){b.dbl=1;b.dCur=v[88];b.units=[0,1,2,3].map(u=>({id:v[89+u],lv:v[93+u],hp:v[97+u],mx:v[101+u],st:v[105+u],chg:v[109+u],sex:v[113+u],name:cstr(v[117+u])}))}
 return b;
}
let battleKey='',battleMenuKey='';
// The game's theme drives the page widgets: buttons, D-pad, battle chips, sheets.
let themeRev=-1;
function updateTheme(){
 if(!ex||!ex.theme)return;const v=new Uint32Array(mem.buffer,ex.theme(),16);if(v[0]===themeRev)return;themeRev=v[0];
 const c=i=>[v[i]>>16&255,v[i]>>8&255,v[i]&255],hex=i=>'#'+v[i].toString(16).padStart(6,'0'),rgb=(i,a)=>`rgba(${c(i).join(',')},${a})`;
 const classic=v[0]&1,r=document.documentElement.style;
 // order: 1 paper, 2 ink, 3 leaf, 4 gold, 5 moss, 6 faint, 7 red, 8 bar, 9 onBar, 10 edge, 11 trough, 12 stripLine
 const set=(k,x)=>r.setProperty(k,x);
 set('--bg',classic?'#0d1524':hex(8));set('--shell',classic?'#141f33':hex(1));
 set('--ink',classic?'#e8eef6':hex(9));set('--moss',hex(5));set('--petal',classic?'#efb8cc':hex(4));
 set('--accent',classic?'#345678':hex(3));set('--edgeC',classic?'#9dd3d9':hex(12));
 set('--wPaper',rgb(1,.94));set('--wInk',hex(2));set('--wLeaf',hex(3));set('--wGold',hex(4));set('--wMoss',hex(5));set('--wFaint',hex(6));
 set('--wEdge',hex(10));set('--wTrough',hex(11));set('--wLeaf2',classic||!(v[0]&2)?hex(3):hex(5));
 set('--btn',classic?'rgba(232,238,246,.16)':rgb(1,.62));set('--btnOn',classic?'rgba(239,184,204,.55)':rgb(3,.85));
 set('--line',classic?'rgba(232,238,246,.28)':rgb(12,.75));set('--glow',classic?'transparent':rgb(12,.35));
 set('--chip',classic?'rgba(14,22,40,.78)':rgb(1,.85));set('--chipSel',classic?'rgba(52,86,120,.9)':rgb(3,.92));
 set('--chipLine',classic?'rgba(255,255,255,.14)':rgb(10,.8));set('--sub',classic?'#b8c4d4':rgb(9,.7));
 set('--wCard',rgb(6,.96));set('--wLine',hex(13));set('--wLip',hex(14));set('--wHi',hex(15));set('--wBar',hex(8));set('--wOnBar',hex(9));
 if(!classic){set('--btn',rgb(6,.9));set('--btnOn',rgb(3,.95));set('--line',hex(13));set('--ink',hex(2));set('--glow','transparent');set('--chip',rgb(6,.94));set('--chipSel',rgb(3,.95));set('--sub',hex(2))}
 if(v[0]&2){set('--ink',hex(9));set('--sub',rgb(9,.7))}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=classic?'#0d1524':hex(8);
}
// Pixel gender marks drawn on the same grid as the game font.
const SEX={1:['.XXX.','X...X','X...X','X...X','.XXX.','..X..','XXXXX','..X..','..X..'],2:['....XXX','.....XX','....X.X','.XXX...','X...X..','X...X..','X...X..','.XXX...']};
function sexIcon(g){const m=SEX[g];if(!m)return '';const c=g===1?'#e0609a':'#3b82d6';let r='';
 m.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]==='X')r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`});
 return `<svg style="width:calc(${m[0].length}*var(--u,1.5px));height:calc(${m.length}*var(--u,1.5px))" viewBox="0 0 ${m[0].length} ${m.length}" shape-rendering="crispEdges" fill="${c}">${r}</svg>`}
const ST=[null,['BURN','#e0662f'],['PSN','#9a4fc4'],['CHILL','#4fb2d8'],['JOLT','#d9b021'],['DAZE','#8c7a6a']];
function stChip(s){const c=ST[s];return c?`<span class="stchip" style="background:${c[1]}">${c[0]}</span>`:''}
// Double battles: four compact cards (yours on the left, theirs on the right). In the aiming
// step the foe cards are buttons too.
function dblCards(b){
 const box=$('bDbl');const card=(u,i)=>{const d=b.units[u],mine=u<2,cls='dcard '+(mine?'mine':'foe')+(d.id?'':' gone')+(mine&&b.dCur===u?' turn':'')+(!mine&&b.menu===7&&b.cursor===u-2?' aim':'')+(!mine&&b.menu===7?' pick':'');
  const f=d.mx?d.hp/d.mx:0;
  return `<div class="${cls}" data-u="${u}"><div class="dh"><span class="bname">${esc(d.name||'—')}</span><i class="sex">${sexIcon(d.sex)}</i>${stChip(d.st)}<span class="blv">Lv ${d.lv}</span></div><div class="bhp"><b style="width:${f*100}%;background:${hpCol(f)}"></b></div>${mine?`<div class="dm"><span>HP ${d.hp}/${d.mx}</span><span class="pips">${[0,1,2].map(i=>`<i class="${i<d.chg?'on':''}"></i>`).join('')}</span></div>`:''}</div>`};
 box.innerHTML=`<div class="dcol l">${card(0)}${card(1)}</div><div class="dcol r">${card(2)}${card(3)}</div>`;
}
let battleMenuNow=-1;
function updateBattle(){
 const b=readBattle();document.body.classList.toggle('battle',!!b);if(!b){battleKey='';battleMenuNow=-1;return}
 const key=JSON.stringify(b);if(key===battleKey)return;battleKey=key;battleMenuNow=b.menu;
 document.body.classList.toggle('dbl',!!b.dbl);if(b.dbl)dblCards(b);else{
 $('yName').textContent=b.leadName;$('ySex').innerHTML=sexIcon(b.yGender);$('ySt').innerHTML=stChip(b.myStatus);{const t=ex.types?ex.types(b.lead):0,a=t>>4,c=t&15;$('yType').innerHTML=t?chip(a)+(c!==a?' '+chip(c):''):''}$('yLv').textContent='Lv '+b.lv;
 const yf=b.hpMax?b.hp/b.hpMax:0;Object.assign($('yBar').style,{width:yf*100+'%',background:hpCol(yf)});
 $('yHp').textContent=`HP ${b.hp}/${b.hpMax}`;$('yChg').innerHTML=[0,1,2].map(i=>`<i class="${i<b.charge?'on':''}"></i>`).join('');$('yXp').style.width=b.xp+'%';
 $('fTag').textContent=['WILD','WARDEN','COACH','TOWER'][b.kind]||'WILD';
 $('fName').textContent=b.foeName;$('fLook').innerHTML=(b.look?`<span class="lchip${b.look&1?' shiny':''}" style="${inkCss(b.look>>1)}">${b.look&1?'✦ ':''}${esc(b.lookName)}</span>`:'')+(b.chain>1?`<span class="cchip">Chain ×${b.chain}</span>`:'');$('fSex').innerHTML=sexIcon(b.fGender);$('fSt').innerHTML=stChip(b.foeStatus);$('fLv').textContent='Lv '+b.flv;
 const ff=b.fmax?b.fhp/b.fmax:0;Object.assign($('fBar').style,{width:ff*100+'%',background:hpCol(ff)});
 $('fType').innerHTML=b.known?chip(b.t1)+(b.t2!==b.t1?' '+chip(b.t2):''):'<span class="tchip unk" title="Beat one to learn its type">???</span>';
 $('fTeam').innerHTML=b.foeCount>1?Array.from({length:b.foeCount},(_,i)=>`<i class="${i>=b.foeIndex?'on':''}"></i>`).join(''):'';
 const nx=$('fNext');nx.textContent=b.phase===3?'Trained foe':b.phase===1?'Next: HEAVY hit':b.phase===2?'Next: resting':'Next: quick hit';if(innerHeight<480)nx.textContent=nx.textContent.replace('Next: ','');nx.className='next'+(b.phase===1?' heavy':'');
 }
 if(document.documentElement.classList.contains('px'))fitRows();
 if($('bLog').textContent!==b.log){$('bLog').textContent=b.log;requestAnimationFrame(placeBattleBack)}
 const m=$('bMenu'),grid=b.menu===1||b.menu===3||b.menu===4||b.menu===7||b.menu===8?'g2':'g3';m.classList.remove('g2','g3');m.classList.add(grid);
 m.classList.toggle('armed',!!b.boost);const mk=JSON.stringify([b.menu,b.opts,b.canBack]);
 if(mk!==battleMenuKey){battleMenuKey=mk;
  m.innerHTML=b.opts.map((o,i)=>{
   if(b.menu===4&&!o.id)return '';
   let cls='opt'+(o.off?' off':''),extra='',sub=esc(o.sub);
   if(b.dbl&&b.menu===1&&i===b.count-1)return `<div class="opt ward" data-i="${i}"><span class="on1">Ward</span><span class="sub">${sub}</span></div>`;
   if(b.menu===1){cls+=' mv';extra=`<span class="stripe" style="background:${TCOL[o.type]||'#888'}"></span>`;
    if(o.mul){cls+=' hasmul';extra+=o.mul<0?'<span class="mul mu">?</span>':`<span class="mul m${o.mul}">${MULS[o.mul]}</span>`}
    if(o.cost)sub+=`<span class="cost">${'<i></i>'.repeat(o.cost)}</span>`;if(o.useMax)extra+=`<span class="uses${o.use?o.use*4<=o.useMax?' low':'':' out'}">${o.use}/${o.useMax}</span>`;if(o.id){cls+=' canboost';extra+='<span class="boost">⇡</span>'}}
   if(b.menu===2&&o.id){cls+=' mon crd';extra=cardChip(o.id-1);o={...o,label:o.label.replace(/ Card$/,'')}}
   if(b.menu===3){cls+=' itm';if(o.id)extra=`<span class="uses">x${o.use}</span>`}
   if(b.menu===4&&o.id){cls+=' mon';extra=iconImg(ex.speciesOf(o.id),ex.lookOf(o.id));
    if(o.mul>0)sub+=` <i style="display:inline-block;width:28px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);vertical-align:middle;overflow:hidden"><b style="display:block;height:100%;width:${Math.round(100*o.cost/o.mul)}%;background:${hpCol(o.cost/o.mul)}"></b></i>`}
   const tl=b.menu===4&&o.id?tbar(o.id):'';
   return `<div class="${cls}" data-i="${i}">${extra}<span class="on1">${esc(o.label||'—')}${tl}</span>${sub?`<span class="sub">${sub}</span>`:''}</div>`}).join('');
 }
 if(b.menu===2)fitCards(m);m.classList.toggle('gitm',b.menu===3);
 for(const el of m.children)el.classList.toggle('sel',+el.dataset.i===b.cursor);
 $('bBack').classList.toggle('off',!b.canBack);placeBattleBack();
}
if(document.fonts)document.fonts.load('10px "Avelune Pixel"').then(()=>{battleKey='';battleMenuKey='';layout();placeCozy()}).catch(()=>{});   // ready before the first battle is measured
addEventListener('resize',()=>{battleKey=''});   // rows are fitted again at the new size
// Touch-menu battles: the options sit bottom right and a Back button waits just to their left.
// A crowded row (two types and a status, a long name) steps down to smaller letters until it fits.
// Card names keep clear of the card pictures: all of them step down together, in whole pixels.
function fitCards(m){if(!document.documentElement.classList.contains('px'))return;const D=window.devicePixelRatio||1,k0=Math.round(parseFloat(getComputedStyle($('battle')).getPropertyValue('--u'))*D);
 const wide=()=>[...m.querySelectorAll('.crd')].some(o=>{const t=o.querySelector('.on1'),p=o.querySelector('.cardpic');if(!t||!p)return false;const r=document.createRange();r.selectNodeContents(t);return r.getBoundingClientRect().right>p.getBoundingClientRect().left});
 m.classList.remove('smallnames','tinypics');for(let k=k0-1;k>=1&&k*10/D>=9&&wide();k--){m.style.setProperty('--crdF',k*10/D+'px');m.classList.add('smallnames')}
 if(wide()){m.classList.remove('smallnames');m.classList.add('tinypics')}}
function fitRows(){const D=window.devicePixelRatio||1,cs=getComputedStyle($('battle')),k0=Math.round(parseFloat(cs.getPropertyValue('--u'))*D);
 for(const r of document.querySelectorAll('#bYou .bhead,#bYou .bmeta,#bFoe .bhead,#bFoe .bmeta')){
  const full=()=>{const kids=[...r.children].filter(e=>e.id!=='fLook'&&e.offsetWidth),w=e=>Math.max(e.offsetWidth,e.scrollWidth),st=getComputedStyle(r);
   return st.flexWrap==='wrap'?kids.some(e=>w(e)>r.clientWidth):kids.reduce((n,e)=>n+w(e),0)+(kids.length-1)*(parseFloat(st.columnGap)||0)>r.clientWidth+.5};
  r.classList.remove('tight');for(let k=k0-1;k>=Math.round(D)&&full();k--){r.style.setProperty('--ut',k/D+'px');r.classList.add('tight')}}}
const logFit=lg=>{const D=window.devicePixelRatio||1,k0=Math.round(parseFloat(getComputedStyle($('battle')).getPropertyValue('--u'))*D);   // smaller letters in whole pixel steps
 for(let k=k0-1;k>=Math.max(1,k0*.55)&&lg.scrollHeight>lg.clientHeight+1;k--)lg.style.fontSize=k*10/D+'px'};
function placeBattleBack(){const bb=$('bBack'),r=$('bMenu').getBoundingClientRect(),lg=$('bLog');
 if(!document.body.classList.contains('landscape')){lg.style.cssText='';
  // Short upright screens: the cards slide down over the sky rather than off the top.
  const top=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--st'))||0)+8;for(const c of document.querySelectorAll('.bcard,.dcol')){c.style.marginBottom='';const t=c.getBoundingClientRect();if(t.height&&t.top<top)c.style.marginBottom=Math.floor(t.top-top)+'px'}
  if(document.documentElement.classList.contains('px'))logFit(lg)}
 else{// Landscape: the open sky between the two HP panels, under the menu button, so no Terra is covered.
  const a=$('bYou').getBoundingClientRect(),c=$('bFoe').getBoundingClientRect(),gap=c.left-a.right-20;
  if(a.width&&gap>=150){Object.assign(lg.style,{position:'fixed',left:Math.round(a.right+10)+'px',width:Math.round(gap)+'px',boxSizing:'border-box',top:Math.round(a.top)+'px',bottom:'auto',
    height:Math.round(Math.max(a.height,c.height))+'px',minHeight:'0',transform:'none',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',fontSize:''});
   // Long lines shrink until they fit the box.
   if(document.documentElement.classList.contains('px'))logFit(lg);
   else for(let k=1;k>.6&&lg.scrollHeight>lg.clientHeight+1;k-=.08)lg.style.fontSize=k.toFixed(2)+'em';}
  else if(r.width)Object.assign(lg.style,{position:'fixed',left:Math.round(r.left)+'px',width:Math.round(r.width)+'px',boxSizing:'border-box',top:'auto',bottom:Math.round(innerHeight-r.top+6)+'px',transform:'none',fontSize:'',height:'',display:'',minHeight:''});}
 if(!r.width)return;
 // Upright phones: a full-width Back bar under the options.
 if(document.body.classList.contains('portrait')){Object.assign(bb.style,{left:Math.round(r.left)+'px',top:Math.round(r.bottom+8)+'px',width:Math.round(r.width)+'px',height:'44px'});return}
 bb.style.width='';bb.style.left=Math.round(r.right+6)+'px';bb.style.top=Math.round(r.top)+'px';bb.style.height=Math.round(r.height)+'px';}
// Every battle button acts when the finger lifts. Dragging down first cancels it, and dragging a move up
// (like a keyboard key's alternate) overcharges it. The button is looked up again on each use, because
// the menu may be redrawn while it is held.
let press=null;
const pressEl=()=>press&&(press.el.isConnected?press.el:press.find());
function pressLook(state){const el=pressEl();if(el){el.classList.toggle('boosting',state===1);el.classList.toggle('cancelling',state===-1)}}
function pressStart(e,el,find,fire,boost){if(press)pressLook(0);e.preventDefault();unlockAudio();haptic();
 // Near the bottom edge there is less room to drag, so less is asked for.
 press={el,find,fire,boost,id:e.pointerId,y:e.clientY,down:Math.max(10,Math.min(24,(innerHeight-e.clientY)*.5)),state:0,menu:battleMenuNow};try{el.setPointerCapture(e.pointerId)}catch(_){}}
$('bDbl').addEventListener('pointerdown',e=>{const c=e.target.closest('.dcard.foe.pick');if(!c||!ex)return;const u=c.dataset.u;
 pressStart(e,c,()=>$('bDbl').querySelector(`.pick[data-u="${u}"]`),()=>ex.battleTap(+u-2))});
$('bBack').addEventListener('pointerdown',e=>{if(!ex)return;e.stopPropagation();pressStart(e,$('bBack'),()=>$('bBack'),()=>ex.battleTap(-2))});
$('bMenu').addEventListener('pointerdown',e=>{const el=e.target.closest('.opt');if(!el||!ex)return;const i=el.dataset.i;
 pressStart(e,el,()=>$('bMenu').querySelector(`.opt[data-i="${i}"]`),()=>ex.battleTap(+i),el.classList.contains('canboost')?()=>ex.battleBoost(+i):null)});
addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId)return;const dy=e.clientY-press.y,state=dy>press.down?-1:press.boost&&dy<-26?1:0;
 if(state!==press.state){press.state=state;if(state)haptic()}pressLook(state)});
for(const ty of ['pointerup','pointercancel'])addEventListener(ty,e=>{const h=press;if(!h||h.id!==e.pointerId)return;pressLook(0);press=null;
 if(ty!=='pointerup'||!ex||h.state<0||h.menu!==battleMenuNow)return;(h.state>0?h.boost:h.fire)()});

// ---------- full-resolution Terra art ----------
const arts=new Map(),variants=new Map(),artPending=new Set();let artQueue=[],artBusy=0;const wanted=new Set();const ART_MAX=364;
function wantArt(id,front){if(id<1||id>ART_MAX||arts.has(id)||artPending.has(id))return;artPending.add(id);if(front)artQueue.unshift(id);else artQueue.push(id);pumpArt()}
function pumpArt(){
 while(artBusy<4&&artQueue.length){const id=artQueue.shift();artBusy++;const im=new Image();im.decoding='async';
  const done=ok=>{artBusy--;artPending.delete(id);if(ok){arts.set(id,im);new Uint8Array(mem.buffer,ex.hiReady(),512)[id]=1;if(wanted.has(id)){wanted.delete(id);ex.redraw()}}pumpArt()};
  im.onload=()=>done(true);im.onerror=()=>done(false);im.src='art/'+String(id).padStart(3,'0')+'.webp'}
}
// The partner and the team first, then whatever the game asks for, then everything else when idle.
function loadArt(){
 if(!ex)return;const h=readHud();if(h)for(const id of [h.lead,...h.party])if(id)wantArt(id,false);
 setTimeout(()=>{for(let i=1;i<=ART_MAX;i++)wantArt(i,false)},6000);
}
function checkWants(){
 const w=new Uint8Array(mem.buffer,ex.hiWant(),512);
 for(let i=1;i<=ART_MAX;i++)if(w[i]){w[i]=0;wanted.add(i);wantArt(i,true)}
}
// High-resolution travellers: the game composes each figure into a 60x96 picture (see dollhi.h).
const dollCv=[],dollSeen=[];
function dollArt(e){
 if(!ex.dollHi)return null;
 const ver=new Uint32Array(mem.buffer,ex.dollVer(),64)[e];
 let c=dollCv[e];if(!c){c=dollCv[e]=document.createElement('canvas');c.width=60;c.height=96;dollSeen[e]=-1}
 if(dollSeen[e]!==ver){dollSeen[e]=ver;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(mem.buffer,ex.dollHi()+e*60*96*4,60*96*4).slice(),60,96),0,0)}
 return c;
}
// Looks (shades and shinies): bit 0 shiny, bits 1-4 which of the twelve inks. The ink table lives in
// the game (prints.h), so full-size art, icons and the small sprites all come out the same colour.
let inkT=null,prismT=null;
function inkTables(){if(!inkT&&ex&&ex.printInk){inkT=new Uint8Array(mem.buffer,ex.printInk(),130).slice();prismT=new Uint8Array(mem.buffer,ex.prismInk(),18).slice()}return inkT}
function paintLook(p,w,h,look){
 const inv=look&1,t=look>>1,T=t?inkTables():null,q=T?T.subarray(t*10,t*10+10):null,k=q?q[9]/16:0,prism=t===12;
 const L=new Uint8ClampedArray(256*3);if(q&&!prism)for(let l=0;l<256;l++)for(let i=0;i<3;i++)L[l*3+i]=l<124?q[i]+(q[3+i]-q[i])*l/124:q[3+i]+(q[6+i]-q[3+i])*(l-124)/131;
 for(let i=0,n=0;i<p.length;i+=4,n++){if(!p[i+3])continue;let r=p[i],g=p[i+1],b=p[i+2];if(inv){r=255-r;g=255-g;b=255-b}
  if(q){const l=(r*3+g*6+b)/10|0;let R,G,B;
   if(prism){const s=(((n%w)*128/w+(n/w|0)*128/h)*3)%384,a=s/64|0,f=s/64-a,c=(a+1)%6,m=[0,1,2].map(j=>prismT[a*3+j]*(1-f)+prismT[c*3+j]*f),mix=j=>l<124?q[j]+(m[j]-q[j])*l/124:m[j]+(q[6+j]-m[j])*(l-124)/131;R=mix(0);G=mix(1);B=mix(2)}
   else{R=L[l*3];G=L[l*3+1];B=L[l*3+2]}
   r+=(R-r)*k;g+=(G-g)*k;b+=(B-b)*k}
  p[i]=r;p[i+1]=g;p[i+2]=b}
}
function lookCanvas(im,look,max){
 const c=document.createElement('canvas'),s=max?Math.min(1,max/Math.max(im.width,im.height)):1;c.width=Math.max(1,im.width*s|0);c.height=Math.max(1,im.height*s|0);
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);
 if(look){const d=x.getImageData(0,0,c.width,c.height);paintLook(d.data,c.width,c.height,look);x.putImageData(d,0,0)}
 return c}
function artFor(id,look,tint){
 const im=arts.get(id);if(!im)return null;if(!look&&!tint)return im;
 const key=id+':'+look+':'+tint;let c=variants.get(key);if(c){variants.delete(key);variants.set(key,c);return c}
 if(tint&&look){const base=artFor(id,look,0);c=document.createElement('canvas');c.width=base.width;c.height=base.height;c.getContext('2d').drawImage(base,0,0)}else c=lookCanvas(im,look);
 if(tint){const x=c.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(255,255,255,${Math.min(1,tint/16)})`;x.fillRect(0,0,c.width,c.height)}
 while(variants.size>=48)variants.delete(variants.keys().next().value);variants.set(key,c);return c;
}
// Party icons in the colours each Terra is wearing. Natural ones use the icon file as it is.
const lookIcons=new Map();
function iconImg(id,look){
 const n=String(id).padStart(3,'0'),file=`icons/${n}.webp`;let src=file;
 if(look){const key=id+':'+look,got=lookIcons.get(key);if(got)src=got;
  else if(got===undefined){lookIcons.set(key,null);const im=new Image();im.onload=()=>{try{lookIcons.set(key,lookCanvas(im,look).toDataURL());hudKey='';battleMenuKey='';battleKey='';kitKey='';GM.open()&&GM.refresh()}catch(e){}};im.src=file}}
 return `<img src="${src}" alt="" onerror="this.onerror=null;this.src='art/${n}.webp'">`}
function inkCss(t){const T=inkTables();if(!T||!t)return '';if(t===12)return 'background:linear-gradient(90deg,#ec5c6e,#f0aa46,#96c850,#46bebe,#5a82e6,#b464dc);color:#fff';
 const q=T.subarray(t*10,t*10+9),l=(q[3]*3+q[4]*6+q[5])/10;return `background:rgb(${q[3]},${q[4]},${q[5]});color:${l>140?'#2c2320':'#fff'}`}
addEventListener('resize',()=>{layout();placeCozy()});addEventListener('orientationchange',()=>setTimeout(layout,120));

// ---------- party strip: drag a Terra to a new slot (the first slot leads) ----------
(function(){
 const strip=$('party');let drag=null;
 const slots=()=>[...strip.querySelectorAll('.slot[data-i]')];
 const targetAt=x=>{const s=slots();let best=0,bd=1e9;s.forEach((el,k)=>{const r=el.getBoundingClientRect(),d=Math.abs(x-(r.left+r.width/2));if(d<bd){bd=d;best=k}});return best};
 strip.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.slot[data-i]');if(!el||!lastHud||lastHud.view!==1)return;
  e.preventDefault();e.stopPropagation();strip.setPointerCapture(e.pointerId);
  const img=el.querySelector('img'),r=el.getBoundingClientRect(),g=img.cloneNode();g.className='dragGhost';
  Object.assign(g.style,{width:r.width+'px',height:r.width+'px',left:(e.clientX-r.width/2)+'px',top:(e.clientY-r.width/2)+'px'});document.body.appendChild(g);
  drag={id:e.pointerId,from:+el.dataset.i,ghost:g,el,size:r.width,moved:false,x0:e.clientX,y0:e.clientY};el.classList.add('lifted');
 });
 strip.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;
  if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>6)drag.moved=true;
  drag.ghost.style.left=(e.clientX-drag.size/2)+'px';drag.ghost.style.top=(e.clientY-drag.size/2)+'px';
  const k=targetAt(e.clientX);slots().forEach((el,j)=>el.classList.toggle('dropAt',drag.moved&&j===k&&j!==drag.from));
 });
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;d.ghost.remove();d.el.classList.remove('lifted');
  slots().forEach(el=>el.classList.remove('dropAt'));
  if(!d.moved&&e.type==='pointerup'&&d.from>0&&ex&&ex.partyMove(d.from,0)){haptic();hudKey='';toast('New lead partner');return}
  if(d.moved&&e.type==='pointerup'){const to=targetAt(e.clientX);if(to!==d.from&&ex&&ex.partyMove(d.from,to)){haptic();hudKey='';toast(to===0?'New lead partner':'Team order saved')}}};
 strip.addEventListener('pointerup',end);strip.addEventListener('pointercancel',end);
})();

// ---------- input ----------
let touchKeys=0,keyKeys=0,padKeys=0,latched=0;// latched: pressed since the last game step, so quick taps are never lost
const touchMap=new Map();// pointerId -> bits
function haptic(){if(prefs.haptic&&navigator.vibrate)try{navigator.vibrate(8)}catch(e){}}
function bitsAt(x,y){
 let bits=0;
 const d=$('dpad').getBoundingClientRect();
 const cx=d.left+d.width/2,cy=d.top+d.height/2,dx=x-cx,dy=y-cy,r=d.width/2;
 if(Math.abs(dx)<r*1.25&&Math.abs(dy)<r*1.25&&Math.hypot(dx,dy)>r*.14){
  // Four-way: the stronger axis wins, so a slightly off-centre press never adds a second direction.
  if(Math.abs(dx)>=Math.abs(dy))bits|=dx>0?BIT.RIGHT:BIT.LEFT;else bits|=dy>0?BIT.DOWN:BIT.UP;
  return bits;
 }
 for(const el of document.querySelectorAll('#pad [data-k]')){
  const q=el.getBoundingClientRect(),m=10;
  if(x>=q.left-m&&x<=q.right+m&&y>=q.top-m&&y<=q.bottom+m)bits|=BIT[el.dataset.k];
 }
 return bits;
}
function refreshTouch(){
 let b=0;for(const v of touchMap.values())b|=v;
 const nb=b&~touchKeys,DIR=BIT.UP|BIT.DOWN|BIT.LEFT|BIT.RIGHT;
 if(nb){haptic();if(nb&DIR)latched&=~DIR;latched|=nb}   // a new direction replaces one still latched from a slide
 touchKeys=b;
 const dp=$('dpad');dp.className='ctl'+(b&BIT.UP?' on-u':'')+(b&BIT.DOWN?' on-d':'')+(b&BIT.LEFT?' on-l':'')+(b&BIT.RIGHT?' on-r':'');
 for(const el of document.querySelectorAll('#pad [data-k]'))el.classList.toggle('on',!!(b&BIT[el.dataset.k]));
}
// Touch menus: on menu screens the buttons hide; a tap picks what is under the finger and a
// swipe moves the selection. The Back pill stands in for B.
const MENU_MODES=new Set([0,1,2,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29]);
function touchMenuOn(){return !!(prefs.touchMenus&&running&&lastHud&&(MENU_MODES.has(lastHud.mode)||(lastHud.mode===3&&lastHud.view===0)))}
const gest=new Map();
// Menus scroll like lists: drag a finger up to go down the list (one row per row-height dragged),
// flick to keep going, swipe sideways for the next or previous page. Steps are queued and fed
// one every other game frame so none are lost.
let pulses=[],pulseGap=false;
function pulse(k,n){for(let i=0;i<n&&pulses.length<14;i++)pulses.push(BIT[k])}
function feedPulse(){if(!pulses.length){pulseGap=false;return}if(pulseGap){pulseGap=false;return}latched|=pulses.shift();pulseGap=true}
function rowStep(){const c=$('screen').getBoundingClientRect();return Math.max(20,c.height/192*17)}
// Party screen: drag a Terra card onto another slot to swap them (slot 1 is the lead).
function partySlotAt(x,y){const c=canvas.getBoundingClientRect();const X=(x-c.left)/c.width*256,Y=(y-c.top)/c.height*192;
 for(let i=0;i<6;i++){const sx=5+(i%2)*125,sy=23+Math.floor(i/2)*46;if(X>=sx&&X<sx+121&&Y>=sy&&Y<sy+43)return i}return -1}
function gestureMove(g,x,y,t){
 if(g.slot>=0&&ex.partyDrag){if(!g.drag&&Math.hypot(x-g.x,y-g.y)>12)g.drag=true;if(g.drag){const o=partySlotAt(x,y);if(o!==g.over){g.over=o;ex.partyDrag(g.slot,o);haptic()}}}
}
function gestureEnd(g,x,y,t){
 if(g.drag){ex.partyDrag(-1,-1);if(g.over>=0&&g.over!==g.slot){ex.partySwap(g.slot,g.over);haptic()}return}
 // Menus answer taps only: no drag scrolling or swipes.
 if(Math.hypot(x-g.x,y-g.y)>24)return;
 const c=$('screen').getBoundingClientRect();if(!ex||x<c.left||x>c.right||y<c.top||y>c.bottom)return;
 if(ex.tap(Math.floor((x-c.left)/c.width*416),Math.floor((y-c.top)/c.height*192)))haptic();
}
addEventListener('pointerdown',e=>{if(e.button>0||!document.body.classList.contains('touchmenu')||e.target.closest('#talk,#menu,#menuBtn,#backBtn,#bBack,#bMenu,#party,#bDbl .pick,#dock,#topStrip,#edgeTab,#ring,#titleUI,#kitUI'))return;
 unlockAudio();gest.set(e.pointerId,{x:e.clientX,y:e.clientY,n:0,axis:'',hist:[[e.timeStamp,e.clientY]],slot:lastHud&&lastHud.mode===21?partySlotAt(e.clientX,e.clientY):-1,over:-1,drag:false})},{passive:true});
addEventListener('pointermove',e=>{const g=gest.get(e.pointerId);if(g)gestureMove(g,e.clientX,e.clientY,e.timeStamp)},{passive:true});
const pad=$('pad');
pad.addEventListener('pointerdown',e=>{if(e.target.closest('#menuBtn'))return;
 if(e.target.closest('#backBtn')&&battleMenuNow>=0){pressStart(e,$('backBtn'),()=>$('backBtn'),()=>{latched|=BIT.B});return}
 if(e.target.closest('#backBtn')){e.preventDefault();latched|=BIT.B;haptic();return}
e.preventDefault();unlockAudio();touchMap.set(e.pointerId,bitsAt(e.clientX,e.clientY));refreshTouch()},{passive:false});
addEventListener('pointermove',e=>{if(!touchMap.has(e.pointerId))return;touchMap.set(e.pointerId,bitsAt(e.clientX,e.clientY));refreshTouch()});
for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{const g=gest.get(e.pointerId);if(g){gest.delete(e.pointerId);if(t==='pointerup')gestureEnd(g,e.clientX,e.clientY,e.timeStamp)}if(touchMap.delete(e.pointerId))refreshTouch()});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
const KEYS={ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'LEFT',ArrowRight:'RIGHT',KeyW:'UP',KeyS:'DOWN',KeyA:'LEFT',KeyD:'RIGHT',KeyX:'A',KeyK:'A',Space:'A',KeyZ:'B',KeyJ:'B',Escape:'B',Enter:'START',ShiftLeft:'SELECT',ShiftRight:'SELECT',Backspace:'SELECT',KeyQ:'L',KeyE:'R'};
// Keys are tracked per physical key. Only the most recently pressed direction that is still held is sent,
// so pressing W while D is held turns at once, and letting go of W goes back to D.
const heldCodes=new Set(),dirOrder=[],DIRS=BIT.UP|BIT.DOWN|BIT.LEFT|BIT.RIGHT;
function recomputeKeys(){let b=0;for(const c of heldCodes){const v=BIT[KEYS[c]];if(!(v&DIRS))b|=v}
 if(dirOrder.length)b|=BIT[KEYS[dirOrder[dirOrder.length-1]]];keyKeys=b}
addEventListener('keydown',e=>{if($('menu').classList.contains('open')||$('quitBox').classList.contains('open'))return;const k=KEYS[e.code];if(!k)return;e.preventDefault();if(e.repeat)return;unlockAudio();
 heldCodes.add(e.code);if(BIT[k]&DIRS){const i=dirOrder.indexOf(e.code);if(i>=0)dirOrder.splice(i,1);dirOrder.push(e.code);latched=(latched&~DIRS)|BIT[k]}else latched|=BIT[k];recomputeKeys()});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(!k)return;heldCodes.delete(e.code);const i=dirOrder.indexOf(e.code);if(i>=0)dirOrder.splice(i,1);recomputeKeys()});
addEventListener('blur',()=>{keyKeys=0;heldCodes.clear();dirOrder.length=0;touchMap.clear();refreshTouch()});
function pollPads(){
 padKeys=0;if(!navigator.getGamepads)return;
 for(const g of navigator.getGamepads()){if(!g)continue;const p=i=>g.buttons[i]&&g.buttons[i].pressed;
  if(p(0))padKeys|=BIT.A;if(p(1))padKeys|=BIT.B;if(p(2))padKeys|=BIT.B;if(p(3))padKeys|=BIT.A;
  if(p(8))padKeys|=BIT.SELECT;if(p(9))padKeys|=BIT.START;if(p(4)||p(6))padKeys|=BIT.L;if(p(5)||p(7))padKeys|=BIT.R;
  if(p(12)||g.axes[1]<-.5)padKeys|=BIT.UP;if(p(13)||g.axes[1]>.5)padKeys|=BIT.DOWN;if(p(14)||g.axes[0]<-.5)padKeys|=BIT.LEFT;if(p(15)||g.axes[0]>.5)padKeys|=BIT.RIGHT;}
 if(padKeys)unlockAudio();
}

// ---------- audio (the DS sound channel: looping IMA-ADPCM at 16380 Hz) ----------
let actx=null,master=null,song=null,songKey='';
const IDX=[-1,-1,-1,-1,2,4,6,8],STEP=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
const songCache=new Map();
function decode(bytes){
 let pred=(bytes[0]|bytes[1]<<8)<<16>>16,idx=Math.min(88,bytes[2]);
 const n=(bytes.length-4)*2,out=new Float32Array(n);
 for(let i=0;i<n;i++){
  const nib=(bytes[4+(i>>1)]>>((i&1)*4))&15,st=STEP[idx];
  let diff=st>>3;if(nib&1)diff+=st>>2;if(nib&2)diff+=st>>1;if(nib&4)diff+=st;
  pred+=nib&8?-diff:diff;if(pred>32767)pred=32767;else if(pred<-32767)pred=-32767;
  idx+=IDX[nib&7];if(idx<0)idx=0;else if(idx>88)idx=88;
  out[i]=pred/32768;
 }
 return out;
}
function unlockAudio(){
 if(!actx){try{actx=new (window.AudioContext||window.webkitAudioContext)();master=actx.createGain();master.gain.value=volGain();master.connect(actx.destination)}catch(e){return}}
 if(actx.state!=='running')actx.resume().catch(()=>{});
}
function stopSong(){if(song){const s=song;song=null;try{s.g.gain.setTargetAtTime(0,actx.currentTime,.05);s.src.stop(actx.currentTime+.3)}catch(e){}}}
function playSong(addr,len,vol){
 if(!actx)return;
 const b=new Uint8Array(mem.buffer,addr,len);let h=len;for(let i=0;i<len;i+=997)h=(h*31+b[i])>>>0;
 const key=len+':'+h;let data=songCache.get(key);
 if(!data){data=decode(b);songCache.set(key,data)}
 const rate=33513982/2/1023,buf=actx.createBuffer(1,data.length,rate);buf.copyToChannel?buf.copyToChannel(data,0):buf.getChannelData(0).set(data);
 const src=actx.createBufferSource();src.buffer=buf;src.loop=true;
 const g=actx.createGain();g.gain.value=0;g.gain.setTargetAtTime(vol,actx.currentTime,.03);src.connect(g);g.connect(master);src.start();
 song={src,g};
}
// Sound effects, made here from a few soft tones (no files to load). The game reports what happened
// as bits (SFX_ in prints.h); they follow the volume slider and their own switch in Settings.
const SFXS={ // [start s, frequency, length s, loudness, wave, glide to]
 0:[[0,620,.035,.05,'triangle']],1:[[0,520,.05,.09,'triangle'],[.045,780,.07,.08,'triangle']],2:[[0,520,.05,.08,'triangle'],[.04,390,.07,.07,'triangle']],
 3:[[.16,220,.12,.26,'square',70],[.16,0,.1,.2,'noise']],4:[[.16,170,.16,.24,'sawtooth',55],[.16,0,.13,.18,'noise']],
 5:[[0,523,.09,.16,'triangle'],[.09,659,.09,.16,'triangle'],[.18,784,.09,.16,'triangle'],[.27,1047,.3,.18,'triangle']],6:[[0,392,.1,.13,'triangle',330],[.11,294,.18,.13,'triangle',220]],
 7:[[0,587,.08,.13,'triangle'],[.08,740,.08,.13,'triangle'],[.16,880,.2,.15,'triangle']],
 8:[[0,740,.1,.12,'sine'],[.07,988,.1,.12,'sine'],[.14,1319,.12,.12,'sine'],[.21,1760,.4,.13,'sine']],
 9:[[0,1568,.12,.11,'sine'],[.06,2093,.12,.11,'sine'],[.12,2637,.14,.11,'sine'],[.2,3136,.5,.12,'sine'],[.2,1568,.5,.07,'sine']],
 10:[[0,988,.06,.12,'square'],[.06,1319,.22,.1,'square']],11:[[0,659,.07,.13,'triangle'],[.07,880,.07,.13,'triangle'],[.14,1175,.18,.14,'triangle']],
 12:[[0,440,.12,.12,'sine',660],[.1,660,.2,.12,'sine',990]],13:[[0,330,.2,.18,'triangle',165],[.18,165,.35,.16,'triangle',82]],
 14:[[0,0,.16,.1,'noise'],[0,300,.2,.05,'triangle',760]],15:[[0,880,.07,.1,'triangle',1320],[.05,1320,.22,.11,'sine',1760],[0,0,.09,.12,'noise']]};
let noiseBuf=null;
function playSfx(bits){
 if(!actx||actx.state!=='running'||prefs.sfx===false||!master)return;
 if(bits&~7)bits&=~7;   // something happened: skip the plain button clicks
 for(const k in SFXS){if(!(bits>>>k&1))continue;for(const [at,fr,len,vol,wave,to] of SFXS[k]){const t=actx.currentTime+at,g=actx.createGain();let src;
  if(wave==='noise'){if(!noiseBuf){noiseBuf=actx.createBuffer(1,8000,actx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}src=actx.createBufferSource();src.buffer=noiseBuf}
  else{src=actx.createOscillator();src.type=wave;src.frequency.setValueAtTime(fr,t);if(to)src.frequency.exponentialRampToValueAtTime(to,t+len)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+len);src.connect(g);g.connect(master);src.start(t);src.stop(t+len+.03)}}
}
let boxReq=-1,pending=null;
function pollMailbox(){
 if(ex.sfxTake){const b=ex.sfxTake();if(b)playSfx(b>>>0)}
 const box=new Uint32Array(mem.buffer,ex.mailbox(),6);
 if(box[2]!==boxReq){boxReq=box[2];box[5]=box[2];
  if(!box[0]){stopSong();songKey='';pending=null}
  else{const k=box[0]+':'+box[1];if(k!==songKey){songKey=k;pending={addr:box[0],len:(box[1]+1)*4,vol:(box[3]&127)/127}}}}
 if(pending&&actx&&actx.state==='running'){stopSong();playSong(pending.addr,pending.len,pending.vol*.9);pending=null}
}
document.addEventListener('visibilitychange',()=>{if(!actx)return;if(document.hidden)actx.suspend().catch(()=>{});else actx.resume().catch(()=>{})});

// ---------- storage, team, bag and shops (menus.js) ----------
GM.init({get ex(){return ex},get mem(){return mem},canvas,store,key:'asterra.menus.v1',esc,haptic,iconImg,artFor,sharpArt,sexIcon,inkCss,TYPES,TCOL,pxIcon,pxSlab,pxSet,hx,mixC,
 unlock:()=>unlockAudio(),sfx:b=>playSfx(b),poke:()=>{hudKey='';ex.redraw()},wantArt:id=>wantArt(id,true),
 cstrLong:p=>{if(!p)return '';const u=new Uint8Array(mem.buffer);let e=p;while(u[e])e++;return new TextDecoder('latin1').decode(u.subarray(p,e))}});
// ---------- game ----------
let ex=null,mem=null,keys16=null,running=false;
const startTime=performance.now();
let lastSaveCode=null;
const env={
 saveQuit:ok=>{saveQuitFlow(ok)},
 today:()=>{if(window.__fakeDate)return window.__fakeDate;const d=new Date();return (d.getMonth()+1)*100+d.getDate()},
 ticks:()=>(Math.floor((performance.now()-startTime)*32.728)>>>0),
 frame:p=>{if(!img||img.data.buffer!==mem.buffer)img=new ImageData(new Uint8ClampedArray(mem.buffer,p,416*192*4),416,192);framed=true},
 persist:(p,n)=>{const d=new Uint8Array(mem.buffer,p,SAVE_BYTES),code=b64(d);lastSaveCode=code;if(!store.set(SAVE_KEY,code))toast('Could not store the save on this device');store.set(SAVE_TIME,String(Date.now()));cloudPush(code)}
};
let framed=false;
async function fetchBytes(url,onProgress){
 const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);
 const total=+r.headers.get('content-length')||0;
 if(!r.body||!r.body.getReader)return new Uint8Array(await r.arrayBuffer());
 const rd=r.body.getReader(),parts=[];let got=0;
 for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress(got,total)}
 const out=new Uint8Array(got);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out;
}
let loadFailed=false;
function setLoad(t,f){if(loadFailed&&f)return;if(f&&window.avLoading)avLoading.progress(f);$('loadText').textContent=t;if(f!=null)$('bar').firstElementChild.style.width=Math.round(f*100)+'%'}
async function boot(){
 layout();
 // The new Terra roster starts a fresh adventure; keep the old-roster save on this device, just in case.
 try{const old=store.get(SAVE_KEY);if(old&&store.get('asterra.save.oldroster.v1')==null)store.set('asterra.save.oldroster.v1',old)}catch(e){}
 try{
  // The module comes in two halves (hosts cap single files at 32 MiB); fetch both, then join.
  const WT=38e6,got=[0,0],show=()=>{const g=got[0]+got[1];setLoad('Loading the habitats  '+(g/1048576).toFixed(1)+' MB',Math.min(1,g/WT))};
  const halves=await Promise.all([0,1].map(i=>fetchBytes('game'+i+'.wasm',g=>{got[i]=g;show()})));
  const wasm=new Uint8Array(halves[0].length+halves[1].length);wasm.set(halves[0],0);wasm.set(halves[1],halves[0].length);
  setLoad('Waking the Weather Bell',1);
  const {instance}=await WebAssembly.instantiate(wasm,{env});
  ex=instance.exports;mem=ex.memory;
  const need=Math.max(0x06900000,mem.buffer.byteLength);if(mem.buffer.byteLength<need)mem.grow(Math.ceil((need-mem.buffer.byteLength)/65536));
  const saved=store.get(SAVE_KEY);
  if(saved)try{new Uint8Array(mem.buffer,ex.saveData(),SAVE_BYTES).set(unb64(saved).subarray(0,SAVE_BYTES))}catch(e){}
  keys16=new Uint16Array(mem.buffer,ex.keys(),1);keys16[0]=0x3ff;
  ex.init();GM.start();paint();loadArt();updateHud();updateBattle();
  setLoad('',1);const t=$('tapStart');t.style.display='block';if(window.avLoading)avLoading.ready();$('loadText').style.display='none';$('bar').style.display='none';
  const go=()=>{unlockAudio();if(window.avLoading)avLoading.leave();const l=$('loader');l.style.opacity=0;setTimeout(()=>l.remove(),420);running=true;last=performance.now();requestAnimationFrame(loop)};
  t.addEventListener('click',go,{once:true});
  addEventListener('keydown',function k(e){if(e.code==='Enter'||e.code==='Space'){removeEventListener('keydown',k);if(!running)go()}});
 }catch(e){console.error(e);loadFailed=true;if(window.avLoading)avLoading.fail();setLoad('The game could not start here: '+(e.message||e)+'. Try reloading, or a newer browser.',0)}
}
let last=0,acc=0;const FRAME=1000/59.83;
const amb=$('amb'),actxA=amb.getContext('2d');let ambN=0;
function ambient(){if(!document.body.classList.contains('bands')||(ambN++&(lastHud&&lastHud.fx===3?15:3)))return;actxA.drawImage(canvas,0,0,amb.width,amb.height)}
// Frame rate cap from the menu (0 = match the screen). The game itself always steps 60 times a second;
// extra frames on a fast screen draw the walk and camera part-way between steps.
const FPS_STEPS=[30,60,90,120,144,165,240,0];let lastPaintT=0,fpsCount=0,fpsT=0,fpsShown=0;
function loop(now){
 requestAnimationFrame(loop);
 if(!running||document.hidden||$('menu').classList.contains('open')||$('quitBox').classList.contains('open')){last=now;lastPaintT=now;return}
 {const lite=lastHud&&lastHud.fx===3,cap=lite?(prefs.fps?Math.min(prefs.fps,30):30):prefs.fps;if(cap&&now-lastPaintT<1000/cap-1.5)return;}   // Lite effects: 30 fps at most
 lastPaintT=now;fpsCount++;if(now-fpsT>=1000){fpsShown=Math.round(fpsCount*1000/(now-fpsT));fpsCount=0;fpsT=now;const v=$('fpsNow');if(v)v.textContent=fpsShown+' fps now'}
 // Lock to the display: a 60 Hz frame that arrives a little early or late still runs exactly one game step,
 // so steps never bunch up (two in one frame, none in the next), which reads as stutter.
 let dt=Math.min(100,now-last);last=now;if(Math.abs(dt-FRAME)<2.5)dt=FRAME;acc+=dt;if(Math.abs(acc-FRAME)<2.5)acc=FRAME;
 let steps=0;framed=false;
 while(acc>=FRAME&&steps<4){pollPads();feedPulse();if(GM.open()){GM.keys(touchKeys|keyKeys|padKeys,latched);latched=0;keys16[0]=0x3ff;ex.step();pollMailbox();acc-=FRAME;steps++;continue}const held=touchKeys|keyKeys|padKeys,dir=latched&DIRS?latched&DIRS:held&DIRS;keys16[0]=0x3ff&~((held|latched)&~DIRS|dir);latched=0;ex.step();pollMailbox();acc-=FRAME;steps++}
 if(steps>=4)acc=0;
 if(!framed&&acc>0.5&&ex.render)ex.render(Math.floor(acc/FRAME*256));
 if(framed){paint();ambient();updateTheme();updateHud();updateBattle();checkWants();GM.update()}
 AsterraFX.frame(canvas,fxScene());
}

// ---------- menu ----------
const menu=$('menu');
function openMenu(){menu.classList.add('open');$('touchMenus').checked=prefs.touchMenus;$('sfx').checked=prefs.sfx!==false;$('uiWorld').value=prefs.uiWorld;$('uiBattle').value=prefs.uiBattle;$('opacity').value=prefs.opacity;$('volume').value=prefs.volume??100;volLabel();$('fps').value=Math.max(0,FPS_STEPS.indexOf(prefs.fps));fpsLabel();$('haptic').checked=prefs.haptic;$('hideTouch').checked=prefs.hideTouch;syncGfx();touchMap.clear();refreshTouch()}
function closeMenu(){menu.classList.remove('open');last=performance.now()}
$('menuBtn').addEventListener('click',openMenu);$('menuBtn').addEventListener('pointerdown',e=>e.stopPropagation());
$('resume').addEventListener('click',closeMenu);
for(const t of document.querySelectorAll('#menu .tab'))t.addEventListener('click',()=>{for(const u of document.querySelectorAll('#menu .tab'))u.classList.toggle('on',u===t);for(const p of document.querySelectorAll('#menu .pane'))p.classList.toggle('on',p.id===t.dataset.tab)});
function syncGfx(){for(const c of document.querySelectorAll('#menu [data-gfx]'))c.checked=prefs.gfx[c.dataset.gfx]!==false;syncArrow()}
function syncArrow(){if($('arrowSize')){$('arrowSize').value=prefs.arrowSize||100;$('arrowSizeVal').textContent=(prefs.arrowSize||100)+'%'}const c=prefs.arrowColor||'#ffd65c';for(const b of document.querySelectorAll('#arrowSw button'))b.classList.toggle('on',b.dataset.c===c);const p=$('arrowPick');if(p)p.value=c}
function setArrow(c){prefs.arrowColor=c;savePrefs();applyGfx();syncArrow()}
for(const b of document.querySelectorAll('#arrowSw button'))b.addEventListener('click',e=>{e.preventDefault();setArrow(b.dataset.c)});
if($('arrowSize'))$('arrowSize').addEventListener('input',e=>{prefs.arrowSize=+e.target.value;savePrefs();applyGfx();syncArrow()});
if($('arrowPick'))$('arrowPick').addEventListener('input',e=>setArrow(e.target.value));
for(const c of document.querySelectorAll('#menu [data-gfx]'))c.addEventListener('change',()=>{prefs.gfx[c.dataset.gfx]=c.checked;savePrefs();applyGfx()});
for(const b of document.querySelectorAll('#menu [data-preset]'))b.addEventListener('click',()=>{const keep={arrow:prefs.gfx.arrow,banner:prefs.gfx.banner};prefs.gfx=Object.assign(Object.fromEntries(GFX_KEYS.map(k=>[k,true])),GFX_PRESETS[b.dataset.preset],keep);savePrefs();applyGfx();syncGfx()});
menu.addEventListener('click',e=>{if(e.target===menu)closeMenu()});
$('opacity').addEventListener('input',e=>{prefs.opacity=+e.target.value;savePrefs();layout()});
function volLabel(){$('volumeVal').textContent=(prefs.volume??100)+'%'}
$('volume').addEventListener('input',e=>{prefs.volume=+e.target.value;savePrefs();volLabel();if(master)master.gain.setTargetAtTime(volGain(),actx.currentTime,.02)});
$('haptic').addEventListener('change',e=>{prefs.haptic=e.target.checked;savePrefs()});
$('sfx').addEventListener('change',e=>{prefs.sfx=e.target.checked;savePrefs();if(prefs.sfx)playSfx(2)});
$('touchMenus').addEventListener('change',e=>{prefs.touchMenus=e.target.checked;savePrefs()});
function fpsLabel(){$('fpsVal').textContent=prefs.fps?prefs.fps+' fps':'Max'}
$('fps').addEventListener('input',e=>{prefs.fps=FPS_STEPS[+e.target.value];savePrefs();fpsLabel()});
for(const id of ['uiWorld','uiBattle'])$(id).addEventListener('input',e=>{prefs[id]=+e.target.value;savePrefs();layout()});
$('hideTouch').addEventListener('change',e=>{prefs.hideTouch=e.target.checked;savePrefs();layout()});
addEventListener('keydown',e=>{if(e.code==='Escape'&&menu.classList.contains('open'))closeMenu();else if(e.code==='KeyM'&&running)openMenu()});
const currentSave=()=>mem?new Uint8Array(mem.buffer,ex.saveData(),SAVE_BYTES).slice():null;
$('copySave').addEventListener('click',async()=>{const d=currentSave();if(!d)return;const code=b64(d);$('saveCode').value=code;
 try{await navigator.clipboard.writeText(code);toast('Save code copied')}catch(e){$('saveCode').select();toast('Save code is in the box below. Copy it from there')}});
$('dlSave').addEventListener('click',()=>{const d=currentSave();if(!d)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download='Avelune-web.sav';document.body.appendChild(a);a.click();a.remove();toast('If nothing downloaded, use Copy save code')});
function restore(bytes){
 if(!bytes||bytes.length<256){toast('That does not look like an Avelune save');return}
 const d=new Uint8Array(SAVE_BYTES);d.set(bytes.subarray(0,Math.min(SAVE_BYTES,bytes.length)));
 // DS saves start with the magic number of a slot record; check either slot.
 const ok=[0,256,1024].some(o=>d[o]|d[o+1]|d[o+2]|d[o+3]);
 if(!ok){toast('No Avelune save found in that file');return}
 // A restored save is the newest one, so an older cloud copy must not replace it on the restart.
 clearTimeout(cloudTimer);cloudQueued=null;store.set(SAVE_TIME,String(Date.now()));
 store.set(SAVE_KEY,b64(d));toast('Save restored. Restarting');setTimeout(()=>location.reload(),700);
}
$('pickSave').addEventListener('click',()=>$('saveFile').click());
$('saveFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f)restore(new Uint8Array(await f.arrayBuffer()))});
$('useCode').addEventListener('click',()=>{try{restore(unb64($('saveCode').value.trim()))}catch(e){toast('That save code is not complete')}});
$('fullscreen').addEventListener('click',()=>{const el=document.documentElement;(el.requestFullscreen||el.webkitRequestFullscreen||(()=>Promise.reject())).call(el).catch(()=>toast('Full screen is not available here. On iPhone, add it to your Home Screen'));closeMenu()});

// ---------- mouse (computers) ----------
// Hover selects a row, a click opens it, the wheel scrolls lists. In the field a left
// click talks or picks up (A); a right click opens the kit, and backs out of any menu.
const FIELDISH=new Set([3,13]);
function screenXY(e){const c=canvas.getBoundingClientRect();if(e.clientX<c.left||e.clientX>c.right||e.clientY<c.top||e.clientY>c.bottom)return null;return [Math.floor((e.clientX-c.left)/c.width*416),Math.floor((e.clientY-c.top)/c.height*192)]}
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!ex||!running||e.buttons)return;const p=screenXY(e);const k=p&&ex.hover?ex.hover(p[0],p[1]):0;canvas.style.cursor=k?'pointer':''},{passive:true});
addEventListener('wheel',e=>{if(!running||!lastHud||!MENU_MODES.has(lastHud.mode)||lastHud.mode===8||e.target.closest('#menu'))return;e.preventDefault();wheelAcc+=e.deltaY;const n=Math.trunc(wheelAcc/60);if(n){pulse(n>0?'DOWN':'UP',Math.min(4,Math.abs(n)));wheelAcc-=n*60}},{passive:false});
let wheelAcc=0;
// Number keys pick battle options (1 = first button).
addEventListener('keydown',e=>{if(!running||!ex||!lastHud||lastHud.mode!==8||!/^Digit[1-6]$/.test(e.code)||$('menu').classList.contains('open'))return;const el=document.querySelector('#bMenu .opt[data-i="'+(+e.code.slice(5)-1)+'"]');if(el){e.preventDefault();unlockAudio();ex.battleTap(+el.dataset.i)}});
addEventListener('mousedown',e=>{if(!running||!ex||!lastHud||e.target.closest('#menu,#menuBtn,#bMenu,#bBack,#party,button,input,label,#dock,#topStrip,#edgeTab,#ring,#titleUI,#kitUI'))return;
 const m=lastHud.mode;
 if(e.button===2){unlockAudio();latched|=FIELDISH.has(m)&&lastHud.view?BIT.START:BIT.B;return}
 if(e.button===0&&FIELDISH.has(m)&&!document.body.classList.contains('touchmenu')&&screenXY(e)){unlockAudio();latched|=BIT.A}
});

// ---------- cloud save ----------
// When the game runs as a Claude artifact, each signed-in player's save is also kept in
// their own private slot (data/users/<id>/save), so it follows them between devices.
// The first time a device connects, the cloud copy wins; after that the newer one does.
let cloudDoc=null,cloudTimer=0,cloudPending=null;
function cloudSay(t){const el=$('cloudStatus');if(el)el.textContent=t}
let cloudQueued=null;
function cloudPush(code){if(!cloudDoc){cloudPending=code;return}clearTimeout(cloudTimer);cloudQueued=code;cloudTimer=setTimeout(()=>{cloudQueued=null;cloudDoc.set({save:code,t:Date.now()}).then(()=>cloudSay('On. Your save is stored with your Claude account and follows you to any device.')).catch(()=>cloudSay('On, but the last cloud save failed. Your save is still on this device.'))},2500)}
async function cloudInit(){
 const use=window.claude&&window.claude.use;if(!use){pinInit();return}
 const timer=setTimeout(()=>cloudSay('Not available right now. Your save is kept on this device.'),15000);
 try{
  const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
  if(!db||!user){clearTimeout(timer);cloudSay('Sign in to Claude to keep your save in the cloud.');return}
  const id=await user.id();if(!id){clearTimeout(timer);cloudSay('Sign in to Claude to keep your save in the cloud.');return}
  const doc=db.doc('data/users/'+id+'/save');const snap=await doc.get();clearTimeout(timer);
  const local=store.get(SAVE_KEY),localT=+(store.get(SAVE_TIME)||0),first=!store.get(CLOUD_SYNCED);
  const data=snap.exists?snap.data():null;
  if(data&&typeof data.save==='string'&&data.save!==local&&(first||!local||(+data.t||0)>localT)){
   store.set(SAVE_KEY,data.save);store.set(SAVE_TIME,String(+data.t||Date.now()));store.set(CLOUD_SYNCED,'1');
   toast('Loading your cloud save');setTimeout(()=>location.reload(),900);return;
  }
  store.set(CLOUD_SYNCED,'1');cloudDoc=doc;
  cloudSay('On. Your save is stored with your Claude account and follows you to any device.');
  const code=cloudPending||(!data&&local);cloudPending=null;if(code)cloudPush(code);
 }catch(e){clearTimeout(timer);cloudSay('Not available right now. Your save is kept on this device.')}
}
// Outside Claude (the home screen app): a name and PIN login for a few players, backed by a
// small Supabase project. Fill in CLOUD_URL and CLOUD_KEY (the public publishable key).
const CLOUD_URL='https://gwfwayylobmyaimghvpz.supabase.co',CLOUD_KEY='sb_publishable_lyjSDf7AO-aQUZN87pN6NA_dR_Po-Qr';
const PIN_KEY='asterra.pinLogin.v1';
async function rpc(fn,args,keep){
 const h={'Content-Type':'application/json',apikey:CLOUD_KEY};if(CLOUD_KEY.startsWith('eyJ'))h.Authorization='Bearer '+CLOUD_KEY;
 const r=await fetch(CLOUD_URL.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:h,body:JSON.stringify(args),keepalive:!!keep});
 if(!r.ok)throw new Error('cloud '+r.status);return r.json();
}
function pinShow(name){$('pinBox').hidden=false;$('pinIn').hidden=!!name;$('pinOut').hidden=!name;
 cloudSay(name?'Logged in as '+name+'. Your save follows you to any device where you log in.':'Log in to keep your save in the cloud. The first time you use a name, it becomes your account.')}
async function pinInit(){
 if(!CLOUD_URL||!CLOUD_KEY){cloudSay('Off here. Open the game from its Claude link to keep your save in the cloud.');return}
 let login=null;try{login=JSON.parse(store.get(PIN_KEY)||'null')}catch(e){}
 pinShow(login&&login.name);if(login)pinSync(login,false);
}
async function pinSync(login,fresh){
 try{
  const res=await rpc('asterra_load',{p_name:login.name,p_pin:login.pin});
  if(res.status==='badpin'){store.set(PIN_KEY,'null');pinShow(null);cloudSay('That PIN does not match the name '+login.name+'.');return}
  const local=store.get(SAVE_KEY),localT=+(store.get(SAVE_TIME)||0),data=res.status==='ok'&&res.save?res:null;
  store.set(PIN_KEY,JSON.stringify(login));pinShow(login.name);
  if(data&&data.save!==local&&(fresh||!local||(+data.t||0)>localT)){
   store.set(SAVE_KEY,data.save);store.set(SAVE_TIME,String(+data.t||Date.now()));
   toast('Loading your cloud save');setTimeout(()=>location.reload(),900);return;
  }
  cloudDoc={set:(o,keep)=>rpc('asterra_store',{p_name:login.name,p_pin:login.pin,p_save:o.save,p_t:o.t},keep).then(r=>{if(r!=='ok'&&r!=='created')throw new Error(r)})};
  const code=cloudPending||(!data&&local);cloudPending=null;
  if(res.status==='new'){const r=await rpc('asterra_store',{p_name:login.name,p_pin:login.pin,p_save:local||'',p_t:Date.now()});
   if(r==='full'){cloudDoc=null;store.set(PIN_KEY,'null');pinShow(null);cloudSay('This game already has its two accounts. Check the name for typos.');return}
   if(r!=='created'&&r!=='ok'){cloudDoc=null;store.set(PIN_KEY,'null');pinShow(null);cloudSay('Names need 1 to 20 letters and PINs at least 4 digits.');return}
   toast('Account created for '+login.name);}
  else if(code)cloudPush(code);
  if(fresh)toast('Logged in as '+login.name);
 }catch(e){pinShow(login.name);cloudSay('Logged in as '+login.name+', but the cloud is not reachable right now. Your save is kept on this device.')}
}
$('pinLogin').addEventListener('click',()=>{const name=$('pinName').value.trim(),pin=$('pinCode').value.trim();if(!name||pin.length<4){toast('Enter a name and a PIN of at least 4 digits');return}cloudDoc=null;pinSync({name,pin},true)});
$('pinLogout').addEventListener('click',()=>{store.set(PIN_KEY,'null');cloudDoc=null;pinShow(null);toast('Logged out. This device keeps its own save')});
// Leaving or hiding the game sends a waiting cloud save straight away.
function cloudFlush(){if(cloudQueued&&cloudDoc){clearTimeout(cloudTimer);const code=cloudQueued;cloudQueued=null;try{cloudDoc.set({save:code,t:Date.now()},true).catch(()=>{})}catch(e){}}}
addEventListener('pagehide',cloudFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)cloudFlush()});
cloudInit();

if('serviceWorker' in navigator&&location.protocol==='https:'){
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
 // A new version took over before play started: load it now rather than next time.
 let swap=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!running&&!swap&&navigator.serviceWorker.controller){swap=true;location.reload()}});
}
// Console helpers for testing: asterraDebug.wild(id,level) meets a chosen wild Terra.
window.asterraDebug={raw:k=>ex&&ex.testLiving(k),kit:i=>ex&&ex.kitGo(i),cozy:t=>ex&&ex.setCozy(t),ovn:()=>{const a=new Uint32Array(mem.buffer,ex.overlay(),416*192);let n=0,mx=416,my=192,Mx=0,My=0;for(let i=0;i<a.length;i++)if(a[i]){n++;const x=i%416,y=i/416|0;mx=Math.min(mx,x);my=Math.min(my,y);Mx=Math.max(Mx,x);My=Math.max(My,y)}return [n,ex.spriteCount(),mx,my,Mx,My]},uiDump:()=>{const n=ex.uiCount(),dv=new DataView(mem.buffer,ex.uiList(),n*20),o=[];for(let i=0;i<n;i++)o.push([dv.getInt16(i*20,true),dv.getInt16(i*20+2,true),dv.getInt16(i*20+4,true),dv.getInt16(i*20+6,true),cstr(dv.getUint32(i*20+16,true))].join(" "));return o.join("\n")},simLog:()=>ex&&ex.simLog?cstr(ex.simLog()):"",perf:()=>{let t=performance.now();for(let i=0;i<60;i++)ex.step();const a=(performance.now()-t)/60;t=performance.now();for(let i=0;i<60;i++)ex.render(128);const b=(performance.now()-t)/60;t=performance.now();for(let i=0;i<60;i++)paint();return [a,b,(performance.now()-t)/60]},theme:t=>ex&&ex.testTheme(t),wild:(id,lv)=>ex&&ex.testWild(id,lv||10),cards:n=>ex&&ex.testCards(n),join:(id,lv)=>ex&&ex.testJoin(id,lv||8),travel:z=>ex&&ex.testTravel(z),weather:w=>ex&&ex.testWeather&&ex.testWeather(w==null?-1:w),place:(x,y)=>ex&&ex.testPlace(x,y),keeper:(z,i)=>ex&&ex.testKeeper(z,i),cosmetics:t=>ex&&ex.testCosmetics(t),relay:()=>ex&&ex.testRelay(),hud:()=>readHud(),battle:()=>ex&&readBattle(),egg:id=>ex&&ex.testEgg(id),status:(a,b)=>ex&&ex.testStatus(a,b),learn:(id,lv)=>ex&&ex.testLearn(id,lv||12),gender:id=>ex&&ex.testGender(id),tamer:()=>ex&&ex.testTamer(),pull:()=>ex&&ex.testLiving(99),date:md=>{window.__fakeDate=md},event:k=>ex&&ex.testLiving(200+k),evState:()=>ex&&ex.testLiving(210),me:()=>{const v=ex.testLiving(214);return [v>>8,v&255]},stamps:()=>ex&&ex.testLiving(211),lost:()=>ex&&ex.testLiving(212),bountyDone:()=>ex&&ex.testLiving(213),station:()=>ex&&ex.testLiving(215),quests:()=>ex&&ex.testLiving(216),qtalk:()=>ex&&ex.testLiving(217),chapter:()=>ex&&ex.testLiving(219),setch:c=>ex&&ex.testLiving(230+c),setl:(i,v)=>ex&&ex.testLiving(100000+i*256+v),duel:()=>ex&&ex.testLiving(220),win:()=>ex&&ex.testLiving(223),shop:()=>ex&&ex.testLiving(310),settings:()=>ex&&ex.testLiving(311),routes:()=>ex&&ex.testLiving(312),wander:()=>ex&&ex.testLiving(313),flee:()=>ex&&ex.testLiving(314),warden:()=>ex&&ex.testLiving(226),fight:()=>ex&&ex.testLiving(228),lead:i=>ex&&ex.testLiving(300+i),foe:()=>{const v=ex.testLiving(227);return [v>>16,v>>8&255,v&255]},toSaga:()=>ex&&ex.testLiving(224),starter:()=>ex&&ex.testLiving(225),daycare:()=>ex&&ex.testLiving(221),wearAll:()=>ex&&ex.testLiving(222),caught:id=>ex&&ex.testLiving(1000+id),hour:h=>ex&&ex.testLiving(100+h),living:()=>ex&&Array.from({length:9},(_,k)=>{const v=ex.testLiving(k);return v?[(v>>8&255)-64,(v&255)-64,v>>16]:null})};
// Save and quit (field kit): the game has just written its save. Check the stored copy matches,
// push the Claude account copy straight away, then say it is safe to close.
async function saveQuitFlow(ok){
 const box=$('quitBox'),title=$('quitTitle'),msg=$('quitMsg');
 title.textContent='Saving...';msg.textContent='Checking your save.';box.classList.add('open');stopSong();
 const code=lastSaveCode,local=!!(ok&&code&&store.get(SAVE_KEY)===code);
 let cloud=null;
 if(local&&cloudDoc){clearTimeout(cloudTimer);cloudQueued=null;
  try{await Promise.race([cloudDoc.set({save:code,t:Date.now()}),new Promise((_,no)=>setTimeout(no,8000))]);cloud=true}catch(e){cloud=false}}
 if(!local){title.textContent='Not saved';msg.textContent='The save could not be confirmed on this device. Keep playing and try again, or back up your save from the menu (\u2261 or M).';return}
 title.textContent='Saved \u2713';
 msg.textContent='Your expedition is saved on this device'+(cloud?' and with your Claude account':'')+'.'+(cloud===false?' The Claude account copy did not answer in time, so it will sync next time you play.':'')+' You can close this tab now.';
 if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
 try{window.close()}catch(e){}
}
$('quitResume').addEventListener('click',()=>{$('quitBox').classList.remove('open');songKey='';last=performance.now()});
// What the other page scripts (gifts.js) may use of the running game.
window.avGame={get ex(){return ex},ints:(p,n)=>new Int32Array(mem.buffer,p,n),str:cstr,toast,haptic,icon:pxIcon};
boot();
// ---------- cozy field UI: edge ring, quick flask, strip, dialogue portraits ----------
const RING=[['team','Team',0],['bag','Bag',7],['map','Map',2],['quests','Quests',8],['album','Shades',9],['gifts','Gifts',-2],['camp','Camp',3],['wardrobe','Wardrobe',5],['settings','Settings',-1]];
const RICON={gifts:'<path d="M4 9h16v4H4zM5.5 13v7h13v-7M12 9v11"/><path d="M12 9c-6 0-6-6-3-6 2 0 3 3 3 6zM12 9c6 0 6-6 3-6-2 0-3 3-3 6z"/>',album:'<path d="M12 3c4 5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2-6 6-11z"/><path d="M12 20V8"/>',team:'<circle cx="9" cy="9" r="3.2"/><circle cx="16.5" cy="10" r="2.6"/><path d="M3.5 19c.6-3.4 3-5 5.5-5s4.9 1.6 5.5 5M14 14.4c2.6-.6 5.6.6 6.5 4.6"/>',
bag:'<path d="M5 9h14l-1 11H6z"/><path d="M9 9V6a3 3 0 0 1 6 0v3M9 13h6"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
quests:'<path d="M6 3h10l3 3v15H6z"/><path d="M12 8v5M12 16.5v.5"/>',camp:'<path d="M12 4 3 20h18z"/><path d="M12 11l-3 9M12 11l3 9"/>',
wardrobe:'<path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3c0 2-1.8 3-4 3s-4-1-4-3z"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'};
(function(){
 const ring=$('ring'),arc=$('ringArc'),tab=$('edgeTab');
 RING.forEach(([k,label,i])=>{const d=document.createElement('div');d.className='rit';d.dataset.k=k;
  d.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${RICON[k]}</svg>${pxI(k)}${label}`;
  d.addEventListener('click',e=>{e.stopPropagation();haptic();ringClose();if(i===-2){giftsOpen();return}if(i<0){openMenu();return}if(ex&&ex.kitGo)ex.kitGo(i);hudKey=''});ring.appendChild(d)});
 window.ringOpen=()=>{if(!lastHud||lastHud.view!==1)return;unlockAudio();
  const cs=getComputedStyle(document.documentElement),px=v=>parseFloat(cs.getPropertyValue(v))||0;
  const W=innerWidth,H=innerHeight,st=px('--st'),sb=px('--sb'),sr=px('--sr');
  const cy=document.body.classList.contains('portrait')?parseFloat(cs.getPropertyValue('--tabY'))||H/2:(st+H-sb)/2;
  const K=Math.max(.1,(prefs.uiWorld||100)/100),room=Math.min(cy-st-8,H-sb-cy-8)-31*K,R=Math.max(96*Math.min(1,K),Math.min(170*K,room/Math.sin(72*Math.PI/180)));
  const n=RING.length;Object.assign(arc.style,{width:(R*2+92*K)+'px',height:(R*2+92*K)+'px',top:cy+'px',right:sr+'px'});
  [...ring.querySelectorAll('.rit')].forEach((d,j)=>{const a=(-72+j*144/(n-1))*Math.PI/180;d.style.left=(W-sr-Math.cos(a)*R)+'px';d.style.top=(cy+Math.sin(a)*R)+'px';d.style.transitionDelay=(j*22)+'ms';const z=Math.max(46,Math.min(62,(2*R*Math.sin(72/(n-1)*Math.PI/180)-5)/K));const zz=document.documentElement.classList.contains('px')?z*K:z;d.style.width=d.style.height=zz+'px';d.style.margin=(-zz/2)+'px 0 0 '+(-zz/2)+'px';d.style.fontSize=z<54?'9px':''});
  document.body.classList.add('ringOpen');ring.setAttribute('aria-hidden','false');
  // A long label widens its button to the left, where there is room.
  if(document.documentElement.classList.contains('px'))for(const d of ring.querySelectorAll('.rit')){const o=d.scrollWidth-d.clientWidth;if(o>2){const z=parseFloat(d.style.width),e=o*2+4;d.style.width=z+e+'px';d.style.marginLeft=(-z/2-e)+'px'}}
  requestAnimationFrame(()=>{arc.classList.add('on');ring.querySelectorAll('.rit').forEach(d=>d.classList.add('on'))});haptic()};
 window.ringClose=()=>{document.body.classList.remove('ringOpen');arc.classList.remove('on');ring.querySelectorAll('.rit').forEach(d=>d.classList.remove('on'));ring.setAttribute('aria-hidden','true')};
 // Hold the tab and drag onto an option; let go on it to pick it, anywhere else to hide the ring.
 // A quick tap leaves the ring open for tapping instead.
 let hold=null;const hotAt=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('#ring .rit'):null};
 const setHot=el=>ring.querySelectorAll('.rit').forEach(d=>d.classList.toggle('hot',d===el));
 tab.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();
  if(document.body.classList.contains('ringOpen')){ringClose();hold=null;return}
  hold={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,hot:null};tab.setPointerCapture(e.pointerId);ringOpen()});
 tab.addEventListener('pointermove',e=>{if(!hold)return;if(Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)hold.moved=true;
  const h=hotAt(e.clientX,e.clientY);if(h!==hold.hot){hold.hot=h;setHot(h);if(h)haptic()}});
 const release=e=>{if(!hold)return;const h=hold;hold=null;setHot(null);
  if(h.hot&&e.type==='pointerup'){h.hot.click();return}
  if(h.moved||performance.now()-h.t>450)ringClose()};
 tab.addEventListener('pointerup',release);tab.addEventListener('pointercancel',release);
 let rs=null;
 ring.addEventListener('pointerdown',e=>{rs={x:e.clientX,y:e.clientY}});
 ring.addEventListener('pointerup',e=>{if(!rs)return;const dx=e.clientX-rs.x;rs=null;if(e.target.closest('.rit'))return;if(dx>20||Math.abs(dx)<12)ringClose()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('ringOpen')){e.preventDefault();e.stopPropagation();ringClose()}},true);
 $('flask').addEventListener('click',e=>{e.stopPropagation();if(!ex||!ex.quickFlask)return;unlockAudio();const r=ex.quickFlask();hudKey='';
  toast(r>0?'Dew Flask: +'+r+' HP':r===0?'Your lead is already at full HP':r===-1?'No Dew Flasks left. Field stations sell them.':'Not right now');if(r>0)haptic()});
 $('topStrip').addEventListener('click',e=>{e.stopPropagation();$('topStrip').classList.toggle('full')});
})();
// UI themes
const COZY={meadow:6,dusk:6,seaglass:6,ember:6,hearth:6,custom:6,classic:0};   // every preset now sends its full palette (theme 6)
function syncTheme(){const t=prefs.uiTheme||'hearth';document.documentElement.dataset.theme=t==='classic'?'meadow':'hearth';applyCustomVars();if(paletted(t))sendCustomPalette();syncCustomPickers();document.documentElement.classList.toggle('cozy',t!=='classic');if(typeof ex!=='undefined'&&ex&&ex.setCozy)ex.setCozy(COZY[t]??1);document.querySelectorAll('#themeSw button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))}
function syncCustomPickers(){const box=document.getElementById('customSw');if(!box)return;const c=customColours();box.querySelectorAll('input[type=color]').forEach(i=>{i.value=toHex(c[i.dataset.k])});box.classList.toggle('on',prefs.uiTheme==='custom')}
(function buildPickers(){const box=document.getElementById('customSw');if(!box)return;
 box.innerHTML=CUSTOM_ROLES.map(([k,n])=>`<label class="cpick"><input type="color" data-k="${k}"><span>${n}</span></label>`).join('')+'<button type="button" id="customReset">Reset</button>';
 box.querySelectorAll('input[type=color]').forEach(i=>{i.addEventListener('click',e=>e.stopPropagation());i.addEventListener('input',()=>{
  // the first change switches to Custom, starting from the preset on screen plus this one
  if(prefs.uiTheme!=='custom'){prefs.uiBase=prefs.uiTheme in PRESETS?prefs.uiTheme:'hearth';prefs.uiCustom={};prefs.uiTheme='custom'}
  prefs.uiCustom=Object.assign({},prefs.uiCustom,{[i.dataset.k]:i.value});savePrefs();syncTheme()})});
 document.getElementById('customReset').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();prefs.uiCustom={};savePrefs();syncTheme()});})();
document.querySelectorAll('#themeSw button').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();prefs.uiTheme=b.dataset.t;savePrefs();syncTheme()}));syncTheme();
// Title menu drawn by the page in the cozy style; the game keeps the scenery behind it.
const TICON={play:'<path d="M8 5v14l11-7z"/>',spark:'<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',gear:RICON.settings,book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'};
const tsvg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${TICON[k]}</svg>${pxI({gear:'settings'}[k]||k)}`;
let titleKey2='',titleSet=false;
function updateTitle(h){
 if(!ex.titleState)return;if(!titleSet){titleSet=true;ex.setTitleHtml(1);if(ex.setKitHtml)ex.setKitHtml(1);syncTheme()}
 updateKit(h);
 const st=h.mode===0?ex.titleState():0,on=!!(st&1);document.body.classList.toggle('titleui',on);if(!on){titleKey2='';return}
 const save=!!(st&2),panel=(st>>2)&3,cur=st>>4,info=cstr(ex.titleInfo()),key=[st,info].join('|');if(key===titleKey2)return;titleKey2=key;
 const B=$('tBody');let html='';
 if(panel===1)html='<p>The Weather Bell rings by itself every hour. The orchards never fruit, the coast has lost its tide, and Lio has stopped answering the radio.</p><button data-p="0" class="sel">Back</button>';
 else if(panel===2)html='<p>Start a new expedition? Your current save stays until you choose a new starter, so you can still back out by reloading before then.</p><div class="row"><button data-p="0" class="sel">Start over</button><button data-p="1">Keep save</button></div>';
 else{const items=save?[['Continue','play'],['New game','spark'],['Settings','gear'],['About Avelune','book']]:[['Begin expedition','play'],['Settings','gear'],['About Avelune','book']];
  html=items.map(([t,ic],i)=>`<button data-i="${i}" class="${i===cur?'sel':''}">${tsvg(ic)}${t}</button>`).join('')+(save&&info?`<div class="info">${esc(info)}</div>`:'');}
 B.innerHTML=html;
 B.querySelectorAll('button').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();unlockAudio();haptic();ex.titlePick(b.dataset.p!=null?+b.dataset.p:+b.dataset.i);titleKey2='';hudKey=''}));
}
// Explorer's Journal menu in the cozy style.
const KITEMS=[['Partner reserve','team'],['Wild Atlas','atlas'],['Travel routes','map'],['Rest and heal','camp'],['Field handbook','book'],['Traveler wardrobe','wardrobe'],['Settings','settings'],['Item satchel','bag'],['Quests and bounties','quests'],['Shade Album','album'],['Save and quit','save']];
const KICON=Object.assign({},RICON,{album:'<path d="M12 3c4 5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2-6 6-11z"/><path d="M12 20V8"/>',atlas:TICON.book,book:'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>'});
let kitKey='';
(function(){const g=$('kGrid');KITEMS.forEach(([t,ic],i)=>{const b=document.createElement('button');b.dataset.i=i;b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${KICON[ic]}</svg>${pxI(ic)}${t}`;
 b.addEventListener('click',e=>{e.stopPropagation();unlockAudio();haptic();ex.kitPick(i);kitKey='';hudKey=''});g.appendChild(b)});
 $('kClose').addEventListener('click',e=>{e.stopPropagation();ex.kitPick(-1);kitKey=''})})();
function updateKit(h){
 const st=ex.kitState?ex.kitState():0,on=!!(st&1);document.body.classList.toggle('kitui',on);if(!on){kitKey='';return}
 const v=new Int32Array(mem.buffer,ex.kitInfo(),7),key=st+':'+Array.from(v).join(',');if(key===kitKey)return;kitKey=key;
 const n=KITEMS.length;
 document.querySelectorAll('#kGrid button').forEach((b,i)=>{b.classList.toggle('sel',i===st>>1);b.style.display=i<n?'':'none'});
 const id=String(v[0]).padStart(3,'0'),img=$('kArt'),c=v[6]?artFor(v[0],v[6],0):null,src=c&&c.toDataURL?c.toDataURL():'art/'+id+'.webp';if(v[6]&&!c)kitKey='';if(img.dataset.k!==id+':'+v[6]+!!c){img.dataset.k=id+':'+v[6]+!!c;img.src=src}
 $('kLeadName').textContent=cstr(v[4]);$('kName').textContent=cstr(v[5]);
 $('kStats').innerHTML=`Lv ${v[1]} &middot; ${v[2].toLocaleString()} coins<br><b>Level cap ${v[3]}</b>`;
}
// Hand-drawn dialogue portraits: portraits/<first name>.webp, shown when that character speaks.
const PORTRAITS=['una','lio','hollis','pell','noor','kes','marrow','corran','cellwright','fenwick','tam','perrin','moss','iven','neri','vale','fen','sela','bram','orrin','juniper','taro','marisol','quill','brisk','wick','halvard','ignatia','sable'],PCOLS=6,PROWS=5;
const PALIAS={hale:'marrow',councillor:'fenwick',vey:'corran',grey:'cellwright'};
let porKey='';
// Upright phones: talk is written here, in large type under the picture, instead of in the small bubble on it.
let talkOn=false,talkKey='',talkSize=0;
function updateTalk(h){
 const el=$('talk');if(!ex.setTalkPanel)return;
 const want=document.body.classList.contains('portrait')&&prefs.touchMenus&&running&&innerHeight-gameRect.top-gameRect.height>250&&prefs.uiTheme!=='classic';
 ex.setTalkPanel(want?1:0);
 const v=new Int32Array(mem.buffer,ex.talkInfo(),10),on=!!(want&&v[0]&&(h.mode===1||h.mode===4||h.mode===10));
 if(on!==talkOn){talkOn=on;document.body.classList.toggle('talking',on);if(!on)talkKey=''}
 if(!on)return;
 const u=new Uint8Array(mem.buffer,v[2],Math.min(400,v[3]));let text='';for(const c of u){if(!c)break;text+=String.fromCharCode(c)}text=text.trimEnd();
 const name=cstr(v[1]),key=[h.mode,name,text,v[5],v[6],v[7],v[8],innerWidth,innerHeight,gameRect.top].join('|');
 if(key!==talkKey){talkKey=key;
  $('talkName').textContent=name;
  let who=(name.match(/^[A-Za-z]+/)||[''])[0].toLowerCase();who=PALIAS[who]||who;const j=PORTRAITS.indexOf(who),p=$('talkPic');p.hidden=j<0||h.mode===10;
  if(!p.hidden){const cw=66,ch=92,S=cw*2.05,col=j%PCOLS,row=Math.floor(j/PCOLS);p.style.backgroundSize=`${PCOLS*S}px ${PROWS*S}px,100% 100%`;p.style.backgroundPosition=`${-(col*S+(S-cw)/2)}px ${-(row*S)-0.04*ch}px,0 0`}
  const a=v[6]===2?[]:v[6]===1?[[cstr(v[7]),'A',1],[cstr(v[8]),'B',0]]:[[v[5]?'Next':'Continue','A',1],[h.mode===1?'Skip':'Close',h.mode===1?'START':'B',0]];
  $('talkBtns').replaceChildren(...a.map(([t,k,g])=>{const b=document.createElement('button');b.textContent=t;b.dataset.k=k;if(g)b.className='go';return b}));
  $('talkPick').replaceChildren(...(v[6]===2?[v[7],v[8]]:[]).map((q,i)=>{const b=document.createElement('button');b.textContent=cstr(q);b.dataset.i=i;return b}));
  if(v[6]===2){const b=document.createElement('button');b.textContent='Confirm';b.dataset.k='A';b.className='go';$('talkBtns').replaceChildren(b)}
  $('talkSeen').textContent='';$('talkRest').textContent=text;
  // the largest whole-pixel type that fits under the picture
  const D=Math.min(3,devicePixelRatio||1),room=innerHeight-gameRect.top-gameRect.height-22-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb'))||0);
  for(let f=Math.round(2*D);f>=Math.ceil(1.2*D);f--){el.style.setProperty('--tf',f*10/D+'px');if(el.offsetHeight<=room)break}}
 const n=v[4]>=v[3]?text.length:Math.min(text.length,v[4]);if($('talkSeen').textContent.length!==n){$('talkSeen').textContent=text.slice(0,n);$('talkRest').textContent=text.slice(n)}
 if(v[6]===2)[...$('talkPick').children].forEach((b,i)=>b.classList.toggle('sel',i===v[9]));
}
$('talk').addEventListener('click',e=>{if(!ex||!talkOn)return;unlockAudio();const b=e.target.closest('button');
 if(b&&b.dataset.i!=null){if(!b.classList.contains('sel'))latched|=+b.dataset.i?BIT.DOWN:BIT.UP;haptic();return}
 if(b){latched|=BIT[b.dataset.k];haptic();return}
 if($('talkRest').textContent)latched|=BIT.A});   // a tap on the words finishes the typing
function updatePortrait(h){
 const el=$('portrait');let key='';
 if(h.mode===4&&!talkOn&&ex.dlgInfo&&gameRect){const v=new Int32Array(mem.buffer,ex.dlgInfo(),6);
  let who=(cstr(v[5]).match(/^[A-Za-z]+/)||[''])[0].toLowerCase();who=PALIAS[who]||who;
  if(v[4]&&PORTRAITS.includes(who)){const c=canvas.getBoundingClientRect(),k=c.width/416;
   const x=v[0],y=v[1],w=v[2];key=who+':'+[x,y,w,Math.round(c.left),Math.round(c.top),Math.round(c.width)].join(',');
   if(key!==porKey){const cw=52*k,ch=82*k,S=cw*2.05,j=PORTRAITS.indexOf(who),col=j%PCOLS,row=Math.floor(j/PCOLS);
    Object.assign(el.style,{left:(c.left+(x+w-56)*k)+'px',top:(c.top+(y-14)*k)+'px',width:cw+'px',height:ch+'px',backgroundImage:'url(portraits.webp),linear-gradient(var(--czPorA,#f4dcae),var(--czPorB,#e9bf86))',backgroundSize:`${PCOLS*S}px ${PROWS*S}px,100% 100%`,backgroundPosition:`${-(col*S+(S-cw)/2)}px ${-(row*S)-0.04*ch}px,0 0`,backgroundRepeat:'no-repeat'});}}}
 if(key!==porKey){porKey=key;el.classList.toggle('on',!!key)}
}
}
addEventListener('resize',()=>requestAnimationFrame(placeBattleBack));

