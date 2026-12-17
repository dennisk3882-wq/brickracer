// Online racing: independent physical cars synchronized as network ghosts.
// The public service controls room membership, starts, plausibility and result times.
const onlineTracks20=['classic','steep','rough','curve14','jump14','hardjump14','bank14','flat17','offroad18','circuit18','uphill18'];
const defaultOnline20='https://blockbound-koop.onrender.com/brickracer';
let room20=null,session20=null,onlineBusy20=false,onlineTimer20=null,started20=null,seq20=0,localFinished20=false,clockOffset20=0,peerCache20=new Map(),connectionError20='',onlineEpoch20=0;
function read20(k,f){try{return JSON.parse(localStorage.getItem(k)||'null')??f;}catch{return f;}}
function write20(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}
function endpoint20(){const v=window.BRICKRACER_ONLINE_URL||read20('brickracer-online-url',defaultOnline20);return String(v).replace(/\/+$/,'')==='https://brickracer-online.onrender.com'?defaultOnline20:String(v).replace(/\/+$/,'');}
async function request20(path,body){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),body===undefined?65000:65000);
 try{const t=Date.now(),r=await fetch(endpoint20()+path,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:ctrl.signal,credentials:'omit',cache:'no-store'}),v=await r.json();if(!r.ok)throw Object.assign(Error(v.error||'Server nicht erreichbar'),{status:r.status});if(Number.isFinite(v.now))clockOffset20=v.now-(t+Date.now())/2;return v;}
 finally{clearTimeout(timeout);}
}
const box20=document.createElement('section');box20.className='raceCard';box20.hidden=true;
box20.innerHTML=`<h3>Online-Multiplayer</h3><div class="labControls09"><label>Spielername<input id="name20" maxlength="20" placeholder="Spitzname" autocomplete="off"></label><label>Raumcode<input id="code20" maxlength="8" placeholder="8 Zeichen" autocomplete="off"></label></div>
<label><input id="public20" type="checkbox" checked> Öffentlicher Raum</label><div class="row"><button id="create20">Raum erstellen</button><button id="join20">Beitreten</button><button id="rooms20">Räume suchen</button></div><div id="roomList20" class="sub"></div>
<div id="onlineStatus20" class="sub" style="white-space:pre-line">Online-Modus benötigt Internet.</div><div class="row"><button id="ready20" disabled>Bereit</button><button id="start20" disabled>Rennen starten</button><button id="leave20" disabled>Raum verlassen</button></div>
<div id="onlinePlayers20" class="sub" style="white-space:pre-line"></div>
<h3>Online-Rangliste</h3><button id="rank20">Rangliste der Strecke laden</button><div id="rankRows20" class="sub" style="white-space:pre-line"></div>
<details><summary>Serververbindung</summary><label>Serveradresse<input id="url20" type="url" autocomplete="off"></label><button id="saveUrl20">Adresse speichern</button><p class="sub">Nur öffentliche Rennen; keine Anmeldung nötig. Dein Spitzname, Fahrzeug und Fahrdaten werden an den Server übertragen. Gegner werden als Geisterfahrzeuge angezeigt; keine netzwerkübergreifenden Kollisionen.</p></details>`;
$('ranking').before(box20);$('raceMode19').insertAdjacentHTML('beforeend','<option value="online">Online-Multiplayer</option>');$('name20').value=read20('brickracer-name','');$('url20').value=endpoint20();
const opt20=()=> $('raceMode19').value==='online';
function message20(t){$('onlineStatus20').textContent=t;}
function me20(){return room20?.players?.find(p=>p.id===room20.me);}
function car20(){const b=racers[0]?.spatial14;return {parts:blocks.map(p=>({type:p.type,x:p.x,y:p.y,z:p.z,r:p.r??0,c:/^#[0-9a-f]{6}$/i.test(p.c||'')?p.c:'#888888',tilt:p.tilt||0})),cg:b?.localCG||[0,.02,0],color:blocks.find(x=>/^#[0-9a-f]{6}$/i.test(x.c))?.c||'#e3aa42'};}
function lock20(lock){
 for(const id of ['course','raceMode19','mode13','raceRate','grip13','stiffness15','slide15','engine16','resetRace','motor17','driveMode17','group17','ack17','input17','susp17','requireMount17','linkSteer17','wire17','cell17','shock17','rack17','wireBattery17','wireMotor17','wireCable17','wireReverse17','assist14','gear17','shiftDown17','shiftUp17']){let el=$(id);if(!el)continue;if(lock){if(!el.hasAttribute('data-online-disabled'))el.dataset.onlineDisabled=el.disabled?'1':'0';el.disabled=true;}else if(el.hasAttribute('data-online-disabled')){el.disabled=el.dataset.onlineDisabled==='1';delete el.dataset.onlineDisabled;}}
}
function updateOnlineUI20(){
 box20.hidden=!opt20();if(!opt20())return;$('raceFormat19').textContent='Online-Rennen mit separater physikalischer Fahrzeugsimulation und synchronisierten Zeiten.';
 const me=me20();$('create20').disabled=!!session20;$('join20').disabled=!!session20;$('rooms20').disabled=!!session20;$('ready20').disabled=!me||room20.phase!=='lobby';$('ready20').textContent=me?.ready?'Nicht bereit':'Bereit';$('start20').disabled=!me||room20.host!==me.id||room20.phase!=='lobby'||room20.players.length<2||!room20.players.every(p=>p.ready);$('leave20').disabled=!session20;$('goRace').disabled=true;
 $('onlinePlayers20').textContent=room20?room20.players.slice().sort((a,b)=>(a.finish?0:a.reason?2:1)-(b.finish?0:b.reason?2:1)||(a.finish&&b.finish?a.finish-b.finish:b.progress-a.progress)||a.slot-b.slot).map((p,i)=>(i+1)+'. '+p.name+(p.id===room20.me?' (du)':'')+(p.id===room20.host?' · Gastgeber':'')+' · '+(room20.phase==='lobby'?(p.ready?'bereit':'wartet'):p.finish?(p.finish/1000).toFixed(3)+' s':p.reason||((p.progress||0).toFixed(2)+' m'))).join('\n'):'';
 if(room20){const phase=room20.phase==='lobby'?'Lobby – mindestens zwei Spieler bereit':room20.phase==='done'?'Rennen beendet':Date.now()+clockOffset20<room20.startAt?'Start wird synchronisiert':localFinished20?'Ziel erreicht / DNF – warte auf andere':'Rennen läuft';message20('Raum '+room20.code+' · '+phase+(connectionError20?'\n'+connectionError20:''));}
}
function receipt20(r){if(!r?.result?.id||!r.sig)return;const a=read20('brickracer-online-receipts',[]).filter(x=>x.result?.id!==r.result.id);write20('brickracer-online-receipts',[r,...a].slice(0,30));}
async function restore20(){for(const r of read20('brickracer-online-receipts',[]).slice(0,10)){try{await request20('/api/restore',r);}catch{break;}}}
function peerMesh20(p){
 let e=peerCache20.get(p.id);if(e)return e;const parts=p.car?.parts||[];e={mesh:null,loading:true};peerCache20.set(p.id,e);
 const build=()=>{try{let model=parts.filter(b=>byId[b.type]);if(model.length!==parts.length||!model.length)model=preset('sport',p.car?.color||'#4aa8e8');const n=analyze(model);e.mesh=raceMesh(model,n).map(f=>({...f,wheelCenter:null}));}catch{try{const m=preset('sport',p.car?.color||'#4aa8e8');e.mesh=raceMesh(m,analyze(m)).map(f=>({...f,wheelCenter:null}));}catch{e.mesh=[];}}e.loading=false;};
 const ids=[...new Set(parts.filter(b=>b.type.startsWith('ld:')&&!byId[b.type]).map(b=>b.type.slice(3)))];if(ids.length)registerOriginalParts17(ids).then(build,build);else build();return e;
}
function remoteRacers20(){
 if(!room20||room20.phase==='lobby')return [];
 let out=[];for(const p of room20.players){if(p.id===room20.me||!p.pose||p.reason)continue;const e=peerMesh20(p);if(!e.mesh?.length)continue;const now=performance.now(),frac=Math.min(1,Math.max(0,(now-(e.at||now))/220)),a=e.from||p.pose.p,b=p.pose.p,prev=e.qfrom||p.pose.q,q=p.pose.q;let sign=dot(prev,q)<0?-1:1,rot=qnorm11(prev.map((x,i)=>x*(1-frac)+q[i]*sign*frac));
  out.push({name:p.name,color:p.car?.color||'#4aa8e8',s:p.progress,mesh:e.mesh,remote20:true,spatial14:{p:a.map((x,i)=>x+(b[i]-x)*frac),q:rot,localCG:p.car?.cg||[0,.02,0],fragments15:[]}});
 }return out;
}
function spawnLane20(p){
 const b=racers[0]?.spatial14;if(!b)return;const target=p.slot*.125,old=b.lane||0,d=target-old;
 if(raceCourse.path18==='circuit'){const g=tracks18.geometry(0,'circuit');b.p=add(b.p,mul(g.side,d));b.lane18=target-.1875;}
 else {const before=track14(raceCourse,b.p[0],0).y,after=track14(raceCourse,b.p[0]+d,0).y;b.p[0]+=d;b.p[1]+=after-before;}
 b.lane=target;
}
function beginOnline20(){
 if(!room20||started20===room20.round)return;
 started20=room20.round;seq20=0;localFinished20=false;lock20(false);
 $('course').value=room20.course;$('mode13').value='spatial';$('raceRate').value='1';$('grip13').value='.65';$('stiffness15').value='1200';$('slide15').value='.82';$('engine16').value='rapier';engine16=rapier16?'rapier':'own';
 if(!['circuit18','uphill18','flat17'].includes(room20.course))$('motor17').value='off';
 resetPrev20();racers.splice(1);spawnLane20(me20());lock20(true);
 if(racers[0].fail){localFinished20=true;message20('Fahrzeug ungültig: '+racers[0].fail);return;}
 running=true;countdown=Math.max(0,(room20.startAt-Date.now()-clockOffset20)/1000);rTime=0;accum=0;lastRace=performance.now();$('raceBanner').textContent='ONLINE-START';$('goRace').disabled=true;
}
function acceptRoom20(v){
 const old=room20;if(old&&old.code===v.code&&v.now<old.now)return;for(const p of v.players){if(p.id===v.me)continue;const e=peerMesh20(p),last=old?.players.find(x=>x.id===p.id);if(p.pose){e.from=last?.pose?.p||p.pose.p;e.qfrom=last?.pose?.q||p.pose.q;e.at=performance.now();}}
 room20=v;connectionError20='';if(v.receipt)receipt20(v.receipt);
 if(v.phase==='race')beginOnline20();
 if(v.phase==='done'){running=false;localFinished20=true;lock20(false);$('raceBanner').textContent='ONLINE-RENNEN BEENDET';}
 updateOnlineUI20();
}
function snapshot20(){const c=racers[0],b=c?.spatial14;if(!b)return null;return {op:'state',seq:++seq20,progress:clamp14(c.s,0,raceCourse.length),speed:Math.min(12,Math.max(0,c.v)),pose:{p:b.p,q:b.q},done:!!c.done&&!c.fail,dnf:!!c.fail};}
async function action20(op,data={}){
 if(!session20)return;const current=session20,epoch=onlineEpoch20,v=await request20('/api/action',{code:current.code,token:current.token,op,...data});if(epoch!==onlineEpoch20||session20!==current)return;acceptRoom20(v);return v;
}
function stopPolling20(){clearTimeout(onlineTimer20);onlineTimer20=null;}
async function poll20(){
 if(!session20)return;const epoch=onlineEpoch20;if(onlineBusy20){onlineTimer20=setTimeout(poll20,250);return;}
 onlineBusy20=true;try{
  let data={};const me=me20();if(room20?.phase==='race'&&Date.now()+clockOffset20>=room20.startAt&&started20===room20.round&&!me?.finish&&!me?.reason){data=snapshot20()||{};if(racers[0]?.done||racers[0]?.fail)localFinished20=true;}
  await action20(data.op||'poll',data);
 }catch(e){if(epoch===onlineEpoch20){connectionError20='Verbindung: '+e.message+' – erneuter Versuch';message20(connectionError20);if(e.status===403){running=false;localFinished20=true;lock20(false);room20=null;session20=null;updateOnlineUI20();message20('Raum abgelaufen. Bitte neu beitreten.');}}}
 finally{onlineBusy20=false;if(session20&&epoch===onlineEpoch20&&room20?.phase!=='done')onlineTimer20=setTimeout(poll20,room20?.phase==='race'?200:800);}
}
async function join20(create){
 if(session20||onlineBusy20)return;const n=$('name20').value.trim(),code=$('code20').value.trim().toUpperCase();
 if(!n){message20('Bitte Spielernamen eingeben.');return;}if(!create&&!/^[A-F0-9]{8}$/.test(code)){message20('Bitte achtstelligen Raumcode eingeben.');return;}
 if(!racers[0]?.spatial14||racers[0].fail){message20('Bitte zuerst ein gültiges Fahrzeug bauen und 3D-Modus auswählen.');return;}
 if(create&&!onlineTracks20.includes($('course').value)){message20('Diese Strecke ist eine Einzelprüfung. Wähle eine Rennstrecke.');return;}
 onlineBusy20=true;message20('Verbinde mit Server – kostenloser Dienst kann beim Start länger brauchen …');
 try{const v=await request20('/api/join',{name:n,code:create?null:code,course:$('course').value,public:$('public20').checked,car:car20()});
  write20('brickracer-name',n);session20={code:v.code,token:v.token};onlineEpoch20++;$('code20').value=v.code;peerCache20.clear();started20=null;
  $('course').value=v.course;resetPrev20();racers.splice(1);acceptRoom20(v);lock20(true);updateOnlineUI20();
 }catch(e){message20('Online-Verbindung fehlgeschlagen: '+e.message);}finally{onlineBusy20=false;if(session20){stopPolling20();onlineTimer20=setTimeout(poll20,200);}}
}
async function leaveOnline20(){
 const s=session20;onlineEpoch20++;stopPolling20();session20=null;room20=null;started20=null;peerCache20.clear();running=false;brakeHeld19=false;lock20(false);updateOnlineUI20();message20('Raum verlassen.');
 if(s)try{await request20('/api/action',{code:s.code,token:s.token,op:'leave'});}catch{}
}
$('create20').onclick=()=>join20(true);$('join20').onclick=()=>join20(false);
$('rooms20').onclick=async()=>{try{const r=await request20('/api/rooms'),host=$('roomList20');host.replaceChildren();if(!r.rooms.length)host.textContent='Keine offenen öffentlichen Räume.';for(const a of r.rooms){const btn=document.createElement('button');btn.textContent=a.code+' · '+a.course+' · '+a.count+'/4 · '+a.host;btn.onclick=()=>{$('code20').value=a.code;join20(false);};host.append(btn);}}catch(e){message20(e.message);}};
$('ready20').onclick=async()=>{try{await action20('ready',{ready:!me20()?.ready});}catch(e){message20(e.message);}};
$('start20').onclick=async()=>{try{await action20('start');}catch(e){message20(e.message);}};
$('leave20').onclick=leaveOnline20;
$('rank20').onclick=async()=>{if(!onlineTracks20.includes($('course').value))return $('rankRows20').textContent='Keine Online-Rangliste für diese Strecke.';try{$('rankRows20').textContent='Lade Rangliste …';await restore20();const v=await request20('/api/rankings?course='+encodeURIComponent($('course').value));$('rankRows20').textContent=v.results.length?v.results.slice(0,30).map((r,i)=>(i+1)+'. '+r.name+' · '+(r.timeMs/1000).toFixed(3)+' s').join('\n'):'Noch keine Online-Zeiten.';}catch(e){$('rankRows20').textContent='Rangliste nicht erreichbar: '+e.message;}};
$('saveUrl20').onclick=()=>{if(session20)return message20('Erst Raum verlassen.');try{let u=new URL($('url20').value);if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))throw Error('HTTPS erforderlich');write20('brickracer-online-url',u.href.replace(/\/+$/,''));message20('Serveradresse gespeichert.');}catch(e){message20(e.message);}};
const resetPrev20=resetRace;resetRace=function(){if(session20)return;resetPrev20();if(opt20()){racers.splice(1);$('goRace').disabled=true;updateOnlineUI20();}else box20.hidden=true;};
const oldHud20=updateRaceHUD;updateRaceHUD=function(){oldHud20();if(opt20()){updateOnlineUI20();if(room20?.phase==='race'&&localFinished20)$('raceBanner').textContent='WARTE AUF RENNENDE';if(room20?.phase==='done')$('raceBanner').textContent='ONLINE-RENNEN BEENDET';}};
const oldGo20=$('goRace').onclick;$('goRace').onclick=()=>{if(opt20()){message20('Online-Rennen werden in der Lobby gestartet.');return;}oldGo20();};
const oldBack20=$('raceBack').onclick;$('raceBack').onclick=()=>{if(session20)leaveOnline20();oldBack20();};
for(const id of ['raceMode19','opponents19','difficulty19','course','mode13','stiffness15','slide15','grip13','motor17','driveMode17','group17','ack17','input17','susp17','requireMount17','linkSteer17','wire17','cell17','shock17','rack17','wireBattery17','wireMotor17','wireCable17','wireReverse17','crashSpeed18'])$(id).onchange=resetRace;
$('engine16').onchange=()=>{engine16=$('engine16').value;resetRace();};$('resetRace').onclick=resetRace;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session20&&room20?.phase==='race')leaveOnline20();});
Object.assign(window.brickRaceTest,{resetRace,request20,join20,action20,leaveOnline20,remoteRacers20,onlineState20:()=>({room:room20,session:!!session20,started:started20}),snapshot20});
