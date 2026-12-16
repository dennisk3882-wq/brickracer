import {rackLink17} from '../app/src/main/assets/www/racklink17.mjs';
function verifyRackLink17(m){
 let n=0;const ok=x=>{if(!x)throw Error("rack linkage assertion "+(n+1));n++};const eq=(a,b)=>ok(Math.abs(a-b)<1e-8);
 const l={hub:1,rod:3,wheel:0,pivot:[-.035,0,0],tip:[-.03,0,-.012],end:[-.012,0,-.015]},r={hub:2,rod:4,wheel:1,pivot:[.035,0,0],tip:[.03,0,-.012],end:[.012,0,-.015]},raw={left:l,right:r,maxTravel:.006,parts:[1,2,3,4,5]};
 const rig=m.validate(raw);ok(!!rig);eq(m.solve(rig,0).left.angle,0);eq(m.solve(rig,0).right.angle,0);ok(!m.validate({...raw,right:{...r,rod:l.rod}}));ok(!m.solve(rig,.007));
 for(const travel of [-.002,.002]){
  const q=m.solve(rig,travel);ok(!!q);for(const [a,side] of [[q.left,l],[q.right,r]]){eq(Math.hypot(a.tip[0]-a.end[0],a.tip[1]-a.end[1]),Math.hypot(side.tip[0]-side.end[0],side.tip[2]-side.end[2]));eq(a.end[0],side.end[0]+travel);ok(Math.abs(a.angle)>0);}
 }
 const p=Array(6).fill(true);ok(m.active(rig,p,[{},{}]));p[3]=false;ok(!m.active(rig,p,[{},{}]));return n;
}
console.log(verifyRackLink17(rackLink17)+' rack linkage assertions passed');
