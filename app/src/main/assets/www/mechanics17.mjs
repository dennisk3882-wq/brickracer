// BrickRacer step 7: SI mechanics primitives. Not connected to runtime yet.
function makeMechanics(){
  const finite=(v,label)=>{if(!Number.isFinite(v))throw new RangeError(label);return v};
  const positive=(v,label)=>{finite(v,label);if(v<=0)throw new RangeError(label);return v};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function motor({omega,throttle,voltage,resistance,kt,ke,maxCurrent}){
    finite(omega,"omega");finite(throttle,"throttle");positive(voltage,"voltage");positive(resistance,"resistance");positive(kt,"kt");positive(ke,"ke");positive(maxCurrent,"maxCurrent");
    if(Math.abs(kt-ke)>Math.max(kt,ke)*1e-9)throw new RangeError("SI motor constants must agree");
    const duty=clamp(throttle,-1,1);
    // Open circuit at neutral. No implicit regenerative braking.
    if(duty===0)return {current:0,torque:0,shaftPower:0,electricalPower:0,copperLoss:0};
    const supply=duty*voltage;
    const raw=(supply-ke*omega)/resistance;
    // One-quadrant motoring for each direction; no current when back-driven faster than no-load.
    const current=Math.sign(duty)*clamp(raw*Math.sign(duty),0,maxCurrent);
    const torque=kt*current;
    return {current,torque,shaftPower:torque*omega,electricalPower:supply*current,copperLoss:current*current*resistance};
  }
  function gearTrain(stages){
    if(!Array.isArray(stages))throw new TypeError("stages");
    let ratio=1,efficiency=1;
    for(const g of stages){
      positive(g.driver,"driver");positive(g.driven,"driven");
      if(!Number.isInteger(g.driver)||!Number.isInteger(g.driven))throw new RangeError("tooth count");
      positive(g.efficiency,"efficiency");if(g.efficiency>1)throw new RangeError("efficiency");
      ratio*=g.driven/g.driver*(g.internal?1:-1);efficiency*=g.efficiency;
      finite(ratio,"ratio");
    }
    return {ratio,efficiency};
  }
  function axleMotor({omega,throttle,stages,params}){
    const g=gearTrain(stages),m=motor({...params,omega:omega*g.ratio,throttle});
    const torque=m.torque*g.ratio*g.efficiency;
    return {...m,ratio:g.ratio,efficiency:g.efficiency,outputTorque:torque,outputPower:torque*omega};
  }
  function openDifferential(inputTorque,leftOmega,rightOmega){
    finite(inputTorque,"torque");finite(leftOmega,"left");finite(rightOmega,"right");
    return {carrierOmega:(leftOmega+rightOmega)/2,leftTorque:inputTorque/2,rightTorque:inputTorque/2};
  }
  function ackermann(centerAngle,wheelbase,track){
    finite(centerAngle,"angle");positive(wheelbase,"wheelbase");positive(track,"track");
    if(Math.abs(centerAngle)>=Math.PI/2)throw new RangeError("angle");
    if(centerAngle===0)return {left:0,right:0};
    const radius=wheelbase/Math.tan(Math.abs(centerAngle));
    if(radius<=track/2)throw new RangeError("turn radius");
    const inner=Math.atan(wheelbase/(radius-track/2)),outer=Math.atan(wheelbase/(radius+track/2));
    return centerAngle>0?{left:outer,right:inner}:{left:-inner,right:-outer};
  }
  function spring({compression,velocity,stiffness,damping,travel}){
    finite(compression,"compression");finite(velocity,"velocity");positive(stiffness,"stiffness");positive(travel,"travel");finite(damping,"damping");if(damping<0)throw new RangeError("damping");
    const x=clamp(compression,0,travel);
    return {compression:x,force:compression<0?0:Math.max(0,stiffness*x+damping*velocity),bottomed:compression>=travel,energy:.5*stiffness*x*x};
  }
  return {motor,gearTrain,axleMotor,openDifferential,ackermann,spring};
}
export const mechanics17=makeMechanics();
