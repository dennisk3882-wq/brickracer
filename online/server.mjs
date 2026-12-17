import http from 'node:http';
import net from 'node:net';
import {randomBytes,createHmac,timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const tracks={classic:7,steep:5,rough:6,curve14:7,jump14:7,hardjump14:7,bank14:6,flat17:6,offroad18:6,circuit18:Math.PI*2*1.1*3,uphill18:2.6};
const token=()=>randomBytes(24).toString('base64url'),code=()=>randomBytes(4).toString('hex').toUpperCase(),num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max,arr=(x,n,min,max)=>Array.isArray(x)&&x.length===n&&x.every(v=>num(v,min,max)),fail=(status,message)=>Object.assign(new Error(message),{status});
const cleanName=v=>String(v||'').trim().replace(/[^\p{L}\p{N} _.-]/gu,'').slice(0,20);
function car(v){
 if(!v||!Array.isArray(v.parts)||v.parts.length<1||v.parts.length>250)throw fail(400,'Ungültiges Fahrzeug');
 const parts=v.parts.map(p=>{if(!p||typeof p.type!=='string'||!/^[a-zA-Z0-9:_.-]{1,60}$/.test(p.type)||!arr([p.x,p.y,p.z],3,-500,500)||!num(p.r??0,-100,100)||!/^#[0-9a-f]{6}$/i.test(p.c||''))throw fail(400,'Ungültiges Bauteil');return {type:p.type,x:p.x,y:p.y,z:p.z,r:p.r??0,c:p.c,tilt:Number.isInteger(p.tilt)&&p.tilt>=0&&p.tilt<=5?p.tilt:0};});
 return {parts,cg:arr(v.cg,3,-2,2)?v.cg:[0,.02,0],color:/^#[0-9a-f]{6}$/i.test(v.color||'')?v.color:'#4aa8e8'};
}
function respCommand(url,args){
 return new Promise((resolve,reject)=>{
  const u=new URL(url),socket=net.createConnection({host:u.hostname,port:Number(u.port||6379)});let buffer=Buffer.alloc(0),settled=false;
  const done=(e,v)=>{if(settled)return;settled=true;socket.destroy();e?reject(e):resolve(v);};
  socket.setTimeout(3000,()=>done(Error('Redis timeout')));socket.on('error',done);
  const enc=a=>'*'+a.length+'\r\n'+a.map(v=>'$'+Buffer.byteLength(String(v))+'\r\n'+v+'\r\n').join('');
  socket.on('connect',()=>{if(u.password)socket.write(enc(['AUTH',decodeURIComponent(u.username||'default'),decodeURIComponent(u.password)]));socket.write(enc(args));});
  function parse(b,at=0){const end=b.indexOf('\r\n',at);if(end<0)return null;const t=String.fromCharCode(b[at]),s=b.subarray(at+1,end).toString(),start=end+2,n=Number(s);
   if(t==='+'||t===':'||t==='-')return {value:t===':'?n:s,next:start,error:t==='-'};
   if(t==='$'){if(n===-1)return{value:null,next:start};if(b.length<start+n+2)return null;return{value:b.subarray(start,start+n).toString(),next:start+n+2};}
   if(t==='*'){let a=[],p=start;for(let i=0;i<n;i++){const x=parse(b,p);if(!x)return null;a.push(x.value);p=x.next;}return{value:a,next:p};}throw Error('Redis response');
  }
  socket.on('data',d=>{buffer=Buffer.concat([buffer,d]);try{let x=parse(buffer);if(!x)return;if(u.password){if(x.error)return done(Error('Redis auth'));x=parse(buffer,x.next);if(!x)return;}done(x.error?Error('Redis error'):null,x.value);}catch(e){done(e);}});
 });
}
export function createServer({clock=Date.now,secret=process.env.BRICKRACER_SECRET||token(),redis=process.env.REDIS_URL||'',testing=false}={}){
 const rooms=new Map(),rank=new Map(),limits=new Map(),seen=new Set();let redisOK=false;
 const signature=r=>createHmac('sha256',secret).update(JSON.stringify(r)).digest('base64url');
 const verify=(r,s)=>{if(!r||typeof s!=='string')return false;let a=Buffer.from(signature(r)),b=Buffer.from(s);return a.length===b.length&&timingSafeEqual(a,b);};
 function publicRow(p){return {id:p.id,name:p.name,slot:p.slot,car:p.car,ready:p.ready,progress:p.progress||0,speed:p.speed||0,pose:p.pose||null,finish:p.finish||null,reason:p.reason||null};}
 function status(r,p){return {code:r.code,course:r.course,host:r.host,public:r.public,startAt:r.startAt||null,round:r.round,now:clock(),phase:r.phase,players:[...r.players.values()].map(publicRow),me:p.id,receipt:p.receipt||null};}
 function order(r){return [...r.players.values()].sort((a,b)=>(a.finish?0:a.reason?2:1)-(b.finish?0:b.reason?2:1)||(a.finish&&b.finish?a.finish-b.finish:b.progress-a.progress)||a.slot-b.slot);}
 async function save(r){const k=r.course,local=rank.get(k)||new Map();local.set(r.id,r);rank.set(k,local);if(local.size>150){const a=[...local.values()].sort((a,b)=>a.timeMs-b.timeMs);rank.set(k,new Map(a.slice(0,100).map(x=>[x.id,x])));}
  if(redis)try{await respCommand(redis,['ZADD','brickracer20:'+k,r.timeMs,JSON.stringify(r)]);await respCommand(redis,['ZREMRANGEBYRANK','brickracer20:'+k,100,-1]);redisOK=true;}catch{redisOK=false;}
 }
 async function ranking(k){const m=new Map(rank.get(k)||[]);if(redis)try{for(const t of await respCommand(redis,['ZRANGE','brickracer20:'+k,0,99])){const r=JSON.parse(t);m.set(r.id,r);}redisOK=true;}catch{redisOK=false;}return [...m.values()].sort((a,b)=>a.timeMs-b.timeMs).slice(0,100);}
 function sweep(){const n=clock();for(const [k,r] of rooms){for(const [id,p] of r.players){if(n-p.last>20000){if(r.phase==='lobby')r.players.delete(id);else if(!p.finish&&!p.reason)p.reason='Verbindung verloren';}}
   if(!r.players.size||n-r.last>180000){rooms.delete(k);continue;}if(r.phase==='lobby'&&!r.players.has(r.host))r.host=r.players.keys().next().value;
   if(r.phase==='race'&&(n>r.startAt+90000||[...r.players.values()].every(p=>p.finish||p.reason))){for(const p of r.players.values())if(!p.finish&&!p.reason)p.reason='Zeitlimit';r.phase='done';}
  }for(const [k,l] of limits)if(n-l.at>60000)limits.delete(k);}
 function validatePose(v){return v&&arr(v.p,3,-100,100)&&arr(v.q,4,-1.01,1.01)&&Math.abs(Math.hypot(...v.q)-1)<.05?{p:v.p,q:v.q}:null;}
 async function action(r,p,b){const n=clock();p.last=n;r.last=n;
  switch(b.op){
   case 'poll':break;
   case 'ready':if(r.phase!=='lobby')throw fail(409,'Rennen läuft');p.ready=!!b.ready;break;
   case 'start':if(r.host!==p.id)throw fail(403,'Nur der Gastgeber startet');if(r.phase!=='lobby'||r.players.size<2||![...r.players.values()].every(x=>x.ready))throw fail(409,'Mindestens zwei Spieler müssen bereit sein');r.phase='race';r.startAt=n+4000;r.round=token();break;
   case 'leave':if(r.phase==='lobby'){r.players.delete(p.id);if(r.host===p.id)r.host=r.players.keys().next().value;}else if(!p.finish)p.reason='Verlassen';break;
   case 'state':{
    if(r.phase!=='race'||n<r.startAt||p.finish||p.reason)break;
    if(!Number.isInteger(b.seq)||b.seq<=p.seq||!num(b.progress,0,tracks[r.course]+.001)||!num(b.speed,0,12))throw fail(400,'Ungültige Fahrdaten');
    const pose=validatePose(b.pose);if(!pose)throw fail(400,'Ungültige Fahrzeugpose');
    const elapsed=(n-r.startAt)/1000,delta=Math.max(.05,(n-(p.stateAt||r.startAt))/1000);
    // Server clock and plausibility gate: reject jumps, impossible progress and premature finishes.
    if(b.progress>elapsed*8+.18||b.progress-p.progress>delta*8+.12||b.progress<p.progress-2.5)throw fail(422,'Streckendaten unplausibel');
    if(r.course!=='circuit18'&&Math.abs(pose.p[2]-b.progress)>.35)throw fail(422,'Position passt nicht zur Strecke');
    if(r.course==='circuit18'){const a=b.progress/1.1,px=.1875+1.1*(1-Math.cos(a)),pz=1.1*Math.sin(a);if(Math.hypot(pose.p[0]-px,pose.p[2]-pz)>.65)throw fail(422,'Position passt nicht zum Rundkurs');}
    p.seq=b.seq;p.progress=Math.min(tracks[r.course],b.progress);p.speed=b.speed;p.pose=pose;p.stateAt=n;p.samples++;
    if(b.dnf===true){p.reason='DNF';break;}
    if(b.done===true&&p.progress>=tracks[r.course]-.025&&p.samples>=3&&elapsed>=tracks[r.course]/8){
     p.finish=n-r.startAt;const result={id:r.round+'.'+p.id,course:r.course,name:p.name,timeMs:p.finish,at:new Date(n).toISOString(),players:r.players.size};p.receipt={result,sig:signature(result)};await save(result);
    }break;
   }
   default:throw fail(400,'Unbekannte Aktion');
  }sweep();return status(r,p);
 }
 const server=http.createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');
  const reply=(s,v)=>{res.statusCode=s;res.end(JSON.stringify(v));};if(req.method==='OPTIONS'){res.statusCode=204;return res.end();}
  try{const u=new URL(req.url,'http://localhost'),path=u.pathname;sweep();
   if(req.method==='GET'&&path==='/healthz')return reply(200,{ok:true,version:20,redis:redisOK,rooms:rooms.size});
   if(req.method==='GET'&&path==='/api/rooms')return reply(200,{now:clock(),rooms:[...rooms.values()].filter(r=>r.phase==='lobby'&&r.public&&r.players.size<4).map(r=>({code:r.code,course:r.course,count:r.players.size,host:r.players.get(r.host)?.name}))});
   if(req.method==='GET'&&path==='/api/rankings'){const k=u.searchParams.get('course');if(!Object.hasOwn(tracks,k))throw fail(400,'Strecke unbekannt');return reply(200,{course:k,results:await ranking(k),storage:redisOK?'redis':'memory'});}
   if(req.method!=='POST')throw fail(404,'Nicht gefunden');
   const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',')[0],at=clock();let l=limits.get(ip);if(!l||at-l.at>60000)l={at,n:0};limits.set(ip,l);if(++l.n>2400)throw fail(429,'Zu viele Anfragen');
   let chunks=[],size=0;for await(const d of req){size+=d.length;if(size>100000)throw fail(413,'Anfrage zu groß');chunks.push(d);}let b;try{b=JSON.parse(Buffer.concat(chunks).toString());}catch{throw fail(400,'Ungültiges JSON');}
   if(path==='/api/restore'){const r=b.result;if(!verify(r,b.sig)||!Object.hasOwn(tracks,r.course)||!num(r.timeMs,1,90000))throw fail(403,'Ungültiger Rennbeleg');await save(r);return reply(200,{ok:true});}
   if(path==='/api/join'){
    const name=cleanName(b.name),vehicle=car(b.car);if(!name)throw fail(400,'Spielername fehlt');
    let r;if(b.code){r=rooms.get(String(b.code).toUpperCase());if(!r||r.phase!=='lobby'||r.players.size>=4)throw fail(409,'Raum nicht verfügbar');}
    else {if(!Object.hasOwn(tracks,b.course))throw fail(400,'Strecke unbekannt');if(rooms.size>=100)throw fail(503,'Alle Räume belegt');let k;do{k=code();}while(rooms.has(k));r={code:k,course:b.course,public:b.public!==false,host:null,phase:'lobby',players:new Map(),last:at,round:null};rooms.set(k,r);}
    if([...r.players.values()].some(p=>p.name.toLowerCase()===name.toLowerCase()))throw fail(409,'Name bereits im Raum');
    const id=token().slice(0,12),slot=[0,1,2,3].find(i=>![...r.players.values()].some(p=>p.slot===i)),p={id,token:token(),slot,name,car:vehicle,ready:false,last:at,progress:0,speed:0,seq:-1,samples:0};r.players.set(id,p);if(!r.host)r.host=id;r.last=at;return reply(200,{...status(r,p),token:p.token});
   }
   if(path==='/api/action'){const r=rooms.get(String(b.code||'').toUpperCase()),p=r&&[...r.players.values()].find(x=>x.token===b.token);if(!p)throw fail(403,'Raum oder Sitzung abgelaufen');return reply(200,await action(r,p,b));}
   throw fail(404,'Nicht gefunden');
  }catch(e){reply(e.status||500,{error:e.status?e.message:'Serverfehler'});if(!e.status)console.error(e.message);}
 });
 if(redis)respCommand(redis,['PING']).then(()=>redisOK=true).catch(()=>{});
 return {server,rooms,order,ranking};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const {server}=createServer();server.listen(Number(process.env.PORT||10000),'0.0.0.0',()=>console.log('BrickRacer online server v20 listening'));process.on('SIGTERM',()=>server.close(()=>process.exit(0)));}
