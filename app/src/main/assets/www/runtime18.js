// Step 8: connect the original six race/test formats to the existing vehicle integrator.
Object.assign(courses,tracks18.definitions);
for(const [id,c] of Object.entries(tracks18.definitions)){
 const option=document.createElement('option');option.value=id;option.textContent=c.label18;$('course').append(option);
}
const trackOld18=track14;
track14=function(course,x,z){
 const t=trackOld18(course,x,z);
 if(course.kind18==='offroad'){
  const e=.001,h=tracks18.terrain(x,z),dx=(tracks18.terrain(x+e,z)-tracks18.terrain(x-e,z))/(2*e),dz=(tracks18.terrain(x,z+e)-tracks18.terrain(x,z-e))/(2*e);
  return {...t,y:t.y+h,normal:norm([t.normal[0]/t.normal[1]-dx,1,t.normal[2]/t.normal[1]-dz])};
 }
 return t;
};
function pathContact18(b,course,p,radius=0){
 const a=tracks18.project(course.path18,p,b.progress18??0),off=Math.abs(a.l)>course.width18/2;
 // Free flight outside the road; the underside is not an invisible supporting ceiling.
 if(off||a.height<-.075)return {gap:1,n:a.n,p,off:true};
 return {gap:a.height-radius,n:a.n,p:sub(p,mul(a.n,radius)),off:false};
}
const contactOld18=contact14;contact14=function(b,course,p,radius=0){
 return course.path18?pathContact18(b,course,p,radius):contactOld18(b,course,p,radius);
};
const bodyOld18=roadBodyContacts15;roadBodyContacts15=function(c,course){
 if(!course.path18&&course.kind18!=='crash')return bodyOld18(c,course);
 const b=c.spatial14,contacts=course.path18?[]:bodyOld18(c,course),keys=new Set();
 for(const h of b.bodyHull15||[]){
  if(c.structure&&!c.structure.active[h.id])continue;
  const box=partBox15(b,h);
  const center=world11(b,box.offset),radius=Math.hypot(...h.half);
  if(course.path18){let g=tracks18.project(course.path18,center,b.progress18??0);if(g.height>radius+.002||Math.abs(g.l)>course.width18/2+radius)continue;}else if(center[2]+radius<course.wall18-.002)continue;
  for(const p of corners11(box)){
   const q=course.path18?pathContact18(b,course,p):{gap:course.wall18-p[2],n:[0,0,-1],p,off:false};
   if(q.gap>=.001||(!course.path18&&(p[1]<-.1||Math.abs(p[0]-.1875)>.8)))continue;
   const key=p.map(v=>Math.round(v*4000)).join(',');if(keys.has(key))continue;keys.add(key);
   contacts.push({...q,r:sub(p,b.p),N:0,T:[0,0,0],wall18:!course.path18});
  }
 }
 return contacts.sort((a,b)=>a.gap-b.gap).slice(0,16);
};
function surface18(course,p){return tracks18.surface(course,p?.[2]??0);}
const frictionOld18=tireFriction15;tireFriction15=function(b,cc,mu,course){return frictionOld18(b,cc,mu,course)*surface18(course,cc.p).mu;};
const poseOld18=pose14;
pose14=function(c,course,lane=0,opt={}){
 const b=poseOld18(c,course,lane,opt);if(!b)return b;
 if(course.path18){
  const g=tracks18.geometry(0,course.path18),pitch=-Math.atan2(g.f[1],Math.hypot(g.f[0],g.f[2])),yaw=Math.atan2(g.f[0],g.f[2]);
  b.q=qmul11([Math.cos(yaw/2),0,Math.sin(yaw/2),0],[Math.cos(pitch/2),Math.sin(pitch/2),0,0]);
  b.lane18=course.path18==='circuit'?lane-.1875:0;b.progress18=0;
  b.p=add(add(g.p,mul(g.side,b.lane18)),add(mul(g.n,.0003+(opt.height??0)),qrot11(b.q,b.localCG)));
  b.v=opt.v||[0,0,0];
 }
 if(course.kind18==='crash'){
  const speed=Number($('crashSpeed18')?.value)||2;b.v=[0,0,speed];b.crash18={launch:speed,hit:false,impact:null,after:0};
 }
 return b;
};
function steerDemand18(b,course,steering,assist,old){
 if(!course.path18)return old;
 if(!assist)return clamp14(steering*.35,-.42,.42);
 const g=tracks18.project(course.path18,b.p,b.progress18??0),goal=tracks18.geometry(g.s+.21,course.path18);
 const target=add(goal.p,mul(goal.side,b.lane18||0)),d=sub(target,b.p),f=qrot11(b.q,[0,0,1]),right=qrot11(b.q,[1,0,0]);
 return clamp14(Math.atan2(dot(d,right),Math.max(.06,dot(d,f)))*1.5,-.42,.42);
}
function upDot18(b,course,up){return course.path18?dot(up,tracks18.project(course.path18,b.p,b.progress18??0).n):up[1];}
function progress18(c,course,oldP,h){
 const b=c.spatial14;if(!course.path18){
  c.s=clamp14(b.p[2],0,course.length);
  if(course.kind18==='crash')return;
  if(oldP[2]<course.length&&b.p[2]>=course.length){c.time=b.t-h+h*(course.length-oldP[2])/(b.p[2]-oldP[2]);c.done=true;c.s=course.length;}
  return;
 }
 const old=b.progress18??0,g=tracks18.project(course.path18,b.p,old);
 const advance=g.s-old;
 // A branch change is invalid; a lap is earned only by continuous forward travel.
 if(Math.abs(advance)<.22){b.progress18=g.s;c.s=clamp14(g.s,0,course.length);}
 if(old<course.length&&b.progress18>=course.length){c.time=b.t;c.done=true;c.s=course.length;}
}
function outside18(b,course){
 if(course.path18){const g=tracks18.project(course.path18,b.p,b.progress18??0);return g.dist>.48||b.progress18<-.3;}
 return b.p[1]<track14(course,b.p[0],b.p[2]).y-.5||Math.abs(b.p[0]-track14(course,0,b.p[2]).mid-.1875)>1.3||b.p[2]<-.8;
}
function crashResult18(c,course,oldV,h,bodyContacts){
 if(course.kind18!=='crash')return;
 const b=c.spatial14,d=b.crash18;if(!d)return;
 const hit=bodyContacts.some(q=>q.wall18&&q.N>1e-8);
 if(hit&&!d.hit){d.hit=true;d.impact=Math.max(0,oldV[2]);b.events.push({type:'Prallwand',t:b.t,speed:d.impact});}
 if(d.hit){d.after+=h;if(d.after>.30||c.fail){d.complete=true;c.done=!c.fail;c.s=course.wall18;c.time=b.t;}}
 if(b.t>5&&!d.hit){c.fail='Prallwand nicht erreicht';d.complete=true;}
}
const powerOld18=powerStep17;powerStep17=function(c,b,h){
 if(raceCourse.kind18==='crash')return;
 if(c===racers[0]||raceCourse.path18!=='circuit')return powerOld18(c,b,h);
 // Computer contestants use the same virtual DC motor, traction and power budget.
 const group=b.groups.findIndex(g=>g.wheels.some(i=>!b.wheels[i].disabled15));if(group<0)return;
 const p=b.power17;if(!p)return;
 const supply=systems17.battery('nimh',p.remaining,p.current),step=drive17.advance({omega:b.omega,inertia:b.groups.map(g=>g.J),indices:[group],throttle:.34,profile:'small',gear:'reduction',remaining:p.remaining,dt:h,supply});
 b.omega=step.omega;b.power17={...step,joules:p.joules+step.joules};
};
// Draw actual sampled ribbons, the loop, terrain and obstacle, not a decorative image.
function renderTrack18(){
 if(!rc||overlay.hidden||!racers.length)return;
 const course=raceCourse,w=raceCanvas.clientWidth,h=raceCanvas.clientHeight;if(!w||!h)return;
 const dpr=Math.min(devicePixelRatio,2);if(raceCanvas.width!==Math.round(w*dpr)||raceCanvas.height!==Math.round(h*dpr)){raceCanvas.width=Math.round(w*dpr);raceCanvas.height=Math.round(h*dpr);}
 rc.setTransform(dpr,0,0,dpr,0,0);rc.fillStyle='#bad0d4';rc.fillRect(0,0,w,h);
 const focus=$('raceCam').value==='lead'?[...racers].sort((a,b)=>b.s-a.s)[0]:racers[+$('raceCam').value]||racers[0],center=focus.spatial14?.p||[0,0,0],scale=Math.min(w/1.5,h/1.16),k={right:[.83,0,-.55],up:[-.28,.86,-.42],toward:[.47,.51,.71]},faces=[];
 const project=p=>{let q=sub(p,center);return [w*.5+dot(q,k.right)*scale,h*.52-dot(q,k.up)*scale];};
 function poly(pts,col,stroke=false){let m=pts.reduce((a,p)=>add(a,p),[0,0,0]).map(v=>v/pts.length);if(Math.hypot(...sub(m,center))>2.7)return;faces.push({pts,col,stroke,depth:dot(m,k.toward)});}
 if(course.path18){
  const g=(course.renderMesh18??=tracks18.mesh(course,.035)).frames,half=course.width18/2;
  for(let i=1;i<g.length;i++){
   for(let j=0;j<4;j++){let l=-half+j*half/2,u=l+half/2;poly([add(g[i-1].p,mul(g[i-1].side,l)),add(g[i-1].p,mul(g[i-1].side,u)),add(g[i].p,mul(g[i].side,u)),add(g[i].p,mul(g[i].side,l))],i===1||i===g.length-1?(j%2?'#fff':'#111'):i%10===0&&j===0?'#e7e5df':j%2?'#4b5964':'#3e4b56',true);}
  }
 }else{
  let lo=Math.max(-.35,center[2]-1.7),hi=Math.min(course.length+.3,center[2]+1.7);
  for(let z=lo;z<hi;z+=.025){for(let x=-.22;x<.6;x+=.055){let surface=surface18(course,[x,0,z]);poly([[x,track14(course,x,z).y,z],[x+.055,track14(course,x+.055,z).y,z],[x+.055,track14(course,x+.055,z+.025).y,z+.025],[x,track14(course,x,z+.025).y,z+.025]],surface.color,true);}}
  if(course.kind18==='crash'){let z=course.wall18,y=track14(course,0,z).y;for(let i=0;i<8;i++){let x=-.3+i*.125;poly([[x,y,z],[x+.125,y,z],[x+.125,y+.23,z],[x,y+.23,z]],i%2?'#f0c84b':'#242c35',true);}}
 }
 for(const c of racers){
  const b=c.spatial14;if(!b)continue;
  for(const f of c.mesh){const frag=f.dropped10?.fragment15;if(f.dropped10&&!frag)continue;
   const pts=f.points.map(p=>{if(frag)return world11(frag,sub(p,frag.localCG));let q=gearPoint17(c,b,f,p);if(!q&&f.wheelCenter)q=wheelVisual17(b,f,p);return world11(b,sub(q||p,b.localCG));});
   if(pts.length<3)continue;
   const normal=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));if(f.a>=.999&&dot(normal,k.toward)<-1e-8)continue;
   const color=shade(normal,f.raw||f.c.map(x=>x/255),f.mat||matDefaults,k.toward).map(v=>Math.round(v*255));poly(pts,'rgba('+color.join(',')+','+f.a+')');
  }
 }
 faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){rc.beginPath();f.pts.forEach((p,i)=>{const a=project(p);i?rc.lineTo(...a):rc.moveTo(...a);});rc.closePath();rc.fillStyle=f.col;rc.fill();if(f.stroke){rc.strokeStyle='#00000012';rc.lineWidth=.5;rc.stroke();}}
}
const drawOld18=drawRace;drawRace=function(){if(raceCourse?.path18||raceCourse?.kind18)return renderTrack18();return drawOld18();};
const newWorldOld18=newWorld16;newWorld16=function(course){
 const w=newWorldOld18(course),R=rapier16;
 if(course.path18||course.kind18==='offroad'){
  w.world.removeCollider(w.road,true);let geom;
  if(course.path18)geom=tracks18.mesh(course,.02);
  else{
   let verts=[],indices=[],cols=21,n=Math.ceil((course.length+2)/.025);
   for(let i=0;i<=n;i++){let z=-1+i*.025;for(let j=0;j<cols;j++){let x=-.55+j*.075;verts.push(x,track14(course,x,z).y,z);if(i&&j){let a=(i-1)*cols+j-1;indices.push(a,a+cols,a+1,a+1,a+cols,a+cols+1);}}}geom={verts,indices};
  }
  w.road=w.world.createCollider(R.ColliderDesc.trimesh(new Float32Array(geom.verts),new Uint32Array(geom.indices)).setCollisionGroups(group16(4,2)).setFriction(.5).setRestitution(.12));
 }
 if(course.kind18==='crash')w.world.createCollider(R.ColliderDesc.cuboid(.8,.15,.02).setTranslation(.1875,.15,course.wall18+.02).setCollisionGroups(group16(4,2)).setFriction(.5));
 return w;
};
function report18(a=blocks,b=racers[0]?.spatial14){
 const n=analyze(a),ws=n.wheelDetails||n.drive13?.wheels||[],mm=x=>Number.isFinite(x)?x*1000:null;
 const byZ=new Map();for(const w of ws){const z=Math.round(w.center[2]*1000);if(!byZ.has(z))byZ.set(z,[]);byZ.get(z).push(w);}
 const axles=[...byZ].sort((a,b)=>a[0]-b[0]).map(([z,w])=>({positionMM:z,trackMM:mm(Math.max(...w.map(x=>x.center[0]))-Math.min(...w.map(x=>x.center[0]))),wheels:w.length}));
 const load=loadStudy09(a,3,2),cfg=b?.config17||{},selected=cfg.mode==='dog'?dogbox17.engagement(b?.dogbox17,b?.shift17)?.ratio:cfg.mode==='mesh'?b?.route17?.stages?.reduce((r,s)=>r*(s.driven/s.driver),1):({direct:1,reduction:3,crawler:9,speed:.6,neutral:0})[cfg.gear];
 const result={version:18,valid:n.ok,issues:n.issues,massG:n.mass*1000,cgMM:n.cg?.map(mm),cgHeightMM:mm(n.cg?.[1]-(n.ground12??(ws.length?Math.min(...ws.map(w=>w.center[1]-w.r)):0))),wheelCount:ws.length,wheels:ws.map(w=>({diameterMM:mm(w.r*2),widthMM:mm(w.width??AX[a[w.shaft]?.type]?.width),friction:Number($('grip13').value),bearingNm:w.bearing,rollResistance:w.rr})),wheelbaseMM:axles.length>1?axles.at(-1).positionMM-axles[0].positionMM:0,axles,dragCoefficient:n.cd,frontalAreaMM2:n.area*1e6,groundClearanceMM:mm(n.clearance),suspension:{mode:$('susp17').value,geometric:!!cfg.shock,travelMM:b?.susp17?.profiles?.map(q=>mm(q?.travel??suspension17.profiles[$('susp17').value]?.travel))??null,compressionMM:b?.susp17?.compression?.map(mm)??null},transmission:{mode:cfg.mode||'nicht ausgewählt',ratio:Number.isFinite(selected)?selected:null},structure:{factor:3,safety:2,connections:load.edges,unconnected:load.unconnected,peakUtilization:load.stress[0]?.utilization??null,weakest:load.stress.slice(0,5).map(x=>({i:x.i,j:x.j,utilization:x.utilization,capacityN:x.capacity}))},simulation:b?{topSpeedKmh:racers[0]?.peak*3.6,jumps:b.jumps,impactG:b.peakG,broken:racers[0]?.damageCount||0,lostMassG:b.lostMass15*1000,peakSlip:b.peakSlip,crash:b.crash18??null}:null};
 return result;
}
const card18=document.createElement('div');card18.className='raceCard';card18.innerHTML='<h3>Rennstrecke & Fahrzeugprüfstand</h3><div id="courseInfo18" class="sub"></div><label id="crashLabel18">Aufprall-Anlaufgeschwindigkeit <select id="crashSpeed18"><option value="1">1 m/s</option><option value="2" selected>2 m/s</option><option value="3">3 m/s</option></select></label><div class="row"><button id="bench18">Fahrzeug prüfen</button><button id="exportBench18">Prüfbericht speichern</button></div><div id="benchData18" class="sub" style="white-space:pre-line"></div><div id="courseLive18" class="sub"></div>';
$('inspection').parentElement.append(card18);
const fmt18=(x,d=1)=>Number.isFinite(x)?x.toFixed(d):'–';
function showBench18(){const r=report18();$('benchData18').textContent=[
 'Masse: '+fmt18(r.massG)+' g · Schwerpunkt (X/Y/Z): '+(r.cgMM||[]).map(x=>fmt18(x)).join(' / ')+' mm',
 'Schwerpunkthöhe: '+fmt18(r.cgHeightMM)+' mm · Bodenfreiheit: '+fmt18(r.groundClearanceMM)+' mm',
 'Räder: '+r.wheelCount+' · Ø/Breite: '+r.wheels.map(w=>fmt18(w.diameterMM)+'/'+fmt18(w.widthMM)).join(' · ')+' mm',
 'Radstand: '+fmt18(r.wheelbaseMM)+' mm · Spurbreite: '+r.axles.map(x=>fmt18(x.trackMM)).join(' / ')+' mm',
 'Reifenhaftung μ: '+fmt18(r.wheels[0]?.friction,2)+' · Achsreibung: '+r.wheels.map(w=>fmt18(w.bearingNm,7)).join(' / ')+' Nm',
 'Rollwiderstand: '+r.wheels.map(w=>fmt18(w.rollResistance,3)).join(' / ')+' · cW: '+fmt18(r.dragCoefficient,2)+' · Stirnfläche: '+fmt18(r.frontalAreaMM2,0)+' mm²',
 'Federung: '+r.suspension.mode+' · Federweg: '+(r.suspension.travelMM||[]).map(x=>fmt18(x)).join(' / ')+' mm · Getriebe: '+r.transmission.mode+' · Verhältnis '+fmt18(r.transmission.ratio,2)+':1',
 'Verbindungen: '+r.structure.connections+' · Lastprüfung 3 g / Sicherheit 2 · höchste Auslastung '+(r.structure.peakUtilization===null?'–':fmt18(r.structure.peakUtilization*100)+' %'),
 r.valid?'Fahrzeuganalyse: gültig':'Fahrzeuganalyse: '+r.issues?.join('; ')
 ].join('\n');return r;}
$('bench18').onclick=showBench18;$('exportBench18').onclick=()=>{const r=showBench18(),a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}));a.href=url;a.download='BrickRacer-Fahrzeugpruefstand.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
let previousCourse18=null;const resetOld18=resetRace;
resetRace=function(){
 const course=courses[$('course').value];if(course?.path18||course?.kind18)$('mode13').value='spatial';
 const changed=previousCourse18!==course;previousCourse18=course;
 resetOld18();
 if(course?.kind18==='crash'||course?.path18==='stunt')racers.splice(1);
 if((course?.path18==='circuit'||course?.kind18==='uphill')&&changed&&$('motor17').value==='off'){
  $('motor17').value='small';$('gear17').value='reduction';$('driveMode17').value='shaft';$('group17').value='0';for(const c of racers)config17(c);
 }
 $('crashLabel18').hidden=course?.kind18!=='crash';
 $('courseInfo18').textContent=course?.label18||'Bergab- und Sprungstrecken · Schwerkraft';
 $('benchData18').textContent='';updateRaceHUD();drawRace();
};
$('crashSpeed18').onchange=resetRace;
for(const id of ['course','mode13','stiffness15','slide15','grip13','engine16','motor17','driveMode17','group17','ack17','input17','susp17','requireMount17','linkSteer17','wire17','cell17','shock17','rack17','wireBattery17','wireMotor17','wireCable17','wireReverse17'])$(id).onchange=id==='engine16'?()=>{engine16=$('engine16').value;resetRace();}:resetRace;
$('resetRace').onclick=resetRace;
const hudOld18=updateRaceHUD;updateRaceHUD=function(){hudOld18();let c=racers[0],b=c?.spatial14;if(!b)return;let course=raceCourse,t='';
 if(course.path18==='circuit'){let l=tracks18.lapState(c.s,course);t='Runde '+l.lap+'/'+course.laps18+' · Strecke '+fmt18(c.s,2)+' m';}
 if(course.path18==='stunt')t='Looping / Sprung · '+fmt18(c.s,2)+' m · Flugzeit '+fmt18(b.maxAir,3)+' s';
 if(course.kind18==='offroad')t=surface18(course,b.p).name+' · Schlupf '+fmt18(b.peakSlip*100)+' %';
 if(course.kind18==='uphill')t='Steigung '+fmt18(-Math.tan(slopeAt(course,c.s))*100)+' % · Drehmoment '+fmt18(b.power17?.torque,5)+' Nm';
 if(course.kind18==='crash'&&c.fail&&b.crash18?.hit)b.crash18.complete=true;
 if(course.kind18==='crash')t='Prallwand: '+(b.crash18?.hit?'getroffen · '+fmt18(b.crash18.impact*3.6)+' km/h':'bereit')+' · Spitzenlast '+fmt18(b.peakG)+' g · gebrochene Verbindungen '+(c.damageCount||0);
 $('courseLive18').textContent=t;
};
Object.assign(window.brickRaceTest,{tracks18,report18,contact18:contact14,pose14,resetRace,track14,steerDemand18,progress18,outside18});
