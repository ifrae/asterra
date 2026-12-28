// The page's own menus: Terra storage, team, profile, bag and shops (data and rules: menus.h).
// app.js hands over what it needs in GM.init and calls GM.update after every drawn frame. A menu shows
// while the game says one of these screens is open; every button goes back to the game through menuAct.
(function(){
'use strict';
const ACT={BACK:0,STORAGE:1,PROFILE:2,PLACE:3,STORE:4,LEAD:5,RENAME:6,HOLD:7,LOOKS:8,CARD:9,EVOLVE:10,GENDER:11,SETTLE:12,TEAM:13,USE:14,USEON:15,BUY:16};
const PAGES=['','team','storage','profile','bag','shop'],BOX=25;
const CATS=[['Cards','#3f7fb5'],['Medicine','#3f9a5c'],['Held items','#74808c'],['Evolution','#8a5cb0'],['Field items','#c9822e'],['Wardrobe','#b8577f'],['Stamps','#b5493f'],['Specials','#5d7f3c']];
const RAR=['Common','Uncommon','Rare','Very Rare','Mythic','Legendary'],RCOL=['#6e6e6e','#2e883e','#2c62c4','#823eb0','#c4285c','#be8810'];   // rarityRank and rarityTint
const TINT=['#b5615a','#77853f','#4c7fa6','#8262a4','#3c8f84','#b98238'];
const STAT=['Vit','Pow','Grd','Foc','Spd'],SORTS=['Number','Name','Level','Rarity','Type',...STAT];
const SHOPS=['Field Supplies','Merchant Caravan','Town Tailor','Festival Hall'];
let A,ui,page=0,built=0,head={},terra=[],byId=new Map(),team=[],items=null,bag=[],shop=[],order={},stale=true,keysOn=false,focus=null,note='',backCv,prevPage=0;
let mem_={sort:2,teams:[],bagTab:0,big:0};   // kept on this device
const st={box:0,sel:0,q:'',f:new Set(),types:new Set(),rar:new Set(),pick:0,tab:0,bq:'',item:-1,stab:-1,row:-1,qty:1,slot:0,move:-1,lift:-1};
const $=q=>ui.querySelector(q),esc=s=>A.esc(String(s)),J=p=>JSON.parse(A.cstrLong(p));
const T=r=>({id:r[0],sp:r[1],lv:r[2],look:r[3],sex:r[4],t1:r[5],t2:r[6],rar:r[7],slot:r[8],held:r[9],stats:r.slice(10,15),name:r[15],kind:r[16],card:r[17]});
const save=()=>A.store.set(A.key,JSON.stringify(mem_));

// ---------- data ----------
function load(){
 const x=A.ex;head=J(x.menuHead());if(!items)items=new Map(J(x.menuItems()).map(i=>[i[0],{id:i[0],name:i[1],note:i[2],cat:i[3]}]));
 if(page<=4){terra=J(x.menuTerra()).map(T);byId=new Map(terra.map(t=>[t.id,t]));team=J(x.menuTeam()).map(v=>v?{t:byId.get(v[0]),id:v[0],hp:v[1],mx:v[2],xp:v[3],need:v[4]}:null)}
 if(page===4)bag=J(x.menuBag()).map(b=>({id:b[0],n:b[1],does:b[2],...items.get(b[0])}));
 if(page===5)shop=J(x.menuShop()).map(r=>({row:r[0],tab:r[1],icon:r[2],name:r[3],note:r[4],price:r[5],cur:r[6],own:r[7],state:r[8],why:r[9],most:r[10]}));
 stale=false}
function act(what,a=0,b=0,text){
 if(text!=null){const u=new Uint8Array(A.mem.buffer,A.ex.menuText(),64);u.fill(0);for(let i=0;i<Math.min(63,text.length);i++)u[i]=text.charCodeAt(i)}
 const m=A.cstrLong(A.ex.menuAct(what,a,b));stale=true;A.poke();return m}
function say(m){if(m)note=m}

// ---------- small parts ----------
const sheet={};
function icon(key,cls=''){   // 'i4' an item, 'x1' an extra, 'w3-16' a wardrobe piece
 const n=key[0]==='i'?key.slice(1):key,k=order[n];
 if(k!=null)return `<i class="gm-ic ${cls}" style="--c:${k%16};--r:${k/16|0}"></i>`;
 if(!sheet[key]){const w=key.slice(1).split('-').map(Number),d=new Uint8ClampedArray(A.mem.buffer,A.ex.menuIcon(key[0]==='w'?1:0,w[0],w[1]||0),16*20*4).slice(),c=document.createElement('canvas');c.width=c.height=24;c.getContext('2d').putImageData(new ImageData(d,16,20),4,2);sheet[key]=c.toDataURL()}
 return `<i class="gm-ic one ${cls}" style="background-image:url(${sheet[key]})"></i>`}
const types=t=>`<span class="gm-ty" style="background:${A.TCOL[t.t1]}">${A.TYPES[t.t1]}</span>`+(t.t2!==t.t1?`<span class="gm-ty" style="background:${A.TCOL[t.t2]}">${A.TYPES[t.t2]}</span>`:'');
const pic=t=>A.iconImg(t.sp,t.look);
const star=()=>A.pxIcon(['...X...','...X...','..XXX..','XXXXXXX','..XXX..','...X...','...X...']);
const marks=t=>`${t.look&1?`<em class="gm-shiny">${star()}</em>`:''}${t.look>>1?`<em class="gm-shade" style="${A.inkCss(t.look>>1)}"></em>`:''}`;
const bar=(v,m,cls='')=>{const f=m?Math.max(0,Math.min(1,v/m)):0;return `<span class="gm-bar ${cls}"><b style="width:${(f*100).toFixed(1)}%;background:${cls.includes('xp')?'#4c9be0':f>.5?'#46b56a':f>.2?'#e0ae36':'#dc5560'}"></b></span>`};
const tag=t=>{const r=t.rar;return `<span class="gm-ty" style="background:${r<0?'#5d8a3c':RCOL[r]}">${r<0?'Starter':RAR[r]}</span>`};
const btn=(a,label,cls='',x='')=>`<button class="gm-btn ${cls}" data-a="${a}" ${x}>${label}</button>`;
const PX={x:['XX...XX','XXX.XXX','.XXXXX.','..XXX..','.XXXXX.','XXX.XXX','XX...XX'],l:['...XX','..XXX','.XXX.','XXX..','.XXX.','..XXX','...XX'],r:['XX...','XXX..','.XXX.','..XXX','.XXX.','XXX..','XX...'],
 lock:['.XXX.','X...X','X...X','XXXXX','XX.XX','XX.XX','XXXXX'],g4:['XXX.XXX','XXX.XXX','XXX.XXX','.......','XXX.XXX','XXX.XXX','XXX.XXX'],g9:['XX.XX.XX','XX.XX.XX','........','XX.XX.XX','XX.XX.XX','........','XX.XX.XX','XX.XX.XX'],
 find:['.XXX...','X...X..','X...X..','X...X..','.XXXX..','....XX.','.....XX']};
const ic=k=>A.pxIcon(PX[k]);
const X=()=>`<button class="gm-btn red gm-x" data-a="back" aria-label="Close">${ic('x')}</button>`;
const search=(v,ph)=>`<label class="gm-find">${ic('find')}<input id="gmFind" type="text" value="${esc(v)}" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="20"></label>`;
const coins=()=>`<span class="gm-purse">${icon('x2','sm')}${head.coins.toLocaleString()}</span>${page===5&&(head.stamps||shop.some(r=>r.cur===1))?`<span class="gm-purse">${icon('x3','sm')}${head.stamps}</span>`:''}`;

// ---------- Terra storage ----------
function stored(){
 const q=st.q.trim().toLowerCase(),f=st.f;
 const l=terra.filter(t=>t.slot<0&&(!q||t.name.toLowerCase().includes(q)||t.kind.toLowerCase().includes(q))&&(!f.has('shiny')||t.look&1)&&(!f.has('shade')||t.look>>1)&&(!f.has('held')||t.held)
  &&(!f.has('f')&&!f.has('m')||f.has('f')&&t.sex===1||f.has('m')&&t.sex===2)&&(!st.types.size||st.types.has(t.t1)||st.types.has(t.t2))&&(!st.rar.size||st.rar.has(Math.max(-1,t.rar))));
 const s=mem_.sort,by=[()=>0,(a,b)=>a.name.localeCompare(b.name),(a,b)=>b.lv-a.lv,(a,b)=>b.rar-a.rar,(a,b)=>a.t1-b.t1||a.t2-b.t2][s]||((a,b)=>b.stats[s-5]-a.stats[s-5]);
 return l.sort((a,b)=>by(a,b)||a.sp-b.sp||a.id-b.id)}
const cell=(t,i)=>`<button class="gm-cell${t.id===st.sel?' on':''}" data-a="terra" data-id="${t.id}"><s></s>${pic(t)}<b>Lv.${t.lv}</b>${marks(t)}${t.held?icon('i'+t.held,'hold'):''}</button>`;
function partyCol(){return `<section class="gm-panel gm-party"><header><span>Party</span>${btn('teams','Teams','blue sm')}</header><div class="gm-pgrid">${team.map((m,i)=>m&&m.t?
 `<button class="gm-pcell${m.id===st.sel?' on':''}${st.pick&&st.pick!==m.id?' ask':''}" data-a="party" data-slot="${i}" data-id="${m.id}"><s></s>${pic(m.t)}<b${i?'':' class="lead"'}>Lv.${m.t.lv}</b>${marks(m.t)}${m.t.held?icon('i'+m.t.held,'hold'):''}${bar(m.hp,m.mx)}</button>`:
 `<button class="gm-pcell none${st.pick?' ask':''}" data-a="party" data-slot="${i}"><s></s><u>Free</u></button>`).join('')}</div></section>`}
function details(){
 const t=byId.get(st.sel);if(!t)return '';const d=J(A.ex.menuInfo(t.id)),inTeam=t.slot>=0,free=team.some(m=>!m);
 return `<section class="gm-panel gm-det"><header><span class="gm-nm">${esc(t.name)}</span>${A.sexIcon(t.sex)}<button class="gm-btn sm" data-a="unsel" aria-label="Back to boxes">${ic('x')}</button></header>
 <div class="gm-scroll"><div class="gm-dtop"><div class="gm-port"><canvas data-art="${t.sp}" data-look="${t.look}"></canvas></div><div><p>Lv.${t.lv} ${t.name!==t.kind?esc(t.kind):''}</p><p>${types(t)}</p><p>${tag(t)}${d.look?` <span class="gm-ty" style="${t.look>>1?A.inkCss(t.look>>1):'background:#d09a20'}">${esc(d.look)}</span>`:''}</p></div></div>
 <div class="gm-hpl"><span>HP</span>${bar(d.hp,d.mx)}<span>${d.hp}/${d.mx}</span></div>
 <div class="gm-st5">${t.stats.map((v,i)=>`<span class="${d.up===i?'up':d.down===i?'dn':''}">${STAT[i]} <b>${v}</b></span>`).join('')}</div>
 <p><b>${esc(d.ability)}</b> ${esc(d.abilityText)}</p>${t.held?`<p class="gm-hl">${icon('i'+t.held,'sm')}${esc(items.get(t.held).name)}</p>`:''}
 <p class="gm-mvs">${d.moves.map(m=>`<span style="--t:${A.TCOL[m[1]]}">${esc(m[0])}</span>`).join('')}</p></div>
 <footer>${inTeam?btn('profile','Profile','','data-slot="'+t.slot+'"')+btn('store','Store','','data-slot="'+t.slot+'"')+btn('pick',st.pick===t.id?'Cancel':'Swap','green'):btn('pick',st.pick===t.id?'Cancel':free?'Add to team':'Swap in','green')}</footer></section>`}
function filterBox(){return `<div class="gm-pop" data-pop="1"><section class="gm-panel"><header><span>Filters</span><button class="gm-btn sm" data-a="nopop" aria-label="Close">${ic('x')}</button></header><div class="gm-scroll">
 <h4>Type</h4><p>${A.TYPES.map((n,i)=>`<button class="gm-ty big${st.types.has(i)?' on':''}" style="background:${A.TCOL[i]}" data-a="ftype" data-i="${i}">${n}</button>`).join('')}</p>
 <h4>Rarity</h4><p>${['Starter',...RAR].map((n,i)=>`<button class="gm-ty big${st.rar.has(i-1)?' on':''}" style="background:${i?RCOL[i-1]:'#5d8a3c'}" data-a="frar" data-i="${i-1}">${n}</button>`).join('')}</p>
 <h4>Gender and gear</h4><p>${[['f','Female'],['m','Male'],['held','Holding an item']].map(([k,n])=>`<button class="gm-chip${st.f.has(k)?' on':''}" data-a="ff" data-k="${k}">${n}</button>`).join('')}</p></div>
 <footer>${btn('fclear','Clear all')}${btn('nopop','Done','green')}</footer></section></div>`}
function teamsBox(){return `<div class="gm-pop" data-pop="1"><section class="gm-panel"><header><span>Saved teams</span><button class="gm-btn sm" data-a="nopop" aria-label="Close">${ic('x')}</button></header><div class="gm-scroll">
 ${[0,1,2,3].map(i=>{const s=mem_.teams[i],m=s?s.map(([id,sp])=>{const t=byId.get(id);return t&&sameLine(t,sp)?t:null}).filter(Boolean):[];
  return `<div class="gm-teamrow"><b>${i+1}</b><span>${m.length?m.map(pic).join(''):'<i>Empty</i>'}</span>${btn('tsave','Save','sm','data-i="'+i+'"')}${m.length?btn('tload','Use','green sm','data-i="'+i+'"'):''}</div>`}).join('')}
 <p class="gm-dim">Save keeps your current team in that row. Saved teams stay on this device.</p></div></section></div>`}
const sameLine=(t,sp)=>t&&(t.sp===sp||t.id>=400||t.sp>=sp);
function drawStorage(){
 const l=stored(),n=Math.max(1,Math.ceil(l.length/BOX));st.box=Math.max(0,Math.min(st.box,n-1));const on=st.f.size+st.types.size+st.rar.size;
 const mine=l.slice(st.box*BOX,st.box*BOX+BOX),empty=!l.length;
 const boxes=Array.from({length:n},(_,b)=>`<button class="gm-box" data-a="box" data-i="${b}" style="--box:${TINT[b%6]}"><span>${l.slice(b*BOX,b*BOX+BOX).map(pic).join('')}</span><b>Box ${b+1}</b></button>`).join('');
 win(`<h2>Storage</h2><div class="gm-turn">${btn('boxstep',ic('l'),'sm','data-d="-1" aria-label="Previous box"')}<span>Box ${st.box+1}<small> / ${n}</small></span>${btn('boxstep',ic('r'),'sm','data-d="1" aria-label="Next box"')}</div>${search(st.q,'Search names...')}${btn('filters','Filters'+(on?` (${on})`:''),on?'blue':'')}${X()}`,
 `<div class="gm-chips"><span class="gm-count">${head.owned}/${head.max}</span>${[['shiny','Shiny'],['shade','Shade']].map(([k,t])=>`<button class="gm-chip${st.f.has(k)?' on':''}" data-a="ff" data-k="${k}">${k==='shiny'?`<em class="gm-shiny">${star()}</em>`:'<em class="gm-shade" style="background:#c8508c"></em>'}${t}</button>`).join('')}
 <button class="gm-chip${st.rar.has(4)&&st.rar.size<3?' on':''}" data-a="fmyth">Mythic+</button><button class="gm-chip" data-a="sort">Sort: ${SORTS[mem_.sort]}</button></div>
 <div class="gm-cols${st.sel?' picked':''}">${partyCol()}<section class="gm-grid25" style="--box:${TINT[st.box%6]}">${mine.map(cell).join('')}${Array.from({length:BOX-mine.length},()=>'<i class="gm-cell none"><s></s></i>').join('')}${empty?`<p class="gm-empty">${on||st.q?'Nothing in storage matches.':'Storage is empty. New catches land here when your party is full.'}</p>`:''}</section>
 ${st.sel?details():`<section class="gm-panel gm-boxes"><header><span>Boxes</span><span>${st.box+1} / ${n}</span></header><div class="gm-scroll gm-keep"></div></section>`}</div>`,
 st.pick?'Now pick '+(byId.get(st.pick)&&byId.get(st.pick).slot>=0?'a Terra from the box, or another party slot, to trade places.':'the party slot it should take.'):note||'Tap a Terra to see it. Drag it to move it.')
 keepBoxes(boxes)}
// The thumbnails of every box are one list that is kept and moved, not rebuilt for each tap.
let boxEl=null,boxHtml='';
function keepBoxes(h){const at=$('.gm-keep');if(!at)return;if(!boxEl){boxEl=document.createElement('div');boxEl.className='gm-scroll gm-boxlist'}
 if(boxHtml!==h){boxHtml=h;boxEl.innerHTML=h}
 if(at!==boxEl){at.replaceWith(boxEl);boxEl.classList.add('gm-keep')}
 [...boxEl.children].forEach((e,i)=>e.classList.toggle('on',i===st.box));
 const on=boxEl.children[st.box];if(on&&boxEl.dataset.at!==String(st.box)){boxEl.dataset.at=st.box;boxEl.scrollTop=Math.max(0,on.offsetTop-boxEl.offsetTop-8);boxEl.scrollLeft=Math.max(0,on.offsetLeft-boxEl.offsetLeft-8)}else if(boxPos){boxEl.scrollTop=boxPos[0];boxEl.scrollLeft=boxPos[1]}}
let boxPos=null;

// ---------- team ----------
function drawTeam(){
 win(`<h2>Party</h2><span class="gm-gap"></span>${btn('teams','Teams','blue')}${btn('storage','Storage','green')}${X()}`,
 `<div class="gm-team">${team.map((m,i)=>m&&m.t?`<button class="gm-card${st.lift===i?' lift':''}${st.lift>=0&&st.lift!==i?' ask':''}${m.hp<=0?' out':''}" data-a="card" data-slot="${i}" data-id="${m.id}"><span class="gm-face"><s></s>${pic(m.t)}${marks(m.t)}${m.t.held?icon('i'+m.t.held,'hold'):''}</span>
  <span class="gm-inf"><span class="gm-l1"><span class="gm-nm">${esc(m.t.name)}</span>${A.sexIcon(m.t.sex)}${i?'':'<span class="gm-lead">LEAD</span>'}<span class="gm-lv">Lv. ${m.t.lv}</span></span>
  <span class="gm-hp">${bar(m.hp,m.mx,'big')}<i>HP</i><i>${m.hp>0?m.hp+' / '+m.mx:'FAINTED'}</i></span>${m.need?bar(m.xp,m.need,'xp'):bar(1,1,'xp')}
  <span class="gm-l3"><span>${m.need?(m.need-m.xp).toLocaleString()+' XP to next level':'Top level'}</span><span class="gm-tys">${types(m.t)}</span></span></span></button>`:
  `<button class="gm-card none${st.lift>=0?' ask':''}" data-a="card" data-slot="${i}"><span>Empty slot</span><small>Tap to add a Terra from storage</small></button>`).join('')}</div>`,
 st.lift>=0?'Pick the slot to trade places with.':note||'Tap a Terra for its details. Drag to change the order; the first one leads.')}

// ---------- profile ----------
function drawProfile(){
 const m=team[head.slot];if(!m||!m.t){act(ACT.BACK);return}const t=m.t,d=J(A.ex.menuInfo(t.id));st.slot=head.slot;
 const mv=st.move>=0?d.moves[st.move]:null,top=Math.max(120,...t.stats);
 const acts=[t.slot?['lead','Make lead','']:null,['rename','Rename',''],['hold','Held item',''],A.ex.menuInfo&&t.card>=0?['card','Card','']:null,['looks','Looks',''],d.evoItem?['evolve','Evolve',d.evoReady?'green':'off']:null,d.potion?['gender','Swap gender','']:null,d.settle?['settle','To Lv '+d.settle,'']:null].filter(Boolean);
 win(`<div class="gm-turn">${btn('mate',ic('l'),'sm','data-d="-1" aria-label="Previous Terra"')}<span>${head.slot+1}<small> / ${team.filter(Boolean).length}</small></span>${btn('mate',ic('r'),'sm','data-d="1" aria-label="Next Terra"')}</div><h2>${esc(t.name)}</h2>${A.sexIcon(t.sex)}<span class="gm-gap"></span><span class="gm-lv">Lv. ${t.lv}</span>${X()}`,
 `<div class="gm-prof"><section class="gm-panel gm-hero"><div class="gm-port big" style="--box:${A.TCOL[t.t1]}"><canvas data-art="${t.sp}" data-look="${t.look}"></canvas>${t.slot?'':'<span class="gm-lead">LEAD</span>'}</div><p>${types(t)}</p><p>${tag(t)}${d.look?` <span class="gm-ty" style="${t.look>>1?A.inkCss(t.look>>1):'background:#d09a20'}">${esc(d.look)}</span>`:''}</p>${t.name!==t.kind?`<p class="gm-dim">${esc(t.kind)}</p>`:''}</section>
 <section class="gm-panel gm-nums"><div class="gm-scroll"><div class="gm-hpl"><span>HP</span>${bar(d.hp,d.mx)}<span>${d.hp}/${d.mx}</span></div><div class="gm-hpl"><span>XP</span>${d.need?bar(d.xp,d.need,'xp'):bar(1,1,'xp')}<span>${d.need?d.need-d.xp+' to go':'MAX'}</span></div>
 ${t.stats.map((v,i)=>`<div class="gm-hpl st ${d.up===i?'up':d.down===i?'dn':''}"><span>${STAT[i]}</span><span class="gm-bar"><b style="width:${Math.min(100,v/top*100)}%;background:${d.up===i?'#46b56a':d.down===i?'#dc7a60':'#d9a441'}"></b></span><span>${v}</span></div>`).join('')}
 <p><b>${esc(d.nature)}</b> nature. ${esc(d.size)} size.${d.evolves&&!d.evoItem?' It can still evolve.':''}</p><p><b>${esc(d.ability)}</b> ${esc(d.abilityText)}</p>
 <p class="gm-hl">${t.held?icon('i'+t.held,'sm')+`<span><b>${esc(items.get(t.held).name)}</b>${d.combo?` ${esc(d.combo)}: ${esc(d.comboText)}.`:''}</span>`:'<span class="gm-dim">Holding nothing</span>'}</p>${t.card>=0&&items.get(t.card)?`<p class="gm-hl">${icon('i'+t.card,'sm')}<span>${esc(items.get(t.card).name)}</span></p>`:''}${d.evoItem?`<p class="gm-hl">${icon('i'+d.evoItem,'sm')}<span>Evolves with ${esc(items.get(d.evoItem).name)}</span></p>`:''}</div></section>
 <section class="gm-panel gm-moves"><div class="gm-scroll">${d.moves.map((v,i)=>`<button class="gm-mv${st.move===i?' on':''}" data-a="move" data-i="${i}" style="--t:${A.TCOL[v[1]]}"><span><b>${esc(v[0])}</b><i>${v[8]}/${v[9]}</i></span><small>${A.TYPES[v[1]]}${v[2]?` &middot; Pow ${v[2]}`:''}${v[3]?` &middot; Cost ${v[3]}`:''}</small></button>`).join('')}</div></section></div>
 <div class="gm-acts">${acts.map(([a,l,c])=>btn(a,l,c)).join('')}</div>`,
 mv?`${mv[6]} ${mv[7]}${mv[5]&&!mv[7]?' ('+mv[5]+')':''}`:note||'Tap a move to read what it does.')}
function holdBox(){const m=team[head.slot],d=J(A.ex.menuInfo(m.id));
 return `<div class="gm-pop" data-pop="1"><section class="gm-panel"><header><span>Held item for ${esc(m.t.name)}</span><button class="gm-btn sm" data-a="nopop" aria-label="Close">${ic('x')}</button></header><div class="gm-scroll">
 ${m.t.held?`<button class="gm-rowb" data-a="give" data-h="0"><span>Take the item back</span></button>`:''}${d.holds.map(h=>`<button class="gm-rowb${h[0]===d.heldNo?' on':''}" data-a="give" data-h="${h[0]}">${icon('i'+h[1])}<span><b>${esc(items.get(h[1]).name)}</b><small>${esc(items.get(h[1]).note)}</small>${h[3]?`<small class="gm-combo">Combo: ${esc(h[3])}, ${esc(h[4])}.</small>`:''}</span><i>${h[0]===d.heldNo?'Held':'x'+h[2]}</i></button>`).join('')||'<p class="gm-dim">No held items in the bag yet. Card shops sell them.</p>'}</div></section></div>`}
function nameBox(){const t=team[head.slot].t;return `<div class="gm-pop" data-pop="1"><section class="gm-panel small"><header><span>Rename ${esc(t.kind)}</span><button class="gm-btn sm" data-a="nopop" aria-label="Close">${ic('x')}</button></header><label class="gm-find"><input id="gmName" type="text" maxlength="10" value="${esc(t.name)}" autocomplete="off" spellcheck="false"></label><p class="gm-dim">Up to 10 letters. Leave it blank for its own name. ${head.nicks} of 7 tags free.</p><footer>${btn('nopop','Cancel')}${btn('named','Save','green')}</footer></section></div>`}

// ---------- bag ----------
function tabs(list,cur,a){return `<div class="gm-tabs">${list.map(c=>`<button class="gm-tab${c===cur?' on':''}" data-a="${a}" data-i="${c}" style="--tab:${CATS[c][1]}">${CATS[c][0]}</button>`).join('')}</div>`}
function drawBag(){
 const q=st.bq.trim().toLowerCase(),hits=bag.filter(b=>q?b.name.toLowerCase().includes(q):b.cat===mem_.bagTab);if(mem_.bagSort===1)hits.sort((a,b)=>a.name.localeCompare(b.name));if(mem_.bagSort===2)hits.sort((a,b)=>b.n-a.n);
 const it=bag.find(b=>b.id===st.item),gifts=typeof window.giftsOpen==='function',gn=gifts&&A.ex.giftReady?A.ex.giftReady():0;
 win(`<h2>Bag</h2><span class="gm-gap"></span>${gifts?btn('gifts','Gifts'+(gn?`<em class="gm-dot">${gn}</em>`:''),'blue'):''}${btn('bagsort','Sort: '+['Default','Name','Amount'][mem_.bagSort||0])}${btn('bagsize',ic(mem_.big?'g9':'g4'),'','aria-label="Tile size"')}${X()}`,
 `<div class="gm-tabline">${tabs([0,1,2,3,4],q?-1:mem_.bagTab,'bagtab')}${search(st.bq,'Search items')}</div><div class="gm-two"><div class="gm-tiles${mem_.big?' big':''}">${hits.map(b=>`<button class="gm-tile${b.id===st.item?' on':''}" data-a="item" data-id="${b.id}" style="--tab:${CATS[b.cat][1]}"><span>${icon('i'+b.id)}</span><b>${esc(b.name)}</b><em>x${b.n}</em></button>`).join('')||`<p class="gm-empty">${q?'Nothing in the bag has that name.':'Nothing here yet. Card shops, chests and quests will fill it.'}</p>`}</div>
 <section class="gm-panel gm-side">${it?`<div class="gm-big" style="--tab:${CATS[it.cat][1]}">${icon('i'+it.id,'xl')}</div><h3>${esc(it.name)}</h3><div class="gm-scroll"><p>${esc(it.note)}</p><p class="gm-dim">You have ${it.n}.${it.cat===0?' Throw it in a wild battle.':''}</p></div><footer>${it.does===1?btn('use','Use','green'):it.does===2?btn('useon',it.cat===2?'Give to a Terra':'Choose a Terra','green'):''}</footer>`:'<p class="gm-ask">Select an item to see what it does!</p>'}</section></div>`,
 note||(head.eggs?`Eggs: ${head.eggs}. Next hatch in about ${head.eggSteps} steps.`:''))}
function targetBox(){const it=bag.find(b=>b.id===st.item);if(!it)return '';
 return `<div class="gm-pop" data-pop="1"><section class="gm-panel"><header>${icon('i'+it.id,'sm')}<span>${esc(it.name)} x${it.n}</span><button class="gm-btn sm" data-a="nopop" aria-label="Close">${ic('x')}</button></header><div class="gm-scroll gm-targets">${team.map(m=>m&&m.t?`<button class="gm-rowb" data-a="target" data-id="${m.id}">${pic(m.t)}<span><b>${esc(m.t.name)}</b><small>Lv.${m.t.lv}${m.t.held?' &middot; '+esc(items.get(m.t.held).name):''}</small>${bar(m.hp,m.mx)}</span><i>${m.hp}/${m.mx}</i></button>`:'').join('')}</div>${note?`<p class="gm-dim">${esc(note)}</p>`:''}</section></div>`}

// ---------- shops ----------
const price=r=>r.cur===2?'Free':`${icon(r.cur===1?'x3':'x2','xs')}${r.price.toLocaleString()}`;
function drawShop(){
 const list=[...new Set(shop.map(r=>r.tab))].sort((a,b)=>a-b);if(!list.includes(st.stab))st.stab=list[0];
 const q=st.bq.trim().toLowerCase(),rows=shop.filter(r=>q?r.name.toLowerCase().includes(q):r.tab===st.stab),r=shop.find(x=>x.row===st.row);
 let side='<p class="gm-ask">Select something to see what it does!</p>';
 if(r){const purse=r.cur===1?head.stamps:head.coins,most=r.cur===2?1:Math.max(1,Math.min(r.most||1,Math.floor(purse/Math.max(1,r.price))));st.qty=Math.max(1,Math.min(st.qty,most));const total=r.price*st.qty,poor=r.cur!==2&&total>purse,full=r.state===0&&r.most===0;
  side=`<div class="gm-big" style="--tab:${CATS[r.tab][1]}">${icon(r.icon,'xl')}</div><h3>${esc(r.name)}</h3><div class="gm-scroll"><p>${esc(r.note)}</p>${r.own>=0?`<p class="gm-dim">You have ${r.own}.</p>`:''}${r.why?`<p class="gm-dim">${esc(r.why)}</p>`:''}</div>
  <footer>${r.state?'':`${r.most>1&&!full?`<div class="gm-qty">${btn('qty','-','sm','data-d="-1" aria-label="One fewer"')}<b>${st.qty}</b>${btn('qty','+','sm','data-d="1" aria-label="One more"')}${btn('qty','Max','sm','data-d="99"')}</div>`:''}${btn('buy',full?'Bag is full':r.cur===2?'Take it':`${r.cur===1?'Trade':'Buy'} ${icon(r.cur===1?'x3':'x2','xs')}${total.toLocaleString()}`,poor||full?'off':'green')}`}</footer>`}
 win(`<h2>${SHOPS[head.shop]||'Shop'}</h2><span class="gm-gap"></span>${coins()}${X()}`,
 `<div class="gm-tabline">${tabs(list,q?-1:st.stab,'shoptab')}${shop.length>8?search(st.bq,'Search items'):''}</div><div class="gm-two"><div class="gm-tiles shop">${rows.map(x=>`<button class="gm-tile${x.row===st.row?' on':''}${x.state?' shut':''}" data-a="row" data-id="${x.row}" style="--tab:${CATS[x.tab][1]}"><span>${icon(x.icon)}${x.state===1?`<u>${ic('lock')}</u>`:''}</span><b>${esc(x.name)}</b><i>${x.state===2?(x.tab===5?'Owned':'Sold out'):price(x)}</i>${x.own>0?`<em>x${x.own}</em>`:''}</button>`).join('')||'<p class="gm-empty">Nothing here has that name.</p>'}</div><section class="gm-panel gm-side">${side}</section></div>`,
 note||'Pick what you like.')}

// ---------- window ----------
let pop='';
const POPS={filters:filterBox,teams:teamsBox,hold:holdBox,name:nameBox,target:targetBox};
const html={};
function put(sel,h){if(html[sel]===h)return;html[sel]=h;if(boxEl&&boxEl.isConnected)boxPos=[boxEl.scrollTop,boxEl.scrollLeft];const el=$(sel),sc=[...el.querySelectorAll('.gm-scroll,.gm-tiles')].map(e=>[e.className+(e.parentElement.className||''),e.scrollTop]);el.innerHTML=h;
 for(const e of el.querySelectorAll('.gm-scroll,.gm-tiles')){const s=sc.find(x=>x[0]===e.className+(e.parentElement.className||''));if(s&&s[1])e.scrollTop=s[1]}}
function win(h,b,f){put('.gm-head',h);put('.gm-body',b);const t=$('.gm-foot');if(t.textContent!==(f||''))t.textContent=f||'';t.classList.toggle('none',!f)}
function draw(){
 if(!page)return;if(stale)load();
 const act_=document.activeElement,inp=act_&&act_.id&&ui.contains(act_)&&act_.tagName==='INPUT'?[act_.id,act_.selectionStart,act_.value]:null;
 const fk=focus&&ui.contains(focus)?keyOf(focus):null;
 ui.dataset.page=PAGES[page];[0,drawTeam,drawStorage,drawProfile,drawBag,drawShop][page]();
 put('.gm-over',pop&&POPS[pop]?POPS[pop]():'');
 if(inp){const e=ui.querySelector('#'+inp[0]);if(e&&e!==document.activeElement){if(inp[0]==='gmName')e.value=inp[2];e.focus({preventScroll:true});try{e.setSelectionRange(inp[1],inp[1])}catch(x){}}}
 paintArt();if(keysOn)refocus(fk)}
function paintArt(){let wait=false;const D=window.devicePixelRatio||1;
 for(const c of ui.querySelectorAll('canvas[data-art]')){const id=+c.dataset.art,look=+c.dataset.look;const im=A.artFor(id,look,0);if(!im){A.wantArt(id);wait=true;continue}
  const r=c.getBoundingClientRect(),s=Math.round(Math.min(r.width,r.height)*D);if(!s||c.dataset.done===s+':'+look)continue;c.width=Math.round(r.width*D);c.height=Math.round(r.height*D);const a=A.sharpArt(im,s),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,(c.width-s)/2,c.height-s,s,s);c.dataset.done=s+':'+look}
 clearTimeout(paintArt.h);if(wait)paintArt.h=setTimeout(paintArt,150)}

// ---------- actions ----------
const go={
 back(){if(pop){pop='';return}if(st.pick||st.lift>=0){st.pick=0;st.lift=-1;return}act(ACT.BACK)},
 nopop(){pop=''},unsel(){st.sel=0;st.pick=0},
 filters(){pop='filters'},teams(){pop='teams'},
 terra(d){const id=+d.id;if(st.pick&&st.pick!==id){const from=byId.get(st.pick);if(from&&from.slot>=0){say(act(ACT.PLACE,from.slot,id));st.pick=0;st.sel=id;return}st.pick=id;st.sel=id;return}st.sel=id;note=''},
 party(d){const i=+d.slot,id=+d.id||0;
  if(st.pick){const p=st.pick;st.pick=0;if(p===id)return;say(act(ACT.PLACE,i,p));st.sel=p;return}
  if(id){st.sel=id;note=''}else note='A free slot. Pick a Terra from the box, then Add to team.'},
 pick(){if(st.pick===st.sel){st.pick=0;return}const t=byId.get(st.sel);if(!t)return;const f=team.findIndex(m=>!m);if(t.slot<0&&f>=0){say(act(ACT.PLACE,f,t.id));return}st.pick=t.id},
 store(d){say(act(ACT.STORE,+d.slot))},profile(d){note='';act(ACT.PROFILE,+d.slot);st.move=-1},
 box(d){st.box=+d.i},boxstep(d){const n=Math.max(1,Math.ceil(stored().length/BOX));st.box=(st.box+ +d.d+n)%n},
 sort(){mem_.sort=(mem_.sort+1)%SORTS.length;st.box=0;save()},ff(d){flip(st.f,d.k)},ftype(d){flip(st.types,+d.i)},frar(d){flip(st.rar,+d.i)},fmyth(){const on=st.rar.has(4);for(const r of [4,5])on?st.rar.delete(r):st.rar.add(r);st.box=0},fclear(){st.f.clear();st.types.clear();st.rar.clear()},
 tsave(d){mem_.teams[+d.i]=team.filter(m=>m&&m.t).map(m=>[m.id,m.t.sp]);save();note='Team saved.'},
 tload(d){const ids=(mem_.teams[+d.i]||[]).filter(([id,sp])=>sameLine(byId.get(id),sp)).map(x=>x[0]);say(act(ACT.TEAM,0,0,ids.join(',')));pop='';st.sel=0;st.pick=0},
 storage(){note='';act(ACT.STORAGE,0)},
 card(d){const i=+d.slot;if(st.lift>=0){const f=st.lift;st.lift=-1;if(f!==i)trade(f,i);return}note='';if(d.id){st.move=-1;act(ACT.PROFILE,i)}else act(ACT.STORAGE,i)},
 mate(d){const n=[];team.forEach((m,i)=>m&&n.push(i));const k=n.indexOf(head.slot);st.move=-1;note='';act(ACT.PROFILE,n[(k+ +d.d+n.length)%n.length])},
 move(d){st.move=st.move===+d.i?-1:+d.i},
 lead(){say(act(ACT.LEAD,team[head.slot].id));st.move=-1},rename(){pop='name';setTimeout(()=>{const e=ui.querySelector('#gmName');if(e){e.focus();e.select()}},30)},
 named(){const v=ui.querySelector('#gmName').value;pop='';say(act(ACT.RENAME,team[head.slot].id,0,v))},hold(){pop='hold'},give(d){pop='';say(act(ACT.HOLD,team[head.slot].id,+d.h))},
 looks(){act(ACT.LOOKS,team[head.slot].id)},cardswap(){act(ACT.CARD,team[head.slot].id)},
 evolve(){const d=J(A.ex.menuInfo(team[head.slot].id));if(!d.evoReady){note='It needs '+items.get(d.evoItem).name+' to evolve.';return}say(act(ACT.EVOLVE,team[head.slot].id))},
 gender(){confirm_('gender','Tap Swap gender again to use 1 potion.',()=>say(act(ACT.GENDER,team[head.slot].id)))},settle(){confirm_('settle','Tap again to lower its level. This cannot be undone.',()=>say(act(ACT.SETTLE,team[head.slot].id)))},
 bagtab(d){mem_.bagTab=+d.i;st.bq='';st.item=-1;note='';save()},item(d){st.item=+d.id;note=''},bagsort(){mem_.bagSort=((mem_.bagSort||0)+1)%3;save()},bagsize(){mem_.big=mem_.big?0:1;save()},
 use(){say(act(ACT.USE,st.item))},useon(){note='';pop='target'},target(d){say(act(ACT.USEON,st.item,+d.id));load();if(!bag.some(b=>b.id===st.item)||items.get(st.item).cat===2)pop=''},
 gifts(){window.giftsOpen()},
 shoptab(d){st.stab=+d.i;st.bq='';st.row=-1;note=''},row(d){st.row=+d.id;st.qty=1;note=''},qty(d){st.qty=+d.d===99?99:Math.max(1,st.qty+ +d.d)},buy(){say(act(ACT.BUY,st.row,st.qty)||'Done.');st.qty=1}
};
function flip(s,k){s.has(k)?s.delete(k):s.add(k);st.box=0}
let asked='';function confirm_(k,q,f){if(asked===k){asked='';f()}else{asked=k;note=q}}
function trade(a,b){const m=team[a];if(!m)return;say(act(ACT.PLACE,b,m.id))}
function run(el){if(!el||!page)return;const a=el.dataset.a;if(!a)return;if(el.classList.contains('off')&&a!=='evolve'){note=a==='buy'?(el.textContent.includes('full')?'You can carry 99 of each item.':'You cannot afford that yet.'):'';draw();return}
 A.unlock();A.haptic();A.sfx(a==='back'||a==='nopop'?4:2);const f=a==='card'&&page===3?go.cardswap:go[a];if(a!==asked)asked=asked&&a===asked?asked:(a==='gender'||a==='settle')?asked:'';if(f)f(el.dataset);sync();draw()}

// ---------- pointer: taps and drags ----------
let drag=null,mute=0;
function dropAt(x,y){const e=document.elementFromPoint(x,y);return e&&ui.contains(e)?e.closest('[data-slot].gm-pcell,[data-slot].gm-card,.gm-grid25,.gm-box'):null}
function wire(){
 for(const t of ['pointerdown','mousedown','wheel','touchstart','contextmenu'])ui.addEventListener(t,e=>{if(t!=='contextmenu')e.stopPropagation()},{passive:true});
 ui.addEventListener('pointerdown',e=>{setKeys(false);if(e.button===2){run(ui.querySelector('.gm-x'));return}
  const el=e.target.closest('.gm-cell[data-id],.gm-pcell[data-id],.gm-card[data-id]');if(!el||pop||e.button)return;drag={id:e.pointerId,el,x:e.clientX,y:e.clientY,t:+el.dataset.id}});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;
  if(!drag.g){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;const im=drag.el.querySelector('img'),r=im.getBoundingClientRect();drag.g=im.cloneNode();drag.g.className='gm-ghost';drag.s=Math.max(48,r.width);drag.g.style.width=drag.g.style.height=drag.s+'px';document.body.appendChild(drag.g);drag.el.classList.add('lift');A.haptic()}
  drag.g.style.transform=`translate(${e.clientX-drag.s/2}px,${e.clientY-drag.s/2}px)`;const o=dropAt(e.clientX,e.clientY);if(o!==drag.o){drag.o&&drag.o.classList.remove('drop');drag.o=o;o&&o!==drag.el&&o.classList.add('drop')}});
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;d.el.classList.remove('lift');d.o&&d.o.classList.remove('drop');if(!d.g)return;d.g.remove();mute=performance.now()+80;if(e.type!=='pointerup'||!page)return;
  const o=d.o,t=byId.get(d.t);if(!o||!t)return;
  if(o.dataset.slot!=null){if(+o.dataset.slot!==t.slot)say(act(ACT.PLACE,+o.dataset.slot,t.id))}
  else if(t.slot>=0&&page===2){const hit=document.elementFromPoint(e.clientX,e.clientY),c=hit&&hit.closest('.gm-cell[data-id]');say(c?act(ACT.PLACE,t.slot,+c.dataset.id):act(ACT.STORE,t.slot))}else return;
  st.pick=0;A.haptic();A.sfx(2);sync();draw()};
 addEventListener('pointerup',end);addEventListener('pointercancel',end);
 ui.addEventListener('click',e=>{e.stopPropagation();if(performance.now()<mute)return;const el=e.target.closest('[data-a]');if(el){run(el);return}
  if(e.target.matches('.gm-pop')){pop='';draw()}else if(e.target===ui||e.target===backCv)run(ui.querySelector('.gm-x'))});
 ui.addEventListener('input',e=>{const v=e.target.value;if(e.target.id==='gmFind'){if(page===2){st.q=v;st.box=0}else st.bq=v;draw()}});
 // Typing in a search or name box must not steer the game.
 for(const t of ['keydown','keyup'])addEventListener(t,e=>{const i=e.target;if(!i||!i.matches||!i.matches('#gmUI input'))return;e.stopPropagation();if(t==='keydown'&&(e.code==='Enter'||e.code==='Escape')){e.preventDefault();i.blur();if(i.id==='gmName'){e.code==='Enter'?go.named():pop='';sync();draw()}}},true);
 addEventListener('resize',()=>{if(page){skin();requestAnimationFrame(draw)}});}

// ---------- keys and gamepads ----------
const K={A:1,B:2,SELECT:4,START:8,RIGHT:16,LEFT:32,UP:64,DOWN:128,R:256,L:512};
let heldBits=0,again=0;
function setKeys(on){keysOn=on;ui.classList.toggle('keys',on);if(!on&&focus){focus.classList.remove('foc');focus=null}}
const root=()=>pop?$('.gm-over'):ui,spots=()=>[...root().querySelectorAll('button[data-a]')].filter(e=>e.offsetWidth&&e.offsetHeight);
const keyOf=e=>[e.dataset.a,e.dataset.id,e.dataset.slot,e.dataset.i,e.dataset.d,e.dataset.k,e.dataset.h].join('|');
function refocus(k){const s=spots();let e=k&&s.find(x=>keyOf(x)===k);if(!e)e=s.find(x=>x.matches('.gm-body .on,.gm-over .on'))||s.find(x=>x.matches('.gm-card,.gm-cell,.gm-tile,.gm-pcell,.gm-mv'))||(pop?s.find(x=>!x.matches('[data-a=nopop]')):0)||s[0];setFocus(e)}
function setFocus(e){if(focus)focus.classList.remove('foc');focus=e||null;if(e){e.classList.add('foc');e.scrollIntoView({block:'nearest',inline:'nearest'})}}
function steer(dx,dy){const s=spots();if(!focus||!ui.contains(focus)||!root().contains(focus)){refocus();return}const a=focus.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bd=1e9;
 for(const e of s){if(e===focus)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2-ax,y=r.top+r.height/2-ay,along=dx?x*dx:y*dy;
  const gone=dx?(dx>0?r.left<a.right-4:r.right>a.left+4):(dy>0?r.top<a.bottom-4:r.bottom>a.top+4);if(gone||along<=0)continue;
  const gap=dx?Math.max(0,r.top-a.bottom,a.top-r.bottom):Math.max(0,r.left-a.right,a.left-r.right),d=along+Math.abs(dx?y:x)*.6+gap*3;if(d<bd){bd=d;best=e}}
 if(best){setFocus(best);A.sfx(1)}}
function press(b){
 if(b&K.B){go.back();A.sfx(4);sync();draw();return}
 if(!keysOn){setKeys(true);if(!focus)refocus();if(b&(K.UP|K.DOWN|K.LEFT|K.RIGHT))return}
 if(b&K.UP)steer(0,-1);else if(b&K.DOWN)steer(0,1);else if(b&K.LEFT)steer(-1,0);else if(b&K.RIGHT)steer(1,0);
 if(b&(K.L|K.R)&&!pop){const d=b&K.R?1:-1;if(page===2)go.boxstep({d});else if(page===3)go.mate({d});else if(page===4)go.bagtab({i:(mem_.bagTab+d+5)%5});else if(page===5){const l=[...new Set(shop.map(r=>r.tab))].sort((a,b)=>a-b);go.shoptab({i:l[(l.indexOf(st.stab)+d+l.length)%l.length]})}sync();draw();refocus(null)}
 if(b&K.START&&!pop){if(page===2)go.sort();if(page===1&&focus&&focus.dataset.id)st.lift=st.lift<0?+focus.dataset.slot:-1;if(page===4)go.bagsort();draw()}
 if(b&K.SELECT&&!pop){if(page===2)pop='filters';if(page===1)pop='teams';draw();if(pop)refocus(null)}
 if(b&K.A){if(focus)run(focus);else refocus()}}
// Called once per game step with the buttons that are down and the ones tapped since the last step.
function keys(down,tapped){const now=performance.now(),fresh=(down&~heldBits)|(tapped&~heldBits&~down);heldBits=down;const dirs=down&(K.UP|K.DOWN|K.LEFT|K.RIGHT);
 if(fresh){press(fresh);again=now+380}else if(dirs&&now>again){press(dirs);again=now+110}}

// ---------- look ----------
const slabs=new Map();
function slab(k,hex,lip){const key=k+hex+lip;let v=slabs.get(key);if(!v){const c=A.hx(hex),B=[30,18,28],W=[255,255,255];v=A.pxSlab(k,{line:A.mixC(c,B,.72),hi:A.mixC(c,W,.36),face:c,lo:A.mixC(c,B,.16),lip:A.mixC(c,B,.42)},lip);slabs.set(key,v)}return v}
function skin(){const D=window.devicePixelRatio||1,cs=getComputedStyle(document.documentElement),short=Math.min(innerWidth,innerHeight),u=Math.max(1,Math.round((short<520?1.45:short<900?1.75:2)*D)),v=ui.style;
 v.setProperty('--u',u/D+'px');v.setProperty('--u2',Math.max(1,Math.ceil(u*.7))/D+'px');v.setProperty('--iu',Math.max(1,Math.round((short<520?1.5:short<900?2:2.4)*D))/D+'px');v.setProperty('--pxS',4*u);
 const r=A.pxSet(u);for(const n in r)v.setProperty(n,r[n]);
 for(const [n,c] of [['Green','#4d9a55'],['Red','#cf4038'],['Blue','#4a7fb8'],['Bar',cs.getPropertyValue('--czTeal').trim()||'#4e6b3a']])v.setProperty('--gm'+n,slab(u,c,3));
 CATS.forEach(([,c],i)=>v.setProperty('--gmT'+i,slab(u,c,2)))}

// ---------- in and out ----------
function snap(){if(!A||!A.ex||!A.ex.menuPage)return;const p=A.ex.menuPage();if(p&&!prevPage&&backCv){const c=backCv.getContext('2d');backCv.width=208;backCv.height=96;c.imageSmoothingQuality='high';try{c.drawImage(A.canvas,0,0,208,96)}catch(e){}}prevPage=p}
function sync(){const p=A.ex&&A.ex.menuPage?A.ex.menuPage():0;if(p===page)return;const was=page;page=p;pop='';stale=true;asked='';st.pick=0;st.lift=-1;if(!(was===3&&p===1))note='';
 document.body.classList.toggle('gm',!!p);if(!p){focus=null;if(document.activeElement&&ui.contains(document.activeElement))document.activeElement.blur();return}
 if(p===2&&was!==2){st.sel=0}if(p===5&&was!==5){st.row=-1;st.stab=-1;st.bq=''}if(p===4&&was!==4){st.item=-1;st.bq=''}if(p===3)st.move=-1;
 heldBits=~0;skin();draw()}
window.GM={
 init(a){A=a;try{Object.assign(mem_,JSON.parse(A.store.get(A.key)||'{}'))}catch(e){}
  ui=document.createElement('div');ui.id='gmUI';ui.innerHTML='<canvas class="gm-back"></canvas><div class="gm-win" role="dialog"><div class="gm-head"></div><div class="gm-body"></div><div class="gm-foot" aria-live="polite"></div></div><div class="gm-over"></div>';document.body.appendChild(ui);backCv=$('.gm-back');wire();
  fetch('items.json').then(r=>r.json()).then(o=>{order=o;if(page)draw()}).catch(()=>{})},
 start(){A.ex.setMenuHtml&&A.ex.setMenuHtml(1)},
 update(){if(!A.ex.menuPage)return;sync();if(page&&stale)draw()},
 refresh(){stale=true;for(const k in html)delete html[k];if(page){skin();draw()}},   // new colours, or something outside changed the save
 open:()=>page>0,keys,snap};
})();
