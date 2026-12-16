function makeSystems17(){
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),norm=a=>Math.hypot(...a);
 const cells={alkaline:{voltage:9,resistance:.55,capacityWh:3.5,maxCurrent:1.2},nimh:{voltage:7.2,resistance:.16,capacityWh:5.0,maxCurrent:2},lithium:{voltage:7.4,resistance:.12,capacityWh:4.5,maxCurrent:2}};
 function battery(profile,remaining,current){const p=cells[profile];if(!p||!Number.isFinite(remaining)||!Number.isFinite(current))return null;const soc=clamp(remaining/(p.capacityWh*3600),0,1),open=p.voltage*(.82+.18*soc);return {soc,open,voltage:soc>0?Math.max(0,open-Math.abs(current)*p.resistance):0,maxCurrent:p.maxCurrent,capacity:p.capacityWh*3600};}
 function circuit({battery,motor,wired,active}){return Number.isInteger(battery)&&battery>=0&&Number.isInteger(motor)&&motor>=0&&battery!==motor&&wired===true&&(!active||active[battery]&&active[motor]);}
 function rackMatch({rack,pinion,axis,center,pitchLine,teeth}){
  if(!Number.isInteger(rack)||!Number.isInteger(pinion)||rack===pinion||![axis,center,pitchLine].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||!Number.isInteger(teeth)||teeth<8||Math.abs(norm(axis)-1)>.001||Math.abs(axis[2])<.999)return null;
  const d=sub(center,pitchLine),r=teeth*.0005;if(Math.abs(Math.abs(d[1])-r)>.0005||Math.abs(d[2])>.002)return null;
  return {rack,pinion,axis:axis.map(v=>v*Math.sign(axis[2])),center,pitchLine,r,sign:Math.sign(d[1])};
 }
 function rackTravel(rack,angle){return rack.sign*rack.r*angle;}

 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function rotateAround(p,origin,axis,theta){
  const v=sub(p,origin),c=Math.cos(theta),s=Math.sin(theta),w=cross(axis,v),d=dot(axis,v);
  return add(origin,v.map((x,i)=>x*c+w[i]*s+axis[i]*d*(1-c)));
 }
 function shockMatch({id,arm,upper,lower,pivot,wheel,parts,axis=[1,0,0]}){
  if(![id,arm,wheel].every(Number.isInteger)||id===arm||![upper,lower,pivot,axis].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))||!Array.isArray(parts)||Math.abs(norm(axis)-1)>.001||Math.abs(axis[1])>.001)return null;
  const length=norm(sub(upper,lower)),v=sub(lower,pivot),lever=norm(cross(axis,v));
  if(length<.012||length>.09||lever<.004||Math.abs(dot(sub(upper,lower),axis))>.002)return null;
  const u=sub(lower,upper).map(x=>x/length),rate=Math.abs(dot(u,cross(axis,v)))/lever;
  if(rate<.15)return null;
  return {id,arm,upper,lower,pivot,wheel,parts:[...new Set(parts)],length,lever,rate,axis};
 }
 function swing(s,compression,wheelCenter){
  const v=sub(wheelCenter,s.pivot),axis=s.axis||[1,0,0],dy=cross(axis,v)[1];if(Math.abs(dy)<.004)return null;
  const sign=Math.sign(dy),y0=wheelCenter[1],target=y0+Math.max(0,compression);
  let lo=0,hi=.65;
  const ymax=rotateAround(wheelCenter,s.pivot,axis,sign*hi)[1];
  if(ymax<=y0)return null;
  const want=Math.min(ymax,target);
  for(let i=0;i<35;i++){const mid=(lo+hi)/2,y=rotateAround(wheelCenter,s.pivot,axis,sign*mid)[1];if(y<want)lo=mid;else hi=mid;}
  const angle=sign*(lo+hi)/2,lower=rotateAround(s.lower,s.pivot,axis,angle),center=rotateAround(wheelCenter,s.pivot,axis,angle);
  return {angle,center,lower,length:norm(sub(s.upper,lower))};
 }
 function motionRatio(s,wheelCenter,compression=0){
  const x=swing(s,compression,wheelCenter),y=swing(s,compression+.00005,wheelCenter);
  if(!x||!y)return null;
  const dy=y.center[1]-x.center[1],dl=x.length-y.length;
  if(dy<1e-7||dl/dy<.05||dl/dy>4)return null;
  return dl/dy;
 }
 function springProfile(s,wheelCenter,profile){
  if(!s||!profile)return null;
  const ratio=motionRatio(s,wheelCenter);
  if(!ratio)return null;
  const max=swing(s,.025,wheelCenter);
  const travel=Math.min(.025,profile.travel/ratio,max?max.center[1]-wheelCenter[1]:0);
  if(travel<.0005)return null;
  return {spring:profile.spring*ratio*ratio,damping:profile.damping*ratio*ratio,travel,ratio};
 }
 function intact(s,parts){return !!s&&(!parts||s.parts.every(i=>parts[i]));}
 return {cells,battery,circuit,rackMatch,rackTravel,shockMatch,swing,motionRatio,springProfile,intact};
}
export const systems17=makeSystems17();
