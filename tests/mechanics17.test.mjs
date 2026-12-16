import {mechanics17} from '../app/src/main/assets/www/mechanics17.mjs';
function verify(m){
  let count=0;const eq=(a,b)=>{if(Math.abs(a-b)>1e-9)throw Error(`${a} != ${b}`);count++};const ok=x=>{if(!x)throw Error("assertion failed");count++};
  const p={voltage:9,resistance:3,kt:.02,ke:.02,maxCurrent:2};
  let s=m.motor({...p,omega:0,throttle:1});eq(s.current,2);eq(s.torque,.04);eq(s.shaftPower,0);
  eq(m.motor({...p,omega:450,throttle:1}).torque,0);eq(m.motor({...p,omega:500,throttle:1}).torque,0);eq(m.motor({...p,omega:120,throttle:0}).torque,0);
  eq(m.motor({...p,omega:0,throttle:-1}).torque,-.04);
  const stages=[{driver:12,driven:36,efficiency:.9},{driver:12,driven:20,efficiency:.9}];
  let g=m.gearTrain(stages);eq(g.ratio,5);eq(g.efficiency,.81);
  let a=m.axleMotor({omega:30,throttle:1,stages,params:p});eq(a.outputTorque,a.torque*5*.81);ok(a.outputPower<=a.shaftPower+1e-9);
  let d=m.openDifferential(.08,10,20);eq(d.carrierOmega,15);eq(d.leftTorque+d.rightTorque,.08);eq(d.leftTorque*10+d.rightTorque*20,.08*d.carrierOmega);
  let t=m.ackermann(.3,.1,.06);ok(t.right>t.left);let u=m.ackermann(-.3,.1,.06);eq(u.left,-t.right);eq(u.right,-t.left);
  let sp=m.spring({compression:.004,velocity:.1,stiffness:100,damping:1,travel:.01});eq(sp.force,.5);eq(sp.energy,.0008);ok(!sp.bottomed);
  eq(m.spring({compression:-.004,velocity:1,stiffness:100,damping:1,travel:.01}).force,0);ok(m.spring({compression:.02,velocity:0,stiffness:100,damping:1,travel:.01}).bottomed);
  return count;
}
console.log(verify(mechanics17)+' assertions passed');
