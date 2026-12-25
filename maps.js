const T=30,rnd=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
const B=(w,h)=>[[-40,-40,w+80,40,'b'],[-40,h,w+80,40,'b'],[-40,0,40,h,'b'],[w,0,40,h,'b']];
const SZ={c:[46,46],k:[132,48],v:[98,48],r:[28,28],s:[112,26],x:[34,34],d:[84,36],q:[300,16]};
const wall=(h,x,y,l,gaps,t)=>{const o=[];let c=0;for(const[s,g]of[...gaps,[l,0]]){if(s>c)o.push(h?[x+c,y,s-c,T,t]:[x,y+c,T,s-c,t]);c=s+g}return o};
function bld(r,x,y,w,h,o={}){const D=o.door||100,j=l=>40+Math.floor(r()*Math.max(1,l-D-80)),ds=o.doors||[1,1,1,1],W=[],F=[[x+T,y+T,w-2*T,h-2*T,o.floor||'tile']],e=(a,l)=>a?[[j(l),D]]:[];
 W.push(...wall(1,x,y,w,e(ds[0],w),'b'),...wall(1,x,y+h-T,w,e(ds[2],w),'b'),...wall(0,x,y+T,h-2*T,e(ds[3],h-2*T),'b'),...wall(0,x+w-T,y+T,h-2*T,e(ds[1],h-2*T),'b'));
 if(o.inner!==0){const pj=l=>[[Math.floor(l*.2-D/2+(r()-.5)*40),D],[Math.floor(l*.7-D/2+(r()-.5)*40),D]];
  if(w>300)W.push(...wall(0,x+(w>>1),y+T,h-2*T,pj(h-2*T),'p'));if(h>300)W.push(...wall(1,x+T,y+(h>>1),w-2*T,pj(w-2*T),'p'))}
 return[W,F]}
const ov=(a,b,m)=>a[0]<b[0]+b[2]+m&&a[0]+a[2]+m>b[0]&&a[1]<b[1]+b[3]+m&&a[1]+a[3]+m>b[1];
function props(r,W,ar,n,types,m=34){let c=0;for(let t=0;c<n&&t<n*40;t++){const ty=types[Math.floor(r()*types.length)];let[pw,ph]=SZ[ty];if(r()<.5&&'kvs'.includes(ty))[pw,ph]=[ph,pw];if(ar[2]<=pw||ar[3]<=ph)continue;const b=[ar[0]+Math.floor(r()*(ar[2]-pw)),ar[1]+Math.floor(r()*(ar[3]-ph)),pw,ph,ty];if(!W.some(w=>ov(b,w,m))){W.push(b);c++}}}
const free=(W,x,y,rad)=>!W.some(([a,b,w,h])=>{const cx=Math.max(a,Math.min(x,a+w)),cy=Math.max(b,Math.min(y,b+h));return(x-cx)**2+(y-cy)**2<rad*rad});
function fixS(W,S,w,h){return S.map(([x,y])=>{for(let d=0;d<400;d+=15)for(let a=0;a<6.3;a+=.5){const nx=x+Math.cos(a)*d,ny=y+Math.sin(a)*d;if(nx>40&&ny>40&&nx<w-40&&ny<h-40&&free(W,nx,ny,26))return[nx|0,ny|0]}return[x,y]})}
function city(r,w,h,cols,rows,bw,bh,gx,gy,ruin){const W=B(w,h),F=[],ox=120,oy=120;
 for(let c=0;c<cols-1;c++)F.push([ox+(c+1)*bw+c*gx+gx/2-2,0,4,h,'lane']);for(let q=0;q<rows-1;q++)F.push([0,oy+(q+1)*bh+q*gy+gy/2-2,w,4,'lane']);
 for(let q=0;q<rows;q++)for(let c=0;c<cols;c++){const bx=ox+c*(bw+gx),by=oy+q*(bh+gy),v=Math.floor(r()*3);let bs=[];F.push([bx-10,by-10,bw+20,bh+20,'walk']);
  if(v==0)bs.push(bld(r,bx+20,by+20,bw-40,bh-40));
  else if(v==1){bs.push(bld(r,bx+20,by+20,bw*.45|0,bh-40));bs.push(bld(r,bx+20+(bw*.55|0),by+50,(bw*.45|0)-40,bh-100,{inner:0}))}
  else{const hh=bh*.5|0;bs.push(bld(r,bx+20,by+20,bw-40,hh));F.push([bx+20,by+hh+40,bw-40,bh-hh-60,'grass']);props(r,W,[bx+30,by+hh+50,bw-60,bh-hh-80],5,['c','r','v'],40)}
  for(const[a,b]of bs){W.push(...(ruin?a.filter(s=>s[4]=='p'||r()>.28):a));F.push(...b)}}
 for(let c=0;c<cols-1;c++)props(r,W,[ox+(c+1)*bw+c*gx+10,150,gx-20,h-300],5,['v','c'],40);for(let q=0;q<rows-1;q++)props(r,W,[150,oy+(q+1)*bh+q*gy+10,w-300,gy-20],8,['v','c','r'],40);
 if(ruin){props(r,W,[130,130,w-260,h-260],60,['x'],30);for(let i=0;i<9;i++)F.push([200+Math.floor(r()*(w-500)),200+Math.floor(r()*(h-500)),90,90,'crater'])}
 return{walls:W,floors:F,spawns:fixS(W,[[60,60],[w-70,60],[60,h-90],[w-70,h-90],[w>>1,oy+bh+(gy>>1)]],w,h)}}
function industrial(r){const w=2800,h=1700,W=B(w,h),F=[];
 for(const[x,y,bw,bh]of[[150,150,900,560],[1500,150,1000,600],[300,1000,800,520],[1700,1100,520,420]]){const[a,b]=bld(r,x,y,bw,bh,{floor:'metal',door:150});W.push(...a);F.push(...b)}
 props(r,W,[1100,760,1500,300],26,['k'],40);props(r,W,[1250,1100,380,450],10,['k','c'],40);props(r,W,[140,760,900,200],12,['c','r'],40);props(r,W,[1150,100,320,500],8,['r','c']);props(r,W,[2300,800,400,250],8,['k','r']);props(r,W,[1100,700,1500,360],6,['q'],30);
 return{walls:W,floors:F,spawns:fixS(W,[[60,60],[w-70,60],[60,h-80],[w-70,h-80],[1400,730]],w,h)}}
function desert(r){const w=2800,h=1800,W=B(w,h),F=[];
 W.push(...wall(1,200,200,2400,[[1100,200]],'b'),...wall(1,200,1570,2400,[[600,200],[1700,200]],'b'),...wall(0,200,230,1340,[[500,200],[1000,200]],'b'),...wall(0,2570,230,1340,[[400,200],[1000,200]],'b'),[230,230,90,90,'b'],[2480,230,90,90,'b'],[230,1480,90,90,'b'],[2480,1480,90,90,'b']);
 for(const[x,y,bw,bh]of[[340,340,380,280],[820,320,300,320],[1250,350,420,300],[1800,340,360,280],[2200,380,280,260],[350,1000,420,300],[900,1100,300,300],[1400,1000,520,380],[2050,1050,380,300],[2280,1430,220,110]]){const[a,b]=bld(r,x,y,bw,bh,{inner:bw>350?1:0});W.push(...a);F.push(...b)}
 props(r,W,[260,260,2280,1280],40,['s'],50);props(r,W,[240,240,2320,1320],30,['c','r'],50);props(r,W,[260,260,2280,1280],10,['v'],60);props(r,W,[40,40,w-80,150],6,['v','s','x']);props(r,W,[40,1620,w-80,140],6,['v','s','x']);
 return{walls:W,floors:F,spawns:fixS(W,[[60,60],[w-70,60],[60,h-80],[w-70,h-80],[1400,880]],w,h)}}
function lab(r){const w=2360,h=1680,W=B(w,h),F=[];
 for(let q=0;q<3;q++)for(let c=0;c<4;c++){const x=120+c*560,y=120+q*520,i=q*4+c;
  if(i==5||i==6){F.push([x,y,440,400,'metal']);for(let a=0;a<4;a++)for(let b=0;b<3;b++)W.push([x+40+a*110,y+40+b*130,50,50,'b']);continue}
  const ds=[1,1,1,1].map(()=>r()<.7?1:0);if(!ds.some(Boolean))ds[0]=1;const[a,b]=bld(r,x,y,440,400,{floor:'lab',doors:ds,door:110});W.push(...a);F.push(...b);props(r,W,[x+T+20,y+T+20,440-2*T-40,400-2*T-40],4,['d','c'],40)}
 props(r,W,[120,120,w-240,h-240],10,['c','r'],40);
 return{walls:W,floors:F,spawns:fixS(W,[[60,60],[w-60,60],[60,h-60],[w-60,h-60],[1180,580]],w,h)}}
const mk=(name,color,w,h,g)=>({name,color,w,h,...g});
module.exports=[
 mk('도심','#2a2c30',2700,1560,city(rnd(11),2700,1560,3,2,720,560,140,140,false)),
 mk('산업단지','#3a3d40',2800,1700,industrial(rnd(22))),
 mk('사막 기지','#b79d6a',2800,1800,desert(rnd(33))),
 mk('연구시설','#cfd6dc',2360,1680,lab(rnd(44))),
 mk('폐허 도시','#2e2c2a',2800,1800,city(rnd(55),2800,1800,3,2,760,660,130,150,true))
];
