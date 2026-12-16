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

 const ports=await page.evaluate(async()=>{
  const ids=['6540b','41894','41895','32069','32186','43093','11214','3749','32316','32524','32523','2792','2819','6553','6571','6572','6574','32170','87082','58118','60656','58124c01','58120c01','58121','99499','84599'];
  const out=[];
  for(const id of ids){
   const item=LD.catalog.find(p=>p.id===id);if(!item){out.push({id,missing:true});continue;}
   try{const t=await ldMesh(item);ldRegister(t);const bounds=localBounds12(t);out.push({id,name:t.name,bounds,ports:t.shadow.map(q=>({type:q.type,gender:q.gender,p:q.p.map((v,k)=>+(v*S09[k]*1000).toFixed(2)),axis:q.axis.map(x=>+x.toFixed(3)),sections:q.sections,group:q.group,placement:q.placement,center:q.center,length:q.length})).slice(0,40)});}catch(e){out.push({id,error:e.message});}
  }
  return out;
 });
 for(const p of ports)console.log('PART17 '+JSON.stringify(p));

 assert.deepEqual(errors,[]);
 console.log('Browser integration passed');
}finally{await browser?.close();server.kill();}
