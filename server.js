const express=require('express'),http=require('http'),{Server}=require('socket.io'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const MAPS=require('./maps'),G=require('./guns'),{GUNS,SIGHT,ATT,GEAR,EAR}=G,app=express(),srv=http.createServer(app),io=new Server(srv);
app.use(express.static(path.join(__dirname,'public')));
app.get('/guns.js',(q,r)=>r.type('js').send(`const D=${JSON.stringify(G)};const {GUNS,SIGHT,ATT,GEAR,EAR}=D;const ok=${G.ok},defAtt=${G.defAtt};`));
// 계정/랭킹 저장 (Render 무료 플랜은 재배포 시 초기화 → DATA_DIR에 Disk 연결 권장)
const DB=path.join(process.env.DATA_DIR||__dirname,'users.json');let U={};try{U=JSON.parse(fs.readFileSync(DB))}catch{}
let dirty=0;setInterval(()=>{if(dirty){dirty=0;fs.writeFile(DB,JSON.stringify(U),()=>{})}},5000);
const hash=(p,s)=>crypto.scryptSync(String(p),s,32).toString('hex');
const pub=u=>({name:u.name,score:u.score,kills:u.kills,deaths:u.deaths,wins:u.wins,games:u.games,time:u.time|0,rank:Object.values(U).filter(x=>x.score>u.score).length+1});
app.get('/api/rank',(q,r)=>{const by=['score','kills','wins'].includes(q.query.by)?q.query.by:'score';r.json(Object.values(U).sort((a,b)=>b[by]-a[by]).slice(0,50).map(u=>({name:u.name,score:u.score,kills:u.kills,wins:u.wins})))});
const defLoad=()=>({gun:'m4a1',att:G.defAtt('ar'),gear:{ear:'none',cloth:'green',hat:'none',bag:'small'}});
function clean(L){L=L||{};const g=GUNS.find(x=>x.id==L.gun)||GUNS[1],d=G.defAtt(g.type),att={},ge={};for(const k in ATT){const v=L.att&&L.att[k];att[k]=G.ok(g.type,k,v)?v:d[k]}for(const k in GEAR){const v=L.gear&&L.gear[k];ge[k]=Object.hasOwn(GEAR[k],v)?v:defLoad().gear[k]}return{gun:g.id,att,gear:ge}}
const build=L=>{const g=GUNS.find(x=>x.id==L.gun),a=L.att,sg=SIGHT[a.sight];let spr=.01+g.rec*.0005;if(a.grip=='laser')spr*=.9;if(a.stock=='cheek')spr*=.9;if(g.type=='sg')spr=.08;
 return{g,rec:g.rec*(a.muzzle=='comp'?.75:1)*(a.grip=='vert'?.85:1),spr,cap:g.mag+(a.mag=='ext'?Math.ceil(g.mag/3):0),mags:{none:1,small:3,large:5}[L.gear.bag],sup:g.sup||a.muzzle=='sup',z:sg[1],fov:sg[2],rng:sg[3],acc:Math.min(1.2,Math.max(.5,.5+(g.wt-2.5)*.08))*(a.stock=='light'?.85:1),slow:L.gear.bag=='large'?.96:1}};
const D={head:60,body:34,arm:20},rooms={};let rid=1;
const san=s=>String(s||'').slice(0,14).trim(),emit=(id,e,d)=>io.sockets.sockets.get(id)?.emit(e,d);
const hit=(m,x,y,r=14)=>m.walls.some(([a,b,w,h])=>{const cx=Math.max(a,Math.min(x,a+w)),cy=Math.max(b,Math.min(y,b+h));return (x-cx)**2+(y-cy)**2<r*r});
const seg=(x1,y1,x2,y2,[a,b,w,h])=>{let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;for(const[p,q]of[[-dx,x1-a],[dx,a+w-x1],[-dy,y1-b],[dy,b+h-y1]]){if(p===0){if(q<0)return false}else{const t=q/p;if(p<0){if(t>t0)t0=t}else if(t<t1)t1=t;if(t0>t1)return false}}return true};
const see=(m,p,x,y)=>{const[fv,R]=p.cone,d=Math.hypot(x-p.x,y-p.y);if(d>R)return false;if(d>1&&Math.abs(((Math.atan2(y-p.y,x-p.x)-p.a+3*Math.PI)%(2*Math.PI))-Math.PI)>fv)return false;return !m.walls.some(w=>seg(p.x,p.y,x,y,w))};
function spawn(r,p){const o=Object.values(r.ps).filter(q=>q!==p&&q.alive);let best=r.m.spawns[0],bd=-1;for(const s of r.m.spawns){const d=Math.min(1e9,...o.map(q=>Math.hypot(q.x-s[0],q.y-s[1])));if(d>bd+Math.random()*200){bd=d;best=s}}Object.assign(p,{x:best[0],y:best[1],hp:100,alive:true,ammo:p.st.cap,mags:p.st.mags,rl:0,next:0,a:0,respawn:0,sf:0,bloom:0,bl:0,held:false,cone:[1.396,1000]})}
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
 s.on('join',(d,cb)=>{d=d||{};const r=rooms[d.id];if(!s.u||!r)return cb({err:'서버가 없습니다'});if(Object.keys(r.ps).length>=r.max)return cb({err:'인원이 가득 찼습니다'});if(r.pw&&r.pw!==d.pw)return cb({err:'비밀번호가 틀렸습니다'});leave(s);s.r=r;const L=clean(s.u.load||defLoad());const p=r.ps[s.id]={id:s.id,n:s.u.name,u:s.u,st:build(L),v:{g:L.gun,sk:L.att.sight,mu:L.att.muzzle,pt:L.att.paint,cl:L.gear.cloth,ht:L.gear.hat,bg:L.gear.bag,ea:L.gear.ear},k:0,d:0,in:{k:{}},join:Date.now()};spawn(r,p);cb({name:r.name,color:r.m.color,w:r.m.w,h:r.m.h,walls:r.m.walls,v:p.v,att:L.att,gun:L.gun})});
 s.on('input',d=>{const p=s.r&&s.r.ps[s.id];if(p&&d)p.in={k:d.k||{},a:+d.ang||0,fire:!!d.fire,aim:!!d.aim,shift:!!d.shift,rl:!!d.rl}});
 s.on('leave',()=>leave(s));s.on('disconnect',()=>leave(s));
});
function bang(r,p){for(const q of Object.values(r.ps)){if(!q.alive)continue;const d=q===p?0:Math.hypot(q.x-p.x,q.y-p.y);if(d<900)emit(q.id,'bang',{d,self:q===p,s:p.st.sup})}}
function step(r,p,dt,now){
 if(!p.alive){if(now>p.respawn)spawn(r,p);return}
 const i=p.in,k=i.k,dx=(k.d?1:0)-(k.a?1:0),dy=(k.s?1:0)-(k.w?1:0),l=Math.hypot(dx,dy)||1,mv=!!(dx||dy),st=p.st,g=st.g;
 p.a=i.a||0;p.sf=(i.shift&&mv)?Math.min(1,p.sf+dt/st.acc):Math.max(0,p.sf-dt/.25);p.sprint=p.sf>.5;
 const dot=mv?dx/l*Math.cos(p.a)+dy/l*Math.sin(p.a):1;
 let sp=170+90*p.sf;if(i.aim)sp*=p.sf>.1?.85:.6;if(dot<-.3&&p.sf>.1)sp*=.65;sp*=st.slow*dt;
 if(!hit(r.m,p.x+dx/l*sp,p.y))p.x+=dx/l*sp;if(!hit(r.m,p.x,p.y+dy/l*sp))p.y+=dy/l*sp;
 p.cone=i.aim?[st.fov,st.rng]:[1.396,1000];p.bloom=Math.max(0,p.bloom-dt*.25);
 if(p.rl&&now>=p.rl){p.rl=0;p.mags--;p.ammo=st.cap}
 if(!p.rl&&p.mags>0&&p.ammo<st.cap&&(i.rl||p.ammo<=0))p.rl=now+(g.type=='lmg'?4000:1800);
 const trig=i.fire&&!p.held;p.held=!!i.fire;const can=!(i.shift&&mv&&!i.aim&&dot>=-.3);if(!can)p.bl=0;
 if(g.mode=='burst'&&trig&&!p.bl&&can)p.bl=3;
 const want=g.mode=='auto'?i.fire:g.mode=='burst'?p.bl>0:trig;
 if(want&&can&&!p.rl&&p.ammo>0&&now>=p.next){p.next=now+60000/(g.mode=='burst'?900:g.rpm);p.ammo--;if(p.bl)p.bl--;
  const spr=(st.spr*(1+(mv?.5:0)+p.sf*.5)+p.bloom)*(i.aim?.4:1);p.bloom=Math.min(.12,p.bloom+st.rec*.0008);
  const v=(g.type=='sr'||g.type=='dmr')?3600:2400;
  for(let n=0;n<g.pel;n++){const a=p.a+(Math.random()-.5)*spr*(g.pel>1?2:1);r.bs.push({x:p.x+Math.cos(p.a)*18,y:p.y+Math.sin(p.a)*18,vx:Math.cos(a)*v,vy:Math.sin(a)*v,o:p.id,d:g.sc,life:1.2})}
  bang(r,p)}
}
function bullets(r,dt,now){r.bs=r.bs.filter(b=>{b.life-=dt;if(b.life<=0)return false;
 for(let n=0;n<8;n++){b.x+=b.vx*dt/8;b.y+=b.vy*dt/8;if(hit(r.m,b.x,b.y,1))return false;
  for(const p of Object.values(r.ps)){if(p.id==b.o||!p.alive)continue;const rx=b.x-p.x,ry=b.y-p.y,d2=rx*rx+ry*ry;if(d2>196)continue;
   const lat=-rx*Math.sin(p.a)+ry*Math.cos(p.a),z=d2<36?'head':Math.abs(lat)>8?'arm':'body';p.hp-=D[z]*b.d*(z=='head'&&p.v.ht=='helmet'?.7:1);
   if(p.hp<=0){p.alive=false;p.respawn=now+3000;p.d++;p.u.deaths++;const sh=r.ps[b.o];if(sh){sh.k++;sh.u.kills++;sh.u.score+=100}dirty=1;
    for(const q of Object.keys(r.ps))emit(q,'kill',{a:sh?sh.n:'?',v:p.n})}
   return false}}
 return true})}
function finish(r,ps,now){r.over=now+8000;const sb=ps.map(p=>({n:p.n,k:p.k,d:p.d})).sort((a,b)=>b.k-a.k);
 ps.forEach(p=>{p.u.games++;p.u.score+=10});const w=ps.find(p=>p.n==sb[0]?.n);if(w&&ps.length>1)w.u.wins++;dirty=1;ps.forEach(p=>emit(p.id,'over',{sb}))}
setInterval(()=>{const now=Date.now(),dt=1/30;for(const r of Object.values(rooms)){
 if(r.over){if(now>r.over)reset(r);else continue}
 const ps=Object.values(r.ps);ps.forEach(p=>step(r,p,dt,now));bullets(r,dt,now);
 if(now>r.end||(r.mode=='k20'&&ps.some(p=>p.k>=20))){finish(r,ps,now);continue}
 const sb=ps.map(p=>({n:p.n,k:p.k,d:p.d})).sort((a,b)=>b.k-a.k).slice(0,8);
 for(const p of ps){emit(p.id,'s',{t:Math.max(0,(r.end-now)/1000|0),
  me:{x:p.x,y:p.y,hp:p.hp,ammo:p.ammo,cap:p.st.cap,mags:p.mags,z:p.st.z,fov:p.cone[0],rng:p.cone[1],bl:p.bloom,sprint:p.sprint,mode:p.st.g.mode,rl:p.rl>now,alive:p.alive,rs:Math.max(0,Math.ceil((p.respawn-now)/1000)),aim:!!p.in.aim},
  ps:ps.filter(o=>o!==p&&o.alive&&see(r.m,p,o.x,o.y)).map(o=>({n:o.n,x:o.x|0,y:o.y|0,a:+o.a.toFixed(2),hp:o.hp,v:o.v})),
  bs:r.bs.filter(b=>see(r.m,p,b.x,b.y)).map(b=>[b.x|0,b.y|0]),sb})}
}},33);
srv.listen(process.env.PORT||3000,()=>console.log('FRONTLINE on',process.env.PORT||3000));
