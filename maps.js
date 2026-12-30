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
function city(r,w,h,cols,rows,bw,bh,gx,gy,ruin){const W=B(w,h),F=[],ox=120,oy=120,SP=[[60,60],[w-70,60],[60,h-90],[w-70,h-90]];
 for(let c=0;c<cols-1;c++)F.push([ox+(c+1)*bw+c*gx+gx/2-2,0,4,h,'lane']);for(let q=0;q<rows-1;q++)F.push([0,oy+(q+1)*bh+q*gy+gy/2-2,w,4,'lane']);
 for(let q=0;q<rows-1;q++)for(let c=0;c<cols-1;c++)SP.push([ox+(c+1)*bw+c*gx+gx/2|0,oy+(q+1)*bh+q*gy+gy/2|0]);
 for(let q=0;q<rows;q++)for(let c=0;c<cols;c++){const bx=ox+c*(bw+gx),by=oy+q*(bh+gy),v=Math.floor(r()*3);let bs=[];F.push([bx-10,by-10,bw+20,bh+20,'walk']);
  if(v==0)bs.push(bld(r,bx+20,by+20,bw-40,bh-40));
  else if(v==1){bs.push(bld(r,bx+20,by+20,bw*.45|0,bh-40));bs.push(bld(r,bx+20+(bw*.55|0),by+50,(bw*.45|0)-40,bh-100,{inner:0}))}
  else{const hh=bh*.5|0;bs.push(bld(r,bx+20,by+20,bw-40,hh));F.push([bx+20,by+hh+40,bw-40,bh-hh-60,'grass']);props(r,W,[bx+30,by+hh+50,bw-60,bh-hh-80],5,['c','r','v'],40)}
  for(const[a,b]of bs){W.push(...(ruin?a.filter(s=>s[4]=='p'||r()>.28):a));F.push(...b)}}
 for(let c=0;c<cols-1;c++)props(r,W,[ox+(c+1)*bw+c*gx+10,150,gx-20,h-300],6,['v','c'],40);for(let q=0;q<rows-1;q++)props(r,W,[150,oy+(q+1)*bh+q*gy+10,w-300,gy-20],10,['v','c','r'],40);
 if(ruin){props(r,W,[130,130,w-260,h-260],90,['x'],30);for(let i=0;i<14;i++)F.push([200+Math.floor(r()*(w-500)),200+Math.floor(r()*(h-500)),90,90,'crater'])}
 return{walls:W,floors:F,spawns:fixS(W,SP,w,h)}}
function industrial(r){const w=3800,h=2600,W=B(w,h),F=[];
 for(const[x,y,bw,bh]of[[150,150,1100,640],[1550,150,1200,680],[3050,150,600,700],[300,1250,900,640],[1500,1300,700,520],[2500,1250,1100,700]]){const[a,b]=bld(r,x,y,bw,bh,{floor:'metal',door:150});W.push(...a);F.push(...b)}
 F.push([0,0,w,h,'metal']);F.unshift(F.pop());
 props(r,W,[1300,860,2400,360],40,['k'],40);props(r,W,[1250,1950,1200,500],16,['k','c'],40);props(r,W,[150,880,1100,340],18,['c','r'],40);props(r,W,[1300,60,250,700],10,['r','c']);props(r,W,[3100,900,600,300],12,['k','r']);props(r,W,[900,60,500,90],0,['c']);props(r,W,[1100,700,2400,500],9,['q'],30);props(r,W,[2300,1900,1400,600],14,['c','r','k'],40);
 return{walls:W,floors:F,spawns:fixS(W,[[60,60],[w-70,60],[60,h-80],[w-70,h-80],[1900,1050],[1350,1060],[3500,1050]],w,h)}}
function desert(r){const w=3800,h=2600,W=B(w,h),F=[[0,0,w,h,'sand']].slice(1);
 W.push(...wall(1,240,240,3320,[[1500,240]],'b'),...wall(1,240,2330,3320,[[800,240],[2300,240]],'b'),...wall(0,240,270,2060,[[700,240],[1400,240]],'b'),...wall(0,3530,270,2060,[[500,240],[1300,240]],'b'),[270,270,90,90,'b'],[3440,270,90,90,'b'],[270,2210,90,90,'b'],[3440,2210,90,90,'b']);
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){if(r()<.28)continue;const cx=420+i*620,cy=420+j*620,bw=300+Math.floor(r()*220),bh=260+Math.floor(r()*190),[a,b]=bld(r,cx+Math.floor(r()*(560-bw)),cy+Math.floor(r()*(500-bh)),bw,bh,{inner:bw>350?1:0});W.push(...a);F.push(...b)}
 props(r,W,[300,300,3200,2000],70,['s'],50);props(r,W,[280,280,3240,2040],44,['c','r'],50);props(r,W,[300,300,3200,2000],16,['v'],60);props(r,W,[40,40,w-80,170],8,['v','s','x']);props(r,W,[40,2400,w-80,160],8,['v','s','x']);
 return{walls:W,floors:F,spawns:fixS(W,[[60,60],[w-70,60],[60,h-80],[w-70,h-80],[1900,1300],[1000,1300],[2800,1300]],w,h)}}
function lab(r){const w=2920,h=2200,W=B(w,h),F=[];
 for(let q=0;q<4;q++)for(let c=0;c<5;c++){const x=120+c*560,y=120+q*520,i=q*5+c;
  if(i==7||i==12){F.push([x,y,440,400,'metal']);for(let a=0;a<4;a++)for(let b=0;b<3;b++)W.push([x+40+a*110,y+40+b*130,50,50,'b']);continue}
  const ds=[1,1,1,1].map(()=>r()<.7?1:0);if(!ds.some(Boolean))ds[0]=1;const[a,b]=bld(r,x,y,440,400,{floor:'lab',doors:ds,door:110});W.push(...a);F.push(...b);props(r,W,[x+T+20,y+T+20,440-2*T-40,400-2*T-40],4,['d','c'],40)}
 props(r,W,[120,120,w-240,h-240],16,['c','r'],40);
 return{walls:W,floors:F,spawns:fixS(W,[[60,60],[w-60,60],[60,h-60],[w-60,h-60],[1740,1100],[620,580],[2300,1620]],w,h)}}
function reachable(W,w,h,start,pts){const g=40,nx=Math.ceil(w/g),ny=Math.ceil(h/g),CS=200,idx=new Map();
 W.forEach((o,i)=>{for(let cx=Math.floor(o[0]/CS);cx<=Math.floor((o[0]+o[2])/CS);cx++)for(let cy=Math.floor(o[1]/CS);cy<=Math.floor((o[1]+o[3])/CS);cy++){const k=cx*1000+cy;(idx.get(k)||idx.set(k,[]).get(k)).push(i)}});
 const bl=(x,y)=>{for(let cx=Math.floor((x-14)/CS);cx<=Math.floor((x+14)/CS);cx++)for(let cy=Math.floor((y-14)/CS);cy<=Math.floor((y+14)/CS);cy++){const a=idx.get(cx*1000+cy);if(a)for(const i of a){const[ax,ay,aw,ah]=W[i],qx=Math.max(ax,Math.min(x,ax+aw)),qy=Math.max(ay,Math.min(y,ay+ah));if((x-qx)**2+(y-qy)**2<196)return true}}return false};
 const seen=new Uint8Array(nx*ny),q=[(start[1]/g|0)*nx+(start[0]/g|0)];seen[q[0]]=1;
 while(q.length){const c=q.pop(),x=c%nx,y=c/nx|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=nx||Y>=ny)continue;const k=Y*nx+X;if(!seen[k]&&!bl(X*g+g/2,Y*g+g/2)){seen[k]=1;q.push(k)}}}
 return pts.filter(([x,y])=>seen[(y/g|0)*nx+(x/g|0)])}
function world(r){const w=7200,h=5400,W=B(w,h),F=[[0,0,w,h,'grass']],WT=[],FR=[],xc=y=>3400+Math.sin(y/650)*700+Math.sin(y/230)*120;
 for(const y of[1300,3100,4900])F.push([150,y,w-300,100,'dirt']);F.push([1500,300,100,4800,'dirt'],[5400,300,100,4800,'dirt']);
 for(let i=0;i*300<h;i++){const y=i*300,a=xc(y),b=xc(Math.min(y+300,h)),x0=Math.min(a,b)-85,x1=Math.max(a,b)+85;F.push([x0,y,x1-x0,300,'water']);
  if([4,10,16].includes(i)){WT.push([x0,y,x1-x0,100],[x0,y+200,x1-x0,100]);F.push([x0-70,y+100,x1-x0+140,100,'bridge'])}else WT.push([x0,y,x1-x0,300])}
 for(const[x,y,lw,lh]of[[900,2150,520,300],[1700,3950,600,380]]){F.push([x,y,lw,lh,'water']);WT.push([x,y,lw,lh]);FR.push([x,y,lw,lh])}
 const town=(tx,ty,cols,rows)=>{const cw=460,ch=380;F.push([tx,ty,cols*cw,rows*ch,'road']);FR.push([tx,ty,cols*cw,rows*ch]);
  for(let q=0;q<rows;q++)for(let c=0;c<cols;c++){const x0=tx+c*cw,y0=ty+q*ch;if(r()<.15){F.push([x0+30,y0+30,cw-60,ch-60,'grass']);continue}
   const bw=220+Math.floor(r()*(cw-300)),bh=200+Math.floor(r()*(ch-260)),[a,b]=bld(r,x0+30+Math.floor(r()*(cw-60-bw)),y0+30+Math.floor(r()*(ch-60-bh)),bw,bh,{inner:bw>300&&bh>260?1:0,door:90});W.push(...a);F.push(...b)}
  props(r,W,[tx,ty,cols*cw,rows*ch],cols*rows,['c','r','v'],40)};
 town(600,780,4,3);town(4700,700,4,3);town(600,2600,4,3);town(4700,2500,4,3);town(1200,4400,3,2);
 {const bx=4700,by=4300,bw=1400,bh=1000;F.push([bx,by,bw,bh,'metal']);FR.push([bx,by,bw,bh]);
  W.push(...wall(1,bx,by,bw,[[bw/2-100,200]],'b'),...wall(1,bx,by+bh-T,bw,[[bw/2-100,200]],'b'),...wall(0,bx,by+T,bh-2*T,[[4890-(by+T),120]],'b'),...wall(0,bx+bw-T,by+T,bh-2*T,[[4890-(by+T),120]],'b'));
  for(const[x,y,a,b2]of[[bx+120,by+100,300,260],[bx+560,by+120,360,240],[bx+420,by+640,500,260]]){const[q1,q2]=bld(r,x,y,a,b2,{floor:'metal',door:120});W.push(...q1);F.push(...q2)}
  props(r,W,[bx+40,by+40,bw-80,bh-80],16,['k','r','c'],40)}
 {F.push([4650,1950,520,230,'field'],[5250,1950,520,230,'field'],[4650,2200,520,10,'dirt']);FR.push([4650,1900,1700,360]);const[q1,q2]=bld(r,5800,1950,300,220,{door:110});W.push(...q1);F.push(...q2);props(r,W,[4650,1950,1200,230],8,['c'],40)}
 const dist=(x,y)=>Math.abs(x-xc(y)),blocked=(x,y,m)=>FR.some(([a,b,ww,hh])=>x>a-m&&x<a+ww+m&&y>b-m&&y<b+hh+m)||dist(x,y)<260||[1350,3150,4950].some(v=>Math.abs(y-v)<110)||[1550,5450].some(v=>Math.abs(x-v)<90);
 const cen=Array.from({length:18},()=>[300+r()*(w-600),300+r()*(h-600),400+r()*500]),used=new Set();let nt=0;
 for(let i=0;i<4000&&nt<1000;i++){const c=cen[Math.floor(r()*cen.length)],a=r()*6.283,d=Math.sqrt(r())*c[2],x=c[0]+Math.cos(a)*d,y=c[1]+Math.sin(a)*d,k=(x/55|0)+','+(y/55|0);if(x<80||y<80||x>w-80||y>h-80||blocked(x,y,60)||used.has(k))continue;used.add(k);W.push([x|0,y|0,26,26,'t']);nt++}
 for(let i=0,n=0;i<600&&n<70;i++){const x=200+r()*(w-400),y=200+r()*(h-400),rw=70+r()*60,rh=60+r()*50;if(blocked(x,y,120)||blocked(x+rw,y+rh,120))continue;const b=[x|0,y|0,rw|0,rh|0,'o'];if(W.some(o=>ov(b,o,30)))continue;W.push(b);n++}
 const cand=[[300,300],[w-300,300],[300,h-300],[w-300,h-300],[3600,2700],[1500,1000],[1500,2300],[5400,1100],[5400,3200],[2000,4900],[5400,4900],[1000,1500],[6200,1800],[900,3500],[6500,3400],[3400,500],[3300,5000]];for(let i=0;i<12;i++)cand.push([300+r()*(w-600)|0,300+r()*(h-600)|0]);
 const ALL=W.concat(WT),sp=fixS(ALL,cand,w,h);return{walls:W,floors:F,water:WT,spawns:reachable(ALL,w,h,[1550,1350],sp)}}
const mk=(name,color,w,h,g)=>({name,color,w,h,water:[],...g});
module.exports=[
 mk('도심','#2a2c30',3560,2200,city(rnd(11),3560,2200,4,3,720,560,140,140,false)),
 mk('산업단지','#3a3d40',3800,2600,industrial(rnd(22))),
 mk('사막 기지','#b79d6a',3800,2600,desert(rnd(33))),
 mk('연구시설','#cfd6dc',2920,2200,lab(rnd(44))),
 mk('폐허 도시','#2e2c2a',3700,2560,city(rnd(55),3700,2560,4,3,760,660,130,150,true)),
 mk('오픈월드','#44603a',7200,5400,world(rnd(66)))
];
