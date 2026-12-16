function makeCoupling17(){
 function network(links,reference){
  const adj=new Map(),add=(k,v)=>{if(!adj.has(k))adj.set(k,[]);adj.get(k).push(v)};
  for(const {a,b} of links){
   if(a.shaft===b.shaft||!(a.teeth>0&&b.teeth>0))return null;
   add(a.shaft,{from:a,to:b});add(b.shaft,{from:b,to:a});
  }
  if(!adj.has(reference))return null;
  const factors={[reference]:1},parent=new Map([[reference,null]]),queue=[reference],parts=new Set([reference]),edges=[];
  for(let i=0;i<queue.length;i++){
   const k=queue[i];let back=0;
   for(const e of adj.get(k)||[]){
    const j=e.to.shaft,f=-factors[k]*e.from.teeth/e.to.teeth;
    if(parent.get(k)?.shaft===j){if(++back>1)return null;continue;}
    if(parent.has(j))return null; // Reject all ambiguous or closed loops, even if ratios agree.
    if(!Number.isFinite(f)||Math.abs(f)>10000||Math.abs(f)<.0001||queue.length>=24)return null;
    factors[j]=f;parent.set(j,{shaft:k,from:e.from,to:e.to});queue.push(j);
    parts.add(j);parts.add(e.from.id);parts.add(e.to.id);edges.push(e);
   }
  }
  return {reference,factors,shafts:queue,parts:[...parts],parent,edges};
 }
 function stagesToReference(n,input){
  if(!n?.parent.has(input))return null;
  const stages=[];let s=input;
  while(s!==n.reference){
   const p=n.parent.get(s);if(!p)return null;
   stages.push({driver:p.to.teeth,driven:p.from.teeth,efficiency:.9});s=p.shaft;
  }
  return stages;
 }
 function inertia(members,extra=0){
  if(!Number.isFinite(extra)||extra<0||!members.length||members.some(m=>!Number.isFinite(m.factor)||m.factor===0||!(m.J>0)||!Number.isFinite(m.J)))return null;
  const J=members.reduce((s,m)=>s+m.J*m.factor*m.factor,extra);return J>0&&Number.isFinite(J)?J:null;
 }
 function impulse(speed,J,factor,impulse){return speed+factor*impulse/J;}
 function friction(speed,J,members,h){
  const torque=members.reduce((s,m)=>s+Math.abs(m.factor)*Math.max(0,m.torque||0),0);
  const next=Math.sign(speed)*Math.max(0,Math.abs(speed)-h*torque/J);
  return {speed:next,loss:.5*J*(speed*speed-next*next)};
 }
 function project(members,extra=0,previous=0){
  const J=inertia(members,extra);
  if(J===null)return null;
  const speed=(members.reduce((s,m)=>s+m.J*m.factor*m.omega,0)+extra*previous)/J;
  return {J,speed};
 }
 return {network,stagesToReference,inertia,impulse,friction,project};
}
export const coupling17=makeCoupling17();
