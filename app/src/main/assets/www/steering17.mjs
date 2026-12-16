function makeSteering17(){
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]);
 const rotate=(v,a)=>[v[0]*Math.cos(a)+v[1]*Math.sin(a),-v[0]*Math.sin(a)+v[1]*Math.cos(a)];
 const angle=(a,b)=>Math.atan2(a[1]*b[0]-a[0]*b[1],a[0]*b[0]+a[1]*b[1]);
 const flat=p=>[p[0],p[2]];
 function validate({left,right,rod,parts}){
  if(!left||!right||!Number.isInteger(rod)||!Array.isArray(parts)||left.hub===right.hub||left.wheel===right.wheel)return null;
  if(![left,right].every(q=>[q.pivot,q.tip].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))))return null;
  if(right.pivot[0]-left.pivot[0]<.008||Math.abs(left.pivot[2]-right.pivot[2])>.002||Math.abs(left.tip[1]-right.tip[1])>.001)return null;
  const P=flat(left.pivot),Q=flat(right.pivot),A=flat(left.tip),B=flat(right.tip),r=dist(Q,B),l=dist(P,A),length=dist(A,B);
  if(l<.003||r<.003||length<.005||l>.05||r>.05)return null;
  // Reject dead-center and folded arrangements.
  const arm=sub(B,Q),bar=sub(B,A);if(Math.abs(arm[0]*bar[1]-arm[1]*bar[0])<r*length*.15)return null;
  return {left,right,rod,parts:[...new Set(parts)],length};
 }
 function solve(link,theta){
  if(!link||!Number.isFinite(theta)||Math.abs(theta)>.6)return null;
  const P=flat(link.left.pivot),Q=flat(link.right.pivot),A0=flat(link.left.tip),B0=flat(link.right.tip);
  const A=add(P,rotate(sub(A0,P),theta)),r=dist(Q,B0),L=link.length,d=dist(A,Q);
  if(d<1e-8||d>r+L||d<Math.abs(r-L))return null;
  const u=sub(A,Q).map(x=>x/d),x=(r*r+d*d-L*L)/(2*d),h=Math.sqrt(Math.max(0,r*r-x*x));
  if(h<.0002)return null;
  const C=add(Q,u.map(v=>v*x)),perp=[-u[1]*h,u[0]*h],points=[add(C,perp),sub(C,perp)];
  const solutions=points.map(B=>({B,right:angle(sub(B0,Q),sub(B,Q))})).sort((a,b)=>Math.abs(a.right)-Math.abs(b.right));
  const result=solutions[0];if(Math.abs(result.right)>.65)return null;
  return {left:theta,right:result.right,A,B:result.B,rodAngle:angle(sub(B0,A0),sub(result.B,A))};
 }
 function active(link,parts,wheels){return !!link&&(!parts||link.parts.every(i=>parts[i]))&&!wheels?.[link.left.wheel]?.disabled15&&!wheels?.[link.right.wheel]?.disabled15;}
 return {validate,solve,active,rotate};
}
export const steering17=makeSteering17();
