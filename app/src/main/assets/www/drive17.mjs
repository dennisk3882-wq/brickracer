import {mechanics17} from './mechanics17.mjs';
function makeDrive17(mechanics){
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const profiles={small:{voltage:9,resistance:12,kt:.008,ke:.008,maxCurrent:.55},large:{voltage:9,resistance:6,kt:.014,ke:.014,maxCurrent:1.2}};
 const gears={direct:[],reduction:[{driver:12,driven:36,efficiency:.9}],crawler:[{driver:8,driven:24,efficiency:.9},{driver:12,driven:36,efficiency:.9}],speed:[{driver:20,driven:12,efficiency:.9}]};
 function candidates(name){
   const s=String(name||"");
   if(/\b(?:motor|micromotor)\b/i.test(s)&&!/cover|holder|bracket|housing|fake|engine|cylinder|piston|sticker/i.test(s))return "motor";
   if(/\bdifferential\b/i.test(s))return "differential";
   if(/\b(?:gear rack|steering rack|steering arm|steering hub|steering knuckle)\b/i.test(s))return "steering";
   if(/\b(?:shock absorber|spring|suspension arm)\b/i.test(s))return "suspension";
   if(/^Technic Gear\b/i.test(s))return "gear";
   if(/\b(?:battery box|rechargeable battery|power supply)\b/i.test(s))return "battery";
   return null;
 }
 function rearGroups(wheels,groups){
   if(wheels.length<2)return [];
   const lo=Math.min(...wheels.map(w=>w.local[2])),hi=Math.max(...wheels.map(w=>w.local[2]));
   if(hi-lo<.005)return [];
   const rear=wheels.map((w,i)=>({w,i})).filter(({w})=>!w.disabled15&&w.local[2]<=lo+(hi-lo)*.25).sort((a,b)=>a.w.local[0]-b.w.local[0]);
   if(rear.length!==2||rear[1].w.local[0]-rear[0].w.local[0]<.005)return [];
   const ids=rear.map(({i})=>groups.findIndex(g=>g.wheels.includes(i)));
   return ids.every(i=>i>=0)?ids:[];
 }
 function steerAngles(wheels,angle){
   const active=wheels.filter(w=>!w.disabled15),out=wheels.map(()=>0);
   if(active.length<3)return out;
   const zs=active.map(w=>w.local[2]),hi=Math.max(...zs),lo=Math.min(...zs),wb=hi-lo;
   if(wb<.005)return out;
   const front=active.filter(w=>w.local[2]>hi-wb*.25);
   if(front.length!==2){for(const w of front)out[wheels.indexOf(w)]=angle;return out;}
   front.sort((a,b)=>a.local[0]-b.local[0]);const track=front[1].local[0]-front[0].local[0];
   if(track<.005)return out;
   const a=clamp(angle,-Math.atan(wb/(track*.51)),Math.atan(wb/(track*.51)));
   const pair=mechanics.ackermann(a,wb,track);
   out[wheels.indexOf(front[0])]=pair.left;out[wheels.indexOf(front[1])]=pair.right;return out;
 }
 function advance({omega,inertia,indices,throttle,profile,gear,remaining,dt,supply}){
   const original=profiles[profile],params=original&&supply?{...original,voltage:Math.max(.001,supply.voltage),maxCurrent:Math.min(original.maxCurrent,supply.maxCurrent)}:original,stages=Array.isArray(gear)?gear:gears[gear];
   if(!params||!stages||!Number.isFinite(remaining)||remaining<0||!Number.isFinite(dt)||dt<=0||!Number.isFinite(throttle))throw new RangeError("drive configuration");
   const result={omega:omega.slice(),torque:0,current:0,power:0,joules:0,remaining};
   if(!indices.length||indices.length>2||new Set(indices).size!==indices.length||indices.some(i=>!Number.isInteger(i)||i<0||i>=omega.length||!Number.isFinite(omega[i])||!Number.isFinite(inertia[i])||inertia[i]<=0)||remaining===0||throttle===0)return result;
   const {ratio}=mechanics.gearTrain(stages);
   const duty=clamp(throttle,-1,1)*Math.sign(ratio);
   const share=1/indices.length,old=indices.reduce((s,i)=>s+omega[i]*share,0);
   const h=Math.min(dt,remaining/(params.voltage*params.maxCurrent));
   const compliance=indices.reduce((s,i)=>s+share*share/inertia[i],0);
   // Implicit wheel-shaft torque: remains stable for very small wheel inertia.
   const at=x=>mechanics.axleMotor({omega:x,throttle:duty,stages,params});
   let bound=params.kt*params.maxCurrent*Math.abs(ratio);
   let lo=-bound,hi=bound;
   for(let j=0;j<40;j++){const t=(lo+hi)/2;if(t>at(old+t*h*compliance).outputTorque)hi=t;else lo=t;}
   const torque=(lo+hi)/2, motor=at(old+torque*h*compliance);
   for(const i of indices)result.omega[i]+=torque*share*h/inertia[i];
   result.torque=torque;result.current=motor.current;result.power=motor.electricalPower;
   result.joules=Math.min(remaining,Math.max(0,motor.electricalPower*h));result.remaining=remaining-result.joules;return result;
 }
 return {profiles,gears,candidates,rearGroups,steerAngles,advance};
}
export const drive17=makeDrive17(mechanics17);
