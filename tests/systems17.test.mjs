import {systems17} from '../app/src/main/assets/www/systems17.mjs';
function verifySystems17(m){
 let n=0;const ok=x=>{if(!x)throw Error("system assertion "+(n+1));n++};const eq=(a,b,t=1e-8)=>ok(Math.abs(a-b)<t);
 const full=m.battery("nimh",18000,0),load=m.battery("nimh",18000,1);eq(full.soc,1);eq(full.voltage,7.2);eq(full.voltage-load.voltage,.16);eq(m.battery("nimh",0,1).voltage,0);ok(m.battery("bad",1,1)===null);
 ok(m.circuit({battery:1,motor:2,wired:true,active:[true,true,true]}));ok(!m.circuit({battery:1,motor:2,wired:false}));ok(!m.circuit({battery:1,motor:2,wired:true,active:[true,false,true]}));ok(!m.circuit({battery:1,motor:1,wired:true}));
 const raw={rack:1,pinion:2,axis:[0,0,1],center:[0,.006,0],pitchLine:[0,0,0],teeth:12},r=m.rackMatch(raw);ok(!!r);eq(m.rackTravel(r,2),.012);ok(!m.rackMatch({...raw,axis:[1,0,0]}));ok(!m.rackMatch({...raw,center:[0,.009,0]}));ok(!m.rackMatch({...raw,center:[0,.006,.003]}));
 const s=m.shockMatch({id:1,arm:2,upper:[0,.03,.01],lower:[0,0,.02],pivot:[0,0,0],wheel:0,parts:[1,2,3]});ok(!!s);ok(s.rate>.15);const x=m.swing(s,.005,[0,0,.03]);ok(!!x);eq(x.center[1],.005);eq(Math.hypot(x.center[1],x.center[2]),.03);ok(x.length<s.length);ok(m.intact(s,[true,true,true,true]));ok(!m.intact(s,[true,false,true,true]));ok(!m.shockMatch({...s,upper:s.lower}));const ratio=m.motionRatio(s,[0,0,.03]);ok(ratio>0&&ratio<1);const profile=m.springProfile(s,[0,0,.03],{spring:180,damping:1,travel:.006});eq(profile.spring,180*ratio*ratio);eq(profile.damping,ratio*ratio);ok(profile.travel>.006);
 const z=m.shockMatch({id:1,arm:2,upper:[.01,.03,0],lower:[.02,0,0],pivot:[0,0,0],wheel:0,parts:[1,2,3],axis:[0,0,1]});ok(!!z);const zs=m.swing(z,.005,[.03,0,0]);eq(zs.center[1],.005);ok(zs.length<z.length);ok(m.motionRatio(z,[.03,0,0])>0);return n;
}
console.log(verifySystems17(systems17)+' systems assertions passed');
