// The game: saved settings, sound, the list of pictures, playing, and starting up. Needs pictures.js and cutter.js.
{
// ---------- saved things ----------
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('lpp:'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('lpp:'+k,JSON.stringify(v))}catch{}};
let n=load('n',6),won=load('won',[]),loud=load('loud',true);if(!GRID[n])n=6;
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)');

// ---------- sound ----------
let ac;
function tone(list){if(!loud)return;try{ac||=new(window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  list.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.11;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch{}}
function speak(t){if(!loud)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-IN';u.rate=.85;u.pitch=1.15;speechSynthesis.speak(u)}catch{}}

// ---------- the list of pictures ----------
const star='<svg class="star" viewBox="-12 -12 24 24" role="img" aria-label="Finished"><path d="M0-10L3-3.6 10-3 4.700 1.800 6.300 9 0 5.200-6.300 9-4.700 1.800-10-3-3-3.600Z" fill="#d93420" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
function menu(){
  const lines=cut(n).lines;
  $('lists').innerHTML=CATS.map(([t,l])=>`<section><h2>${t}</h2><div class="row">${l.map(([id,name])=>`<button class="pic" data-id="${id}"><svg viewBox="0 0 600 450" aria-hidden="true">${PICS.find(p=>p.id===id).art}<path class="cuts" d="${lines}" fill="none" stroke="#fff" stroke-width="6"/></svg><b>${name}</b>${won.includes(id)?star:''}</button>`).join('')}</div></section>`).join('');
}
for(const k of Object.keys(GRID)){const b=document.createElement('button');b.textContent=k;b.onclick=()=>{n=+k;save('n',n);sizes();tone([520])};$('sizes').append(b)}
function sizes(){for(const b of $('sizes').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.textContent===n);const d=cut(n).lines;document.querySelectorAll('.cuts').forEach(p=>p.setAttribute('d',d))}
$('lists').onclick=e=>{const b=e.target.closest('.pic');if(b){tone([440,560]);start(b.dataset.id)}};

// ---------- playing ----------
const stage=$('stage');let g=null,drag=null;
const BX=30,BY=30;
let wait=[];const later=(f,ms)=>wait.push(setTimeout(f,ms)),clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function start(id,placed=[],order,t=0){
  wait.forEach(clearTimeout);wait=[];if($('hint').open)$('hint').close();
  const pic=PICS.find(p=>p.id===id),C=cut(n);if(!pic)return;
  if(!order||order.length!==n){order=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}}
  g={pic,C,n,order,placed:new Set(placed),pcs:[],t,phase:'play'};drag=null;
  stage.classList.remove('done','burst','look');$('end').hidden=$('look').hidden=true;$('clock').textContent=clock(t);
  stage.innerHTML=`<defs><g id="art">${pic.art}</g><clipPath id="frame"><rect width="600" height="450" rx="10"/></clipPath>${C.list.map((p,i)=>`<clipPath id="k${i}"><path d="${p.d}"/></clipPath>`).join('')}</defs>
  <rect id="tray" rx="26" fill="var(--tray)"/><rect x="14" y="14" width="632" height="482" rx="24" fill="var(--card)"/>
  <g transform="translate(${BX} ${BY})"><g clip-path="url(#frame)"><rect width="600" height="450" fill="#fff"/></g></g><g id="low"></g><g id="high"></g><g id="whole" transform="translate(${BX} ${BY})"><use href="#art" clip-path="url(#frame)"/></g><g id="bits"></g>`;
  C.list.forEach((p,i)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.classList.add('pc');e.dataset.i=i;
    e.innerHTML=`<g class="in"><path class="sh" d="${p.d}" transform="translate(5 8)"/><g clip-path="url(#k${i})"><use href="#art" x="${-p.cx}" y="${-p.cy}"/></g><path class="edge" d="${p.d}"/><rect x="${-C.w/2}" y="${-C.h/2}" width="${C.w}" height="${C.h}" fill="transparent"/></g>`;g.pcs[i]=e;
    if(g.placed.has(i))fix(i);else{e.setAttribute('tabindex',0);e.setAttribute('role','button');e.setAttribute('aria-label',`Piece ${order.indexOf(i)+1}. Arrow keys move it, Enter puts it down.`);$('high').append(e)}});
  $('menu').hidden=true;$('play').hidden=false;layout();if(g.placed.size===n)finish(true);else if(!placed.length&&!t)preview();else tools();
}
const tools=()=>{$('mix').disabled=$('help').disabled=!g||g.phase!=='play'};
// the whole picture shows for ten seconds, then bursts into pieces that fly to the tray
function preview(){
  g.phase='look';stage.classList.add('look');$('look').hidden=false;tools();g.pcs.forEach((e,i)=>put(i,...home(i),1));
  $('say').textContent=`Look carefully at the ${g.pic.name.toLowerCase()}. The picture breaks into ${g.n} pieces in 10 seconds.`;speak(`${g.pic.name}! Look carefully.`);
  let k=10;$('left').textContent=k;const tick=()=>{k--;if(!k)return burst();$('left').textContent=k;if(k<4)tone([330]);later(tick,1000)};later(tick,1000);
}
function burst(){
  if(!g||g.phase!=='look')return;wait.forEach(clearTimeout);wait=[];g.phase='burst';$('look').hidden=true;stage.classList.remove('look');tone([196,294,392,587]);
  const go=()=>{g.phase='play';stage.classList.remove('burst');layout();tools();$('say').textContent='Go! Put the pieces back.'};
  if(still.matches)return go();
  stars(18);stage.classList.add('burst');stage.getBoundingClientRect();
  g.pcs.forEach((e,i)=>{const[x,y]=home(i),dx=x-330,dy=y-255,a=Math.atan2(dy,dx)+(Math.random()-.5)*.5,d=Math.hypot(dx,dy)*1.35+70;put(i,330+Math.cos(a)*d,255+Math.sin(a)*d,.8,(Math.random()-.5)*110)});
  later(()=>g.pcs.forEach((e,i)=>put(i,...g.spot(i),g.small)),700);later(go,1380);
}
function shuffle(){
  if(!g||g.phase!=='play'||drag)return;const left=g.order.filter(i=>!g.placed.has(i)),was=left.map(i=>g.order.indexOf(i));
  do{for(let i=g.n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[g.order[i],g.order[j]]=[g.order[j],g.order[i]]}}while(left.every((i,k)=>g.order.indexOf(i)===was[k]));
  g.key=null;layout();tone([330,440,370]);$('say').textContent='Pieces shuffled.';
}
let was=performance.now();setInterval(()=>{const now=performance.now(),d=Math.min(1,(now-was)/1000);was=now;if(g&&g.phase==='play'&&!document.hidden){g.t+=d;$('clock').textContent=clock(g.t)}},200);
const put=(i,x,y,s,a=0)=>{const e=g.pcs[i];e.style.transform=`translate(${x}px,${y}px)`;e.firstElementChild.style.transform=`rotate(${a}deg) scale(${s})`};
const home=i=>[BX+g.C.list[i].cx,BY+g.C.list[i].cy];
function fix(i){const e=g.pcs[i];e.classList.add('set');e.removeAttribute('tabindex');e.removeAttribute('role');e.setAttribute('aria-hidden','true');$('low').append(e);put(i,...home(i),1)}
function layout(){
  if(!g)return;const b=$('wrap').getBoundingClientRect(),wide=b.width/b.height>1.12;
  const T=g.tray=wide?{x:660,y:14,w:406,h:482}:{x:14,y:512,w:632,h:Math.max(330,Math.min(560,b.height/b.width*660-526))};
  stage.setAttribute('viewBox',wide?'0 0 1080 510':`0 0 660 ${T.y+T.h+14}`);
  for(const[k,v]of Object.entries({x:T.x,y:T.y,width:T.w,height:T.h}))$('tray').setAttribute(k,v);
  const pw=g.C.w+g.C.m*.46,ph=g.C.h+g.C.m*.46;let best={s:0};
  for(let c=1;c<=g.n;c++){const r=Math.ceil(g.n/c),s=Math.min(1,(T.w-24)/c/pw,(T.h-24)/r/ph);if(s>best.s)best={s,c,r}}
  g.small=best.s;g.spot=i=>{const k=g.order.indexOf(i);return[T.x+12+(k%best.c+.5)*(T.w-24)/best.c,T.y+12+(Math.floor(k/best.c)+.5)*(T.h-24)/best.r]};
  g.pcs.forEach((e,i)=>{if(g.phase!=='look'&&!g.placed.has(i)&&!(drag&&drag.i===i))put(i,...g.spot(i),g.small)});
  const m=stage.getScreenCTM();if(m)for(const id of['end','look']){const s=$(id).style;s.left=m.a*T.x+m.e-b.left+'px';s.top=m.d*T.y+m.f-b.top+'px';s.width=m.a*T.w+'px';s.height=m.d*T.h+'px'}
}
function drop(i,x,y){
  const[a,b]=home(i);
  if(Math.hypot(x-a,y-b)<g.C.m*.5)return lock(i);
  put(i,...g.spot(i),g.small);if(x<646&&y<496)tone([240]);
}
function lock(i){
  if(g.placed.size===g.n-1)g.phase='end';tools();g.placed.add(i);g.pcs[i].blur();fix(i);tone([523,784]);$('say').textContent=`${g.placed.size} of ${g.n} pieces in place.`;
  if(g.placed.size===g.n){const mine=g;setTimeout(()=>g===mine&&finish(),still.matches?0:450)}
}
function stars(k){$('bits').innerHTML=[...Array(k).keys()].map(i=>{const a=i*2.4,r=190+(i*67)%190;return`<g transform="translate(330 255)"><path class="bit" style="--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;animation-delay:${i%5*.05}s" d="M0-17L5-6 17-5 8 3 11 15 0 9-11 15-8 3-17-5-5-6Z" fill="${['#d93420','#2b7ee0','#1fa463','#ffd13b','#ff8fb3'][i%5]}" stroke="#fff" stroke-width="2"/></g>`}).join('');setTimeout(()=>{if($('bits'))$('bits').innerHTML=''},1900)}
function finish(quiet){
  const p=g.pic;stage.classList.add('done');$('word').textContent=p.name;$('fact').textContent=p.fact;$('end').hidden=false;g.phase='end';tools();$('clock').textContent=clock(g.t);
  const key='best:'+p.id+':'+g.n,best=load(key,null),mine=Math.floor(g.t);$('took').innerHTML=`<b>Your time: ${clock(mine)}</b>`+(best===null||quiet?'':mine<best?'<br>Your best time yet!':`<br>Best time: ${clock(best)}`);if(!quiet&&(best===null||mine<best))save(key,mine);
  layout();
  if(!won.includes(p.id)){won.push(p.id);save('won',won)}
  if(quiet)return;$('say').textContent=`Well done! ${p.name}. Your time: ${clock(g.t)}.`;tone([523,659,784,1047]);setTimeout(()=>speak(`${p.name}! ${p.fact}`),500);
  if(!still.matches)stars(26);
  $('next').focus({preventScroll:true});
}
const at=e=>{const m=stage.getScreenCTM();return[(e.clientX-m.e)/m.a,(e.clientY-m.f)/m.d]};
stage.addEventListener('pointerdown',e=>{const t=e.target.closest('.pc:not(.set)');if(!t||drag||!g||g.phase!=='play'||e.button)return;
  const i=+t.dataset.i;t.classList.add('held');$('high').append(t);drag={i,id:e.pointerId,up:e.pointerType==='touch'?Math.min(40,g.C.h*.25):0};try{stage.setPointerCapture(e.pointerId)}catch{}move(e);tone([392])});
function move(e){if(!drag||e.pointerId!==drag.id)return;const[x,y]=at(e);drag.x=x;drag.y=y-drag.up;put(drag.i,drag.x,drag.y,1)}
stage.addEventListener('pointermove',move);
const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;g.pcs[d.i].classList.remove('held');if(e.type==='pointerup')drop(d.i,d.x,d.y);else put(d.i,...g.spot(d.i),g.small)};
for(const k of['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(k,end);
stage.addEventListener('keydown',e=>{const t=e.target.closest('.pc:not(.set)');if(!t||drag||g.phase!=='play')return;const i=+t.dataset.i,C=g.C,k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(k){e.preventDefault();const c=g.key&&g.key.i===i?g.key:{i,x:0,y:0,on:0};if(c.on){c.x=Math.max(0,Math.min(C.c-1,c.x+k[0]));c.y=Math.max(0,Math.min(C.r-1,c.y+k[1]))}c.on=1;if(g.key&&g.key.i!==i&&!g.placed.has(g.key.i))put(g.key.i,...g.spot(g.key.i),g.small);g.key=c;put(i,BX+(c.x+.5)*C.w,BY+(c.y+.5)*C.h,1);$('say').textContent=`Row ${c.y+1}, column ${c.x+1}`}
  if((e.key==='Enter'||e.key===' ')&&g.key&&g.key.i===i){e.preventDefault();const c=g.key;g.key=null;drop(i,BX+(c.x+.5)*C.w,BY+(c.y+.5)*C.h);if(g.placed.has(i)){const q=$('high').querySelector('.pc');if(q)q.focus()}else $('say').textContent='Not there. Try another place.'}});
$('now').onclick=burst;$('mix').onclick=shuffle;$('shut').onclick=()=>$('hint').close();
$('help').onclick=()=>{if(!g||drag||g.phase!=='play')return;$('hint-h').textContent=g.pic.name;$('hint-pic').innerHTML=g.pic.art+`<path d="${g.C.lines}" fill="none" stroke="#fff" stroke-width="4"/>`;$('hint').showModal()};
$('hint').onclick=e=>{if(e.target===$('hint'))$('hint').close()};
$('one').onclick=()=>{$('hint').close();if(!g||g.phase!=='play')return;const i=g.order.find(k=>!g.placed.has(k));if(i!==undefined)lock(i)};
const toMenu=()=>{try{speechSynthesis.cancel()}catch{}wait.forEach(clearTimeout);wait=[];g=null;drag=null;stage.innerHTML='';$('play').hidden=true;$('menu').hidden=false;menu()};
$('back').onclick=toMenu;$('again').onclick=()=>start(g.pic.id);
$('next').onclick=()=>start(PICS[(PICS.indexOf(g.pic)+1)%PICS.length].id);
const sound=()=>{$('sound').setAttribute('aria-pressed',loud)};
$('sound').onclick=()=>{loud=!loud;save('loud',loud);if(!loud)try{speechSynthesis.cancel()}catch{}sound();tone([523])};
addEventListener('keydown',e=>{if(e.key==='Escape'&&g&&!$('hint').open)toMenu()});
const ro=new ResizeObserver(layout);ro.observe($('wrap'));

// ---------- begin, or carry on after an update of the page ----------
const hot=window.claude?.hot;hot?.snapshot?.(()=>g?{id:g.pic.id,n:g.n,placed:[...g.placed],order:g.order,t:g.t}:{});
const boot=d=>{if(d&&GRID[d.n])n=d.n;menu();sizes();sound();if(d&&d.id)start(d.id,d.placed,d.order,d.t||0)};
if(hot?.ready)hot.ready(boot);else boot(hot?.data??{});
}
