import {drive17} from '../app/src/main/assets/www/drive17.mjs';
function verifyDrive17(d){
 let n=0;const ok=(x)=>{if(!x)throw Error("drive assertion "+(n+1));n++};
 const wheels=[{local:[-.03,0,-.05]},{local:[.03,0,-.05]},{local:[-.03,0,.05]},{local:[.03,0,.05]}],groups=wheels.map((_,i)=>({wheels:[i]}));
 ok(d.rearGroups(wheels,groups).join()==="0,1");ok(d.rearGroups(wheels,[{wheels:[0,1]},...groups.slice(2)]).join()==="0,0");
 const a=d.steerAngles(wheels,.3),z=d.steerAngles(wheels,-.3);ok(a[0]===0&&a[1]===0);ok(a[3]>a[2]&&a[2]>0);ok(Math.abs(a[3]+z[2])<1e-10);
 ok(d.candidates("Technic Gear 24 Tooth")==="gear");ok(d.candidates("Electric Motor 9V")==="motor");ok(d.candidates("Motor Cover")===null);ok(d.candidates("Technic Differential")==="differential");
 const p={omega:[0,0,0,0],inertia:[1e-7,1e-7,1e-7,1e-7],indices:[0,1],throttle:1,profile:"small",gear:"reduction",remaining:100,dt:1/480};
 let r=d.advance(p);ok(r.omega[0]>0);ok(r.omega[0]===r.omega[1]);ok(r.omega[2]===0);ok(r.remaining<100&&r.remaining>=0);
 ok(d.advance({...p,throttle:0}).omega.every(v=>v===0));ok(d.advance({...p,remaining:0}).omega.every(v=>v===0));ok(d.advance({...p,indices:[0,0]}).omega.every(v=>v===0));
 ok(d.advance({...p,throttle:-1}).omega[0]<0);
 let cur=p;for(let i=0;i<480;i++){let q=d.advance(cur);cur={...cur,omega:q.omega,remaining:q.remaining};}
 ok(cur.omega[0]>100&&cur.omega[0]<=375.0001);ok(cur.omega.every(Number.isFinite));
 const tiny=d.advance({...p,inertia:[1e-12,1e-12,1e-7,1e-7]});ok(tiny.omega[0]<=375.001);
 ok(d.advance({...p,remaining:.00001}).remaining>=0);
 const diff=d.advance({...p,omega:[0,20,0,0],inertia:[1e-7,2e-7,1e-7,1e-7]});ok(Math.abs(diff.omega[0]*1e-7-(diff.omega[1]-20)*2e-7)<1e-12);
 return n;
}
console.log(verifyDrive17(drive17)+' drive assertions passed');
