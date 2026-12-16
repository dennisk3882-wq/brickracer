import {steering17} from '../app/src/main/assets/www/steering17.mjs';
function verifySteering17(m){
 let n=0;const ok=x=>{if(!x)throw Error("steering assertion "+(n+1));n++};
 const left={hub:1,wheel:0,pivot:[-.03,0,0],tip:[-.026,0,-.012]},right={hub:2,wheel:1,pivot:[.03,0,0],tip:[.026,0,-.012]};
 const raw={left,right,rod:3,parts:[1,2,3,4,5]},l=m.validate(raw);
 ok(!!l);ok(m.validate({...raw,right:{...right,hub:1}})===null);ok(m.validate({...raw,right:{...right,tip:[.026,.004,-.012]}})===null);ok(m.validate({...raw,left:{...left,tip:left.pivot}})===null);
 const zero=m.solve(l,0);ok(Math.abs(zero.right)<1e-9);ok(Math.abs(zero.rodAngle)<1e-9);
 for(const a of [-.3,-.15,.15,.3]){
  const q=m.solve(l,a);ok(!!q);ok(Math.abs(Math.hypot(q.A[0]-q.B[0],q.A[1]-q.B[1])-l.length)<1e-9);ok(Math.sign(q.right)===Math.sign(a));ok(Math.abs(q.right-a)>1e-5);
 }
 ok(m.solve(l,1)===null);ok(m.solve(l,NaN)===null);
 const active=Array(6).fill(true);ok(m.active(l,active,[{},{}]));active[3]=false;ok(!m.active(l,active,[{},{}]));active[3]=true;ok(!m.active(l,active,[{disabled15:true},{}]));
 return n;
}
console.log(verifySteering17(steering17)+' steering assertions passed');
