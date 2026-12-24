// Cuts a 600 x 450 picture into jigsaw pieces. Gives the other files GRID (columns and rows for each size) and cut(n).
const { GRID, cut } = (() => {
const GRID={4:[2,2],6:[3,2],9:[3,3],12:[4,3],16:[4,4],20:[5,4],24:[6,4],30:[6,5],35:[7,5],48:[8,6],63:[9,7],80:[10,8]};

// ---------- cutting the picture ----------
const knob=[[.3,0],[.42,.07],[.4,-.04],[.38,-.11],[.34,-.23],[.5,-.23],[.66,-.23],[.62,-.11],[.6,-.04],[.58,.07],[.7,0]];
function side(ax,ay,bx,by,s,m){ // points of a wavy side from a to b, or a straight one when s is 0
  const len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len;
  if(!s)return[[ax,ay],[ax,ay],[bx,by],[bx,by]];
  return[[ax,ay],...knob.map(([t,h])=>{const d=len/2+(t-.5)*m,k=-h*m*s;return[ax+ux*d-uy*k,ay+uy*d+ux*k]}),[bx,by]];
}
const curve=p=>{let d='';for(let i=1;i<p.length;i+=3)d+='C'+p.slice(i,i+3).map(q=>q.map(v=>v.toFixed(1)).join(' ')).join(' ');return d};
function cut(n){
  const[c,r]=GRID[n],w=600/c,h=450/r,m=Math.min(w,h),V=[],H=[];
  for(let y=0;y<r;y++)for(let x=0;x<=c;x++)V.push(side(x*w,y*h,x*w,y*h+h,x&&x<c?((x+y)%2?1:-1):0,m));
  for(let y=0;y<=r;y++)for(let x=0;x<c;x++)H.push(side(x*w,y*h,x*w+w,y*h,y&&y<r?((x+y)%2?-1:1):0,m));
  const v=(x,y)=>V[y*(c+1)+x],o=(x,y)=>H[y*c+x],back=p=>[...p].reverse(),out=[];
  for(let y=0;y<r;y++)for(let x=0;x<c;x++){const cx=x*w+w/2,cy=y*h+h/2,mv=p=>p.map(q=>[q[0]-cx,q[1]-cy]);
    out.push({cx,cy,key:[(x+y)%2,!x,x===c-1,!y,y===r-1].join(),d:`M${-w/2} ${-h/2}`+[o(x,y),v(x+1,y),back(o(x,y+1)),back(v(x,y))].map(p=>curve(mv(p))).join('')+'Z'})}
  const lines=[...V,...H].filter(p=>p.length>4).map(p=>`M${p[0]}`+curve(p)).join('');
  return{c,r,w,h,m,list:out,lines};
}
return { GRID, cut };
})();
