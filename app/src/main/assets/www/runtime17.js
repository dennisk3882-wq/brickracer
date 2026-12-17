// Explicit virtual configuration; no automatic inference of working mechanical connections.
let throttle17=0;
const panel17=document.createElement('div');panel17.className='raceCard';
panel17.innerHTML='<h3>Mechaniklabor 0.17 – Vorschau</h3><p class="sub">Virtuelle Zuordnung zu bestehenden Drehgruppen. Noch kein Nachweis eines real montierten Antriebs.</p><label>Motor (Schätzwerte)<select id="motor17"><option value="off">Aus – bisheriges Schwerkraftrennen</option><option value="small">9 V kompakt</option><option value="large">9 V kräftig</option></select></label><label>Getriebe<select id="gear17"><option value="direct">Direkt 1:1</option><option value="reduction">3:1 Untersetzung</option><option value="crawler">9:1 Untersetzung</option><option value="speed">0,6:1 Schnellgang</option><option value="neutral">Leerlauf</option><option value="dogLow">Klauengetriebe 1 (Originalteile)</option><option value="dogHigh">Klauengetriebe 2 (Originalteile)</option></select></label><div class="row"><button id="shiftDown17">− Gang</button><button id="neutral17">N</button><button id="shiftUp17">+ Gang</button></div><p class="sub" id="shiftHud17"></p><label>Antrieb<select id="driveMode17"><option value="shaft">Eine Drehgruppe (manuell)</option><option value="diff">Offenes Hinterachsdifferenzial (virtuell)</option><option value="diffGeom">Differenzial mit geometrisch geprüften Abtrieben (Vorschau)</option><option value="mesh">Geometrisch erkannter Zahnradpfad (Vorschau)</option><option value="dog">Geometrisches Zweigang-Klauengetriebe (Vorschau)</option></select></label><label>Drehgruppe<select id="group17"></select></label><label><input id="requireMount17" type="checkbox"> Motoranschluss geometrisch voraussetzen</label><p class="sub" id="mountHud17"></p><label>Akku-/Batterieprofil<select id="cell17"><option value="alkaline">9 V Batterie</option><option value="nimh">7,2 V NiMH</option><option value="lithium">7,4 V Li-Ion</option></select></label><label><input id="wire17" type="checkbox"> Elektrischen Anschluss im Modell voraussetzen</label><label>Stromquelle<select id="wireBattery17"></select></label><label>Motoranschluss<select id="wireMotor17"></select></label><label>Verlängerung<select id="wireCable17"></select></label><label><input id="wireReverse17" type="checkbox"> Polung umkehren</label><p class="sub" id="wireHud17"></p><label>Eingangswelle für Zahnradpfad<select id="input17"></select></label><p class="sub" id="meshHud17"></p><p class="sub" id="dogHud17"></p><p class="sub" id="diffHud17"></p><label><input id="ack17" type="checkbox"> Virtuelle Ackermann-Lenkung</label><label><input id="linkSteer17" type="checkbox"> Geometrische Spurstangenlenkung (Vorschau)</label><p class="sub" id="linkHud17"></p><label><input id="rack17" type="checkbox"> Zahnstangenlenkung mit zwei Spurstangen (geometrische Vorschau)</label><p class="sub" id="rackHud17"></p><label>Federung (virtuelle Radaufhängung)<select id="susp17"><option value="off">Starr – bisherige Physik</option><option value="soft">Weich · 9 mm</option><option value="medium">Mittel · 6 mm</option><option value="hard">Hart · 4 mm</option></select></label><label><input id="shock17" type="checkbox"> Geometrisch erkannte Federbeinaufhängungen voraussetzen</label><p class="sub" id="shockHud17"></p><p class="sub" id="suspHud17"></p><div class="row"><button id="gas17" style="touch-action:none">Gas ▲</button><button id="reverse17" style="touch-action:none">Rückwärts ▼</button></div><div class="row"><button id="save17">Mechanik speichern</button><button id="load17">Mechanik laden</button></div><p class="sub" id="saveHud17"></p><p class="sub" id="diag17"></p><p class="sub" id="motorHud17"></p>';
ctl14.append(panel17);
for(const [id,value] of [['gas17',1],['reverse17',-1]]){
 const el=$(id);el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);throttle17=value;};el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{throttle17=0;};
}
window.addEventListener('keydown',e=>{if(!overlay.hidden&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();throttle17=e.key==='ArrowUp'?1:-1;}});
window.addEventListener('keyup',e=>{if(['ArrowUp','ArrowDown'].includes(e.key))throttle17=0;});
window.addEventListener('blur',()=>throttle17=0);
document.addEventListener('visibilitychange',()=>{if(document.hidden)throttle17=0;});
function diagnose17(a){return a.map((part,i)=>({i,name:byId[part.type]?.name||part.type,role:drive17.candidates(byId[part.type]?.name)})).filter(p=>p.role);}

function scanMesh17(a){
 const mounts=scanMountRaw17(a),gears=[],shafts=a.map((p,i)=>/^Technic Axle\s+\d+\b/i.test(byId[p.type]?.name||'')?i:-1).filter(i=>i>=0);
 for(let i=0;i<a.length;i++){
  const p=a[i],t=byId[p.type],teeth=mesh17.teeth(t?.name);
  if(!teeth||!t?.faces?.length)continue;
  const fits=shafts.map(j=>({j,fit:socket12(a[j],p,'keyed')})).filter(q=>q.fit);
  if(fits.length!==1)continue;
  const {center,span}=localBounds12(t);
  if(!span.every(x=>Number.isFinite(x)&&x>0))continue;
  const port=fits[0].fit,axis=norm(port.axis),worldCenter=localPoint(p,...center.map((v,k)=>v/S09[k])).map((v,k)=>v*S09[k]);
  const socketCenter=port.point.map((v,k)=>v*S09[k]),delta=sub(worldCenter,socketCenter);
  if(Math.hypot(...sub(delta,mul(axis,dot(delta,axis))))>.0004)continue;
  const localAxis=[0,1,2].map(k=>Math.abs(dot(orientationVector(p,[0,1,2].map(j=>j===k?1:0)),axis)));
  const axisIdx=localAxis.indexOf(Math.max(...localAxis)),width=span[axisIdx];
  if(localAxis[axisIdx]<.999||width<=0||width>Math.min(...span.filter((_,k)=>k!==axisIdx)))continue;
  const j=fits[0].j;
  let supports=[],locked=false;
  for(let k=0;k<a.length;k++){
   if(k===j||k===i||['tyre','rim','wheel','shaft','legacy','rotor','bush'].includes(kind12(a[k])))continue;
   const s=socket12(a[j],a[k]);
   if(s?.mode==='round')supports.push(k);else if(s?.mode==='keyed'&&!mounts.some(m=>m.id===k&&m.shaft===j))locked=true;
  }
  if(locked||!supports.length)continue;
  gears.push({id:i,shaft:j,teeth,center:worldCenter,axis,width,supports});
 }
 return {gears,links:mesh17.graph(gears)};
}
function routeMesh17(b){
 const cfg=b.config17,g=b.groups[cfg.group];
 if(!g||!b.mesh17||!g.wheels.length)return null;
 const w=b.wheels[g.wheels[0]];
 if(w.legacy||w.fixed||w.disabled15||!Number.isInteger(w.shaft))return null;
 const network=coupling17.network(b.mesh17.links,w.shaft);
 const stages=coupling17.stagesToReference(network,cfg.input);
 if(!network||!stages||!stages.length)return null;
 return {...network,stages,supports:b.mesh17.gears.filter(g=>network.parts.includes(g.id)).map(g=>g.supports)};
}
function routeActive17(c,route){
 if(!route)return false;
 const st=c.structure;
 return !st||route.parts.every(i=>st.active[i])&&route.supports.every(s=>s.some(i=>st.active[i]));
}


function configureSuspension17(c,b){
 const enabled=c===racers[0]?$('susp17').value:'off';
 b.susp17={profile:enabled,profiles:b.wheels.map((w,i)=>b.config17?.shock?systems17.springProfile(b.shocks17?.get(i),w.center,suspension17.profiles[enabled]):null),eligible:suspension17.eligible(b.wheels,b.groups).map((v,i)=>v&&!activeSteeringSide17(b,i)&&(!b.config17?.shock||b.shocks17?.has(i))),compression:b.wheels.map(()=>0),loss:0,peak:0,stops:0};
 for(const f of c.mesh||[]){
  if(!f.wheelCenter)continue;
  const q=f.wheelCenter;
  let best=-1,dist=Infinity;
  for(const [i,w] of b.wheels.entries()){
   if(!w.legacy&&!w.moving.includes(f.part10)&&!(b.groups.some(g=>g.wheels.length===1&&g.wheels[0]===i)&&!w.fixed&&[w.shaft,...(w.bushes||[])].includes(f.part10)))continue;
   if(w.legacy&&f.part10!==w.shaft)continue;
   const d=Math.hypot(...sub(q,add(w.local,b.localCG)));
   if(d<dist){dist=d;best=i;}
  }
  if(best>=0)f.wheelIndex17=best;
 }
}
function suspensionCoefficients17(b,cc,h){
 const s=b.susp17;
 if(b.config17?.shock&&cc.w&&!systems17.intact(b.shocks17?.get(cc.i),racers[0]?.structure?.active))return null;
 if(!cc.w||!s||s.profile==='off'||!s.eligible[cc.i]||cc.w.disabled15)return null;
 const profile=s.profiles?.[cc.i]||s.profile;return suspension17.coefficients(profile,b.stiffness15,s.compression[cc.i],cc.gap,h);
}
function suspensionFinish17(b,h){
 const s=b.susp17;if(!s||s.profile==='off')return;
 for(let i=0;i<b.wheels.length;i++){
  if(!s.eligible[i]||b.wheels[i].disabled15||(b.config17?.shock&&!systems17.intact(b.shocks17?.get(i),racers[0]?.structure?.active))){s.compression[i]=0;continue;}
  const profile=s.profiles?.[i]||suspension17.profiles[s.profile];const old=s.compression[i],q=suspension17.deflection(profile,old,b.load[i],h);
  s.compression[i]=q.compression;s.loss+=q.loss;s.peak=Math.max(s.peak,q.compression);
  if(q.bottom&&old<profile.travel*.995)s.stops++;
 }
}
function wheelVisual17(b,f,p){
 const q=f.wheelCenter,i=f.wheelIndex17;
 const spin=b.angle[f.driveGroup13]??0;
 if(i===undefined||b.wheels[i]?.disabled15)return suspension17.transform(p,q,spin,0,0);
 const steer=b.config17?.ack||b.config17?.linkSteer||b.config17?.rack?(b.angles17[i]||0):0;
 const side=activeSteeringSide17(b,i);if(side){const spun=suspension17.transform(p,q,spin,0,0);return transmission17.rotate(spun,sub(side.pivot,b.origin),[0,1,0],steer);}
 const shock=b.config17?.shock&&b.shocks17?.get(i);
 if(shock){const pose=systems17.swing(shock,b.susp17?.compression[i]||0,b.wheels[i].center);if(pose)return add(suspension17.transform(p,q,spin,0,0),sub(pose.center,b.wheels[i].center));}
 return suspension17.transform(p,q,spin,steer,b.susp17?.compression[i]||0);
}


function settingsUI17(){
 return transmission17.settings({motor:$('motor17').value,gear:$('gear17').value,mode:$('driveMode17').value,group:Number($('group17').value),input:Number($('input17').value),ack:$('ack17').checked,linkSteer:$('linkSteer17').checked,requireMount:$('requireMount17').checked,wire:$('wire17').checked,wireBattery:Number($('wireBattery17').value),wireMotor:Number($('wireMotor17').value),wireCable:Number($('wireCable17').value),wireReverse:$('wireReverse17').checked,cell:$('cell17').value,shock:$('shock17').checked,rack:$('rack17').checked,susp:$('susp17').value});
}
const storageKey17='brickracer-mechanics-v1';
function readSettings17(){try{return JSON.parse(localStorage.getItem(storageKey17)||'[]');}catch(e){return [];}}
function saveSettings17(){
 try{localStorage.setItem(storageKey17,JSON.stringify(transmission17.store(readSettings17(),transmission17.modelKey(blocks),settingsUI17())));$('saveHud17').textContent='Mechanik für dieses Fahrzeug gespeichert.';}catch(e){$('saveHud17').textContent='Speichern fehlgeschlagen: '+e.message;}
}
function loadSettings17(){
 const cfg=transmission17.load(readSettings17(),transmission17.modelKey(blocks));
 if(!cfg){$('saveHud17').textContent='Keine gespeicherte Mechanik für dieses unveränderte Fahrzeug.';return;}
 if(running){$('saveHud17').textContent='Zum Laden zuerst das Rennen beenden.';return;}
 for(const [id,value] of [['motor17',cfg.motor],['gear17',cfg.gear],['driveMode17',cfg.mode],['group17',cfg.group],['input17',cfg.input],['susp17',cfg.susp]]){if([...$(id).options].some(o=>o.value===String(value)))$(id).value=String(value);}
 $('ack17').checked=cfg.ack;$('linkSteer17').checked=cfg.linkSteer;$('requireMount17').checked=cfg.requireMount;$('wire17').checked=cfg.wire;for(const [id,value] of [['wireBattery17',cfg.wireBattery],['wireMotor17',cfg.wireMotor],['wireCable17',cfg.wireCable]])$(id).value=[...$(id).options].some(o=>o.value===String(value))?String(value):'-1';$('wireReverse17').checked=cfg.wireReverse;$('cell17').value=cfg.cell;$('shock17').checked=cfg.shock;$('rack17').checked=cfg.rack;resetRace();$('saveHud17').textContent='Gespeicherte Mechanik geladen.';
}
function requestShift17(target){
 const b=racers[0]?.spatial14;if(!b?.config17||b.config17.mode==='mesh'){ $('shiftHud17').textContent='Fester geometrischer Zahnradpfad: Gangwechsel gesperrt.';return;}
 if(b.config17.mode==='dog'&&!['dogLow','dogHigh','neutral'].includes(target)||b.config17.mode!=='dog'&&transmission17.dogGears.includes(target)){ $('shiftHud17').textContent='Gang passt nicht zum gewählten Antrieb';$('gear17').value=b.shift17.gear;return;}
 if([...$('gear17').options].some(o=>o.value===target))$('gear17').value=target;
 if(running){b.shift17=transmission17.request(b.shift17,target);}else resetRace();
}
function shiftBy17(delta){const b=racers[0]?.spatial14,g=b?.config17?.mode==='dog'?transmission17.dogGears:transmission17.gears,current=b?.shift17?.target||b?.shift17?.gear||$('gear17').value;let i=g.indexOf(current);if(i<0)i=delta>0?-1:g.length;requestShift17(g[clamp14(i+delta,0,g.length-1)]);}
function configureGearVisual17(c,b){
 b.gearVisual17=new Map();
 if(!b.route17)return;
 const factors=b.route17.factors;
 const model=c.structure?.a||blocks;
 // Existing wheel angles use +X; orient each parallel shaft consistently with +X.
 for(const g of b.mesh17.gears){
  if(!(g.shaft in factors)||Math.abs(g.axis[0])<.999)continue;
  const axis=g.axis.map(x=>x*Math.sign(g.axis[0])),center=sub(g.center,b.origin),factor=factors[g.shaft];
  b.gearVisual17.set(g.id,{axis,center,factor});
  b.gearVisual17.set(g.shaft,{axis,center,factor});
 }
}
function gearPoint17(c,b,f,p){
 const dog=dogPoint17(c,b,f,p);if(dog)return dog;
 const rack=rackRigPoint17(c,b,f,p);if(rack)return rack;
 const sys=systemPoint17(c,b,f,p);if(sys)return sys;
 const steer=steeringLinkPoint17(c,b,f,p);if(steer)return steer;
 const diff=diffPoint17(c,b,f,p);if(diff)return diff;
 const g=b.gearVisual17?.get(f.part10);
 if(!g||b.config17?.mode!=='mesh'||!routeActive17(c,b.route17))return null;
 return transmission17.rotate(p,g.center,g.axis,(b.angle[b.config17.group]||0)*g.factor);
}


function scanMotorMount17(a){return scanMountRaw17(a);}
function selectedMount17(c,b,indices){
 const cfg=b.config17;if(!cfg.requireMount)return null;
 if(isDiff17(cfg)||indices.length!==1)return null;
 let shaft=cfg.mode==='mesh'||cfg.mode==='dog'?cfg.input:b.wheels[b.groups[indices[0]]?.wheels[0]]?.shaft;
 if(cfg.mode==='shaft'&&b.wheels[b.groups[indices[0]]?.wheels[0]]?.fixed)return null;
 return mount17.route(b.mounts17||[],shaft,c.structure?.active);
}
let currentModelKey17=null;
function applyModelSettings17(cfg){
 for(const [id,value] of [['motor17',cfg.motor],['gear17',cfg.gear],['driveMode17',cfg.mode],['group17',cfg.group],['input17',cfg.input],['susp17',cfg.susp]])if([...$(id).options].some(o=>o.value===String(value)))$(id).value=String(value);
 $('ack17').checked=cfg.ack;$('linkSteer17').checked=cfg.linkSteer;$('requireMount17').checked=cfg.requireMount;$('wire17').checked=cfg.wire;for(const [id,value] of [['wireBattery17',cfg.wireBattery],['wireMotor17',cfg.wireMotor],['wireCable17',cfg.wireCable]])$(id).value=[...$(id).options].some(o=>o.value===String(value))?String(value):'-1';$('wireReverse17').checked=cfg.wireReverse;$('cell17').value=cfg.cell;$('shock17').checked=cfg.shock;$('rack17').checked=cfg.rack;
}
function attachMechanics17(data,a){
 const key=transmission17.modelKey(a),cfg=key===currentModelKey17?settingsUI17():transmission17.load(readSettings17(),key);
 return cfg?{...data,mechanics17:mount17.payload(cfg)}:data;
}
function acceptMechanics17(data,a){
 const cfg=mount17.unpack(data?.mechanics17,transmission17.settings);
 if(!cfg)return;
 try{localStorage.setItem(storageKey17,JSON.stringify(transmission17.store(readSettings17(),transmission17.modelKey(a),cfg)));}catch(e){$('saveHud17').textContent='Mechanik konnte nicht lokal gespeichert werden.';}
 currentModelKey17=null;
}



function releaseDifferentialLocks17(a,wheels,issues){
 // Function declarations are hoisted; use the factory before the appended const is initialized.
 const differential=makeDifferential17();
 for(let i=0;i<a.length;i++){
  const t=byId[a[i].type];if(!differential.candidateName(t?.name)||!t?.faces?.length)continue;
  const bounds=localBounds12(t);if(!bounds.span.every(x=>Number.isFinite(x)&&x>0))continue;
  const center=localPoint(a[i],...bounds.center.map((v,k)=>v/S09[k])).map((v,k)=>v*S09[k]),outputs=[];
  for(const [j,w] of wheels.entries()){
   if(w.fixed||!Number.isInteger(w.shaft)||!a[w.shaft]||!w.supports.length)continue;
   const fit=socket12(a[w.shaft],a[i],'keyed');if(!fit)continue;
   outputs.push({shaft:w.shaft,group:w.shaft,socket:fit.point.map((v,k)=>v*S09[k]),axis:norm(fit.axis),wheel:w.center,supports:w.supports.filter(k=>k!==i&&k!==w.shaft),wheelIndex:j,fixed:w.fixed});
  }
  if(outputs.length!==2)continue;
  const d=differential.match({id:i,center,axis:outputs[0].axis,outputs});
  if(d)differential.release(d,wheels,issues);
 }
}

function scanDifferentials17(a,b){
 const found=[];
 for(let i=0;i<a.length;i++){
  const t=byId[a[i].type];if(!differential17.candidateName(t?.name)||!t?.faces?.length)continue;
  const bounds=localBounds12(t);if(!bounds.span.every(x=>Number.isFinite(x)&&x>0))continue;
  const center=localPoint(a[i],...bounds.center.map((v,k)=>v/S09[k])).map((v,k)=>v*S09[k]);
  const outputs=[];
  for(const [j,w] of b.wheels.entries()){
   if(w.legacy||w.fixed||w.disabled15||!Number.isInteger(w.shaft)||!a[w.shaft])continue;
   const fit=socket12(a[w.shaft],a[i],'keyed');if(!fit)continue;
   const group=b.groups.findIndex(g=>g.wheels.includes(j));
   if(group<0||b.groups[group].wheels.length!==1)continue;
   const supports=(w.supports||[]).filter(k=>k!==i&&k!==w.shaft);
   outputs.push({shaft:w.shaft,group,socket:fit.point.map((v,k)=>v*S09[k]),axis:norm(fit.axis),wheel:add(w.local,b.localCG).map((v,k)=>v+b.origin[k]),supports,wheelIndex:j,fixed:w.fixed,disabled:w.disabled15});
  }
  if(outputs.length!==2)continue;
  const match=differential17.match({id:i,center,axis:outputs[0].axis,outputs});
  if(match)found.push(match);
 }
 return found;
}
function isDiff17(cfg){return cfg.mode==='diff'||cfg.mode==='diffGeom';}
function selectedDiff17(c,b){
 return differential17.select(b.differentials17||[],drive17.rearGroups(b.wheels,b.groups),c.structure?.active,b.wheels);
}
function diffPoint17(c,b,f,p){
 const d=b.config17?.mode==='diffGeom'?selectedDiff17(c,b):null;
 if(!d||f.part10!==d.id)return null;
 const [l,r]=d.groups,angle=differential17.state(b.angle[l]||0,b.angle[r]||0).carrier;
 return transmission17.rotate(p,sub(d.center,b.origin),d.axis,angle);
}



function steeringHubs17(names){return names.map((n,i)=>/\b(?:steering (?:arm|hub|knuckle|wheel bearing|wheel hub)|wheel hub)\b/i.test(n)?i:-1).filter(i=>i>=0);}
function steeringRods17(names){return names.map((n,i)=>/\b(?:steering (?:link|rod|arm)|tie rod|track rod|link\s+\d+L|Technic Beam\s+\d+\s*·)\b/i.test(n)||/^Technic Beam\s+\d+\s*·/i.test(n)?i:-1).filter(i=>i>=0);}
function steeringPins17(names){return names.map((n,i)=>/^Technic (?:Axle )?Pin\b/i.test(n)?i:-1).filter(i=>i>=0);}
function verticalRound17(a,p,j){const s=socket12(a[p],a[j],'round');return s&&Math.abs(s.axis[1])>.999?s:null;}
// Integrated split pins need a bounded elastic seating allowance.
// Only the flexible lip is permitted to compress, not the rigid shaft.
function integratedPivotFit17(m,f){
 if(m.gender!=='M'||f.gender!=='F'||m.type!=='SNAP_CYL'||f.type!=='SNAP_CYL'||!shMatch(m,f))return false;
 if(!m.sections.some(s=>s[0]==='_L')||!m.sections.some(s=>s[0]==='R'&&Math.abs(s[1]-6)<.2))return false;
 const d=dot(sub(shPhysical(f.p),shPhysical(m.p)),m.axis),sg=dot(m.axis,f.axis)>0?1:-1;
 let rigid=0,bad=0;
 for(const a of shSections(m))for(const b of shSections(f)){
  const lo=Math.max(a.a,Math.min(d+sg*b.a,d+sg*b.b)),hi=Math.min(a.b,Math.max(d+sg*b.a,d+sg*b.b)),l=hi-lo;
  if(l<=.01)continue;
  if(b.k!=='R'){bad+=l;continue;}
  if(a.k==='R'&&a.r<=b.r+.18){if(Math.abs(a.r-b.r)<.3)rigid+=l;}
  else if(a.k==='_L'&&a.r<=b.r+.6){}
  else bad+=l;
 }
 return rigid>=6&&bad<.25;
}
function verticalDirect17(a,i,j){
 const out=[];
 for(const p of shWorld(a[i]))for(const q of shWorld(a[j])){
  if(p.gender==='M'&&p.type==='SNAP_CYL'&&p.sections.some(s=>s[0]==='R'&&Math.abs(s[1]-6)<.2)&&Math.abs(p.axis[1])>.999&&(shFit(p,q)||integratedPivotFit17(p,q)))out.push(point17(p));
 }
 return out;
}
function pivotCandidates17(a,hub,exclude,pins,hubs){
 const out=[];
 for(const p of pins){
  const h=verticalRound17(a,p,hub);if(!h)continue;
  const supports=a.map((_,k)=>k!==hub&&k!==p&&!exclude.has(k)&&!hubs.includes(k)&&kind12(a[k])==='body'&&verticalRound17(a,p,k)?k:-1).filter(k=>k>=0);
  if(supports.length)out.push({pivot:point17(h),pivotPin:p,supports,parts:[p,...supports]});
 }
 for(let k=0;k<a.length;k++){
  if(k===hub||exclude.has(k)||hubs.includes(k)||kind12(a[k])!=='body')continue;
  for(const p of verticalDirect17(a,hub,k))out.push({pivot:p,pivotPin:-1,supports:[k],parts:[k]});
 }
 // Multiple supports on the same vertical line are one joint, not competing pivot axes.
 const grouped=new Map();
 for(const p of out){
  const key=[p.pivot[0],p.pivot[2]].map(x=>Math.round(x*100000)).join(',');
  const q=grouped.get(key);
  if(!q)grouped.set(key,p);
  else{q.supports=[...new Set([...q.supports,...p.supports])];q.parts=[...new Set([...q.parts,...p.parts])];}
 }
 return [...grouped.values()];
}
function steeringTip17(a,hub,rod,pins){
 const out=[];
 for(const p of pins){
  const h=socket12(a[p],a[hub],'keyed')||verticalRound17(a,p,hub),r=verticalRound17(a,p,rod);
  if(h&&r&&Math.abs(h.axis[1])>.999&&Math.hypot((h.point[0]-r.point[0])*S09[0],(h.point[2]-r.point[2])*S09[2])<.0004)out.push({tip:point17(r),tipPin:p,parts:[p,rod]});
 }
 for(const p of jointCandidates17(a,hub,rod,[]))out.push({tip:p.point,tipPin:-1,parts:p.parts});
 return out;
}
function scanSteering17(a,b){
 const names=a.map(p=>byId[p.type]?.name||''),pins=steeringPins17(names),hubs=steeringHubs17(names),rods=steeringRods17(names);
 const front=b.wheels.map((w,i)=>({w,i})).filter(({w})=>!w.disabled15&&!w.legacy);
 if(front.length<2)return [];
 const zmax=Math.max(...b.wheels.map(w=>w.local[2])),zmin=Math.min(...b.wheels.map(w=>w.local[2]));
 const frontPair=front.filter(({w})=>zmax-zmin<.002||w.local[2]>zmax-(zmax-zmin)*.25).sort((a,b)=>a.w.local[0]-b.w.local[0]);
 if(frontPair.length!==2)return [];
 const valid=[];
 for(const rod of rods){
  const ends=frontPair.map(({w,i})=>{
   const group=b.groups.find(g=>g.wheels.includes(i));if(!group||group.wheels.length!==1)return [];
   const sides=[];
   for(const hub of hubs.filter(j=>w.supports.includes(j)&&j!==rod)){
    for(const pivot of pivotCandidates17(a,hub,new Set([rod]),pins,hubs))for(const tip of steeringTip17(a,hub,rod,pins)){
     if(tip.tipPin>=0&&pivot.parts.includes(tip.tipPin))continue;
     if(Math.hypot(pivot.pivot[0]-tip.tip[0],pivot.pivot[2]-tip.tip[2])<.003)continue;
     sides.push({hub,wheel:i,...pivot,...tip,parts:[hub,w.shaft,...pivot.parts,...tip.parts]});
    }
   }
   return sides;
  });
  for(const left of ends[0])for(const right of ends[1]){
   if(left.tipPin>=0&&left.tipPin===right.tipPin)continue;
   const link=steering17.validate({left,right,rod,parts:[rod,...left.parts,...right.parts]});
   if(link&&steering17.solve(link,0))valid.push(link);
  }
 }
 return [...new Map(valid.map(l=>[JSON.stringify([l.left.hub,l.right.hub,l.rod,l.left.pivot[0],l.left.pivot[2],l.right.pivot[0],l.right.pivot[2],l.left.tipPin,l.right.tipPin]),l])).values()];
}

function steeringLinkPoint17(c,b,f,p){
 const s=b.link17,q=b.linkPose17;
 if(!s||!q||!b.config17?.linkSteer||!steering17.active(s,c.structure?.active,b.wheels))return null;
 for(const [side,a] of [[s.left,q.left],[s.right,q.right]])if(f.part10===side.hub||f.part10===side.tipPin){
  return transmission17.rotate(p,sub(side.pivot,b.origin),[0,1,0],a);
 }
 if(f.part10===s.rod){
  const old=sub(s.left.tip,b.origin),v=transmission17.rotate(p,old,[0,1,0],q.rodAngle);
  return add(v,[q.A[0]-s.left.tip[0],0,q.A[1]-s.left.tip[2]]);
 }
 return null;
}


function worldPartCenter17(p){const t=byId[p.type];if(!t?.faces?.length)return null;const {center,span}=localBounds12(t);if(!span.every(x=>Number.isFinite(x)&&x>0))return null;return localPoint(p,...center.map((v,k)=>v/S09[k])).map((v,k)=>v*S09[k]);}

function electricParts17(a){
 return a.map((p,i)=>{const name=byId[p.type]?.name,q=electric17.identify(name);return q?{...q,i,name,center:worldPartCenter17(p)}:null;}).filter(p=>p&&p.center);
}
function refreshElectric17(a){
 const parts=electricParts17(a);
 for(const [role,id,empty] of [['battery','wireBattery17','Automatisch (nur eindeutig)'],['motor','wireMotor17','Automatisch (nur eindeutig)'],['cable','wireCable17','Direktleitung']]){
  const el=$(id),prev=el.value;el.replaceChildren();let e=document.createElement('option');e.value='-1';e.textContent=empty;el.append(e);
  for(const p of parts.filter(p=>p.role===role)){e=document.createElement('option');e.value=p.i;e.textContent='#'+(p.i+1)+' '+p.name;el.append(e);}
  if([...el.options].some(o=>o.value===prev))el.value=prev;
 }
}
function electricalActive17(c,b,indices){
 const q=b.electric17;if(!electric17.active(q,c.structure?.active))return false;
 if(b.config17.requireMount&&selectedMount17(c,b,indices)?.id!==q.motor)return false;
 return true;
}

function scanSystems17(c,b){
 const a=c.structure?.a||blocks,names=a.map(p=>byId[p.type]?.name||'');
 const batteries=names.map((n,i)=>drive17.candidates(n)==='battery'?i:-1).filter(i=>i>=0),motors=names.map((n,i)=>drive17.candidates(n)==='motor'?i:-1).filter(i=>i>=0);
 b.circuit17={battery:batteries.length===1?batteries[0]:-1,motor:motors.length===1?motors[0]:-1,wired:b.config17.wire};b.electric17=electric17.choose(electricParts17(a),{battery:b.config17.wireBattery,motor:b.config17.wireMotor,cable:b.config17.wireCable,reverse:b.config17.wireReverse});
 const pins=names.map((n,i)=>/^Technic Pin\b/i.test(n)?i:-1).filter(i=>i>=0);
 const arms=names.map((n,i)=>/\b(?:suspension arm|wishbone|control arm)\b/i.test(n)?i:-1).filter(i=>i>=0);
 const shocks=names.map((n,i)=>/\bshock absorber\b/i.test(n)&&!/\b(?:spring only|piston|housing|top|bottom)\b/i.test(n)?i:-1).filter(i=>i>=0);
 const pivot=(j,k)=>{const s=socket12(a[j],a[k],'round');return s&&Math.abs(s.axis[1])<.001?s:null;},point=s=>s.point.map((v,k)=>v*S09[k]);
 b.shocks17=new Map();
 for(const [i,w] of b.wheels.entries()){
  if(w.legacy||w.disabled15||!b.groups.some(g=>g.wheels.length===1&&g.wheels[0]===i))continue;
  const possible=[];
  for(const arm of arms.filter(k=>w.supports.includes(k)||w.supports.some(j=>!/steering/i.test(names[j])&&connection(a[k],a[j])))){
   for(const p of pins){const pa=pivot(p,arm);if(!pa)continue;
    const chassis=a.map((_,k)=>k!==arm&&k!==p&&kind12(a[k])==='body'&&!arms.includes(k)&&!shocks.includes(k)&&pivot(p,k)?k:-1).filter(k=>k>=0);
    if(!chassis.length)continue;
    for(const id of shocks)for(const l of pins){if(l===p)continue;const low=pivot(l,arm),sl=pivot(l,id);if(!low||!sl||Math.abs(dot(low.axis,pa.axis))<.999||Math.abs(dot(sl.axis,pa.axis))<.999)continue;
     for(const u of pins){if(u===p||u===l)continue;const up=pivot(u,id);if(!up||Math.abs(dot(up.axis,pa.axis))<.999)continue;
      const mount=a.map((_,k)=>k!==id&&k!==arm&&k!==u&&kind12(a[k])==='body'&&!arms.includes(k)&&!shocks.includes(k)&&pivot(u,k)?k:-1).filter(k=>k>=0);
      if(!mount.length)continue;
      const s=systems17.shockMatch({id,arm,upper:point(up),lower:point(sl),pivot:point(pa),axis:norm(pa.axis),wheel:i,parts:[id,arm,p,l,u,...chassis,...mount,w.shaft]});
      if(s&&systems17.motionRatio(s,w.center))possible.push(s);
     }
    }
   }
  }
  if(possible.length===1)b.shocks17.set(i,possible[0]);
 }
 b.racks17=[];
 if(b.link17){
  const rod=b.link17.rod;
  for(let rack=0;rack<a.length;rack++){
   if(!/\b(?:gear rack|steering rack)\b/i.test(names[rack])||!connection(a[rack],a[rod]))continue;
   const t=byId[a[rack].type],center=worldPartCenter17(a[rack]);if(!center)continue;
   // Pitch line is explicitly estimated from rack bounds; only axis-aligned lateral racks are considered.
   const span=localBounds12(t).span,dir=orientationVector(a[rack],[1,0,0]);
   if(Math.abs(dir[0])<.999)continue;
   for(const g of b.mesh17.gears){
    const line=[center[0],center[1]+Math.sign(g.center[1]-center[1])*span[1]/2,center[2]];
    const r=systems17.rackMatch({rack,pinion:g.id,axis:g.axis,center:g.center,pitchLine:line,teeth:g.teeth});
    if(r&&Math.abs(g.center[0]-center[0])<span[0]/2-.001)b.racks17.push({...r,shaft:g.shaft,supports:g.supports});
   }
  }
 }
 b.rack17=b.racks17.length===1?b.racks17[0]:null;
}
function rackActive17(c,b){const r=b.rack17,a=c.structure?.active;return !!r&&(!a||a[r.rack]&&a[r.pinion]&&a[r.shaft]&&r.supports.some(i=>a[i]));}
function systemPoint17(c,b,f,p){
 const cfg=b.config17;if(!cfg)return null;
 if(cfg.rack&&!b.rackRig17&&b.linkPose17&&rackActive17(c,b)){
  const r=b.rack17,travel=b.linkPose17.A[0]-b.link17.left.tip[0];
  if(f.part10===r.rack)return add(p,[travel,0,0]);
  if(f.part10===r.pinion||f.part10===r.shaft)return transmission17.rotate(p,sub(r.center,b.origin),r.axis,travel/(r.r*r.sign));
 }
 if(cfg.shock&&b.shocks17)for(const [i,s] of b.shocks17){
  if(!systems17.intact(s,c.structure?.active)||b.wheels[i].disabled15)continue;
  const q=systems17.swing(s,b.susp17?.compression[i]||0,b.wheels[i].center);if(!q)continue;
  if(f.part10===s.arm)return transmission17.rotate(p,sub(s.pivot,b.origin),s.axis,q.angle);
  // A single-piece shock is rendered as a telescoping approximation along its neutral axis.
  if(f.part10===s.id){const upper=sub(s.upper,b.origin),lower=sub(s.lower,b.origin),next=sub(q.lower,b.origin),u=norm(sub(lower,upper)),v=sub(p,upper),t=clamp14(dot(v,u)/s.length,0,1);return add(p,mul(sub(next,lower),t));}
 }
 return null;
}


async function loadOriginalStarter17(count=2,tireId='3483'){
 await window.libraryReady16;
 if(!LD.archive)throw Error('Originalbibliothek nicht bereit');
 const ids=['3700','3707','3713','3482',tireId,count===3?'3030':'3035'];
 for(const id of ids){
  const item=LD.catalog.find(p=>p.id===id);
  if(!item)throw Error('Originalteil fehlt: '+id);
  const t=await ldMesh(item);
  if(!t.faces.length)throw Error('Keine Originalgeometrie: '+id);
  ldRegister(t);
 }
 const model=starter12(count,tireId),analysis=analyze(model);
 const invalid=model.map((p,i)=>valid(p,model.slice(0,i))?-1:i).filter(i=>i>=0);
 return {model,analysis,invalid};
}
async function useOriginalStarter17(count,tireId){
 const status=$('axStatus12'),buttons=['axStarter12','axStarter612','axLarge12'].map(id=>$(id));
 buttons.forEach(el=>el.disabled=true);status.textContent='Originalteile werden geladen …';
 try{
  const {model,analysis,invalid}=await loadOriginalStarter17(count,tireId);
  if(!analysis.ok||invalid.length)throw Error([...analysis.issues,...invalid.map(i=>'Bauteil #'+(i+1)+' kollidiert')].join(' · '));
  checkpoint();blocks=model;selectedBlocks.clear();focusCar();changed();renderAxle12();toast('Originalfahrzeug geladen');
 }catch(e){status.textContent=e.message;}finally{buttons.forEach(el=>el.disabled=false);}
}
function driveContactCenter17(b,i,w){
 const cfg=b.config17;
 const side=activeSteeringSide17(b,i);if(side)return transmission17.rotate(w.local,sub(sub(side.pivot,b.origin),b.localCG),[0,1,0],b.angles17[i]||0);
 // The compliant contact uses neutral vertical position; the spring deflection accounts for vertical displacement.
 if(cfg?.shock&&b.shocks17?.has(i)){
  const s=b.shocks17.get(i),q=systems17.swing(s,b.susp17?.compression[i]||0,w.center);
  if(q)return add(w.local,[q.center[0]-w.center[0],0,q.center[2]-w.center[2]]);
 }
 return w.local;
}

function gearMembers17(b){
 const n=b.route17;if(!n)return [];
 return b.groups.map((g,k)=>({g,k,w:b.wheels[g.wheels[0]]})).filter(({w,g})=>w&&!w.fixed&&!w.legacy&&!w.disabled15&&w.shaft in n.factors&&g.wheels.some(i=>!b.wheels[i].disabled15)).map(({g,k,w})=>({g,k,factor:n.factors[w.shaft]}));
}
function gearInertia17(c,b,members=gearMembers17(b)){
 const route=b.route17,cfg=b.config17;
 if(cfg?.mode!=='mesh'||!routeActive17(c,route)||!c.structure?.m?.parts)return 0;
 const factors=route.factors,out=new Set(members.flatMap(m=>m.g.parts||[])),used=new Set();
 let added=0;
 for(const q of b.mesh17.gears){
  if(!(q.shaft in factors)||!route.parts.includes(q.id))continue;
  for(const id of [q.id,q.shaft]){
   if(out.has(id)||used.has(id))continue;
   used.add(id);const p=c.structure.m.parts[id];if(!p)continue;
   const d=sub(p.center,q.center),u=q.axis,radial=sub(d,mul(u,dot(d,u)));
   const axial=dot(u,p.tensor.map(row=>dot(row,u)));
   added+=Math.max(0,axial+p.mass*dot(radial,radial))*factors[q.shaft]**2;
  }
 }
 return Number.isFinite(added)?added:0;
}
function setCoupledSpeed17(b,speed){
 const c=b.coupling17;if(!c)return;
 c.speed=speed;for(const m of c.members)b.omega[m.k]=speed*m.factor;
}
function syncGearInertia17(c,b){
 if(b.config17?.mode!=='mesh')return;
 const prev=b.coupling17;
 if(prev)for(const m of prev.members)if(b.groups[m.k]===m.g)m.g.J=m.J;
 if(!routeActive17(c,b.route17)){b.coupling17=null;return;}
 const members=gearMembers17(b).map(m=>({...m,J:m.g.J,omega:b.omega[m.k],torque:m.g.torque}));
 if(!members.some(m=>m.k===b.config17.group)){b.coupling17=null;return;}
 const extra=gearInertia17(c,b,members),p=coupling17.project(members,extra,prev?.speed||0);
 if(!p){b.coupling17=null;return;}
 b.coupling17={members,J:p.J,speed:p.speed};
 for(const m of members)m.g.J=p.J/(m.factor*m.factor);
 setCoupledSpeed17(b,p.speed);
}
function gearFriction17(b,k,g,h){
 const c=b.coupling17,m=c?.members.find(m=>m.k===k);
 if(!m)return false;
 if(k===c.members[0].k){const f=coupling17.friction(c.speed,c.J,c.members,h);setCoupledSpeed17(b,f.speed);b.energyLoss+=f.loss;}
 return true;
}
function wheelImpulse17(b,k,impulse){
 const c=b.coupling17,m=c?.members.find(m=>m.k===k);
 if(m){setCoupledSpeed17(b,coupling17.impulse(c.speed,c.J,m.factor,impulse));return;}
 b.omega[k]+=impulse/b.groups[k].J;
}

function mountedCandidate17(name){return /\b(?:motor|micromotor)\b/i.test(name||'')&&!/cover|holder|bracket|housing|\bcase\b|\bbody\b|axle hub|fake|engine|cylinder|piston|sticker/i.test(name||'');}
function scanMountRaw17(a){
 const motors=a.map((p,i)=>mountedCandidate17(byId[p.type]?.name)?i:-1).filter(i=>i>=0);
 const shafts=a.map((p,i)=>/^Technic Axle\s+\d+\b/i.test(byId[p.type]?.name||'')?i:-1).filter(i=>i>=0);
 return makeMount17().choose({motors,shafts,keyed:(i,j)=>!!socket12(a[j],a[i],'keyed'),mounted:(i,j)=>a.map((p,k)=>k!==i&&k!==j&&kind12(p)==='body'&&!mountedCandidate17(byId[p.type]?.name)&&!/differential|steering|shock|spring|suspension|battery/i.test(byId[p.type]?.name||'')&&connection(a[i],p)?k:-1).filter(k=>k>=0)});
}
function releaseMotorLocks17(a,wheels,issues){
 const mounts=scanMountRaw17(a);
 for(const w of wheels){
  if(w.fixed||!w.supports.length)continue;
  const found=mounts.filter(m=>m.shaft===w.shaft);
  if(found.length!==1)continue;
  const id=found[0].id,had=w.locks.includes(id);
  w.locks=w.locks.filter(k=>k!==id);
  if(had&&!w.locks.length){
   w.blocked=false;const msg='Rad #'+(w.hub+1)+': Achse durch Kreuzloch blockiert.';
   for(let i=issues.length-1;i>=0;i--)if(issues[i]===msg)issues.splice(i,1);
  }
 }
}


function gearGeometry17(p,loose=false){
 const t=byId[p.type],teeth=loose?makeDogbox17().clutchTeeth(t?.name):makeMesh17().teeth(t?.name);
 if(!teeth||!t?.faces?.length)return null;
 const {center,span}=localBounds12(t);if(!span.every(x=>Number.isFinite(x)&&x>0))return null;
 const c=localPoint(p,...center.map((v,k)=>v/S09[k])).map((v,k)=>v*S09[k]);
 const ports=shWorld(p).filter(q=>q.gender==='F'&&q.type==='SNAP_CYL'&&q.sections.some(s=>s[0]===(loose?'R':'A')&&Math.abs(s[1]-6)<.2));
 for(const q of ports){
  const axis=norm(q.axis),d=sub(c,q.p.map((v,k)=>v*S09[k]));
  if(Math.hypot(...sub(d,mul(axis,dot(d,axis))))>.0004)continue;
  const localAxis=[0,1,2].map(k=>Math.abs(dot(orientationVector(p,[0,1,2].map(j=>j===k?1:0)),axis)));
  const idx=localAxis.indexOf(Math.max(...localAxis)),width=span[idx];
  if(localAxis[idx]<.999||width<=0||width>Math.min(...span.filter((_,k)=>k!==idx)))continue;
  return {teeth,center:c,axis,width};
 }
 return null;
}
function meshingParts17(a,b){
 const A=gearGeometry17(a)||gearGeometry17(a,true),B=gearGeometry17(b)||gearGeometry17(b,true);
 return !!A&&!!B&&makeMesh17().mesh({...A,shaft:0},{...B,shaft:1});
}
async function loadGearBench17(){
 const {model,analysis,invalid}=await loadOriginalStarter17();
 if(!analysis.ok||invalid.length)throw Error('Originalstarter ungültig');
 for(const id of ['3647','3648b','4019']){
  const item=LD.catalog.find(p=>p.id===id);if(!item)throw Error('Zahnrad fehlt '+id);
  ldRegister(await ldMesh(item));
 }
 const wheel=analysis.wheelDetails.find(w=>!w.fixed&&!w.blocked);
 if(!wheel)throw Error('Starter hat keine formschlüssige Drehgruppe');
 const shaft=model[wheel.shaft],supports=wheel.supports.map(i=>model[i]);
 const offset=2,lift=2,copyRow=d=>[...supports.map(p=>({...p,y:p.y+lift,z:p.z+d})),{...shaft,y:shaft.y+lift,z:shaft.z+d}];
 const row=copyRow(0),row2=copyRow(offset),parts=[...row,...row2],s0=row.length-1,s1=parts.length-1;const counters={orientation:0,socket:0,clearance:0,pair:0,scan:0};
 const put=(id,target,axle)=>{
  for(let tilt=0;tilt<6;tilt++)for(let r=0;r<4;r++){
   let p={type:'ld:'+id,x:0,y:0,z:0,r,tilt,c:'#e0bd53'},g=gearGeometry17(p);
   if(!g||Math.abs(g.axis[0])<.999)continue;counters.orientation++;
   const d=sub(target,g.center);p={...p,x:d[0]/S09[0],y:d[1]/S09[1],z:d[2]/S09[2]};
   if(p.y<0||!socket12(axle,p,'keyed'))continue;counters.socket++;
   if(parts.some(q=>collision(p,q)))continue;counters.clearance++;
   return p;
  }
  return null;
 };
 const y=wheel.center[1]+lift*S09[1],z=wheel.center[2],x0=worldPartCenter17(shaft)[0];
 // Search only along the proven shaft centerline and at the exact 16 mm pitch distance.
 for(let dx=0;dx<=.024+1e-8;dx+=.0005)for(const sign of dx===0?[1]:[-1,1]){
  const x=x0+dx*sign,a=put('3647',[x,y,z],parts[s0]),b=put('3648b',[x,y,z+.016],parts[s1]);
  if(!a||!b||!meshingParts17(a,b))continue;counters.pair++;
  const bench=[...parts,a,b],mesh=scanMesh17(bench),route=mesh17.path(mesh.links,s0,s1);
  if(route&&route.stages.length===1){counters.scan++;return {model:bench,route,scan:mesh,invalid:bench.map((p,i)=>valid(p,bench.slice(0,i))?-1:i).filter(i=>i>=0)};}
 }
 return {model:parts,route:null,scan:scanMesh17(parts),invalid:[],diagnostics:{counters,shaft:shaft.type,supports:supports.length,axleCenter:wheel.center,gears:['3647','3648b'].map(id=>({id,shadow:byId['ld:'+id].shadow.length,teeth:mesh17.teeth(byId['ld:'+id].name),geom:gearGeometry17({type:'ld:'+id,x:0,y:0,z:0,r:0,c:'#e0bd53'})}))}};
}


function jointCandidates17(a,i,j,pins){
 const out=[],A=shWorld(a[i]),B=shWorld(a[j]);
 for(const p of A)for(const q of B)if(p.type==='SNAP_GEN'&&q.type==='SNAP_GEN'&&p.placement==='free'&&q.placement==='free'&&shMatch(p,q))out.push({point:mul(add(p.p.map((v,k)=>v*S09[k]),q.p.map((v,k)=>v*S09[k])),.5),parts:[i,j]});
 for(const pin of pins){if(pin===i||pin===j)continue;const p=socket12(a[pin],a[i],'round'),q=socket12(a[pin],a[j],'round');if(p&&q&&Math.abs(p.axis[1])>.999&&Math.abs(q.axis[1])>.999)out.push({point:p.point.map((v,k)=>v*S09[k]),parts:[i,j,pin]});}
 return [...new Map(out.map(p=>[p.point.map(v=>Math.round(v*100000)).join(','),p])).values()];
}
// A guide must supply a compatible original linear seating profile, not merely be nearby.
function guidePortPair17(rack,guide,p,q){
 if(p.type!=='SNAP_CYL'||q.type!=='SNAP_CYL'||p.gender!=='M'||q.gender!=='F'||!p.slide||!q.slide||Math.abs(dot(p.axis,q.axis))<.999||Math.abs(p.axis[0])<.999)return false;
 const group=rack.type==='ld:18942'&&guide.type==='ld:18940'&&p.group==='techGearRack'&&q.group===p.group&&p.sections.some(v=>v[0]==='S'&&v[1]===10)&&q.sections.some(v=>v[0]==='S'&&v[1]===10);
 const legacy=rack.type==='ld:2790a'&&guide.type==='ld:2791a'&&p.sections.some(v=>v[0]==='R'&&v[1]===13)&&q.sections.some(v=>v[0]==='R'&&v[1]===13);
 return group||legacy;
}
function rackGuide17(rack,guide){
 const name=byId[guide.type]?.name||'';
 if(!/steering gear holder|rack.*housing|rack guide/i.test(name)||dot(orientationVector(rack,[0,1,0]),orientationVector(guide,[0,1,0]))<.999)return false;
 for(const p of shWorld(rack))for(const q of shWorld(guide)){
  if(!guidePortPair17(rack,guide,p,q))continue;
  const d=sub(shPhysical(q.p),shPhysical(p.p)),u=p.axis,axial=dot(d,u),sg=dot(p.axis,q.axis)>0?1:-1;
  if(Math.hypot(...sub(d,mul(u,axial)))>.3)continue;
  for(const a of shSections(p))for(const b of shSections(q)){
   const overlap=Math.min(a.b,Math.max(axial+sg*b.a,axial+sg*b.b))-Math.max(a.a,Math.min(axial+sg*b.a,axial+sg*b.b));
   if(a.k===b.k&&Math.abs(a.r-b.r)<.1&&overlap>=.995*(b.b-b.a))return true;
  }
 }
 return false;
}
function rackTravelLimits17(rig){
 const end=sign=>{let lo=0,hi=rig.maxTravel;
  // Follow the neutral branch continuously; stop at the first infeasible pose.
  for(let i=1;i<=32;i++){const t=rig.maxTravel*i/32;if(!rackLink17.solve(rig,sign*t)){hi=t;lo=rig.maxTravel*(i-1)/32;break;}lo=t;}
  if(lo===rig.maxTravel)return sign*lo;
  for(let i=0;i<24;i++){const m=(lo+hi)/2;if(rackLink17.solve(rig,sign*m))lo=m;else hi=m;}
  return sign*Math.max(0,lo-.00001);
 };
 const min=end(-1),max=end(1);return min<-.0001&&max>.0001?{min,max}:null;
}
async function loadRackGuideBench17(onlyRack=null){
 await registerOriginalParts17(['18942','18940','2790a','2791a','3647','3705','3700']);
 const counters={profiles:0,guideCollision:0,guides:0,gears:0,shafts:0,supports:0};
 for(const [rackId,guideId] of [['18942','18940'],['2790a','2791a']]){
  if(onlyRack&&rackId!==onlyRack)continue;
  for(let tilt=0;tilt<6;tilt++)for(let r=0;r<4;r++){
   const rack={type:'ld:'+rackId,x:16,y:8,z:12,r,tilt,c:'#e0bd53'},center=worldPartCenter17(rack),type=byId[rack.type];
   const port=shWorld(rack).find(p=>p.gender==='M'&&p.type==='SNAP_CYL'&&p.slide&&Math.abs(p.axis[0])>.999&&(p.group==='techGearRack'||rackId==='2790a'&&p.radius===13));
   if(!port)continue;
   const spans=localBounds12(type).span,ws=[0,1,2].map(k=>spans.reduce((sum,v,j)=>sum+Math.abs(orientationVector(rack,[0,1,2].map(q=>q===j?1:0))[k])*v,0));
   if(ws[0]<ws[2]||ws[0]<.016)continue;
   const guides=placePort17(guideId,point17(port),[1,0,0],q=>q.gender==='F'&&q.slide&&(port.group?q.group===port.group:q.radius===13));
   for(const base of guides){
    if(dot(orientationVector(rack,[0,1,0]),orientationVector(base,[0,1,0]))<.999)continue;
    const q=shWorld(base).find(q=>guidePortPair17(rack,base,port,q));if(!q)continue;
    const A=shSections(port)[0],B=shSections(q)[0],sg=dot(port.axis,q.axis)>0?1:-1;
    const delta=mul(port.axis,((A.a+A.b)/2-sg*(B.a+B.b)/2)*.0004),guide={...base,x:base.x+delta[0]/S09[0],y:base.y+delta[1]/S09[1],z:base.z+delta[2]/S09[2]};
    if(!rackGuide17(rack,guide))continue;counters.profiles++;if(collision(rack,guide)){counters.guideCollision++;continue;}counters.guides++;
    // Test the actual 8-tooth pinion with the original 1 mm pitch estimate.
    for(const dir of [Math.sign(orientationVector(rack,[0,1,0])[1])]){if(!dir)continue;
     const guideBearing=guideId==='2791a'&&shWorld(guide).find(q=>q.gender==='F'&&Math.abs(q.axis[2])>.999&&q.sections.some(v=>v[0]==='R'&&v[1]===6));
     const P=guideBearing?point17(guideBearing):[center[0],center[1]+dir*(ws[1]/2-.001+.004),center[2]];
     for(const gear of placeCenter17('3647',P,[0,0,1],p=>p.gender==='F'&&p.sections.some(v=>v[0]==='A'))){
      const shape=gearGeometry17(gear);if(!shape||!systems17.rackMatch({rack:0,pinion:2,axis:shape.axis,center:shape.center,pitchLine:[center[0],P[1]-dir*.004,center[2]],teeth:shape.teeth})||collision(gear,guide))continue;counters.gears++;
      for(const axle of placePort17('3705',add(P,[0,0,.008]),[0,0,1],axlePort17)){
       if(!socket12(axle,gear,'keyed')||collision(axle,gear)||collision(axle,guide)||collision(axle,rack))continue;counters.shafts++;
       for(const off of [.012,-.012])for(const support of placePort17('3700',add(P,[0,0,off]),[0,0,1],roundPort17)){
        if(!socket12(axle,support,'round')||[guide,gear,axle,rack].some(q=>collision(support,q)))continue;
        counters.supports++;const model=[rack,guide,gear,axle,support],invalid=fixtureValid17(model);
        if(!invalid.length)return {model,counters,invalid,pitch:shape.teeth*.0005};
       }
      }
     }
    }
   }
  }
 }
 return {model:null,counters,profiles:['18942','18940','2790a','2791a'].map(id=>({id,ports:shWorld({type:'ld:'+id,x:0,y:0,z:0,r:0,c:'#777777'}),bounds:localBounds12(byId['ld:'+id])}))};
}
function scanRackLink17(a,b){
 const names=a.map(p=>byId[p.type]?.name||''),pins=steeringPins17(names),hubs=steeringHubs17(names),rods=steeringRods17(names),racks=names.map((n,i)=>/\b(?:gear rack|steering rack)\b/i.test(n)&&!/housing|holder|guide/i.test(n)?i:-1).filter(i=>i>=0);
 if(!racks.length||!hubs.length||rods.length<2)return [];
 const zmax=Math.max(...b.wheels.map(w=>w.local[2])),zmin=Math.min(...b.wheels.map(w=>w.local[2])),front=b.wheels.map((w,i)=>({w,i})).filter(({w,i})=>!w.legacy&&!w.disabled15&&(zmax-zmin<.002||w.local[2]>zmax-(zmax-zmin)*.25)&&b.groups.some(g=>g.wheels.length===1&&g.wheels[0]===i)).sort((x,y)=>x.w.local[0]-y.w.local[0]);
 if(front.length!==2)return [];
 const sides=front.map(({w,i})=>{
  const out=[];
  for(const hub of hubs.filter(j=>w.supports.includes(j))){

   for(const rod of rods.filter(j=>j!==hub))for(const p of pivotCandidates17(a,hub,new Set([rod,...racks]),pins,hubs))for(const tip of steeringTip17(a,hub,rod,pins)){
    if(tip.tipPin>=0&&p.parts.includes(tip.tipPin))continue;
    out.push({hub,wheel:i,rod,pivot:p.pivot,tip:tip.tip,tipPin:tip.tipPin,parts:[hub,w.shaft,...p.parts,...tip.parts]});
   }
  }

  return out;
 });
 const found=[];
 for(const rack of racks){
  const t=byId[a[rack].type],center=worldPartCenter17(a[rack]);if(!center)continue;
  const spans=localBounds12(t).span,worldSpans=[0,1,2].map(k=>spans.reduce((sum,v,j)=>sum+Math.abs(orientationVector(a[rack],[0,1,2].map(q=>q===j?1:0))[k])*v,0));
  if(worldSpans[0]<.016||worldSpans[0]<worldSpans[2])continue;
  // A holder is necessary; a geometrical sliding/clearance envelope is still an estimate.
  const guides=a.map((p,i)=>i!==rack&&rackGuide17(a[rack],p)?i:-1).filter(i=>i>=0);
  if(!guides.length)continue;
  for(const g of b.mesh17.gears){
   if(Math.abs(g.axis[2])<.999||Math.abs(g.center[0]-center[0])>worldSpans[0]/2-.003)continue;
   const toothUp=orientationVector(a[rack],[0,1,0]);if(Math.abs(toothUp[1])<.999||Math.sign(g.center[1]-center[1])!==Math.sign(toothUp[1]))continue;
   const line=[center[0],center[1]+Math.sign(toothUp[1])*(worldSpans[1]/2-.001),center[2]];
   const p=systems17.rackMatch({rack,pinion:g.id,axis:g.axis,center:g.center,pitchLine:line,teeth:g.teeth});if(!p)continue;
   const ends=sides.map(list=>list.flatMap(s=>jointCandidates17(a,s.rod,rack,pins).filter(q=>!q.parts.some(id=>s.parts.includes(id)&&id!==s.rod)).map(q=>({...s,end:q.point,parts:[...s.parts,...q.parts]}))));
   for(const l of ends[0])for(const r of ends[1]){
    const rig=rackLink17.validate({left:l,right:r,rack,pinion:g.id,shaft:g.shaft,axis:p.axis,center:p.center,radius:p.r,sign:p.sign,maxTravel:Math.min(.009,worldSpans[0]/2-Math.abs(g.center[0]-center[0])-.002),parts:[rack,g.id,g.shaft,...g.supports,...guides,...l.parts,...r.parts]});
    if(rig&&rackLink17.solve(rig,0)){const travel=rackTravelLimits17(rig);if(travel)found.push({...rig,travel});}
   }
  }
 }
 return found;
}
function rackRigPoint17(c,b,f,p){
 const rig=b.rackRig17,q=b.rackPose17;if(!b.config17?.rack||!q||!rackLink17.active(rig,c.structure?.active,b.wheels))return null;
 if(f.part10===rig.rack)return add(p,[q.travel,0,0]);
 if(f.part10===rig.pinion||f.part10===rig.shaft)return transmission17.rotate(p,sub(rig.center,b.origin),rig.axis,q.travel/(rig.radius*rig.sign));
 for(const [side,pose] of [[rig.left,q.left],[rig.right,q.right]]){
  if(f.part10===side.hub||f.part10===side.tipPin)return transmission17.rotate(p,sub(side.pivot,b.origin),[0,1,0],pose.angle);
  if(f.part10===side.rod)return add(transmission17.rotate(p,sub(side.end,b.origin),[0,1,0],pose.rodAngle),[q.travel,0,0]);
 }
 return null;
}
function activeSteeringSide17(b,i){
 const rig=b.config17?.rack?b.rackRig17:b.config17?.linkSteer?b.link17:null;
 return rig?[rig.left,rig.right].find(s=>s.wheel===i):null;
}


async function registerOriginalParts17(ids){
 await window.libraryReady16;
 for(const id of ids){const item=LD.catalog.find(p=>p.id===id);if(!item)throw Error('LDraw-Teil fehlt: '+id);const t=await ldMesh(item);if(!t.faces.length)throw Error('Leere LDraw-Geometrie '+id);ldRegister(t);}
}
function placeCenter17(id,center,axisWanted=null,portFilter=null){
 const out=[];
 for(let tilt=0;tilt<6;tilt++)for(let r=0;r<4;r++){
  const p={type:'ld:'+id,x:0,y:0,z:0,r,tilt,c:'#7f8b97'};
  if(axisWanted&&!shWorld(p).some(q=>(!portFilter||portFilter(q))&&Math.abs(dot(q.axis,axisWanted))>.999))continue;
  const c=worldPartCenter17(p);if(!c)continue;
  const d=sub(center,c);out.push({...p,x:d[0]/S09[0],y:d[1]/S09[1],z:d[2]/S09[2]});
 }
 return out;
}
function placePort17(id,position,axis,filter){
 const out=[];
 for(let tilt=0;tilt<6;tilt++)for(let r=0;r<4;r++){
  const p={type:'ld:'+id,x:0,y:0,z:0,r,tilt,c:'#8797a6'};
  for(const q of shWorld(p).filter(filter)){
   if(Math.abs(dot(q.axis,axis))<.999)continue;
   const d=sub(position,q.p.map((v,k)=>v*S09[k]));
   out.push({...p,x:d[0]/S09[0],y:d[1]/S09[1],z:d[2]/S09[2]});
  }
 }
 return out;
}
const roundPort17=q=>q.gender==='F'&&q.type==='SNAP_CYL'&&q.sections.some(s=>s[0]==='R'&&Math.abs(s[1]-6)<.2&&s[2]>=8);
const axlePort17=q=>q.gender==='M'&&q.type==='SNAP_CYL'&&q.sections.some(s=>s[0]==='A'&&s[1]===6);
const pinPort17=q=>q.gender==='M'&&q.type==='SNAP_CYL'&&q.sections.some(s=>s[0]==='R'&&s[1]===6&&s[2]>=8);
const point17=q=>(q.p??q.point).map((v,k)=>v*S09[k]);
function fixtureValid17(a){return a.map((p,i)=>valid(p,a.slice(0,i))?-1:i).filter(i=>i>=0);}
async function loadDiffBench17(){
 const {model,analysis}=await loadOriginalStarter17();
 await registerOriginalParts17(['65414c01','3705','3706','3704']);
 const rear=analysis.wheelDetails.filter(w=>Math.abs(w.center[2]-analysis.wheelDetails[0].center[2])<.001).sort((a,b)=>a.center[0]-b.center[0]);
 if(rear.length!==2)throw Error('Starter-Hinterachse fehlt');
 const lift=2,center=mul(add(rear[0].center,rear[1].center),.5);center[1]+=lift*S09[1];
 const halves=rear.map((w,i)=>{
  const side=i?1:-1,rim={...model[w.hub],y:model[w.hub].y+lift},tire={...model[w.tire],y:model[w.tire].y+lift};
  const bearing={...model[w.supports[i]],x:model[w.supports[i]].x+side,y:model[w.supports[i]].y+lift};
  return {side,rim,tire,bearing,wheel:wheelInfo12(tire).center};
 });
 const counters={cases:0,shafts:0,pairs:0,recognized:0,collision:0};
 for(const body of placeCenter17('65414c01',center,[1,0,0],q=>q.gender==='F'&&q.sections.some(s=>s[0]==='A'))){
  counters.cases++;
  const sides=halves.map(h=>{
   const out=[];
   for(const id of ['3705','3706','3704'])for(let n=0;n<=48;n++){
    const x=h.wheel[0]-h.side*n*.0005;
    const axle={type:'ld:'+id,x:(x-localBounds12(byId['ld:'+id]).center[0])/S09[0],y:(center[1]-.0024)/S09[1],z:(center[2]-.004)/S09[2],r:0,c:'#333840'};
    if(!socket12(axle,h.rim,'keyed')||!socket12(axle,h.bearing,'round')||!socket12(axle,body,'keyed'))continue;
    counters.shafts++;
    if([h.rim,h.tire,h.bearing,body].some(p=>collision(axle,p)))continue;
    out.push(axle);
   }
   return out;
  });
  for(const l of sides[0])for(const r of sides[1]){
   if(collision(l,r))continue;counters.pairs++;
   const a=[body,halves[0].bearing,halves[1].bearing,l,r,halves[0].rim,halves[0].tire,halves[1].rim,halves[1].tire];
   const invalid=fixtureValid17(a);if(invalid.length){counters.collision++;continue;}
   const m=assembly12(a);if(m.wheels.length!==2||m.wheels.some(w=>w.blocked||w.fixed))continue;
   const b={wheels:m.wheels.map(w=>({...w,local:w.center.slice()})),groups:m.wheels.map((w,i)=>({wheels:[i],parts:[w.shaft],J:1e-6})),localCG:[0,0,0],origin:[0,0,0]};
   const found=scanDifferentials17(a,b);
   if(found.length===1){counters.recognized++;return {model:a,differential:found[0],wheels:m.wheels,invalid,issues:m.issues,counters};}
  }
 }
 return {model:null,counters};
}
async function loadShockBench17(){
 await registerOriginalParts17(['15459','73129','3673','3700','3705','3482','3483']);
 const axis=[1,0,0],arm={type:'ld:15459',x:15,y:7,z:12,r:0,c:'#9ca3af'};
 const ports=shWorld(arm).filter(q=>roundPort17(q)&&Math.abs(q.axis[0])>.999).sort((a,b)=>point17(a)[2]-point17(b)[2]);
 if(ports.length<3)return {model:null,reason:'Schwingarm-Anschlüsse'};
 const P=point17(ports[0]),L=point17(ports[1]),W=point17(ports.at(-1)),X=[.008,0,0],counters={shocks:0,joints:0,wheels:0,rigs:0};
 const shockChoices=placePort17('73129',add(L,X),axis,roundPort17).filter(p=>{
  const q=shWorld(p).filter(roundPort17).map(point17).sort((a,b)=>a[1]-b[1]);
  return q.length===2&&Math.hypot(...sub(q[0],add(L,X)))<.0001&&q[1][1]-q[0][1]>.03;
 });
 const bearings=placePort17('3700',sub(P,X),axis,roundPort17);
 const pinBetween=(a,b,p,q)=>placePort17('3673',mul(add(p,q),.5),axis,pinPort17).find(v=>socket12(v,a,'round')&&socket12(v,b,'round')&&!collision(v,a)&&!collision(v,b));
 const axle=placePort17('3705',add(W,[.012,0,0]),axis,axlePort17).find(v=>socket12(v,arm,'round'));
 if(!axle)return {model:null,reason:'Radachse',counters};
 const rim=placeCenter17('3482',add(W,[.023,0,0]),axis,q=>q.gender==='F'&&q.sections.some(s=>s[0]==='A')).find(p=>socket12(axle,p,'keyed')&&!collision(p,arm));
 if(!rim)return {model:null,reason:'Felge',counters};
 const tire=placeCenter17('3483',wheelInfo12(rim).center).find(p=>tyreFit12(rim,p));
 if(!tire)return {model:null,reason:'Reifen',counters};
 for(const shock of shockChoices){
  counters.shocks++;
  const upper=shWorld(shock).filter(roundPort17).map(point17).sort((a,b)=>b[1]-a[1])[0];
  const lowPin=pinBetween(arm,shock,L,add(L,X));if(!lowPin)continue;
  for(const bearing of bearings){
   const pivotPin=pinBetween(arm,bearing,P,sub(P,X));if(!pivotPin)continue;
   for(const mount of placePort17('3700',add(upper,X),axis,roundPort17)){
    const upPin=pinBetween(shock,mount,upper,add(upper,X));if(!upPin)continue;counters.joints++;
    const a=[arm,shock,bearing,mount,pivotPin,lowPin,upPin,axle,rim,tire];
    const invalid=fixtureValid17(a);if(invalid.length)continue;
    const m=assembly12(a);if(m.wheels.length!==1||m.wheels[0].blocked)continue;counters.wheels++;
    const b={config17:{wire:false},wheels:m.wheels.map(w=>({...w,local:w.center.slice()})),groups:[{wheels:[0]}],mesh17:{gears:[]}};
    scanSystems17({structure:{a}},b);const s=b.shocks17.get(0);if(!s)continue;
    const prof=systems17.springProfile(s,m.wheels[0].center,suspension17.profiles.medium);
    const pose=systems17.swing(s,.002,m.wheels[0].center);if(!prof||!pose||pose.length>=s.length)continue;
    counters.rigs++;return {model:a,shock:s,profile:prof,pose,wheel:m.wheels[0],invalid,issues:m.issues,counters};
   }
  }
 }
 return {model:null,counters};
}


function fitPin17(id,first,second,axis,pointA,pointB,kindA='round',kindB='round'){
 const mid=mul(add(pointA,pointB),.5),filter=q=>q.gender==='M'&&q.type==='SNAP_CYL',seen=new Set();
 const targets=[[first,pointA,kindA],[second,pointB,kindB]];
 for(const partId of [id,...(id==='43093'?['3749']:[])]){
  for(const base of placePort17(partId,mid,axis,filter)){
   const offsets=new Set([0]);
   for(const p of shWorld(base).filter(filter))for(const [body,point,kind] of targets){
    for(const q of shWorld(body)){
     if(q.gender!=='F'||q.type!=='SNAP_CYL'||Math.abs(dot(q.axis,axis))<.999)continue;
     if(Math.hypot(...sub(point17(q),point))>.001)continue;
     const sg=dot(p.axis,q.axis)>0?1:-1,d=dot(sub(shPhysical(q.p),shPhysical(p.p)),p.axis);
     for(const a of shSections(p))for(const b of shSections(q)){
      if(kind==='keyed'&&(a.k!=='A'||b.k!=='A'))continue;
      if(kind==='round'&&b.k!=='R')continue;
      if(Math.abs(a.r-b.r)>.35)continue;
      for(const u of [a.a,a.b,(a.a+a.b)/2])for(const v of [b.a,b.b,(b.a+b.b)/2])
       offsets.add((d+sg*v-u)*dot(p.axis,axis)*.0004);
     }
    }
   }
   for(const d of offsets){
    const shift=mul(axis,d),p={...base,x:base.x+shift[0]/S09[0],y:base.y+shift[1]/S09[1],z:base.z+shift[2]/S09[2]};
    const key=[p.type,p.r,p.tilt,p.x.toFixed(7),p.y.toFixed(7),p.z.toFixed(7)].join('|');
    if(seen.has(key))continue;seen.add(key);
    if(socket12(p,first,kindA)&&socket12(p,second,kindB)&&!collision(p,first)&&!collision(p,second))return p;
   }
  }
 }
 return null;
}
function directPivotMount17(hub){
 const pivots=shWorld(hub).filter(q=>q.gender==='M'&&q.type==='SNAP_CYL'&&Math.abs(q.axis[1])>.999&&q.sections.some(s=>s[0]==='R'&&Math.abs(s[1]-6)<.2));
 // Derive exact seating offsets from the original profile section boundaries.
 // Half-millimetre stepping misses the 0.4 mm LDraw section increments.
 const candidates=[];
 for(const q of pivots){
  const p=point17(q);
  for(const id of ['32316','3700']){
   for(const base of placePort17(id,p,[0,1,0],roundPort17)){
    for(const f of shWorld(base).filter(roundPort17)){
     if(Math.hypot((f.p[0]-q.p[0])*S09[0],(f.p[2]-q.p[2])*S09[2])>1e-6)continue;
     const sg=dot(q.axis,f.axis)>0?1:-1;
     const offsets=new Set([0]);
     for(const m of shSections(q))for(const n of shSections(f))
      for(const u of [m.a,m.b,(m.a+m.b)/2])for(const v of [n.a,n.b,(n.a+n.b)/2])
       offsets.add(u-sg*v);
     for(const d of offsets){
      const target=add(p,mul(q.axis,d*.0004)),dy=(target[1]-point17(f)[1])/S09[1];
      const mount={...base,y:base.y+dy};
      if(verticalDirect17([hub,mount],0,1).length)candidates.push(mount);
     }
    }
   }
  }
 }
 for(const mount of candidates)if(!collision(hub,mount))return mount;
 return null;
}
async function loadSteeringBench17(){
 await registerOriginalParts17(['4261','32316','3700','32524','43093','3749','3705','3482','3483']);
 const base={type:'ld:4261',x:10,y:6,z:10,r:0,c:'#868e98'};
 // Find the installed orientation using the original connector profiles,
 // rather than assuming the catalogue's default orientation is upright.
 const orientations=[];
 for(let tilt=0;tilt<6;tilt++)for(let r=0;r<4;r++){
  const h={...base,tilt,r},ports=shWorld(h);
  if(ports.some(q=>roundPort17(q)&&Math.abs(q.axis[0])>.999)&&
     ports.some(q=>q.gender==='F'&&Math.abs(q.axis[1])>.999&&q.sections.some(s=>s[0]==='A'))&&
     ports.some(q=>q.gender==='M'&&Math.abs(q.axis[1])>.999&&q.sections.some(s=>s[0]==='R'&&Math.abs(s[1]-6)<.2)))orientations.push(h);
 }
 const h0=orientations.find(h=>directPivotMount17(h));
 if(!h0)return {model:null,reason:'Integrierter Drehzapfen',ports:shWorld(base),orientationCandidates:orientations.length};
 const h1={...h0,x:h0.x+6};
 const hubs=[h0,h1],axis=[1,0,0],vertical=[0,1,0],parts=[...hubs],counters={mount:0,axle:0,wheel:0,rod:0,pins:0,rig:0};
 for(const h of hubs){
  const m=directPivotMount17(h);if(!m)return {model:null,reason:'Integrierter Drehzapfen',counters};
  counters.mount++;parts.push(m);
 }
 // Two independent wheel shafts mounted on the genuine steering arms.
 for(const [i,h] of hubs.entries()){
  const side=i?1:-1,socket=shWorld(h).find(q=>roundPort17(q)&&Math.abs(q.axis[0])>.999);if(!socket)return {model:null,reason:'Radlager',counters};
  const W=point17(socket);
  const axles=placePort17('3705',add(W,[side*.012,0,0]),axis,axlePort17);
  let wheelSet=null;
  for(const axle of axles.filter(v=>socket12(v,h,'round'))){
   counters.axle++;
   const rim=placeCenter17('3482',add(W,[side*.023,0,0]),axis,q=>q.gender==='F'&&q.sections.some(s=>s[0]==='A')).find(p=>socket12(axle,p,'keyed')&&!collision(p,h));
   if(!rim)continue;
   const tire=placeCenter17('3483',wheelInfo12(rim).center).find(p=>tyreFit12(rim,p));if(!tire)continue;
   if([axle,rim,tire].some(p=>parts.some(q=>collision(p,q))))continue;
   wheelSet=[axle,rim,tire];break;
  }
  if(!wheelSet)return {model:null,reason:'Radmontage',counters};
  counters.wheel++;parts.push(...wheelSet);
 }
 const tips=hubs.map(h=>shWorld(h).find(q=>q.gender==='F'&&Math.abs(q.axis[1])>.999&&q.sections.some(s=>s[0]==='A'))).map(point17);
 for(let dy=-.016;dy<=.016001;dy+=.0005){
  const target=add(tips[0],[0,dy,0]);
  for(const rod of placePort17('32524',target,vertical,roundPort17)){
   if(parts.some(p=>collision(p,rod)))continue;
   const ends=shWorld(rod).filter(roundPort17).map(point17);
   const other=ends.find(p=>Math.hypot(p[0]-tips[1][0],p[2]-tips[1][2])<.0002);
   if(!other)continue;counters.rod++;
   const pin0=fitPin17('43093',h0,rod,vertical,tips[0],target,'keyed','round'),pin1=fitPin17('43093',h1,rod,vertical,tips[1],other,'keyed','round');
   if(!pin0||!pin1)continue;counters.pins++;
   const a=[...parts,rod,pin0,pin1],invalid=fixtureValid17(a);if(invalid.length)continue;
   const m=assembly12(a);if(m.wheels.length!==2||m.wheels.some(w=>w.blocked||w.fixed))continue;
   const b={wheels:m.wheels.map(w=>({...w,local:w.center.slice()})),groups:m.wheels.map((w,i)=>({wheels:[i]}))};
   const links=scanSteering17(a,b);
   if(links.length!==1)continue;
   const q=steering17.solve(links[0],.2);if(!q)continue;
   counters.rig++;return {model:a,link:links[0],pose:q,wheels:m.wheels,invalid,issues:m.issues,counters};
  }
 }
 return {model:null,counters};
}


async function loadMotorBench17(){
 await registerOriginalParts17(['58120','3705','3700','3035','3673']);
 const motor={type:'ld:58120',x:10,y:6,z:10,r:0,c:'#767e89'},ports=shWorld(motor),output=ports.find(q=>q.gender==='F'&&q.type==='SNAP_CYL'&&q.sections.some(s=>s[0]==='A'));
 if(!output)return {model:null,reason:'Original-Motorausgang'};
 const axis=norm(output.axis),P=point17(output),counters={axles:0,mount:0,rig:0};
 for(let d=-.024;d<=.024001;d+=.0005){
  const center=add(P,mul(axis,d));
  for(const axle of placePort17('3705',center,axis,axlePort17)){
   if(!socket12(axle,motor,'keyed')||collision(axle,motor))continue;counters.axles++;
   for(const port of ports.filter(q=>q.gender==='F'&&q.type==='SNAP_CYL'&&q.sections.some(s=>s[0]==='S'&&s[1]===6))){
    const p=point17(port),filter=q=>q.gender==='M'&&q.type==='SNAP_CYL'&&q.sections.some(s=>s[0]==='R'&&s[1]===6&&s[2]===4);
    for(const mount of placePort17('3035',p,[0,1,0],filter)){
     if(!connection(motor,mount)||collision(motor,mount)||collision(axle,mount))continue;counters.mount++;
     const a=[motor,axle,mount],m=scanMotorMount17(a),invalid=fixtureValid17(a);
     if(m.length===1&&m[0].shaft===1&&!invalid.length){counters.rig++;return {model:a,mount:m[0],invalid,counters};}
    }
   }
  }
 }
 return {model:null,counters};
}


function ringGeometry17(p,axis){
 const center=worldPartCenter17(p),t=byId[p.type];if(!center||!t)return null;
 const span=localBounds12(t).span,k=[0,1,2].map(j=>Math.abs(dot(orientationVector(p,[0,1,2].map(i=>i===j?1:0)),axis)));
 const i=k.indexOf(Math.max(...k));if(k[i]<.999)return null;
 return {center,axis,width:span[i]};
}
async function loadDogJoinerBench17(){
 await registerOriginalParts17(['18947','18948','3705','18946','35185','81346','4019','32270','3707','3700','4159','6641','51149']);
 const C=[.16,.09,.16],U=[1,0,0],counters={sleeves:0,ringSeat:0,axles:0,looseGears:0,left:0,right:0,cross:0};let diagnostic=null;
 for(const sleeve of placeCenter17('18948',C,U,q=>q.group==='drivingRing2')){
  counters.sleeves++;
  for(const ring of placeCenter17('18947',C,U,q=>q.group==='drivingRing2')){
   if(!connection(sleeve,ring)||collision(sleeve,ring))continue;counters.ringSeat++;
   const sides=[-1,1].map(sign=>{
    const candidates=[];
    for(const offset of [.020,.021,.022,.023,.024])for(const axle of placeCenter17('3705',add(C,[sign*offset,0,0]),U,axlePort17)){
     if(!socket12(axle,sleeve,'keyed')||collision(axle,sleeve)||collision(axle,ring))continue;counters.axles++;
     for(const distance of [.016,.0164,.017,.018,.019,.020])for(const id of (sign<0?['18946']:['35185','81346'])){
     const target=add(C,[sign*distance,0,0]);
     for(const gear of placeCenter17(id,target,U,q=>q.gender==='F'&&q.sections.some(v=>v[0]==='R'&&v[1]===6))){
      if(!socket12(axle,gear,'round')||socket12(axle,gear,'keyed')||[sleeve,ring,axle].some(p=>collision(gear,p)))continue;counters.looseGears++;
      candidates.push({axle,gear});
     }}
    }
    counters[sign<0?'left':'right']+=candidates.length;return candidates;
   });
   for(const l of sides[0])for(const r of sides[1]){
    counters.cross++;const model=[sleeve,ring,l.axle,l.gear,r.axle,r.gear],invalid=fixtureValid17(model);if(!invalid.length)return {model,invalid,counters};
    if(!diagnostic){const pairs=[];for(let i=0;i<model.length;i++)for(let j=i+1;j<model.length;j++)if(collision(model[i],model[j]))pairs.push([i,j]);diagnostic={invalid,pairs,model};}
   }
  }
 }
 return {model:null,counters,diagnostic};
}
async function loadDogboxBench17(){
 const b=await loadDogJoinerBench17();if(!b.model)return b;
 const a=b.model,C=worldPartCenter17(a[1]),U=[1,0,0],D=add(C,[0,0,.016]);
 await registerOriginalParts17(['3482','3483','3707','3706','3700']);
 for(const [i,sign] of [[2,-1],[4,1]]){
  const axle=placeCenter17('3706',add(C,[sign*.028,0,0]),U,axlePort17).find(v=>socket12(v,a[0],'keyed')&&a.filter((p,j)=>j!==i).every(p=>!collision(v,p)));
  if(!axle)return {model:null,reason:'output shaft'};a[i]=axle;
 }
 const input=placeCenter17('3707',D,U,axlePort17).find(v=>a.every(p=>!collision(v,p)));if(!input)return {model:null,reason:'input shaft'};
 const gears=[['4019',3],['32270',5]].map(([id,k])=>placeCenter17(id,add(worldPartCenter17(a[k]),[0,0,.016]),U,p=>p.gender==='F'&&p.sections.some(v=>v[0]==='A')).find(g=>socket12(input,g,'keyed')&&a.every(p=>!collision(g,p))));
 if(gears.some(v=>!v))return {model:null,reason:'input gears'};
 const m=[...a,input,...gears],bearing=placePort17('3700',add(D,[-.027,0,0]),U,roundPort17).find(v=>socket12(input,v,'round')&&m.every(p=>!collision(v,p)));
 if(!bearing)return {model:null,reason:'input bearing'};m.push(bearing);
 for(const off of [.041,.042,.043,.044,.045,.046]){
  const W=add(C,[-off,0,0]),rim=placeCenter17('3482',W,U,q=>q.gender==='F'&&q.sections.some(s=>s[0]==='A')).find(g=>socket12(a[2],g,'keyed')&&m.every(p=>!collision(g,p)));if(!rim)continue;
  const tire=placeCenter17('3483',wheelInfo12(rim).center).find(g=>tyreFit12(rim,g)&&m.every(p=>!collision(g,p)));if(!tire)continue;
  const sup=placePort17('3700',add(C,[-.032,0,0]),U,roundPort17).find(v=>socket12(a[2],v,'round')&&[...m,rim,tire].every(p=>!collision(v,p)));if(!sup)continue;
  const f={type:'ld:4159',x:19.5,y:7.333333333333335,z:17.235,r:1,tilt:0,c:'#777777'},model=[...m,rim,tire,sup,f],invalid=fixtureValid17(model);
  if(invalid.length)continue;
  const mesh=scanMesh17(model),assembly=assembly12(model),body={config17:{input:6,group:0},wheels:assembly.wheels.map(w=>({...w,local:w.center.slice()})),groups:[{wheels:[0]}],mesh17:mesh},rigs=scanDogbox17(model,body);
  if(rigs.length!==1)continue;const rig=rigs[0];
  const low=dogbox17.engagement(rig,{gear:'dogLow'}),neutral=dogbox17.engagement(rig,{gear:'dogLow',target:'dogHigh',elapsed:.16}),high=dogbox17.engagement(rig,{gear:'dogHigh'}),active=model.map(()=>true);active[rig.fork]=false;
  return {model,rig,invalid,low,neutral,high,disconnected:!dogbox17.active(rig,active)};
 }
 return {model:null,reason:'complete original assembly'};
}
function scanDogbox17(a,b){
 const cfg=b.config17,g=b.groups[cfg.group],w=g&&b.wheels[g.wheels[0]],output=w?.shaft,input=cfg.input;
 if(!w||w.fixed||w.legacy||w.disabled15||!Number.isInteger(output)||!a[input]||input===output||!a[output])return [];
 if(b.groups.some((g,i)=>i!==cfg.group&&g.wheels.some(j=>b.wheels[j].shaft===input)))return [];
 const kinds=a.map(p=>dogbox17.identify(byId[p.type]?.name)),fixed=b.mesh17.gears.filter(g=>g.shaft===input);
 const shaftPorts=shaftPort12(a[output]);if(!shaftPorts.length||fixed.length<2)return [];
 const axis=norm(shaftPorts[0].axis),result=[];
 // A physical ridged joiner may connect two short output axles, rather than one axle passing through its solid middle.
 for(let sleeve=0;sleeve<a.length;sleeve++)if(kinds[sleeve]==='sleeve'&&socket12(a[output],a[sleeve],'keyed')){
  const s=ringGeometry17(a[sleeve],axis);if(!s||collision(a[output],a[sleeve]))continue;
  const shafts=[output];
  for(let j=0;j<a.length;j++){
   if(j===output||j===input||!/^Technic Axle\s+\d+\b/i.test(byId[a[j].type]?.name||'')||!socket12(a[j],a[sleeve],'keyed')||collision(a[j],a[sleeve])||collision(a[j],a[output]))continue;
   if(b.groups.some((g,k)=>k!==cfg.group&&g.wheels.some(i=>b.wheels[i].shaft===j)))continue;
   const C=worldPartCenter17(a[j]),D=worldPartCenter17(a[output]);
   if(!C||!D||dot(sub(C,s.center),axis)*dot(sub(D,s.center),axis)>=0)continue;
   if(Math.hypot(...sub(sub(C,s.center),mul(axis,dot(sub(C,s.center),axis))))>.0004)continue;
   shafts.push(j);
  }
  if(shafts.length>2)continue;
  const loose=[];
  for(let i=0;i<a.length;i++){
   const q=gearGeometry17(a[i],true);if(!q)continue;
   const fits=shafts.filter(j=>socket12(a[j],a[i],'round')&&!socket12(a[j],a[i],'keyed')&&!collision(a[j],a[i]));
   const other=a.some((p,j)=>!shafts.includes(j)&&j!==i&&/^Technic Axle\s+\d+\b/i.test(byId[p.type]?.name||'')&&socket12(p,a[i],'round'));
   if(fits.length===1&&!other)loose.push({...q,id:i,shaft:output,actualShaft:fits[0]});
  }
  if(loose.length!==2)continue;
  const pairs=loose.map(driven=>({driven,drivers:fixed.filter(driver=>mesh17.mesh(driver,driven))}));
  if(pairs.some(p=>p.drivers.length!==1))continue;
  const matched=pairs.map(p=>({driver:p.drivers[0],driven:p.driven}));
  for(let ring=0;ring<a.length;ring++)if(kinds[ring]==='ring'){
   const r=ringGeometry17(a[ring],axis);if(!r||!connection(a[ring],a[sleeve])||collision(a[ring],a[sleeve]))continue;
   for(let fork=0;fork<a.length;fork++)if(kinds[fork]==='fork'&&connection(a[fork],a[ring])&&!collision(a[fork],a[ring])){
    const supports=matched.flatMap(p=>p.driver.supports||[]),rig=dogbox17.validate({input,output,ring:{...r,id:ring},sleeve:{...s,id:sleeve},pairs:matched,fork,parts:[input,...shafts,ring,sleeve,fork,...matched.flatMap(p=>[p.driver.id,p.driven.id]),...supports,...w.supports]});
    if(rig)result.push({...rig,outputShafts:shafts});
   }
  }
 }
 return result;
}
function dogPoint17(c,b,f,p){
 const rig=b.dogbox17;if(b.config17?.mode!=='dog'||!dogbox17.active(rig,c.structure?.active))return null;
 const e=dogbox17.engagement(rig,b.shift17),phase=b.dogPhase17||{input:0,loose:[0,0]},angle=b.angle[b.config17.group]||0;
 const rotate=(q,a,offset=0)=>{const axis=q.axis.map(x=>x*Math.sign(q.axis[0]));return add(transmission17.rotate(p,sub(q.center,b.origin),axis,a),mul(rig.ring.axis,offset));};
 if(f.part10===rig.ring.id)return rotate(rig.ring,angle,e.offset);
 if(f.part10===rig.sleeve.id||rig.outputShafts?.includes(f.part10))return rotate(rig.sleeve,angle);
 for(const [i,g] of [rig.low,rig.high].entries()){
  if(f.part10===g.driver.id||f.part10===rig.input)return rotate(g.driver,phase.input);
  if(f.part10===g.driven.id)return rotate(g.driven,phase.loose[i]);
 }
 return null;
}
function finishDog17(b,h){
 const rig=b.dogbox17,phase=b.dogPhase17;if(!phase||!rig||b.config17.mode!=='dog')return;
 const e=dogbox17.engagement(rig,b.shift17),out=b.omega[b.config17.group]||0;
 const input=e.stage?-e.ratio*out:phase.omega*Math.exp(-h*4);
 phase.omega=input;phase.input+=input*h;
 for(const [i,g] of [rig.low,rig.high].entries())phase.loose[i]+=-input/g.ratio*h;
}

function config17(c){
 const b=c.spatial14;if(!b)return;
 const player=c===racers[0];b.config17={motor:player?$('motor17').value:'off',gear:$('gear17').value,mode:$('driveMode17').value,group:Number($('group17').value),ack:player&&$('ack17').checked,linkSteer:player&&$('linkSteer17').checked,requireMount:player&&$('requireMount17').checked,wire:player&&$('wire17').checked,wireBattery:Number($('wireBattery17').value),wireMotor:Number($('wireMotor17').value),wireCable:Number($('wireCable17').value),wireReverse:$('wireReverse17').checked,cell:$('cell17').value,shock:player&&$('shock17').checked,rack:player&&$('rack17').checked,input:Number($('input17').value)};
 if(player){b.mesh17=scanMesh17(c.structure?.a||blocks);b.route17=routeMesh17(b);b.mounts17=scanMotorMount17(c.structure?.a||blocks);b.differentials17=scanDifferentials17(c.structure?.a||blocks,b);const links=scanSteering17(c.structure?.a||blocks,b);b.link17=links.length===1?links[0]:null;b.linkCount17=links.length;b.linkPose17=b.link17?steering17.solve(b.link17,0):null;scanSystems17(c,b);const racks=scanRackLink17(c.structure?.a||blocks,b);b.rackRig17=racks.length===1?racks[0]:null;b.rackRigCount17=racks.length;b.rackPose17=b.rackRig17?rackLink17.solve(b.rackRig17,0):null;const dogs=scanDogbox17(c.structure?.a||blocks,b);b.dogbox17=dogs.length===1?dogs[0]:null;b.dogCount17=dogs.length;b.dogPhase17={input:0,loose:[0,0],omega:0};}
 b.power17={remaining:systems17.cells[b.config17.cell].capacityWh*3600,joules:0,current:0,torque:0,power:0};b.angles17=b.wheels.map(()=>0);configureSuspension17(c,b);b.shift17=transmission17.init(b.config17.mode==='dog'?(transmission17.dogGears.includes(b.config17.gear)?b.config17.gear:'neutral'):(transmission17.dogGears.includes(b.config17.gear)?'neutral':b.config17.gear));configureGearVisual17(c,b);
}
function refresh17(){
 const b=racers[0]?.spatial14,select=$('group17'),prev=select.value;select.replaceChildren();
 for(const [i,g] of (b?.groups||[]).entries()){const e=document.createElement('option');e.value=i;e.textContent='Drehgruppe '+(i+1)+' · '+g.wheels.length+' Rad/Räder';select.append(e);}
 if([...select.options].some(o=>o.value===prev))select.value=prev;
 const input=$('input17'),oldInput=input.value;input.replaceChildren();const blank=document.createElement('option');blank.value='-1';blank.textContent='Eingangswelle auswählen';input.append(blank);const scan=scanMesh17(blocks);for(const id of [...new Set(scan.gears.map(g=>g.shaft))]){const e=document.createElement('option');e.value=id;e.textContent='Welle #'+(id+1);input.append(e);}if([...input.options].some(o=>o.value===oldInput))input.value=oldInput;
 refreshElectric17(blocks);const key=transmission17.modelKey(blocks);if(b&&key!==currentModelKey17){currentModelKey17=key;applyModelSettings17(transmission17.load(readSettings17(),key)||transmission17.settings());}
 for(const c of racers)config17(c);
 const parts=diagnose17(blocks),roles={motor:'Motor',gear:'Zahnrad',differential:'Differenzial',steering:'Lenkung',suspension:'Federung',battery:'Stromversorgung'};
 $('diag17').textContent=parts.length?parts.map(p=>'#'+(p.i+1)+' '+roles[p.role]+': '+p.name).join(' · ')+' (nur Kandidaten)':'Keine Mechanikkandidaten anhand der Namen erkannt.';
}
const resetPrev17=resetRace;resetRace=function(){throttle17=0;resetPrev17();refresh17();updateRaceHUD();};
$('course').onchange=$('resetRace').onclick=$('mode13').onchange=$('stiffness15').onchange=$('slide15').onchange=$('grip13').onchange=resetRace;
for(const id of ['motor17','driveMode17','group17','ack17','input17','susp17','requireMount17','linkSteer17','wire17','cell17','shock17','rack17','wireBattery17','wireMotor17','wireCable17','wireReverse17'])$(id).onchange=()=>resetRace();
$('gear17').onchange=()=>requestShift17($('gear17').value);$('shiftDown17').onclick=()=>shiftBy17(-1);$('shiftUp17').onclick=()=>shiftBy17(1);$('neutral17').onclick=()=>requestShift17('neutral');$('save17').onclick=saveSettings17;$('load17').onclick=loadSettings17;
const oldBack17=$('raceBack').onclick;$('raceBack').onclick=()=>{throttle17=0;oldBack17();};
function powerStep17(c,b,h){
 const cfg=b.config17;if(!cfg||c!==racers[0])return;
 if(cfg.motor==='off')return;
 let indices=isDiff17(cfg)?drive17.rearGroups(b.wheels,b.groups):[cfg.group];
 if(cfg.mode==='diffGeom'&&!selectedDiff17(c,b))indices=[];let gear=cfg.gear,throttle=throttle17;
 if(cfg.mode==='dog'){const shift=transmission17.tick(b.shift17,h);b.shift17=shift.state;const e=dogbox17.engagement(b.dogbox17,b.shift17);if(!dogbox17.active(b.dogbox17,c.structure?.active)||!e.stage){indices=[];gear='direct';}else{gear=e.stage;throttle*=e.factor;}}
 else if(cfg.mode!=='mesh'){const shift=transmission17.tick(b.shift17,h);b.shift17=shift.state;gear=shift.gear||shift.state.gear;throttle*=shift.factor;if(gear==='neutral'){indices=[];gear='direct';}}
 if(transmission17.dogGears.includes(gear)){gear='direct';indices=[];}
 if(cfg.mode==='mesh'){if(!routeActive17(c,b.route17)){indices=[];gear='direct';}else gear=b.route17.stages;}
 if(isDiff17(cfg)&&(indices.length!==2||indices[0]===indices[1]))indices=[];
 indices=indices.filter(i=>b.groups[i]?.wheels.some(w=>!b.wheels[w].disabled15));
 if(isDiff17(cfg)&&indices.length!==2)indices=[];
 if(cfg.requireMount&&!selectedMount17(c,b,indices))indices=[];
 const p=b.power17,supply=systems17.battery(cfg.cell,p.remaining,p.current);if(cfg.wire){if(!electricalActive17(c,b,indices))indices=[];else{throttle*=b.electric17.polarity;supply.voltage=Math.max(0,supply.voltage-Math.abs(p.current)*b.electric17.resistance);}}if(!supply.voltage)indices=[];const step=drive17.advance({omega:b.omega,inertia:b.groups.map(g=>g.J),indices,throttle,profile:cfg.motor,gear,remaining:p.remaining,dt:h,supply});
 b.omega=step.omega;if(b.coupling17&&indices.includes(cfg.group))setCoupledSpeed17(b,b.omega[cfg.group]);b.power17={...step,joules:p.joules+step.joules};finishDog17(b,h);
}
function steeringStep17(b,h){
 if(b.config17?.rack){const r=b.rackRig17,c=racers[0];if(!rackLink17.active(r,c?.structure?.active,b.wheels)){b.angles17.fill(0);b.rackPose17=null;return;}const demand=clamp14(b.steer/.42,-1,1),target=demand*(demand<0?-(r.travel?.min??-r.maxTravel):(r.travel?.max??r.maxTravel)),old=b.rackPose17?.travel||0,next=old+clamp14(target-old,-.03*h,.03*h),q=rackLink17.solve(r,next);if(q){b.rackPose17=q;b.angles17.fill(0);b.angles17[r.left.wheel]=q.left.angle;b.angles17[r.right.wheel]=q.right.angle;}return;}
 if(b.config17?.linkSteer){const c=racers[0];if(!steering17.active(b.link17,c?.structure?.active,b.wheels)||(b.config17.rack&&!rackActive17(c,b))){b.angles17.fill(0);b.linkPose17=null;return;}const old=b.centerSteer17||0,next=old+clamp14(b.steer-old,-3*h,3*h),q=steering17.solve(b.link17,next);if(q){b.centerSteer17=next;b.linkPose17=q;b.angles17.fill(0);b.angles17[b.link17.left.wheel]=q.left;b.angles17[b.link17.right.wheel]=q.right;}return;}
 if(!b.config17?.ack)return;
 const old=b.centerSteer17||0;b.centerSteer17=old+clamp14(b.steer-old,-3*h,3*h);
 b.angles17=drive17.steerAngles(b.wheels,b.centerSteer17);
}
function wheelAngle17(b,i,fallback){return b.config17?.ack||b.config17?.linkSteer||b.config17?.rack?b.angles17[i]??0:fallback;}
const hudPrev17=updateRaceHUD;updateRaceHUD=function(){hudPrev17();const b=racers[0]?.spatial14,p=b?.power17,cfg=b?.config17;if(!p||!cfg){$('motorHud17').textContent='Nur 3D-Modus.';return;}$('dogHud17').textContent='Klauengetriebe-Kandidaten: '+(b.dogCount17||0)+(cfg.mode==='dog'?(b.dogbox17?' · 1: '+b.dogbox17.low.ratio.toFixed(2)+' / 2: '+b.dogbox17.high.ratio.toFixed(2):' · kein eindeutiger Aufbau, Antrieb gesperrt'):'');$('shiftHud17').textContent=cfg.mode==='mesh'?'Feste Zahnradübersetzung':('Gang: '+b.shift17?.gear+(b.shift17?.target?' → '+b.shift17.target+' (Zugkraftunterbrechung)':''));$('mountHud17').textContent='Motor-Anschlusskandidaten: '+(b.mounts17?.length||0)+(cfg.requireMount?' · '+(selectedMount17(racers[0],b,cfg.mode==='diff'?drive17.rearGroups(b.wheels,b.groups):[cfg.group])?'Eindeutiger Kandidat (Ausgang nicht vermessen)':'Antrieb gesperrt'):' · Virtueller Motor zulässig');$('linkHud17').textContent='Lenkgestänge-Kandidaten: '+(b.linkCount17||0)+(cfg.linkSteer?(b.linkPose17?' · Radwinkel '+(b.linkPose17.left*180/Math.PI).toFixed(1)+'° / '+(b.linkPose17.right*180/Math.PI).toFixed(1)+'° · virtueller Eingang':' · Lenkung gesperrt'):'');const bat=systems17.battery(cfg.cell,p.remaining,p.current);$('wireHud17').textContent='Akku '+bat.voltage.toFixed(2)+' V · '+Math.round(bat.soc*100)+' % · '+(cfg.wire?(electric17.active(b.electric17,racers[0].structure?.active)?'logisch verkabelt · '+b.electric17.family.toUpperCase()+' · '+Math.round(b.electric17.distance*1000)+' mm Luftlinie':'Stromkreis gesperrt: '+(b.electric17?.reason||'Bauteilverlust')):'virtuelle Versorgung');$('rackHud17').textContent='Zahnstangen-Gestänge: '+(b.rackRigCount17||0)+(cfg.rack?(b.rackPose17?' · Weg '+(b.rackPose17.travel*1000).toFixed(2)+' mm · zwei Spurstangen':' · gesperrt'):'');$('shockHud17').textContent='Federbein-Kandidaten: '+(b.shocks17?.size||0)+(cfg.shock?' · nur erkannte Räder gefedert':'');const su=b.susp17;$('suspHud17').textContent=!su||su.profile==='off'?'Federung aus.':('Virtuell gefederte Einzelräder '+su.eligible.filter(Boolean).length+'/'+b.wheels.length+' · Federwege '+su.compression.map(x=>(x*1000).toFixed(1)).join(' / ')+' mm · Anschläge '+su.stops+' · Dämpfungsverlust (geschätzt) '+su.loss.toFixed(3)+' J');const pair=drive17.rearGroups(b.wheels,b.groups);const route=b.route17;$('meshHud17').textContent='Geometrisch passende Stirnradpaare: '+(b.mesh17?.links.length||0)+(cfg.mode==='mesh'?(routeActive17(racers[0],route)?' · Übersetzung '+mechanics17.gearTrain(route.stages).ratio.toFixed(2)+':1 · Eingang virtuell':' · Kein eindeutiger intakter Zahnradpfad; Motor gesperrt'):'');const d=cfg.mode==='diffGeom'?selectedDiff17(racers[0],b):null;const speeds=d?differential17.state(b.omega[d.groups[0]],b.omega[d.groups[1]]):null;$('diffHud17').textContent='Differenzialkandidaten: '+(b.differentials17?.length||0)+(cfg.mode==='diffGeom'?(d?' · Abtriebe erkannt · Korb '+Math.round(speeds.carrier*60/(2*Math.PI))+' U/min · virtueller Eingang':' · Kein eindeutiger intakter Abtrieb; Motor gesperrt'):'');let issue=isDiff17(cfg)&&(pair.length!==2||pair[0]===pair[1])?' · Differenzial benötigt zwei getrennte hintere Drehgruppen; Antrieb gesperrt.':'';$('motorHud17').textContent=cfg.motor==='off'?'Motor aus.':('Drehmoment '+(p.torque*1000).toFixed(2)+' mNm · Strom '+Math.abs(p.current).toFixed(2)+' A · Energie '+(p.remaining/3600).toFixed(3)+' Wh'+issue);};
Object.assign(courses,{flat17:{length:6,slope:[0,0,0,0],surface:1}});$('course').insertAdjacentHTML('beforeend','<option value="flat17">Ebene Motor-Teststrecke · 6 m</option>');
Object.assign(window.brickRaceTest,{resetRace,stepSpatial14,loadOriginalStarter17,loadGearBench17,loadDiffBench17,loadShockBench17,loadSteeringBench17,loadMotorBench17,gearGeometry17,driveContactCenter17,gearInertia17,coupling17,rackLink17,electric17,dogbox17,scanDogbox17,electricParts17,scanRackLink17,syncGearInertia17,wheelImpulse17,drive17,diagnose17,scanMesh17,mesh17,suspension17,transmission17,mount17,scanMotorMount17,differential17,scanDifferentials17,steering17,scanSteering17,systems17,scanSystems17,inspect17:()=>({cars:racers,course:raceCourse}),setThrottle17:v=>{throttle17=clamp14(v,-1,1)}});
refresh17();

$('axStarter12').onclick=()=>useOriginalStarter17(2,'3483');$('axStarter612').onclick=()=>useOriginalStarter17(3,'3483');$('axLarge12').onclick=()=>useOriginalStarter17(2,'44799');
// Test only geometry outside the actual flexible pin seating cylinder.
// Other body intersections remain subject to the existing mesh tests.
function integratedSeatCollision17(a,b){
 for(const [hub,bearing] of [[a,b],[b,a]]){
  if(hub.type!=='ld:4261'||!['ld:32316','ld:3700'].includes(bearing.type))continue;
  for(const p of shWorld(hub))for(const q of shWorld(bearing)){
   if(!integratedPivotFit17(p,q))continue;
   const P=shPhysical(p.p),u=p.axis;
   const inSeat=t=>t.p.every(v=>{
    const d=sub(shPhysical(v),P),h=dot(d,u);
    return h>=-.05&&h<=p.length+.05&&Math.hypot(...sub(d,mul(u,h)))<=6.65;
   });
   const A=meshTree(hub),B=meshTree(bearing);
   if(!A||!B)continue;
   const keep=[];function collect(n){if(n.ts){for(const t of n.ts)if(!inSeat(t))keep.push(t);}else{collect(n.left);collect(n.right);}}
   collect(A);
   if(!keep.length)continue;
   const T=treeFor(keep);
   // Do not run solid containment on the deliberately open clipped mesh.
   // Check remaining surface crossings and remaining hub samples against
   // the intact bearing instead.
   if(!treeCross(T,B)&&!samplesInside(T,B))return false;
  }
 }
 return null;
}
// Mixed axle/pin connectors are slim fasteners just like plain pins.
const axialPrev17=shAxialAllowance;
shAxialAllowance=function(a,b){
 if(axialPrev17(a,b))return true;
 for(const [pin,body] of [[a,b],[b,a]]){
  if(!['ld:43093','ld:3749'].includes(pin.type)||['ld:43093','ld:3749'].includes(body.type))continue;
  if(shWorld(pin).some(p=>shWorld(body).some(q=>shFit(p,q))))return true;
 }
 return false;
};
function rackMesh17(a,b){
 for(const [rack,gear] of [[a,b],[b,a]]){
  if(!/\b(?:gear rack|steering rack)\b/i.test(byId[rack.type]?.name||'')||/housing|holder|guide/i.test(byId[rack.type]?.name||''))continue;
  const g=gearGeometry17(gear);if(!g||Math.abs(g.axis[2])<.999)continue;
  const center=worldPartCenter17(rack),span=localBounds12(byId[rack.type]).span;
  if(!center)continue;
  const ws=[0,1,2].map(k=>span.reduce((sum,v,j)=>sum+Math.abs(orientationVector(rack,[0,1,2].map(q=>q===j?1:0))[k])*v,0));
  if(ws[0]<.016||ws[0]<ws[2]||Math.abs(g.center[0]-center[0])>ws[0]/2-.003)continue;
  const toothUp=orientationVector(rack,[0,1,0]);if(Math.abs(toothUp[1])<.999||Math.sign(g.center[1]-center[1])!==Math.sign(toothUp[1]))continue;
  const line=[center[0],center[1]+Math.sign(toothUp[1])*(ws[1]/2-.001),center[2]];
  if(systems17.rackMatch({rack:0,pinion:1,axis:g.axis,center:g.center,pitchLine:line,teeth:g.teeth}))return true;
 }
 return false;
}
// Only exact original mating part pairs are accepted as designed sliding joints.
// Profile seating overrides decorative mesh overlap; this is not physical clearance certification.
async function loadRackLinkBench17(){
 const guide=await loadRackGuideBench17('2790a');if(!guide.model)return {model:null,reason:'Original guide',guide};
 const steering=await loadSteeringBench17();if(!steering.model)return {model:null,reason:'Original hubs',steering};
 await registerOriginalParts17(['3673','32316']);
 const vertical=[0,1,0],counters={layouts:0,rods:0,pins:0,clear:0,rigs:0};
 for(const lift of [0,.5,1,-.5,-1,1.5,-1.5]) {
  const base=guide.model.map(p=>({...p,y:p.y+lift}));
  const rack=base[0],ends=shWorld(rack).filter(q=>roundPort17(q)&&Math.abs(q.axis[1])>.999).map(point17).sort((a,b)=>a[0]-b[0]);
  if(ends.length!==2)continue;
  const sides=[0,1].map(i=>{
   const sign=i?1:-1,end=ends[i],tip=steering.link[i?'right':'left'].tip,shift=[end[0]+sign*.032-tip[0],0,end[2]-tip[2]],indices=i?[1,3,7,8,9]:[0,2,4,5,6];
   const parts=indices.map(k=>({...steering.model[k],x:steering.model[k].x+shift[0]/S09[0],z:steering.model[k].z+shift[2]/S09[2]}));
   return {parts,tip:add(tip,shift),end};
  });
  const a=[...base,...sides.flatMap(q=>q.parts)];if(fixtureValid17(a).length)continue;counters.layouts++;
  const choices=sides.map(side=>{
   const res=[];
   for(const dy of [0,.004,-.004,.008,-.008,.002,-.002,.006,-.006,.010,-.010,.012,-.012]){
    const target=add(side.tip,[0,dy,0]);
    for(const rod of placePort17('32316',target,vertical,roundPort17)){
     const inPort=shWorld(rod).filter(roundPort17).map(point17).find(p=>Math.hypot(p[0]-side.end[0],p[2]-side.end[2])<.00015);
     if(!inPort||a.some(p=>collision(p,rod)))continue;counters.rods++;
     const outer=fitPin17('43093',side.parts[0],rod,vertical,side.tip,target,'keyed','round');
     if(!outer||a.some(p=>p!==side.parts[0]&&collision(p,outer)))continue;
     const inner=fitPin17('3673',rack,rod,vertical,side.end,inPort,'round','round');
     if(!inner||a.some(p=>p!==rack&&collision(p,inner))||collision(inner,outer))continue;
     counters.pins++;return [rod,outer,inner];
    }
   }
   return null;
  });
  if(choices.some(q=>!q))continue;
  const model=[...a,...choices.flat()],invalid=fixtureValid17(model);if(invalid.length)continue;counters.clear++;
  const m=assembly12(model);if(m.wheels.length!==2||m.wheels.some(w=>w.blocked||w.fixed))continue;
  const b={wheels:m.wheels.map(w=>({...w,local:w.center.slice()})),groups:m.wheels.map((w,i)=>({wheels:[i]})),mesh17:scanMesh17(model)};
  const rigs=scanRackLink17(model,b);
  if(rigs.length!==1)continue;counters.rigs++;
  const rig=rigs[0],left=rackLink17.solve(rig,rig.travel.min*.5),right=rackLink17.solve(rig,rig.travel.max*.5);
  if(left&&right)return {model,rig,left,right,invalid,counters};
 }
 return {model:null,counters};
}
function originalRingSeat17(a,b){
 for(const [ring,sleeve] of [[a,b],[b,a]]){
  if(ring.type!=='ld:18947'||sleeve.type!=='ld:18948')continue;
  for(const p of shWorld(ring))for(const q of shWorld(sleeve)){
   if(p.group!=='drivingRing2'||q.group!==p.group||p.gender!=='F'||q.gender!=='M'||Math.abs(dot(p.axis,q.axis))<.999)continue;
   const d=sub(shPhysical(p.p),shPhysical(q.p)),u=p.axis;
   if(Math.abs(dot(d,u))<=.25&&Math.hypot(...sub(d,mul(u,dot(d,u))))<=.25){
    // Cross-shaped mating profiles must have matching 90-degree orientation.
    const R=[0,1,2].map(k=>orientationVector(ring,[0,1,2].map(j=>j===k?1:0))),S=[0,1,2].map(k=>orientationVector(sleeve,[0,1,2].map(j=>j===k?1:0)));
    if(R.every(v=>S.some(w=>Math.abs(dot(v,w))>.999)))return true;
   }
  }
 }
 return false;
}
// The original ring has a cross-shaped bore larger than a standard cross axle.
function ringAxleClearance17(a,b){
 for(const [ring,axle] of [[a,b],[b,a]])if(ring.type==='ld:18947'&&/^Technic Axle\s+\d+\b/i.test(byId[axle.type]?.name||'')){
  const r=shWorld(ring).find(q=>q.gender==='F'&&q.group==='drivingRing2');
  if(!r||!r.sections.every(v=>v[1]>=9))continue;
  for(const p of shaftPort12(axle)){
   if(!p.sections.every(v=>v[0]==='A'&&v[1]<=6)||Math.abs(dot(p.axis,r.axis))<.999)continue;
   const d=sub(shPhysical(p.p),shPhysical(r.p));
   if(Math.hypot(...sub(d,mul(r.axis,dot(d,r.axis))))<.25)return true;
  }
 }
 return false;
}
function holderPinion17(a,b){
 for(const [guide,gear] of [[a,b],[b,a]])if(guide.type==='ld:2791a'&&gear.type==='ld:3647'){
  const p=shWorld(guide).find(q=>q.gender==='F'&&q.sections.length===3&&q.sections[1][0]==='_L');
  const g=gearGeometry17(gear);if(!p||!g||Math.abs(dot(p.axis,g.axis))<.999||g.width>p.sections[1][2]*.0004+.00001)continue;
  if(Math.hypot(...sub(g.center,point17(p)))<.00012)return true;
 }
 return false;
}
function holderAxleSeat17(axle,guide){
 if(guide.type!=='ld:2791a'||!/^Technic Axle\s+\d+\b/i.test(byId[axle.type]?.name||''))return null;
 const q=shWorld(guide).find(q=>q.gender==='F'&&q.sections.length===3&&q.sections[1][0]==='_L');if(!q)return null;
 for(const p of shaftPort12(axle)){
  if(Math.abs(dot(p.axis,q.axis))<.999||!p.sections.every(v=>v[0]==='A'&&v[1]===6))continue;
  const delta=sub(shPhysical(q.p),shPhysical(p.p)),d=dot(delta,p.axis);
  if(Math.hypot(...sub(delta,mul(p.axis,d)))>.3)continue;
  const sg=dot(p.axis,q.axis)>0?1:-1;let fit=0;
  for(const a of shSections(p))for(const b of shSections(q).filter(v=>v.k==='R'&&v.r===6))fit+=Math.max(0,Math.min(a.b,Math.max(d+sg*b.a,d+sg*b.b))-Math.max(a.a,Math.min(d+sg*b.a,d+sg*b.b)));
  if(fit>=7.9)return {mode:'round',point:q.p,axis:q.axis,overlap:fit};
 }
 return null;
}
const oldSocket17=socket12;socket12=function(a,b,kind='any'){return oldSocket17(a,b,kind)||((kind==='any'||kind==='round')?holderAxleSeat17(a,b):null);};
function forkSeat17(a,b){
 for(const [ring,fork] of [[a,b],[b,a]])if(ring.type==='ld:18947'&&fork.type==='ld:4159'){
  const R=shWorld(ring).find(q=>q.gender==='F'&&q.group==='drivingRing2');if(!R)continue;
  const C=point17(R),U=R.axis;if(Math.abs(dot(orientationVector(fork,[0,0,1]),U))<.999)continue;
  const prongs=[.01632,.02792].map(x=>localPoint(fork,x/S09[0],.022/S09[1],.004/S09[2]).map((v,k)=>v*S09[k]));
  if(prongs.some(p=>Math.abs(dot(sub(p,C),U))>.00006))continue;
  if(prongs.some(p=>{const d=sub(p,C);return Math.abs(Math.hypot(...sub(d,mul(U,dot(d,U))))-.00628)>.00018;}))continue;
  const vertices=byId[fork.type].faces.flatMap(f=>f.p).map(v=>localPoint(fork,...v).map((w,k)=>w*S09[k])).map(v=>sub(v,C));
  const inside=vertices.map(d=>({axial:Math.abs(dot(d,U)),radius:Math.hypot(...sub(d,mul(U,dot(d,U))))})).filter(v=>v.radius<.0072);
  if(inside.length&&inside.every(v=>v.axial<=.00201&&v.radius>=.0048)&&Math.min(...inside.map(v=>v.radius))<.0051)return true;
 }
 return false;
}
const collisionPrev17=collision;collision=function(a,b){
 if(meshingParts17(a,b)||rackMesh17(a,b)||originalRingSeat17(a,b)||rackGuide17(a,b)||rackGuide17(b,a)||forkSeat17(a,b)||ringAxleClearance17(a,b)||holderPinion17(a,b)||holderAxleSeat17(a,b)||holderAxleSeat17(b,a))return false;
 if(!collisionPrev17(a,b))return false;
 return integratedSeatCollision17(a,b)!==false;
};
function integratedJoint17(a,b){
 for(const [hub,bearing] of [[a,b],[b,a]])if(hub.type==='ld:4261'&&['ld:32316','ld:3700'].includes(bearing.type)){
  for(const p of shWorld(hub))for(const q of shWorld(bearing))if(integratedPivotFit17(p,q)&&!collision(hub,bearing))return p.p;
 }
 return null;
}
const kindPrev17=kind12;kind12=function(b){return dogbox17.identify(byId[b.type]?.name)==='sleeve'?'bush':kindPrev17(b);};
const connectionPrev17=connection;connection=function(a,b){return connectionPrev17(a,b)||forkSeat17(a,b)||!!holderAxleSeat17(a,b)||!!holderAxleSeat17(b,a)||!!integratedJoint17(a,b)||originalRingSeat17(a,b)||rackGuide17(a,b)||rackGuide17(b,a);};
// Include designed movable seating in the connectivity graph; it is not a rigid weld.
const componentsPrev17=components;components=function(a){
 const groups=componentsPrev17(a);
 for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;){
  if(groups[i].some(p=>groups[j].some(q=>forkSeat17(p,q)||holderAxleSeat17(p,q)||holderAxleSeat17(q,p))))groups[i].push(...groups.splice(j,1)[0]);
  else j++;
 }
 return groups;
};
async function loadCombinedBench17(){
 const model=[{"type":"ld:18948","x":18.5,"y":6.634295833333333,"z":11.5,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:18947","x":18.5,"y":6.25,"z":11,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:3706","x":13.500000000000002,"y":6.75,"z":11.5,"r":0,"tilt":0,"c":"#7f8b97"},{"type":"ld:18946","x":17.5,"y":6.092916666666667,"z":10.5,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:3706","x":20.5,"y":6.75,"z":11.5,"r":0,"tilt":0,"c":"#7f8b97"},{"type":"ld:35185","x":21.499999999999996,"y":5.875,"z":10.5,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:3707","x":16,"y":6.75,"z":13.499999999999996,"r":0,"tilt":0,"c":"#7f8b97"},{"type":"ld:4019","x":17.5,"y":6.0983333333333345,"z":12.499999999999996,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:32270","x":21.499999999999993,"y":6.291666666666668,"z":12.999999999999996,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:3700","x":15.5,"y":6.416666666666668,"z":12.999999999999996,"r":1,"tilt":0,"c":"#8797a6"},{"type":"ld:3482","x":14.374999999999998,"y":6.083333333333334,"z":10.5,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:44799","x":14.374999999999998,"y":5.416666666666668,"z":10,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:3700","x":15.5,"y":6.416666666666668,"z":11,"r":1,"tilt":0,"c":"#8797a6"},{"type":"ld:4159","x":19.5,"y":6.375,"z":10.765,"r":3,"tilt":3,"c":"#777777"},{"type":"ld:2790a","x":15.5,"y":7.5,"z":17.5,"r":0,"tilt":0,"c":"#e0bd53"},{"type":"ld:2791a","x":18.5,"y":7.64712875,"z":17,"r":0,"tilt":0,"c":"#8797a6"},{"type":"ld:3647","x":18.5,"y":8.482083333333332,"z":17.5,"r":0,"tilt":0,"c":"#7f8b97"},{"type":"ld:3705","x":19,"y":8.75,"z":17,"r":1,"tilt":0,"c":"#8797a6"},{"type":"ld:3700","x":18.5,"y":8.416666666666668,"z":19,"r":0,"tilt":0,"c":"#8797a6"},{"type":"ld:4261","x":11.5,"y":6,"z":15.5,"r":0,"c":"#868e98","tilt":0},{"type":"ld:32316","x":11.5,"y":5.583333333333334,"z":15.5,"r":0,"tilt":0,"c":"#8797a6"},{"type":"ld:3705","x":8.5,"y":6.75,"z":15.5,"r":0,"tilt":0,"c":"#8797a6"},{"type":"ld:3482","x":8.625,"y":6.083333333333333,"z":14.5,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:44799","x":8.625,"y":5.416666666666667,"z":14,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:4261","x":26.5,"y":6,"z":15.5,"r":0,"c":"#868e98","tilt":0},{"type":"ld:32316","x":26.5,"y":5.583333333333334,"z":15.5,"r":0,"tilt":0,"c":"#8797a6"},{"type":"ld:3705","x":26.5,"y":6.75,"z":15.5,"r":0,"tilt":0,"c":"#8797a6"},{"type":"ld:3482","x":29.375,"y":6.083333333333333,"z":14.5,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:44799","x":29.374999999999996,"y":5.416666666666667,"z":14,"r":1,"tilt":0,"c":"#7f8b97"},{"type":"ld:32316","x":11.5,"y":8.125000000000002,"z":17.5,"r":1,"tilt":0,"c":"#8797a6"},{"type":"ld:43093","x":11.600000000000001,"y":7.218750000000001,"z":17.5,"r":0,"tilt":5,"c":"#8797a6"},{"type":"ld:3673","x":15.599999999999998,"y":7.187500000000001,"z":17.5,"r":0,"tilt":2,"c":"#8797a6"},{"type":"ld:32316","x":22.5,"y":8.125000000000002,"z":17.5,"r":1,"tilt":0,"c":"#8797a6"},{"type":"ld:43093","x":26.599999999999998,"y":7.218750000000001,"z":17.5,"r":0,"tilt":5,"c":"#8797a6"},{"type":"ld:3673","x":22.599999999999998,"y":7.187500000000001,"z":17.5,"r":0,"tilt":2,"c":"#8797a6"},{"type":"ld:3004","x":15.5,"y":7.416666666666668,"z":11,"r":1,"c":"#343b44"},{"type":"ld:3004","x":15.5,"y":8.416666666666668,"z":11,"r":1,"c":"#343b44"},{"type":"ld:3004","x":15.5,"y":9.416666666666668,"z":11,"r":1,"c":"#343b44"},{"type":"ld:3004","x":15.5,"y":7.416666666666668,"z":12.999999999999996,"r":1,"c":"#343b44"},{"type":"ld:3004","x":15.5,"y":8.416666666666668,"z":12.999999999999996,"r":1,"c":"#343b44"},{"type":"ld:3004","x":15.5,"y":9.416666666666668,"z":12.999999999999996,"r":1,"c":"#343b44"},{"type":"ld:3004","x":18.5,"y":9.416666666666668,"z":19,"r":0,"c":"#343b44"},{"type":"ld:3030","x":15.5,"y":10.416666666666668,"z":11,"r":1,"c":"#4d5966"}];
 await registerOriginalParts17([...new Set(model.map(p=>p.type.slice(3)))]);
 const invalid=fixtureValid17(model),analysis=analyze(model),m=assembly12(model);
 const b={config17:{input:6,group:0},wheels:m.wheels.map(w=>({...w,local:w.center.slice()})),groups:m.wheels.map((w,i)=>({wheels:[i]})),mesh17:scanMesh17(model)};
 return {model,invalid,ok:analysis.ok,issues:analysis.issues,wheels:m.wheels,dog:scanDogbox17(model,b),rack:scanRackLink17(model,b)};
}
const jointsPrev17=joints09;joints09=function(a){
 const edges=jointsPrev17(a);
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
  if(edges.some(e=>e.i===i&&e.j===j||e.i===j&&e.j===i))continue;
  const p=a[i],q=a[j],seat=holderAxleSeat17(p,q)||holderAxleSeat17(q,p),fork=forkSeat17(p,q);
  const point=integratedJoint17(p,q)||seat?.point||(fork?worldPartCenter17(p.type==='ld:18947'?p:q).map((v,k)=>v/S09[k]):null);if(point)edges.push({i,j,contacts:[{kind:'Mechanik',point,cap:5}],capacity:5});
 }
 return edges;
};
Object.assign(window.brickRaceTest,{originalRingSeat17,loadDogJoinerBench17,loadDogboxBench17,loadRackGuideBench17,loadRackLinkBench17,loadCombinedBench17,rackGuide17,rackTravelLimits17,integratedJoint17});
const packPrev17=ldPack;ldPack=function(a){return attachMechanics17(packPrev17(a),a);};
const parsePrev17=parseModel;parseModel=function(data){const a=parsePrev17(data);acceptMechanics17(data,a);return a;};
