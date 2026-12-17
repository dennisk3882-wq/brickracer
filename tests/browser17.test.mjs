import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
const require=createRequire('/tmp/brickracer-browser/package.json');
const {chromium}=require('playwright');
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','--directory','app/src/main/assets/www'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8765/index.html')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:960,height:540}});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});
 await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'load',timeout:120000});
 const ready=await page.evaluate(async()=>({library:await window.libraryReady16,rapier:await window.rapierReady16,info:window.libraryInfo16?.(),mechanics:!!window.brickRaceTest?.systems17}));
 assert.equal(ready.library,true);assert.equal(ready.rapier,true);assert.equal(ready.info.catalog,25235);assert.equal(ready.mechanics,true);
 console.log('Library and Rapier loaded');
 const report=await page.evaluate(()=>{
  const must=(v,m)=>{if(!v)throw Error(m)};
  const T=window.brickRaceTest;
  $('raceOpen').click();cancelAnimationFrame(raceRAF);
  $('course').value='flat17';$('mode13').value='spatial';resetRace();
  let c=T.inspect17().cars[0];must(c?.spatial14&&!c.fail,'initial race vehicle: '+c?.fail);
  $('motor17').value='small';$('gear17').value='direct';$('driveMode17').value='shaft';$('cell17').value='nimh';$('group17').value='0';resetRace();
  c=T.inspect17().cars[0];let b=c.spatial14;T.setThrottle17(1);
  const energy=b.power17.remaining;
  powerStep17(c,b,1/480);must(b.power17.remaining<energy,'battery consumption');must(b.omega.some(v=>Math.abs(v)>0),'wheel torque');
  $('wire17').checked=true;resetRace();c=T.inspect17().cars[0];b=c.spatial14;T.setThrottle17(1);powerStep17(c,b,1/480);must(b.power17.joules===0,'missing wiring must block');
  $('wire17').checked=false;resetRace();c=T.inspect17().cars[0];b=c.spatial14;T.setThrottle17(1);
  T.setEngine16('rapier');const before=b.t;for(let i=0;i<12;i++)T.spatialTick14([c],T.inspect17().course,1/120,0,false);
  must(b.t>before&&b.omega.every(Number.isFinite)&&b.p.every(Number.isFinite),'integrated simulation');
  must(T.rapierInfo16().steps>=48,'Rapier did not execute 48 physics steps');const rapierSteps=T.rapierInfo16().steps;
  drawRace();
  running=true;requestShift17('crawler');must(b.shift17.target==='crawler','live shift');running=false;
  $('gear17').value='direct';$('ack17').checked=true;$('susp17').value='medium';resetRace();saveSettings17();
  const data=JSON.parse(JSON.stringify(ldPack(blocks)));must(data.mechanics17?.config?.ack&&data.mechanics17.config.susp==='medium','export config');
  const imported=parseModel(data);must(imported.length===blocks.length,'import parts');must(transmission17.load(readSettings17(),transmission17.modelKey(imported))?.ack,'import config');
  $('raceBack').click();
  return {steps:b.t,rapierSteps,library:window.libraryInfo16(),engine:T.rapierInfo16(),exportedParts:imported.length};
 });
 console.log('Integrated race, electrical cutoff, gear shift and JSON roundtrip',JSON.stringify(report));
 const original=await page.evaluate(async()=>{const {model,analysis,invalid}=await window.brickRaceTest.loadOriginalStarter17();return {parts:model.length,wheels:analysis.wheels,ok:analysis.ok,issues:analysis.issues,invalid,library:window.libraryInfo16()};});
 console.log('Original LDraw starter',JSON.stringify(original));assert.ok(original.library.loadedChunks>0);assert.ok(original.ok,'Original starter failed: '+JSON.stringify(original));assert.deepEqual(original.invalid,[]);assert.equal(original.wheels,4);
 const originalRace=await page.evaluate(async()=>{
  const T=window.brickRaceTest,{model,analysis}=await T.loadOriginalStarter17();
  blocks=model;changed();$('raceOpen').click();cancelAnimationFrame(raceRAF);
  $('course').value='flat17';$('mode13').value='spatial';resetRace();
  let c=T.inspect17().cars[0];if(!c.spatial14||c.fail)throw Error('Original race reset: '+c.fail);
  $('motor17').value='small';$('gear17').value='direct';$('driveMode17').value='shaft';$('group17').value='0';resetRace();
  c=T.inspect17().cars[0];const b=c.spatial14;T.setEngine16('rapier');T.setThrottle17(.5);
  for(let i=0;i<12;i++)T.spatialTick14([c],T.inspect17().course,1/120,0,false);
  const out={wheels:b.wheels.length,groups:b.groups.length,steps:T.rapierInfo16().steps,time:b.t,fail:c.fail,energy:b.power17.joules,finite:b.p.every(Number.isFinite)&&b.omega.every(Number.isFinite)};
  $('raceBack').click();return out;
 });
 console.log('Original LDraw race',JSON.stringify(originalRace));assert.ok(originalRace.steps>=48);assert.ok(originalRace.time>0&&originalRace.finite);assert.equal(originalRace.wheels,4);assert.ok(originalRace.energy>0);assert.ok(!originalRace.fail,'Original race failed: '+JSON.stringify(originalRace));
 const gearBench=await page.evaluate(async()=>{
  const T=window.brickRaceTest,r=await T.loadGearBench17();let coupling=null;
  if(r.route){
   const ref=r.route.shafts[1],net=T.coupling17.network(r.scan.links,ref),shaft0=r.route.shafts[0],shaft1=ref;
   const b={config17:{mode:'mesh',group:1},route17:{...net,supports:r.scan.gears.map(g=>g.supports)},mesh17:r.scan,groups:[{wheels:[0],parts:[shaft0],J:.000001,torque:0},{wheels:[1],parts:[shaft1],J:.000002,torque:0}],wheels:[{shaft:shaft0},{shaft:shaft1}],omega:[0,0],energyLoss:0};
   const c={structure:{active:r.model.map(()=>true),m:massModel09(r.model)}};
   T.syncGearInertia17(c,b);T.wheelImpulse17(b,1,.00001);
   coupling={omega:b.omega,ratio:b.omega[0]/b.omega[1],J:b.coupling17?.J,ref:net.reference};
  }
  return {route:r.route,links:r.scan.links.length,invalid:r.invalid,diagnostics:r.diagnostics,coupling};
 });
 console.log('Original LDraw gear bench',JSON.stringify(gearBench));assert.ok(gearBench.route,'Original gear pair not recognized: '+JSON.stringify(gearBench));assert.deepEqual(gearBench.invalid,[]);assert.equal(gearBench.route.stages[0].driver,8);assert.equal(gearBench.route.stages[0].driven,24);assert.ok(Math.abs(gearBench.coupling.ratio+3)<1e-8);assert.ok(gearBench.coupling.J>0);

 const remaining=await page.evaluate(async()=>{
  const T=window.brickRaceTest;
  const diff=await T.loadDiffBench17(),shock=await T.loadShockBench17();
  let diffTest=null,shockTest=null;
  if(diff.model){
   const d=diff.differential,active=diff.model.map(()=>true),wheels=diff.wheels;
   const powered=drive17.advance({omega:[10,30],inertia:[1e-6,1e-6],indices:d.groups,throttle:.4,profile:'small',gear:'direct',remaining:100,dt:1/480});
   active[d.id]=false;
   diffTest={carrier:differential17.state(10,30).carrier,split:powered.omega.map((v,i)=>v-[10,30][i]),disconnected:!differential17.active(d,active,wheels)};
  }
  if(shock.model){
   const s=shock.shock,p=shock.profile,active=shock.model.map(()=>true);active[s.id]=false;
   const q=suspension17.deflection(p,0,.2,1/480);
   shockTest={compression:q.compression,ratio:p.ratio,shorter:shock.pose.length<s.length,disconnected:!systems17.intact(s,active)};
  }
  return {diff,shock,diffTest,shockTest};
 });
 console.log('Original differential bench '+JSON.stringify(remaining.diff));
 console.log('Original shock bench '+JSON.stringify(remaining.shock));
 console.log('Original mechanism force tests '+JSON.stringify({diff:remaining.diffTest,shock:remaining.shockTest}));
 assert.ok(remaining.diff.model,'No valid original differential assembly: '+JSON.stringify(remaining.diff));assert.deepEqual(remaining.diff.invalid,[]);
 assert.equal(remaining.diffTest.carrier,20);assert.ok(Math.abs(remaining.diffTest.split[0]-remaining.diffTest.split[1])<1e-8);assert.ok(remaining.diffTest.disconnected);
 assert.ok(remaining.shock.model,'No valid original shock assembly: '+JSON.stringify(remaining.shock));assert.deepEqual(remaining.shock.invalid,[]);assert.ok(remaining.shockTest.compression>0&&remaining.shockTest.shorter&&remaining.shockTest.disconnected);


 const wiring=await page.evaluate(async()=>{
  await registerOriginalParts17(['58119','58120','58118']);
  const a=[{type:'ld:58119',x:2,y:2,z:2,r:0,c:'#777777'},{type:'ld:58120',x:17,y:2,z:2,r:0,c:'#777777'},{type:'ld:58118',x:2,y:10,z:2,r:0,c:'#777777'}];
  const parts=electricParts17(a),c=electric17.choose(parts,{battery:0,motor:1,cable:2,reverse:true});
  return {c,parts:parts.map(p=>({name:p.name,role:p.role})),live:electric17.active(c,[true,true,true]),broken:electric17.active(c,[true,true,false])};
 });
 console.log('Original electrical parts '+JSON.stringify(wiring));assert.ok(wiring.c.ok&&wiring.live&&!wiring.broken&&wiring.c.polarity===-1);


 const steeringBench=await page.evaluate(async()=>{
  const T=window.brickRaceTest,r=await T.loadSteeringBench17();
  if(!r.model)return r;
  const s=r.link,q=r.pose,a=r.model.map(()=>true);a[s.rod]=false;const joints=joints09(r.model);if(![s.left,s.right].every(side=>side.supports.some(k=>joints.some(e=>e.i===Math.min(k,side.hub)&&e.j===Math.max(k,side.hub)))))throw Error('Missing structural pivot load path');
  return {...r,constantLength:Math.abs(Math.hypot(q.A[0]-q.B[0],q.A[1]-q.B[1])-s.length)<1e-8,disconnected:!steering17.active(s,a,r.wheels)};
 });
 console.log('Original steering bench '+JSON.stringify(steeringBench));
 assert.ok(steeringBench.model,'No valid original steering assembly: '+JSON.stringify(steeringBench));assert.deepEqual(steeringBench.invalid,[]);assert.ok(steeringBench.constantLength&&steeringBench.disconnected);


 const motorBench=await page.evaluate(async()=>{
  const r=await window.brickRaceTest.loadMotorBench17();if(!r.model)return r;
  const active=r.model.map(()=>true);active[r.mount.id]=false;
  return {...r,disconnected:!mount17.active(r.mount,active)};
 });
 console.log('Original motor bench '+JSON.stringify(motorBench));assert.ok(motorBench.model,'No valid original motor mount: '+JSON.stringify(motorBench));assert.deepEqual(motorBench.invalid,[]);assert.ok(motorBench.disconnected);

 const missing=await page.evaluate(async()=>{
  const T=window.brickRaceTest,{model}=await T.loadOriginalStarter17();
  blocks=model;changed();$('raceOpen').click();cancelAnimationFrame(raceRAF);
  $('course').value='flat17';$('mode13').value='spatial';resetRace();
  $('motor17').value='small';$('gear17').value='dogLow';$('driveMode17').value='dog';$('rack17').checked=true;resetRace();
  const c=T.inspect17().cars[0],b=c.spatial14;T.setThrottle17(1);
  b.steer=.3;const old=b.power17.remaining;powerStep17(c,b,1/480);steeringStep17(b,1/480);
  const out={dogCandidates:b.dogCount17,rackCandidates:b.rackRigCount17,energyUnchanged:b.power17.remaining===old,angles:b.angles17,omega:b.omega};
  $('raceBack').click();return out;
 });
 console.log('Missing geometry fail-closed in live vehicle '+JSON.stringify(missing));assert.equal(missing.dogCandidates,0);assert.equal(missing.rackCandidates,0);assert.ok(missing.energyUnchanged);assert.ok(missing.angles.every(x=>x===0));assert.ok(missing.omega.every(x=>x===0));
 const dogJoiner=await page.evaluate(async()=>window.brickRaceTest.loadDogJoinerBench17());
 console.log('Original dogbox split output bench '+JSON.stringify(dogJoiner));
 assert.ok(dogJoiner.model,'Missing original split shaft');assert.deepEqual(dogJoiner.invalid,[]);
 const fullDog=await page.evaluate(async()=>window.brickRaceTest.loadDogboxBench17());
 console.log('Original complete dogbox '+JSON.stringify(fullDog));
 assert.ok(fullDog.model,'Complete original dogbox: '+JSON.stringify(fullDog));assert.deepEqual(fullDog.invalid,[]);assert.ok(Math.abs(fullDog.low.ratio-5/3)<1e-8&&fullDog.high.ratio===1&&fullDog.neutral.ratio===0&&fullDog.disconnected);
 const rackGuide=await page.evaluate(async()=>window.brickRaceTest.loadRackGuideBench17());
 console.log('Original guided pinion bench '+JSON.stringify(rackGuide));assert.ok(rackGuide.model,'No valid original rack and guide/pinion assembly: '+JSON.stringify(rackGuide.counters));assert.deepEqual(rackGuide.invalid,[]);
 const fullRack=await page.evaluate(async()=>window.brickRaceTest.loadRackLinkBench17());
 console.log('Original complete rack linkage '+JSON.stringify(fullRack));
 assert.ok(fullRack.model,'Complete original rack linkage: '+JSON.stringify(fullRack));assert.deepEqual(fullRack.invalid,[]);
 assert.ok(fullRack.left.left.angle<0&&fullRack.left.right.angle<0&&fullRack.right.left.angle>0&&fullRack.right.right.angle>0);
 const combined=await page.evaluate(async()=>{
  const T=window.brickRaceTest,r=await T.loadCombinedBench17();
  if(!r.ok||r.invalid.length||r.dog.length!==1||r.rack.length!==1)return {ok:false,issues:r.issues,invalid:r.invalid,dog:r.dog.length,rack:r.rack.length};
  blocks=r.model;changed();$('raceOpen').click();cancelAnimationFrame(raceRAF);
  $('course').value='flat17';$('mode13').value='spatial';resetRace();
  let c=T.inspect17().cars[0],b=c?.spatial14;
  if(!b||c.fail)return {ok:false,reason:c?.fail,stage:'initial'};
  const group=b.groups.findIndex(g=>g.wheels.some(i=>b.wheels[i].shaft===2));
  $('motor17').value='small';$('gear17').value='dogLow';$('driveMode17').value='dog';$('group17').value=String(group);$('input17').value='6';$('rack17').checked=true;$('wire17').checked=false;$('requireMount17').checked=false;
  resetRace();c=T.inspect17().cars[0];b=c?.spatial14;
  if(!b||!b.dogbox17||!b.rackRig17)return {ok:false,reason:c?.fail,stage:'config',group,dog:b?.dogCount17,rack:b?.rackRigCount17};
  T.setThrottle17(1);b.steer=.3;const old=b.power17.remaining;
  for(let i=0;i<60;i++){powerStep17(c,b,1/480);steeringStep17(b,1/480);}
  const powered=b.power17.remaining<old&&Math.abs(b.omega[group])>0,turned=b.angles17.filter(x=>x>0).length===2;
  const before=b.t;T.setEngine16('rapier');for(let i=0;i<12;i++)T.spatialTick14([c],T.inspect17().course,1/120,0,false);
  const simulated=b.t>before&&b.omega.every(Number.isFinite)&&b.p.every(Number.isFinite);
  const low=b.dogbox17.low.ratio,high=b.dogbox17.high.ratio;
  const active=c.structure.active.slice();c.structure.active[b.dogbox17.fork]=false;c.structure.active[b.rackRig17.rack]=false;
  const remaining=b.power17.remaining;powerStep17(c,b,1/480);steeringStep17(b,1/480);
  const safe=b.power17.remaining===remaining&&b.angles17.every(x=>x===0);c.structure.active=active;
  $('raceBack').click();return {ok:true,powered,turned,simulated,safe,low,high,wheels:r.wheels.length,parts:r.model.length};
 });
 console.log('Combined original vehicle with dogbox and rack '+JSON.stringify(combined));
 assert.ok(combined.ok&&combined.powered&&combined.turned&&combined.simulated&&combined.safe,'Combined original vehicle: '+JSON.stringify(combined));
 const stop=await page.evaluate(()=>{
  const l={hub:1,rod:3,wheel:0,pivot:[-.035,0,0],tip:[-.03,0,-.012],end:[-.012,0,-.015]},r={hub:2,rod:4,wheel:1,pivot:[.035,0,0],tip:[.03,0,-.012],end:[.012,0,-.015]};
  const rig=rackLink17.validate({left:l,right:r,maxTravel:.02,parts:[1,2,3,4,5]}),range=rackTravelLimits17(rig);return {range,valid:!!range&&!!rackLink17.solve(rig,range.min)&&!!rackLink17.solve(rig,range.max)};
 });
 console.log('Rack mechanical stop range '+JSON.stringify(stop));assert.ok(stop.valid);
 const profiles=await page.evaluate(async()=>{
  const ids=['4159','3590','18942','2790a','18946','35185','81346','18947','18948','6539','6641','51149','4019','32270','3707','3708','3700','6574','64781','6592','6630','87761','6610','5996','4261','32316','32524','43093'];
  const candidates=LD.catalog.filter(p=>/steering gear holder|rack housing|rack guide|steering rack|gear rack|with ridges for driving ring|transmission driving ring|changeover catch|gear (12|16|20) tooth.*clutch/i.test(p.name)).map(p=>({id:p.id,name:p.name}));
  const parts=[];
  for(const id of [...new Set([...ids,...candidates.filter(p=>/holder|housing|guide/i.test(p.name)).map(p=>p.id)])]){
   try{await registerOriginalParts17([id]);const t=byId['ld:'+id],p={type:'ld:'+id,x:0,y:0,z:0,r:0,c:'#777777'};parts.push({id,name:t.name,bounds:localBounds12(t),ports:shWorld(p).map(q=>({type:q.type,gender:q.gender,group:q.group,axis:q.axis,p:q.p,sections:q.sections,placement:q.placement})).slice(0,30)});}catch(e){parts.push({id,error:e.message});}
  }
  return {candidates,parts};
 });
 console.log('Original rack and dogbox geometry survey '+JSON.stringify(profiles));
 const step8=await page.evaluate(async()=>{
  const T=window.brickRaceTest,{model}=await T.loadOriginalStarter17();
  blocks=model;changed();$('raceOpen').click();cancelAnimationFrame(raceRAF);
  $('mode13').value='spatial';$('engine16').value='rapier';$('grip13').value='.65';
  const tracks={};
  for(const id of ['classic','offroad18','stunt18','circuit18','crash18','uphill18']){
   $('course').value=id;resetRace();
   $('motor17').value=id==='circuit18'||id==='uphill18'?'small':'off';$('gear17').value='reduction';$('driveMode17').value='shaft';$('group17').value='0';$('rack17').checked=false;$('linkSteer17').checked=false;$('ack17').checked=false;$('wire17').checked=false;$('requireMount17').checked=false;$('susp17').value='off';
   resetRace();let {cars,course}=T.inspect17(),c=cars[0],b=c.spatial14;
   if(!b||c.fail)throw Error(id+' init: '+c.fail);
   T.setEngine16('rapier');T.setThrottle17(.65);
   for(let i=0;i<12;i++)T.spatialTick14([c],course,1/120,0,true);
   drawRace();updateRaceHUD();
   const r=T.report18();
   tracks[id]={finite:b.p.every(Number.isFinite)&&b.omega.every(Number.isFinite),time:b.t,fail:c.fail,energy:b.power17.joules,report:r};
   if(id==='crash18'){
    // Physical impact test with the same chassis/solver. Move to the approach 12 cm from the wall.
    b.p[2]=course.wall18-.12;b.v=[0,0,2];for(let i=0;i<42&&!c.fail&&!c.done;i++)T.spatialTick14([c],course,1/120,0,true);
    tracks[id].impact=b.crash18;tracks[id].peakG=b.peakG;
   }
   if(id==='stunt18'){
    const s=(T.tracks18.lead+T.tracks18.loopEnd)/2,g=T.tracks18.geometry(s,'stunt');
    b.progress18=s;const p=g.p.map((v,i)=>v+.02*g.n[i]);const ct=T.contact18(b,course,p,.02);tracks[id].loopNormal=ct.n;tracks[id].loopGap=ct.gap;
   }
   if(id==='circuit18'){
    // Exercise continuous lap projection at every point, including seam and finish.
    b.progress18=0;c.done=false;for(let s=0;s<course.length+.08;s+=.07){const g=T.tracks18.geometry(s,'circuit');b.p=g.p.slice();T.progress18(c,course,b.p,1/480);}
    tracks[id].lapFinish=c.done&&c.s===course.length;
   }
  }
  $('raceBack').click();return tracks;
 });
 console.log('Step 8 live race and bench checks '+JSON.stringify(step8));
 for(const [id,r] of Object.entries(step8)){assert.ok(r.finite&&r.time>0,id+' did not simulate');assert.ok(r.report.valid&&r.report.massG>0&&r.report.wheels.length===4,id+' invalid bench');assert.ok(r.report.wheels.every(w=>w.diameterMM>0&&w.widthMM>0),id+' missing wheel dimensions');assert.ok(r.report.wheelbaseMM>0&&r.report.axles.length>=2,id+' missing axle dimensions');}
 assert.ok(step8.stunt18.loopNormal[1]<-.99&&Math.abs(step8.stunt18.loopGap)<.002,'Loop contact');
 assert.ok(step8.circuit18.lapFinish&&step8.circuit18.energy>0,'Circuit scoring and electric drive');
 assert.ok(step8.uphill18.energy>0,'Uphill electric drive');
 assert.ok(step8.crash18.impact.hit&&step8.crash18.peakG>2,'Physical crash impact');

 const step9=await page.evaluate(()=>{
  const T=window.brickRaceTest;
  blocks=preset('sport');changed();$('raceOpen').click();cancelAnimationFrame(raceRAF);
  $('raceMode19').value='race';$('opponents19').value='2';$('difficulty19').value='expert';$('course').value='classic';$('mode13').value='spatial';resetRace();
  $('motor17').value='off';$('gear17').value='reduction';$('driveMode17').value='shaft';$('ack17').checked=false;$('rack17').checked=false;$('linkSteer17').checked=false;$('wire17').checked=false;$('requireMount17').checked=false;$('susp17').value='off';resetRace();
  T.setEngine16('rapier');
  let {cars,course}=T.inspect17();const before=cars.map(c=>c.s);
  for(let i=0;i<60;i++)T.spatialTick14(cars,course,1/120,0,true);
  const gravity=cars.slice(1).map((c,i)=>({s:c.s-before[i+1],time:c.time,energy:c.spatial14?.power17.joules,decisions:c.ai19?.decisions,fail:c.fail,finite:c.spatial14?.p.every(Number.isFinite)}));
  $('course').value='circuit18';resetRace();({cars,course}=T.inspect17());T.setEngine16('rapier');
  T.setThrottle17(.1);
  for(let i=0;i<60;i++)T.spatialTick14(cars,course,1/120,0,true);
  const motor=cars.slice(1).map(c=>({s:c.s,time:c.time,energy:c.spatial14?.power17.joules,steer:c.ai19?.steering,drive:c.ai19?.drive,fail:c.fail,finite:c.spatial14?.p.every(Number.isFinite)}));
  $('course').value='uphill18';resetRace();({cars,course}=T.inspect17());T.setEngine16('rapier');
  for(let i=0;i<60;i++)T.spatialTick14(cars,course,1/120,0,true);
  const uphill=cars.slice(1).map(c=>({s:c.s,energy:c.spatial14?.power17.joules,fail:c.fail}));
  $('raceMode19').value='time';$('course').value='classic';resetRace();$('motor17').value='off';resetRace();T.setEngine16('own');
  $('goRace').click();cancelAnimationFrame(raceRAF);countdown=0;
  ({cars,course}=T.inspect17());let c=cars[0];
  const started=running&&!!T.session19(),solo=cars.length===1;
  for(let i=0;i<2400&&!c.done&&!c.fail;i++){T.spatialTick14(cars,course,1/120,0,true);rTime+=1/120;}
  if(!c.done&&!c.fail)c.fail='Zeitlimit';
  running=false;updateRaceHUD();drawRace();
  const saved=T.history19().find(r=>r.id===T.session19()?.id),key=T.session19()?.key;
  const timed={started,solo,done:c.done,fail:c.fail,s:c.s,time:c.time,splits:c.splits19,history:!!saved,storedRows:saved?.rows,best:T.race19.personalBest(T.history19(),key)};
  $('raceMode19').value='race';$('course').value='crash18';resetRace();const testSolo=T.inspect17().cars.length===1;
  $('raceBack').click();return {gravity,motor,uphill,timed,testSolo};
 });
 console.log('Step 9 AI and real race test '+JSON.stringify(step9));
 assert.equal(step9.gravity.length,2);
 assert.ok(step9.gravity.every(c=>c.energy===0&&c.decisions>0&&c.finite&&c.s>.015),'Gravity-only opponents');
 assert.ok(step9.motor.every(c=>c.energy>0&&c.finite&&c.s>.015&&c.drive.motor==='small'),'Physical AI motor race');
 assert.ok(step9.motor.some(c=>Math.abs(c.steer)>.002),'Circuit AI steers');
 assert.ok(step9.uphill.every(c=>c.energy>0&&c.s>.005),'Uphill motors and climb');
 assert.ok(step9.timed.started&&step9.timed.solo&&step9.timed.history&&step9.testSolo,'Solo mode and persistent result');
 assert.ok(step9.timed.done&&step9.timed.splits.length===4&&step9.timed.best>0,'Complete timed gravity race '+JSON.stringify(step9.timed));

 // Two live Chromium game instances use the same local HTTP service, not mock state.
 const {createServer}=await import('../online/server.mjs');
 const online=createServer({secret:'browser-ci-only'}).server;online.listen(8766,'127.0.0.1');await new Promise(r=>online.once('listening',r));
 let peer;
 try{
  peer=await browser.newPage({viewport:{width:960,height:540}});peer.on('pageerror',e=>errors.push('peer: '+e.message));
  await peer.goto('http://127.0.0.1:8765/index.html',{waitUntil:'load',timeout:120000});
  await peer.evaluate(async()=>{await window.libraryReady16;await window.rapierReady16;});
  const setup=async(p,name)=>p.evaluate(n=>{
    window.BRICKRACER_ONLINE_URL='http://127.0.0.1:8766';blocks=preset('sport');changed();$('raceOpen').click();$('raceMode19').value='online';$('course').value='classic';$('mode13').value='spatial';resetRace();$('motor17').value='off';$('rack17').checked=false;$('linkSteer17').checked=false;$('wire17').checked=false;$('requireMount17').checked=false;$('susp17').value='off';resetRace();$('name20').value=n;
  },name);
  await setup(page,'CI-HOST');await setup(peer,'CI-GUEST');
  await page.evaluate(()=>window.brickRaceTest.join20(true));const code=await page.evaluate(()=>window.brickRaceTest.onlineState20().room?.code);assert.ok(code,'host room created');
  await peer.evaluate(async code=>{$('code20').value=code;await window.brickRaceTest.join20(false);},code);
  await page.evaluate(()=>window.brickRaceTest.action20('ready',{ready:true}));await peer.evaluate(()=>window.brickRaceTest.action20('ready',{ready:true}));
  await page.evaluate(()=>window.brickRaceTest.action20('poll'));
  const started=await page.evaluate(()=>window.brickRaceTest.action20('start'));assert.equal(started.phase,'race');
  await peer.waitForFunction(()=>window.brickRaceTest.onlineState20().started,{timeout:15000});
  await page.waitForFunction(()=>{const T=window.brickRaceTest,r=T.onlineState20().room;return r?.players?.every(p=>p.progress>.015)&&T.remoteRacers20().length===1;},null,{timeout:45000});
  const onlineReport=await page.evaluate(()=>{const T=window.brickRaceTest,r=T.onlineState20().room;return {players:r.players.map(p=>({name:p.name,progress:p.progress,pose:!!p.pose})),remote:T.remoteRacers20().length,local:T.inspect17().cars.length,start:r.startAt};});
  const otherReport=await peer.evaluate(()=>({start:window.brickRaceTest.onlineState20().room?.startAt,local:window.brickRaceTest.inspect17().cars.length}));
  assert.equal(onlineReport.local,1);assert.equal(otherReport.local,1);assert.equal(onlineReport.start,otherReport.start);assert.ok(onlineReport.players.every(p=>p.progress>.015&&p.pose));console.log('Step 10 two live online clients '+JSON.stringify(onlineReport));
  await page.evaluate(()=>window.brickRaceTest.leaveOnline20());await peer.evaluate(()=>window.brickRaceTest.leaveOnline20());
  await page.evaluate(()=>{$('raceBack').click();$('raceMode19').value='race';});
 }finally{await peer?.close();online.close();}

 // Step 11: operate the actual workshop, persist a vehicle, generate geometry, run a custom course.
 const workshop=await page.evaluate(async()=>{
  const T=window.brickRaceTest;
  blocks=preset('sport');changed();$('openWorkshop21').click();
  const id=T.saveTrack21({name:'CI-Strecke',segments:[{length:1.6,grade:24,curve:0,bump:0,surface:'asphalt'},{length:1.6,grade:18,curve:0,bump:0,surface:'sand'}]});
  const track=structuredClone(savedTrack21[id]);$('tabVehicle21').click();
  $('motor17').value='off';$('gear17').value='reduction';
  const car=await T.storeVehicle21({name:'CI-Wagen',description:'Test',model:ldPack(blocks),config:settingsUI17()});
  const expected=blocks.length;blocks=preset('six');changed();await T.loadVehicle21(car.id);
  const loaded=blocks.length===expected&&$('gear17').value==='reduction';$('tabManual21').click();
  const m=T.generateManual21(),n=m.plan.steps.length;
  $('lastManual21').click();
  const pix=$('manualPreview21').getContext('2d').getImageData(0,0,800,400).data;let colored=0;for(let i=0;i<pix.length;i+=4)if(pix[i]!==17||pix[i+1]!==28||pix[i+2]!==37)colored++;
  const manual={steps:n,unique:new Set(m.plan.steps.map(s=>s.part)).size,parts:m.plan.bom.reduce((v,r)=>v+r.count,0),faces:m.faces.length,colored};
  $('close21').click();$('raceOpen').click();cancelAnimationFrame(raceRAF);
  $('raceMode19').value='time';$('mode13').value='spatial';$('course').value=id;
  $('motor17').value='off';$('rack17').checked=false;$('linkSteer17').checked=false;$('wire17').checked=false;$('requireMount17').checked=false;$('susp17').value='off';resetRace();T.setEngine16('own');
  const {cars,course}=T.inspect17(),c=cars[0];for(let i=0;i<600&&!c.done&&!c.fail;i++)T.spatialTick14(cars,course,1/120,0,true);
  const race={progress:c.s,done:c.done,fail:c.fail,finite:c.spatial14?.p.every(Number.isFinite),sand:T.customSurface21(course,[0,0,2]).name,slope:track14(course,0,2).y};
  $('raceMode19').value='online';resetRace();const onlineGuard=$('course').value==='classic';$('raceMode19').value='time';$('raceBack').click();
  return {id,carId:car.id,expected,loaded,manual,race,onlineGuard,track};
 });
 console.log('Step 11 workshop '+JSON.stringify(workshop));
 assert.ok(workshop.loaded&&workshop.manual.steps===workshop.expected&&workshop.manual.unique===workshop.expected&&workshop.manual.parts===workshop.expected&&workshop.manual.faces>0&&workshop.manual.colored>0,'Vehicle reload and visual graph assembly');
 assert.ok(workshop.race.finite&&workshop.race.progress>.1&&workshop.race.sand==='Sand'&&workshop.race.slope<-.1,'Custom course physical drive');
 assert.ok(workshop.onlineGuard,'Custom courses excluded from online room rules');
 await page.reload({waitUntil:'load',timeout:120000});
 const persisted=await page.evaluate(async ({id,carId})=>{await window.libraryReady16;const T=window.brickRaceTest;return {track:!!courses[id],vehicle:(await T.getVehicle21(carId))?.name};},workshop);
 assert.deepEqual(persisted,{track:true,vehicle:'CI-Wagen'});

 // Final acceptance: phone portrait + landscape, actual simultaneous CDP touch contacts,
 // persistent graphics quality, start/reset/return and visible editor/race.
 const phone=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 phone.on('pageerror',e=>errors.push('mobile: '+e.message));
 try{
  await phone.goto('http://127.0.0.1:8765/index.html',{waitUntil:'load',timeout:120000});
  await phone.evaluate(async()=>{await window.libraryReady16;await window.rapierReady16;});
  await phone.evaluate(()=>{blocks=preset('sport');changed();$('raceOpen').click();$('raceMode19').value='time';$('mode13').value='spatial';$('course').value='classic';$('motor17').value='off';$('rack17').checked=false;$('linkSteer17').checked=false;$('wire17').checked=false;$('requireMount17').checked=false;$('susp17').value='off';resetRace();});
  const portrait=await phone.evaluate(()=>{const r=$('raceCanvas').getBoundingClientRect(),t=$('touchRace22').getBoundingClientRect();return {w:r.width,h:r.height,touch:t.width,compact:overlay.classList.contains('compact22'),visible:getComputedStyle($('touchRace22')).display!=='none',fits:t.right<=innerWidth+1&&t.bottom<=innerHeight+1};});
  assert.ok(portrait.compact&&portrait.visible&&portrait.fits&&portrait.w>300&&portrait.h>400,'Portrait playable layout');
  await phone.tap('#settings22');assert.ok(await phone.locator('#quality22').isVisible(),'Mobile setup drawer');
  await phone.locator('#quality22').selectOption('low');
  await phone.tap('#settings22');
  await phone.setViewportSize({width:852,height:393});
  await phone.waitForTimeout(300);
  const landscape=await phone.evaluate(()=>{const c=$('raceCanvas').getBoundingClientRect(),t=$('touchRace22').getBoundingClientRect();return {w:c.width,h:c.height,fits:t.right<=innerWidth+1&&t.bottom<=innerHeight+1,visible:getComputedStyle($('touchRace22')).display!=='none',profile:window.brickRaceTest.graphics22()};});
  assert.ok(landscape.visible&&landscape.fits&&landscape.w>600&&landscape.h>250,'Landscape playable layout');
  assert.equal(landscape.profile.level,'low');assert.ok(landscape.profile.pixels<=850000,'Pixel budget respected');
  const pad=await phone.locator('#steerPad22').boundingBox(),gas=await phone.locator('#gas22').boundingBox(),brake=await phone.locator('#brake22').boundingBox();
  const cdp=await phone.context().newCDPSession(phone),p1={x:pad.x+pad.width*.17,y:pad.y+pad.height*.5,id:1},p2={x:gas.x+gas.width*.5,y:gas.y+gas.height*.5,id:2},p3={x:brake.x+brake.width*.5,y:brake.y+brake.height*.5,id:3};
  async function send(type,touchPoints){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});}
  await send('touchStart',[p1]);await send('touchStart',[p1,p2]);
  const held=await phone.evaluate(()=>window.brickRaceTest.input22());assert.ok(held.actual.steer<-.4&&held.actual.throttle===1&&!held.actual.brake,'Actual two-finger steer + gas');
  await send('touchStart',[p1,p2,p3]);const braking=await phone.evaluate(()=>window.brickRaceTest.input22());assert.ok(braking.actual.steer<-.4&&braking.actual.brake&&braking.actual.throttle===0,'Actual brake priority with three fingers');
  await send('touchEnd',[]);const released=await phone.evaluate(()=>window.brickRaceTest.input22());assert.deepEqual(released.actual,{steer:0,throttle:0,brake:false},'All inputs released');
  await phone.tap('#start22');assert.ok(await phone.evaluate(()=>running),'Mobile start');
  await phone.tap('#reset22');assert.ok(await phone.evaluate(()=>!running),'Mobile reset');
  await phone.tap('#raceBack');assert.ok(await phone.evaluate(()=>overlay.hidden),'Mobile return to 3D editor');
  await phone.reload({waitUntil:'load',timeout:120000});
  assert.equal(await phone.evaluate(()=>window.brickRaceTest.graphics22().mode),'low','Graphics selection persists');
  console.log('Step 12 phone acceptance '+JSON.stringify({portrait,landscape,held,braking,released}));
 }finally{await phone.close();}

 assert.deepEqual(errors,[]);
 assert.ok(dogJoiner.model&&fullDog.model&&fullRack.model,'Step 7 release gate: original split output and complete rack linkage must both pass; dog='+JSON.stringify(dogJoiner.counters)+' rack='+JSON.stringify(fullRack.counters||fullRack.guide?.counters));
 console.log('Browser integration passed');
}finally{await browser?.close();server.kill();}
