// Step 9: driver planning, race modes, timing and local results, using the existing physics.
let run19=null,brakeHeld19=false,lastResult19=null,seq19=0;
const storage19='brickracer-results-v19';
function history19(){try{const a=JSON.parse(localStorage.getItem(storage19)||'[]');return Array.isArray(a)?a:[];}catch{return [];}}
function record19(result){try{localStorage.setItem(storage19,JSON.stringify(race19.saveHistory(history19(),result)));return true;}catch{return false;}}
function key19(){
 return JSON.stringify({course:$('course').value,physics:$('mode13').value,engine:engine16,grip:$('grip13').value,stiffness:$('stiffness15').value,slide:$('slide15').value,assist:$('assist14').checked,strength:strengthConfig10(),mechanics:settingsUI17(),model:transmission17.modelKey(blocks)});
}
const ui19=document.createElement('section');ui19.className='raceCard';
ui19.innerHTML=`<h3>Rennen gegen Computergegner</h3>
<div class="labControls09"><label>Rennmodus<select id="raceMode19"><option value="race">Einzelrennen</option><option value="time">Zeitrennen (Solo)</option></select></label>
<label>Computergegner<select id="opponents19"><option value="1">1</option><option value="2">2</option><option value="3" selected>3</option></select></label>
<label>Fahrkönnen<select id="difficulty19"><option value="rookie">Einsteiger</option><option value="club" selected>Fortgeschritten</option><option value="expert">Experte</option></select></label></div>
<p class="sub" id="raceFormat19"></p><button id="brake19" style="touch-action:none;width:100%;margin-bottom:6px">Bremse halten</button>
<div id="driverState19" class="sub"></div><div id="splits19" class="sub"></div><div id="best19" class="sub"></div>
<details><summary>Rennverlauf &amp; Ergebnisse</summary><div id="history19" class="sub" style="white-space:pre-line"></div><button id="exportRace19">Rennbericht speichern</button></details>`;
$('ranking').before(ui19);
function forcedSolo19(course){return course?.kind18==='crash'||course?.path18==='stunt';}
function courseFrame19(course,s){
 if(course.path18){const g=tracks18.geometry(s,course.path18);return {...g,half:course.width18/2};}
 const x=track14(course,0,s).mid+.1875,y=track14(course,x,s).y,e=.015,xa=track14(course,0,s-e).mid+.1875,xb=track14(course,0,s+e).mid+.1875;
 const a=[xa,track14(course,xa,s-e).y,s-e],b=[xb,track14(course,xb,s+e).y,s+e],f=norm(sub(b,a)),side=norm(cross([0,1,0],f));
 return {p:[x,y,s],f,side,n:norm(cross(f,side)),half:.34};
}
function coordinates19(c,course){
 const b=c.spatial14;if(!b)return {s:c.s,l:0,half:.035,speed:c.v||0};
 const s=course.path18?b.progress18??c.s:b.p[2],g=courseFrame19(course,s);
 return {s,l:dot(sub(b.p,g.p),g.side),half:Math.max(.018,b.half[0]||.035),speed:dot(b.v,g.f)};
}
function initAI19(c,course,i){
 const b=c.spatial14;if(!b)return;const profile=['basic','six','offroad'][i-1]||'basic',drive=race19.driveFor($('course').value,profile),where=coordinates19(c,course);
 c.ai19={level:$('difficulty19').value,profile,drive,home:where.l,lane:where.l,next:0,control:{throttle:0,brake:0,target:null},steering:0,decisions:0};
 b.ai19=c.ai19;b.config17={...b.config17,motor:drive.motor,gear:drive.gear,mode:'shaft',ack:true,cell:'nimh',linkSteer:false,rack:false,wire:false,requireMount:false};
 b.power17={remaining:systems17.cells.nimh.capacityWh*3600,joules:0,current:0,torque:0,power:0};
}
function aiPlan19(c,course,h){
 const b=c.spatial14,a=c.ai19;if(!a||!b)return;const p=race19.levels[a.level],now=b.t,here=coordinates19(c,course),g=courseFrame19(course,here.s),speed=Math.max(0,here.speed),look=p.lookahead+speed*.10;
 if(now+1e-8>=a.next){
  const others=racers.filter(o=>o!==c&&!o.done&&!o.fail&&o.spatial14).map(o=>coordinates19(o,course)),mu=(c.mu13??.65)*surface18(course,b.p).mu;
  a.lane=race19.chooseLane({current:here.l,home:a.home,half:g.half,carHalf:here.half,others,progress:here.s,lap:course.lap18,speed,avoid:p.avoid});
  const ahead=courseFrame19(course,here.s+look),turn=Math.acos(clamp14(dot(g.f,ahead.f),-1,1))/Math.max(.04,look);
  let nearest=Infinity,closing=0;
  for(const o of others){const d=race19.relative(o.s-here.s,course.lap18);if(d>0&&d<nearest&&Math.abs(o.l-a.lane)<here.half+o.half+.022){nearest=d;closing=Math.max(0,speed-o.speed);}}
  const slip=Math.max(0,...b.slip.map(Math.abs));a.control=race19.command({level:a.level,speed,mu,curvature:turn,surface:surface18(course,b.p).name,distance:nearest,closing,powered:a.drive.motor!=='off',slip,air:b.hasContact&&b.contact===0});
  a.next=now+p.reaction;a.decisions++;a.last={speed,curvature:turn,near:nearest,mu};
 }
 const goal=courseFrame19(course,here.s+look),target=add(goal.p,mul(goal.side,a.lane)),d=sub(target,b.p),right=qrot11(b.q,[1,0,0]),forward=qrot11(b.q,[0,0,1]),error=Math.atan2(dot(d,right),Math.max(.015,dot(d,forward))),zs=b.wheels.map(w=>w.local[2]);
 a.steering=race19.steer({error,lookahead:look,wheelbase:Math.max(...zs)-Math.min(...zs),old:a.steering,dt:h,level:a.level});
}
function applyBrake19(c,b,amount,h){
 if(!amount||!b.groups.length)return;
 for(const [k,g] of b.groups.entries()){
  const ws=g.wheels.filter(i=>!b.wheels[i].disabled15);if(!ws.length)continue;
  const torque=ws.reduce((q,i)=>q+(b.load[i]||0)*(c.mu13??.65)*b.wheels[i].r,0);
  // A finite mechanical brake torque, using the same wheel inertia and tyre constraints
  // as the motor, never a direct change to chassis velocity.
  const omega=b.omega[k],J=g.J,imp=race19.brakeImpulse({omega,J,torque,amount,dt:h});
  if(imp){wheelImpulse17(b,k,imp);b.energyLoss+=Math.max(0,.5*J*(omega*omega-b.omega[k]*b.omega[k]));}
 }
}
const powerPrev19=powerStep17;powerStep17=function(c,b,h){
 if(c===racers[0]){
  if(brakeHeld19)applyBrake19(c,b,1,h);else powerPrev19(c,b,h);
  return;
 }
 const ai=c.ai19;if(!ai)return powerPrev19(c,b,h);
 aiPlan19(c,raceCourse,h);
 if(ai.control.brake>0)applyBrake19(c,b,ai.control.brake,h);
 if(ai.drive.motor==='off'||ai.control.throttle<=0)return;
 const ids=[...new Set(drive17.rearGroups(b.wheels,b.groups))].filter(i=>b.groups[i]?.wheels.some(w=>!b.wheels[w].disabled15));
 if(!ids.length)return;
 const p=b.power17,supply=systems17.battery(b.config17.cell,p.remaining,p.current);
 if(!supply||supply.voltage<=0)return;
 const step=drive17.advance({omega:b.omega,inertia:b.groups.map(g=>g.J),indices:ids,throttle:ai.control.throttle,profile:ai.drive.motor,gear:ai.drive.gear,remaining:p.remaining,dt:h,supply});
 b.omega=step.omega;b.power17={...step,joules:p.joules+step.joules};
};
const steerPrev19=steerDemand18;steerDemand18=function(b,course,steering,assist,old){return b.ai19?b.ai19.steering:steerPrev19(b,course,steering,assist,old);};
function recordSplits19(c,marks,from,t0){if(c.fail)return;const to=c.s,t1=c.time;c.splits19=race19.splits(c.splits19||[],marks,from,to,t0,t1);}
const tickPrev19=spatialTick15;spatialTick15=function(cars,course,dt,steering=0,assist=true){
 const before=cars.map(c=>[c.s,c.time]);tickPrev19(cars,course,dt,steering,assist);
 const marks=course.marks19??=(race19.checkpoints(course));
 for(let i=0;i<cars.length;i++)recordSplits19(cars[i],marks,...before[i]);
};
const stepPrev19=stepCar;stepCar=function(c,course,dt){const s=c.s,t=c.time;stepPrev19(c,course,dt);recordSplits19(c,course.marks19??=race19.checkpoints(course),s,t);};
function startSession19(){
 run19={id:Date.now()+'-'+(++seq19)+'-'+Math.random().toString(36).slice(2,8),key:key19(),mode:forcedSolo19(raceCourse)?'test':$('raceMode19').value,course:$('course').value,courseName:$('course').selectedOptions[0]?.textContent||$('course').value,level:$('difficulty19').value,at:new Date().toISOString(),saved:false};
}
function finishSession19(){
 if(!run19||run19.saved||running||!racers.length||rTime<=0||!racers.every(c=>c.done||c.fail))return;
 run19.saved=true;const result={...run19,rows:race19.summarize(racers),durationS:rTime};lastResult19=result;record19(result);
}
function format19(s){return Number.isFinite(s)?s.toFixed(3).replace('.',',')+' s':'–';}
function updateResults19(){
 const p=racers[0];if(!p)return;
 finishSession19();
 const sorted=race19.rank(racers),root=$('ranking');root.replaceChildren();
 for(const [i,c] of sorted.entries()){
  const div=document.createElement('div');div.className='raceRow';
  const position=document.createElement('span');position.textContent=(i+1)+'.';const who=document.createElement('span'),dotEl=document.createElement('i');dotEl.className='raceDot';dotEl.style.background=c.color;dotEl.style.display='inline-block';who.append(dotEl,document.createTextNode(' '+c.name));
  const val=document.createElement('b');val.textContent=c.fail?'DNF · '+c.fail:c.done?format19(c.time):(c.v*3.6).toFixed(1)+' km/h';div.append(position,who,val);
  const bar=document.createElement('div');bar.className='raceProgress';const inner=document.createElement('i');inner.style.width=clamp14(100*c.s/raceCourse.length,0,100)+'%';inner.style.background=c.color;bar.append(inner);root.append(div,bar);
 }
 $('splits19').textContent=(raceCourse.lap18?'Runden: ':'Sektorzeiten: ')+(p.splits19||[]).map((s,i)=>(i+1)+': '+format19(s.segment)).join(' · ');
 $('driverState19').textContent=racers.slice(1).map(c=>{const a=c.ai19;return c.name+' · '+(c.n.mass*1000).toFixed(1)+' g · '+c.n.wheels+' Räder'+(a?' · '+(a.drive.motor==='off'?'Schwerkraft':a.drive.gear)+' · '+(a.control.brake>.03?'bremst':a.control.throttle>.05?'beschleunigt':'rollt'):'');}).join(' | ');
}
function refreshHistory19(){
 const past=history19(),best=race19.personalBest(past,key19());$('best19').textContent=$('raceMode19').value==='time'&&!forcedSolo19(raceCourse)?'Bestzeit (gleicher Aufbau / Einstellungen): '+format19(best):'';
 $('history19').textContent=past.length?past.slice(0,10).map(r=>{const player=r.rows.find(x=>x.name==='Du')||r.rows[0];return (r.courseName||r.course)+' · '+(r.mode==='time'?'Zeitrennen':r.mode==='test'?'Prüfung':'Rennen')+' · '+(player.done?format19(player.timeS)+' · Platz '+player.place:'DNF · '+player.reason);}).join('\n'):'Noch keine abgeschlossenen Rennen.';
}
const resetPrev19=resetRace;resetRace=function(){
 run19=null;brakeHeld19=false;resetPrev19();
 const solo=forcedSolo19(raceCourse)||$('raceMode19').value==='time',count=solo?1:1+Number($('opponents19').value);
 racers.splice(count);for(const [i,c] of racers.entries()){c.grid=i;c.splits19=[];if(i)initAI19(c,raceCourse,i);}
 $('opponents19').disabled=solo;$('difficulty19').disabled=solo;
 $('raceFormat19').textContent=forcedSolo19(raceCourse)?'Einzelfahrzeug-Prüfung (Stunt / Crash).':solo?'Zeitrennen ohne Gegner. Bestzeiten werden lokal gespeichert.':racers[0]?.spatial14?'KI lenkt, bremst und nutzt physikalischen Motor auf Motorstrecken. Kein Tempobonus.':'1D-Vergleich: berechnete Fahrzeuggeschwindigkeit; KI-Steuerung nur im 3D-Modus.';
 $('brake19').disabled=!racers[0]?.spatial14||raceCourse.kind18==='crash';
 for(const opt of $('raceCam').options)opt.disabled=opt.value!=='lead'&&Number(opt.value)>=racers.length;
 if($('raceCam').selectedOptions[0]?.disabled)$('raceCam').value='0';
 updateRaceHUD();refreshHistory19();drawRace();
};
const hudPrev19=updateRaceHUD;updateRaceHUD=function(){hudPrev19();const before=run19?.saved;updateResults19();if(before!==run19?.saved)refreshHistory19();};
const goPrev19=$('goRace').onclick;$('goRace').onclick=()=>{goPrev19();if(running)startSession19();};
const backPrev19=$('raceBack').onclick;$('raceBack').onclick=()=>{run19=null;brakeHeld19=false;backPrev19();};
for(const id of ['raceMode19','opponents19','difficulty19','course','mode13','stiffness15','slide15','grip13','motor17','driveMode17','group17','ack17','input17','susp17','requireMount17','linkSteer17','wire17','cell17','shock17','rack17','wireBattery17','wireMotor17','wireCable17','wireReverse17','crashSpeed18'])$(id).onchange=resetRace;
$('engine16').onchange=()=>{engine16=$('engine16').value;resetRace();};$('resetRace').onclick=resetRace;
const brakeButton19=$('brake19');brakeButton19.onpointerdown=e=>{if(brakeButton19.disabled)return;e.preventDefault();brakeHeld19=true;brakeButton19.setPointerCapture(e.pointerId);brakeButton19.textContent='Bremse aktiv';};
brakeButton19.onpointerup=brakeButton19.onpointercancel=brakeButton19.onlostpointercapture=()=>{brakeHeld19=false;brakeButton19.textContent='Bremse halten';};
window.addEventListener('blur',()=>{brakeHeld19=false;brakeButton19.textContent='Bremse halten';});
$('exportRace19').onclick=()=>{const r=lastResult19||history19()[0];if(!r){$('history19').textContent='Noch kein abgeschlossenes Rennen zum Exportieren.';return;}const url=URL.createObjectURL(new Blob([JSON.stringify({result:r,history:history19()},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='BrickRacer-Rennbericht.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
Object.assign(window.brickRaceTest,{race19,resetRace,spatialTick14:spatialTick15,aiPlan19,coordinates19,startSession19,finishSession19,history19,record19,key19,setBrake19:v=>{brakeHeld19=!!v;},session19:()=>run19});
