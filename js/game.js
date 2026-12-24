// The game: saved settings, sound, the list of pictures, playing, and starting up. Needs the picture files and cutter.js.
{
// ---------- saved things ----------
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('lpp:'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('lpp:'+k,JSON.stringify(v))}catch{}};
const LEVELS={easy:['Easy',[4,6,9,12]],medium:['Medium',[16,20,24,30]],hard:['Difficult',[35,48,63,80]]},AGES=[...new Set(PICTURES.map(p=>p.age))];
let won=load('won',[]),loud=load('loud',true),level=load('level','easy'),age=load('age','all');
const ns=load('ns',{easy:load('n',6),medium:20,hard:48}); // pieces chosen for each level
for(const k in LEVELS)if(!LEVELS[k][1].includes(ns[k]))ns[k]=LEVELS[k][1][1];
if(!LEVELS[level])level='easy';if(!AGES.includes(age))age='all';
let n=ns[level];
const ages=a=>'Ages '+a.replace('-',' to ');
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)');

// ---------- sound ----------
let ac;
function tone(list){if(!loud)return;try{ac||=new(window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  list.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.11;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch{}}
function speak(t){if(!loud)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-IN';u.rate=.85;u.pitch=1.15;speechSynthesis.speak(u)}catch{}}

// ---------- the list of pictures ----------
const star='<svg class="star" viewBox="-12 -12 24 24" role="img" aria-label="Finished"><path d="M0-10L3-3.6 10-3 4.700 1.800 6.300 9 0 5.200-6.300 9-4.700 1.800-10-3-3-3.600Z" fill="#d93420" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
const urls={},url=p=>urls[p.id]||=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">${p.draw()}</svg>`],{type:'image/svg+xml'}));
const shown=()=>PICTURES.filter(p=>p.level===level&&(age==='all'||p.age===age));
const thin=()=>n>30?2.5:n>12?4:6;
let seen; // pictures are drawn only when they scroll into view
function menu(){
  const list=shown(),line=`<path class="cuts" d="${cut(n).lines}" fill="none" stroke="#fff" stroke-width="${thin()}"${n>30?' stroke-opacity=".6"':""}/>`;
  $('levels').innerHTML=Object.entries(LEVELS).map(([k,[t]])=>{const l=PICTURES.filter(p=>p.level===k);return`<button data-level="${k}" aria-pressed="${k===level}">${t}<small>${l.filter(p=>won.includes(p.id)).length} of ${l.length} done</small></button>`}).join('');
  $('ages').innerHTML=['all',...AGES].map(a=>`<button data-age="${a}" aria-pressed="${a===age}">${a==='all'?'All ages':a.replace('-','–')}</button>`).join('');
  $('sizes').innerHTML='<span>Pieces</span>'+LEVELS[level][1].map(k=>`<button data-n="${k}" aria-pressed="${k===n}">${k}</button>`).join('');
  $('lists').innerHTML=AGES.filter(a=>list.some(p=>p.age===a)).map(a=>`<section><h2>${ages(a)}</h2><div class="row">${list.filter(p=>p.age===a).map(p=>`<button class="pic" data-id="${p.id}"><span class="thumb"><img alt="" width="600" height="450"><svg viewBox="0 0 600 450" aria-hidden="true">${line}</svg></span><b>${p.name}</b>${won.includes(p.id)?star:''}</button>`).join('')}</div></section>`).join('');
  seen?.disconnect();seen=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){seen.unobserve(e.target);e.target.querySelector('img').src=url(PICTURES.find(p=>p.id===e.target.dataset.id))}},{rootMargin:'500px'});
  document.querySelectorAll('.pic').forEach(b=>seen.observe(b));
}
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.id){tone([440,560]);return start(d.id)}
  if(d.level){level=d.level;n=ns[level];save('level',level)}else if(d.age){age=d.age;save('age',age)}else if(d.n){n=ns[level]=+d.n;save('ns',ns)}
  tone([520]);menu();$('menu').querySelector(d.level?`[data-level="${d.level}"]`:d.age?`[data-age="${d.age}"]`:`[data-n="${d.n}"]`).focus({preventScroll:true})});

// ---------- playing ----------
const stage=$('stage');let g=null,drag=null;
const BX=30,BY=30,SHOW=24; // the tray shows at most this many pieces at once
let wait=[];const later=(f,ms)=>wait.push(setTimeout(f,ms)),clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const mixUp=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function start(id,placed=[],order,t=0,homes){
  wait.forEach(clearTimeout);wait=[];if($('hint').open)$('hint').close();
  const pic=PICTURES.find(p=>p.id===id);if(!pic)return;if(pic.level!==level){level=pic.level;if(!LEVELS[level][1].includes(n))n=ns[level]}const C=cut(n);
  if(!order||order.length!==n)order=mixUp([...Array(n).keys()]);
  g={pic,C,n,order,placed:new Set(placed),pcs:[],t,phase:'play',homes:homes?.length===n?homes:[...Array(n).keys()]};drag=null;
  g.slots=n<=SHOW?order.map(i=>g.placed.has(i)?null:i):order.filter(i=>!g.placed.has(i)).slice(0,SHOW);while(g.slots.length<Math.min(n,SHOW))g.slots.push(null);
  stage.style.setProperty('--e',n>30?2:n>12?3:4);
  stage.classList.remove('done','burst','look');$('end').hidden=$('look').hidden=true;$('clock').textContent=clock(t);
  stage.innerHTML=`<defs><g id="art"><image href="${url(pic)}" width="600" height="450"/></g><clipPath id="frame"><rect width="600" height="450" rx="10"/></clipPath>${C.list.map((p,i)=>`<clipPath id="k${i}"><path d="${p.d}"/></clipPath>`).join('')}</defs>
  <rect id="tray" rx="26" fill="var(--tray)"/><rect x="14" y="14" width="632" height="482" rx="24" fill="var(--card)"/>
  <g transform="translate(${BX} ${BY})"><g clip-path="url(#frame)"><rect width="600" height="450" fill="#fff"/></g></g><text id="more" text-anchor="middle" font-size="27" font-weight="700" fill="var(--ink)"></text><g id="low"></g><g id="high"></g><g id="whole" transform="translate(${BX} ${BY})"><use href="#art" clip-path="url(#frame)"/></g><g id="bits"></g>`;
  C.list.forEach((p,i)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.classList.add('pc');e.dataset.i=i;
    e.innerHTML=`<g class="in"><path class="sh" d="${p.d}" transform="translate(${n>30?"2 3":n>12?"3 5":"5 8"})"/><g clip-path="url(#k${i})"><use href="#art" x="${-p.cx}" y="${-p.cy}"/></g><path class="edge" d="${p.d}"/><rect x="${-C.w/2}" y="${-C.h/2}" width="${C.w}" height="${C.h}" fill="transparent"/></g>`;g.pcs[i]=e;
    if(g.placed.has(i))fix(i);else{e.setAttribute('tabindex',0);e.setAttribute('role','button');e.setAttribute('aria-label',`Piece ${i+1}. Arrow keys move it, Enter puts it down.`);$('high').append(e)}});
  $('menu').hidden=true;$('play').hidden=false;layout();flatten(g);if(g.placed.size===n)finish(true);else if(!placed.length&&!t)preview();else tools();
}
// Turns the drawing into one flat image, so that many pieces move smoothly, and notes which pieces look the same.
function flatten(mine){
  const im=new Image();im.onload=()=>{try{
    const c=document.createElement('canvas');c.width=1800;c.height=1350;c.getContext('2d').drawImage(im,0,0,1800,1350);
    c.toBlob(b=>{if(b&&g===mine)document.querySelector('#art image').setAttribute('href',mine.flat=URL.createObjectURL(b))},'image/png');
    mine.alike=alike(im,mine.C)}catch{}};im.src=url(mine.pic);
}
function alike(im,C){
  const c=document.createElement('canvas');c.width=300;c.height=225;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,300,225);
  const px=x.getImageData(0,0,300,225).data,spots={},look=C.list.map(p=>{
    if(!spots[p.key]){const path=new Path2D(p.d),l=spots[p.key]=[];for(let a=-.9;a<=.9;a+=.09)for(let b=-.9;b<=.9;b+=.09){const u=a*C.w,v=b*C.h;if(x.isPointInPath(path,u,v))l.push([u,v])}}
    return spots[p.key].flatMap(([u,v])=>{const k=(Math.min(224,Math.max(0,Math.round((p.cy+v)/2)))*300+Math.min(299,Math.max(0,Math.round((p.cx+u)/2))))*4;return[px[k],px[k+1],px[k+2]]})});
  return(i,j)=>{if(C.list[i].key!==C.list[j].key)return false;const a=look[i],b=look[j];let sum=0,big=0;for(let k=0;k<a.length;k++){const d=Math.abs(a[k]-b[k]);sum+=d;if(d>40)big++}return sum/a.length<7&&big/a.length<.02};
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
  if(!g||g.phase!=='play'||drag)return;const before=g.slots.join();
  do{const left=mixUp(g.order.filter(i=>!g.placed.has(i)));g.order=[...left,...g.order.filter(i=>g.placed.has(i))];const view=left.slice(0,SHOW);while(view.length<g.slots.length)view.push(null);g.slots=mixUp(view)}while(g.slots.join()===before);
  g.key=null;layout();tone([330,440,370]);$('say').textContent='Pieces shuffled.';
}
let was=performance.now();setInterval(()=>{const now=performance.now(),d=Math.min(1,(now-was)/1000);was=now;if(g&&g.phase==='play'&&!document.hidden){g.t+=d;$('clock').textContent=clock(g.t)}},200);
const put=(i,x,y,s,a=0)=>{const e=g.pcs[i];e.style.transform=`translate(${x}px,${y}px)`;e.firstElementChild.style.transform=`rotate(${a}deg) scale(${s})`};
const home=i=>{const p=g.C.list[g.homes[i]];return[BX+p.cx,BY+p.cy]};
const waiting=()=>g.order.filter(i=>!g.placed.has(i)&&!g.slots.includes(i));
function fix(i){const e=g.pcs[i];e.classList.add('set');e.removeAttribute('tabindex');e.removeAttribute('role');e.setAttribute('aria-hidden','true');$('low').append(e);put(i,...home(i),1)}
function layout(){
  if(!g)return;const b=$('wrap').getBoundingClientRect(),wide=b.width/b.height>1.12;
  const T=g.tray=wide?{x:660,y:14,w:406,h:482}:{x:14,y:512,w:632,h:Math.max(330,Math.min(560,b.height/b.width*660-526))};
  stage.setAttribute('viewBox',wide?'0 0 1080 510':`0 0 660 ${T.y+T.h+14}`);
  for(const[k,v]of Object.entries({x:T.x,y:T.y,width:T.w,height:T.h}))$('tray').setAttribute(k,v);
  const count=g.slots.length,TH=T.h-(g.n>SHOW?40:0),pw=g.C.w+g.C.m*.46,ph=g.C.h+g.C.m*.46;let best={s:0};
  for(let c=1;c<=count;c++){const r=Math.ceil(count/c),s=Math.min(g.n>30?1.25:1,(T.w-24)/c/pw,(TH-24)/r/ph);if(s>best.s)best={s,c,r}}
  g.small=best.s;g.spot=i=>{const k=g.slots.indexOf(i);return k<0?[T.x+T.w/2,T.y+T.h-24]:[T.x+12+(k%best.c+.5)*(T.w-24)/best.c,T.y+12+(Math.floor(k/best.c)+.5)*(TH-24)/best.r]};
  const off=waiting();$('more').textContent=off.length&&g.phase==='play'?`and ${off.length} more`:'';$('more').setAttribute('x',T.x+T.w/2);$('more').setAttribute('y',T.y+T.h-14);
  g.pcs.forEach((e,i)=>{e.style.display=g.phase==='play'&&off.includes(i)?'none':'';if(g.phase!=='look'&&!g.placed.has(i)&&!(drag&&drag.i===i))put(i,...g.spot(i),g.small)});
  const m=stage.getScreenCTM();if(m)for(const id of['end','look']){const s=$(id).style;s.left=m.a*T.x+m.e-b.left+'px';s.top=m.d*T.y+m.f-b.top+'px';s.width=m.a*T.w+'px';s.height=m.d*T.h+'px'}
}
function drop(i,x,y){
  const[a,b]=home(i);
  if(Math.hypot(x-a,y-b)<g.C.m*.5)return lock(i);
  // another piece belongs here, but if the two look the same they simply trade places
  const s=g.C.list.findIndex(p=>Math.hypot(x-BX-p.cx,y-BY-p.cy)<g.C.m*.5),j=g.homes.indexOf(s);
  if(s>=0&&g.alike&&!g.placed.has(j)&&g.alike(i,s)&&g.alike(j,g.homes[i])){g.homes[j]=g.homes[i];g.homes[i]=s;return lock(i)}
  put(i,...g.spot(i),g.small);if(x<646&&y<496)tone([240]);
}
function lock(i){
  if(g.placed.size===g.n-1)g.phase='end';tools();const k=g.slots.indexOf(i),next=waiting()[0];g.placed.add(i);if(k>=0)g.slots[k]=next??null;g.pcs[i].blur();fix(i);if(g.n>SHOW)layout();tone([523,784]);$('say').textContent=`${g.placed.size} of ${g.n} pieces in place.`;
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
$('help').onclick=()=>{if(!g||drag||g.phase!=='play')return;$('hint-h').textContent=g.pic.name;$('hint-pic').innerHTML=`<image href="${g.flat||url(g.pic)}" width="600" height="450"/><path d="${g.C.lines}" fill="none" stroke="#fff" stroke-width="${g.n>30?2:4}"/>`;$('hint').showModal()};
$('hint').onclick=e=>{if(e.target===$('hint'))$('hint').close()};
$('one').onclick=()=>{$('hint').close();if(!g||g.phase!=='play')return;const i=g.slots.find(k=>k!==null);if(i!==undefined)lock(i)};
const toMenu=()=>{try{speechSynthesis.cancel()}catch{}wait.forEach(clearTimeout);wait=[];if(g?.flat)URL.revokeObjectURL(g.flat);g=null;drag=null;stage.innerHTML='';$('play').hidden=true;$('menu').hidden=false;menu()};
$('back').onclick=toMenu;$('again').onclick=()=>start(g.pic.id);
$('next').onclick=()=>{const l=shown().includes(g.pic)?shown():PICTURES.filter(p=>p.level===level);start(l[(l.indexOf(g.pic)+1)%l.length].id)};
const sound=()=>{$('sound').setAttribute('aria-pressed',loud)};
$('sound').onclick=()=>{loud=!loud;save('loud',loud);if(!loud)try{speechSynthesis.cancel()}catch{}sound();tone([523])};
addEventListener('keydown',e=>{if(e.key==='Escape'&&g&&!$('hint').open)toMenu()});
const ro=new ResizeObserver(layout);ro.observe($('wrap'));

// ---------- begin, or carry on after an update of the page ----------
const hot=window.claude?.hot;hot?.snapshot?.(()=>g?{id:g.pic.id,n:g.n,placed:[...g.placed],order:g.order,t:g.t,homes:g.homes}:{});
const boot=d=>{const p=d&&PICTURES.find(p=>p.id===d.id);if(p&&GRID[d.n]){level=p.level;n=d.n}sound();menu();if(d&&d.id)start(d.id,d.placed,d.order,d.t||0,d.homes)};
if(hot?.ready)hot.ready(boot);else boot(hot?.data??{});
}
