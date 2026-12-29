const express=require('express'),http=require('http'),{Server}=require('socket.io'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const MAPS=require('./maps'),G=require('./guns'),{GUNS,SIGHT,ATT,GEAR,VEST,GLV,MELEE}=G,app=express(),srv=http.createServer(app),io=new Server(srv);
app.use(express.static(path.join(__dirname,'public')));
app.get('/guns.js',(q,r)=>r.type('js').send(`const D=${JSON.stringify(G)};const {GUNS,SIGHT,ATT,GEAR,EAR,VEST,GLV,MELEE}=D;const ok=${G.ok},defAtt=${G.defAtt};`));
// 계정/랭킹 저장 (Render 무료 플랜은 재배포 시 초기화 → DATA_DIR에 Disk 연결 권장)
const DB=path.join(process.env.DATA_DIR||__dirname,'users.json');let U={};try{U=JSON.parse(fs.readFileSync(DB))}catch{}
let dirty=0;setInterval(()=>{if(dirty){dirty=0;fs.writeFile(DB,JSON.stringify(U),()=>{})}},5000);
const hash=(p,s)=>crypto.scryptSync(String(p),s,32).toString('hex');
const pub=u=>({name:u.name,score:u.score,kills:u.kills,deaths:u.deaths,wins:u.wins,games:u.games,time:u.time|0,rank:Object.values(U).filter(x=>x.score>u.score).length+1});
app.get('/api/rank',(q,r)=>{const by=['score','kills','wins'].includes(q.query.by)?q.query.by:'score';r.json(Object.values(U).sort((a,b)=>b[by]-a[by]).slice(0,50).map(u=>({name:u.name,score:u.score,kills:u.kills,wins:u.wins})))});
// ===== 장비 검증/성능 계산 =====
const gun=id=>GUNS.find(x=>x.id==id);
const defGear=()=>({ear:'none',cloth:'green',hat:'none',bag:'small',vest:'none',glove:'none',eyes:'none',mask:'none',boot:'combat'});
const defLoad=()=>({gun:'m4a1',att:G.defAtt('ar'),sec:'g17',melee:'m9',gear:defGear()});
function clean(L){L=L||{};let g=gun(L.gun);if(!g||g.type=='pt')g=gun('m4a1');const sc=gun(L.sec),sec=sc&&sc.type=='pt'?sc:gun('g17'),d=G.defAtt(g.type),att={},ge={},dg=defGear();
 for(const k in ATT){const v=L.att&&L.att[k];att[k]=G.ok(g.type,k,v)?v:d[k]}
 for(const k in GEAR){const v=L.gear&&L.gear[k];ge[k]=Object.hasOwn(GEAR[k],v)?v:dg[k]}
 return{gun:g.id,att,sec:sec.id,melee:Object.hasOwn(MELEE,L.melee)?L.melee:'m9',gear:ge}}
const build1=(g,a)=>{const sg=SIGHT[a.sight];let spr=g.type=='sg'?.12:.03+g.rec*.0012,rec=g.rec,acc=Math.min(1.2,Math.max(.5,.5+(g.wt-2.5)*.08)),cap=g.mag,rlm=1,sup=!!g.sup,spd=1,dm=1,ap=0,still=1;
 const m=a.muzzle;if(m=='comp')rec*=.75;if(m=='brake')rec*=.65;if(m=='sup'||m=='lsup')sup=true;if(m=='choke')spr*=.7;
 const gp=a.grip;if(gp=='vert')rec*=.85;if(gp=='laser')spr*=.9;if(gp=='half'){rec*=.9;spr*=.95}if(gp=='bipod')still=.65;
 if(a.mag=='ext')cap+=Math.ceil(g.mag/3);if(a.mag=='drum'){cap=g.mag*2;rlm*=1.3;acc*=1.15}if(a.mag=='fast')rlm*=.75;
 const k=a.stock;if(k=='cheek')spr*=.9;if(k=='light')acc*=.85;if(k=='heavy'){rec*=.85;acc*=1.15}if(k=='skel'){rec*=.95;acc*=.9}if(k=='fold'){acc*=.8;spr*=1.15}
 const bl=a.barrel;if(bl=='long'){spr*=.8;acc*=1.1}if(bl=='short'){acc*=.85;spr*=1.2}if(bl=='heavy'){rec*=.85;acc*=1.1}
 if(a.ammo=='ap')ap=1;if(a.ammo=='hp')dm=1.12;if(a.ammo=='sub'){sup=true;spd=.7;dm=.9;spr*=.85}
 return{g,rec,spr,cap,sup,z:sg[1],fov:sg[2],rng:sg[3],acc:Math.min(1.5,Math.max(.4,acc)),rlm,spd,dm,ap,still}};
const BAG={none:1,small:3,assault:4,large:5};
function mkP(id,u,L){const ge=L.gear,g=gun(L.gun),sg=gun(L.sec);
 return{id,n:u.name,u,sl:[{st:build1(g,L.att)},{st:build1(sg,G.defAtt('pt'))}],melee:L.melee,slow:(ge.bag=='large'?.96:1)*(ge.vest=='plate'?.95:1),glv:GLV[ge.glove],vm:VEST[ge.vest],bm:BAG[ge.bag],
  v:{g:g.id,g2:sg.id,m:L.melee,cur:0,sk:L.att.sight,mu:L.att.muzzle,pt:L.att.paint,cl:ge.cloth,ht:ge.hat,bg:ge.bag,ea:ge.ear,vs:ge.vest,gl:ge.glove,ey:ge.eyes,mk:ge.mask,bt:ge.boot},k:0,d:0,in:{k:{}},join:Date.now()}}
const D={head:60,body:34,arm:20},rooms={};let rid=1;
const san=s=>String(s||'').slice(0,14).trim(),emit=(id,e,d)=>io.sockets.sockets.get(id)?.emit(e,d);
const hit=(m,x,y,r=14)=>m.walls.some(([a,b,w,h])=>{const cx=Math.max(a,Math.min(x,a+w)),cy=Math.max(b,Math.min(y,b+h));return (x-cx)**2+(y-cy)**2<r*r});
const seg=(x1,y1,x2,y2,[a,b,w,h])=>{let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;for(const[p,q]of[[-dx,x1-a],[dx,a+w-x1],[-dy,y1-b],[dy,b+h-y1]]){if(p===0){if(q<0)return false}else{const t=q/p;if(p<0){if(t>t0)t0=t}else if(t<t1)t1=t;if(t0>t1)return false}}return true};
const NEAR=110;
const see=(m,p,x,y)=>{const d=Math.hypot(x-p.x,y-p.y);if(d>NEAR){const[fv,R]=p.cone;if(d>R)return false;if(Math.abs(((Math.atan2(y-p.y,x-p.x)-p.a+3*Math.PI)%(2*Math.PI))-Math.PI)>fv)return false}return !m.walls.some(w=>seg(p.x,p.y,x,y,w))};
function spawn(r,p){const o=Object.values(r.ps).filter(q=>q!==p&&q.alive);let best=r.m.spawns[0],bd=-1;for(const s of r.m.spawns){const d=Math.min(1e9,...o.map(q=>Math.hypot(q.x-s[0],q.y-s[1])));if(d>bd+Math.random()*200){bd=d;best=s}}
 Object.assign(p,{x:best[0],y:best[1],hp:100,alive:true,cur:0,next:0,swapAt:0,sw:0,a:0,respawn:0,sf:0,cone:[1.396,1000]});
 p.sl.forEach((w,i)=>Object.assign(w,{ammo:w.st.cap,mags:i?(p.bm>2?3:2):p.bm,rl:0,next:0,held:false,bl:0,bloom:0}));p.v.cur=0}
function reset(r){r.end=Date.now()+r.time*1000;r.over=0;r.bs=[];for(const p of Object.values(r.ps)){p.k=p.d=0;spawn(r,p)}}
function leave(s){const r=s.r;if(!r)return;const p=r.ps[s.id];if(p){p.u.time+=(Date.now()-p.join)/1000;dirty=1;delete r.ps[s.id]}s.r=null;if(!Object.keys(r.ps).length)delete rooms[r.id]}
io.on('connection',s=>{
 s.on('signup',(d,cb)=>{d=d||{};const n=san(d.name),k=n.toLowerCase();if(n.length<2||String(d.pw||'').length<4)return cb({err:'닉네임 2자 이상, 비밀번호 4자 이상'});if(U[k])return cb({err:'이미 존재하는 닉네임입니다'});const salt=crypto.randomBytes(8).toString('hex');U[k]={name:n,salt,h:hash(d.pw,salt),score:0,kills:0,deaths:0,wins:0,games:0,time:0};dirty=1;s.u=U[k];cb({u:pub(s.u)})});
 s.on('login',(d,cb)=>{d=d||{};const u=U[san(d.name).toLowerCase()];if(!u||hash(d.pw,u.salt)!==u.h)return cb({err:'닉네임 또는 비밀번호가 틀렸습니다'});s.u=u;cb({u:pub(u)})});
 s.on('profile',cb=>s.u&&cb(pub(s.u)));
 s.on('getload',cb=>s.u&&cb(clean(s.u.load||defLoad())));
 s.on('setload',(d,cb)=>{if(!s.u)return;s.u.load=clean(d);dirty=1;cb(s.u.load)});
 s.on('rooms',cb=>cb(Object.values(rooms).map(r=>({id:r.id,name:r.name,owner:r.owner,n:Object.keys(r.ps).length,max:r.max,map:r.m.name,mode:r.mode,lock:!!r.pw}))));
 s.on('create',(d,cb)=>{if(!s.u)return;d=d||{};const m=MAPS[Math.max(0,Math.min(4,+d.map|0))];const r={id:'r'+rid++,name:san(d.name)||s.u.name+'의 서버',owner:s.u.name,m,max:Math.max(2,Math.min(16,+d.max||8)),mode:d.mode=='k20'?'k20':'dm',pw:String(d.pw||'').slice(0,20),time:Math.max(1,Math.min(15,+d.time||5))*60,ps:{},bs:[]};r.end=Date.now()+r.time*1000;r.over=0;rooms[r.id]=r;cb({id:r.id})});
 s.on('join',(d,cb)=>{d=d||{};const r=rooms[d.id];if(!s.u||!r)return cb({err:'서버가 없습니다'});if(Object.keys(r.ps).length>=r.max)return cb({err:'인원이 가득 찼습니다'});if(r.pw&&r.pw!==d.pw)return cb({err:'비밀번호가 틀렸습니다'});leave(s);s.r=r;const L=clean(s.u.load||defLoad());const p=r.ps[s.id]=mkP(s.id,s.u,L);spawn(r,p);
  cb({name:r.name,color:r.m.color,w:r.m.w,h:r.m.h,walls:r.m.walls,floors:r.m.floors,v:p.v,att:L.att,gun:L.gun,sec:L.sec,melee:L.melee})});
 s.on('input',d=>{const p=s.r&&s.r.ps[s.id];if(p&&d)p.in={k:d.k||{},a:+d.ang||0,fire:!!d.fire,aim:!!d.aim,shift:!!d.shift,rl:!!d.rl,slot:Number.isInteger(d.slot)?d.slot:undefined}});
 s.on('leave',()=>leave(s));s.on('disconnect',()=>leave(s));
});
function hurt(r,q,amt,oid,now){if(!q.alive)return;q.hp-=amt;if(q.hp<=0){q.alive=false;q.respawn=now+3000;q.d++;q.u.deaths++;const sh=r.ps[oid];if(sh){sh.k++;sh.u.kills++;sh.u.score+=100}dirty=1;for(const id of Object.keys(r.ps))emit(id,'kill',{a:sh?sh.n:'?',v:q.n})}}
function bang(r,p,sup){for(const q of Object.values(r.ps)){if(!q.alive)continue;const d=q===p?0:Math.hypot(q.x-p.x,q.y-p.y);if(d<900)emit(q.id,'bang',{d,self:q===p,s:sup})}}
function strike(r,p,m,now){for(const q of Object.values(r.ps)){if(q===p||!q.alive)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d>m[2]+14)continue;const df=Math.abs(((Math.atan2(q.y-p.y,q.x-p.x)-p.a+3*Math.PI)%(2*Math.PI))-Math.PI);if(df>.9||r.m.walls.some(w=>seg(p.x,p.y,q.x,q.y,w)))continue;hurt(r,q,m[1]*q.vm,p.id,now);break}}
function step(r,p,dt,now){
 if(!p.alive){if(now>p.respawn)spawn(r,p);return}
 const i=p.in,k=i.k,dx=(k.d?1:0)-(k.a?1:0),dy=(k.s?1:0)-(k.w?1:0),l=Math.hypot(dx,dy)||1,mv=!!(dx||dy);
 if(i.slot!==undefined&&i.slot!==p.cur&&i.slot>=0&&i.slot<3){if(p.cur<2)p.sl[p.cur].rl=0;p.cur=i.slot;p.v.cur=p.cur;p.swapAt=now+350}
 const me=p.cur==2,W=me?null:p.sl[p.cur],st=W&&W.st;
 p.a=i.a||0;p.sf=(i.shift&&mv)?Math.min(1,p.sf+dt/(me?.5:st.acc)):Math.max(0,p.sf-dt/.25);p.sprint=p.sf>.5;
 const dot=mv?dx/l*Math.cos(p.a)+dy/l*Math.sin(p.a):1;
 let sp=125+100*p.sf;if(i.aim&&!me)sp*=p.sf>.1?.85:.6;if(me)sp*=1.08;if(dot<-.3&&p.sf>.1)sp*=.65;sp*=p.slow*dt;
 if(!hit(r.m,p.x+dx/l*sp,p.y))p.x+=dx/l*sp;if(!hit(r.m,p.x,p.y+dy/l*sp))p.y+=dy/l*sp;
 p.cone=(i.aim&&!me)?[st.fov,st.rng]:[1.396,1000];
 if(me){p.spr=0;if(i.fire&&now>=p.next&&now>=p.swapAt){const m=MELEE[p.melee];p.next=now+m[3];p.sw=now+250;strike(r,p,m,now)}return}
 const g=st.g;W.bloom=Math.max(0,W.bloom-dt*.3);p.spr=(st.spr*(1+(mv?.9:0)+p.sf*.8)*(mv?1:st.still)+W.bloom)*(i.aim?(g.type=='sr'?.15:g.type=='dmr'?.3:.35):1);
 if(W.rl&&now>=W.rl){W.rl=0;W.mags--;W.ammo=st.cap}
 if(!W.rl&&W.mags>0&&W.ammo<st.cap&&(i.rl||W.ammo<=0))W.rl=now+(g.type=='lmg'?4000:1800)*p.glv*st.rlm;
 const trig=i.fire&&!W.held;W.held=!!i.fire;const can=!(i.shift&&mv&&!i.aim&&dot>=-.3);if(!can)W.bl=0;
 if(g.mode=='burst'&&trig&&!W.bl&&can)W.bl=3;
 const want=g.mode=='auto'?i.fire:g.mode=='burst'?W.bl>0:trig;
 if(want&&can&&!W.rl&&W.ammo>0&&now>=W.next&&now>=p.swapAt){W.next=now+60000/(g.mode=='burst'?900:g.rpm);W.ammo--;if(W.bl)W.bl--;
  const spr=p.spr;W.bloom=Math.min(.1,W.bloom+st.rec*.0006);
  const v=(g.type=='sr'||g.type=='dmr')?6500*st.spd:4500*st.spd;
  for(let n=0;n<g.pel;n++){const a=p.a+(Math.random()-.5)*spr*(g.pel>1?2:1);r.bs.push({x:p.x+Math.cos(p.a)*18,y:p.y+Math.sin(p.a)*18,vx:Math.cos(a)*v,vy:Math.sin(a)*v,o:p.id,d:g.sc*st.dm,ap:st.ap,life:.9})}
  bang(r,p,st.sup)}
}
function bullets(r,dt,now){r.bs=r.bs.filter(b=>{b.life-=dt;if(b.life<=0)return false;const n=Math.ceil(Math.hypot(b.vx,b.vy)*dt/10);
 for(let j=0;j<n;j++){b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;if(hit(r.m,b.x,b.y,1))return false;
  for(const p of Object.values(r.ps)){if(p.id==b.o||!p.alive)continue;const rx=b.x-p.x,ry=b.y-p.y,d2=rx*rx+ry*ry;if(d2>196)continue;
   const lat=-rx*Math.sin(p.a)+ry*Math.cos(p.a),z=d2<36?'head':Math.abs(lat)>8?'arm':'body';
   hurt(r,p,D[z]*b.d*(z=='head'?(p.v.ht=='helmet'?.7:1):(b.ap?1-(1-p.vm)*.4:p.vm)),b.o,now);return false}}
 return true})}
function finish(r,ps,now){r.over=now+8000;const sb=ps.map(p=>({n:p.n,k:p.k,d:p.d})).sort((a,b)=>b.k-a.k);
 ps.forEach(p=>{p.u.games++;p.u.score+=10});const w=ps.find(p=>p.n==sb[0]?.n);if(w&&ps.length>1)w.u.wins++;dirty=1;ps.forEach(p=>emit(p.id,'over',{sb}))}
setInterval(()=>{const now=Date.now(),dt=1/30;for(const r of Object.values(rooms)){
 if(r.over){if(now>r.over)reset(r);else continue}
 const ps=Object.values(r.ps);ps.forEach(p=>step(r,p,dt,now));bullets(r,dt,now);
 if(now>r.end||(r.mode=='k20'&&ps.some(p=>p.k>=20))){finish(r,ps,now);continue}
 const sb=ps.map(p=>({n:p.n,k:p.k,d:p.d})).sort((a,b)=>b.k-a.k).slice(0,8);
 for(const p of ps){const W=p.cur<2?p.sl[p.cur]:null;emit(p.id,'s',{t:Math.max(0,(r.end-now)/1000|0),
  me:{x:p.x,y:p.y,hp:p.hp,cur:p.cur,ammo:W?W.ammo:0,cap:W?W.st.cap:0,mags:W?W.mags:0,z:W?W.st.z:1,fov:p.cone[0],rng:p.cone[1],bl:W?W.bloom:0,sprint:p.sprint,mode:W?W.st.g.mode:'melee',rl:!!W&&W.rl>now,alive:p.alive,rs:Math.max(0,Math.ceil((p.respawn-now)/1000)),aim:!!p.in.aim,sw:p.sw>now?1:0,sp:p.cur<2?p.spr||0:0},
  ps:ps.filter(o=>o!==p&&o.alive&&see(r.m,p,o.x,o.y)).map(o=>({n:o.n,x:o.x|0,y:o.y|0,a:+o.a.toFixed(2),hp:o.hp,v:o.v,sw:o.sw>now?1:0})),
  bs:r.bs.filter(b=>see(r.m,p,b.x,b.y)).map(b=>[b.x|0,b.y|0,+Math.atan2(b.vy,b.vx).toFixed(2)]),sb})}
}},33);
srv.listen(process.env.PORT||3000,()=>console.log('FRONTLINE on',process.env.PORT||3000));
