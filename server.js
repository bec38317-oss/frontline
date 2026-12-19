const express=require('express'),http=require('http'),{Server}=require('socket.io'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const MAPS=require('./maps'),app=express(),srv=http.createServer(app),io=new Server(srv);
app.use(express.static(path.join(__dirname,'public')));
// 계정/랭킹 저장 (Render 무료 플랜은 재배포 시 초기화 → DATA_DIR에 Disk 연결 권장)
const DB=path.join(process.env.DATA_DIR||__dirname,'users.json');let U={};try{U=JSON.parse(fs.readFileSync(DB))}catch{}
let dirty=0;setInterval(()=>{if(dirty){dirty=0;fs.writeFile(DB,JSON.stringify(U),()=>{})}},5000);
const hash=(p,s)=>crypto.scryptSync(String(p),s,32).toString('hex');
const pub=u=>({name:u.name,score:u.score,kills:u.kills,deaths:u.deaths,wins:u.wins,games:u.games,time:u.time|0,rank:Object.values(U).filter(x=>x.score>u.score).length+1});
app.get('/api/rank',(q,r)=>{const by=['score','kills','wins'].includes(q.query.by)?q.query.by:'score';r.json(Object.values(U).sort((a,b)=>b[by]-a[by]).slice(0,50).map(u=>({name:u.name,score:u.score,kills:u.kills,wins:u.wins})))});
const WP={ar:{rate:8,dmg:1,mag:30,spr:.03},dmr:{rate:3,dmg:1.5,mag:10,spr:.005},smg:{rate:14,dmg:.7,mag:40,spr:.07}};
const D={head:60,body:34,arm:20},rooms={};let rid=1;
const san=s=>String(s||'').slice(0,14).trim(),emit=(id,e,d)=>io.sockets.sockets.get(id)?.emit(e,d);
const hit=(m,x,y,r=14)=>m.walls.some(([a,b,w,h])=>{const cx=Math.max(a,Math.min(x,a+w)),cy=Math.max(b,Math.min(y,b+h));return (x-cx)**2+(y-cy)**2<r*r});
const seg=(x1,y1,x2,y2,[a,b,w,h])=>{let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;for(const[p,q]of[[-dx,x1-a],[dx,a+w-x1],[-dy,y1-b],[dy,b+h-y1]]){if(p===0){if(q<0)return false}else{const t=q/p;if(p<0){if(t>t0)t0=t}else if(t<t1)t1=t;if(t0>t1)return false}}return true};
const see=(m,p,x,y)=>{const d=Math.hypot(x-p.x,y-p.y);if(d>1000)return false;if(d>1&&Math.abs(((Math.atan2(y-p.y,x-p.x)-p.a+3*Math.PI)%(2*Math.PI))-Math.PI)>1.396)return false;return !m.walls.some(w=>seg(p.x,p.y,x,y,w))};
function spawn(r,p){const o=Object.values(r.ps).filter(q=>q!==p&&q.alive);let best=r.m.spawns[0],bd=-1;for(const s of r.m.spawns){const d=Math.min(1e9,...o.map(q=>Math.hypot(q.x-s[0],q.y-s[1])));if(d>bd+Math.random()*200){bd=d;best=s}}Object.assign(p,{x:best[0],y:best[1],hp:100,alive:true,ammo:WP[p.w].mag,rl:0,next:0,a:0,respawn:0})}
function reset(r){r.end=Date.now()+r.time*1000;r.over=0;r.bs=[];for(const p of Object.values(r.ps)){p.k=p.d=0;spawn(r,p)}}
function leave(s){const r=s.r;if(!r)return;const p=r.ps[s.id];if(p){p.u.time+=(Date.now()-p.join)/1000;dirty=1;delete r.ps[s.id]}s.r=null;if(!Object.keys(r.ps).length)delete rooms[r.id]}
io.on('connection',s=>{
 s.on('signup',(d,cb)=>{d=d||{};const n=san(d.name),k=n.toLowerCase();if(n.length<2||String(d.pw||'').length<4)return cb({err:'닉네임 2자 이상, 비밀번호 4자 이상'});if(U[k])return cb({err:'이미 존재하는 닉네임입니다'});const salt=crypto.randomBytes(8).toString('hex');U[k]={name:n,salt,h:hash(d.pw,salt),score:0,kills:0,deaths:0,wins:0,games:0,time:0};dirty=1;s.u=U[k];cb({u:pub(s.u)})});
 s.on('login',(d,cb)=>{d=d||{};const u=U[san(d.name).toLowerCase()];if(!u||hash(d.pw,u.salt)!==u.h)return cb({err:'닉네임 또는 비밀번호가 틀렸습니다'});s.u=u;cb({u:pub(u)})});
 s.on('profile',cb=>s.u&&cb(pub(s.u)));
 s.on('rooms',cb=>cb(Object.values(rooms).map(r=>({id:r.id,name:r.name,owner:r.owner,n:Object.keys(r.ps).length,max:r.max,map:r.m.name,mode:r.mode,lock:!!r.pw}))));
 s.on('create',(d,cb)=>{if(!s.u)return;d=d||{};const m=MAPS[Math.max(0,Math.min(4,+d.map|0))];const r={id:'r'+rid++,name:san(d.name)||s.u.name+'의 서버',owner:s.u.name,m,max:Math.max(2,Math.min(16,+d.max||8)),mode:d.mode=='k20'?'k20':'dm',pw:String(d.pw||'').slice(0,20),time:Math.max(1,Math.min(15,+d.time||5))*60,ps:{},bs:[]};r.end=Date.now()+r.time*1000;r.over=0;rooms[r.id]=r;cb({id:r.id})});
 s.on('join',(d,cb)=>{d=d||{};const r=rooms[d.id];if(!s.u||!r)return cb({err:'서버가 없습니다'});if(Object.keys(r.ps).length>=r.max)return cb({err:'인원이 가득 찼습니다'});if(r.pw&&r.pw!==d.pw)return cb({err:'비밀번호가 틀렸습니다'});leave(s);s.r=r;const w=WP[d.weapon]?d.weapon:'ar';const p=r.ps[s.id]={id:s.id,n:s.u.name,u:s.u,c:/^#[0-9a-f]{6}$/i.test(d.color)?d.color:'#44aa99',w,k:0,d:0,in:{k:{}},join:Date.now()};spawn(r,p);cb({name:r.name,color:r.m.color,w:r.m.w,h:r.m.h,walls:r.m.walls})});
 s.on('input',d=>{const p=s.r&&s.r.ps[s.id];if(p&&d)p.in={k:d.k||{},a:+d.ang||0,fire:!!d.fire,aim:!!d.aim,shift:!!d.shift,rl:!!d.rl}});
 s.on('leave',()=>leave(s));s.on('disconnect',()=>leave(s));
});
function step(r,p,dt,now){
 if(!p.alive){if(now>p.respawn)spawn(r,p);return}
 const i=p.in,k=i.k,dx=(k.d?1:0)-(k.a?1:0),dy=(k.s?1:0)-(k.w?1:0),l=Math.hypot(dx,dy)||1;
 p.a=i.a||0;p.sprint=!!(i.shift&&(dx||dy)&&!i.aim);
 const sp=(p.sprint?260:170)*(i.aim?.6:1)*dt;
 if(!hit(r.m,p.x+dx/l*sp,p.y))p.x+=dx/l*sp;if(!hit(r.m,p.x,p.y+dy/l*sp))p.y+=dy/l*sp;
 const W=WP[p.w];if(p.rl&&now>=p.rl){p.rl=0;p.ammo=W.mag}
 if(!p.rl&&((i.rl&&p.ammo<W.mag)||p.ammo<=0))p.rl=now+1800;
 if(i.fire&&!p.sprint&&!p.rl&&p.ammo>0&&now>=p.next){p.next=now+1000/W.rate;p.ammo--;const a=p.a+(Math.random()-.5)*W.spr*(i.aim?.4:1);r.bs.push({x:p.x+Math.cos(p.a)*18,y:p.y+Math.sin(p.a)*18,vx:Math.cos(a)*2400,vy:Math.sin(a)*2400,o:p.id,d:W.dmg,life:1})}
}
function bullets(r,dt,now){r.bs=r.bs.filter(b=>{b.life-=dt;if(b.life<=0)return false;
 for(let n=0;n<8;n++){b.x+=b.vx*dt/8;b.y+=b.vy*dt/8;if(hit(r.m,b.x,b.y,1))return false;
  for(const p of Object.values(r.ps)){if(p.id==b.o||!p.alive)continue;const rx=b.x-p.x,ry=b.y-p.y,d2=rx*rx+ry*ry;if(d2>196)continue;
   const lat=-rx*Math.sin(p.a)+ry*Math.cos(p.a),z=d2<36?'head':Math.abs(lat)>8?'arm':'body';p.hp-=D[z]*b.d;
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
  me:{x:p.x,y:p.y,hp:p.hp,ammo:p.ammo,rl:p.rl>now,alive:p.alive,rs:Math.max(0,Math.ceil((p.respawn-now)/1000)),aim:!!p.in.aim},
  ps:ps.filter(o=>o!==p&&o.alive&&see(r.m,p,o.x,o.y)).map(o=>({n:o.n,x:o.x|0,y:o.y|0,a:+o.a.toFixed(2),hp:o.hp,c:o.c})),
  bs:r.bs.filter(b=>see(r.m,p,b.x,b.y)).map(b=>[b.x|0,b.y|0]),sb})}
}},33);
srv.listen(process.env.PORT||3000,()=>console.log('FRONTLINE on',process.env.PORT||3000));