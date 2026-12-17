// Display policies and multitouch state are independent of fixed-step physics.
export const profiles={
 low:{dpr:1,pixels:850000,fps:30,roadStep:.065},
 medium:{dpr:1.5,pixels:1500000,fps:45,roadStep:.045},
 high:{dpr:2,pixels:3000000,fps:60,roadStep:.035}
};
export function pixelRatio(w,h,device,profile){
 const p=profiles[profile]||profiles.medium;
 return Math.max(.25,Math.min(Math.max(.25,device||1),p.dpr,Math.sqrt(p.pixels/Math.max(1,w*h))));
}
export function qualityLevel(mode,level,average,streak){
 if(mode!=='auto')return profiles[mode]?mode:'medium';
 if(streak<12)return level;
 if(average>24)return level==='high'?'medium':'low';
 if(average<10&&streak>=90)return level==='low'?'medium':'high';
 return level;
}
export function rotateWorld(body,p){
 // Same unit-quaternion operation as qrot11; no intermediate array allocations.
 const [w,x,y,z]=body.q,dx=p[0]-body.localCG[0],dy=p[1]-body.localCG[1],dz=p[2]-body.localCG[2];
 const tx=2*(y*dz-z*dy),ty=2*(z*dx-x*dz),tz=2*(x*dy-y*dx);
 return [body.p[0]+dx+w*tx+y*tz-z*ty,body.p[1]+dy+w*ty+z*tx-x*tz,body.p[2]+dz+w*tz+x*ty-y*tx];
}
export function steering(x,center,radius,dead=.12){
 let v=Math.max(-1,Math.min(1,(x-center)/Math.max(1,radius)));
 return Math.abs(v)<=dead?0:Math.sign(v)*(Math.abs(v)-dead)/(1-dead);
}
export function inputState(){
 const touches=new Map();
 return {
  set(id,kind,value){if(!['steer','gas','reverse','brake'].includes(kind))return;touches.delete(id);touches.set(id,{kind,value:Math.max(-1,Math.min(1,Number(value)||0))});},
  remove(id){touches.delete(id);},
  clear(){touches.clear();},
  get size(){return touches.size;},
  read(){let steer=0,throttle=0,brake=false;for(const {kind,value} of touches.values()){if(kind==='steer')steer=value;else if(kind==='brake')brake=brake||value>0;else throttle=kind==='gas'?Math.abs(value):-Math.abs(value);}return {steer,throttle:brake?0:throttle,brake};}
 };
}
