function makeRackLink17(){
 const flat=p=>[p[0],p[2]],sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),dist=(a,b)=>Math.hypot(...sub(a,b));
 const angle=(a,b)=>Math.atan2(a[1]*b[0]-a[0]*b[1],a[0]*b[0]+a[1]*b[1]);
 function validate(r){
  if(!r||!r.left||!r.right||!Array.isArray(r.parts)||!Number.isFinite(r.maxTravel)||r.maxTravel<=0||r.left.hub===r.right.hub||r.left.rod===r.right.rod||r.left.wheel===r.right.wheel)return null;
  const sides=[r.left,r.right];
  if(!sides.every(q=>[q.pivot,q.tip,q.end].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))&&Math.abs(q.tip[1]-q.end[1])<.001&&dist(flat(q.pivot),flat(q.tip))>.003&&dist(flat(q.tip),flat(q.end))>.004))return null;
  if(r.right.pivot[0]-r.left.pivot[0]<.008||r.right.end[0]-r.left.end[0]<.004)return null;
  return {...r,parts:[...new Set(r.parts)],maxTravel:Math.min(.02,r.maxTravel)};
 }
 function solveSide(q,travel){
  const P=flat(q.pivot),T=flat(q.tip),E0=flat(q.end),E=add(E0,[travel,0]),R=dist(P,T),L=dist(T,E0),d=dist(E,P);
  if(d<1e-9||d>R+L||d<Math.abs(R-L))return null;
  const u=sub(E,P).map(v=>v/d),x=(R*R+d*d-L*L)/(2*d),h=Math.sqrt(Math.max(0,R*R-x*x));if(h<.0001)return null;
  const C=add(P,u.map(v=>v*x)),v=[-u[1]*h,u[0]*h];
  const options=[add(C,v),sub(C,v)].map(tip=>({tip,angle:angle(sub(T,P),sub(tip,P))})).sort((a,b)=>Math.abs(a.angle)-Math.abs(b.angle));
  const result=options[0];if(Math.abs(result.angle)>.65)return null;
  return {...result,end:E,rodAngle:angle(sub(T,E0),sub(result.tip,E))};
 }
 function solve(r,travel){if(!r||!Number.isFinite(travel)||Math.abs(travel)>r.maxTravel+1e-9)return null;const left=solveSide(r.left,travel),right=solveSide(r.right,travel);return left&&right?{travel,left,right}:null;}
 function active(r,parts,wheels){return !!r&&(!parts||r.parts.every(i=>parts[i]))&&!wheels?.[r.left.wheel]?.disabled15&&!wheels?.[r.right.wheel]?.disabled15;}
 return {validate,solve,active};
}
export const rackLink17=makeRackLink17();
