// Step 9: deterministic driver decisions and race scoring. No car position, speed,
// traction or mass is changed by the planner. SI units and simulation time.
function makeRace19(){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),safe=x=>Number.isFinite(x)?x:0;
 const levels={rookie:{reaction:.24,lookahead:.21,margin:.53,avoid:.25,steerRate:1.9},club:{reaction:.10,lookahead:.16,margin:.72,avoid:.38,steerRate:3.1},expert:{reaction:.045,lookahead:.125,margin:.85,avoid:.50,steerRate:4.5}};
 const relative=(d,lap)=>lap?d-Math.round(d/lap)*lap:d;
 const driveFor=(course,profile)=>course==='circuit18'||course==='uphill18'?{motor:'small',gear:profile==='offroad'?'crawler':'reduction'}:{motor:'off',gear:'direct'};
 function chooseLane({current,home,half,carHalf=.035,others=[],lap,progress,speed,avoid=.35}){
  const limit=Math.max(0,half-carHalf-.015),base=clamp(home,-limit,limit),now=clamp(current,-limit,limit);
  const ahead=others.map(o=>({...o,d:relative(o.s-progress,lap)})).filter(o=>o.d>-.11&&o.d<avoid+speed*.25);
  let candidates=[base,now,-limit,-limit*.5,0,limit*.5,limit],best=now,cost=Infinity;
  for(const l of candidates){let score=Math.abs(l-base)*.55+Math.abs(l-now)*.8;
   for(const o of ahead){const gap=Math.abs(l-o.l)-(carHalf+(o.half??.035));if(gap<.035)score+=Math.max(0,.035-gap)*18*(1-Math.max(0,o.d)/(avoid+speed*.25));}
   if(score<cost){best=l;cost=score;}
  }return best;
 }
 function command({level='club',speed=0,mu=.65,curvature=0,surface='Asphalt',distance=Infinity,closing=0,powered=false,slip=0,air=false}){
  const p=levels[level]||levels.club,s=Math.abs(speed),grip=Math.max(0,mu);
  let target=curvature>.003?Math.sqrt(grip*9.81*p.margin/curvature):Infinity;
  // Conservative route planning on uneven surfaces. The terrain itself still
  // determines the actual acceleration, contact force and resulting speed.
  if(surface==='Steine')target=Math.min(target,1.65*Math.sqrt(p.margin));
  if(surface==='Sand')target=Math.min(target,1.55*Math.sqrt(p.margin));
  if(surface==='Rampe')target=Math.min(target,1.85*Math.sqrt(p.margin));
  if(Number.isFinite(distance)&&closing>0){
   const buffer=.075+closing*p.reaction;
   target=Math.min(target,Math.max(0,s-closing+Math.max(0,distance-buffer)*2.8));
  }
  const brake=air?0:Number.isFinite(target)?clamp((s-target)/Math.max(.16,target*.22),0,1):0;
  let throttle=powered&&!air?Number.isFinite(target)?clamp((target-s)*1.6+.16,0,1):1:0;
  if(brake>0)throttle=0;
  if(Math.abs(slip)>.26)throttle*=clamp(1-(Math.abs(slip)-.26)*.55,.18,1);
  return {throttle,brake,target:Number.isFinite(target)?target:null};
 }
 function steer({error,lookahead,wheelbase,old=0,dt=.01,level='club'}){
  const p=levels[level]||levels.club,want=clamp(Math.atan2(2*Math.max(.015,wheelbase)*Math.sin(error),Math.max(.035,lookahead)),-.42,.42);
  return clamp(old+clamp(want-old,-p.steerRate*dt,p.steerRate*dt),-.42,.42);
 }
 // Passive wheel brake impulse; cannot spin a stopped wheel backwards or add kinetic energy.
 function brakeImpulse({omega,J,torque,amount,dt}){if(![omega,J,torque,amount,dt].every(Number.isFinite)||J<=0||torque<0||dt<=0)return 0;return -Math.sign(omega)*Math.min(Math.abs(omega)*J,torque*clamp(amount,0,1)*dt);}
 function checkpoints(course){if(course.lap18&&course.laps18)return Array.from({length:course.laps18},(_,i)=>(i+1)*course.lap18);return [course.length*.25,course.length*.5,course.length*.75,course.length];}
 function splits(previous,marks,from,to,t0,t1){let out=previous.slice();if(to<=from||t1<t0)return out;while(out.length<marks.length){const d=marks[out.length];if(d>to||d<from-1e-8)break;const at=t0+(t1-t0)*clamp((d-from)/(to-from),0,1);out.push({distance:d,time:at,segment:at-(out.at(-1)?.time||0)});}return out;}
 function rank(rows){return rows.slice().sort((a,b)=>{const aStatus=a.done&&!a.fail?0:a.fail?2:1,bStatus=b.done&&!b.fail?0:b.fail?2:1;return aStatus-bStatus||(aStatus===0?safe(a.time)-safe(b.time):safe(b.s)-safe(a.s))||(a.grid??0)-(b.grid??0);});}
 function summarize(cars){return rank(cars).map((c,i)=>({place:i+1,name:c.name,done:!!c.done&&!c.fail,reason:c.fail||null,distanceM:safe(c.s),timeS:safe(c.time),peakKmh:safe(c.peak)*3.6,damage:c.damageCount||0,lost:c.lostCount||0,splits:c.splits19||[],energyJ:safe(c.spatial14?.power17?.joules)}));}
 function saveHistory(history,r,max=40){if(!r?.id||!Array.isArray(r.rows)||!r.rows.length)return Array.isArray(history)?history:[];return [r,...(Array.isArray(history)?history:[]).filter(x=>x?.id!==r.id)].slice(0,max);}
 function personalBest(history,key){return (Array.isArray(history)?history:[]).filter(r=>r?.key===key&&r?.mode==='time'&&r.rows?.[0]?.done&&Number.isFinite(r.rows[0].timeS)&&r.rows[0].timeS>0).reduce((a,r)=>a===null? r.rows[0].timeS:Math.min(a,r.rows[0].timeS),null);}
 return {levels,relative,driveFor,chooseLane,command,steer,brakeImpulse,checkpoints,splits,rank,summarize,saveHistory,personalBest};
}
export const race19=makeRace19();
