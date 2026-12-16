function makeDogbox17(){
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>Math.hypot(...a);
 const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 function clutchTeeth(name){
  const n=String(name||"").replace(/\s*·\s*[a-z0-9_.-]+$/i,"").trim().replace(/\s+/g," ");
  const m=/^Technic Gear (12|16|20|24) Tooth(?: Double Bevel)? with Clutch(?: on (?:Both Sides|One Side)| Smooth)?$/i.exec(n);
  return m?Number(m[1]):null;
 }
 function identify(name){
  const s=String(name||"").replace(/\s*·\s*[a-z0-9_.-]+$/i,"").trim();
  if(/^Technic Transmission Driving Ring(?:\s+3L|\s+2L with\s+8 Teeth)?$/i.test(s))return "ring";
  if(/^Technic Axle Joiner\s+[23]L with Ridges for Driving Ring$/i.test(s))return "sleeve";
  if(/^(?:Technic (?:Transmission )?Changeover Catch|Technic Changeover Catch Fork)/i.test(s))return "fork";
  return null;
 }
 function validate({input,output,ring,sleeve,pairs,parts,fork}){
  if(!Number.isInteger(input)||!Number.isInteger(output)||input===output||!ring||!sleeve||!Array.isArray(pairs)||pairs.length!==2||!Array.isArray(parts)||!Number.isInteger(fork))return null;
  const u=ring.axis,c=ring.center;
  if(!vector(u)||!vector(c)||Math.abs(norm(u)-1)>.001||Math.abs(u[0])<.999||!(ring.width>.004&&ring.width<.032)||!vector(sleeve.center)||!vector(sleeve.axis)||Math.abs(dot(sleeve.axis,u))<.999)return null;
  const d=sub(sleeve.center,c),dz=dot(d,u);
  if(norm(d.map((v,i)=>v-dz*u[i]))>.0005||Math.abs(dz)>.002)return null;
  const gears=[];
  for(const p of pairs){
   const a=p.driver,b=p.driven;
   if(!a||!b||a.shaft!==input||b.shaft!==output||!vector(a.center)||!vector(b.center)||!vector(a.axis)||!vector(b.axis)||Math.abs(dot(u,b.axis))<.999||Math.abs(dot(a.axis,u))<.999||!(a.teeth>0&&b.teeth>0&&b.width>0))return null;
   const q=sub(b.center,c),z=dot(q,u),rad=norm(q.map((v,i)=>v-z*u[i]));
   const gap=Math.abs(z)-(ring.width+b.width)/2;
   if(rad>.0005||gap<-.0004||gap>.008||Math.abs(z)<.004)return null;
   const travel=Math.sign(z)*(Math.max(0,gap)+.001);
   gears.push({driver:a,driven:b,ratio:b.teeth/a.teeth,travel,stage:[{driver:a.teeth,driven:b.teeth,efficiency:.9}]});
  }
  if(gears[0].travel*gears[1].travel>=0||Math.abs(gears[0].ratio-gears[1].ratio)<1e-8||new Set(gears.flatMap(g=>[g.driver.id,g.driven.id])).size!==4)return null;
  gears.sort((a,b)=>b.ratio-a.ratio);
  return {input,output,ring,sleeve,fork,low:gears[0],high:gears[1],parts:[...new Set(parts)]};
 }
 function active(rig,parts){return !!rig&&(!parts||rig.parts.every(i=>parts[i]));}
 function engagement(rig,shift){
  if(!rig||!shift)return {stage:null,offset:0,ratio:0,factor:0};
  const gear=g=>g==="dogLow"?rig.low:g==="dogHigh"?rig.high:null;
  const old=gear(shift.gear);
  if(!shift.target)return old?{stage:old.stage,offset:old.travel,ratio:old.ratio,factor:1}:{stage:null,offset:0,ratio:0,factor:0};
  const next=gear(shift.target),t=Math.max(0,Math.min(.35,shift.elapsed));
  // Disengage the old dog, traverse neutral, engage the opposite dog. Never engage both.
  if(t<.12)return {stage:null,offset:(old?.travel||0)*(1-t/.12),ratio:0,factor:0};
  if(t<.20||!next)return {stage:null,offset:0,ratio:0,factor:0};
  const f=(t-.20)/.15;
  return {stage:next.stage,offset:next.travel*f,ratio:next.ratio,factor:f};
 }
 return {clutchTeeth,identify,validate,active,engagement};
}
export const dogbox17=makeDogbox17();
