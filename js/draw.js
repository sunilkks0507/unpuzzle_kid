// Drawing tools for the pictures. Every picture is a string of SVG shapes on a 600 x 450 canvas.
// PICTURES fills up as the picture files load: addPictures(level, age, [[id, name, fact, draw], ...]).
const PICTURES = [];
const addPictures = (level, age, list) => { for (const [id, name, fact, draw] of list) PICTURES.push({ id, name, fact, level, age, draw }); };
const DRAW = (() => {
// ---------- basic shapes ----------
const E=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${t?` transform="rotate(${t} ${x} ${y})"`:''}/>`;
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const R=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const L=(d,c,w=8)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const O=(x,y,r,c,w=4,f='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const PG=(p,f,c,w=2)=>`<polygon points="${p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}" fill="${f}"${c?` stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`:''}/>`;
const S=(x,y,s,c,t=0)=>`<g transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)})${t?` rotate(${(+t).toFixed(1)})`:''} scale(${s})">${c}</g>`; // place, turn and size a group
const FLIP=c=>`<g transform="scale(-1 1)">${c}</g>`;
const many=(a,f)=>(typeof a==='number'?[...Array(a).keys()]:a).map(f).join('');
const grid=(c,r,f)=>many(r,y=>many(c,x=>f(x,y)));
const pol=(x,y,r,a)=>[+x+r*Math.cos(a*Math.PI/180),+y+r*Math.sin(a*Math.PI/180)];
const ngon=(x,y,r,n,a=-90)=>[...Array(n).keys()].map(i=>pol(x,y,r,a+i*360/n));
const star=(x,y,r,f,n=5,k=.45,a=-90)=>PG([...Array(n*2).keys()].map(i=>pol(x,y,i%2?r*k:r,a+i*180/n)),f);
const eye=(x,y,s=12)=>E(x,y,s,s*1.15,'#1d2038')+E(x+s*.3,y-s*.4,s*.36,s*.36,'#fff');
// ---------- colour and chance ----------
const hsl=(h,s,l)=>`hsl(${Math.round(((h%360)+360)%360)} ${Math.round(s)}% ${Math.round(l)}%)`;
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const rnd=s=>()=>{s=s*16807%2147483647;return(s-1)/2147483646}; // the same seed always gives the same picture
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const grad=(a,b,x2=0,y2=1)=>{const id=('g'+a+b+x2+y2).replace(/[^a-z0-9]/gi,'');return[`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,`url(#${id})`]};
const fill=(a,b,x=0,y=0,w=600,h=450,x2=0,y2=1)=>{const[d,u]=grad(a,b,x2,y2);return d+`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${u}"/>`};
// ---------- places ----------
const cloud=(x,y,s=1,c='#fff')=>E(x,y,46*s,26*s,c)+E(x-36*s,y+10*s,32*s,18*s,c)+E(x+38*s,y+10*s,34*s,18*s,c);
const flower=(x,y,c)=>L(`M${x} ${y+8}v26`,'#2f8a3e',5)+many([0,72,144,216,288],a=>{const t=a*Math.PI/180;return E(x+10*Math.sin(t),y-10*Math.cos(t),8,8,c)})+E(x,y,6,6,'#ffe066');
const field=(sky='#8fdcf5')=>R(0,0,600,450,0,sky)+E(515,75,44,44,'#ffd93b')+cloud(120,70)+cloud(355,55,.7)+P('M0 290Q140 200 300 270T600 240V450H0Z','#8ed05c')+P('M0 350Q200 300 380 345T600 330V450H0Z','#5fb545')+flower(50,385,'#ff6f91')+flower(550,380,'#fff')+flower(478,408,'#ffa53b');
const room=(wall,spot,top,edge)=>R(0,0,600,450,0,wall)+many([0,1,2,3,4],r=>many([0,1,2,3,4,5,6],c=>E(c*100+(r%2)*50,30+r*72,11,11,spot)))+R(0,345,600,105,0,top)+R(0,345,600,12,0,edge);
const ridge=(y,h,c,seed,n=8)=>{const r=rnd(seed);let d=`M0 450V${y}`,px=0,py=y;for(let i=1;i<=n;i++){const x=i*600/n,q=y-h*r()*(i%2?1:.35);d+=`Q${px+300/n} ${py} ${(px+x)/2} ${(py+q)/2}T${x} ${q}`;px=x;py=q}return P(d+'V450Z',c)}; // rolling hills
const peaks=(y,h,c,seed,n=5,snow='#fff')=>{const r=rnd(seed);return many(n,i=>{const x=(i+.5)*600/n+(r()-.5)*60,t=h*(.6+r()*.4),w=t*(.75+r()*.3);return PG([[x-w,y],[x,y-t],[x+w,y]],c)+PG([[x,y-t],[x+w,y],[x+w*.1,y]],'rgba(0,0,40,.13)')+(snow?PG([[x,y-t],[x+w*.28,y-t*.72],[x+w*.1,y-t*.78],[x-w*.03,y-t*.66],[x-w*.14,y-t*.77],[x-w*.28,y-t*.72]],snow):'')})};
const sea=(y,a,b,line='#fff',seed=3)=>{const r=rnd(seed);return fill(a,b,0,y,600,450-y)+many(Math.round((450-y)/5),()=>{const x=r()*580,q=y+8+r()*(435-y),w=(10+(q-y)*.12)*(.7+r());return`<path d="M${x.toFixed(0)} ${q.toFixed(0)}q${w.toFixed(0)} -${(w*.25).toFixed(0)} ${(w*2).toFixed(0)} 0" fill="none" stroke="${line}" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`})};
const stars=(n,seed,h=450,c='#fff3c2')=>{const r=rnd(seed);return many(n,()=>{const x=r()*600,y=r()*h,q=r();return q>.85?star(x,y,5+r()*5,c,4,.3):C(x.toFixed(0),y.toFixed(0),(1+q*2).toFixed(1),c)})};
// ---------- things: x, y is where they touch the ground ----------
const D='#1d2038';
const tree=(x,y,s=1,c='#3fa34d',t='#8a5230')=>S(x,y,s,R(-7,-50,14,50,4,t)+C(0,-82,38,c)+C(-26,-62,26,c)+C(26,-62,26,c)+C(-10,-94,16,'rgba(255,255,255,.18)')+P('M36 -96A40 40 0 0 1 4 -40A50 50 0 0 0 36 -96Z','rgba(0,0,40,.14)'));
const pine=(x,y,s=1,c='#24734a',snow)=>S(x,y,s,R(-6,-18,12,18,2,'#7a4a2a')+many(3,i=>PG([[-38+i*8,-15-i*30],[0,-75-i*28],[38-i*8,-15-i*30]],c)+PG([[0,-75-i*28],[38-i*8,-15-i*30],[6,-15-i*30]],'rgba(0,0,40,.15)')+(snow?PG([[-14,-53-i*28],[0,-75-i*28],[14,-53-i*28],[4,-58-i*28],[-5,-54-i*28]],'#fff'):'')));
const palm=(x,y,s=1,c='#2f9e4f')=>S(x,y,s,L('M0 0Q12 -60 -4 -118','#9a6236',11)+many([-165,-130,-60,-20,20,160],a=>{const p=pol(-4,-118,62,a),m=pol(-4,-128,40,a);return P(`M-4 -118Q${m[0].toFixed(0)} ${(m[1]-22).toFixed(0)} ${p[0].toFixed(0)} ${(p[1]+14).toFixed(0)}Q${m[0].toFixed(0)} ${(m[1]+2).toFixed(0)} -4 -118Z`,c)})+C(-10,-112,7,'#7a4420')+C(4,-110,7,'#7a4420'));
const bush=(x,y,s=1,c='#4fae4c')=>S(x,y,s,C(-20,-14,18,c)+C(20,-14,18,c)+C(0,-22,24,c)+R(-36,-12,72,12,6,c));
const house=(x,y,s=1,w='#fff1d6',r='#d9473a',d='#7a4ad0')=>S(x,y,s,R(-48,-70,96,70,3,w)+R(12,-70,36,70,3,'rgba(0,0,40,.08)')+R(24,-128,14,34,2,'#9a5a45')+PG([[-62,-68],[0,-122],[62,-68]],r)+PG([[0,-122],[62,-68],[20,-68]],'rgba(0,0,40,.15)')+R(-12,-40,24,40,4,d)+C(7,-20,2.500,'#ffd93b')+many([-40,20],q=>R(q,-56,20,22,3,'#bfe9fb')+L(`M${q+10} -56v22M${q} -45h20`,'#fff',2.500)));
const tower=(x,y,w,h,c,lit='#ffe9a0',seed=1,off='rgba(0,0,40,.22)')=>{x=+x;y=+y;w=+w;h=+h;const r=rnd(seed*77+5),nx=Math.max(2,Math.floor(w/17)),ny=Math.floor((h-14)/21),dx=w/nx;return R(x,y-h,w,h,2,c)+R(x+w*.72,y-h,w*.28,h,2,'rgba(0,0,40,.14)')+grid(nx,ny,(i,j)=>R((x+dx*i+dx/2-4.500).toFixed(1),(y-h+10+j*21).toFixed(1),9,12,1,r()<.68?lit:off))};
const boat=(x,y,s=1,c='#c9552b',a='#fff',b='#ffd13b')=>S(x,y,s,R(-2,-92,4,82,1,'#7a4420')+PG([[-6,-88],[-6,-18],[-46,-18]],a)+PG([[6,-80],[6,-18],[40,-18]],b)+P('M-52 -14H54Q46 14 28 14H-28Q-46 14 -52 -14Z',c)+R(-51,-14,104,6,2,'#fff3dc'));
const airship=(x,y,s,a,b)=>S(x,y,s,L('M-22 40L-11 66M22 40L11 66','#7a4420',2.500)+R(-13,64,26,20,4,'#a8683a')+P('M0 -58C62 -58 62 8 22 42H-22C-62 8 -62 -58 0 -58Z',a)+P('M0 -58C24 -58 26 8 9 42H-9C-26 8 -24 -58 0 -58Z',b)+P('M0 -58C46 -54 44 8 16 42H22C62 8 62 -58 0 -58Z',b)+P('M0 -58C-46 -54 -44 8 -16 42H-22C-62 8 -62 -58 0 -58Z',b)); // hot-air balloon
const person=(x,y,s=1,sh='#e8383d',sk='#b9734a',hr='#22202e',tr='#2a3a66')=>S(x,y,s,R(-12,-40,10,40,4,tr)+R(2,-40,10,40,4,tr)+L('M-13 -66L-23 -44M13 -66L23 -44',sk,7)+P('M-17 -38Q-20 -76 0 -76T17 -38Z',sh)+C(0,-90,15,sk)+P('M-16 -88Q-18 -108 0 -108T16 -88Q6 -100 -16 -88Z',hr)+C(-5,-88,2,D)+C(5,-88,2,D)+L('M-4 -81q4 4 8 0',D,2));
const car=(x,y,s=1,c='#f5493d')=>S(x,y,s,P('M-34 -30Q-26 -54 -8 -54H14Q28 -54 38 -30Z',c)+P('M-27 -31Q-21 -48 -8 -48H0V-31ZM5 -48H13Q23 -48 30 -31H5Z','#cdf1fc')+R(-56,-32,112,24,9,c)+R(-56,-16,112,8,4,'rgba(0,0,40,.2)')+E(53,-22,4,5,'#ffe98a')+many([-32,32],q=>C(q,-8,12,'#262b3d')+C(q,-8,5.500,'#dfe5ee')));
const fish=(x,y,s=1,a='#ff8a1f',b='#fff',t=0)=>S(x,y,s,PG([[22,0],[48,-20],[42,0],[48,20]],b)+P('M-10 -14Q4 -34 18 -16Z',b)+E(0,0,32,20,a)+P('M2 -19Q12 0 2 19Q-8 0 2 -19Z',b)+C(-18,-4,5,'#fff')+C(-19,-4,2.800,D),t);
const bird=(x,y,s=1,c=D)=>L(`M${x} ${y}q${12*s} -${14*s} ${22*s} 0q${10*s} -${14*s} ${22*s} 0`,c,4*s);
const planet=(x,y,r,a,b,ring)=>(ring?`<ellipse cx="${x}" cy="${y}" rx="${r*1.75}" ry="${r*.42}" fill="none" stroke="${ring}" stroke-width="${r*.2}" transform="rotate(-16 ${x} ${y})"/>`:'')+C(x,y,r,a)+E(x-r*.3,y-r*.25,r*.34,r*.18,b,-16)+E(x+r*.3,y+r*.35,r*.3,r*.14,b,-16)+P(`M${x} ${y-r}A${r} ${r} 0 0 1 ${x} ${y+r}A${r*1.35} ${r*1.35} 0 0 0 ${x} ${y-r}Z`,'rgba(0,0,40,.18)')+(ring?`<path d="M${x-r*1.7} ${y+r*.1}A${r*1.75} ${r*.42} -16 0 0 ${x+r*1.75} ${y-r*.35}" transform="rotate(-3 ${x} ${y})" fill="none" stroke="${ring}" stroke-width="${r*.2}"/>`:'');
const dino=(x,y,s=1,c='#5fb545',b='#d9f0a8',k='#ff8a3d')=>S(x,y,s,P('M20 -80Q70 -70 118 -18Q80 -30 40 -24Z',c)+many([[18,-118],[34,-96],[50,-78],[70,-62],[88,-46]],q=>PG([[q[0]-9,q[1]+14],[q[0]+7,q[1]-10],[q[0]+14,q[1]+18]],k))+P('M-26 -120Q10 -140 28 -96Q56 -58 44 -18Q0 -4 -24 -18Q-36 -60 -26 -120Z',c)+P('M-24 -88Q-6 -90 0 -52Q0 -24 -14 -16Q-34 -44 -24 -88Z',b)+E(-34,-132,44,28,c)+R(-26,-28,22,28,8,c)+R(16,-28,24,28,8,c)+L('M-26 -78L-46 -70',c,10)+C(-40,-142,7,'#fff')+C(-42,-142,4,D)+L('M-74 -124Q-54 -112 -34 -118',D,3)+C(-70,-136,2.500,D));
const lamp=(x,y,s=1,c='#2a3050',g='#ffe58a')=>S(x,y,s,C(0,-118,26,'rgba(255,229,138,.28)')+R(-3,-108,6,108,2,c)+R(-10,-6,20,6,2,c)+PG([[-9,-106],[-12,-128],[12,-128],[9,-106]],g)+PG([[-15,-127],[0,-140],[15,-127]],c));
const leaf=(x,y,s,c,t,v='rgba(255,255,255,.35)')=>S(x,y,s,P('M0 0Q-26 -30 0 -74Q26 -30 0 0Z',c)+L('M0 0V-60M0 -18l-10 -12M0 -18l10 -12M0 -36l-9 -11M0 -36l9 -11',v,2),t);
const moth=(x,y,s,a,b,t=0)=>S(x,y,s,many([-1,1],k=>P(`M0 0C${k*14} -46 ${k*58} -44 ${k*46} -8Q${k*40} 6 0 4Z`,a)+P(`M0 2C${k*36} 6 ${k*42} 34 ${k*22} 40Q${k*6} 36 0 8Z`,b)+C(k*30,-20,8,b)+C(k*30,-20,3.500,'#fff')+C(k*20,24,5,a)+L(`M${k*2} -14Q${k*6} -32 ${k*14} -34`,D,2))+E(0,4,4.500,19,D),t); // butterfly
const diya=(x,y,s=1)=>S(x,y,s,P('M0 -50Q16 -30 0 -16Q-16 -30 0 -50Z','#ffb52e')+P('M0 -40Q8 -28 0 -19Q-8 -28 0 -40Z','#fff3b0')+P('M-34 -18Q0 -8 34 -18Q28 8 0 8T-34 -18Z','#c9552b')+L('M-20 -6h40','#ffd13b',3));
// Splits the canvas into cells around points; each cell is a polygon
const cells=(pts,x0=0,y0=0,x1=600,y1=450)=>pts.map((p,i)=>{let q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];pts.forEach((o,j)=>{if(i===j||!q.length)return;const mx=(p[0]+o[0])/2,my=(p[1]+o[1])/2,nx=o[0]-p[0],ny=o[1]-p[1],f=v=>(v[0]-mx)*nx+(v[1]-my)*ny,n=[];q.forEach((a,k)=>{const b=q[(k+1)%q.length],u=f(a),w=f(b);if(u<=0)n.push(a);if(u*w<0){const t=u/(u-w);n.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});q=n});return q});
return{E,C,P,R,L,O,PG,S,FLIP,many,grid,pol,ngon,star,eye,hsl,mix,rnd,pick,grad,fill,cloud,flower,field,room,ridge,peaks,sea,stars,D,tree,pine,palm,bush,house,tower,boat,airship,person,car,fish,bird,planet,dino,lamp,leaf,moth,diya,cells};
})();
