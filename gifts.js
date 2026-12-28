// Playtime gifts: the panel (giftsOpen), and the button in the dock while something waits. The rules are in gifts.h.
(()=>{
const G=window.avGame,ICON=k=>`<i class="gIcon" style="--k:${k}"></i>`;
// gifts.png, 24px a cell: coins, gift, gold gift, Dew Flask, Bloom Tonic, Plain, Verdant, Azure Card, Amber Syrup, cards
const SPEC={'-1':[0,'Coins'],'-2':[9,'Fancy cards'],'-3':[1,'Medicine'],'-4':[2,'Held item'],'-5':[2,'Evolution item'],4:[3],5:[4],0:[5],1:[6],2:[7],39:[8]};
document.head.insertAdjacentHTML('beforeend',`<style>
#gifts{position:fixed;inset:0;z-index:9;display:none;align-items:center;justify-content:center;background:rgba(20,14,24,.45);font-family:var(--czSerif,inherit);color:var(--czInk,#4a3f37)}
#gifts.on{display:flex}
#gifts .gp{box-sizing:border-box;width:min(94vw,640px);max-height:calc(100dvh - 12px);overflow:auto;padding:12px 14px;background:var(--czBg1,#ece3d3);border:2px solid var(--czFrame,#4a3f37);border-radius:8px;box-shadow:0 6px 0 rgba(0,0,0,.3)}
#gifts .gh{display:flex;align-items:center;gap:10px;margin-bottom:8px}
#gifts h2{margin:0;font-size:22px;line-height:1}
#gifts .gh span{margin-left:auto;font-size:14px;opacity:.8}
#gifts button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#gClose{min-width:44px;height:36px;border-radius:6px;border:2px solid var(--czRedLip,#a02c2b);background:var(--czCoral,#e3403e);color:#fff!important;font-size:18px;font-weight:700}
#gGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#gGrid button{display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:2px;min-height:104px;padding:6px 4px;border-radius:6px;border:2px solid var(--czLine,#d2c8b8);background:var(--czCard,#f5f1e9);box-shadow:0 3px 0 var(--czLip,#c4b8a4);font-size:14px;line-height:1.15;text-align:center}
#gGrid button.gold{background:#f7e2a4;border-color:#cf9a2c;color:#4a3513}
#gGrid button.next{border-color:var(--czLeaf,#86c062)}
#gGrid button.ready{border-color:var(--czCoral,#e3403e)}
#gGrid button.ready b{background:var(--czCoral,#e3403e);color:#fff}
#gGrid button.done{opacity:.5;box-shadow:none}
#gGrid b{padding:2px 10px;border-radius:4px;font-size:15px;font-variant-numeric:tabular-nums}
.gIcon{display:block;width:48px;height:48px;background:url(gifts.png) calc(var(--k,1)*-48px) 0/480px 48px no-repeat;image-rendering:pixelated}
#gFoot{margin-top:10px;font-size:14px}
#gBar{position:relative;height:16px;margin-top:4px;border-radius:4px;background:var(--czLine,#d2c8b8);overflow:hidden}
#gBar i{display:block;height:100%;background:#e0a530}
#gGot{min-height:1.3em;margin-top:6px;font-size:15px;font-weight:700;text-align:center}
#hud #giftBtn{position:relative;display:none;width:42px;height:42px;padding:0;place-items:center;border-radius:8px;border:1.5px solid #a8781d;background:#efc355;box-shadow:0 3px 0 #a8781d;cursor:pointer}
#hud #giftBtn.on{display:grid}
#giftBtn .gIcon{width:24px;height:24px;background-size:240px 24px;background-position:-24px 0}
#giftBtn em{position:absolute;right:-7px;top:-7px;min-width:18px;height:18px;border-radius:4px;background:var(--czCoral,#e3403e);color:#fff;font-style:normal;font-size:11px!important;line-height:18px;text-align:center;border:1.5px solid #fbf6e8;box-sizing:border-box}
/* Pixel themes: the kit's slabs in place of the rounded borders */
html.px #gifts .gp{border:calc(2*var(--u)) solid transparent;border-radius:0;background:none;box-shadow:none;image-rendering:pixelated;border-image:var(--pxPanel) var(--pxS) var(--pxS) calc(var(--pxS)*1.5) fill/calc(4*var(--u)) calc(4*var(--u)) calc(6*var(--u))/0 0 calc(2*var(--u)) stretch;padding:calc(5*var(--u)) calc(7*var(--u)) calc(6*var(--u))}
html.px #gClose{border:calc(2*var(--u)) solid transparent;border-radius:0;background:none;box-shadow:none;image-rendering:pixelated;border-image:var(--pxSel) var(--pxS) var(--pxS) calc(var(--pxS)*1.75) fill/calc(4*var(--u)) calc(4*var(--u)) calc(7*var(--u))/0 0 calc(3*var(--u)) stretch;display:grid;place-items:center;margin-bottom:calc(3*var(--u))}
html.px #gClose .pxi{display:block;width:calc(9*var(--u));height:calc(9*var(--u))}html.px #gClose{font-size:0!important}
html.px #gGrid{gap:calc(4*var(--u)) calc(3*var(--u))}
html.px #gGrid button{border:calc(2*var(--u)) solid transparent;border-radius:0;background:none;box-shadow:none;image-rendering:pixelated;border-image:var(--pxCard) var(--pxS) var(--pxS) calc(var(--pxS)*1.5) fill/calc(4*var(--u)) calc(4*var(--u)) calc(6*var(--u))/0 0 calc(2*var(--u)) stretch;color:var(--czInk)}
html.px #gGrid button.next{border-image-source:var(--pxNext)}html.px #gGrid button.ready{border-image-source:var(--pxLead)}
html.px #gGrid button.gold{border-image-source:var(--pxGold);color:#4a3513}
html.px #gGrid button.gold.next{border-image-source:var(--pxGoldNext)}html.px #gGrid button.gold.ready{border-image-source:var(--pxGoldOn)}
html.px #gGrid b{border-radius:0;padding:calc(1*var(--u)) calc(5*var(--u))}
html.px #gGrid button.ready b{box-shadow:calc(-1*var(--u)) 0 var(--czCoral),var(--u) 0 var(--czCoral);margin:0 var(--u)}
html.px #gBar{box-sizing:border-box;height:calc(8*var(--u));border-radius:0;border:var(--u) solid var(--czInk);background:var(--czLine)}
html.px #gBar i{box-shadow:inset 0 var(--u) rgba(255,255,255,.4),inset 0 calc(-1*var(--u)) rgba(80,40,0,.25)}
html.px #hud #giftBtn{width:calc(27*var(--u));height:calc(27*var(--u));border:calc(2*var(--u)) solid transparent;border-radius:0;background:none;box-shadow:none;image-rendering:pixelated;border-image:var(--pxGoldBtn) var(--pxS) var(--pxS) calc(var(--pxS)*1.75) fill/calc(4*var(--u)) calc(4*var(--u)) calc(7*var(--u))/0 0 calc(3*var(--u)) stretch}
html.px #giftBtn em{border-radius:0;border:0;min-width:0;padding:0 calc(3*var(--u));height:auto;line-height:1.1;right:calc(-3*var(--u));top:calc(-3*var(--u))}
@media (max-width:480px){#gGrid{grid-template-columns:repeat(2,1fr)}#gGrid button{min-height:92px}}
@media (max-height:370px){#gifts .gp{padding:6px 10px}#gGrid{gap:5px}#gGrid button{min-height:84px;padding:3px}.gIcon{width:36px;height:36px;background-size:360px 36px;background-position:calc(var(--k,1)*-36px) 0}#gFoot{margin-top:6px}#gGot{margin-top:2px}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="gifts" role="dialog" aria-label="Gifts"><div class="gp"><div class="gh"><h2>Gifts</h2><span>Starts over each day</span><button id="gClose" aria-label="Close">X${G.icon(['XX.....XX','XXX...XXX','.XXX.XXX.','..XXXXX..','...XXX...','..XXXXX..','.XXX.XXX.','XXX...XXX','XX.....XX'])}</button></div><div id="gGrid"></div><div id="gGot" aria-live="polite"></div><div id="gFoot"><span id="gGoal"></span><div id="gBar"><i></i></div></div></div></div>`);
const box=document.getElementById('gifts'),grid=document.getElementById('gGrid'),got=document.getElementById('gGot');
const btn=document.createElement('button');btn.id='giftBtn';btn.setAttribute('aria-label','Open gifts');btn.innerHTML='<i class="gIcon"></i><em></em>';document.getElementById('dock').appendChild(btn);
let key='',ready=0;
const clock=s=>{const h=s/3600|0,m=(s/60|0)%60,p=n=>String(n).padStart(2,'0');return (h?h+':'+p(m):m)+':'+p(s%60)};
function draw(){
 const v=G.ints(G.ex.giftInfo(),28),k=v.join();if(k===key)return;key=k;
 const secs=v[0],next=[0,1,2,3,4,5,6,7].find(i=>!(v[1]>>i&1)&&secs<v[4+3*i]*60);
 [0,1,2,3,4,5,6,7].forEach(i=>{
  const min=v[4+3*i],it=v[5+3*i],n=v[6+3*i],done=v[1]>>i&1,left=min*60-secs,rdy=!done&&left<=0,[ic,label]=SPEC[it]||[1];
  const text=it===-1?n+' coins':(n>1?n+' ':'')+(label||G.str(G.ex.itemName(it)))+(!label&&n>1?'s':''),b=grid.children[i]||grid.appendChild(document.createElement('button'));
  b.className=(i>5?'gold ':'')+(done?'done':rdy?'ready':i===next?'next':'');b.disabled=!rdy;
  // The icon does not need to be rebuilt each second.
  if(b.dataset.k!==text)b.innerHTML=`<span>${text}</span>${ICON(ic)}<b></b>`,b.dataset.k=text;
  b.lastChild.textContent=done?'Taken':rdy?'Take it':clock(left);b.onclick=e=>{e.stopPropagation();take(i)};});
 document.getElementById('gGoal').textContent=`Gold gifts: ${v[2]} of ${v[3]}. The tenth brings a Shade Palette and 2 Star Lenses.`;
 document.querySelector('#gBar i').style.width=v[2]*100/v[3]+'%';}
function take(i){const t=G.str(G.ex.giftClaim(i));if(!t)return;G.haptic();got.textContent='You got '+t+'.';key='';draw();poll()}
function poll(){
 if(!G.ex||!G.ex.giftReady)return;const n=G.ex.giftReady();
 if(n!==ready){btn.classList.toggle('on',n>0);btn.lastChild.textContent=n;if(n>ready&&!box.classList.contains('on')&&document.body.classList.contains('field'))G.toast('A gift is ready');ready=n}
 if(box.classList.contains('on'))draw();}
window.giftsOpen=()=>{if(!G.ex||!G.ex.giftInfo)return;got.textContent='';key='';box.classList.add('on');draw()};
window.giftsClose=()=>box.classList.remove('on');
btn.addEventListener('click',e=>{e.stopPropagation();giftsOpen()});
document.getElementById('gClose').addEventListener('click',giftsClose);
box.addEventListener('click',e=>{if(e.target===box)giftsClose()});
for(const t of ['pointerdown','pointerup','touchstart','touchend'])box.addEventListener(t,e=>e.stopPropagation());
// While it is open the game gets no keys.
addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;e.stopImmediatePropagation();if(['Escape','KeyZ','KeyJ','Enter'].includes(e.code)&&e.target.tagName!=='BUTTON'||e.code==='Escape'){e.preventDefault();giftsClose()}},true);
setInterval(poll,1000);
})();
