function makeSuspension17(){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const profiles={soft:{spring:85,damping:.55,travel:.009},medium:{spring:180,damping:1.0,travel:.006},hard:{spring:380,damping:1.5,travel:.004}};
 function eligible(wheels,groups){return wheels.map((w,i)=>!w.disabled15&&groups.some(g=>g.wheels.length===1&&g.wheels[0]===i));}
 function coefficients(profile,tire,compression,gap,h){
  const p=typeof profile==='object'?profile:profiles[profile];if(!p||!(tire>0&&h>0)||![tire,compression,gap,h].every(Number.isFinite))throw Error("suspension parameters");
  const bottom=compression>=p.travel*.995&&gap<-p.travel;
  const spring=bottom?tire:1/(1/p.spring+1/tire);
  const damping=bottom?Math.min(p.damping,2):p.damping*(tire/(p.spring+tire))**2;
  // Implicit Kelvin-Voigt contact. At the bump stop only extra compression increases force.
  const bias=bottom?p.spring*p.travel/spring-p.travel:0;
  return {soft:1/(h*(spring*h+damping)),target:clamp(spring*(-gap+bias)/(spring*h+damping),-3,3),spring,damping,bottom};
 }
 function deflection(profile,previous,load,h){
  const p=typeof profile==='object'?profile:profiles[profile];if(!p||![previous,load,h].every(Number.isFinite)||h<=0)throw Error("deflection");
  const x=clamp((Math.max(0,load)+p.damping*clamp(previous,0,p.travel)/h)/(p.spring+p.damping/h),0,p.travel);
  const velocity=(x-clamp(previous,0,p.travel))/h;
  return {compression:x,velocity,energy:.5*p.spring*x*x,loss:p.damping*velocity*velocity*h,bottom:x>=p.travel*.995};
 }
 function transform(p,center,spin,steer,compression){
  const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];
  const yy=y*Math.cos(spin)-z*Math.sin(spin),zz=y*Math.sin(spin)+z*Math.cos(spin);
  return [center[0]+x*Math.cos(steer)+zz*Math.sin(steer),center[1]+yy+compression,center[2]-x*Math.sin(steer)+zz*Math.cos(steer)];
 }
 return {profiles,eligible,coefficients,deflection,transform};
}
export const suspension17=makeSuspension17();
